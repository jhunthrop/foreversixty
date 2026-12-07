// api/internal/guilds/application_messages.go
//
// The application thread (docs/superpowers/plans/2026-12-06-applications-and-signups.md Task 1,
// migration 0110): the applicant and the guild's verified officers talk on one application. The
// site is the source of truth; the bot mirrors each message into a Discord thread on the
// application's recruiting post (application_thread.go). Only the applicant and the guild's
// verified officers read or write; a decided application stays readable and closes to new
// messages applicationThreadOpenFor after the decision, a withdrawn one at once.
package guilds

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
)

const (
	// applicationThreadBodyMax bounds one message (runes), migration 0110's check.
	applicationThreadBodyMax = 1000
	// applicationThreadOpenFor is how long a decided application takes new messages.
	applicationThreadOpenFor = 14 * 24 * time.Hour

	// The thread's author roles.
	AuthorApplicant = "applicant"
	AuthorOfficer   = "officer"
)

// The thread's refusals.
var (
	// ErrNotInThread is a reader or writer who is neither the applicant nor a verified officer.
	ErrNotInThread = errors.New("guilds: not the applicant or an officer of this guild")
	// ErrThreadClosed is a message to a withdrawn application, or to a decided one past
	// applicationThreadOpenFor.
	ErrThreadClosed = errors.New("guilds: the application's thread is closed")
	// ErrInvalidMessage is an empty body, one over applicationThreadBodyMax, or one with
	// control characters other than newlines and tabs.
	ErrInvalidMessage = errors.New("guilds: invalid message")
)

// ApplicationMessage is one message of an application's thread. AuthorName is the applicant's
// character for the applicant, the officer's main in the guild for an officer ("" when the
// officer has no verified character there). Own is true for the reader's own messages.
type ApplicationMessage struct {
	ID            int64     `json:"id"`
	ApplicationID int64     `json:"application_id"`
	AuthorRole    string    `json:"author_role"`
	AuthorName    string    `json:"author_name"`
	Own           bool      `json:"own"`
	Body          string    `json:"body"`
	CreatedAt     time.Time `json:"created_at"`
	authorUserID  int64
}

// ApplicationThread is the thread as its reader sees it. Closed says new messages are refused;
// ClosesAt is when a decided application's thread closes (null while pending and once withdrawn).
type ApplicationThread struct {
	Messages []ApplicationMessage `json:"messages"`
	Closed   bool                 `json:"closed"`
	ClosesAt *time.Time           `json:"closes_at"`
	// Role is the reader's side of the thread: applicant or officer.
	Role string `json:"role"`
}

// threadWindow is whether a's thread is closed at now, and when a decided one closes.
func threadWindow(a Application, now time.Time) (closed bool, closesAt *time.Time) {
	switch {
	case a.Status == ApplicationWithdrawn:
		return true, nil
	case a.Status == ApplicationPending || a.DecidedAt == nil:
		return false, nil
	}
	at := a.DecidedAt.Add(applicationThreadOpenFor)
	return !now.Before(at), &at
}

// normalizedMessage trims body and checks it; ErrInvalidMessage when it is not a message.
func normalizedMessage(body string) (string, error) {
	body = strings.TrimSpace(body)
	n := utf8.RuneCountInString(body)
	if n == 0 || n > applicationThreadBodyMax || hasControl(body, true) {
		return "", ErrInvalidMessage
	}
	return body, nil
}

// threadRole is userID's side of application a's thread; ErrNotInThread for anyone else.
func (s *Service) threadRole(ctx context.Context, a Application, userID int64) (string, error) {
	if userID != 0 && a.userID == userID {
		return AuthorApplicant, nil
	}
	officer, err := s.officerOrLeaderOf(ctx, a.GuildID, userID)
	if err != nil {
		return "", err
	}
	if !officer {
		return "", ErrNotInThread
	}
	return AuthorOfficer, nil
}

// ApplicationThread is application appID of guildID's thread as viewerID reads it.
func (s *Service) ApplicationThread(ctx context.Context, guildID, appID, viewerID int64) (ApplicationThread, error) {
	a, err := s.Store.application(ctx, guildID, appID)
	if err != nil {
		return ApplicationThread{}, err
	}
	role, err := s.threadRole(ctx, a, viewerID)
	if err != nil {
		return ApplicationThread{}, err
	}
	msgs, err := s.Store.applicationMessages(ctx, appID, viewerID)
	if err != nil {
		return ApplicationThread{}, err
	}
	closed, closesAt := threadWindow(a, time.Now())
	return ApplicationThread{Messages: msgs, Closed: closed, ClosesAt: closesAt, Role: role}, nil
}

// PostApplicationMessage adds userID's message to application appID of guildID as role
// (AuthorApplicant or AuthorOfficer). The role is checked here, whoever calls: the applicant's
// own account, or a verified officer of the guild. discordMessageID is the message's Discord
// copy when it came from there already; nil mirrors it to the recruiting channel's thread. The
// other side hears it (application.message, application.message.officer).
func (s *Service) PostApplicationMessage(ctx context.Context, guildID, appID, userID int64, role, body string,
	discordMessageID *string) (ApplicationMessage, error) {
	text, err := normalizedMessage(body)
	if err != nil {
		return ApplicationMessage{}, err
	}
	a, err := s.Store.application(ctx, guildID, appID)
	if err != nil {
		return ApplicationMessage{}, err
	}
	actual, err := s.threadRole(ctx, a, userID)
	if err != nil {
		return ApplicationMessage{}, err
	}
	if actual != role {
		return ApplicationMessage{}, ErrNotInThread
	}
	if closed, _ := threadWindow(a, time.Now()); closed {
		return ApplicationMessage{}, ErrThreadClosed
	}
	m, err := s.Store.insertApplicationMessage(ctx, a, userID, role, text, discordMessageID)
	if err != nil {
		return ApplicationMessage{}, err
	}
	s.publishApplicationMessage(ctx, a, m)
	if discordMessageID == nil {
		s.mirrorApplicationMessage(ctx, a, m)
	}
	return m, nil
}

// insertApplicationMessage stores the message and answers it as its author reads it.
func (s *Store) insertApplicationMessage(ctx context.Context, a Application, userID int64, role, body string,
	discordMessageID *string) (ApplicationMessage, error) {
	var id int64
	if err := s.Pool.QueryRow(ctx, `insert into guild_application_messages
		(application_id, author_user_id, author_role, body, discord_message_id) values ($1, $2, $3, $4, $5)
		returning id`, a.ID, userID, role, body, discordMessageID).Scan(&id); err != nil {
		return ApplicationMessage{}, fmt.Errorf("guilds: application message: %w", err)
	}
	msgs, err := s.applicationMessagesWhere(ctx, "m.id = $1", userID, id)
	if err != nil {
		return ApplicationMessage{}, err
	}
	if len(msgs) == 0 {
		return ApplicationMessage{}, ErrNotFound
	}
	return msgs[0], nil
}

// applicationMessages is the thread of appID, oldest first, as viewerID reads it; never nil.
func (s *Store) applicationMessages(ctx context.Context, appID, viewerID int64) ([]ApplicationMessage, error) {
	return s.applicationMessagesWhere(ctx, "m.application_id = $1", viewerID, appID)
}

// applicationMessagesWhere reads the messages where cond (on $1) holds; $2 is the reader.
func (s *Store) applicationMessagesWhere(ctx context.Context, cond string, viewerID int64, arg any) ([]ApplicationMessage, error) {
	rows, err := s.Pool.Query(ctx, `
		select m.id, m.application_id, m.author_role, m.body, m.created_at, m.author_user_id,
		       case when m.author_role = 'applicant' then coalesce(ac.name, '')
		       else coalesce((
		         select c.name from guild_characters gc
		         join characters c on c.key = gc.character_key and c.user_id = m.author_user_id
		         left join users u on u.id = m.author_user_id
		         where gc.guild_id = a.guild_id and gc.verified_at is not null
		         order by (gc.character_key = u.main_character_key) is true desc, c.level desc nulls last, gc.character_key
		         limit 1), '') end
		from guild_application_messages m
		join guild_applications a on a.id = m.application_id
		left join characters ac on ac.key = a.character_key
		where `+cond+` order by m.created_at, m.id`, arg)
	if err != nil {
		return nil, fmt.Errorf("guilds: application messages: %w", err)
	}
	out, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (ApplicationMessage, error) {
		var m ApplicationMessage
		err := row.Scan(&m.ID, &m.ApplicationID, &m.AuthorRole, &m.Body, &m.CreatedAt, &m.authorUserID, &m.AuthorName)
		m.Own = viewerID != 0 && m.authorUserID == viewerID
		return m, err
	})
	if err != nil {
		return nil, fmt.Errorf("guilds: application messages: %w", err)
	}
	if out == nil {
		out = []ApplicationMessage{}
	}
	return out, nil
}

// SetApplicationMessageDiscordID records the message's copy in the Discord thread.
func (s *Store) SetApplicationMessageDiscordID(ctx context.Context, messageID int64, discordMessageID string) error {
	if _, err := s.Pool.Exec(ctx, `update guild_application_messages set discord_message_id = $2 where id = $1`,
		messageID, discordMessageID); err != nil {
		return fmt.Errorf("guilds: application message discord id: %w", err)
	}
	return nil
}

// threadSummary is one application's thread as the officer list counts it.
type threadSummary struct {
	count    int
	lastFrom *string
}

// threadSummaries is each application's message count and its newest message's author role; an
// application without messages is absent (the zero summary).
func (s *Store) threadSummaries(ctx context.Context, ids []int64) (map[int64]threadSummary, error) {
	out := make(map[int64]threadSummary, len(ids))
	rows, err := s.Pool.Query(ctx, `
		select application_id, count(*), (array_agg(author_role order by created_at desc, id desc))[1]
		from guild_application_messages where application_id = any($1) group by application_id`, ids)
	if err != nil {
		return nil, fmt.Errorf("guilds: application thread counts: %w", err)
	}
	defer rows.Close()
	for rows.Next() {
		var id int64
		var sum threadSummary
		var last string
		if err := rows.Scan(&id, &sum.count, &last); err != nil {
			return nil, fmt.Errorf("guilds: application thread counts: %w", err)
		}
		sum.lastFrom = &last
		out[id] = sum
	}
	return out, rows.Err()
}
