package parse

import (
	"context"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/reports"
)

func mustGet(t *testing.T, d Deps, reportID string) reports.Report {
	t.Helper()
	rep, err := d.Reports.Get(context.Background(), reportID)
	if err != nil {
		t.Fatal(err)
	}
	return rep
}

// tamperedReport parses the fixture, then does what the tamper path does: flags the
// report and withdraws its rows. It returns the fight indexes the parse ranked.
func tamperedReport(t *testing.T) (Deps, string, *fakeRanker, []int) {
	t.Helper()
	d, reportID, _, rank := fixtureUpload(t, false)
	ctx := context.Background()
	if err := Report(ctx, d, reportID); err != nil {
		t.Fatal(err)
	}
	var ranked []int
	for _, f := range rank.written {
		ranked = append(ranked, f.FightIndex)
	}
	if len(ranked) == 0 {
		t.Fatal("the fixture ranked no fight")
	}
	if err := d.tampered(ctx, mustGet(t, d, reportID), ranked[0], "test"); err != nil {
		t.Fatal(err)
	}
	rank.written = nil
	return d, reportID, rank, ranked
}

func TestRerankDryRunWritesNothing(t *testing.T) {
	d, reportID, rank, ranked := tamperedReport(t)
	res, err := Rerank(context.Background(), d, reportID, false)
	if err != nil {
		t.Fatal(err)
	}
	if res.Fights != len(ranked) || res.Rows == 0 || res.Flag != FlagTampered {
		t.Fatalf("dry run saw %+v, want %d fights from a tampered report", res, len(ranked))
	}
	if len(rank.written) != 0 {
		t.Fatalf("a dry run wrote %d fights", len(rank.written))
	}
	if rep := mustGet(t, d, reportID); rep.Flagged == nil || *rep.Flagged != FlagTampered {
		t.Fatalf("a dry run touched the flag: %v", rep.Flagged)
	}
}

func TestRerankRestoresAWronglyTamperedReport(t *testing.T) {
	d, reportID, rank, ranked := tamperedReport(t)
	if _, err := Rerank(context.Background(), d, reportID, true); err != nil {
		t.Fatal(err)
	}
	if len(rank.written) != len(ranked) {
		t.Fatalf("reranked %d fights, the parse ranked %d", len(rank.written), len(ranked))
	}
	for i, f := range rank.written {
		if f.FightIndex != ranked[i] || len(f.Rows) == 0 {
			t.Errorf("fight %d: index %d with %d rows, want %d with rows", i, f.FightIndex, len(f.Rows), ranked[i])
		}
		if !f.Folded {
			t.Errorf("fight %d was written unfolded: its kills would land in the digests twice", f.FightIndex)
		}
	}
	if rep := mustGet(t, d, reportID); rep.Flagged != nil {
		t.Fatalf("flag still %q after an applied rerank", *rep.Flagged)
	}
}

func TestRerankRefusesAReportFlaggedForAnythingElse(t *testing.T) {
	d, reportID, _, rank := fixtureUpload(t, false)
	ctx := context.Background()
	if err := Report(ctx, d, reportID); err != nil {
		t.Fatal(err)
	}
	if err := d.Reports.Flag(ctx, reportID, "metrics_mismatch"); err != nil {
		t.Fatal(err)
	}
	rank.written = nil
	if _, err := Rerank(ctx, d, reportID, true); err == nil {
		t.Fatal("reranked a metrics_mismatch report")
	}
	if len(rank.written) != 0 {
		t.Fatalf("a refused rerank wrote %d fights", len(rank.written))
	}
}
