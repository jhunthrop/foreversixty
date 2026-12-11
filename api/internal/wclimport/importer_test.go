package wclimport

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/reports"
	"github.com/jhunthrop/foreversixty/api/internal/zstdx"
	"github.com/jhunthrop/foreversixty/logs/engine/store"
)

// fakeSource serves the fixture as every report its rankings name.
type fakeSource struct {
	t        *testing.T
	rankings map[string][]string // metric -> report codes on Onyxia's board
	budget   int
	calls    int
}

func (f *fakeSource) spend() error {
	f.calls++
	if f.budget > 0 && f.calls > f.budget {
		return ErrBudget
	}
	return nil
}

func (f *fakeSource) Zones(context.Context) ([]Zone, error) {
	return []Zone{
		{ID: 3001, Encounters: []Encounter{{ID: 251084, Name: "Onyxia"}}},
		{ID: 3000, Encounters: []Encounter{{ID: 10036, Name: "Deadmines"}}},
	}, f.spend()
}

func (f *fakeSource) Rankings(_ context.Context, encounter int64, metric string, page int) (Rankings, error) {
	if encounter != 251084 || page != 1 {
		f.t.Errorf("rankings asked for encounter %d page %d", encounter, page)
	}
	var rows []Ranking
	for _, code := range f.rankings[metric] {
		rows = append(rows, Ranking{ReportID: code, FightID: 3})
	}
	return Rankings{Page: 1, Rankings: rows}, f.spend()
}

func (f *fakeSource) Fights(context.Context, string) (Report, error) {
	rep, _ := fixture(f.t)
	return rep, f.spend()
}

func (f *fakeSource) Events(_ context.Context, _ string, start, end int64) ([]Event, error) {
	if err := f.spend(); err != nil {
		return nil, err
	}
	_, evs := fixture(f.t)
	return evs, nil
}

type fakeStore struct {
	imported map[string]bool
	uploads  []reports.Upload
	finished map[string]string
	created  []reports.Report
}

func (s *fakeStore) ImportedCodes(context.Context, string) (map[string]bool, error) {
	return s.imported, nil
}
func (s *fakeStore) CreateUpload(_ context.Context, u reports.Upload) error {
	s.uploads = append(s.uploads, u)
	return nil
}
func (s *fakeStore) FinishUpload(_ context.Context, id, reportID string) error {
	s.finished[id] = reportID
	return nil
}
func (s *fakeStore) Create(_ context.Context, r reports.Report) (reports.Report, error) {
	s.created = append(s.created, r)
	return r, nil
}

type fakeObjects map[string][]byte

func (o fakeObjects) Put(_ context.Context, key string, body []byte, _ store.PutOptions) error {
	o[key] = body
	return nil
}

func testDeps(t *testing.T, src *fakeSource, st *fakeStore, objs fakeObjects, parsed *[]string) Deps {
	n := 0
	return Deps{
		WCL: src, Store: st, Objects: objs,
		Parse: func(_ context.Context, id string) error { *parsed = append(*parsed, id); return nil },
		NewIDs: func() (string, string) {
			n++
			return fmt.Sprintf("up%d", n), fmt.Sprintf("rep%d", n)
		},
	}
}

func TestRunImportsEachNewReportOnce(t *testing.T) {
	src := &fakeSource{t: t, rankings: map[string][]string{"dps": {"A", "B", "A"}, "hps": {"C", "A"}}}
	st := &fakeStore{imported: map[string]bool{"B": true}, finished: map[string]string{}}
	objs := fakeObjects{}
	var parsed []string
	res, err := Run(context.Background(), testDeps(t, src, st, objs, &parsed), Options{Pages: 1, MaxReports: 10})
	if err != nil {
		t.Fatal(err)
	}
	if res.Found != 3 || res.AlreadyImported != 1 || res.Imported != 2 || res.Failed != 0 {
		t.Fatalf("result = %+v", res)
	}
	if res.Fights["Onyxia's Lair"] != 2 {
		t.Errorf("fights = %v", res.Fights)
	}
	if len(st.created) != 2 || st.created[0].SourceCode != "A" || st.created[1].SourceCode != "C" {
		t.Fatalf("created = %+v", st.created)
	}
	r := st.created[0]
	if r.Source != reports.SourceWCL || r.OwnerID != nil || r.Visibility != reports.Public ||
		r.Status != reports.StatusProcessing || r.UploadID == nil || *r.UploadID != "up1" {
		t.Errorf("report = %+v", r)
	}
	if st.uploads[0].UserID != nil || st.finished["up1"] != "rep1" {
		t.Errorf("upload = %+v, finished %v", st.uploads[0], st.finished)
	}
	if strings.Join(parsed, ",") != "rep1,rep2" {
		t.Errorf("parsed = %v", parsed)
	}
	text, err := zstdx.DecodeAll(objs["uploads/up1/raw.txt.zst"], 1<<26)
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(string(text), logHeader) || !strings.Contains(string(text), `ENCOUNTER_START,1084,"Onyxia",186,40,249`) {
		t.Errorf("stored log starts %q", string(text[:min(len(text), 200)]))
	}
}

// slowSource answers Events after a pause, counting how many are in flight at once.
type slowSource struct {
	mu            sync.Mutex
	inFlight, top int
}

func (s *slowSource) Zones(context.Context) ([]Zone, error) { return nil, nil }
func (s *slowSource) Rankings(context.Context, int64, string, int) (Rankings, error) {
	return Rankings{}, nil
}
func (s *slowSource) Fights(context.Context, string) (Report, error) { return Report{}, nil }
func (s *slowSource) Events(_ context.Context, _ string, start, _ int64) ([]Event, error) {
	s.mu.Lock()
	s.inFlight++
	s.top = max(s.top, s.inFlight)
	s.mu.Unlock()
	time.Sleep(5 * time.Millisecond)
	s.mu.Lock()
	s.inFlight--
	s.mu.Unlock()
	return []Event{{Timestamp: start}}, nil
}

func TestFetchAheadKeepsOrderAndTheWindow(t *testing.T) {
	var pulls []Fight
	for i := range 20 {
		pulls = append(pulls, Fight{ID: int64(i), StartTime: int64(i * 10), EndTime: int64(i*10 + 5)})
	}
	src := &slowSource{}
	out, release := fetchAhead(context.Background(), src, "abc", pulls, 3)
	for i := range pulls {
		got := <-out[i]
		if got.err != nil || len(got.events) != 1 || got.events[0].Timestamp != int64(i*10) {
			t.Fatalf("pull %d = %+v", i, got)
		}
		release()
	}
	if src.top < 2 || src.top > 3 {
		t.Fatalf("%d requests in flight at most, want 2-3", src.top)
	}
}

func TestFetchAheadStopsWhenCancelled(t *testing.T) {
	pulls := make([]Fight, 10)
	ctx, cancel := context.WithCancel(context.Background())
	out, _ := fetchAhead(ctx, &slowSource{}, "abc", pulls, 2)
	cancel() // nothing is released: the dispatcher waits on a slot and sees the cancel
	if got := <-out[9]; !errors.Is(got.err, context.Canceled) {
		t.Fatalf("last pull = %+v, want the cancel", got)
	}
}

func TestRoundRobinReachesEveryBoss(t *testing.T) {
	got := strings.Join(roundRobin([][]string{{"A", "B", "C"}, {"B", "D"}, {}, {"E"}}), ",")
	if got != "A,B,E,D,C" {
		t.Fatalf("order = %s", got)
	}
}

func TestRunStopsAtMaxReports(t *testing.T) {
	src := &fakeSource{t: t, rankings: map[string][]string{"dps": {"A", "B", "C"}}}
	st := &fakeStore{imported: map[string]bool{}, finished: map[string]string{}}
	var parsed []string
	res, err := Run(context.Background(), testDeps(t, src, st, fakeObjects{}, &parsed), Options{Pages: 1, MaxReports: 1})
	if err != nil {
		t.Fatal(err)
	}
	if res.Imported != 1 || len(st.created) != 1 {
		t.Fatalf("result = %+v", res)
	}
}

func TestRunKeepsWhatItImportedWhenTheBudgetRunsOut(t *testing.T) {
	// zones, 2 rankings, then fights + events for A, then fights for B spends the budget.
	src := &fakeSource{t: t, rankings: map[string][]string{"dps": {"A", "B"}}, budget: 6}
	st := &fakeStore{imported: map[string]bool{}, finished: map[string]string{}}
	var parsed []string
	res, err := Run(context.Background(), testDeps(t, src, st, fakeObjects{}, &parsed), Options{Pages: 1, MaxReports: 10})
	if err != nil {
		t.Fatal(err)
	}
	if res.Imported != 1 || res.Failed != 0 {
		t.Fatalf("result = %+v", res)
	}
}

func TestRunCountsAFailedParseAndGoesOn(t *testing.T) {
	src := &fakeSource{t: t, rankings: map[string][]string{"dps": {"A", "B"}}}
	st := &fakeStore{imported: map[string]bool{}, finished: map[string]string{}}
	d := testDeps(t, src, st, fakeObjects{}, new([]string))
	calls := 0
	d.Parse = func(context.Context, string) error {
		calls++
		if calls == 1 {
			return errors.New("engine refused")
		}
		return nil
	}
	res, err := Run(context.Background(), d, Options{Pages: 1, MaxReports: 10})
	if err != nil {
		t.Fatal(err)
	}
	if res.Imported != 1 || res.Failed != 1 {
		t.Fatalf("result = %+v", res)
	}
}
