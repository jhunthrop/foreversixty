package support

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jhunthrop/foreversixty/api/internal/guilds"
)

// Statuses a row counts toward the guild's level with. incomplete also blocks a second
// checkout (the live index) but counts nothing.
const (
	StatusActive     = "active"
	StatusPastDue    = "past_due"
	StatusIncomplete = "incomplete"
	StatusCanceled   = "canceled"
)

// countedSQL is the SQL list of counted statuses, the one list the recruiting directory also reads.
const countedSQL = guilds.SupportCountedSQL

// liveSQL is the SQL list of statuses the one-per-account-per-guild index covers.
const liveSQL = `('active', 'past_due', 'incomplete')`

// ErrDuplicate is a second live support row for the same account and guild.
var ErrDuplicate = errors.New("support: the account already supports this guild")

// Row is one guild_supports row.
type Row struct {
	ID                 int64
	GuildID            int64
	UserID             int64
	CharacterKey       string
	Boosts             int
	Status             string
	SubscriptionID     string
	CustomerID         string
	CurrentPeriodEnd   *time.Time
	CancelAtPeriodEnd  bool
	CreatorCode        *string
	DiscordRoleGranted bool
	CreatedAt          time.Time
}

// Store is support's tables.
type Store struct {
	Pool *pgxpool.Pool
}

const rowColumns = `id, guild_id, user_id, character_key, boosts, status, stripe_subscription_id,
	stripe_customer_id, current_period_end, cancel_at_period_end, creator_code, discord_role_granted, created_at`

func scanRow(row pgx.Row) (Row, error) {
	var r Row
	var boosts int16
	err := row.Scan(&r.ID, &r.GuildID, &r.UserID, &r.CharacterKey, &boosts, &r.Status, &r.SubscriptionID,
		&r.CustomerID, &r.CurrentPeriodEnd, &r.CancelAtPeriodEnd, &r.CreatorCode, &r.DiscordRoleGranted, &r.CreatedAt)
	r.Boosts = int(boosts)
	return r, err
}

func scanRows(rows pgx.Rows) ([]Row, error) {
	defer rows.Close()
	var out []Row
	for rows.Next() {
		r, err := scanRow(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, r)
	}
	return out, rows.Err()
}

// CharacterInGuild reports whether characterKey is on guildID's roster as userID's character.
func (s *Store) CharacterInGuild(ctx context.Context, guildID, userID int64, characterKey string) (bool, error) {
	var ok bool
	err := s.Pool.QueryRow(ctx, `select exists (select 1 from guild_characters
		where guild_id = $1 and user_id = $2 and character_key = $3)`, guildID, userID, characterKey).Scan(&ok)
	if err != nil {
		return false, fmt.Errorf("support: character in guild: %w", err)
	}
	return ok, nil
}

// LiveRow is the account's live support of the guild (active, past due or incomplete).
func (s *Store) LiveRow(ctx context.Context, guildID, userID int64) (Row, bool, error) {
	r, err := scanRow(s.Pool.QueryRow(ctx, `select `+rowColumns+` from guild_supports
		where guild_id = $1 and user_id = $2 and status in `+liveSQL, guildID, userID))
	if errors.Is(err, pgx.ErrNoRows) {
		return Row{}, false, nil
	}
	if err != nil {
		return Row{}, false, fmt.Errorf("support: live row: %w", err)
	}
	return r, true, nil
}

// RowBySubscription is the row of a subscription.
func (s *Store) RowBySubscription(ctx context.Context, subscriptionID string) (Row, bool, error) {
	r, err := scanRow(s.Pool.QueryRow(ctx, `select `+rowColumns+` from guild_supports
		where stripe_subscription_id = $1`, subscriptionID))
	if errors.Is(err, pgx.ErrNoRows) {
		return Row{}, false, nil
	}
	if err != nil {
		return Row{}, false, fmt.Errorf("support: row by subscription: %w", err)
	}
	return r, true, nil
}

// Customer is the account's Stripe Customer, "" with none yet.
func (s *Store) Customer(ctx context.Context, userID int64) (string, error) {
	var id string
	err := s.Pool.QueryRow(ctx, `select stripe_customer_id from stripe_customers where user_id = $1`, userID).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", nil
	}
	if err != nil {
		return "", fmt.Errorf("support: customer: %w", err)
	}
	return id, nil
}

// SaveCustomer records the account's Customer; a racing first save keeps the first.
func (s *Store) SaveCustomer(ctx context.Context, userID int64, customerID string) error {
	if _, err := s.Pool.Exec(ctx, `insert into stripe_customers (user_id, stripe_customer_id) values ($1, $2)
		on conflict (user_id) do nothing`, userID, customerID); err != nil {
		return fmt.Errorf("support: save customer: %w", err)
	}
	return nil
}

// UserOfCustomer is the account a Customer belongs to.
func (s *Store) UserOfCustomer(ctx context.Context, customerID string) (int64, bool, error) {
	var id int64
	err := s.Pool.QueryRow(ctx, `select user_id from stripe_customers where stripe_customer_id = $1`, customerID).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, false, nil
	}
	if err != nil {
		return 0, false, fmt.Errorf("support: user of customer: %w", err)
	}
	return id, true, nil
}

// Upsert writes the row of a subscription from Stripe's own state and the subscription's
// metadata (the owner of the row). A second live row for the same account and guild is
// ErrDuplicate. It answers the row as stored.
func (s *Store) Upsert(ctx context.Context, sub Subscription, ref Ref) (Row, error) {
	boosts := min(max(sub.Quantity, 1), Settings.MaxBoosts)
	var periodEnd *time.Time
	if !sub.CurrentPeriodEnd.IsZero() {
		periodEnd = &sub.CurrentPeriodEnd
	}
	var code *string
	if ref.Code != "" {
		code = &ref.Code
	}
	r, err := scanRow(s.Pool.QueryRow(ctx, `insert into guild_supports
		(guild_id, user_id, character_key, boosts, status, stripe_subscription_id, stripe_customer_id,
		 current_period_end, cancel_at_period_end, creator_code)
		values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
		on conflict (stripe_subscription_id) do update set
		  boosts = excluded.boosts, status = excluded.status, current_period_end = excluded.current_period_end,
		  cancel_at_period_end = excluded.cancel_at_period_end, updated_at = now()
		returning `+rowColumns,
		ref.GuildID, ref.UserID, ref.CharacterKey, boosts, sub.Status, sub.ID, sub.CustomerID,
		periodEnd, sub.CancelAtPeriodEnd, code))
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == "23505" && pgErr.ConstraintName == "guild_supports_live_idx" {
		return Row{}, ErrDuplicate
	}
	if err != nil {
		return Row{}, fmt.Errorf("support: upsert %s: %w", sub.ID, err)
	}
	return r, nil
}

// Recompute writes the guild's counted boosts and effective level and answers the level before
// and after. The guild row is locked, so two webhooks for one guild recompute one at a time.
func (s *Store) Recompute(ctx context.Context, guildID int64) (from, to int, err error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return 0, 0, fmt.Errorf("support: recompute: begin: %w", err)
	}
	defer func() { _ = tx.Rollback(ctx) }()
	var level int16
	var override *int16
	err = tx.QueryRow(ctx, `select support_level, support_level_override from guilds where id = $1 for update`,
		guildID).Scan(&level, &override)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, 0, nil
	}
	if err != nil {
		return 0, 0, fmt.Errorf("support: recompute %d: %w", guildID, err)
	}
	var boosts int
	if err := tx.QueryRow(ctx, `select coalesce(sum(boosts), 0) from guild_supports
		where guild_id = $1 and status in `+countedSQL, guildID).Scan(&boosts); err != nil {
		return 0, 0, fmt.Errorf("support: recompute %d: sum: %w", guildID, err)
	}
	var ov *int
	if override != nil {
		v := int(*override)
		ov = &v
	}
	next := Effective(LevelFor(boosts), ov)
	if _, err := tx.Exec(ctx, `update guilds set support_boosts = $2, support_level = $3 where id = $1`,
		guildID, boosts, next); err != nil {
		return 0, 0, fmt.Errorf("support: recompute %d: write: %w", guildID, err)
	}
	if err := tx.Commit(ctx); err != nil {
		return 0, 0, fmt.Errorf("support: recompute %d: commit: %w", guildID, err)
	}
	return int(level), next, nil
}

// GuildFacts is what the support view reads of the guild.
type GuildFacts struct {
	Boosts        int
	Level         int
	Override      *int
	DiscordRoleID *string
}

// Guild reads the guild's cached support; ok is false for no such guild.
func (s *Store) Guild(ctx context.Context, guildID int64) (GuildFacts, bool, error) {
	var g GuildFacts
	var level int16
	var override *int16
	err := s.Pool.QueryRow(ctx, `select support_boosts, support_level, support_level_override, supporter_discord_role_id
		from guilds where id = $1`, guildID).Scan(&g.Boosts, &level, &override, &g.DiscordRoleID)
	if errors.Is(err, pgx.ErrNoRows) {
		return GuildFacts{}, false, nil
	}
	if err != nil {
		return GuildFacts{}, false, fmt.Errorf("support: guild %d: %w", guildID, err)
	}
	g.Level = int(level)
	if override != nil {
		v := int(*override)
		g.Override = &v
	}
	return g, true, nil
}

// Supporter is one counted supporter as the guild page lists them. Level is the highest level of
// any guild the character supports, the badge beside their name.
type Supporter struct {
	Character string `json:"character"`
	Class     string `json:"class"`
	Boosts    int    `json:"boosts"`
	Level     int    `json:"level"`
}

// Supporters lists the guild's counted supporters, most boosts first, then longest standing.
func (s *Store) Supporters(ctx context.Context, guildID int64) ([]Supporter, error) {
	rows, err := s.Pool.Query(ctx, `select coalesce(c.name, ''), coalesce(c.class, ''), gs.boosts,
		coalesce((select max(g.support_level) from guild_supports o join guilds g on g.id = o.guild_id
			where o.character_key = gs.character_key and o.status in `+countedSQL+`), 0)
		from guild_supports gs left join characters c on c.key = gs.character_key
		where gs.guild_id = $1 and gs.status in `+countedSQL+`
		order by gs.boosts desc, gs.created_at`, guildID)
	if err != nil {
		return nil, fmt.Errorf("support: supporters %d: %w", guildID, err)
	}
	defer rows.Close()
	out := []Supporter{}
	for rows.Next() {
		var sp Supporter
		var boosts, level int16
		if err := rows.Scan(&sp.Character, &sp.Class, &boosts, &level); err != nil {
			return nil, fmt.Errorf("support: supporters %d: %w", guildID, err)
		}
		sp.Boosts, sp.Level = int(boosts), int(level)
		out = append(out, sp)
	}
	return out, rows.Err()
}

// SetDiscordRole sets or clears the guild's Supporter role.
func (s *Store) SetDiscordRole(ctx context.Context, guildID int64, roleID *string) error {
	tag, err := s.Pool.Exec(ctx, `update guilds set supporter_discord_role_id = $2 where id = $1`, guildID, roleID)
	if err != nil {
		return fmt.Errorf("support: set discord role %d: %w", guildID, err)
	}
	if tag.RowsAffected() == 0 {
		return ErrNoGuild
	}
	return nil
}

// GuildPathFacts is the guild's region, ruleset and name, for its page path.
func (s *Store) GuildPathFacts(ctx context.Context, guildID int64) (region, ruleset, name string, err error) {
	err = s.Pool.QueryRow(ctx, `select region, ruleset, name from guilds where id = $1`, guildID).Scan(&region, &ruleset, &name)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", "", "", ErrNoGuild
	}
	if err != nil {
		return "", "", "", fmt.Errorf("support: guild path %d: %w", guildID, err)
	}
	return region, ruleset, name, nil
}

// OpenRows lists every row Stripe may still move (not ended) and every ended row still holding
// the Supporter role, for the daily reconcile.
func (s *Store) OpenRows(ctx context.Context) ([]Row, error) {
	rows, err := s.Pool.Query(ctx, `select `+rowColumns+` from guild_supports
		where status not in ('canceled', 'incomplete_expired') or discord_role_granted order by id`)
	if err != nil {
		return nil, fmt.Errorf("support: open rows: %w", err)
	}
	return scanRows(rows)
}

// GuildsWithRows lists every guild that has any support row, for the daily recompute.
func (s *Store) GuildsWithRows(ctx context.Context) ([]int64, error) {
	rows, err := s.Pool.Query(ctx, `select distinct guild_id from guild_supports order by guild_id`)
	if err != nil {
		return nil, fmt.Errorf("support: guilds with rows: %w", err)
	}
	return pgx.CollectRows(rows, pgx.RowTo[int64])
}

// EndRow marks a row ended (a subscription Stripe no longer has, or one past its period with
// cancel set).
func (s *Store) EndRow(ctx context.Context, id int64) error {
	if _, err := s.Pool.Exec(ctx, `update guild_supports set status = 'canceled', updated_at = now() where id = $1`, id); err != nil {
		return fmt.Errorf("support: end row %d: %w", id, err)
	}
	return nil
}

// ErrNoGuild is a guild id with no guild.
var ErrNoGuild = errors.New("support: no such guild")

// SupportersAmong answers which of the accounts support any guild now (guilds.Supporters: the
// supporter mark on the roster).
func (s *Store) SupportersAmong(ctx context.Context, userIDs []int64) (map[int64]bool, error) {
	rows, err := s.Pool.Query(ctx, `select distinct user_id from guild_supports
		where user_id = any($1) and status in `+countedSQL, userIDs)
	if err != nil {
		return nil, fmt.Errorf("support: supporters among: %w", err)
	}
	ids, err := pgx.CollectRows(rows, pgx.RowTo[int64])
	if err != nil {
		return nil, fmt.Errorf("support: supporters among: %w", err)
	}
	out := make(map[int64]bool, len(ids))
	for _, id := range ids {
		out[id] = true
	}
	return out, nil
}

// IsSupporter reports whether the account supports any guild now (rankings.Supporters).
func (s *Store) IsSupporter(ctx context.Context, userID int64) (bool, error) {
	got, err := s.SupportersAmong(ctx, []int64{userID})
	return got[userID], err
}

// CharacterName is a character's name, "" for a key with no characters row.
func (s *Store) CharacterName(ctx context.Context, key string) (string, error) {
	var name string
	err := s.Pool.QueryRow(ctx, `select name from characters where key = $1`, key).Scan(&name)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", nil
	}
	if err != nil {
		return "", fmt.Errorf("support: character name: %w", err)
	}
	return name, nil
}
