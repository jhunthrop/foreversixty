// api/cmd/api/wcl_import.go
//
// wcl-import is the Cloud Run job that seeds the site's logs with Forever raid nights from
// Warcraft Logs (api/internal/wclimport): it walks the current tier's rankings, converts each
// new report's boss pulls to combat log text and parses it as an upload is parsed. It never
// migrates: it refuses a schema behind its build, since only the deployed API migrates.
package main

import (
	"context"
	"fmt"
	"log/slog"
	"os"
	"strconv"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/db"
	"github.com/jhunthrop/foreversixty/api/internal/parse"
	"github.com/jhunthrop/foreversixty/api/internal/trees"
	"github.com/jhunthrop/foreversixty/api/internal/wclimport"
)

const wclImportUsage = `usage:
  api wcl-import [--max-reports N] [--pages N] [--budget N]
    --max-reports  new reports one run imports at most (default 25)
    --pages        rankings pages walked per boss and metric (default 1)
    --budget       WCL requests one run may make (default 900, under the key's hourly cap of about 1000)`

// wclImportFlags bound one run.
type wclImportFlags struct {
	opts   wclimport.Options
	budget int
}

func parseWCLImportFlags(args []string) (wclImportFlags, error) {
	f := wclImportFlags{opts: wclimport.Options{MaxReports: 25, Pages: 1}, budget: 900}
	for i := 0; i < len(args); i++ {
		arg := args[i]
		target := map[string]*int{"--max-reports": &f.opts.MaxReports, "--pages": &f.opts.Pages, "--budget": &f.budget}[arg]
		if target == nil {
			return wclImportFlags{}, fmt.Errorf("unknown flag %q", arg)
		}
		i++
		if i >= len(args) {
			return wclImportFlags{}, fmt.Errorf("%s needs a value", arg)
		}
		n, err := strconv.Atoi(args[i])
		if err != nil || n <= 0 {
			return wclImportFlags{}, fmt.Errorf("%s must be a positive number", arg)
		}
		*target = n
	}
	return f, nil
}

func runWCLImport(ctx context.Context, log *slog.Logger, args []string) error {
	f, err := parseWCLImportFlags(args)
	if err != nil {
		return fmt.Errorf("%w\n%s", err, wclImportUsage)
	}
	wcl, err := wclimport.NewClient(os.Getenv(wclimport.KeyEnv), f.budget, log)
	if err != nil {
		return err
	}
	cfg, pool, err := connect(ctx)
	if err != nil {
		return err
	}
	defer pool.Close()
	if err := db.RequireCurrent(ctx, pool); err != nil {
		return err
	}
	client := objects(cfg, log)
	if client == nil {
		return fmt.Errorf("%s needs R2 credentials", wclimport.JobCommand)
	}
	treeData, err := trees.Load(cfg.TreeDataDir)
	if err != nil {
		return err
	}
	// The backfill's wiring: rankings, ratings, guild matching and the feed, and no
	// notifications, since an imported night has no owner to tell.
	deps := newBackfillDeps(cfg, pool, client, treeData, log)
	began := time.Now()
	res, err := wclimport.Run(ctx, wclimport.Deps{
		WCL: wcl, Store: deps.Reports, Objects: client, Log: log,
		Parse: func(ctx context.Context, id string) error { return parse.Report(ctx, deps, id) },
	}, f.opts)
	log.Info(wclimport.JobCommand, "found", res.Found, "already", res.AlreadyImported,
		"imported", res.Imported, "failed", res.Failed, "fights", res.Fights, "reports", res.Reports,
		"requests", wcl.Used(), "ms", time.Since(began).Milliseconds())
	return err
}
