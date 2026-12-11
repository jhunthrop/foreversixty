// api/internal/addon/sync_events.go
//
// The addon sync's notification event (docs/superpowers/plans/2026-10-30-mobile-apps-lanes.md):
// character.linked the first time a character's export arrives. Raid first retired band.entered
// with the leveling bands.
package addon

import (
	"context"
	"fmt"

	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/events"
)

// syncCopy is the words of the sync notification.
var syncCopy = struct{ LinkedTitle, LinkedBody string }{
	LinkedTitle: "%s is linked",
	LinkedBody:  "Your character synced for the first time. See its upgrades.",
}

// SyncEvents is what one sync tells the account: prior holds each named character that had an
// export before the sync. Exports the sync did not carry tell nothing.
func SyncEvents(userID int64, prior map[string]bool, exports []Export, publicBaseURL string) []events.Event {
	var out []events.Event
	for _, e := range exports {
		key := character.Key(e.Region, character.RulesetFromRealm(e.Ruleset, ""), e.Name)
		if prior[key] {
			continue
		}
		out = append(out, events.Event{
			Kind: events.CharacterLinked, DedupeKey: "character.linked:" + key,
			Audience: events.Users(userID), Link: publicBaseURL + "/character/" + key,
			Title: fmt.Sprintf(syncCopy.LinkedTitle, e.Name), Body: syncCopy.LinkedBody,
			Data: map[string]string{"character_key": key},
		})
	}
	return out
}

// priorExports is each of keys the account already holds an export for.
func (s *Store) priorExports(ctx context.Context, userID int64, keys []string) (map[string]bool, error) {
	rows, err := s.Pool.Query(ctx,
		`select character_key from addon_exports where user_id = $1 and character_key = any($2)`, userID, keys)
	if err != nil {
		return nil, fmt.Errorf("addon: prior exports: %w", err)
	}
	defer rows.Close()
	out := map[string]bool{}
	for rows.Next() {
		var key string
		if err := rows.Scan(&key); err != nil {
			return nil, fmt.Errorf("addon: prior exports: %w", err)
		}
		out[key] = true
	}
	return out, rows.Err()
}

// exportKeys is each export's character key.
func exportKeys(exports []Export) []string {
	keys := make([]string, len(exports))
	for i, e := range exports {
		keys[i] = character.Key(e.Region, character.RulesetFromRealm(e.Ruleset, ""), e.Name)
	}
	return keys
}

// syncNotifier is a sync's notifications, read before the write and told after it.
type syncNotifier struct {
	userID int64
	prior  map[string]bool
	ok     bool
}

// beforeSync reads which characters already had an export; a failed read is logged and tells
// nothing.
func (s *Service) beforeSync(ctx context.Context, userID int64, exports []Export) syncNotifier {
	if s.Events == nil || len(exports) == 0 {
		return syncNotifier{}
	}
	prior, err := s.Store.priorExports(ctx, userID, exportKeys(exports))
	if err != nil {
		s.logger().Error("addon", "op", "sync_events", "user", userID, "err", err)
		return syncNotifier{}
	}
	return syncNotifier{userID: userID, prior: prior, ok: true}
}

// afterSync publishes the sync's events once its write stood.
func (s *Service) afterSync(ctx context.Context, n syncNotifier, exports []Export) {
	if !n.ok {
		return
	}
	for _, e := range SyncEvents(n.userID, n.prior, exports, s.PublicBaseURL) {
		events.Quietly(ctx, s.Events, s.logger(), e)
	}
}
