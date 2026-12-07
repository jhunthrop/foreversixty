package guilds

import (
	"context"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/httpx"
)

// Supporters answers which accounts show the supporter mark, in one ask; nil means
// nobody does (the fixture build, and tests that do not care).
type Supporters interface {
	SupportersAmong(ctx context.Context, userIDs []int64) (map[int64]bool, error)
}

// markSupporters sets Supporter on every row of the given lists from its owning account,
// asking once per roster however many accounts and characters it has. A cosmetic flag never
// takes the home down: no service, or a failed ask, leaves every row false (the failure
// logged at warn).
func (s *Service) markSupporters(ctx context.Context, lists ...[]RosterRow) {
	if s.Supporters == nil {
		return
	}
	owners := distinctOwners(lists)
	if len(owners) == 0 {
		return
	}
	answers, err := s.Supporters.SupportersAmong(ctx, owners)
	if err != nil {
		s.logger().Warn("guilds", "id", httpx.RequestIDFrom(ctx), "op", "supporter", "err", err)
		return
	}
	for _, rows := range lists {
		for i := range rows {
			rows[i].Supporter = answers[rows[i].ownerUserID]
		}
	}
}

// SupportLeaver stops renewal of a guild's supports whose character is no longer on its roster
// (support.Service.GuildLeft).
type SupportLeaver interface {
	GuildLeft(ctx context.Context, guildID int64)
}

// supportLeaveBudget bounds the background Stripe work after a character leaves.
const supportLeaveBudget = 30 * time.Second

// supportLeft runs the support leave rule for guildID in the background, so the roster answer
// never waits on Stripe; the daily reconcile is the backstop when it fails.
func (s *Service) supportLeft(ctx context.Context, guildID int64) {
	if s.Support == nil {
		return
	}
	work, cancel := context.WithTimeout(context.WithoutCancel(ctx), supportLeaveBudget)
	go func() {
		defer cancel()
		s.Support.GuildLeft(work, guildID)
	}()
}

// distinctOwners lists each owning account of the rows once, skipping unowned rows.
func distinctOwners(lists [][]RosterRow) []int64 {
	seen := map[int64]bool{}
	var owners []int64
	for _, rows := range lists {
		for i := range rows {
			if owner := rows[i].ownerUserID; owner != 0 && !seen[owner] {
				seen[owner] = true
				owners = append(owners, owner)
			}
		}
	}
	return owners
}
