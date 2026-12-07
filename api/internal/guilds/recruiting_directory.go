// api/internal/guilds/recruiting_directory.go
//
// The Recruiting guilds directory (plan 2026-12-06-recruiting-guilds, task 2): GET
// /v1/guilds/recruiting with `page` or any of the directory's own parameters answers
// {guilds, featured, total, page} instead of the apps' legacy {rows} (recruiting.go, unchanged).
// Hard filters drop a guild (realm, faction, play style, loot, language, a wanted list that names
// other classes, a schedule that misses the viewer's days and hours); a guild with no structured
// schedule is never dropped by a day or hour filter it cannot answer, it only sorts after the
// guilds that match. Ranking: support level (3 to 0), then match score, then recruit_updated_at.
// Featured: up to 3 level III guilds among the matches, rotated daily, left out of the
// ranked pages so no guild shows twice.
package guilds

import (
	"context"
	"encoding/json"
	"fmt"
	"hash/fnv"
	"sort"
	"strconv"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/raidspec"
	"github.com/jhunthrop/foreversixty/api/internal/schedule"
)

const (
	// directoryLimit and directoryLimitMax are a page's default and largest size.
	directoryLimit    = 20
	directoryLimitMax = 48
	// directoryFeatured is the most guilds the Featured row holds, and directoryFeaturedLevel the
	// level a guild needs for it.
	directoryFeatured      = 3
	directoryFeaturedLevel = 3
	// homeFeatured and homeFeaturedLevel are the home page's Featured places (GET /v1/guilds/featured).
	homeFeatured      = 4
	homeFeaturedLevel = 2
	// SupportCountedSQL is the guild_supports statuses that count toward a guild's support: the
	// one list, shared with the support package.
	SupportCountedSQL = `('active', 'past_due')`
)

// noClock marks an unset after or before filter.
const noClock = schedule.NoClock

// directoryRoles maps the role filter's words to the raid roles specs carry.
var directoryRoles = map[string]string{"tank": RoleTank, "healer": RoleHealer, "damage": RoleDPS}

// DirectoryGuild is one directory row: the legacy row's fields with their meaning, then the card.
type DirectoryGuild struct {
	RecruitingGuild
	Region        string        `json:"region"`
	Ruleset       string        `json:"ruleset"`
	Level         int           `json:"level"`
	Supporters    int           `json:"supporters"`
	PlayStyle     *string       `json:"play_style"`
	Loot          *string       `json:"loot"`
	Language      string        `json:"language"`
	ScheduleLocal []RecruitSlot `json:"schedule_local"`
	// Matched is whether the structured schedule answered the viewer's days and hours (true with
	// no such filter); false for a guild with no schedule under one.
	Matched   bool          `json:"schedule_matched"`
	Pitch     string        `json:"pitch"`
	Wanted    []WantedEntry `json:"wanted"`
	Members   int           `json:"members"`
	Path      string        `json:"path"`
	HeaderURL *string       `json:"header_url"`
	UpdatedAt *time.Time    `json:"updated_at"`
	// BossesRaid, BossesDown and BossesTotal are the guild's progress in the first-tier raid it
	// has the most kills in (ProgressIn, public reports only): "Onyxia's Lair 1/1".
	BossesRaid  string `json:"bosses_raid"`
	BossesDown  int    `json:"bosses_down"`
	BossesTotal int    `json:"bosses_total"`
	score       int
	// zone is the guild's raid time zone.
	zone string
}

// Directory is the directory's answer.
type Directory struct {
	Guilds   []DirectoryGuild `json:"guilds"`
	Featured []DirectoryGuild `json:"featured"`
	Total    int              `json:"total"`
	Page     int              `json:"page"`
}

// DirectoryQuery is a validated directory request. Days, After and Before are in Loc.
type DirectoryQuery struct {
	Spec                      *raidspec.Spec
	Role, Class               string
	Faction, Region, Ruleset  string
	PlayStyle, Loot, Language string
	Days                      []int
	After, Before             int
	Loc                       *time.Location
	Page, Limit               int
	// MinLevel bounds the guilds considered (the Featured reads); 0 lists every level.
	MinLevel int
}

// hasTimeFilter reports whether the viewer asked for days or hours.
func (q DirectoryQuery) hasTimeFilter() bool { return q.timeFilter().Asks() }

// timeFilter is q's days and hours.
func (q DirectoryQuery) timeFilter() schedule.Filter {
	return schedule.Filter{Days: q.Days, After: q.After, Before: q.Before}
}

const directorySQL = `
select g.id, g.name, g.region, g.ruleset, coalesce(g.faction, ''), g.crest_key, g.recruit_nights,
       g.recruit_wanted, coalesce(nullif(g.raid_timezone, ''), 'UTC'), g.support_level,
       (select count(*) from guild_supports gs where gs.guild_id = g.id and gs.status in ` + SupportCountedSQL + `),
       g.recruit_play_style, g.recruit_loot, g.recruit_language, g.recruit_schedule, g.recruit_pitch,
       (select count(*) from guild_members m where m.guild_id = g.id and m.verified_at is not null),
       g.recruit_updated_at, g.header_key
from guilds g
where g.recruit_open and g.support_level >= $1
  and ($2 = '' or g.faction = $2) and ($3 = '' or g.region = $3) and ($4 = '' or g.ruleset = $4)
  and ($5 = '' or g.recruit_play_style = $5) and ($6 = '' or g.recruit_loot = $6)
  and ($7 = '' or g.recruit_language = $7)`

// directoryCandidates reads every open guild past the SQL filters, as rows not yet matched.
func (s *Store) directoryCandidates(ctx context.Context, q DirectoryQuery) ([]DirectoryGuild, error) {
	rows, err := s.Pool.Query(ctx, directorySQL, q.MinLevel, q.Faction, q.Region, q.Ruleset,
		q.PlayStyle, q.Loot, q.Language)
	if err != nil {
		return nil, fmt.Errorf("guilds: directory: %w", err)
	}
	defer rows.Close()
	var out []DirectoryGuild
	for rows.Next() {
		var d DirectoryGuild
		var crest, header *string
		var wanted, schedule []byte
		var level int16
		if err := rows.Scan(&d.GuildID, &d.Name, &d.Region, &d.Ruleset, &d.Faction, &crest, &d.Schedule,
			&wanted, &d.zone, &level, &d.Supporters, &d.PlayStyle, &d.Loot, &d.Language, &schedule, &d.Pitch,
			&d.Members, &d.UpdatedAt, &header); err != nil {
			return nil, fmt.Errorf("guilds: directory: %w", err)
		}
		d.Level = int(level)
		d.CrestURL = CrestURL(s.APIBaseURL, d.GuildID, crest)
		// The header image on the card is a level I perk.
		if d.Level >= HeaderMinLevel {
			d.HeaderURL = HeaderURL(s.APIBaseURL, d.GuildID, header)
		}
		d.Path = GuildPagePath(Guild{Region: d.Region, Ruleset: d.Ruleset, Name: d.Name})
		if err := json.Unmarshal(wanted, &d.Wanted); err != nil {
			return nil, fmt.Errorf("guilds: directory wanted %d: %w", d.GuildID, err)
		}
		d.Wanted = describeWanted(d.Wanted)
		if err := json.Unmarshal(schedule, &d.ScheduleLocal); err != nil {
			return nil, fmt.Errorf("guilds: directory schedule %d: %w", d.GuildID, err)
		}
		out = append(out, d)
	}
	return out, rows.Err()
}

// matchDirectory keeps the candidates q matches, converts their schedules to the viewer's zone,
// scores them and ranks them.
func matchDirectory(cands []DirectoryGuild, q DirectoryQuery, now time.Time) []DirectoryGuild {
	out := []DirectoryGuild{}
	for _, d := range cands {
		wantedScore, ok := wantedMatch(d.Wanted, q)
		if !ok {
			continue
		}
		d.ScheduleLocal = schedule.Local(d.ScheduleLocal, guildLocation(&d.zone), q.Loc, now)
		d.Matched = true
		if q.hasTimeFilter() {
			if len(d.ScheduleLocal) > 0 && !schedule.Fits(d.ScheduleLocal, q.timeFilter()) {
				continue
			}
			d.Matched = len(d.ScheduleLocal) > 0
		}
		d.score = wantedScore
		if d.Matched {
			d.score++
		}
		d.Needs = needsWord(q)
		out = append(out, d)
	}
	rankDirectory(out)
	return out
}

// wantedMatch reports whether a wanted list takes what q asks for (WantedFits).
func wantedMatch(wanted []WantedEntry, q DirectoryQuery) (int, bool) {
	return WantedFits(wanted, q.Spec, q.Class, q.Role)
}

// WantedFits reports whether a wanted list takes a spec, class and role (each optional; the
// role is tank, healer or damage). An empty list takes everyone, and so does an empty ask; the
// score is 1 when the list names it outright. Looking for guild's matchers read it too.
func WantedFits(wanted []WantedEntry, spec *raidspec.Spec, class, role string) (int, bool) {
	if spec == nil && class == "" && role == "" {
		return 0, true
	}
	if len(wanted) == 0 {
		return 0, true
	}
	for _, w := range wanted {
		if entryTakes(w, spec, class, role) {
			return 1, true
		}
	}
	return 0, false
}

// entryTakes reports whether one wanted line takes the spec, class and role.
func entryTakes(w WantedEntry, spec *raidspec.Spec, class, role string) bool {
	if spec != nil && (w.Class != spec.Class || (w.Spec != nil && *w.Spec != spec.Key)) {
		return false
	}
	if class != "" && w.Class != class {
		return false
	}
	if role == "" {
		return true
	}
	want := directoryRoles[role]
	if w.Spec != nil {
		sp, ok := raidspec.ByKey(*w.Spec)
		return ok && sp.Role == want
	}
	for _, sp := range raidspec.ForClass(w.Class) {
		if sp.Role == want {
			return true
		}
	}
	return false
}

// needsWord is the role words the legacy row's needs field carries: the asked spec's or role's.
func needsWord(q DirectoryQuery) string {
	if q.Spec != nil {
		return recruitingNeeds[q.Spec.Role]
	}
	return q.Role
}

// rankDirectory orders by level, then score, then the newest recruiting edit, then id.
func rankDirectory(rows []DirectoryGuild) {
	sort.SliceStable(rows, func(i, j int) bool {
		a, b := rows[i], rows[j]
		if a.Level != b.Level {
			return a.Level > b.Level
		}
		if a.score != b.score {
			return a.score > b.score
		}
		if at, bt := updatedOf(a), updatedOf(b); !at.Equal(bt) {
			return at.After(bt)
		}
		return a.GuildID < b.GuildID
	})
}

func updatedOf(d DirectoryGuild) time.Time {
	if d.UpdatedAt == nil {
		return time.Time{}
	}
	return *d.UpdatedAt
}

// rotate picks up to n of rows, each guild's place set by a hash of its id and now's UTC date,
// so the pick is stable for a day and turns over daily.
func rotate(rows []DirectoryGuild, now time.Time, n int) []DirectoryGuild {
	day := now.UTC().Format(time.DateOnly)
	key := func(id int64) uint64 {
		h := fnv.New64a()
		_, _ = h.Write([]byte(strconv.FormatInt(id, 10) + "/" + day))
		return h.Sum64()
	}
	picked := append([]DirectoryGuild(nil), rows...)
	sort.SliceStable(picked, func(i, j int) bool { return key(picked[i].GuildID) < key(picked[j].GuildID) })
	if len(picked) > n {
		picked = picked[:n]
	}
	return picked
}

// matched answers q's ranked matches.
func (s *Store) matched(ctx context.Context, q DirectoryQuery, now time.Time) ([]DirectoryGuild, error) {
	cands, err := s.directoryCandidates(ctx, q)
	if err != nil {
		return nil, err
	}
	return matchDirectory(cands, q, now), nil
}

// FeaturedGuilds answers up to n guilds at q.MinLevel or above that match q, rotated daily.
func (s *Store) FeaturedGuilds(ctx context.Context, q DirectoryQuery, now time.Time, n int) ([]DirectoryGuild, error) {
	rows, err := s.matched(ctx, q, now)
	if err != nil {
		return nil, err
	}
	return s.withCardFacts(ctx, rotate(rows, now, n))
}

// Directory answers one page of q's matches and the Featured row. The Featured guilds are left
// out of the ranked pages (they show once, in the row), so the pages page the rest; Total counts
// every match once.
func (s *Store) Directory(ctx context.Context, q DirectoryQuery, now time.Time) (Directory, error) {
	rows, err := s.matched(ctx, q, now)
	if err != nil {
		return Directory{}, err
	}
	picked := rotate(featuredCandidates(rows), now, directoryFeatured)
	ranked := withoutGuilds(rows, picked)
	featured, err := s.withCardFacts(ctx, picked)
	if err != nil {
		return Directory{}, err
	}
	from := min((q.Page-1)*q.Limit, len(ranked))
	to := min(from+q.Limit, len(ranked))
	page, err := s.withCardFacts(ctx, ranked[from:to])
	if err != nil {
		return Directory{}, err
	}
	return Directory{Guilds: page, Featured: featured, Total: len(rows), Page: q.Page}, nil
}

// featuredCandidates is the rows at the Featured row's level, rank kept.
func featuredCandidates(rows []DirectoryGuild) []DirectoryGuild {
	var top []DirectoryGuild
	for _, d := range rows {
		if d.Level >= directoryFeaturedLevel {
			top = append(top, d)
		}
	}
	return top
}

// withoutGuilds is rows less the guilds in drop, order kept.
func withoutGuilds(rows, drop []DirectoryGuild) []DirectoryGuild {
	skip := make(map[int64]bool, len(drop))
	for _, d := range drop {
		skip[d.GuildID] = true
	}
	out := make([]DirectoryGuild, 0, len(rows))
	for _, d := range rows {
		if !skip[d.GuildID] {
			out = append(out, d)
		}
	}
	return out
}

// withCardFacts fills what the card shows beyond the match, for the rows answered only: the
// schedule words of rows whose officers wrote none (from their planned raids, the legacy row's
// rule), the reply speed, and the tier's progress as the link preview counts it.
func (s *Store) withCardFacts(ctx context.Context, rows []DirectoryGuild) ([]DirectoryGuild, error) {
	out := make([]DirectoryGuild, len(rows))
	copy(out, rows)
	ids := make([]int64, len(out))
	for i := range out {
		ids[i] = out[i].GuildID
		if out[i].Schedule != "" {
			continue
		}
		words, err := s.plannedSchedule(ctx, out[i].GuildID, out[i].zone)
		if err != nil {
			return nil, err
		}
		out[i].Schedule = words
	}
	hours, err := s.ReplyHours(ctx, ids)
	if err != nil {
		return nil, err
	}
	killed, err := s.tiersKilled(ctx, ids, countedReports(false))
	if err != nil {
		return nil, err
	}
	for i := range out {
		if h, ok := hours[out[i].GuildID]; ok {
			out[i].ReplyHours = &h
		}
		p := ProgressIn(killed[out[i].GuildID])
		out[i].BossesRaid, out[i].BossesDown, out[i].BossesTotal = p.Raid, p.Down, p.Total
	}
	return out, nil
}
