// api/internal/guilds/application_thread.go
//
// What a thread message sets off, off the request: the other side's notification
// (application.message to the applicant, application.message.officer to the officers) and the
// bot's copy in the recruiting channel's Discord thread. A failure is logged; the message is
// stored either way.
package guilds

import (
	"context"
	"fmt"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jhunthrop/foreversixty/api/internal/events"
)

// applicationThreadBudget bounds the bot's mirror of one message.
const applicationThreadBudget = 8 * time.Second

// applicationThreadCopy is the notifications' words.
var applicationThreadCopy = struct {
	ToApplicant, ToOfficers string
}{
	ToApplicant: "%s replied to your application",
	ToOfficers:  "%s wrote on their application",
}

// ApplicationThreadPost is one thread message as the Discord thread shows it. Character names
// the thread ("Application: Mirelle").
type ApplicationThreadPost struct {
	ApplicationID, MessageID int64
	Character                string
	AuthorName, AuthorRole   string
	Body                     string
}

// ApplicationThreadMirror is the bot's Discord thread on the application's recruiting post;
// Service.ApplicationBot satisfies it when the deployment runs the bot.
type ApplicationThreadMirror interface {
	// MirrorApplicationMessage posts the message into the application's thread, starting the
	// thread on the first one; the Discord message id, "" when nothing was posted (no install, no
	// recruiting post).
	MirrorApplicationMessage(ctx context.Context, guildID int64, post ApplicationThreadPost) (string, error)
	// CloseApplicationThread archives and locks the application's thread, when it has one.
	CloseApplicationThread(ctx context.Context, guildID, applicationID int64) error
}

// publishApplicationMessage tells the other side of the thread about m.
func (s *Service) publishApplicationMessage(ctx context.Context, a Application, m ApplicationMessage) {
	s.background(ctx, func(ctx context.Context) []events.Event {
		g, err := s.Store.getGuild(ctx, a.GuildID)
		if err != nil {
			s.logger().Error("guilds", "op", "application_message_event", "guild_id", a.GuildID, "err", err)
			return nil
		}
		return []events.Event{s.applicationMessageEvent(g, a, m)}
	})
}

// applicationMessageEvent is the notification of m: to the applicant for an officer's
// message, to the officers for the applicant's.
func (s *Service) applicationMessageEvent(g Guild, a Application, m ApplicationMessage) events.Event {
	appID := strconv.FormatInt(a.ID, 10)
	gid := strconv.FormatInt(a.GuildID, 10)
	e := events.Event{
		Body:     clipBody(m.Body, applicantBodyMax),
		Thread:   "guild-" + gid + "-application-" + appID,
		Collapse: "application-" + appID,
		Data:     map[string]string{"guild_id": gid, "application_id": appID, "message_id": strconv.FormatInt(m.ID, 10)},
	}
	base := strings.TrimRight(s.PublicBaseURL, "/")
	if m.AuthorRole == AuthorOfficer {
		e.Kind = events.ApplicationMessage
		e.Audience = events.Users(a.userID)
		e.Title = fmt.Sprintf(applicationThreadCopy.ToApplicant, g.Name)
		e.Link = base + GuildPagePath(g) + "/recruit"
	} else {
		e.Kind = events.ApplicationMessageOfficer
		e.Audience = events.Audience{Kind: events.ToGuildOfficers, GuildID: a.GuildID}
		e.Title = fmt.Sprintf(applicationThreadCopy.ToOfficers, applicantLine(a.Character))
		e.Link = base + ApplicantPagePath(a.GuildID, a.ID)
		e.WebLink = ApplicationWebPath(GuildPagePath(g), a.ID)
	}
	e.DedupeKey = string(e.Kind) + ":" + strconv.FormatInt(m.ID, 10)
	return e
}

// clipBody is text on one line, cut at n runes with an ellipsis.
func clipBody(text string, n int) string {
	line := strings.Join(strings.Fields(text), " ")
	if utf8.RuneCountInString(line) <= n {
		return line
	}
	return strings.TrimSpace(string([]rune(line)[:n])) + "…"
}

// threadMirror is the bot as the thread's mirror; nil without one.
func (s *Service) threadMirror() ApplicationThreadMirror {
	m, _ := s.ApplicationBot.(ApplicationThreadMirror)
	return m
}

// mirrorApplicationMessage posts m into the Discord thread and records its id, off the request.
func (s *Service) mirrorApplicationMessage(ctx context.Context, a Application, m ApplicationMessage) {
	mirror := s.threadMirror()
	if mirror == nil {
		return
	}
	ctx, cancel := context.WithTimeout(context.WithoutCancel(ctx), applicationThreadBudget)
	go func() {
		defer cancel()
		post := ApplicationThreadPost{ApplicationID: a.ID, MessageID: m.ID, Character: a.Character.Name,
			AuthorName: m.AuthorName, AuthorRole: m.AuthorRole, Body: m.Body}
		id, err := mirror.MirrorApplicationMessage(ctx, a.GuildID, post)
		if err != nil {
			s.logger().Warn("guilds", "op", "application_thread_mirror", "guild_id", a.GuildID, "application_id", a.ID, "err", err)
			return
		}
		if id == "" {
			return
		}
		if err := s.Store.SetApplicationMessageDiscordID(ctx, m.ID, id); err != nil {
			s.logger().Warn("guilds", "op", "application_thread_mirror", "guild_id", a.GuildID, "err", err)
		}
	}()
}

// closeApplicationThread archives the Discord thread of a withdrawn application, off the request.
func (s *Service) closeApplicationThread(ctx context.Context, guildID, applicationID int64) {
	mirror := s.threadMirror()
	if mirror == nil {
		return
	}
	ctx, cancel := context.WithTimeout(context.WithoutCancel(ctx), applicationThreadBudget)
	go func() {
		defer cancel()
		if err := mirror.CloseApplicationThread(ctx, guildID, applicationID); err != nil {
			s.logger().Warn("guilds", "op", "application_thread_close", "guild_id", guildID,
				"application_id", applicationID, "err", err)
		}
	}()
}
