package support

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
)

// Thanks is one new support the addon thanks in guild chat.
type Thanks struct {
	ID           int64
	CharacterKey string
	GuildName    string
	Boosts       int
}

// Thanks lists the counted supports by these characters that started after since.
func (s *Store) Thanks(ctx context.Context, keys []string, since time.Time) ([]Thanks, error) {
	rows, err := s.Pool.Query(ctx, `select gs.id, gs.character_key, g.name, gs.boosts
		from guild_supports gs join guilds g on g.id = gs.guild_id
		where gs.character_key = any($1) and gs.status in `+countedSQL+` and gs.created_at > $2
		order by gs.id`, keys, since)
	if err != nil {
		return nil, fmt.Errorf("support: thanks: %w", err)
	}
	return pgx.CollectRows(rows, func(row pgx.CollectableRow) (Thanks, error) {
		var t Thanks
		var boosts int16
		err := row.Scan(&t.ID, &t.CharacterKey, &t.GuildName, &boosts)
		t.Boosts = int(boosts)
		return t, err
	})
}

// Roster is a character's guild with its level and supporters' names.
type Roster struct {
	CharacterKey string
	GuildName    string
	Level        int
	Supporters   []string
}

// Rosters lists, for each of these characters in a guild with a level or supporters, the guild's
// level and its counted supporters' names (most boosts first).
func (s *Store) Rosters(ctx context.Context, keys []string) ([]Roster, error) {
	rows, err := s.Pool.Query(ctx, `select gc.character_key, g.name, g.support_level,
		  coalesce(array(select c.name from guild_supports gs join characters c on c.key = gs.character_key
		    where gs.guild_id = g.id and gs.status in `+countedSQL+` order by gs.boosts desc, gs.created_at), '{}')
		from guild_characters gc join guilds g on g.id = gc.guild_id
		where gc.character_key = any($1)
		  and (g.support_level > 0 or exists (select 1 from guild_supports gs
		    where gs.guild_id = g.id and gs.status in `+countedSQL+`))
		order by gc.character_key`, keys)
	if err != nil {
		return nil, fmt.Errorf("support: rosters: %w", err)
	}
	return pgx.CollectRows(rows, func(row pgx.CollectableRow) (Roster, error) {
		var r Roster
		var level int16
		err := row.Scan(&r.CharacterKey, &r.GuildName, &level, &r.Supporters)
		r.Level = int(level)
		return r, err
	})
}
