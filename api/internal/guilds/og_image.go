// api/internal/guilds/og_image.go
//
// A supported guild's own card (plan 2026-12-06-guild-analytics-and-previews, task 3, drawn in the
// dark ledger, design/mocks/discord/dark-ledger guild-card): GET /v1/guilds/{id}/og.png?v= draws
// card.RenderGuild for a level II or III guild and the site's brand card for any other, cached at
// the edge for a day. The guild page's og:image carries v, PreviewFacts.Version, a hash of
// everything the image shows, so a rename, a level change, a new supporter, schedule, kill,
// recruiting need or next raid all reach a fresh URL.
package guilds

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"github.com/jhunthrop/foreversixty/api/internal/card"
	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/copygen"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
)

const (
	// ogCacheSeconds is a day at the edge and in the unfurlers.
	ogCacheSeconds = 24 * 60 * 60
	// ogVersionChars is how much of the facts' hash the URL's v carries.
	ogVersionChars = 12
)

// PreviewFacts is everything a guild's card draws.
type PreviewFacts struct {
	ID              int64
	Name            string
	Region, Ruleset string
	Faction         *string
	Level           int
	// Members are the verified members; Supporters the members whose boost counts.
	Members, Supporters int
	Loot                *string
	// Schedule is the recruiting card's raid slots in Timezone (the guild's raid zone).
	Schedule []RecruitSlot
	Timezone *string
	// Progress is the first-tier raid the guild is furthest in (public reports only).
	Progress RaidProgress
	// Open is whether the guild recruits; Wanted what it asks for.
	Open   bool
	Wanted []WantedEntry
	// NextRaid is the next planned raid, run or event; nil with none.
	NextRaid *time.Time
	// LastRaid is the guild's newest public night; nil with none.
	LastRaid *LastNight
}

// LastNight is a guild's newest public log: where, when, its boss kills and wipes and how many
// raiders it saw.
type LastNight struct {
	Zone                  string
	At                    time.Time
	Kills, Wipes, Raiders int
}

// Custom reports whether the guild's level earns its own preview.
func (p PreviewFacts) Custom() bool { return p.Level >= AnalyticsLevel }

// Version is the hash of everything the image shows, for the image URL's v.
func (p PreviewFacts) Version() string {
	raw, _ := json.Marshal(p)
	sum := sha256.Sum256(raw)
	return hex.EncodeToString(sum[:])[:ogVersionChars]
}

// Where is the region and ruleset as the preview says them: "US Normal".
func (p PreviewFacts) Where() string { return whereLabel(p.Region, p.Ruleset) }

// whereLabel is a region and ruleset in the site's words: "US PvP".
func whereLabel(region, ruleset string) string {
	label, ok := rulesetLabels[ruleset]
	if !ok {
		label = ruleset
	}
	return strings.ToUpper(region) + " " + label
}

// rulesetLabels are the rulesets in the site's words (copygen, web lib/characters.ts RULESETS).
var rulesetLabels = map[string]string{
	character.RulesetNormal:   copygen.AccountRulesetNormal,
	character.RulesetPvP:      copygen.AccountRulesetPvp,
	character.RulesetRP:       copygen.AccountRulesetRp,
	character.RulesetHardcore: copygen.AccountRulesetHardcore,
}

const previewFactsSQL = `
select name, region, ruleset, faction, support_level, recruit_open, recruit_wanted, recruit_loot,
       recruit_schedule, nullif(raid_timezone, ''),
       (select count(*) from guild_members m where m.guild_id = g.id and m.verified_at is not null),
       (select count(*) from guild_supports gs where gs.guild_id = g.id and gs.status in ` + SupportCountedSQL + `)
from guilds g where id = $1`

// PreviewFacts reads guildID's card facts at now (public progression only, as a stranger sees it).
func (s *Store) PreviewFacts(ctx context.Context, guildID int64, now time.Time) (PreviewFacts, error) {
	p := PreviewFacts{ID: guildID}
	var wanted, slots []byte
	err := s.Pool.QueryRow(ctx, previewFactsSQL, guildID).Scan(&p.Name, &p.Region, &p.Ruleset, &p.Faction,
		&p.Level, &p.Open, &wanted, &p.Loot, &slots, &p.Timezone, &p.Members, &p.Supporters)
	if errors.Is(err, pgx.ErrNoRows) {
		return p, ErrNotFound
	}
	if err != nil {
		return p, fmt.Errorf("guilds: preview facts: %w", err)
	}
	if err := json.Unmarshal(slots, &p.Schedule); err != nil {
		return p, fmt.Errorf("guilds: preview schedule: %w", err)
	}
	if p.Open {
		var list []WantedEntry
		if err := json.Unmarshal(wanted, &list); err != nil {
			return p, fmt.Errorf("guilds: preview wanted: %w", err)
		}
		p.Wanted = describeWanted(list)
	}
	killed, err := s.tiersKilled(ctx, []int64{guildID}, countedReports(false))
	if err != nil {
		return p, err
	}
	p.Progress = ProgressIn(killed[guildID])
	next, ok, err := s.NextPlanned(ctx, guildID, now)
	if err != nil {
		return p, err
	}
	if ok {
		p.NextRaid = &next.StartsAt
	}
	p.LastRaid, err = s.lastNight(ctx, guildID)
	return p, err
}

// lastNight is the guild's newest complete public log with a boss pull, nil with none.
func (s *Store) lastNight(ctx context.Context, guildID int64) (*LastNight, error) {
	var n LastNight
	err := s.Pool.QueryRow(ctx, `
		select coalesce(nullif(r.zone, ''), nullif(r.log_zone, ''), r.title), r.created_at,
		       count(*) filter (where f.kill), count(*) filter (where not f.kill),
		       (select count(distinct p) from fights f2, unnest(f2.players) p
		        where f2.report_id = r.id and f2.encounter_id > 0)
		from reports r join fights f on f.report_id = r.id and f.encounter_id > 0
		where r.guild_id = $1 and r.status = 'complete' and `+countedReports(false)+`
		group by r.id order by r.created_at desc limit 1`, guildID).
		Scan(&n.Zone, &n.At, &n.Kills, &n.Wipes, &n.Raiders)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("guilds: preview last night: %w", err)
	}
	return &n, nil
}

// ogImage is GET /v1/guilds/{id}/og.png: public, like the guild page it previews.
func (s *Service) ogImage(w http.ResponseWriter, r *http.Request) {
	guildID, ok := guildIDFrom(r)
	if !ok {
		writeGuildNotFound(w, r)
		return
	}
	now := time.Now()
	facts, err := s.Store.PreviewFacts(r.Context(), guildID, now)
	if errors.Is(err, ErrNotFound) {
		writeGuildNotFound(w, r)
		return
	}
	if err != nil {
		s.fail(w, r, "og_image", err, "could not draw that guild's preview just now")
		return
	}
	body := card.Fallback()
	if facts.Custom() {
		if drawn, err := card.RenderGuild(GuildCardInput(facts, now)); err == nil {
			body = drawn
		} else {
			s.logger().Warn("guilds", "op", "og_image", "guild", guildID, "err", err)
		}
	}
	httpx.CachePublic(w, ogCacheSeconds*time.Second, 0)
	w.Header().Set("Content-Type", "image/png")
	_, _ = w.Write(body)
}
