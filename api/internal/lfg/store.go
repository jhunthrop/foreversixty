// api/internal/lfg/store.go
//
// Every read and write of the listings and the officers' invites. A listing shows only while
// it is unexpired and its character still belongs to the account that listed it.
package lfg

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jhunthrop/foreversixty/api/internal/schedule"
)

const (
	// InviteRepeat is how long a guild waits before inviting the same character again.
	InviteRepeat = 30 * 24 * time.Hour
	// InvitesPerDay is a guild's invites per UTC day.
	InvitesPerDay = 20
)

// Store is the listings' tables on the pool.
type Store struct{ Pool *pgxpool.Pool }

// liveListing is the join that keeps a listing showing: unexpired, its character still the
// lister's. $1 is now.
const liveListing = `from lfg_listings l
	join characters c on c.key = l.character_key and c.user_id = l.user_id
	where l.expires_at > $1`

// ownedClass is the class of a character the account holds, or ErrNotYours.
func (s *Store) ownedClass(ctx context.Context, userID int64, key string) (string, error) {
	var class *string
	err := s.Pool.QueryRow(ctx, `select class from characters where key = $1 and user_id = $2`, key, userID).Scan(&class)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrNotYours
	}
	if err != nil {
		return "", fmt.Errorf("lfg: owned character: %w", err)
	}
	if class == nil {
		return "", nil
	}
	return *class, nil
}

// EmailVerified reports whether the account has an email on file. An address reaches users.email
// only through the emailed sign-in link, which proves it.
func (s *Store) EmailVerified(ctx context.Context, userID int64) (bool, error) {
	var ok bool
	if err := s.Pool.QueryRow(ctx, `select email is not null from users where id = $1`, userID).Scan(&ok); err != nil {
		return false, fmt.Errorf("lfg: email: %w", err)
	}
	return ok, nil
}

const listingColumns = `l.character_key, l.user_id, l.role, l.spec, l.availability, l.timezone, l.note, l.language,
	l.play_style, l.email_matches, l.updated_at, l.expires_at`

func scanListing(row pgx.Row) (Listing, error) {
	var l Listing
	var avail []byte
	if err := row.Scan(&l.CharacterKey, &l.UserID, &l.Role, &l.Spec, &avail, &l.Timezone, &l.Note, &l.Language,
		&l.PlayStyle, &l.EmailMatches, &l.UpdatedAt, &l.ExpiresAt); err != nil {
		return Listing{}, err
	}
	if err := json.Unmarshal(avail, &l.Availability); err != nil {
		return Listing{}, fmt.Errorf("lfg: availability %s: %w", l.CharacterKey, err)
	}
	return l, nil
}

// Put stores the listing for the account's character, its life starting again.
func (s *Store) Put(ctx context.Context, userID int64, key string, l Listing, now time.Time) (Listing, error) {
	avail, err := json.Marshal(l.Availability)
	if err != nil {
		return Listing{}, fmt.Errorf("lfg: availability: %w", err)
	}
	row := s.Pool.QueryRow(ctx, `insert into lfg_listings as l (character_key, user_id, role, spec, availability, timezone,
		note, language, play_style, email_matches, updated_at, expires_at)
		values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
		on conflict (character_key) do update set user_id = excluded.user_id, role = excluded.role, spec = excluded.spec,
		  availability = excluded.availability, timezone = excluded.timezone, note = excluded.note,
		  language = excluded.language, play_style = excluded.play_style, email_matches = excluded.email_matches,
		  updated_at = excluded.updated_at, expires_at = excluded.expires_at
		returning `+listingColumns,
		key, userID, l.Role, l.Spec, avail, l.Timezone, l.Note, l.Language, l.PlayStyle, l.EmailMatches,
		now, now.Add(ListingLife))
	out, err := scanListing(row)
	if err != nil {
		return Listing{}, fmt.Errorf("lfg: put %s: %w", key, err)
	}
	return out, nil
}

// Delete switches the account's listing off; a character with none is already off.
func (s *Store) Delete(ctx context.Context, userID int64, key string) error {
	if _, err := s.Pool.Exec(ctx, `delete from lfg_listings where character_key = $1 and user_id = $2`, key, userID); err != nil {
		return fmt.Errorf("lfg: delete %s: %w", key, err)
	}
	return nil
}

// Refresh starts the listing's 30 days again, or ErrNoListing.
func (s *Store) Refresh(ctx context.Context, userID int64, key string, now time.Time) (Listing, error) {
	row := s.Pool.QueryRow(ctx, `update lfg_listings l set updated_at = $3, expires_at = $4
		where character_key = $1 and user_id = $2 returning `+listingColumns, key, userID, now, now.Add(ListingLife))
	out, err := scanListing(row)
	if errors.Is(err, pgx.ErrNoRows) {
		return Listing{}, ErrNoListing
	}
	if err != nil {
		return Listing{}, fmt.Errorf("lfg: refresh %s: %w", key, err)
	}
	return out, nil
}

// Mine is the account's listings, expired ones included so the editor can offer a refresh.
func (s *Store) Mine(ctx context.Context, userID int64) ([]Listing, error) {
	rows, err := s.Pool.Query(ctx, `select `+listingColumns+` from lfg_listings l where l.user_id = $1
		order by l.updated_at desc`, userID)
	if err != nil {
		return nil, fmt.Errorf("lfg: mine: %w", err)
	}
	defer rows.Close()
	out := []Listing{}
	for rows.Next() {
		l, err := scanListing(rows)
		if err != nil {
			return nil, fmt.Errorf("lfg: mine: %w", err)
		}
		out = append(out, l)
	}
	return out, rows.Err()
}

// Character is the character facts a player row and the Radar carry.
type Character struct {
	Key       string  `json:"key"`
	Name      string  `json:"name"`
	Class     string  `json:"class"`
	Spec      *string `json:"spec"`
	Level     *int    `json:"level"`
	Faction   *string `json:"faction"`
	Region    string  `json:"region"`
	Ruleset   string  `json:"ruleset"`
	Path      string  `json:"path"`
	ItemLevel *int    `json:"item_level"`
}

// listed is a live listing with its character, before any filter in Go.
type listed struct {
	Listing
	Character Character
}

const listedSQL = `select ` + listingColumns + `, c.name, coalesce(c.class, ''), c.level, c.faction, c.region,
	c.ruleset, c.equipped_item_level ` + liveListing + `
	and ($2 = '' or c.region = $2) and ($3 = '' or c.ruleset = $3) and ($4 = '' or c.faction = $4)
	and ($5 = '' or c.class = $5) and ($6 = '' or l.role = $6) and ($7 = '' or l.spec = $7)
	and ($8 = '' or l.language = $8) and ($9 = '' or l.play_style = $9)
	order by l.updated_at desc, l.character_key`

// live reads the live listings past the SQL filters, newest first.
func (s *Store) live(ctx context.Context, q Query, now time.Time) ([]listed, error) {
	rows, err := s.Pool.Query(ctx, listedSQL, now, q.Region, q.Ruleset, q.Faction, q.Class, q.Role, q.Spec,
		q.Language, q.PlayStyle)
	if err != nil {
		return nil, fmt.Errorf("lfg: live: %w", err)
	}
	defer rows.Close()
	var out []listed
	for rows.Next() {
		var p listed
		var avail []byte
		c := &p.Character
		if err := rows.Scan(&p.CharacterKey, &p.UserID, &p.Role, &p.Spec, &avail, &p.Timezone, &p.Note, &p.Language,
			&p.PlayStyle, &p.EmailMatches, &p.UpdatedAt, &p.ExpiresAt, &c.Name, &c.Class, &c.Level, &c.Faction,
			&c.Region, &c.Ruleset, &c.ItemLevel); err != nil {
			return nil, fmt.Errorf("lfg: live: %w", err)
		}
		if err := json.Unmarshal(avail, &p.Availability); err != nil {
			return nil, fmt.Errorf("lfg: availability %s: %w", p.CharacterKey, err)
		}
		c.Key, c.Spec, c.Path = p.CharacterKey, p.Spec, "/character/"+p.CharacterKey
		out = append(out, p)
	}
	return out, rows.Err()
}

// InviteGuild is a recruiting guild the viewer may invite players to, with the realm facts a
// character must share to join it (Faction null when the guild's is unknown).
type InviteGuild struct {
	ID      int64   `json:"guild_id"`
	Name    string  `json:"name"`
	Region  string  `json:"region"`
	Ruleset string  `json:"ruleset"`
	Faction *string `json:"faction"`
}

// OfficerGuilds is every recruiting guild the account is a verified officer or leader of.
func (s *Store) OfficerGuilds(ctx context.Context, userID int64) ([]InviteGuild, error) {
	rows, err := s.Pool.Query(ctx, `select g.id, g.name, g.region, g.ruleset, g.faction from guild_members m join guilds g on g.id = m.guild_id
		where m.user_id = $1 and m.verified_at is not null and m.rank in ('officer', 'leader') and g.recruit_open
		order by g.name`, userID)
	if err != nil {
		return nil, fmt.Errorf("lfg: officer guilds: %w", err)
	}
	out, err := pgx.CollectRows(rows, pgx.RowToStructByPos[InviteGuild])
	if err != nil {
		return nil, fmt.Errorf("lfg: officer guilds: %w", err)
	}
	return out, nil
}

// Invited is what an invite answers the producer: the player to tell and the guild's name.
type Invited struct {
	UserID    int64
	Character string
	GuildName string
	GuildPath string
}

// Invite records one officer's invite to apply: a live listing, one per character per guild per
// 30 days, InvitesPerDay a guild per UTC day. The guild row is locked so two officers inviting
// at once count against the same budget.
func (s *Store) Invite(ctx context.Context, guildID int64, key string, by int64, now time.Time) (Invited, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return Invited{}, fmt.Errorf("lfg: invite: %w", err)
	}
	defer func() { _ = tx.Rollback(ctx) }()
	var out Invited
	var guild, player realm
	if err := tx.QueryRow(ctx, `select name, region, ruleset, faction from guilds where id = $1 for update`, guildID).
		Scan(&out.GuildName, &guild.Region, &guild.Ruleset, &guild.Faction); err != nil {
		return Invited{}, fmt.Errorf("lfg: invite guild %d: %w", guildID, err)
	}
	err = tx.QueryRow(ctx, `select l.user_id, c.name, c.region, c.ruleset, c.faction `+liveListing+
		` and l.character_key = $2`, now, key).
		Scan(&out.UserID, &out.Character, &player.Region, &player.Ruleset, &player.Faction)
	if errors.Is(err, pgx.ErrNoRows) {
		return Invited{}, ErrNoListing
	}
	if err != nil {
		return Invited{}, fmt.Errorf("lfg: invite listing: %w", err)
	}
	if field := guild.mismatch(player); field != "" {
		return Invited{}, ErrInviteMismatch{Field: field}
	}
	var repeat bool
	var today int
	if err := tx.QueryRow(ctx, `select
		exists (select 1 from lfg_invites where guild_id = $1 and character_key = $2 and sent_at > $3),
		(select count(*) from lfg_invites where guild_id = $1 and sent_at >= $4)`,
		guildID, key, now.Add(-InviteRepeat), dayStart(now)).Scan(&repeat, &today); err != nil {
		return Invited{}, fmt.Errorf("lfg: invite counts: %w", err)
	}
	if repeat {
		return Invited{}, ErrAlreadyInvited
	}
	if today >= InvitesPerDay {
		return Invited{}, ErrInviteBudget
	}
	if _, err := tx.Exec(ctx, `insert into lfg_invites (guild_id, character_key, sent_at, sent_by) values ($1, $2, $3, $4)`,
		guildID, key, now, by); err != nil {
		return Invited{}, fmt.Errorf("lfg: invite insert: %w", err)
	}
	out.GuildPath = guildPath(guild.Region, guild.Ruleset, out.GuildName)
	return out, tx.Commit(ctx)
}

// realm is where a guild or character lives: a character joins only a guild of its own region,
// ruleset and faction.
type realm struct {
	Region, Ruleset string
	Faction         *string
}

// mismatch names the first realm fact c does not share with the guild g ("region", "ruleset" or
// "faction"), empty when it may join. An unknown faction on either side never refuses.
func (g realm) mismatch(c realm) string {
	switch {
	case g.Region != c.Region:
		return "region"
	case g.Ruleset != c.Ruleset:
		return "ruleset"
	case g.Faction != nil && c.Faction != nil && *g.Faction != *c.Faction:
		return "faction"
	}
	return ""
}

// dayStart is the start of now's UTC day, the day the budgets count in.
func dayStart(now time.Time) time.Time { return now.UTC().Truncate(24 * time.Hour) }

// slotsIn converts a listing's availability from its zone to loc.
func slotsIn(l Listing, loc *time.Location, now time.Time) []schedule.Slot {
	return schedule.Local(l.Availability, schedule.Location(l.Timezone), loc, now)
}
