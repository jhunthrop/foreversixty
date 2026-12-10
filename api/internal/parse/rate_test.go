package parse

import (
	"context"
	"errors"
	"sync"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/reports"
)

// fakeRater records the fights the job rated.
type fakeRater struct {
	mu    sync.Mutex
	rated []reports.RatedFight
	fail  error
}

func (f *fakeRater) RateAndRollUp(_ context.Context, rf reports.RatedFight) error {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.rated = append(f.rated, rf)
	return f.fail
}

func (f *fakeRater) indexes() []int {
	f.mu.Lock()
	defer f.mu.Unlock()
	out := make([]int, 0, len(f.rated))
	for _, rf := range f.rated {
		out = append(out, rf.FightIndex)
	}
	return out
}

func sameInts(a, b []int) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

// A fight the server writes (a whole-file parse, a backfill, a refresh) is rated from the
// summary it just wrote, so a rating never keeps a role or spec an older summary had.
func TestAWrittenFightIsRatedFromItsNewSummary(t *testing.T) {
	d, reportID, _, rank := fixtureUpload(t, false)
	rate := &fakeRater{}
	d.Rate = rate
	if err := Report(context.Background(), d, reportID); err != nil {
		t.Fatal(err)
	}
	var ranked []int
	for _, f := range rank.written {
		ranked = append(ranked, f.FightIndex)
	}
	if len(ranked) == 0 || !sameInts(rate.indexes(), ranked) {
		t.Fatalf("rated fights %v, ranked %v: every written boss fight is rated", rate.indexes(), ranked)
	}
	for _, rf := range rate.rated {
		if rf.ReportID != reportID || rf.EncounterID == 0 || len(rf.Summary.Roster) == 0 || rf.FoughtAt.IsZero() {
			t.Errorf("rated %+v, want the report's fight with its summary", rf.FightIndex)
		}
	}
}

// A rating that fails is logged; the fight and its ranking stay written.
func TestAFailedRatingDoesNotFailTheParse(t *testing.T) {
	d, reportID, _, _ := fixtureUpload(t, false)
	d.Rate = &fakeRater{fail: errors.New("rating store down")}
	if err := Report(context.Background(), d, reportID); err != nil {
		t.Fatalf("a failed rating failed the parse: %v", err)
	}
}

// The operator's repair re-rates every boss fight from the summary the deployed engine builds.
func TestRerankRatesEveryFightAgain(t *testing.T) {
	d, reportID, _, ranked := tamperedReport(t)
	rate := &fakeRater{}
	d.Rate = rate
	if _, err := Rerank(context.Background(), d, reportID, false); err != nil {
		t.Fatal(err)
	}
	if len(rate.rated) != 0 {
		t.Fatalf("a dry run rated %d fights", len(rate.rated))
	}
	if _, err := Rerank(context.Background(), d, reportID, true); err != nil {
		t.Fatal(err)
	}
	if !sameInts(rate.indexes(), ranked) {
		t.Fatalf("re-rated %v, want %v", rate.indexes(), ranked)
	}
}
