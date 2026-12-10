package parse

import (
	"bytes"
	"context"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/engine"
	"github.com/jhunthrop/foreversixty/api/internal/reports"
)

// unendedFixture is the fixture log cut just before its ENCOUNTER_END line: a pull the
// raw stream holds the start of and not the end.
func unendedFixture(t *testing.T) []byte {
	t.Helper()
	raw := engine.FixtureLog()
	end := bytes.Index(raw, []byte("ENCOUNTER_END"))
	if end < 0 {
		t.Fatal("the fixture log has no ENCOUNTER_END")
	}
	return raw[:bytes.LastIndexByte(raw[:end], '\n')+1]
}

// A live report's raw chunks stop where the companion had uploaded to, often mid-pull.
// Report intw7rravd2v was backfilled while Gloomlurker pull 19 was running: the stream
// ended 177 s in, the backfill closed the pull there and wrote it, and the 4,365 lines of
// the rest of the pull belonged to no fight. A pull the live stream has not ended is the
// companion's to send, not the backfill's to cut short.
func TestBackfillHoldsAPullTheLiveStreamHasNotEnded(t *testing.T) {
	raw := unendedFixture(t)
	d, reportID, _, _ := seedRawReport(t, raw, len(raw)/2, reports.StatusLive)
	res, err := Backfill(context.Background(), d, reportID, BackfillOptions{Apply: true})
	if err != nil {
		t.Fatal(err)
	}
	if res.Fights != 0 || res.Held != 1 {
		t.Fatalf("result = %+v, want the open pull held and nothing written", res)
	}
	if fights, err := d.Reports.Fights(context.Background(), reportID); err != nil || len(fights) != 0 {
		t.Fatalf("fights = %+v (%v), want none", fights, err)
	}
}

// A complete report's stream is the whole log, so a pull it never ended (a disconnect) is
// written as the log left it.
func TestBackfillWritesAnUnendedPullOfACompleteLog(t *testing.T) {
	raw := unendedFixture(t)
	d, reportID, _, _ := seedRawReport(t, raw, len(raw)/2, reports.StatusComplete)
	res, err := Backfill(context.Background(), d, reportID, BackfillOptions{Apply: true})
	if err != nil {
		t.Fatal(err)
	}
	if res.Fights != 1 || res.Held != 0 {
		t.Fatalf("result = %+v, want the pull written", res)
	}
}

// An older companion can store a fight a millisecond off the engine's start (report
// intw7rravd2v fights 34 and 53: .828 against .829, .222 against .223), and the exact match
// left both unrefreshed. StartTolerance lets the operator accept a named fight whose start is
// that close; one further off is still mismatched.
func TestBackfillRefreshAcceptsAStartWithinTheTolerance(t *testing.T) {
	d, reportID, _, _ := seedLiveReport(t, len(engine.FixtureLog())/2)
	ctx := context.Background()
	if _, err := Backfill(ctx, d, reportID, BackfillOptions{Apply: true}); err != nil {
		t.Fatal(err)
	}
	pool := d.Reports.Pool
	if _, err := pool.Exec(ctx, `update fights set duration_ms = 1, start_ms = start_ms - 1 where report_id = $1`, reportID); err != nil {
		t.Fatal(err)
	}
	res, err := Backfill(ctx, d, reportID, BackfillOptions{Refresh: []int{1}})
	if err != nil || res.Refreshed != 0 || len(res.Mismatched) != 1 {
		t.Fatalf("result = %+v, %v; with no tolerance a start 1 ms off is a mismatch", res, err)
	}
	res, err = Backfill(ctx, d, reportID, BackfillOptions{Apply: true, Refresh: []int{1}, StartTolerance: 5 * time.Millisecond})
	if err != nil {
		t.Fatal(err)
	}
	fights, err := d.Reports.Fights(ctx, reportID)
	if err != nil {
		t.Fatal(err)
	}
	if res.Refreshed != 1 || len(res.Shifted) != 1 || fights[0].DurationMS == 1 {
		t.Fatalf("result = %+v, fights = %+v; want fight 1 rewritten and listed as shifted", res, fights)
	}
	if _, err := pool.Exec(ctx, `update fights set duration_ms = 1, start_ms = start_ms + 5000 where report_id = $1`, reportID); err != nil {
		t.Fatal(err)
	}
	res, err = Backfill(ctx, d, reportID, BackfillOptions{Apply: true, Refresh: []int{1}, StartTolerance: 5 * time.Millisecond})
	if err != nil || res.Refreshed != 0 || len(res.Mismatched) != 1 {
		t.Fatalf("result = %+v, %v; a fight 5 s off is another fight", res, err)
	}
}

// Refresh re-derives named fights of a report that already holds them: the repair for a
// fight a backfill cut short. It rewrites only a fight whose start the stored one shares,
// so a fight numbered differently by an older companion is never overwritten by another.
func TestBackfillRefreshRewritesOnlyTheNamedFightsThatStillMatch(t *testing.T) {
	d, reportID, _, _ := seedLiveReport(t, len(engine.FixtureLog())/2)
	ctx := context.Background()
	if _, err := Backfill(ctx, d, reportID, BackfillOptions{Apply: true}); err != nil {
		t.Fatal(err)
	}
	pool := d.Reports.Pool
	if _, err := pool.Exec(ctx, `update fights set duration_ms = 1 where report_id = $1`, reportID); err != nil {
		t.Fatal(err)
	}
	res, err := Backfill(ctx, d, reportID, BackfillOptions{Apply: true, Refresh: []int{1}})
	if err != nil {
		t.Fatal(err)
	}
	fights, err := d.Reports.Fights(ctx, reportID)
	if err != nil {
		t.Fatal(err)
	}
	if res.Refreshed != 1 || len(fights) != 1 || fights[0].DurationMS == 1 {
		t.Fatalf("result = %+v, fights = %+v; want fight 1 rewritten", res, fights)
	}

	if _, err := pool.Exec(ctx, `update fights set duration_ms = 1, start_ms = start_ms + 5000 where report_id = $1`, reportID); err != nil {
		t.Fatal(err)
	}
	res, err = Backfill(ctx, d, reportID, BackfillOptions{Apply: true, Refresh: []int{1}})
	if err != nil {
		t.Fatal(err)
	}
	if fights, _ = d.Reports.Fights(ctx, reportID); res.Refreshed != 0 || len(res.Mismatched) != 1 || fights[0].DurationMS != 1 {
		t.Fatalf("result = %+v, fights = %+v; a fight that starts elsewhere must be left alone", res, fights)
	}
}
