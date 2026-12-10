package parse

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/engine"
	"github.com/jhunthrop/foreversixty/api/internal/metrics"
	"github.com/jhunthrop/foreversixty/api/internal/reports"
	"github.com/jhunthrop/foreversixty/logs/engine/summary"
)

// RerankResult is what one rerank-report run saw, dry or applied.
type RerankResult struct {
	ReportID string
	Applied  bool
	// Flag is the flag the report carried when the run began, "" for none.
	Flag string
	// Fights is the verified boss fights ranked (or, on a dry run, that would be);
	// Rows the ranking rows they derive.
	Fights, Rows int
	// Rated is the fights rated again from their stored summary; RateFailed the ones whose
	// rating failed and kept its old rows (the run then fails).
	Rated, RateFailed int
}

// Rerank puts a report the raw-sample check wrongly called tampered back into the
// rankings: it clears the tampered flag and writes every verified boss fight's ranking
// rows again, derived from the fight's stored Parquet exactly as the ingest derived them
// when the bundle verified (engine.Rebuild, then metrics.Derive). Nothing in the bucket
// and no fight row is rewritten; only fight_metrics and reports.flagged change.
//
// With Deps.Rate set it also rates each fight again from its stored summary.json, the repair
// for a report whose fights a newer engine rewrote after they were first rated.
//
// Its kills are written with Folded set: the tamper path's RemoveReport left them in the
// percentile digests, so folding them again would count the report twice.
//
// It refuses a report flagged for anything but tampered (a metrics_mismatch is the
// ingest's to clear, by a re-sent bundle that verifies) and one whose visibility does not
// rank. The flag is cleared last, so a run that fails partway leaves the report flagged
// and its rows unread (every ranking read skips a flagged report); running it again is
// safe, since WriteFight replaces a fight's rows.
func Rerank(ctx context.Context, d Deps, reportID string, apply bool) (RerankResult, error) {
	res := RerankResult{ReportID: reportID, Applied: apply}
	rep, err := d.Reports.Get(ctx, reportID)
	if err != nil {
		return res, err
	}
	if rep.Flagged != nil {
		res.Flag = *rep.Flagged
	}
	if res.Flag != "" && res.Flag != FlagTampered {
		return res, fmt.Errorf("rerank: report %s is flagged %q, not %q; refusing", reportID, res.Flag, FlagTampered)
	}
	if !reports.Ranked(rep.Visibility) {
		return res, fmt.Errorf("rerank: report %s is %s, which never ranks", reportID, rep.Visibility)
	}
	if d.Rank == nil {
		return res, fmt.Errorf("rerank: no rankings store")
	}
	fights, err := d.Reports.Fights(ctx, reportID)
	if err != nil {
		return res, err
	}
	readCtx, cancel := context.WithTimeout(ctx, readTimeout)
	defer cancel()
	for _, f := range fights {
		if f.EncounterID == 0 || !f.Verified {
			continue
		}
		ranked, err := d.rankedFight(readCtx, rep, f)
		if err != nil {
			return res, err
		}
		res.Fights++
		res.Rows += len(ranked.Rows)
		if !apply {
			continue
		}
		if err := d.Rank.WriteFight(ctx, ranked); err != nil {
			return res, err
		}
		if d.Rate != nil {
			if err := d.rateStored(readCtx, rep, f, ranked.FoughtAt); err != nil {
				d.logger().Error("parse", "op", "rerank_rate", "report", rep.ID, "fight", f.Index, "err", err)
				res.RateFailed++
			} else {
				res.Rated++
			}
		}
	}
	if apply && res.Flag != "" {
		if err := d.Reports.Flag(ctx, reportID, ""); err != nil {
			return res, err
		}
	}
	if res.RateFailed > 0 {
		return res, fmt.Errorf("rerank: %d of %d fights of %s kept their old rating (see the rerank_rate errors)",
			res.RateFailed, res.Fights, reportID)
	}
	return res, nil
}

// rateStored rates a fight again from its stored summary.json, the one the page reads: the
// Parquet rebuild carries no character sheet, so it is not what a rating reads. A summary
// that cannot be read, or a rating that fails, leaves the fight's rating as it was and is
// returned.
func (d Deps) rateStored(ctx context.Context, rep reports.Report, f reports.FightEntry, at time.Time) error {
	sum, err := d.storedSummary(ctx, rep.ID, f.Index)
	if err != nil {
		return err
	}
	return d.rateFight(ctx, rep, f.Index, f.EncounterID, at, sum)
}

// storedSummary reads one fight's summary.json back, bounded like every read on this path.
func (d Deps) storedSummary(ctx context.Context, reportID string, index int) (summary.Summary, error) {
	body, err := d.Objects.Get(ctx, reports.Keys(reportID).FightSummary(index))
	if err != nil {
		return summary.Summary{}, fmt.Errorf("parse: read summary %s/%d: %w", reportID, index, err)
	}
	defer body.Close()
	b, err := io.ReadAll(io.LimitReader(body, reports.MaxBundleBytes))
	if err != nil {
		return summary.Summary{}, fmt.Errorf("parse: read summary %s/%d: %w", reportID, index, err)
	}
	var sum summary.Summary
	if err := json.Unmarshal(b, &sum); err != nil {
		return summary.Summary{}, fmt.Errorf("parse: decode summary %s/%d: %w", reportID, index, err)
	}
	return sum, nil
}

// rankedFight rebuilds one stored fight and derives its ranking rows, the way the ingest
// did when the fight's bundle verified (reports.Ingest's fight handler and rank).
func (d Deps) rankedFight(ctx context.Context, rep reports.Report, f reports.FightEntry) (reports.RankedFight, error) {
	events, err := d.storedEvents(ctx, rep.ID, f.Index)
	if err != nil {
		return reports.RankedFight{}, err
	}
	head := engine.Header{
		EncounterID: f.EncounterID, Difficulty: f.Difficulty, Size: f.Size, Kill: f.Kill, Zone: rep.Zone,
	}
	fight, rebuilt, err := engine.Rebuild(f.Index, head, events)
	if err != nil {
		return reports.RankedFight{}, fmt.Errorf("rerank: rebuild %s/%d: %w", rep.ID, f.Index, err)
	}
	region, ruleset := reports.ReportRealm(rep)
	return reports.RankedFight{
		ReportID: rep.ID, FightIndex: f.Index, FoughtAt: fight.Start.UTC(),
		Region: region, Ruleset: ruleset, GuildID: rep.GuildID,
		Rows:       metrics.WithLegacyDuration(metrics.Derive(fight, rebuilt), fight, events),
		Combatants: rebuilt.Combatants, Folded: true,
	}, nil
}
