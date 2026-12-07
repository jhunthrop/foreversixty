package support

import (
	"context"
	"errors"
	"fmt"
)

// JobCommand is the daily reconcile's Cloud Run job name.
const JobCommand = "support-daily"

// ReconcileResult counts what one reconcile pass did.
type ReconcileResult struct {
	Synced, Ended, Guilds, Failed int
}

// Reconcile is the daily backstop for missed webhooks: it re-reads every open row from Stripe,
// ends a row whose paid period is over with cancel set, stops renewal for supporters whose
// character left the guild (leave rule), and recomputes every guild's level and roles. One
// row's failure is counted and logged; the pass goes on.
func (s *Service) Reconcile(ctx context.Context) (ReconcileResult, error) {
	var res ReconcileResult
	rows, err := s.Store.OpenRows(ctx)
	if err != nil {
		return res, err
	}
	for _, r := range rows {
		if err := s.SyncSubscription(ctx, r.SubscriptionID); err != nil {
			res.Failed++
			s.logger().Warn("support", "op", "reconcile", "row", r.ID, "err", err)
			continue
		}
		res.Synced++
	}
	ended, err := s.endLapsed(ctx)
	res.Ended = ended
	if err != nil {
		return res, err
	}
	if err := s.SweepLeavers(ctx, 0); err != nil {
		return res, err
	}
	guildIDs, err := s.Store.GuildsWithRows(ctx)
	if err != nil {
		return res, err
	}
	var errs []error
	for _, id := range guildIDs {
		if err := s.afterEnd(ctx, id); err != nil {
			errs = append(errs, err)
			continue
		}
		res.Guilds++
	}
	if res.Failed > 0 {
		errs = append(errs, fmt.Errorf("support: %d rows failed to sync", res.Failed))
	}
	return res, errors.Join(errs...)
}

// endLapsed ends counted rows whose period is over with cancel set: Stripe ends them itself,
// so this only matters when its event never came.
func (s *Service) endLapsed(ctx context.Context) (int, error) {
	tag, err := s.Store.Pool.Exec(ctx, `update guild_supports set status = 'canceled', updated_at = now()
		where status in `+countedSQL+` and cancel_at_period_end and current_period_end < $1`, s.now())
	if err != nil {
		return 0, fmt.Errorf("support: end lapsed: %w", err)
	}
	return int(tag.RowsAffected()), nil
}
