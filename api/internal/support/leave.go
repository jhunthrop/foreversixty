package support

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
)

// RekeyCharacter moves a character's supports to its new key inside the caller's transaction
// (bnetimport's rekey), so the leave rule never mistakes a re-keyed character for one that left.
func RekeyCharacter(ctx context.Context, tx pgx.Tx, oldKey, newKey string) error {
	if _, err := tx.Exec(ctx, `update guild_supports set character_key = $2, updated_at = now()
		where character_key = $1`, oldKey, newKey); err != nil {
		return fmt.Errorf("support: rekey %s: %w", oldKey, err)
	}
	return nil
}

// GuildLeft is the guild roster's hook after a character leaves or is removed from guildID:
// SweepLeavers for that guild. It satisfies guilds.SupportLeaver.
func (s *Service) GuildLeft(ctx context.Context, guildID int64) {
	if err := s.SweepLeavers(ctx, guildID); err != nil {
		s.logger().Error("support", "op", "leave", "guild_id", guildID, "err", err)
	}
}

// SweepLeavers stops renewal of every support of guildID whose character is no longer on its
// roster (guildID 0: every guild). Support is tied to the character, so another character of
// the same account staying in the guild does not keep it; it counts until its paid period ends
// and is never refunded.
func (s *Service) SweepLeavers(ctx context.Context, guildID int64) error {
	if s.Gateway == nil {
		return nil
	}
	rows, err := s.Store.Leavers(ctx, guildID)
	if err != nil {
		return err
	}
	for _, r := range rows {
		sub, err := s.Gateway.CancelAtPeriodEnd(ctx, r.SubscriptionID)
		if err != nil {
			return fmt.Errorf("support: leaver %d: %w", r.ID, err)
		}
		if _, err := s.Apply(ctx, sub, rowRef(r)); err != nil {
			return err
		}
		s.logger().Info("support", "op", "leave", "guild_id", r.GuildID, "row", r.ID)
	}
	return nil
}

// Leavers are the counted, still-renewing rows whose character is off the guild's roster.
func (s *Store) Leavers(ctx context.Context, guildID int64) ([]Row, error) {
	rows, err := s.Pool.Query(ctx, `select `+rowColumns+` from guild_supports gs
		where ($1 = 0 or gs.guild_id = $1) and gs.status in `+countedSQL+` and not gs.cancel_at_period_end
		  and not exists (select 1 from guild_characters gc
		    where gc.guild_id = gs.guild_id and gc.character_key = gs.character_key)
		order by gs.id`, guildID)
	if err != nil {
		return nil, fmt.Errorf("support: leavers: %w", err)
	}
	return scanRows(rows)
}
