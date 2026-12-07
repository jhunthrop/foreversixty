// api/internal/guilds/me_inbox_handler.go
//
// The top bar's reads (design/specs/2026-12-07-top-bar.md section 9, items 4, 5 and 9):
// GET /v1/me/inbox (the Messages panel), POST /v1/me/inbox/{thread}/read (one conversation
// read), and GET /v1/me/unread (the bar's counts and next raid in one cheap read). Any signed-in
// session; mounted with the Activity inbox (Service.Inbox).
package guilds

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	"github.com/jhunthrop/foreversixty/api/internal/events"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
)

const (
	inboxFail  = "could not load your messages just now"
	unreadFail = "could not load your counts just now"
	// barNextRaidWithin is how far ahead the bar's next raid looks.
	barNextRaidWithin = 7 * 24 * time.Hour
)

// mountTopBarRoutes registers the top bar's reads.
func mountTopBarRoutes(mux *http.ServeMux, s *Service) {
	mux.HandleFunc("GET /v1/me/inbox", auth.Require(s.getInbox))
	mux.HandleFunc("POST /v1/me/inbox/{thread}/read", auth.Require(s.readInboxThread))
	mux.HandleFunc("GET /v1/me/unread", auth.Require(s.getUnread))
}

// getInbox is GET /v1/me/inbox.
func (s *Service) getInbox(w http.ResponseWriter, r *http.Request) {
	view, err := s.Store.Inbox(r.Context(), auth.ActorFrom(r.Context()).UserID)
	if err != nil {
		s.fail(w, r, "inbox", err, inboxFail)
		return
	}
	httpx.CachePrivateNoStore(w)
	httpx.WriteOK(w, r, http.StatusOK, view)
}

// InboxUnread is the answer of a thread's read: the messages still unread.
type InboxUnread struct {
	Unread int `json:"unread"`
}

// readInboxThread is POST /v1/me/inbox/{thread}/read: the thread read through its newest
// message, and its Activity rows with it. 404 for a thread the reader is not in.
func (s *Service) readInboxThread(w http.ResponseWriter, r *http.Request) {
	ctx, uid := r.Context(), auth.ActorFrom(r.Context()).UserID
	err := s.ReadThread(ctx, uid, r.PathValue("thread"))
	if errors.Is(err, ErrNotFound) || errors.Is(err, ErrNotInThread) {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such conversation", nil)
		return
	}
	if err != nil {
		s.fail(w, r, "inbox_read", err, inboxFail)
		return
	}
	n, err := s.Store.MessagesUnread(ctx, uid)
	if err != nil {
		s.fail(w, r, "inbox_read", err, inboxFail)
		return
	}
	httpx.CachePrivateNoStore(w)
	httpx.WriteOK(w, r, http.StatusOK, InboxUnread{Unread: n})
}

// ReadThread marks thread ("application-42", "invite-7") read for userID. ErrNotFound for an id
// that names no thread, ErrNotInThread for an application the reader is not a side of.
func (s *Service) ReadThread(ctx context.Context, userID int64, thread string) error {
	if raw, ok := strings.CutPrefix(thread, threadIDApplication); ok {
		id, err := strconv.ParseInt(raw, 10, 64)
		if err != nil || id <= 0 {
			return ErrNotFound
		}
		return s.readApplicationThread(ctx, userID, id)
	}
	if raw, ok := strings.CutPrefix(thread, threadIDInvite); ok {
		id, err := strconv.ParseInt(raw, 10, 64)
		if err != nil || id <= 0 {
			return ErrNotFound
		}
		return s.inboxMark(ctx, userID, []events.Kind{events.LfgInvite}, "guild_id", id)
	}
	return ErrNotFound
}

// readApplicationThread checks the reader is a side of application appID and marks it read.
func (s *Service) readApplicationThread(ctx context.Context, userID, appID int64) error {
	guildID, err := s.Store.applicationGuild(ctx, appID)
	if err != nil {
		return err
	}
	a, err := s.Store.application(ctx, guildID, appID)
	if err != nil {
		return err
	}
	if _, err := s.threadRole(ctx, a, userID); err != nil {
		return err
	}
	return s.markThreadRead(ctx, userID, appID)
}

// markThreadRead marks an application thread the reader is a side of read, with its Activity rows.
func (s *Service) markThreadRead(ctx context.Context, userID, appID int64) error {
	if err := s.Store.markApplicationThreadRead(ctx, userID, appID); err != nil {
		return err
	}
	return s.inboxMark(ctx, userID, applicationThreadKinds, "application_id", appID)
}

// inboxMark marks the thread's Activity rows read, when the inbox is wired.
func (s *Service) inboxMark(ctx context.Context, userID int64, kinds []events.Kind, key string, id int64) error {
	if s.Inbox == nil {
		return nil
	}
	return s.Inbox.MarkThreadActivityRead(ctx, userID, kinds, key, strconv.FormatInt(id, 10))
}

// applicationGuild is the guild application appID was made to; ErrNotFound for none.
func (s *Store) applicationGuild(ctx context.Context, appID int64) (int64, error) {
	var guildID int64
	err := s.Pool.QueryRow(ctx, `select guild_id from guild_applications where id = $1`, appID).Scan(&guildID)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, ErrNotFound
	}
	if err != nil {
		return 0, fmt.Errorf("guilds: application guild: %w", err)
	}
	return guildID, nil
}

// UnreadView is GET /v1/me/unread: the bell's count (every group but messages), the Messages
// count, each group's count (they add up to notifications), and the bar's next raid.
type UnreadView struct {
	Notifications int                  `json:"notifications"`
	Messages      int                  `json:"messages"`
	ByGroup       map[events.Group]int `json:"by_group"`
	NextRaid      *BarNextRaid         `json:"next_raid"`
}

// BarNextRaid is the bar's next raid: the guild's next raid within a week, the reader's own
// sign-up state on it (null when not signed), In and Late signed, the zone's size (null for an
// open size) and the raid's page.
type BarNextRaid struct {
	GuildID  int64     `json:"guild_id"`
	RaidID   int64     `json:"raid_id"`
	Zone     string    `json:"zone"`
	ZoneName string    `json:"zone_name"`
	Title    string    `json:"title"`
	StartsAt time.Time `json:"starts_at"`
	OwnState *string   `json:"own_state"`
	Signed   int       `json:"signed"`
	Size     *int      `json:"size"`
	Path     string    `json:"path"`
}

// getUnread is GET /v1/me/unread[?guild_id=&character_key=]: guild_id names the guild whose
// next raid the bar shows (the current character's), else the soonest of every guild the reader
// is a verified member of; character_key picks the sign-up the own state reads.
func (s *Service) getUnread(w http.ResponseWriter, r *http.Request) {
	ctx, uid := r.Context(), auth.ActorFrom(r.Context()).UserID
	q := r.URL.Query()
	var guildID int64
	if raw := q.Get("guild_id"); raw != "" {
		id, err := strconv.ParseInt(raw, 10, 64)
		if err != nil || id <= 0 {
			httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "guild_id is a guild id",
				map[string]string{"guild_id": "a guild id"})
			return
		}
		guildID = id
	}
	view, err := s.Unread(ctx, uid, guildID, optionalString(q.Get("character_key")), time.Now())
	if err != nil {
		s.fail(w, r, "unread", err, unreadFail)
		return
	}
	httpx.CachePrivateNoStore(w)
	httpx.WriteOK(w, r, http.StatusOK, view)
}

func optionalString(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}

// Unread is the bar's one read for userID.
func (s *Service) Unread(ctx context.Context, userID, guildID int64, characterKey *string, now time.Time) (UnreadView, error) {
	counts, err := s.Inbox.UnreadCounts(ctx, userID)
	if err != nil {
		return UnreadView{}, err
	}
	messages, err := s.Store.MessagesUnread(ctx, userID)
	if err != nil {
		return UnreadView{}, err
	}
	next, err := s.Store.barNextRaid(ctx, userID, guildID, characterKey, now)
	if err != nil {
		return UnreadView{}, err
	}
	return UnreadView{Notifications: counts.Notifications, Messages: messages, ByGroup: counts.ByGroup, NextRaid: next}, nil
}

// barNextRaid is the soonest next raid within barNextRaidWithin of guildID (0: every guild userID
// is a verified member of); nil when none, or when userID is not a verified member of guildID.
func (s *Store) barNextRaid(ctx context.Context, userID, guildID int64, characterKey *string, now time.Time) (*BarNextRaid, error) {
	ids, err := s.memberGuildIDs(ctx, userID)
	if err != nil {
		return nil, err
	}
	if guildID != 0 {
		if !slices.Contains(ids, guildID) {
			return nil, nil
		}
		ids = []int64{guildID}
	}
	var best *BarNextRaid
	for _, id := range ids {
		next, err := s.guildBarNextRaid(ctx, userID, id, characterKey, now)
		if err != nil {
			return nil, err
		}
		if next != nil && (best == nil || next.StartsAt.Before(best.StartsAt)) {
			best = next
		}
	}
	return best, nil
}

// guildBarNextRaid is one guild's next raid as the bar shows it, nil past the week.
func (s *Store) guildBarNextRaid(ctx context.Context, userID, guildID int64, characterKey *string, now time.Time) (*BarNextRaid, error) {
	v, err := s.NextRaidFor(ctx, guildID, userID, characterKey, now)
	if err != nil || v == nil || v.StartsAt.After(now.Add(barNextRaidWithin)) {
		return nil, err
	}
	g, err := s.getGuild(ctx, guildID)
	if err != nil {
		return nil, err
	}
	next := &BarNextRaid{GuildID: guildID, RaidID: v.ID, Zone: v.Zone, ZoneName: v.ZoneName, Title: v.Title,
		StartsAt: v.StartsAt, Signed: v.Counts.In + v.Counts.Late, Size: v.Size, Path: RaidPagePath(GuildPagePath(g), v.ID)}
	if v.Own != nil {
		state := v.Own.State
		next.OwnState = &state
	}
	return next, nil
}

// memberGuildIDs is every guild userID is a verified member of.
func (s *Store) memberGuildIDs(ctx context.Context, userID int64) ([]int64, error) {
	rows, err := s.Pool.Query(ctx, `select guild_id from guild_members
		where user_id = $1 and verified_at is not null order by guild_id`, userID)
	if err != nil {
		return nil, fmt.Errorf("guilds: member guilds: %w", err)
	}
	ids, err := pgx.CollectRows(rows, pgx.RowTo[int64])
	if err != nil {
		return nil, fmt.Errorf("guilds: member guilds: %w", err)
	}
	return ids, nil
}
