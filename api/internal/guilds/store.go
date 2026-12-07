// api/internal/guilds/store.go

// Package guilds is every guild mutation route: claim, invite, settings,
// roster approve/remove, consent, and the signed-in home. auth.Store keeps
// owning guild_members reads for report access (GuildRank); this package
// owns guild_characters, the row an export actually writes, and derives
// guild_members from it via RecomputeMembership.
package guilds

import (
	"context"
	"errors"
	"fmt"
	"sort"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jhunthrop/foreversixty/api/internal/trees"
)

// ErrNotFound is returned when a guild id names no row.
var ErrNotFound = errors.New("guilds: not found")

// ClaimPendingTTL is how long a pending officer claim stays open before a
// fresh Claim call may start a new one (kept from the design's RULING 5).
const ClaimPendingTTL = 14 * 24 * time.Hour

// Guild is one row of the guilds table, as this package's handlers need it.
type Guild struct {
	ID                    int64
	Region, Ruleset, Name string
	DefaultVisibility     string
	ClaimedBy             *int64
	ClaimedAt             *time.Time
	ClaimPendingBy        *int64
	ClaimRequestedAt      *time.Time
	ClaimContestedAt      *time.Time
	ClaimContestedBy      *int64
	// ClaimReopenedAt is set by a moderator's POST .../claim/reopen
	// (fifth security review response): it clears the per-guild
	// contest-cooldown recentlyUpheld enforces for exactly the uphold(s)
	// resolved at or before this instant - a later, fresh uphold is not
	// retroactively cleared by a stale reopen.
	ClaimReopenedAt     *time.Time
	OfficerMaxRankIndex int
	// RaiderRankIndexes are the rank indexes the guild counts as raiders (migration 0103), nil
	// until an officer says.
	RaiderRankIndexes    []int16
	InviteTokenRotatedAt *time.Time
	// InviteRotatedBy is the account that made the current invite link (migration 0070); nil
	// for a link made before 0070, by a tool, or by an account since deleted.
	InviteRotatedBy *int64
	// Faction is the majority faction RecomputeFaction last computed - "alliance",
	// "horde", or nil when it has never resolved to either (no exports yet, a tie, or
	// every known character neutral/unknown-race).
	Faction *string
	// CrestKey is the R2 object key of this guild's uploaded crest (crest.go), nil
	// when none is set - the header then falls back to the faction emblem.
	CrestKey *string
	// HeaderKey is the R2 key of the guild's header image (header.go), nil when none is set;
	// Tag the guild's 2 to 5 character tag. Both show only at SupportLevel >= HeaderMinLevel.
	HeaderKey *string
	Tag       *string
	// SupportLevel is the guild's effective support level (support package), 0 to 3.
	SupportLevel int
}

// pendingActive reports whether g carries a claim pending within the
// ClaimPendingTTL window as of now.
func (g Guild) pendingActive(now time.Time) bool {
	return g.ClaimPendingBy != nil && g.ClaimRequestedAt != nil &&
		now.Sub(*g.ClaimRequestedAt) <= ClaimPendingTTL
}

// activeClaimant reports the account a contest would currently be
// disputing - the claimed account if one holds the claim, otherwise a
// still-pending one, otherwise none. Claimed takes priority over
// merely-pending, the same resolution ContestClaim and ResolveClaim
// both need (2026-09-21 second security review response).
func (g Guild) activeClaimant(now time.Time) (claimant int64, ok bool) {
	if g.ClaimedBy != nil {
		return *g.ClaimedBy, true
	}
	if g.pendingActive(now) {
		return *g.ClaimPendingBy, true
	}
	return 0, false
}

// Store is every guild-mutation read and write.
type Store struct {
	Pool *pgxpool.Pool
	// Accounts resolves a user id to an account - loot award attribution (loot) needs this the
	// same way Service.Accounts already does; optional, nil in a test harness that never reads
	// it (awarded_to.by_name is simply empty then).
	Accounts Accounts
	// DataDir is the BiS band reader's own root (api/internal/bis.LoadBand) - the same
	// TreeDataDir config every other build-scoped read in this service uses. Empty in a
	// harness that does not need gear-gap data; LoadBand treats an empty dataDir as "no
	// band available" rather than an error.
	DataDir string
	// Trees is the client's own per-class item tables (data/builds/<build>/items/
	// <class>.json, loaded once at startup the same way every other build-scoped reader
	// in this service already does) - the loot tab's fallback candidate tier reads class
	// usability and item level from here. nil in a harness that does not need it; every
	// reader below treats a nil Trees as "no fallback data available," never an error.
	Trees *trees.Data
	// APIBaseURL is this service's own public base URL (config.APIBaseURL) - the origin
	// CrestURL builds a guild's crest_url against, the same origin GET
	// /v1/guilds/{id}/crest.webp is served from. Empty in a harness that never reads
	// crest_url (CrestURL then simply returns a relative path).
	APIBaseURL string

	// salts is today's view salt in memory (views.go).
	salts saltCache

	// Exports re-attaches an invited account's synced characters when it (re)joins by invite
	// (addon.Store in production, the addon sync's own path). nil leaves only the invite row.
	Exports InviteExports
	// InviteSealer keeps the invite token sealed so officers can show the link again
	// (invite_shown.go); nil keeps only the hash, and the link is shown once.
	InviteSealer TokenSealer

	bisBuild bisBuildCache
}

func (s *Store) getGuild(ctx context.Context, id int64) (Guild, error) {
	var g Guild
	err := s.Pool.QueryRow(ctx,
		`select id, region, ruleset, name, default_visibility, claimed_by, claimed_at, claim_pending_by,
		        claim_requested_at, claim_contested_at, claim_contested_by, claim_reopened_at,
		        officer_max_rank_index, raider_rank_indexes, invite_token_rotated_at, invite_rotated_by, faction,
		        crest_key, header_key, tag, support_level
		 from guilds where id = $1`, id).
		Scan(&g.ID, &g.Region, &g.Ruleset, &g.Name, &g.DefaultVisibility, &g.ClaimedBy, &g.ClaimedAt,
			&g.ClaimPendingBy, &g.ClaimRequestedAt, &g.ClaimContestedAt, &g.ClaimContestedBy, &g.ClaimReopenedAt,
			&g.OfficerMaxRankIndex, &g.RaiderRankIndexes, &g.InviteTokenRotatedAt, &g.InviteRotatedBy, &g.Faction, &g.CrestKey,
			&g.HeaderKey, &g.Tag, &g.SupportLevel)
	if errors.Is(err, pgx.ErrNoRows) {
		return Guild{}, ErrNotFound
	}
	if err != nil {
		return Guild{}, fmt.Errorf("guilds: read %d: %w", id, err)
	}
	return g, nil
}

// IsVerifiedMember reports whether this account has a verified
// guild_characters row in this guild — the gate for GET
// /v1/guilds/{id}/home and /loot, which show the guild's own counts
// (its private nights included). An unverified row (a bare export,
// possibly forged) never opens them.
func (s *Store) IsVerifiedMember(ctx context.Context, guildID, userID int64) (bool, error) {
	var exists bool
	if err := s.Pool.QueryRow(ctx,
		`select exists(select 1 from guild_characters
		  where guild_id = $1 and user_id = $2 and verified_at is not null)`,
		guildID, userID).Scan(&exists); err != nil {
		return false, fmt.Errorf("guilds: is verified member: %w", err)
	}
	return exists, nil
}

// IsMember reports whether this account has any guild_characters row in
// this guild, verified or not — the gate for leaving the guild, never for
// report visibility or edit rights (those stay on auth.Store.GuildRank,
// which is verified-only) nor for Home, Loot or Readiness
// (IsVerifiedMember).
func (s *Store) IsMember(ctx context.Context, guildID, userID int64) (bool, error) {
	var exists bool
	if err := s.Pool.QueryRow(ctx,
		`select exists(select 1 from guild_characters where guild_id = $1 and user_id = $2)`,
		guildID, userID).Scan(&exists); err != nil {
		return false, fmt.Errorf("guilds: is member: %w", err)
	}
	return exists, nil
}

// RecomputeMembership derives the account-level guild_members row for
// (guildID, userID) from that account's current guild_characters rows,
// within tx. userID nil recomputes every account in the guild at once
// (used by the officer-threshold settings PATCH and the ageing/
// corroboration sweeps). It is also called by addon.Store.PutExports in
// the same transaction as the character write it follows — this is why
// it takes a pgx.Tx rather than opening its own.
//
// An unexpired guild_rank_overrides row (api grant-rank) raises the
// account's rank to the override's and counts it as verified, but only
// for an account that still has a character in the guild: the rows are
// built from guild_characters, so an override alone never creates one.
func RecomputeMembership(ctx context.Context, tx pgx.Tx, guildID int64, userID *int64) error {
	// Serialises every recompute for this guild against every other -
	// PutExports, ApproveCharacter, RemoveCharacter, Claim,
	// UpdateSettings and the sweep jobs can all call this concurrently
	// from independent transactions; without a lock, two concurrent
	// SELECT-then-UPSERT passes can each compute from a stale
	// pre-lock snapshot, and the later-committing transaction's stale
	// values win, transiently overwriting a just-set verified_at/rank
	// until the next recompute. Transaction-scoped (released on commit
	// or rollback) and keyed on the whole guild, not one account, so a
	// whole-guild recompute (userID nil) and a single-account one still
	// serialise against each other rather than leaving a gap.
	if _, err := tx.Exec(ctx, `select pg_advisory_xact_lock($1)`, guildID); err != nil {
		return fmt.Errorf("guilds: recompute membership: lock guild %d: %w", guildID, err)
	}
	if _, err := tx.Exec(ctx, `
		insert into guild_members (guild_id, user_id, rank, verified_at, refreshed_at)
		select $1, c.user_id,
		       case greatest(c.level, o.level)
		         when 3 then 'leader' when 2 then 'officer' else 'member' end,
		       coalesce(c.verified_at, o.created_at),
		       now()
		from (
		  select gc.user_id,
		         max(case when gc.verified_at is not null then
		               case gc.rank when 'leader' then 3 when 'officer' then 2 else 1 end
		             end) as level,
		         min(gc.verified_at) filter (where gc.verified_at is not null) as verified_at
		  from guild_characters gc
		  where gc.guild_id = $1 and ($2::bigint is null or gc.user_id = $2)
		  group by gc.user_id
		) c
		left join lateral (
		  select case r.rank when 'leader' then 3 else 2 end as level, r.created_at
		  from guild_rank_overrides r
		  where r.guild_id = $1 and r.user_id = c.user_id and r.expires_at > now()
		) o on true
		on conflict (guild_id, user_id) do update set
		  rank = excluded.rank, verified_at = excluded.verified_at, refreshed_at = now()
	`, guildID, userID); err != nil {
		return fmt.Errorf("guilds: recompute membership for guild %d: %w", guildID, err)
	}
	if _, err := tx.Exec(ctx, `
		delete from guild_members m
		where m.guild_id = $1 and ($2::bigint is null or m.user_id = $2)
		  and not exists (
		    select 1 from guild_characters gc where gc.guild_id = m.guild_id and gc.user_id = m.user_id
		  )
	`, guildID, userID); err != nil {
		return fmt.Errorf("guilds: prune membership for guild %d: %w", guildID, err)
	}
	return nil
}

// ReleaseClaimIfLost clears guilds.claimed_by when the account that holds
// it no longer has a verified guild_members row in that guild — leaving,
// or losing verification in, a guild you lead releases your claim. Call
// it after RecomputeMembership, in the same transaction.
func ReleaseClaimIfLost(ctx context.Context, tx pgx.Tx, guildID, userID int64) error {
	if _, err := tx.Exec(ctx,
		`update guilds set claimed_by = null, claimed_at = null
		 where id = $1 and claimed_by = $2
		   and not exists (
		     select 1 from guild_members
		     where guild_id = $1 and user_id = $2 and verified_at is not null
		   )`, guildID, userID); err != nil {
		return fmt.Errorf("guilds: release claim for guild %d: %w", guildID, err)
	}
	return nil
}

// LockGuilds takes a transaction-scoped advisory lock on every distinct
// id in ids, in ascending order, before any per-guild work in tx begins.
// A single sync that touches two guilds at once (a character's guild
// transfer) must acquire every lock it will need up front in one fixed
// global order: without this, two transactions each transferring a
// character in opposite directions between the same two guilds could
// each lock their own "new" guild first and then block forever waiting
// for the other's "old" guild (E, 2026-09-21 second security review
// response). RecomputeMembership then re-locks whichever guild it acts
// on; re-acquiring a lock this transaction already holds is safe -
// Postgres advisory transaction locks are re-entrant per session.
func LockGuilds(ctx context.Context, tx pgx.Tx, ids ...int64) error {
	seen := make(map[int64]bool, len(ids))
	sorted := make([]int64, 0, len(ids))
	for _, id := range ids {
		if !seen[id] {
			seen[id] = true
			sorted = append(sorted, id)
		}
	}
	sort.Slice(sorted, func(i, j int) bool { return sorted[i] < sorted[j] })
	for _, id := range sorted {
		if _, err := tx.Exec(ctx, `select pg_advisory_xact_lock($1)`, id); err != nil {
			return fmt.Errorf("guilds: lock guild %d: %w", id, err)
		}
	}
	return nil
}

// lockAccountForClaimActivity takes a transaction-scoped advisory lock
// on userID, serialising every claim/contest rate-limit check-then-act
// sequence for that one account (HIGH, third security review response):
// without it, a burst of concurrent Claim or ContestClaim calls from
// the same account could each read the same stale
// guild_claim_attempts count before any of them committed its own
// insert. Uses the two-integer advisory lock form, with userID split
// into its high and low 32 bits rather than truncated to a single
// int4 (an earlier version cast straight to ::int, which silently
// failed - Postgres errors "integer out of range" - for any user id
// above 2^31-1; the fourth security review response's own minor note).
// Postgres never lets the two-integer lock space collide with the
// per-guild single-bigint locks LockGuilds/RecomputeMembership take,
// regardless of numeric value, so no further namespacing is needed.
// Call right after tx.Begin, before any rate-limit read.
func lockAccountForClaimActivity(ctx context.Context, tx pgx.Tx, userID int64) error {
	hi, lo := int32(userID>>32), int32(userID)
	if _, err := tx.Exec(ctx, `select pg_advisory_xact_lock($1, $2)`, hi, lo); err != nil {
		return fmt.Errorf("guilds: lock account %d: %w", userID, err)
	}
	return nil
}

// setVerifiedForAccount marks every one of userID's guild_characters
// rows in guildID verified via source, without overwriting an
// already-verified row's original source - the claim flow trusts every
// alt the claiming/confirming account holds in the guild (§2.4), not
// just the one claiming character, so this is account-wide rather than
// the single-character scope ApproveCharacter/AcceptInvite/VerifyByLogs
// each use for their own UPDATE statements.
func setVerifiedForAccount(ctx context.Context, tx pgx.Tx, guildID, userID int64, source string) error {
	if _, err := tx.Exec(ctx,
		`update guild_characters set verified_at = coalesce(verified_at, now()),
		   verified_by = coalesce(verified_by, $3)
		 where guild_id = $1 and user_id = $2`, guildID, userID, source); err != nil {
		return fmt.Errorf("guilds: set verified (%s) for guild %d: %w", source, guildID, err)
	}
	return nil
}
