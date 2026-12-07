package support

import (
	"context"
	"fmt"

	"github.com/jhunthrop/foreversixty/api/internal/guilds"
)

// SyncRoles brings the guild's Discord Supporter role in line with its rows: a counted row whose
// role is not granted gets it, a row that stopped counting loses it (unless the same account
// supports the guild again through another row). With no bot or no role set it does nothing;
// a refusal (no link, the bot not installed) is retried on the next change. A cosmetic perk
// never fails the change it rides on: errors are logged.
func (s *Service) SyncRoles(ctx context.Context, guildID int64) {
	if s.Roles == nil {
		return
	}
	g, ok, err := s.Store.Guild(ctx, guildID)
	if err != nil || !ok || g.DiscordRoleID == nil {
		if err != nil {
			s.logger().Warn("support", "op", "roles", "guild_id", guildID, "err", err)
		}
		return
	}
	rows, err := s.Store.RoleRows(ctx, guildID)
	if err != nil {
		s.logger().Warn("support", "op", "roles", "guild_id", guildID, "err", err)
		return
	}
	for _, r := range rows {
		if err := s.syncRole(ctx, r, *g.DiscordRoleID); err != nil {
			s.logger().Warn("support", "op", "role", "guild_id", guildID, "row", r.ID, "err", err)
		}
	}
}

// syncRole grants or removes the role for one row and records what happened.
func (s *Service) syncRole(ctx context.Context, r Row, roleID string) error {
	if counted(r.Status) {
		word, err := s.Roles.GrantGuildRole(ctx, r.GuildID, r.UserID, roleID)
		if err != nil || word != guilds.OutcomeGranted {
			return err
		}
		return s.Store.MarkRole(ctx, r.ID, true)
	}
	still, err := s.Store.UserCounted(ctx, r.GuildID, r.UserID)
	if err != nil {
		return err
	}
	if !still {
		word, err := s.Roles.RemoveGuildRole(ctx, r.GuildID, r.UserID, roleID)
		if err != nil {
			return err
		}
		if word != guilds.OutcomeRemoved && word != guilds.OutcomeNotLinked && word != guilds.OutcomeNoBot {
			return nil // Discord refused: try again on the next change
		}
	}
	return s.Store.MarkRole(ctx, r.ID, false)
}

// RoleRows are the guild's rows whose role state is out of line with their status.
func (s *Store) RoleRows(ctx context.Context, guildID int64) ([]Row, error) {
	rows, err := s.Pool.Query(ctx, `select `+rowColumns+` from guild_supports where guild_id = $1
		and ((status in `+countedSQL+` and not discord_role_granted)
		  or (status not in `+countedSQL+` and discord_role_granted)) order by id`, guildID)
	if err != nil {
		return nil, fmt.Errorf("support: role rows %d: %w", guildID, err)
	}
	return scanRows(rows)
}

// MarkRole records whether the row's role is granted.
func (s *Store) MarkRole(ctx context.Context, id int64, granted bool) error {
	if _, err := s.Pool.Exec(ctx, `update guild_supports set discord_role_granted = $2 where id = $1`, id, granted); err != nil {
		return fmt.Errorf("support: mark role %d: %w", id, err)
	}
	return nil
}

// UserCounted reports whether the account has a counted support of the guild.
func (s *Store) UserCounted(ctx context.Context, guildID, userID int64) (bool, error) {
	var ok bool
	if err := s.Pool.QueryRow(ctx, `select exists (select 1 from guild_supports
		where guild_id = $1 and user_id = $2 and status in `+countedSQL+`)`, guildID, userID).Scan(&ok); err != nil {
		return false, fmt.Errorf("support: user counted: %w", err)
	}
	return ok, nil
}
