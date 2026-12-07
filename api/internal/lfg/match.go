// api/internal/lfg/match.go
//
// The one matcher the Recruitment Radar and the match emails share: a listed player fits a
// recruiting guild on the same realm type (region, ruleset, faction when both are known) whose
// wanted list takes the player's class, spec or role, and whose raid week overlaps the player's
// availability when both have one. Ranked by how plainly the guild wants them, then the hours
// they share, then a shared language, then the newest listing.
package lfg

import (
	"context"
	"encoding/json"
	"fmt"
	"sort"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/raidspec"
	"github.com/jhunthrop/foreversixty/api/internal/schedule"
)

// Guild is a recruiting guild as the matchers read it.
type Guild struct {
	ID                    int64
	Name, Region, Ruleset string
	Faction               *string
	Zone, Language        string
	Level                 int
	Wanted                []guilds.WantedEntry
	Schedule              []schedule.Slot
	UpdatedAt             *time.Time
}

// Path is the guild's page.
func (g Guild) Path() string { return guildPath(g.Region, g.Ruleset, g.Name) }

// Loc is the guild's raid time zone.
func (g Guild) Loc() *time.Location { return schedule.Location(g.Zone) }

// recruitingGuilds reads every open guild at minLevel or above.
func (s *Store) recruitingGuilds(ctx context.Context, minLevel int) ([]Guild, error) {
	rows, err := s.Pool.Query(ctx, `select id, name, region, ruleset, faction, coalesce(nullif(raid_timezone, ''), 'UTC'),
		recruit_language, support_level, recruit_wanted, recruit_schedule, recruit_updated_at
		from guilds where recruit_open and support_level >= $1 order by id`, minLevel)
	if err != nil {
		return nil, fmt.Errorf("lfg: recruiting guilds: %w", err)
	}
	defer rows.Close()
	var out []Guild
	for rows.Next() {
		var g Guild
		var level int16
		var wanted, sched []byte
		if err := rows.Scan(&g.ID, &g.Name, &g.Region, &g.Ruleset, &g.Faction, &g.Zone, &g.Language, &level,
			&wanted, &sched, &g.UpdatedAt); err != nil {
			return nil, fmt.Errorf("lfg: recruiting guilds: %w", err)
		}
		g.Level = int(level)
		if err := json.Unmarshal(wanted, &g.Wanted); err != nil {
			return nil, fmt.Errorf("lfg: guild %d wanted: %w", g.ID, err)
		}
		if err := json.Unmarshal(sched, &g.Schedule); err != nil {
			return nil, fmt.Errorf("lfg: guild %d schedule: %w", g.ID, err)
		}
		out = append(out, g)
	}
	return out, rows.Err()
}

// Match is one player fitting one guild, with what ranks it.
type Match struct {
	Guild  Guild
	Player listed
	// Wanted is 1 when the guild's list names the player outright; Overlap the minutes a week
	// they share; Language whether they speak the guild's language.
	Wanted, Overlap int
	Language        bool
}

// match reports whether p fits g, scored.
func match(p listed, g Guild, now time.Time) (Match, bool) {
	c := p.Character
	if c.Region != g.Region || c.Ruleset != g.Ruleset {
		return Match{}, false
	}
	if c.Faction != nil && g.Faction != nil && *c.Faction != *g.Faction {
		return Match{}, false
	}
	var spec *raidspec.Spec
	if p.Spec != nil {
		if sp, ok := raidspec.ByKey(*p.Spec); ok {
			spec = &sp
		}
	}
	wanted, ok := guilds.WantedFits(g.Wanted, spec, c.Class, p.Role)
	if !ok {
		return Match{}, false
	}
	overlap := schedule.Overlap(slotsIn(p.Listing, g.Loc(), now), g.Schedule)
	if overlap == 0 && len(p.Availability) > 0 && len(g.Schedule) > 0 {
		return Match{}, false
	}
	return Match{Guild: g, Player: p, Wanted: wanted, Overlap: overlap, Language: p.Language == g.Language}, true
}

// better reports whether a ranks before b for the same guild or the same player.
func better(a, b Match) bool {
	if a.Wanted != b.Wanted {
		return a.Wanted > b.Wanted
	}
	if a.Overlap != b.Overlap {
		return a.Overlap > b.Overlap
	}
	if a.Language != b.Language {
		return a.Language
	}
	if !a.Player.UpdatedAt.Equal(b.Player.UpdatedAt) {
		return a.Player.UpdatedAt.After(b.Player.UpdatedAt)
	}
	return a.Player.CharacterKey < b.Player.CharacterKey
}

// playersFor answers every listed player who fits g, best first.
func playersFor(players []listed, g Guild, now time.Time) []Match {
	var out []Match
	for _, p := range players {
		if m, ok := match(p, g, now); ok {
			out = append(out, m)
		}
	}
	sort.SliceStable(out, func(i, j int) bool { return better(out[i], out[j]) })
	return out
}

var dayShort = [...]string{"Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"}

// slotWords words a week as "Wed 19:00 to 23:00, Thu 19:00 to 23:00"; "" for none.
func slotWords(slots []schedule.Slot) string {
	parts := make([]string, len(slots))
	for i, s := range slots {
		parts[i] = fmt.Sprintf("%s %s to %s", dayShort[s.Day], s.Start, s.End)
	}
	return strings.Join(parts, ", ")
}
