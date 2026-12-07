// api/internal/guilds/roster.go
package guilds

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"strings"

	"github.com/jackc/pgx/v5"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/httpx"
)

// ErrInvalidConsent is returned for a consent value outside roster,
// gear, gear_bags.
var ErrInvalidConsent = errors.New("guilds: invalid consent")

var validConsent = map[string]bool{"roster": true, "gear": true, "gear_bags": true}

// ApproveCharacter sets verified_at on a guild_characters row that does
// not already have it - an officer's social-trust decision, available
// immediately with no wait for a second raid night.
func (s *Store) ApproveCharacter(ctx context.Context, guildID int64, characterKey string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("guilds: approve character: begin: %w", err)
	}
	defer func() { _ = tx.Rollback(ctx) }()
	var userID int64
	err = tx.QueryRow(ctx,
		`update guild_characters set verified_at = coalesce(verified_at, now()),
		   verified_by = coalesce(verified_by, 'officer')
		 where guild_id = $1 and character_key = $2 returning user_id`,
		guildID, characterKey).Scan(&userID)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return fmt.Errorf("guilds: approve character: %w", err)
	}
	if err := RecomputeMembership(ctx, tx, guildID, &userID); err != nil {
		return err
	}
	if err := RecomputeFaction(ctx, tx, guildID); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

// CharacterOwner reads which account a guild_characters row belongs to
// and its current rank, so a handler can decide "the character's own
// account" and apply the rank-protects-rank rule (mayRemoveCharacter)
// before acting.
func (s *Store) CharacterOwner(ctx context.Context, guildID int64, characterKey string) (userID int64, rank string, err error) {
	err = s.Pool.QueryRow(ctx,
		`select user_id, rank from guild_characters where guild_id = $1 and character_key = $2`,
		guildID, characterKey).Scan(&userID, &rank)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, "", ErrNotFound
	}
	if err != nil {
		return 0, "", fmt.Errorf("guilds: character owner: %w", err)
	}
	return userID, rank, nil
}

// mayRemoveRow applies the rank-protects-rank rule (2026-09-21 security
// review response, spec §3.3's amendment): a member-rank row may be
// removed by its own account, a verified officer/leader, or a
// moderator; an officer-rank row adds only the account currently
// holding the guild's claim to that list (not any officer); a
// leader-rank row is removable only by a moderator - never by the account
// holding the claim either, since a second leader-rank row belongs to a
// different real character than the claimant's own. A viewer's own row never
// offers Remove to the claim holder or to an officer- or leader-rank row
// (mayRemoveOwnRow): they leave through Leave on the account page. This is what stops an officer from stripping the real
// guild master's membership and then claiming the now-unclaimed guild.
// Pure (g is already in hand) so both the actual remove route
// (mayRemoveCharacter) and the guild home's per-row may_remove field
// (item 7, fourth security review response) read the exact same rule
// from one place.
func mayRemoveRow(g Guild, actorID, ownerID int64, targetRank string, moderator, verifiedOfficer bool) bool {
	if moderator {
		return true
	}
	if actorID == ownerID {
		return mayRemoveOwnRow(g, actorID, targetRank, moderator)
	}
	switch targetRank {
	case "leader":
		return false
	case "officer":
		return g.ClaimedBy != nil && *g.ClaimedBy == actorID
	default: // member
		return verifiedOfficer
	}
}

// mayRemoveCharacter is mayRemoveRow after fetching the guild row it needs.
func (s *Store) mayRemoveCharacter(ctx context.Context, guildID, actorID, ownerID int64, targetRank string, moderator, verifiedOfficer bool) (bool, error) {
	g, err := s.getGuild(ctx, guildID)
	if err != nil {
		return false, err
	}
	return mayRemoveRow(g, actorID, ownerID, targetRank, moderator, verifiedOfficer), nil
}

// RemoveCharacter deletes a guild_characters row and recomputes the
// account it belonged to. A wrongly-verified character an officer
// removes stays removed: nothing re-verifies it on its next export
// unless it earns verification again through one of the corroboration
// paths.
func (s *Store) RemoveCharacter(ctx context.Context, guildID int64, characterKey string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("guilds: remove character: begin: %w", err)
	}
	defer func() { _ = tx.Rollback(ctx) }()
	var userID int64
	var picked bool
	err = tx.QueryRow(ctx,
		`delete from guild_characters where guild_id = $1 and character_key = $2
		 returning user_id, coalesce(verified_by = 'discord', false)`,
		guildID, characterKey).Scan(&userID, &picked)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return fmt.Errorf("guilds: remove character: %w", err)
	}
	if picked {
		if err := releaseDiscordPick(ctx, tx, guildID, characterKey, userID); err != nil {
			return err
		}
	}
	if err := RecomputeMembership(ctx, tx, guildID, &userID); err != nil {
		return err
	}
	if err := RecomputeFaction(ctx, tx, guildID); err != nil {
		return err
	}
	if err := ReleaseClaimIfLost(ctx, tx, guildID, userID); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

// releaseDiscordPick frees a character picked on Discord that an officer removed from the
// roster: the Discord-only account's characters row goes, so the real owner can pick it or
// sign in, and so do its sign-ups for raids still to come.
func releaseDiscordPick(ctx context.Context, tx pgx.Tx, guildID int64, characterKey string, userID int64) error {
	if _, err := tx.Exec(ctx,
		`delete from guild_raid_signups s using guild_raids r
		  where s.raid_id = r.id and r.guild_id = $1 and s.character_key = $2 and s.signed_by = $3
		    and r.starts_at > now()`, guildID, characterKey, userID); err != nil {
		return fmt.Errorf("guilds: release discord pick sign-ups: %w", err)
	}
	if _, err := tx.Exec(ctx,
		`delete from characters c using users u
		  where c.key = $1 and c.user_id = $2 and u.id = c.user_id and u.discord_only and c.source = 'discord'`,
		characterKey, userID); err != nil {
		return fmt.Errorf("guilds: release discord pick: %w", err)
	}
	return nil
}

// SetConsent updates the caller's own per-guild consent level.
func (s *Store) SetConsent(ctx context.Context, guildID, userID int64, consent string) error {
	if !validConsent[consent] {
		return ErrInvalidConsent
	}
	tag, err := s.Pool.Exec(ctx,
		`update guild_members set consent = $3 where guild_id = $1 and user_id = $2`, guildID, userID, consent)
	if err != nil {
		return fmt.Errorf("guilds: set consent: %w", err)
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// Leave removes every one of the caller's own guild_characters rows in
// guildID, then recomputes and releases a lost claim.
func (s *Store) Leave(ctx context.Context, guildID, userID int64) error {
	ok, err := s.IsMember(ctx, guildID, userID)
	if err != nil {
		return err
	}
	if !ok {
		return ErrNotFound
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("guilds: leave: begin: %w", err)
	}
	defer func() { _ = tx.Rollback(ctx) }()
	if _, err := tx.Exec(ctx, `delete from guild_characters where guild_id = $1 and user_id = $2`, guildID, userID); err != nil {
		return fmt.Errorf("guilds: leave: %w", err)
	}
	if err := RecomputeMembership(ctx, tx, guildID, &userID); err != nil {
		return err
	}
	if err := RecomputeFaction(ctx, tx, guildID); err != nil {
		return err
	}
	if err := ReleaseClaimIfLost(ctx, tx, guildID, userID); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

// characterKeyFrom builds a character key from the three path segments
// {region}/{ruleset}/{name} every roster route takes.
func characterKeyFrom(r *http.Request) (string, bool) {
	region := strings.ToLower(r.PathValue("region"))
	ruleset := strings.ToLower(r.PathValue("ruleset"))
	if !character.ValidRegion(region) || !character.ValidRuleset(ruleset) {
		return "", false
	}
	return character.Key(region, ruleset, r.PathValue("name")), true
}

func (s *Service) approveCharacter(w http.ResponseWriter, r *http.Request) {
	guildID, ok := guildIDFrom(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	key, ok := characterKeyFrom(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such character", nil)
		return
	}
	actor := auth.ActorFrom(r.Context())
	allowed, err := s.verifiedOfficerOrLeader(r, guildID)
	if err != nil {
		s.fail(w, r, "approve", err, "could not approve that character just now")
		return
	}
	if !allowed {
		httpx.WriteError(w, r, http.StatusForbidden, "forbidden",
			"you must be a verified officer of this guild to approve a character", nil)
		return
	}
	if !s.officerNotFrozen(w, r, guildID, "approve", "could not approve that character just now") {
		return
	}
	err = s.Store.ApproveCharacter(r.Context(), guildID, key)
	switch {
	case errors.Is(err, ErrNotFound):
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such character on this guild's roster", nil)
	case err != nil:
		s.fail(w, r, "approve", err, "could not approve that character just now")
	default:
		s.logger().Info("guilds", "op", "character_approve", "guild_id", guildID, "character_key", key,
			"user_id", actor.UserID)
		s.publishApproved(r.Context(), guildID, []string{key})
		httpx.WriteOK(w, r, http.StatusOK, map[string]string{"character_key": key, "status": "approved"})
	}
}

func (s *Service) removeCharacter(w http.ResponseWriter, r *http.Request) {
	guildID, ok := guildIDFrom(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	key, ok := characterKeyFrom(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such character", nil)
		return
	}
	actor := auth.ActorFrom(r.Context())
	owner, targetRank, err := s.Store.CharacterOwner(r.Context(), guildID, key)
	if errors.Is(err, ErrNotFound) {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such character on this guild's roster", nil)
		return
	}
	if err != nil {
		s.fail(w, r, "remove", err, "could not remove that character just now")
		return
	}

	selfOrModerator := owner == actor.UserID || actor.IsModerator()
	var verifiedOfficer bool
	if !selfOrModerator {
		verifiedOfficer, err = s.verifiedOfficerOrLeader(r, guildID)
		if err != nil {
			s.fail(w, r, "remove", err, "could not remove that character just now")
			return
		}
	}
	allowed, err := s.Store.mayRemoveCharacter(r.Context(), guildID, actor.UserID, owner, targetRank, actor.IsModerator(), verifiedOfficer)
	if err != nil {
		s.fail(w, r, "remove", err, "could not remove that character just now")
		return
	}
	if !allowed {
		httpx.WriteError(w, r, http.StatusForbidden, "forbidden",
			"you do not have standing to remove this character", nil)
		return
	}
	// Leaving is never frozen by a contested claim - only another
	// account's officer action against someone else's row is.
	if !selfOrModerator {
		if !s.officerNotFrozen(w, r, guildID, "remove", "could not remove that character just now") {
			return
		}
	}
	if err := s.Store.RemoveCharacter(r.Context(), guildID, key); err != nil {
		if errors.Is(err, ErrNotFound) {
			httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such character on this guild's roster", nil)
			return
		}
		s.fail(w, r, "remove", err, "could not remove that character just now")
		return
	}
	s.logger().Info("guilds", "op", "character_remove", "guild_id", guildID, "character_key", key, "user_id", actor.UserID)
	s.supportLeft(r.Context(), guildID)
	httpx.WriteOK(w, r, http.StatusOK, map[string]string{"status": "removed"})
}

type consentInput struct {
	Consent string `json:"consent"`
}

func (s *Service) patchConsent(w http.ResponseWriter, r *http.Request) {
	guildID, ok := guildIDFrom(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	var in consentInput
	if err := decodeJSON(w, r, &in); err != nil {
		return
	}
	actor := auth.ActorFrom(r.Context())
	err := s.Store.SetConsent(r.Context(), guildID, actor.UserID, in.Consent)
	switch {
	case errors.Is(err, ErrInvalidConsent):
		httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "that is not a consent level",
			map[string]string{"consent": "one of roster, gear, gear_bags"})
	case errors.Is(err, ErrNotFound):
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "you are not a member of that guild", nil)
	case err != nil:
		s.fail(w, r, "consent", err, "could not change that setting just now")
	default:
		s.logger().Info("guilds", "op", "consent_update", "guild_id", guildID, "user_id", actor.UserID)
		httpx.WriteOK(w, r, http.StatusOK, map[string]string{"consent": in.Consent})
	}
}

func (s *Service) leaveGuild(w http.ResponseWriter, r *http.Request) {
	guildID, ok := guildIDFrom(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	actor := auth.ActorFrom(r.Context())
	err := s.Store.Leave(r.Context(), guildID, actor.UserID)
	switch {
	case errors.Is(err, ErrNotFound):
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "you are not a member of that guild", nil)
	case err != nil:
		s.fail(w, r, "leave", err, "could not leave that guild just now")
	default:
		s.logger().Info("guilds", "op", "leave", "guild_id", guildID, "user_id", actor.UserID)
		s.supportLeft(r.Context(), guildID)
		httpx.WriteOK(w, r, http.StatusOK, map[string]string{"status": "left"})
	}
}

// ApproveAll verifies every currently-unverified guild_characters row in guildID in one
// transaction (contract's own POST .../roster/approve-all) - the Roster tab's own bulk
// action for a guild that has simply never run the per-character Approve button. Returns
// the character keys it verified, newest-unapproved-first is not meaningful here so the
// order is whatever the UPDATE...RETURNING happens to produce.
func (s *Store) ApproveAll(ctx context.Context, guildID int64) ([]string, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("guilds: approve all: begin: %w", err)
	}
	defer func() { _ = tx.Rollback(ctx) }()

	rows, err := tx.Query(ctx, `
		update guild_characters set verified_at = coalesce(verified_at, now()),
		  verified_by = coalesce(verified_by, 'officer')
		where guild_id = $1 and verified_at is null
		returning character_key, user_id`, guildID)
	if err != nil {
		return nil, fmt.Errorf("guilds: approve all: %w", err)
	}
	keys := []string{}
	userIDs := map[int64]bool{}
	for rows.Next() {
		var key string
		var userID int64
		if err := rows.Scan(&key, &userID); err != nil {
			rows.Close()
			return nil, fmt.Errorf("guilds: approve all: %w", err)
		}
		keys = append(keys, key)
		userIDs[userID] = true
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("guilds: approve all: %w", err)
	}

	for userID := range userIDs {
		if err := RecomputeMembership(ctx, tx, guildID, &userID); err != nil {
			return nil, err
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, fmt.Errorf("guilds: approve all: commit: %w", err)
	}
	return keys, nil
}

// approveAll is the HTTP handler for POST .../roster/approve-all, gated and frozen
// identically to approveCharacter.
func (s *Service) approveAll(w http.ResponseWriter, r *http.Request) {
	guildID, ok := guildIDFrom(r)
	if !ok {
		httpx.WriteError(w, r, http.StatusNotFound, "not_found", "no such guild", nil)
		return
	}
	actor := auth.ActorFrom(r.Context())
	allowed, err := s.verifiedOfficerOrLeader(r, guildID)
	if err != nil {
		s.fail(w, r, "approve_all", err, "could not approve the roster just now")
		return
	}
	if !allowed {
		httpx.WriteError(w, r, http.StatusForbidden, "forbidden",
			"you must be a verified officer of this guild to approve the roster", nil)
		return
	}
	if !s.officerNotFrozen(w, r, guildID, "approve_all", "could not approve the roster just now") {
		return
	}
	keys, err := s.Store.ApproveAll(r.Context(), guildID)
	if err != nil {
		s.fail(w, r, "approve_all", err, "could not approve the roster just now")
		return
	}
	s.logger().Info("guilds", "op", "roster_approve_all", "guild_id", guildID, "count", len(keys), "user_id", actor.UserID)
	s.publishApproved(r.Context(), guildID, keys)
	httpx.WriteOK(w, r, http.StatusOK, map[string]any{"approved": keys})
}
