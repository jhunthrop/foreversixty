// api/internal/guilds/me_inbox.go
//
// The top bar's Messages panel (design/specs/2026-12-07-top-bar.md section 5.2, section 9 item
// 4): GET /v1/me/inbox lists one row per conversation, newest first. An application's thread is
// a conversation for its applicant and for the guild's verified officers (a pending application,
// or one with messages); a guild's invite to apply is one for the invited player. Each thread's
// unread count is the other side's messages after the reader's application_thread_reads mark
// (migration 0120); an invite is unread while its lfg.invite Activity row is.
package guilds

import (
	"context"
	"fmt"
	"slices"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"github.com/jhunthrop/foreversixty/api/internal/events"
)

// The inbox's thread kinds and the reader's side of a thread.
const (
	InboxApplication = "application"
	InboxInvite      = "invite"
	// SideInvited is the reader of an invite to apply.
	SideInvited = "invited"
)

const (
	// inboxLimit is the most rows one read answers.
	inboxLimit = 30
	// threadIDApplication and threadIDInvite prefix a thread's id: "application-42", "invite-7".
	threadIDApplication = "application-"
	threadIDInvite      = "invite-"
)

// ActivityInbox is the Activity inbox the top bar counts and marks (events.Store).
type ActivityInbox interface {
	UnreadCounts(ctx context.Context, userID int64) (events.UnreadCounts, error)
	MarkThreadActivityRead(ctx context.Context, userID int64, kinds []events.Kind, dataKey, dataValue string) error
}

// applicationThreadKinds are an application thread's Activity kinds, read when the thread is.
var applicationThreadKinds = []events.Kind{events.ApplicationMessage, events.ApplicationMessageOfficer}

// InboxGuild is the guild a thread is with.
type InboxGuild struct {
	ID       int64   `json:"id"`
	Name     string  `json:"name"`
	CrestURL *string `json:"crest_url"`
	Faction  *string `json:"faction"`
	Path     string  `json:"path"`
}

// InboxCharacter is the character a thread is about: the applicant's, or the invited one.
type InboxCharacter struct {
	CharacterKey string  `json:"character_key"`
	Name         string  `json:"name"`
	Class        *string `json:"class"`
	Spec         *string `json:"spec"`
	SpecName     *string `json:"spec_name"`
	// Group is the raid group the spec fights in (tank, healer, melee, ranged), null unknown.
	Group     *string `json:"group"`
	Level     *int    `json:"level"`
	ItemLevel *int    `json:"item_level"`
}

// InboxMessage is a thread's newest message. Author is applicant or officer; Own is the reader's.
type InboxMessage struct {
	Body   string    `json:"body"`
	Author string    `json:"author"`
	Own    bool      `json:"own"`
	At     time.Time `json:"at"`
}

// InboxRow is one conversation.
type InboxRow struct {
	// Thread is the row's id for POST /v1/me/inbox/{thread}/read.
	Thread string `json:"thread"`
	// Kind is application or invite; Side the reader's: applicant, officer or invited.
	Kind          string          `json:"kind"`
	Side          string          `json:"side"`
	ApplicationID *int64          `json:"application_id"`
	Guild         InboxGuild      `json:"guild"`
	Character     *InboxCharacter `json:"character"`
	// Status is the application's (pending, accepted, declined, withdrawn), null for an invite.
	Status      *string       `json:"status"`
	LastMessage *InboxMessage `json:"last_message"`
	// UpdatedAt is the newest message's time, else the application's or the invite's.
	UpdatedAt time.Time `json:"updated_at"`
	Unread    int       `json:"unread"`
	// WebLink is the page the row opens: the Applications page with the application open for an
	// officer, the guild's recruit page for the applicant and the invited.
	WebLink string `json:"web_link"`
}

// InboxView is GET /v1/me/inbox. Unread is every thread's unread count, the bar's messages;
// OfficerGuilds the guilds the reader is a verified officer of (the footer's Applications).
type InboxView struct {
	Rows          []InboxRow   `json:"rows"`
	Unread        int          `json:"unread"`
	OfficerGuilds []InboxGuild `json:"officer_guilds"`
}

// inboxThread is one application thread as the store reads it.
type inboxThread struct {
	appID, guildID int64
	side           string
	createdAt      time.Time
	last           *InboxMessage
	unread         int
}

// inboxThreadsSQL is every application thread of $1 with its newest message and unread count: the
// reader's own applications, and the applications to every guild the reader is a verified
// officer or leader of that are pending or have messages.
const inboxThreadsSQL = `
with mine as (
  select a.id, a.guild_id, 'applicant' as side, a.created_at from guild_applications a where a.user_id = $1
  union all
  select a.id, a.guild_id, 'officer', a.created_at from guild_applications a
  join guild_members gm on gm.guild_id = a.guild_id and gm.user_id = $1
       and gm.verified_at is not null and gm.rank in ('officer', 'leader')
  where a.user_id <> $1
    and (a.status = 'pending' or exists (select 1 from guild_application_messages m where m.application_id = a.id))
)
select t.id, t.guild_id, t.side, t.created_at, lm.body, lm.author_role, lm.author_user_id = $1, lm.created_at,
       (select count(*) from guild_application_messages m
        where m.application_id = t.id and m.author_role <> t.side and m.id > coalesce(r.last_read_message_id, 0))
from mine t
left join application_thread_reads r on r.user_id = $1 and r.application_id = t.id
left join lateral (
  select m.body, m.author_role, m.author_user_id, m.created_at from guild_application_messages m
  where m.application_id = t.id order by m.created_at desc, m.id desc limit 1) lm on true`

// inboxThreads reads every application thread of userID.
func (s *Store) inboxThreads(ctx context.Context, userID int64) ([]inboxThread, error) {
	rows, err := s.Pool.Query(ctx, inboxThreadsSQL, userID)
	if err != nil {
		return nil, fmt.Errorf("guilds: inbox threads: %w", err)
	}
	out, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (inboxThread, error) {
		var t inboxThread
		var body, author *string
		var own *bool
		var at *time.Time
		if err := row.Scan(&t.appID, &t.guildID, &t.side, &t.createdAt, &body, &author, &own, &at, &t.unread); err != nil {
			return t, err
		}
		if body != nil && author != nil && at != nil {
			t.last = &InboxMessage{Body: clipBody(*body, applicantBodyMax), Author: *author, Own: own != nil && *own, At: *at}
		}
		return t, nil
	})
	if err != nil {
		return nil, fmt.Errorf("guilds: inbox threads: %w", err)
	}
	return out, nil
}

// inboxInvite is the newest invite to apply one guild sent one of the reader's characters.
type inboxInvite struct {
	guildID      int64
	characterKey string
	sentAt       time.Time
	unread       bool
}

// inboxInvitesSQL is each guild's newest invite to $1's characters, unless the reader applied
// to that guild after it; unread while an lfg.invite Activity row for the guild is ($2).
const inboxInvitesSQL = `
select distinct on (i.guild_id) i.guild_id, i.character_key, i.sent_at,
       exists (select 1 from user_activity ua where ua.user_id = $1 and ua.kind = $2 and ua.read_at is null
               and ua.data ->> 'guild_id' = i.guild_id::text)
from lfg_invites i
join characters c on c.key = i.character_key and c.user_id = $1
where not exists (select 1 from guild_applications a
                  where a.guild_id = i.guild_id and a.user_id = $1 and a.created_at >= i.sent_at)
order by i.guild_id, i.sent_at desc`

func (s *Store) inboxInvites(ctx context.Context, userID int64) ([]inboxInvite, error) {
	rows, err := s.Pool.Query(ctx, inboxInvitesSQL, userID, string(events.LfgInvite))
	if err != nil {
		return nil, fmt.Errorf("guilds: inbox invites: %w", err)
	}
	out, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (inboxInvite, error) {
		var i inboxInvite
		err := row.Scan(&i.guildID, &i.characterKey, &i.sentAt, &i.unread)
		return i, err
	})
	if err != nil {
		return nil, fmt.Errorf("guilds: inbox invites: %w", err)
	}
	return out, nil
}

// officerGuildIDs is every guild userID is a verified officer or leader of.
func (s *Store) officerGuildIDs(ctx context.Context, userID int64) ([]int64, error) {
	rows, err := s.Pool.Query(ctx, `select guild_id from guild_members
		where user_id = $1 and verified_at is not null and rank in ('officer', 'leader') order by guild_id`, userID)
	if err != nil {
		return nil, fmt.Errorf("guilds: officer guilds: %w", err)
	}
	ids, err := pgx.CollectRows(rows, pgx.RowTo[int64])
	if err != nil {
		return nil, fmt.Errorf("guilds: officer guilds: %w", err)
	}
	return ids, nil
}

// inboxGuilds is each guild id as a thread names it.
func (s *Store) inboxGuilds(ctx context.Context, ids []int64) (map[int64]InboxGuild, error) {
	out := make(map[int64]InboxGuild, len(ids))
	for _, id := range ids {
		if _, ok := out[id]; ok {
			continue
		}
		g, err := s.getGuild(ctx, id)
		if err != nil {
			return nil, err
		}
		out[id] = InboxGuild{ID: g.ID, Name: g.Name, CrestURL: CrestURL(s.APIBaseURL, g.ID, g.CrestKey), Faction: g.Faction,
			Path: GuildPagePath(g)}
	}
	return out, nil
}

// MessagesUnread is userID's unread messages across every thread: the bar's Messages count.
func (s *Store) MessagesUnread(ctx context.Context, userID int64) (int, error) {
	threads, err := s.inboxThreads(ctx, userID)
	if err != nil {
		return 0, err
	}
	invites, err := s.inboxInvites(ctx, userID)
	if err != nil {
		return 0, err
	}
	return unreadOf(threads, invites), nil
}

func unreadOf(threads []inboxThread, invites []inboxInvite) int {
	n := 0
	for _, t := range threads {
		n += t.unread
	}
	for _, i := range invites {
		if i.unread {
			n++
		}
	}
	return n
}

// Inbox is userID's Messages panel: the newest inboxLimit conversations.
func (s *Store) Inbox(ctx context.Context, userID int64) (InboxView, error) {
	threads, err := s.inboxThreads(ctx, userID)
	if err != nil {
		return InboxView{}, err
	}
	invites, err := s.inboxInvites(ctx, userID)
	if err != nil {
		return InboxView{}, err
	}
	officerIDs, err := s.officerGuildIDs(ctx, userID)
	if err != nil {
		return InboxView{}, err
	}
	b := inboxBuilder{store: s, officerIDs: officerIDs}
	rows, err := b.rows(ctx, threads, invites)
	if err != nil {
		return InboxView{}, err
	}
	view := InboxView{Rows: rows, Unread: unreadOf(threads, invites), OfficerGuilds: []InboxGuild{}}
	for _, id := range officerIDs {
		view.OfficerGuilds = append(view.OfficerGuilds, b.guilds[id])
	}
	return view, nil
}

// inboxBuilder turns the threads and invites into rows, reading their guilds and characters once.
type inboxBuilder struct {
	store      *Store
	officerIDs []int64
	guilds     map[int64]InboxGuild
	apps       map[int64]Application
	chars      map[string]ApplicantCharacter
}

func (b *inboxBuilder) rows(ctx context.Context, threads []inboxThread, invites []inboxInvite) ([]InboxRow, error) {
	if err := b.load(ctx, threads, invites); err != nil {
		return nil, err
	}
	rows := make([]InboxRow, 0, len(threads)+len(invites))
	for _, t := range threads {
		if a, ok := b.apps[t.appID]; ok {
			rows = append(rows, b.threadRow(t, a))
		}
	}
	for _, i := range invites {
		rows = append(rows, b.inviteRow(i))
	}
	sort.SliceStable(rows, func(i, j int) bool { return rows[i].UpdatedAt.After(rows[j].UpdatedAt) })
	if len(rows) > inboxLimit {
		rows = rows[:inboxLimit]
	}
	return rows, nil
}

// load reads every guild, application and character the rows name.
func (b *inboxBuilder) load(ctx context.Context, threads []inboxThread, invites []inboxInvite) error {
	guildIDs := slices.Clone(b.officerIDs)
	appIDs := make([]int64, 0, len(threads))
	for _, t := range threads {
		guildIDs, appIDs = append(guildIDs, t.guildID), append(appIDs, t.appID)
	}
	keys := make([]string, 0, len(invites))
	for _, i := range invites {
		guildIDs, keys = append(guildIDs, i.guildID), append(keys, i.characterKey)
	}
	var err error
	if b.guilds, err = b.store.inboxGuilds(ctx, guildIDs); err != nil {
		return err
	}
	apps, err := b.store.applications(ctx, `select `+applicationColumns+` from guild_applications where id = any($1)`, appIDs)
	if err != nil {
		return err
	}
	b.apps = make(map[int64]Application, len(apps))
	for _, a := range apps {
		b.apps[a.ID] = a
	}
	b.chars, err = b.store.applicantCharacters(ctx, keys)
	return err
}

func (b *inboxBuilder) threadRow(t inboxThread, a Application) InboxRow {
	g := b.guilds[t.guildID]
	id, status := a.ID, a.Status
	row := InboxRow{
		Thread: threadIDApplication + strconv.FormatInt(id, 10), Kind: InboxApplication, Side: t.side,
		ApplicationID: &id, Guild: g, Character: inboxCharacter(a.Character), Status: &status,
		LastMessage: t.last, UpdatedAt: a.CreatedAt, Unread: t.unread,
		WebLink: g.Path + recruitPathSuffix,
	}
	if t.last == nil && strings.TrimSpace(a.Message) != "" {
		// The application's note is the thread's first word.
		row.LastMessage = &InboxMessage{Body: clipBody(a.Message, applicantBodyMax), Author: AuthorApplicant,
			Own: t.side == AuthorApplicant, At: a.CreatedAt}
	}
	if row.LastMessage != nil {
		row.UpdatedAt = row.LastMessage.At
	}
	if t.side == AuthorOfficer {
		row.WebLink = ApplicationWebPath(g.Path, id)
	}
	return row
}

func (b *inboxBuilder) inviteRow(i inboxInvite) InboxRow {
	g := b.guilds[i.guildID]
	row := InboxRow{
		Thread: threadIDInvite + strconv.FormatInt(i.guildID, 10), Kind: InboxInvite, Side: SideInvited,
		Guild: g, UpdatedAt: i.sentAt, WebLink: g.Path + recruitPathSuffix,
	}
	if c, ok := b.chars[i.characterKey]; ok {
		row.Character = inboxCharacter(c)
	}
	if i.unread {
		row.Unread = 1
	}
	return row
}

func inboxCharacter(c ApplicantCharacter) *InboxCharacter {
	return &InboxCharacter{CharacterKey: c.CharacterKey, Name: c.Name, Class: c.Class, Spec: c.Spec, SpecName: c.SpecName,
		Group: c.Group, Level: c.Level, ItemLevel: c.ItemLevel}
}

// recruitPathSuffix is the guild's recruit page under its path: the applicant's thread lives there.
const recruitPathSuffix = "/recruit"

// ApplicationWebPath is the officers' Applications page with one application open.
func ApplicationWebPath(guildPath string, applicationID int64) string {
	return fmt.Sprintf("%s/applications?app=%d", guildPath, applicationID)
}

// markApplicationThreadRead records that userID has read application appID's thread through its
// newest message.
func (s *Store) markApplicationThreadRead(ctx context.Context, userID, appID int64) error {
	if _, err := s.Pool.Exec(ctx, `
		insert into application_thread_reads (user_id, application_id, last_read_message_id)
		select $1, $2, coalesce(max(id), 0) from guild_application_messages where application_id = $2
		on conflict (user_id, application_id) do update
		set last_read_message_id = greatest(application_thread_reads.last_read_message_id, excluded.last_read_message_id),
		    read_at = now()`, userID, appID); err != nil {
		return fmt.Errorf("guilds: mark thread read: %w", err)
	}
	return nil
}
