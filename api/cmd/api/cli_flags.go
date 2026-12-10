// api/cmd/api/cli_flags.go
//
// The helpers the operator CLIs (grant-rank, revoke-rank, backfill-report, rerank-report)
// share: run by hand against a DATABASE_URL, never exposed on the public internet.
package main

import (
	"context"
	"fmt"
	"os"
	"os/user"
	"strconv"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

// requireFutureUntil refuses an override that would be born expired.
func requireFutureUntil(until, now time.Time) error {
	if !until.After(now) {
		return fmt.Errorf("--until must be a future date")
	}
	return nil
}

// parseUntil parses --until as an ISO date (UTC midnight), nil when empty.
func parseUntil(s string) (*time.Time, error) {
	if s == "" {
		return nil, nil
	}
	t, err := time.Parse("2006-01-02", s)
	if err != nil {
		return nil, fmt.Errorf("--until must be YYYY-MM-DD: %w", err)
	}
	t = t.UTC()
	return &t, nil
}

// resolveUserRef accepts a numeric id or a battletag, refusing ambiguity (battletag has no
// database-level uniqueness constraint) or a miss with a clear message rather than guessing.
func resolveUserRef(ctx context.Context, pool *pgxpool.Pool, ref string) (int64, error) {
	if id, err := strconv.ParseInt(ref, 10, 64); err == nil {
		var exists bool
		if err := pool.QueryRow(ctx, `select exists(select 1 from users where id = $1)`, id).Scan(&exists); err != nil {
			return 0, fmt.Errorf("look up user id %d: %w", id, err)
		}
		if !exists {
			return 0, fmt.Errorf("no account with id %d", id)
		}
		return id, nil
	}
	rows, err := pool.Query(ctx, `select id from users where battletag = $1`, ref)
	if err != nil {
		return 0, fmt.Errorf("look up battletag %q: %w", ref, err)
	}
	defer rows.Close()
	var ids []int64
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			return 0, fmt.Errorf("look up battletag %q: %w", ref, err)
		}
		ids = append(ids, id)
	}
	if err := rows.Err(); err != nil {
		return 0, fmt.Errorf("look up battletag %q: %w", ref, err)
	}
	switch len(ids) {
	case 0:
		return 0, fmt.Errorf("no account with battletag %q", ref)
	case 1:
		return ids[0], nil
	default:
		return 0, fmt.Errorf("battletag %q is ambiguous (%d accounts); use the numeric id instead", ref, len(ids))
	}
}

// operatorTag names whoever is running the command, for the audit trail.
func operatorTag() string {
	if u, err := user.Current(); err == nil && u.Username != "" {
		return u.Username
	}
	if v := os.Getenv("USER"); v != "" {
		return v
	}
	return "unknown"
}
