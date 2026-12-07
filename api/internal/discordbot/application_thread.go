package discordbot

import (
	"context"
	"errors"
	"fmt"
	"strconv"
	"strings"

	"github.com/jackc/pgx/v5"

	"github.com/jhunthrop/foreversixty/api/internal/copygen"
	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/notify"
) // The application thread in Discord (plan 2026-12-06-applications-and-signups Task 2): the
// site is the source of truth; the bot starts a thread on the application's recruiting post at
// the first message and posts each message into it, pinging no one. The applicant's messages
// carry a Reply button: a linked verified officer answers in a modal, stored through the site's
// own PostApplicationMessage (which mirrors it back here).

var _ guilds.ApplicationThreadMirror = (*Service)(nil)

const (
	applicationReply = "reply"
	applicationSend  = "send"
	// threadNameMax is Discord's thread name bound.
	threadNameMax = 100
	// threadBodyOut bounds an escaped body inside Discord's 2000-character message.
	threadBodyOut = 1900
	// applicationReplyMax is the site's own message bound (guilds, migration 0110).
	applicationReplyMax = 1000
)

// threadCopy is the thread's words.
var threadCopy = struct {
	Reply, ReplyTitle, ReplyLabel, Sent, Unlinked, OfficersOnly, Closed, Name, Officer, Applicant string
}{
	Reply:        copygen.DiscordApplicationReply,
	ReplyTitle:   copygen.DiscordApplicationReplyTitle,
	ReplyLabel:   copygen.DiscordApplicationReplyLabel,
	Sent:         copygen.DiscordApplicationReplySent,
	Unlinked:     copygen.DiscordApplicationReplyUnlinked,
	OfficersOnly: copygen.DiscordApplicationReplyOfficersOnly,
	Closed:       copygen.DiscordApplicationThreadClosed,
	Name:         copygen.DiscordApplicationThreadName,
	Officer:      copygen.DiscordApplicationThreadOfficer,
	Applicant:    copygen.DiscordApplicationThreadApplicant,
}

// applicationCustomID is gapp:{part}:{id}.
func applicationCustomID(part string, id int64) string {
	return strings.Join([]string{prefixApplication, part, strconv.FormatInt(id, 10)}, idSeparator)
}

// replyButton opens the reply modal for application id.
func replyButton(id int64) Component {
	return Component{Kind: KindButton, Style: StyleSecondary, Label: threadCopy.Reply,
		CustomID: applicationCustomID(applicationReply, id)}
}

// parseApplicationPart reads gapp:{part}:{id} for part.
func parseApplicationPart(customID, part string) (int64, bool) {
	parts := strings.Split(customID, idSeparator)
	if len(parts) != 3 || parts[0] != prefixApplication || parts[1] != part {
		return 0, false
	}
	id, err := strconv.ParseInt(parts[2], 10, 64)
	return id, err == nil && id > 0
}

// opensApplicationModal reports the Reply press, which only opens the modal.
func opensApplicationModal(in Interaction) bool {
	_, ok := parseApplicationPart(in.CustomID(), applicationReply)
	return in.Type == typeComponent && ok
}

// applicationRoute is every gapp press: Reply opens the modal, its submit sends, the rest decide.
func (s *Service) applicationRoute(ctx context.Context, in Interaction) (Reply, error) {
	if id, ok := parseApplicationPart(in.CustomID(), applicationReply); ok {
		return Reply{Modal: &Modal{CustomID: applicationCustomID(applicationSend, id), Title: threadCopy.ReplyTitle,
			InputLabel: threadCopy.ReplyLabel, MinLength: 1, MaxLength: applicationReplyMax, Paragraph: true}}, nil
	}
	if id, ok := parseApplicationPart(in.CustomID(), applicationSend); ok && in.Type == typeModalSubmit {
		return s.applicationReplySubmit(ctx, in, id)
	}
	return s.applicationPress(ctx, in)
}

// applicationReplySubmit stores a linked verified officer's reply; anyone else is refused and
// nothing is stored.
func (s *Service) applicationReplySubmit(ctx context.Context, in Interaction, id int64) (Reply, error) {
	guildID, viewer, bound, err := s.lookupCaller(ctx, in)
	if err != nil {
		return Reply{}, err
	}
	if !bound {
		return pressReply(commonCopy.Unbound, false), nil
	}
	if viewer == nil {
		return pressReply(threadCopy.Unlinked, false, s.linkButton()), nil
	}
	standing, found, err := s.d.Guilds.GuildStanding(ctx, guildID, *viewer)
	if err != nil {
		return Reply{}, err
	}
	if !found || !standing.Officer {
		return pressReply(threadCopy.OfficersOnly, false), nil
	}
	body := in.ModalText(modalInputID, applicationReplyMax)
	_, err = s.d.Guilds.PostApplicationMessage(ctx, guildID, id, *viewer, guilds.AuthorOfficer, body, nil)
	switch {
	case errors.Is(err, guilds.ErrNotFound):
		return pressReply(applicationCopy.Closed, false), nil
	case errors.Is(err, guilds.ErrThreadClosed):
		return pressReply(threadCopy.Closed, false), nil
	case errors.Is(err, guilds.ErrNotInThread):
		return pressReply(threadCopy.OfficersOnly, false), nil
	case errors.Is(err, guilds.ErrInvalidMessage):
		return pressReply(applicationCopy.Failed, false), nil
	case err != nil:
		return Reply{}, err
	}
	return pressReply(threadCopy.Sent, false), nil
}

// applicationPostRef is where an application's recruiting post and thread are.
type applicationPostRef struct {
	channelID, messageID, threadID *string
}

// ApplicationPostRef reads the application's post and thread; found is false for another
// guild's application or none.
func (s *Store) ApplicationPostRef(ctx context.Context, guildID, appID int64) (applicationPostRef, bool, error) {
	var ref applicationPostRef
	err := s.Pool.QueryRow(ctx, `select discord_channel_id, discord_message_id, discord_thread_id
		from guild_applications where id = $1 and guild_id = $2`, appID, guildID).
		Scan(&ref.channelID, &ref.messageID, &ref.threadID)
	if errors.Is(err, pgx.ErrNoRows) {
		return ref, false, nil
	}
	if err != nil {
		return ref, false, fmt.Errorf("discordbot: application post: %w", err)
	}
	return ref, true, nil
}

// SetApplicationPost records where the application's recruiting post went.
func (s *Store) SetApplicationPost(ctx context.Context, appID int64, channelID, messageID string) error {
	return s.exec(ctx, `update guild_applications set discord_channel_id = $2, discord_message_id = $3 where id = $1`,
		appID, channelID, messageID)
}

// SetApplicationThread records the thread started on the application's post.
func (s *Store) SetApplicationThread(ctx context.Context, appID int64, threadID string) error {
	return s.exec(ctx, `update guild_applications set discord_thread_id = $2 where id = $1`, appID, threadID)
}

// MirrorApplicationMessage implements guilds.ApplicationThreadMirror: it posts the message into
// the application's thread, starting it from the recruiting post on the first message. No
// install, the bot removed, or no recruiting post answers "" with no error; Discord refusing is
// an error the caller logs.
func (s *Service) MirrorApplicationMessage(ctx context.Context, guildID int64, post guilds.ApplicationThreadPost) (string, error) {
	threadID, ok, err := s.applicationThread(ctx, guildID, post)
	if err != nil || !ok {
		return "", err
	}
	msg := Message{Content: threadLine(post)}
	if post.AuthorRole == guilds.AuthorApplicant {
		msg.Components = rowOf(replyButton(post.ApplicationID))
	}
	id, err := s.d.REST.CreateMessage(ctx, threadID, msg)
	if err != nil {
		return "", fmt.Errorf("discordbot: application thread message: %w", err)
	}
	return id, nil
}

// applicationThread is the application's thread, started now when it has none.
func (s *Service) applicationThread(ctx context.Context, guildID int64, post guilds.ApplicationThreadPost) (string, bool, error) {
	in, found, err := s.d.Store.InstallFor(ctx, guildID)
	if err != nil || !found || in.RemovedInDiscord {
		return "", false, err
	}
	ref, found, err := s.d.Store.ApplicationPostRef(ctx, guildID, post.ApplicationID)
	if err != nil || !found {
		return "", false, err
	}
	if ref.threadID != nil {
		return *ref.threadID, true, nil
	}
	if ref.channelID == nil || ref.messageID == nil {
		return "", false, nil
	}
	name := clipRunes(fill(threadCopy.Name, "{Name}", notify.Collapse(post.Character)), threadNameMax)
	threadID, err := s.d.REST.StartThread(ctx, *ref.channelID, *ref.messageID, name)
	if err != nil {
		return "", false, fmt.Errorf("discordbot: start application thread: %w", err)
	}
	if err := s.d.Store.SetApplicationThread(ctx, post.ApplicationID, threadID); err != nil {
		return "", false, err
	}
	return threadID, true, nil
}

// threadLine is the message as the thread shows it: who wrote it in bold, then the body, every
// character of it literal.
func threadLine(post guilds.ApplicationThreadPost) string {
	who := threadCopy.Officer
	if post.AuthorRole == guilds.AuthorApplicant {
		who = threadCopy.Applicant
	}
	name := post.AuthorName
	if name == "" {
		name = post.AuthorRole
	}
	header := fill(who, "{Name}", memberText(name))
	return "**" + header + "**\n" + notify.EscapeWithin(post.Body, applicationReplyMax, threadBodyOut)
}

// CloseApplicationThread implements guilds.ApplicationThreadMirror: it archives and locks the
// application's thread when it has one.
func (s *Service) CloseApplicationThread(ctx context.Context, guildID, applicationID int64) error {
	ref, found, err := s.d.Store.ApplicationPostRef(ctx, guildID, applicationID)
	if err != nil || !found || ref.threadID == nil {
		return err
	}
	if err := s.d.REST.ArchiveThread(ctx, *ref.threadID); err != nil {
		return fmt.Errorf("discordbot: archive application thread: %w", err)
	}
	return nil
}
