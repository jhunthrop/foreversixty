// api/internal/addon/support_messages.go
//
// Contract 3's guild support messages (docs/superpowers/plans/2026-12-06-guild-support.md,
// task 7), both flat strings and numbers so a companion that does not know them carries them
// through as they are:
//   - support_thanks: one per new support, addressed to the supporting character, for the
//     addon to post its one guild-chat thank-you line (the addon remembers support_id, so a
//     message delivered twice is posted once).
//   - support_roster: per character in a guild with supporters, the guild's level and its
//     supporters' names, for the "Supporter" tooltip line.
package addon

import (
	"context"
	"strings"
	"time"
)

const (
	messageSupportThanks = "support_thanks"
	messageSupportRoster = "support_roster"
)

// thanksWindow is how long after a support starts its thanks keeps being sent: long enough for
// the player to log in on that character.
const thanksWindow = 7 * 24 * time.Hour

// SupportThanks is one new support to thank: its id, character, guild and boosts.
type SupportThanks struct {
	ID           int64
	CharacterKey string
	GuildName    string
	Boosts       int
}

// SupportRoster is a character's guild as the tooltip needs it: its level and supporters' names.
type SupportRoster struct {
	CharacterKey string
	GuildName    string
	Level        int
	Supporters   []string
}

// SupportSource reads guild support for the inbox (support.Store, through api/cmd/api).
type SupportSource interface {
	// Thanks lists the counted supports by these characters that started after since.
	Thanks(ctx context.Context, keys []string, since time.Time) ([]SupportThanks, error)
	// Rosters lists, per character, its guild's level and supporters, for guilds with any.
	Rosters(ctx context.Context, keys []string) ([]SupportRoster, error)
}

// supportMessages is the account's support_thanks and support_roster messages; a failed read
// is logged and sends none (the sync never fails over it).
func (s *Service) supportMessages(ctx context.Context, keys []string, now time.Time) []MessageEntry {
	if s.Support == nil || len(keys) == 0 {
		return nil
	}
	var out []MessageEntry
	thanks, err := s.Support.Thanks(ctx, keys, now.Add(-thanksWindow))
	if err != nil {
		s.logger().Warn("addon", "op", "messages_support_thanks", "err", err)
	}
	for _, t := range thanks {
		out = append(out, MessageEntry{Type: messageSupportThanks, Character: t.CharacterKey,
			GuildName: t.GuildName, SupportID: t.ID, Boosts: t.Boosts})
	}
	rosters, err := s.Support.Rosters(ctx, keys)
	if err != nil {
		s.logger().Warn("addon", "op", "messages_support_roster", "err", err)
	}
	for _, r := range rosters {
		level := r.Level
		out = append(out, MessageEntry{Type: messageSupportRoster, Character: r.CharacterKey,
			GuildName: r.GuildName, SupportLevel: &level, Supporters: strings.Join(r.Supporters, ",")})
	}
	return out
}
