package db

import (
	"context"
	"fmt"
	"io/fs"
	"strconv"
	"strings"

	"github.com/jackc/pgx/v5"
)

// LatestVersion is the newest migration this build carries.
func LatestVersion() (uint, error) {
	entries, err := fs.ReadDir(migrations, "migrations")
	if err != nil {
		return 0, fmt.Errorf("db: migrations: %w", err)
	}
	var latest uint
	for _, e := range entries {
		number, _, ok := strings.Cut(e.Name(), "_")
		if !ok || !strings.HasSuffix(e.Name(), ".up.sql") {
			continue
		}
		n, err := strconv.ParseUint(number, 10, 32)
		if err != nil {
			return 0, fmt.Errorf("db: migration %s is not numbered: %w", e.Name(), err)
		}
		latest = max(latest, uint(n))
	}
	return latest, nil
}

// Row is the one call RequireCurrent makes; a pool and a transaction both have it.
type Row interface {
	QueryRow(ctx context.Context, sql string, args ...any) pgx.Row
}

// RequireCurrent refuses a database whose schema is behind this build or half-applied.
// Only the deployed API migrates (start, at its own startup): a tool or job that writes
// must not run ahead of it, and must not migrate itself (the seedguild incident of
// 2026-10-04), so it calls this instead and stops with a clear error.
func RequireCurrent(ctx context.Context, q Row) error {
	want, err := LatestVersion()
	if err != nil {
		return err
	}
	var version int64
	var dirty bool
	if err := q.QueryRow(ctx, `select version, dirty from schema_migrations`).Scan(&version, &dirty); err != nil {
		return fmt.Errorf("db: read schema version: %w", err)
	}
	return compareVersion(version, dirty, want)
}

func compareVersion(version int64, dirty bool, want uint) error {
	if dirty {
		return fmt.Errorf("db: schema version %d is dirty; the deployed API must finish its migration first", version)
	}
	if version < int64(want) {
		return fmt.Errorf("db: schema is at %d and this build needs %d; deploy the API first, it migrates", version, want)
	}
	return nil
}
