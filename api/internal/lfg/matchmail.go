// api/internal/lfg/matchmail.go
//
// The weekly match emails (plan 2026-12-06-looking-for-guild, task 4): a player who listed a
// character, switched match emails on and has a verified email gets at most one email a week
// naming up to 3 recruiting guilds that fit, level III first, then the directory's ranking.
// Every email carries a one-click unsubscribe that clears email_matches on all of the player's
// listings; the link's token is random and stored, so a tampered one matches nothing.
package lfg

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"net/url"
	"regexp"
	"sort"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
	"github.com/jhunthrop/foreversixty/api/internal/mail"
	"github.com/jhunthrop/foreversixty/api/internal/schedule"
)

const (
	// MatchMailJobCommand is the Cloud Run job's command.
	MatchMailJobCommand = "match-mail"
	// MailEvery is the least time between two match emails to one player.
	MailEvery = 7 * 24 * time.Hour
	// MailGuilds is the most guilds one email names.
	MailGuilds = 3
	// UnsubscribePath is the emails' one-click unsubscribe.
	UnsubscribePath = "/v1/lfg/unsubscribe"
	tokenBytes      = 24
)

var tokenPattern = regexp.MustCompile(`^[0-9a-f]{48}$`)

// MatchMail is the weekly job and the unsubscribe route.
type MatchMail struct {
	Store  *Store
	Mailer mail.Mailer
	// PublicBaseURL is the site the email links; APIBaseURL serves the unsubscribe.
	PublicBaseURL, APIBaseURL string
	Log                       *slog.Logger
	Now                       func() time.Time
}

// MountUnsubscribe registers GET /v1/lfg/unsubscribe.
func MountUnsubscribe(mux *http.ServeMux, m *MatchMail) {
	mux.HandleFunc("GET "+UnsubscribePath, m.unsubscribe)
}

// MailResult counts one run.
type MailResult struct{ Players, Sent, NoMatch, Failed int }

func (m *MatchMail) now() time.Time {
	if m.Now != nil {
		return m.Now()
	}
	return time.Now()
}

// Run sends this week's emails to every player who is due one.
func (m *MatchMail) Run(ctx context.Context) (MailResult, error) {
	now := m.now()
	var res MailResult
	players, err := m.Store.live(ctx, Query{}, now)
	if err != nil {
		return res, err
	}
	byUser := map[int64][]listed{}
	for _, p := range players {
		if p.EmailMatches {
			byUser[p.UserID] = append(byUser[p.UserID], p)
		}
	}
	gs, err := m.Store.recruitingGuilds(ctx, 0)
	if err != nil {
		return res, err
	}
	var errs []error
	for userID, listings := range byUser {
		res.Players++
		sent, err := m.player(ctx, userID, listings, gs, now)
		switch {
		case err != nil:
			res.Failed++
			errs = append(errs, err)
		case sent:
			res.Sent++
		default:
			res.NoMatch++
		}
	}
	return res, errors.Join(errs...)
}

// player sends one player's email when they are due and something fits.
func (m *MatchMail) player(ctx context.Context, userID int64, listings []listed, gs []Guild, now time.Time) (bool, error) {
	picks := mailPicks(listings, gs, now)
	if len(picks) == 0 {
		return false, nil
	}
	email, token, prev, ok, err := m.Store.claimMail(ctx, userID, now)
	if err != nil || !ok {
		return false, err
	}
	msg, err := mail.Compose(m.letter(email, token, picks, now), now)
	if err == nil {
		err = m.Mailer.Send(ctx, msg)
	}
	if err != nil {
		if rerr := m.Store.restoreMail(ctx, userID, prev); rerr != nil {
			err = errors.Join(err, rerr)
		}
		return false, fmt.Errorf("lfg: match mail %d: %w", userID, err)
	}
	return true, nil
}

// mailPicks is up to MailGuilds guilds that fit any of the player's listings, each once at its
// best match: level III first, then the directory's ranking (level, fit, newest recruiting).
func mailPicks(listings []listed, gs []Guild, now time.Time) []Match {
	best := map[int64]Match{}
	for _, g := range gs {
		for _, p := range listings {
			mt, ok := match(p, g, now)
			if !ok {
				continue
			}
			if cur, seen := best[g.ID]; !seen || better(mt, cur) {
				best[g.ID] = mt
			}
		}
	}
	out := make([]Match, 0, len(best))
	for _, mt := range best {
		out = append(out, mt)
	}
	sort.Slice(out, func(i, j int) bool {
		a, b := out[i], out[j]
		if a.Guild.Level != b.Guild.Level {
			return a.Guild.Level > b.Guild.Level
		}
		if a.Wanted != b.Wanted || a.Overlap != b.Overlap || a.Language != b.Language {
			return better(a, b)
		}
		if at, bt := updatedOf(a.Guild), updatedOf(b.Guild); !at.Equal(bt) {
			return at.After(bt)
		}
		return a.Guild.ID < b.Guild.ID
	})
	return out[:min(len(out), MailGuilds)]
}

func updatedOf(g Guild) time.Time {
	if g.UpdatedAt == nil {
		return time.Time{}
	}
	return *g.UpdatedAt
}

var levelWords = [...]string{"", "Level I", "Level II", "Level III"}

// letter is the email: each guild with its level, realm type and raid nights in the player's
// own clock, a link to the recruiting directory for their class, and the unsubscribe.
func (m *MatchMail) letter(to, token string, picks []Match, now time.Time) mail.Letter {
	first := picks[0].Player
	facts := make([]mail.Fact, len(picks))
	for i, p := range picks {
		g := p.Guild
		parts := []string{strings.ToUpper(g.Region) + " " + rulesetWord(g.Ruleset)}
		if w := levelWords[min(g.Level, 3)]; w != "" {
			parts = append([]string{w}, parts...)
		}
		if nights := nightsWords(schedule.Local(g.Schedule, g.Loc(), schedule.Location(first.Timezone), now)); nights != "" {
			parts = append(parts, nights)
		}
		facts[i] = mail.Fact{Label: g.Name, Value: strings.Join(parts, " · ")}
	}
	q := url.Values{"class": {first.Character.Class}}
	unsubscribe := m.APIBaseURL + UnsubscribePath + "?token=" + token
	return mail.Letter{
		To: to, Subject: fmt.Sprintf("%d %s looking for a player like %s", len(picks), guildWord(len(picks)), first.Character.Name),
		Preheader: "Recruiting guilds that fit your class and your nights",
		Heading:   "Guilds that fit you this week",
		Lead: fmt.Sprintf("%s is looking for a guild. These recruiting guilds want your class and raid when you can.",
			first.Character.Name),
		Facts:  facts,
		Note:   "You get this once a week because match emails are on. Stop them in one click: " + unsubscribe,
		Action: mail.Action{Label: "See recruiting guilds", URL: m.PublicBaseURL + "/guild?" + q.Encode()},
	}
}

func guildWord(n int) string {
	if n == 1 {
		return "guild"
	}
	return "guilds"
}

func rulesetWord(r string) string {
	switch r {
	case character.RulesetPvP:
		return "PvP"
	case character.RulesetRP:
		return "RP"
	case character.RulesetHardcore:
		return "Hardcore"
	}
	return "Normal"
}

// nightsWords is "Wed and Thu at 20:00 your time"; "" for no schedule.
func nightsWords(slots []schedule.Slot) string {
	if len(slots) == 0 {
		return ""
	}
	var days []string
	for _, s := range slots {
		d := dayShort[s.Day]
		if len(days) == 0 || days[len(days)-1] != d {
			days = append(days, d)
		}
	}
	list := days[0]
	if len(days) > 1 {
		list = strings.Join(days[:len(days)-1], ", ") + " and " + days[len(days)-1]
	}
	return list + " at " + slots[0].Start + " your time"
}

// claimMail marks the player mailed now when their last email is at least MailEvery old, and
// answers their address, their unsubscribe token and the previous send (to restore on failure).
// ok is false for a player not due or with no email.
func (s *Store) claimMail(ctx context.Context, userID int64, now time.Time) (string, string, *time.Time, bool, error) {
	token, err := newToken()
	if err != nil {
		return "", "", nil, false, err
	}
	var email string
	var prev *time.Time
	err = s.Pool.QueryRow(ctx, `with u as (select email from users where id = $1 and email is not null),
		old as (select sent_at from lfg_mail where user_id = $1),
		up as (insert into lfg_mail as m (user_id, token, sent_at) select $1, $2, $3 from u
		  on conflict (user_id) do update set sent_at = excluded.sent_at
		  where m.sent_at is null or m.sent_at <= $4
		  returning m.token)
		select u.email, up.token, (select sent_at from old) from u, up`,
		userID, token, now, now.Add(-MailEvery)).Scan(&email, &token, &prev)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", "", nil, false, nil
	}
	if err != nil {
		return "", "", nil, false, fmt.Errorf("lfg: claim mail %d: %w", userID, err)
	}
	return email, token, prev, true, nil
}

func (s *Store) restoreMail(ctx context.Context, userID int64, prev *time.Time) error {
	if _, err := s.Pool.Exec(ctx, `update lfg_mail set sent_at = $2 where user_id = $1`, userID, prev); err != nil {
		return fmt.Errorf("lfg: restore mail %d: %w", userID, err)
	}
	return nil
}

// Unsubscribe clears email_matches on every listing of the token's player.
func (s *Store) Unsubscribe(ctx context.Context, token string) error {
	if !tokenPattern.MatchString(token) {
		return ErrUnknownMailToken
	}
	var userID int64
	err := s.Pool.QueryRow(ctx, `select user_id from lfg_mail where token = $1`, token).Scan(&userID)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrUnknownMailToken
	}
	if err != nil {
		return fmt.Errorf("lfg: unsubscribe: %w", err)
	}
	if _, err := s.Pool.Exec(ctx, `update lfg_listings set email_matches = false where user_id = $1`, userID); err != nil {
		return fmt.Errorf("lfg: unsubscribe %d: %w", userID, err)
	}
	return nil
}

func newToken() (string, error) {
	b := make([]byte, tokenBytes)
	if _, err := rand.Read(b); err != nil {
		return "", fmt.Errorf("lfg: token: %w", err)
	}
	return hex.EncodeToString(b), nil
}

// unsubscribe is GET /v1/lfg/unsubscribe?token=: no sign-in, the token is the proof. It sends the
// player to the Looking for guild page, which says the emails stopped.
func (m *MatchMail) unsubscribe(w http.ResponseWriter, r *http.Request) {
	err := m.Store.Unsubscribe(r.Context(), r.URL.Query().Get("token"))
	if errors.Is(err, ErrUnknownMailToken) {
		httpx.WriteError(w, r, http.StatusBadRequest, "bad_token", "that unsubscribe link is not valid", nil)
		return
	}
	if err != nil {
		if m.Log != nil {
			m.Log.Error("lfg", "op", "unsubscribe", "err", err)
		}
		httpx.WriteError(w, r, http.StatusInternalServerError, "internal", failMessage, nil)
		return
	}
	http.Redirect(w, r, m.PublicBaseURL+"/looking-for-guild?emails=off", http.StatusSeeOther)
}
