// api/internal/lfg/radar.go
//
// The Recruitment Radar (spec 2026-12-06 level II and III perks): once a day, each recruiting
// guild at level II gets up to 5 listed players who fit it, level III up to 10, posted to the
// officers' recruiting channel by the bot. Never the same character to the same guild twice in
// 30 days. Each send is claimed in radar_sent before the post, so a second run the same day (a
// Scheduler retry) posts nothing twice; a post that fails gives its claim back.
package lfg

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/raidspec"
)

const (
	// RadarJobCommand is the Cloud Run job's command.
	RadarJobCommand = "recruit-radar"
	// RadarRepeat is how long before the Radar may show a guild the same character again.
	RadarRepeat   = 30 * 24 * time.Hour
	radarMinLevel = 2
)

// radarDaily is each level's players a day.
var radarDaily = map[int]int{2: 5, 3: 10}

// RadarCap is a support level's players a day: 5 at level II, 10 at III, none below.
func RadarCap(level int) int { return radarDaily[min(level, 3)] }

// RadarPost is one player on the Radar, as the bot draws it.
type RadarPost struct {
	GuildName string
	Name      string
	Class     string
	// SpecClass is "Holy Priest", or the class alone without a spec.
	SpecClass string
	Level     *int
	Role      string
	// Availability is the player's week in the guild's raid time zone, in words.
	Availability string
	Note         string
	// URL is the player's character page.
	URL string
}

// RadarPoster posts a Radar card to the guild's recruiting channel: guilds.OutcomeSent, or
// another outcome (no bot, no channel, Discord refused) when it could not.
type RadarPoster interface {
	PostRadar(ctx context.Context, guildID int64, p RadarPost) (string, error)
}

// Radar is the daily job.
type Radar struct {
	Store         *Store
	Poster        RadarPoster
	PublicBaseURL string
	Log           *slog.Logger
	Now           func() time.Time
}

// RadarResult counts one run.
type RadarResult struct{ Guilds, Sent, Failed int }

// Run posts today's Radar for every guild at level II or III.
func (r *Radar) Run(ctx context.Context) (RadarResult, error) {
	now := time.Now()
	if r.Now != nil {
		now = r.Now()
	}
	var res RadarResult
	gs, err := r.Store.recruitingGuilds(ctx, radarMinLevel)
	if err != nil {
		return res, err
	}
	players, err := r.Store.live(ctx, Query{}, now)
	if err != nil {
		return res, err
	}
	var errs []error
	for _, g := range gs {
		res.Guilds++
		sent, err := r.guild(ctx, g, playersFor(players, g, now), now)
		res.Sent += sent
		if err != nil {
			res.Failed++
			errs = append(errs, err)
		}
	}
	return res, errors.Join(errs...)
}

// guild posts up to the guild's remaining budget for today from its ranked matches.
func (r *Radar) guild(ctx context.Context, g Guild, matches []Match, now time.Time) (int, error) {
	today := dayStart(now)
	left, recent, err := r.Store.radarState(ctx, g.ID, today, today.Add(-RadarRepeat))
	if err != nil {
		return 0, err
	}
	left = RadarCap(g.Level) - left
	sent := 0
	for _, m := range matches {
		if sent >= left {
			break
		}
		if recent[m.Player.CharacterKey] {
			continue
		}
		claimed, err := r.Store.claimRadar(ctx, g.ID, m.Player.CharacterKey, today)
		if err != nil {
			return sent, err
		}
		if !claimed {
			continue
		}
		outcome, err := r.Poster.PostRadar(ctx, g.ID, r.post(m, now))
		if err != nil || outcome != guilds.OutcomeSent {
			if uerr := r.Store.unclaimRadar(ctx, g.ID, m.Player.CharacterKey, today); uerr != nil {
				err = errors.Join(err, uerr)
			}
			if err != nil {
				return sent, fmt.Errorf("lfg: radar guild %d: %w", g.ID, err)
			}
			// No bot or no channel: nothing more posts for this guild today.
			return sent, nil
		}
		sent++
	}
	return sent, nil
}

func (r *Radar) post(m Match, now time.Time) RadarPost {
	c := m.Player.Character
	specClass := classWord(c.Class)
	if m.Player.Spec != nil {
		if sp, ok := raidspec.ByKey(*m.Player.Spec); ok {
			specClass = sp.FullName
		}
	}
	return RadarPost{GuildName: m.Guild.Name, Name: c.Name, Class: c.Class, SpecClass: specClass, Level: c.Level,
		Role: roleWord(m.Player.Role), Availability: slotWords(slotsIn(m.Player.Listing, m.Guild.Loc(), now)),
		Note: m.Player.Note, URL: r.PublicBaseURL + c.Path}
}

// classWord is the class as the game names it ("Priest").
func classWord(class string) string {
	if class == "" {
		return ""
	}
	return strings.ToUpper(class[:1]) + class[1:]
}

func roleWord(role string) string {
	switch role {
	case "tank":
		return "Tank"
	case "healer":
		return "Healer"
	}
	return "Damage"
}

// radarState is how many the guild got today and every character it got since since.
func (s *Store) radarState(ctx context.Context, guildID int64, today, since time.Time) (int, map[string]bool, error) {
	rows, err := s.Pool.Query(ctx, `select character_key, sent_on from radar_sent where guild_id = $1 and sent_on > $2`,
		guildID, since)
	if err != nil {
		return 0, nil, fmt.Errorf("lfg: radar state: %w", err)
	}
	defer rows.Close()
	recent := map[string]bool{}
	todayCount := 0
	for rows.Next() {
		var key string
		var on time.Time
		if err := rows.Scan(&key, &on); err != nil {
			return 0, nil, fmt.Errorf("lfg: radar state: %w", err)
		}
		recent[key] = true
		if on.Equal(today) {
			todayCount++
		}
	}
	return todayCount, recent, rows.Err()
}

func (s *Store) claimRadar(ctx context.Context, guildID int64, key string, today time.Time) (bool, error) {
	tag, err := s.Pool.Exec(ctx, `insert into radar_sent (guild_id, character_key, sent_on) values ($1, $2, $3)
		on conflict do nothing`, guildID, key, today)
	if err != nil {
		return false, fmt.Errorf("lfg: radar claim: %w", err)
	}
	return tag.RowsAffected() == 1, nil
}

func (s *Store) unclaimRadar(ctx context.Context, guildID int64, key string, today time.Time) error {
	if _, err := s.Pool.Exec(ctx, `delete from radar_sent where guild_id = $1 and character_key = $2 and sent_on = $3`,
		guildID, key, today); err != nil {
		return fmt.Errorf("lfg: radar unclaim: %w", err)
	}
	return nil
}
