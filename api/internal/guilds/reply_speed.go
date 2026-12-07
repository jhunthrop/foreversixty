// api/internal/guilds/reply_speed.go
//
// Reply speed (plan 2026-12-06-applications-and-signups Task 3): how fast a guild usually
// answers an application. Per application, the time from created_at to the first officer
// message or the officers' decision, whichever came first; the guild's figure is the median of
// those over the applications of the last replySpeedDays, in whole hours rounded up, at least 1.
// A guild with fewer than replySpeedMin answered applications shows none (null), never "0 hours".
package guilds

import (
	"context"
	"fmt"
)

const (
	// replySpeedDays is the window of applications the figure reads.
	replySpeedDays = 90
	// replySpeedMin is the fewest answered applications that make a figure.
	replySpeedMin = 3
)

// replySpeedSQL is each guild's median answer time in hours over the window; $1 the guilds, $2
// the window in days, $3 the floor. A withdrawal is not an answer: only an officer message or an
// accept or decline counts.
const replySpeedSQL = `
with answered as (
  select a.guild_id,
         extract(epoch from least(
           (select min(m.created_at) from guild_application_messages m
            where m.application_id = a.id and m.author_role = 'officer'),
           case when a.status in ('accepted', 'declined') then a.decided_at end
         ) - a.created_at) / 3600.0 as hours
  from guild_applications a
  where a.guild_id = any($1) and a.created_at > now() - make_interval(days => $2)
)
select guild_id, percentile_cont(0.5) within group (order by hours)
from answered where hours is not null
group by guild_id having count(*) >= $3`

// ReplyHours is each guild's usual reply time in whole hours; a guild without enough answered
// applications is absent.
func (s *Store) ReplyHours(ctx context.Context, guildIDs []int64) (map[int64]int, error) {
	out := map[int64]int{}
	if len(guildIDs) == 0 {
		return out, nil
	}
	rows, err := s.Pool.Query(ctx, replySpeedSQL, guildIDs, replySpeedDays, replySpeedMin)
	if err != nil {
		return nil, fmt.Errorf("guilds: reply speed: %w", err)
	}
	defer rows.Close()
	for rows.Next() {
		var id int64
		var hours float64
		if err := rows.Scan(&id, &hours); err != nil {
			return nil, fmt.Errorf("guilds: reply speed: %w", err)
		}
		out[id] = wholeHours(hours)
	}
	return out, rows.Err()
}

// wholeHours rounds a median up to whole hours, at least 1.
func wholeHours(h float64) int {
	n := int(h)
	if float64(n) < h {
		n++
	}
	return max(n, 1)
}

// replyHoursOf is one guild's figure, nil without one.
func (s *Store) replyHoursOf(ctx context.Context, guildID int64) (*int, error) {
	m, err := s.ReplyHours(ctx, []int64{guildID})
	if err != nil {
		return nil, err
	}
	if h, ok := m[guildID]; ok {
		return &h, nil
	}
	return nil, nil
}
