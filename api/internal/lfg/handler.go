// api/internal/lfg/handler.go
//
// Looking for guild's routes: the public directory, the owner's listing editor (owner only, by
// the character's region/ruleset/name like every character route), an officer's invite to
// apply, and the match emails' one-click unsubscribe (no sign-in; the token is the proof).
package lfg

import (
	"encoding/json"
	"errors"
	"net/http"
	"net/url"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
	"github.com/jhunthrop/foreversixty/api/internal/raidspec"
	"github.com/jhunthrop/foreversixty/api/internal/schedule"
)

const (
	maxBody = 8 << 10
	// writesPerHour is each account's budget of listing writes and invites.
	writesPerHour = 60
	failMessage   = "could not do that just now"
)

// Mount registers the routes.
func Mount(mux *http.ServeMux, s *Service) {
	perAccount := httpx.RateLimitByKey(writesPerHour, time.Hour, func(r *http.Request) (string, bool) {
		id := auth.ActorFrom(r.Context()).UserID
		return strconv.FormatInt(id, 10), id != 0
	})
	write := func(pattern string, h http.HandlerFunc) {
		mux.Handle(pattern, auth.RequireSession(perAccount(h).ServeHTTP))
	}
	mux.HandleFunc("GET /v1/lfg", s.directory)
	mux.HandleFunc("GET /v1/me/lfg", auth.RequireSession(s.mine))
	const listing = "/v1/characters/{region}/{ruleset}/{name}/lfg"
	write("PUT "+listing, s.put)
	write("DELETE "+listing, s.delete)
	write("POST "+listing+"/refresh", s.refresh)
	write("POST /v1/guilds/{id}/lfg-invites", s.invite)
}

// characterKey is the path's character key, "region/ruleset/slug".
func characterKey(r *http.Request) (string, bool) {
	region, ruleset := strings.ToLower(r.PathValue("region")), strings.ToLower(r.PathValue("ruleset"))
	slug := character.Slug(r.PathValue("name"))
	if !character.ValidRegion(region) || !character.ValidRuleset(ruleset) || !character.ValidSlug(slug) {
		return "", false
	}
	return region + "/" + ruleset + "/" + slug, true
}

func (s *Service) fail(w http.ResponseWriter, r *http.Request, op string, err error) {
	var bad ErrInvalid
	var mismatch ErrInviteMismatch
	switch {
	case errors.As(err, &mismatch):
		httpx.WriteError(w, r, http.StatusUnprocessableEntity, "invite_mismatch",
			"that character could never join your guild", map[string]string{"field": mismatch.Field})
	case errors.As(err, &bad):
		httpx.WriteError(w, r, http.StatusUnprocessableEntity, "invalid", "that is not a valid "+bad.Field,
			map[string]string{bad.Field: bad.Rule})
	case errors.Is(err, ErrNotYours):
		httpx.WriteError(w, r, http.StatusForbidden, "forbidden", "that is not one of your characters", nil)
	case errors.Is(err, ErrNotOfficer):
		httpx.WriteError(w, r, http.StatusForbidden, "forbidden", "you must be an officer of a recruiting guild", nil)
	case errors.Is(err, ErrNoListing):
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "that character is not looking for a guild", nil)
	case errors.Is(err, ErrNoVerifiedEmail):
		httpx.WriteError(w, r, http.StatusUnprocessableEntity, "no_verified_email",
			"match emails need an email on your account", map[string]string{"email_matches": "sign in by email once"})
	case errors.Is(err, ErrAlreadyInvited):
		httpx.WriteError(w, r, http.StatusConflict, "already_invited", "your guild invited this player in the last 30 days", nil)
	case errors.Is(err, ErrInviteBudget):
		httpx.WriteError(w, r, http.StatusTooManyRequests, "invite_budget", "your guild has sent 20 invites today", nil)
	default:
		s.log().Error("lfg", "op", op, "err", err)
		httpx.WriteError(w, r, http.StatusInternalServerError, "internal", failMessage, nil)
	}
}

func (s *Service) put(w http.ResponseWriter, r *http.Request) {
	key, ok := characterKey(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such character", nil)
		return
	}
	var in Input
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody)).Decode(&in); err != nil {
		httpx.WriteError(w, r, http.StatusBadRequest, "bad_request", "the body is not a listing", nil)
		return
	}
	out, err := s.Put(r.Context(), auth.ActorFrom(r.Context()).UserID, key, in)
	if err != nil {
		s.fail(w, r, "put", err)
		return
	}
	httpx.WriteOK(w, r, http.StatusOK, out)
}

func (s *Service) delete(w http.ResponseWriter, r *http.Request) {
	key, ok := characterKey(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such character", nil)
		return
	}
	if err := s.Delete(r.Context(), auth.ActorFrom(r.Context()).UserID, key); err != nil {
		s.fail(w, r, "delete", err)
		return
	}
	httpx.WriteOK(w, r, http.StatusOK, map[string]bool{"looking": false})
}

func (s *Service) refresh(w http.ResponseWriter, r *http.Request) {
	key, ok := characterKey(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such character", nil)
		return
	}
	out, err := s.Refresh(r.Context(), auth.ActorFrom(r.Context()).UserID, key)
	if err != nil {
		s.fail(w, r, "refresh", err)
		return
	}
	httpx.WriteOK(w, r, http.StatusOK, out)
}

func (s *Service) mine(w http.ResponseWriter, r *http.Request) {
	out, err := s.Mine(r.Context(), auth.ActorFrom(r.Context()).UserID)
	if err != nil {
		s.fail(w, r, "mine", err)
		return
	}
	httpx.CachePrivateNoStore(w)
	httpx.WriteOK(w, r, http.StatusOK, out)
}

func (s *Service) invite(w http.ResponseWriter, r *http.Request) {
	guildID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || guildID <= 0 {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	var in struct {
		CharacterKey string `json:"character_key"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody)).Decode(&in); err != nil || in.CharacterKey == "" {
		httpx.WriteError(w, r, http.StatusBadRequest, "bad_request", "name the character to invite", nil)
		return
	}
	if err := s.Invite(r.Context(), auth.ActorFrom(r.Context()).UserID, guildID, in.CharacterKey); err != nil {
		s.fail(w, r, "invite", err)
		return
	}
	httpx.WriteOK(w, r, http.StatusCreated, map[string]bool{"invited": true})
}

func (s *Service) directory(w http.ResponseWriter, r *http.Request) {
	q, field, rule := parseQuery(r.URL.Query())
	if field != "" {
		httpx.WriteError(w, r, http.StatusUnprocessableEntity, "invalid", "that is not a valid "+field,
			map[string]string{field: rule})
		return
	}
	out, err := s.Directory(r.Context(), q, auth.ActorFrom(r.Context()).UserID)
	if err != nil {
		s.fail(w, r, "directory", err)
		return
	}
	// The officer's invite guilds ride the answer, so it is never shared between viewers.
	httpx.CachePrivateNoStore(w)
	httpx.WriteOK(w, r, http.StatusOK, out)
}

// parseQuery validates the directory's parameters; field and rule name the first bad one.
func parseQuery(p url.Values) (Query, string, string) {
	low := func(k string) string { return strings.ToLower(strings.TrimSpace(p.Get(k))) }
	q := Query{Role: low("role"), Class: low("class"), Spec: low("spec"), Faction: low("faction"), Region: low("region"),
		Ruleset: low("ruleset"), Language: low("language"), PlayStyle: low("play_style"), Loc: time.UTC,
		Filter: schedule.Filter{After: schedule.NoClock, Before: schedule.NoClock}, Page: 1, Limit: PageLimit}
	checks := []struct {
		field, rule string
		bad         bool
	}{
		{"role", "tank, healer or damage", q.Role != "" && !slices.Contains(Roles, q.Role)},
		{"class", "one of " + strings.Join(raidspec.ClassOrder, ", "), q.Class != "" && raidspec.ForClass(q.Class) == nil},
		{"spec", "a spec key such as priest-holy", q.Spec != "" && !validSpecKey(q.Spec)},
		{"faction", "alliance or horde", q.Faction != "" && q.Faction != "alliance" && q.Faction != "horde"},
		{"region", strings.Join(character.Regions, ", "), q.Region != "" && !character.ValidRegion(q.Region)},
		{"ruleset", strings.Join(character.Rulesets, ", "), q.Ruleset != "" && !character.ValidRuleset(q.Ruleset)},
		{"language", "a two-letter language code like en", q.Language != "" && !languageCode.MatchString(q.Language)},
		{"play_style", strings.Join(guilds.RecruitPlayStyles, ", "),
			q.PlayStyle != "" && !slices.Contains(guilds.RecruitPlayStyles, q.PlayStyle)},
	}
	for _, c := range checks {
		if c.bad {
			return q, c.field, c.rule
		}
	}
	if field, rule := parseTimes(p, &q); field != "" {
		return q, field, rule
	}
	field, rule := parsePaging(p, &q)
	return q, field, rule
}

func validSpecKey(key string) bool {
	_, ok := raidspec.ByKey(key)
	return ok
}

func parseTimes(p url.Values, q *Query) (string, string) {
	if tz := p.Get("tz"); tz != "" {
		loc, ok := schedule.ParseZone(tz)
		if !ok {
			return "tz", "an IANA time zone such as America/Chicago"
		}
		q.Loc = loc
	}
	if days := p.Get("days"); days != "" {
		for _, d := range strings.Split(days, ",") {
			n, err := strconv.Atoi(strings.TrimSpace(d))
			if err != nil || n < 0 || n > 6 {
				return "days", "a comma list of 0 (Sunday) to 6 (Saturday)"
			}
			if !slices.Contains(q.Filter.Days, n) {
				q.Filter.Days = append(q.Filter.Days, n)
			}
		}
	}
	for _, f := range []struct {
		name string
		into *int
	}{{"after", &q.Filter.After}, {"before", &q.Filter.Before}} {
		if v := p.Get(f.name); v != "" {
			if !schedule.ValidClock(v) {
				return f.name, "a time like 19:00"
			}
			*f.into = schedule.Clock(v)
		}
	}
	return "", ""
}

func parsePaging(p url.Values, q *Query) (string, string) {
	if v := p.Get("page"); v != "" {
		n, err := strconv.Atoi(v)
		if err != nil || n < 1 {
			return "page", "a page number from 1"
		}
		q.Page = n
	}
	if v := p.Get("limit"); v != "" {
		n, err := strconv.Atoi(v)
		if err != nil || n < 1 || n > PageLimitMax {
			return "limit", "1 to " + strconv.Itoa(PageLimitMax)
		}
		q.Limit = n
	}
	return "", ""
}
