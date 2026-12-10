// api/cmd/api/rerank_report.go
//
// rerank-report is the operator's repair for a report the raw-sample check wrongly called
// tampered, or one whose fights a newer engine rewrote: it clears a tampered flag, writes the
// report's ranking rows again from its stored fights and rates each fight again from its
// stored summary (parse.Rerank). A CLI beside backfill-report, never an HTTP endpoint, run by
// hand against a DATABASE_URL (docs/runbooks/report-backfill.md).
package main

import (
	"context"
	"fmt"
	"log/slog"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/config"
	"github.com/jhunthrop/foreversixty/api/internal/parse"
	"github.com/jhunthrop/foreversixty/api/internal/trees"
)

const rerankReportUsage = `usage:
  api rerank-report --report <id>            # dry run: rebuild the ranked fights from storage, count them, write nothing
  api rerank-report --report <id> --apply    # write the ranking rows and ratings again and clear a tampered flag`

// rerankFlags is rerank-report's flag set, parsed in grant.go's style.
type rerankFlags struct {
	report string
	apply  bool
}

func parseRerankFlags(args []string) (rerankFlags, error) {
	var f rerankFlags
	for i := 0; i < len(args); i++ {
		switch arg := args[i]; arg {
		case "--report":
			i++
			if i >= len(args) {
				return rerankFlags{}, fmt.Errorf("%s needs a value", arg)
			}
			f.report = args[i]
		case "--apply":
			f.apply = true
		default:
			return rerankFlags{}, fmt.Errorf("unknown flag %q", arg)
		}
	}
	if f.report == "" {
		return rerankFlags{}, fmt.Errorf("--report is required: one report id, never a sweep")
	}
	return f, nil
}

func runRerankReport(ctx context.Context, log *slog.Logger, args []string) error {
	f, err := parseRerankFlags(args)
	if err != nil {
		return fmt.Errorf("%w\n%s", err, rerankReportUsage)
	}
	cfg, pool, err := connect(ctx)
	if err != nil {
		return err
	}
	defer pool.Close()
	if err := rerankPreflight(cfg, f.apply); err != nil {
		return err
	}
	client := objects(cfg, log)
	if client == nil {
		return fmt.Errorf("rerank-report needs R2 credentials")
	}
	treeData, err := trees.Load(cfg.TreeDataDir)
	if err != nil {
		return err
	}
	deps := newBackfillDeps(cfg, pool, client, treeData, log)
	began := time.Now()
	log.Info("rerank-report", "report", f.report, "apply", f.apply, "operator", operatorTag())
	res, err := parse.Rerank(ctx, deps, f.report, f.apply)
	log.Info("rerank-report", "report", res.ReportID, "applied", res.Applied, "flag", res.Flag,
		"fights", res.Fights, "rows", res.Rows, "rated", res.Rated, "rate_failed", res.RateFailed,
		"ms", time.Since(began).Milliseconds())
	return err
}

// rerankPreflight refuses an applied run that could not re-rate a kill: a kill's rating writes
// its coach profiles in the same transaction, from the build data and the coach rule files,
// and rolls back without them. The image has both (/data, /coach); a run from a checkout
// points TREE_DATA_DIR and COACH_DATA_DIR at data/builds and data/curated/coach.
func rerankPreflight(cfg config.Config, apply bool) error {
	if !apply {
		return nil
	}
	if err := readableDir(cfg.TreeDataDir); err != nil {
		return fmt.Errorf("rerank-report --apply needs TREE_DATA_DIR (data/builds from a checkout): %w", err)
	}
	if err := readableDir(cfg.Coach.DataDir); err != nil {
		return fmt.Errorf("rerank-report --apply needs COACH_DATA_DIR (data/curated/coach from a checkout): %w", err)
	}
	return nil
}
