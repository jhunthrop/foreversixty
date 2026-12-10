package db

import (
	"context"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"
)

const raidFirstVersion = 122

// raidFirstPool migrates to the latest version, restores it when the test ends, and answers a
// pool on the test database.
func raidFirstPool(t *testing.T) (string, *pgxpool.Pool) {
	t.Helper()
	url := testURL(t)
	if err := Migrate(url); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		if err := Migrate(url); err != nil {
			t.Errorf("restoring the latest migration: %v", err)
		}
	})
	pool, err := Connect(context.Background(), url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	return url, pool
}

func ratingAdherenceColumns(t *testing.T, pool *pgxpool.Pool) int {
	t.Helper()
	var n int
	if err := pool.QueryRow(context.Background(),
		`select count(*) from information_schema.columns
		  where table_name = 'rating_scores' and column_name = 'adherence'`).Scan(&n); err != nil {
		t.Fatal(err)
	}
	return n
}

// 0122 drops builds and addon_inbox outright (ruling 7): no export, no archive.
func TestRaidFirstDropsTables(t *testing.T) {
	url, pool := raidFirstPool(t)
	for _, gone := range []string{"builds", "addon_inbox"} {
		if n := tableCount(t, pool, gone); n != 0 {
			t.Errorf("table %s survived 0122", gone)
		}
	}
	migrateTo(t, url, raidFirstVersion-1)
	for _, back := range []string{"builds", "addon_inbox"} {
		if n := tableCount(t, pool, back); n != 1 {
			t.Errorf("table %s did not come back with the 0122 down migration", back)
		}
	}
}

// Rotation adherence goes from last raid and the coach: its column goes with it.
func TestRaidFirstDropsAdherence(t *testing.T) {
	url, pool := raidFirstPool(t)
	if n := ratingAdherenceColumns(t, pool); n != 0 {
		t.Fatal("rating_scores.adherence survived 0122")
	}
	migrateTo(t, url, raidFirstVersion-1)
	if n := ratingAdherenceColumns(t, pool); n != 1 {
		t.Fatal("rating_scores.adherence did not come back with the 0122 down migration")
	}
}

// Go-links to the guides and the planner land on the page their 301 lands on, in one hop.
func TestRaidFirstRewritesGoLinks(t *testing.T) {
	url, pool := raidFirstPool(t)
	ctx := context.Background()
	migrateTo(t, url, raidFirstVersion-1)
	if _, err := pool.Exec(ctx, `delete from go_links where slug like 'rf-%' or slug = 'reddit-guides'`); err != nil {
		t.Fatal(err)
	}
	seed := map[string]string{
		"reddit-guides": "/guides",
		"rf-class":      "/guides/warrior",
		"rf-spec":       "/guides/warrior/fury",
		"rf-planner":    "/planner?spec=a",
		"rf-sim":        "/sim/compare",
		"rf-bis":        "/bis/warrior/fury",
	}
	for slug, target := range seed {
		if _, err := pool.Exec(ctx, `insert into go_links (slug, target, label) values ($1, $2, 'raid first')`,
			slug, target); err != nil {
			t.Fatal(err)
		}
	}
	migrateTo(t, url, raidFirstVersion)
	want := map[string]string{
		"reddit-guides": "/bis",
		"rf-class":      "/bis",
		"rf-spec":       "/bis/warrior/fury",
		"rf-planner":    "/sim",
		"rf-sim":        "/sim/compare",
		"rf-bis":        "/bis/warrior/fury",
	}
	for slug, target := range want {
		var got string
		if err := pool.QueryRow(ctx, `select target from go_links where slug = $1`, slug).Scan(&got); err != nil {
			t.Fatal(err)
		}
		if got != target {
			t.Errorf("%s target = %q, want %q", slug, got, target)
		}
	}
	if _, err := pool.Exec(ctx, `delete from go_links where slug like 'rf-%'`); err != nil {
		t.Fatal(err)
	}
}

// The retired band.entered event leaves no switch and no inbox row behind.
func TestRaidFirstDropsBandEnteredRows(t *testing.T) {
	url, pool := raidFirstPool(t)
	ctx := context.Background()
	migrateTo(t, url, raidFirstVersion-1)
	var uid int64
	if err := pool.QueryRow(ctx,
		`insert into users (email) values ('raid-first-band@example.com') returning id`).Scan(&uid); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _, _ = pool.Exec(context.Background(), `delete from users where id = $1`, uid) })
	for _, kind := range []string{"band.entered", "raid.posted"} {
		if _, err := pool.Exec(ctx, `insert into notification_prefs (user_id, kind, channel, enabled) values ($1, $2, 'push', false)`,
			uid, kind); err != nil {
			t.Fatal(err)
		}
		if _, err := pool.Exec(ctx, `insert into user_activity (user_id, kind, dedupe_key) values ($1, $2, $2)`,
			uid, kind); err != nil {
			t.Fatal(err)
		}
	}
	migrateTo(t, url, raidFirstVersion)
	for _, table := range []string{"notification_prefs", "user_activity"} {
		var kinds []string
		if err := pool.QueryRow(ctx, `select coalesce(array_agg(kind order by kind), '{}') from `+table+` where user_id = $1`,
			uid).Scan(&kinds); err != nil {
			t.Fatal(err)
		}
		if len(kinds) != 1 || kinds[0] != "raid.posted" {
			t.Errorf("%s kinds = %v, want only raid.posted", table, kinds)
		}
	}
}

// Down then up is clean, twice over.
func TestRaidFirstDownUp(t *testing.T) {
	url, pool := raidFirstPool(t)
	for range 2 {
		migrateTo(t, url, raidFirstVersion-1)
		migrateTo(t, url, raidFirstVersion)
	}
	if n := tableCount(t, pool, "builds"); n != 0 {
		t.Error("builds is back after down and up")
	}
}
