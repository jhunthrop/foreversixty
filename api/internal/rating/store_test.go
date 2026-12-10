// api/internal/rating/store_test.go
package rating

import (
	"context"
	"encoding/json"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/reports"
	"github.com/jhunthrop/foreversixty/logs/engine/summary"
)

// A fight the server writes again is rated again from the new summary: the role a newer
// engine reads (Protection is always a tank) replaces the one the first summary carried.
func TestRateAndRollUpRewritesAFightsRatingsFromTheNewSummary(t *testing.T) {
	pool := testPool(t)
	store := &Store{Pool: pool}
	ctx := context.Background()
	first := fightFixture("store-test-rerate", true,
		summary.RosterRow{GUID: "g1", Name: "Barion", Class: "Paladin", Spec: "Protection", Role: "dps"})
	t.Cleanup(func() { pool.Exec(ctx, `delete from rating_scores where report_id = $1`, first.ReportID) })
	if err := store.RateFight(ctx, first); err != nil {
		t.Fatal(err)
	}
	again := first
	again.Summary.Roster = []summary.RosterRow{{GUID: "g1", Name: "Barion", Class: "Paladin", Spec: "Protection", Role: "tank"}}
	if err := store.RateAndRollUp(ctx, reports.RatedFight(again)); err != nil {
		t.Fatal(err)
	}
	rows, ok, err := store.ReadFightRatings(ctx, first.ReportID, first.FightIndex)
	if err != nil || !ok || len(rows) != 1 || rows[0].Role != "tank" {
		t.Fatalf("rows = %+v (%v, %v), want the one player rated as a tank", rows, ok, err)
	}
}

func fightFixture(reportID string, kill bool, players ...summary.RosterRow) RatedFight {
	return RatedFight{
		ReportID: reportID, FightIndex: 1, Region: "us", Ruleset: "normal",
		FoughtAt: time.Date(2026, 12, 9, 1, 0, 0, 0, time.UTC), EncounterID: 667,
		Summary: summary.Summary{
			EncounterID: 667, Difficulty: 3, DurationMS: 180000, Kill: kill,
			Roster: players,
		},
	}
}

func TestRateFightWritesOneRowPerRosterPlayer(t *testing.T) {
	pool := testPool(t)
	store := &Store{Pool: pool}
	ctx := context.Background()
	f := fightFixture("store-test-1", true,
		summary.RosterRow{GUID: "g1", Name: "Simfury", Class: "Warrior", Spec: "Fury", Role: "dps"},
		summary.RosterRow{GUID: "g2", Name: "Healface", Class: "Priest", Spec: "Holy", Role: "healer"},
	)
	if err := store.RateFight(ctx, f); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { pool.Exec(ctx, `delete from rating_scores where report_id = $1`, f.ReportID) })

	var n int
	if err := pool.QueryRow(ctx, `select count(*) from rating_scores where report_id = $1`, f.ReportID).Scan(&n); err != nil {
		t.Fatal(err)
	}
	if n != 2 {
		t.Fatalf("wrote %d rows, want 2", n)
	}
	var key string
	if err := pool.QueryRow(ctx, `select player_key from rating_scores where report_id = $1 and player_name = 'Simfury'`, f.ReportID).Scan(&key); err != nil {
		t.Fatal(err)
	}
	if key != "us/normal/simfury" {
		t.Errorf("player_key = %q, want us/normal/simfury", key)
	}
}

func TestRateFightIsIdempotentAndDoesNotDoubleFoldDigests(t *testing.T) {
	pool := testPool(t)
	store := &Store{Pool: pool}
	ctx := context.Background()
	f := fightFixture("store-test-idempotent", true,
		summary.RosterRow{GUID: "g1", Name: "Repeatme", Class: "Warrior", Spec: "Fury", Role: "dps"},
	)
	t.Cleanup(func() {
		pool.Exec(ctx, `delete from rating_scores where report_id = $1`, f.ReportID)
	})
	if err := store.RateFight(ctx, f); err != nil {
		t.Fatal(err)
	}
	var nAfterFirst int64
	pool.QueryRow(ctx,
		`select n from rating_percentile_digests where encounter_id = 667 and difficulty = 3
		 and spec = 'warrior-fury' and role = 'dps' and component = 'output'`).Scan(&nAfterFirst)

	if err := store.RateFight(ctx, f); err != nil { // a re-ingest of the same fight
		t.Fatal(err)
	}
	var rowCount int
	pool.QueryRow(ctx, `select count(*) from rating_scores where report_id = $1`, f.ReportID).Scan(&rowCount)
	if rowCount != 1 {
		t.Fatalf("rewriting the same fight produced %d rows, want exactly 1 (upsert, not a duplicate)", rowCount)
	}
	var nAfterSecond int64
	pool.QueryRow(ctx,
		`select n from rating_percentile_digests where encounter_id = 667 and difficulty = 3
		 and spec = 'warrior-fury' and role = 'dps' and component = 'output'`).Scan(&nAfterSecond)
	if nAfterSecond != nAfterFirst {
		t.Errorf("digest n grew from %d to %d on a rewrite - the same value was folded twice", nAfterFirst, nAfterSecond)
	}
}

func TestRateFightStoresSixComponentsPerPlayer(t *testing.T) {
	pool := testPool(t)
	store := &Store{Pool: pool}
	ctx := context.Background()
	f := fightFixture("store-test-components", true,
		summary.RosterRow{GUID: "g1", Name: "Sixparts", Class: "Mage", Spec: "Frost", Role: "dps"},
	)
	t.Cleanup(func() { pool.Exec(ctx, `delete from rating_scores where report_id = $1`, f.ReportID) })
	if err := store.RateFight(ctx, f); err != nil {
		t.Fatal(err)
	}
	var raw json.RawMessage
	if err := pool.QueryRow(ctx, `select components from rating_scores where report_id = $1`, f.ReportID).Scan(&raw); err != nil {
		t.Fatal(err)
	}
	var dtos []componentDTO
	if err := json.Unmarshal(raw, &dtos); err != nil {
		t.Fatal(err)
	}
	if len(dtos) != 6 {
		t.Fatalf("stored %d components, want 6", len(dtos))
	}
}

func TestReadFightRatingsReturnsTheStoredRows(t *testing.T) {
	pool := testPool(t)
	store := &Store{Pool: pool}
	ctx := context.Background()
	f := fightFixture("store-read-1", true,
		summary.RosterRow{GUID: "g1", Name: "Readme", Class: "Rogue", Spec: "Combat", Role: "dps"},
	)
	t.Cleanup(func() { pool.Exec(ctx, `delete from rating_scores where report_id = $1`, f.ReportID) })
	if err := store.RateFight(ctx, f); err != nil {
		t.Fatal(err)
	}
	rows, ok, err := store.ReadFightRatings(ctx, f.ReportID, f.FightIndex)
	if err != nil {
		t.Fatal(err)
	}
	if !ok || len(rows) != 1 {
		t.Fatalf("ok=%v rows=%d, want ok=true rows=1", ok, len(rows))
	}
	if rows[0].PlayerName != "Readme" {
		t.Errorf("player_name = %q", rows[0].PlayerName)
	}
	// This fixture (no ExecutionScore, rogue-combat has no curated owned utility, and a
	// throwaway test database folds no percentile digests) genuinely clears spec §1.5's
	// coverage ruling: Output, Utility and Mechanics all end up excluded, leaving Survival,
	// Preparation and Activity -- 30 of the dps role's 100 weight points. Round-tripping
	// through the real coverage/insufficient/insufficient_reason columns, not just the
	// engine's own in-memory Card, is what this test is for.
	if !rows[0].Insufficient {
		t.Fatalf("Insufficient = false, want true (coverage=%v)", rows[0].Coverage)
	}
	if rows[0].Coverage <= 0 || rows[0].Coverage >= 0.5 {
		t.Errorf("Coverage = %v, want a value in (0, 0.5)", rows[0].Coverage)
	}
	if rows[0].InsufficientReason == "" {
		t.Error("InsufficientReason must be stored and read back non-empty")
	}
	if rows[0].Overall != 0 || rows[0].OverallUncapped != 0 {
		t.Errorf("an insufficient row's overall columns must read back zero: overall=%v uncapped=%v",
			rows[0].Overall, rows[0].OverallUncapped)
	}
}

func TestReadFightRatingsMissingFightReportsNotFound(t *testing.T) {
	pool := testPool(t)
	store := &Store{Pool: pool}
	_, ok, err := store.ReadFightRatings(context.Background(), "no-such-report", 1)
	if err != nil {
		t.Fatal(err)
	}
	if ok {
		t.Error("a fight with no rows must report ok = false, not an empty success")
	}
}

func TestReadCharacterRatingExcludesAnonymizedPlayers(t *testing.T) {
	pool := testPool(t)
	store := &Store{Pool: pool}
	ctx := context.Background()
	if _, err := pool.Exec(ctx,
		`insert into users (email, anonymize) values ('rating-anon-test@example.com', true) on conflict (email) do update set anonymize = true`); err != nil {
		t.Fatal(err)
	}
	var uid int64
	pool.QueryRow(ctx, `select id from users where email = 'rating-anon-test@example.com'`).Scan(&uid)
	if _, err := pool.Exec(ctx,
		`insert into characters (key, region, ruleset, name, user_id) values ('us/normal/anonme', 'us', 'normal', 'Anonme', $1)
		 on conflict (key) do update set user_id = $1`, uid); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		pool.Exec(ctx, `delete from characters where key = 'us/normal/anonme'`)
		pool.Exec(ctx, `delete from users where email = 'rating-anon-test@example.com'`)
	})
	anon, err := store.anonymized(ctx, "us/normal/anonme")
	if err != nil {
		t.Fatal(err)
	}
	if !anon {
		t.Error("expected the player to read as anonymized")
	}
}
