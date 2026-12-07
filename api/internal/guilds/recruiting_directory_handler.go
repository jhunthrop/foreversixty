// api/internal/guilds/recruiting_directory_handler.go
//
// The directory's request parsing and routes: GET /v1/guilds/recruiting in directory mode (any
// of directoryParams present) and GET /v1/guilds/featured (the home page's Featured places).
// Every bad parameter is a 422 naming it; the legacy request keeps its 400s.
package guilds

import (
	"net/http"
	"net/url"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
	"github.com/jhunthrop/foreversixty/api/internal/raidspec"
	"github.com/jhunthrop/foreversixty/api/internal/schedule"
)

// directoryParams are the parameters only the directory reads; any one of them switches
// GET /v1/guilds/recruiting from the apps' legacy list to the directory.
var directoryParams = []string{"page", "limit", "role", "class", "days", "after", "before", "tz",
	"play_style", "loot", "language"}

// isDirectoryRequest reports whether the request asks for the directory.
func isDirectoryRequest(p url.Values) bool {
	for _, k := range directoryParams {
		if p.Has(k) {
			return true
		}
	}
	return false
}

// errParam is a directory parameter that breaks a rule.
type errParam struct{ field, rule string }

// directoryQuery validates a directory request.
func directoryQuery(p url.Values) (DirectoryQuery, *errParam) {
	q := DirectoryQuery{After: noClock, Before: noClock, Loc: time.UTC, Page: 1, Limit: directoryLimit,
		Faction: strings.ToLower(p.Get("faction")), Region: strings.ToLower(p.Get("region")),
		Ruleset: strings.ToLower(p.Get("ruleset")), Role: strings.ToLower(p.Get("role")),
		Class: strings.ToLower(p.Get("class"))}
	for _, check := range []func(url.Values, *DirectoryQuery) *errParam{
		parseRealm, parseWho, parseDetails, parseTimes, parsePaging,
	} {
		if bad := check(p, &q); bad != nil {
			return q, bad
		}
	}
	return q, nil
}

func parseRealm(_ url.Values, q *DirectoryQuery) *errParam {
	if q.Faction != "" && q.Faction != "alliance" && q.Faction != "horde" {
		return &errParam{"faction", "alliance or horde"}
	}
	if q.Region != "" && !character.ValidRegion(q.Region) {
		return &errParam{"region", strings.Join(character.Regions, ", ")}
	}
	if q.Ruleset != "" && !character.ValidRuleset(q.Ruleset) {
		return &errParam{"ruleset", strings.Join(character.Rulesets, ", ")}
	}
	return nil
}

func parseWho(p url.Values, q *DirectoryQuery) *errParam {
	if q.Role != "" && directoryRoles[q.Role] == "" {
		return &errParam{"role", "tank, healer or damage"}
	}
	if q.Class != "" && raidspec.ForClass(q.Class) == nil {
		return &errParam{"class", "one of " + strings.Join(raidspec.ClassOrder, ", ")}
	}
	if key := p.Get("spec"); key != "" {
		sp, ok := raidspec.ByKey(key)
		if !ok {
			return &errParam{"spec", "a specs.json key such as warrior-fury"}
		}
		q.Spec = &sp
	}
	return nil
}

func parseDetails(p url.Values, q *DirectoryQuery) *errParam {
	q.PlayStyle, q.Loot = strings.ToLower(p.Get("play_style")), strings.ToLower(p.Get("loot"))
	q.Language = strings.ToLower(p.Get("language"))
	if q.PlayStyle != "" && !slices.Contains(RecruitPlayStyles, q.PlayStyle) {
		return &errParam{"play_style", strings.Join(RecruitPlayStyles, ", ")}
	}
	if q.Loot != "" && !slices.Contains(RecruitLootRules, q.Loot) {
		return &errParam{"loot", strings.Join(RecruitLootRules, ", ")}
	}
	if q.Language != "" && !languageCode.MatchString(q.Language) {
		return &errParam{"language", "a two-letter language code like en"}
	}
	return nil
}

func parseTimes(p url.Values, q *DirectoryQuery) *errParam {
	if tz := p.Get("tz"); tz != "" {
		// LoadLocation also reads a path; an IANA name never holds "..".
		loc, err := time.LoadLocation(tz)
		if err != nil || strings.Contains(tz, "..") || strings.HasPrefix(tz, "/") {
			return &errParam{"tz", "an IANA time zone such as America/Chicago"}
		}
		q.Loc = loc
	}
	if days := p.Get("days"); days != "" {
		for _, d := range strings.Split(days, ",") {
			n, err := strconv.Atoi(strings.TrimSpace(d))
			if err != nil || n < 0 || n > 6 {
				return &errParam{"days", "a comma list of 0 (Sunday) to 6 (Saturday)"}
			}
			if !slices.Contains(q.Days, n) {
				q.Days = append(q.Days, n)
			}
		}
	}
	for _, f := range []struct {
		name string
		into *int
	}{{"after", &q.After}, {"before", &q.Before}} {
		if v := p.Get(f.name); v != "" {
			if !schedule.ValidClock(v) {
				return &errParam{f.name, "a time like 19:00"}
			}
			*f.into = schedule.Clock(v)
		}
	}
	return nil
}

func parsePaging(p url.Values, q *DirectoryQuery) *errParam {
	if v := p.Get("page"); v != "" {
		n, err := strconv.Atoi(v)
		if err != nil || n < 1 {
			return &errParam{"page", "a page number from 1"}
		}
		q.Page = n
	}
	if v := p.Get("limit"); v != "" {
		n, err := strconv.Atoi(v)
		if err != nil || n < 1 || n > directoryLimitMax {
			return &errParam{"limit", "1 to " + strconv.Itoa(directoryLimitMax)}
		}
		q.Limit = n
	}
	return nil
}

func writeBadParam(w http.ResponseWriter, r *http.Request, bad *errParam) {
	httpx.WriteError(w, r, http.StatusUnprocessableEntity, "invalid", "that is not a valid "+bad.field,
		map[string]string{bad.field: bad.rule})
}

// directory is GET /v1/guilds/recruiting in directory mode.
func (s *Service) directory(w http.ResponseWriter, r *http.Request) {
	q, bad := directoryQuery(r.URL.Query())
	if bad != nil {
		writeBadParam(w, r, bad)
		return
	}
	out, err := s.Store.Directory(r.Context(), q, time.Now())
	if err != nil {
		s.fail(w, r, "directory", err, "could not list the recruiting guilds just now")
		return
	}
	httpx.CachePublic(w, recruitingCacheSeconds*time.Second, 0)
	httpx.WriteOK(w, r, http.StatusOK, out)
}

// featured is GET /v1/guilds/featured?n=: the home page's Featured places, level II and III
// guilds that recruit, rotated daily; the directory's filters narrow it when given.
func (s *Service) featured(w http.ResponseWriter, r *http.Request) {
	p := r.URL.Query()
	q, bad := directoryQuery(p)
	if bad != nil {
		writeBadParam(w, r, bad)
		return
	}
	n := homeFeatured
	if v := p.Get("n"); v != "" {
		parsed, err := strconv.Atoi(v)
		if err != nil || parsed < 1 || parsed > homeFeatured {
			writeBadParam(w, r, &errParam{"n", "1 to " + strconv.Itoa(homeFeatured)})
			return
		}
		n = parsed
	}
	q.MinLevel = homeFeaturedLevel
	rows, err := s.Store.FeaturedGuilds(r.Context(), q, time.Now(), n)
	if err != nil {
		s.fail(w, r, "featured", err, "could not list the featured guilds just now")
		return
	}
	httpx.CachePublic(w, recruitingCacheSeconds*time.Second, 0)
	httpx.WriteOK(w, r, http.StatusOK, map[string]any{"guilds": rows})
}
