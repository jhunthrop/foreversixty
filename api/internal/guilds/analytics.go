// api/internal/guilds/analytics.go
//
// GET /v1/guilds/{id}/analytics (plan 2026-12-06-guild-analytics-and-previews, task 2): the
// officers' last 30 days from guild_views. Page views and card impressions per day, applications
// started, the class and spec mix of signed-in viewers (aggregates only: a class or spec with
// fewer than analyticsMinViewers viewers is never shown, so a tiny guild cannot pick out one
// visitor) and "how you compare", the guild's page views against the median of the other
// recruiting guilds in its region and ruleset. Level II and III; lower levels get locked.
package guilds

import (
	"context"
	"errors"
	"fmt"
	"math"
	"net/http"
	"sort"
	"time"

	"github.com/jackc/pgx/v5"

	"github.com/jhunthrop/foreversixty/api/internal/httpx"
)

const (
	// analyticsDays is the window officers see.
	analyticsDays = 30
	// analyticsMinViewers is the fewest viewers a class or spec needs to be shown.
	analyticsMinViewers = 3
	// AnalyticsLevel is the support level that opens analytics (and the custom link preview).
	AnalyticsLevel = 2
	analyticsFail  = "could not load the guild's analytics just now"
)

// AnalyticsDay is one day's counts.
type AnalyticsDay struct {
	Day       string `json:"day"`
	PageViews int    `json:"page_views"`
	CardViews int    `json:"card_views"`
}

// AnalyticsSpec is one spec's signed-in viewers within a class.
type AnalyticsSpec struct {
	Spec    string `json:"spec"`
	Viewers int    `json:"viewers"`
}

// AnalyticsClass is one class's signed-in viewers and the specs among them that clear the floor.
type AnalyticsClass struct {
	Class   string          `json:"class"`
	Viewers int             `json:"viewers"`
	Specs   []AnalyticsSpec `json:"specs"`
}

// AnalyticsCompare is the guild's 30-day page views against its peers'.
type AnalyticsCompare struct {
	PageViews int `json:"page_views"`
	// Median is the peers' median page views, null with no peers.
	Median *float64 `json:"median"`
	// Guilds is how many recruiting guilds the median is over.
	Guilds  int    `json:"guilds"`
	Region  string `json:"region"`
	Ruleset string `json:"ruleset"`
}

// Analytics is the body of GET /v1/guilds/{id}/analytics. A guild below AnalyticsLevel gets
// only Locked and UnlockLevel.
type Analytics struct {
	Locked       bool              `json:"locked"`
	UnlockLevel  int               `json:"unlock_level,omitempty"`
	Days         []AnalyticsDay    `json:"days,omitempty"`
	PageViews    int               `json:"page_views"`
	CardViews    int               `json:"card_views"`
	Applications int               `json:"applications"`
	Classes      []AnalyticsClass  `json:"classes,omitempty"`
	Compare      *AnalyticsCompare `json:"compare,omitempty"`
}

// classSpec is one spec's count read with its class.
type classSpec struct {
	class string
	spec  AnalyticsSpec
}

// analyticsGuild is what the summary needs of the guild itself.
type analyticsGuild struct {
	region, ruleset string
	level           int
}

// GuildAnalytics assembles the 30 days ending at's UTC day.
func (s *Store) GuildAnalytics(ctx context.Context, guildID int64, at time.Time) (Analytics, error) {
	var g analyticsGuild
	err := s.Pool.QueryRow(ctx, `select region, ruleset, support_level from guilds where id = $1`, guildID).
		Scan(&g.region, &g.ruleset, &g.level)
	if errors.Is(err, pgx.ErrNoRows) {
		return Analytics{}, ErrNotFound
	}
	if err != nil {
		return Analytics{}, fmt.Errorf("guilds: analytics guild: %w", err)
	}
	if g.level < AnalyticsLevel {
		return Analytics{Locked: true, UnlockLevel: AnalyticsLevel}, nil
	}
	end := utcDay(at)
	start := end.AddDate(0, 0, -(analyticsDays - 1))
	out := Analytics{}
	if out.Days, err = s.analyticsDays(ctx, guildID, start, end); err != nil {
		return Analytics{}, err
	}
	for _, d := range out.Days {
		out.PageViews += d.PageViews
		out.CardViews += d.CardViews
	}
	if err := s.Pool.QueryRow(ctx,
		`select count(*) from guild_applications where guild_id = $1 and created_at >= $2`,
		guildID, start).Scan(&out.Applications); err != nil {
		return Analytics{}, fmt.Errorf("guilds: analytics applications: %w", err)
	}
	if out.Classes, err = s.analyticsClasses(ctx, guildID, start); err != nil {
		return Analytics{}, err
	}
	cmp, err := s.analyticsCompare(ctx, guildID, g, start)
	if err != nil {
		return Analytics{}, err
	}
	cmp.PageViews = out.PageViews
	out.Compare = &cmp
	return out, nil
}

// analyticsDays is one row per day from start to end, zeros included.
func (s *Store) analyticsDays(ctx context.Context, guildID int64, start, end time.Time) ([]AnalyticsDay, error) {
	rows, err := s.Pool.Query(ctx, `
		select d::date, count(v.viewer) filter (where v.source = 'page'),
		       count(v.viewer) filter (where v.source = 'card')
		from generate_series($2::date, $3::date, interval '1 day') d
		left join guild_views v on v.guild_id = $1 and v.day = d::date
		group by d order by d`, guildID, start, end)
	if err != nil {
		return nil, fmt.Errorf("guilds: analytics days: %w", err)
	}
	out, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (AnalyticsDay, error) {
		var d AnalyticsDay
		var day time.Time
		err := row.Scan(&day, &d.PageViews, &d.CardViews)
		d.Day = day.Format(time.DateOnly)
		return d, err
	})
	if err != nil {
		return nil, fmt.Errorf("guilds: analytics days: %w", err)
	}
	return out, nil
}

// analyticsClasses is the signed-in viewers by class, then spec, each a distinct viewer per day
// (the salt changes daily, so a viewer cannot be followed across days). Classes and specs under
// analyticsMinViewers are left out; most viewers first.
func (s *Store) analyticsClasses(ctx context.Context, guildID int64, start time.Time) ([]AnalyticsClass, error) {
	rows, err := s.Pool.Query(ctx, `
		select class, spec, count(distinct (day, viewer))::int
		from guild_views where guild_id = $1 and day >= $2 and class is not null
		group by grouping sets ((class), (class, spec))`, guildID, start)
	if err != nil {
		return nil, fmt.Errorf("guilds: analytics classes: %w", err)
	}
	defer rows.Close()
	byClass := map[string]*AnalyticsClass{}
	var specs []classSpec
	for rows.Next() {
		var class string
		var spec *string
		var n int
		if err := rows.Scan(&class, &spec, &n); err != nil {
			return nil, fmt.Errorf("guilds: analytics classes: %w", err)
		}
		if spec == nil {
			byClass[class] = &AnalyticsClass{Class: class, Viewers: n, Specs: []AnalyticsSpec{}}
			continue
		}
		specs = append(specs, struct {
			class string
			spec  AnalyticsSpec
		}{class, AnalyticsSpec{Spec: *spec, Viewers: n}})
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("guilds: analytics classes: %w", err)
	}
	return shownClasses(byClass, specs), nil
}

// shownClasses keeps the classes and specs that clear the floor, most viewers first.
func shownClasses(byClass map[string]*AnalyticsClass, specs []classSpec) []AnalyticsClass {
	for _, sp := range specs {
		if c := byClass[sp.class]; c != nil && sp.spec.Viewers >= analyticsMinViewers {
			c.Specs = append(c.Specs, sp.spec)
		}
	}
	out := []AnalyticsClass{}
	for _, c := range byClass {
		if c.Viewers < analyticsMinViewers {
			continue
		}
		sort.Slice(c.Specs, func(i, j int) bool {
			if c.Specs[i].Viewers != c.Specs[j].Viewers {
				return c.Specs[i].Viewers > c.Specs[j].Viewers
			}
			return c.Specs[i].Spec < c.Specs[j].Spec
		})
		out = append(out, *c)
	}
	sort.Slice(out, func(i, j int) bool {
		if out[i].Viewers != out[j].Viewers {
			return out[i].Viewers > out[j].Viewers
		}
		return out[i].Class < out[j].Class
	})
	return out
}

// analyticsCompare is the median 30-day page views of the other recruiting guilds in the guild's
// region and ruleset, a guild with no views counting as zero.
func (s *Store) analyticsCompare(ctx context.Context, guildID int64, g analyticsGuild, start time.Time) (AnalyticsCompare, error) {
	out := AnalyticsCompare{Region: g.region, Ruleset: g.ruleset}
	var median *float64
	err := s.Pool.QueryRow(ctx, `
		with counts as (
		  select p.id, count(v.viewer) as n
		  from guilds p
		  left join guild_views v on v.guild_id = p.id and v.source = 'page' and v.day >= $4
		  where p.recruit_open and p.region = $2 and p.ruleset = $3 and p.id <> $1
		  group by p.id
		)
		select count(*)::int, percentile_cont(0.5) within group (order by n) from counts`,
		guildID, g.region, g.ruleset, start).Scan(&out.Guilds, &median)
	if err != nil {
		return out, fmt.Errorf("guilds: analytics compare: %w", err)
	}
	if median != nil {
		m := math.Round(*median*10) / 10
		out.Median = &m
	}
	return out, nil
}

// analytics is GET /v1/guilds/{id}/analytics: officers and the guild master only.
func (s *Service) analytics(w http.ResponseWriter, r *http.Request) {
	guildID, ok := s.officerGuild(w, r, "analytics", analyticsFail)
	if !ok {
		return
	}
	out, err := s.Store.GuildAnalytics(r.Context(), guildID, time.Now())
	if errors.Is(err, ErrNotFound) {
		writeGuildNotFound(w, r)
		return
	}
	if err != nil {
		s.fail(w, r, "analytics", err, analyticsFail)
		return
	}
	httpx.CachePrivate(w)
	httpx.WriteOK(w, r, http.StatusOK, out)
}
