package wclimport

import (
	"bytes"
	"context"
	"errors"
	"io"
	"log/slog"
	"os"
	"sync"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/db"
	"github.com/jhunthrop/foreversixty/api/internal/parse"
	"github.com/jhunthrop/foreversixty/api/internal/rankings"
	"github.com/jhunthrop/foreversixty/api/internal/reports"
	"github.com/jhunthrop/foreversixty/logs/engine/store"
)

// memObjects is an in-memory R2 the parse can read the stored log back from.
type memObjects struct {
	mu sync.Mutex
	m  map[string][]byte
}

func (o *memObjects) Put(_ context.Context, key string, body []byte, _ store.PutOptions) error {
	o.mu.Lock()
	defer o.mu.Unlock()
	o.m[key] = append([]byte{}, body...)
	return nil
}

func (o *memObjects) Get(_ context.Context, key string) (io.ReadCloser, error) {
	o.mu.Lock()
	defer o.mu.Unlock()
	b, ok := o.m[key]
	if !ok {
		return nil, errors.New("no such object: " + key)
	}
	return io.NopCloser(bytes.NewReader(b)), nil
}

// TestImportParsesIntoRankedFightsUnderTheRealNames runs an import end to end over the test
// database: the fixture report is stored, parsed by parse.Report like an upload, and its
// players are ranked under their own character keys, ready to meet the character a player
// signs up with.
func TestImportParsesIntoRankedFightsUnderTheRealNames(t *testing.T) {
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("TEST_DATABASE_URL not set; start docker-compose.test.yml")
	}
	if err := db.Migrate(url); err != nil {
		t.Fatal(err)
	}
	ctx := context.Background()
	pool, err := db.Connect(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	if _, err := pool.Exec(ctx, `truncate users, reports, fight_metrics, percentile_digests cascade`); err != nil {
		t.Fatal(err)
	}
	if err := db.RequireCurrent(ctx, pool); err != nil {
		t.Fatal(err)
	}
	rs := &reports.Store{Pool: pool}
	objs := &memObjects{m: map[string][]byte{}}
	pd := parse.Deps{
		Reports: rs, Objects: objs, Rank: &rankings.Store{Pool: pool},
		Log: slog.New(slog.NewTextHandler(io.Discard, nil)),
	}
	src := &fakeSource{t: t, rankings: map[string][]string{"dps": {"aBcDeFgH12345678"}}}
	d := Deps{
		WCL: src, Store: rs, Objects: objs, Log: pd.Log,
		Parse: func(ctx context.Context, id string) error { return parse.Report(ctx, pd, id) },
	}
	res, err := Run(ctx, d, Options{Pages: 1, MaxReports: 5})
	if err != nil || res.Imported != 1 {
		t.Fatalf("result = %+v, err %v", res, err)
	}
	rep, err := rs.Get(ctx, res.Reports[0])
	if err != nil {
		t.Fatal(err)
	}
	if rep.Status != reports.StatusComplete || rep.OwnerID != nil || rep.Source != reports.SourceWCL ||
		rep.SourceCode != "aBcDeFgH12345678" || rep.DisplayZone() != "Onyxia's Lair" {
		t.Fatalf("report = %+v", rep)
	}
	if ref := reports.SourceOf(rep.Source, rep.SourceCode); ref == nil || ref.URL != "https://forever.warcraftlogs.com/reports/aBcDeFgH12345678" {
		t.Fatalf("source = %+v", ref)
	}
	fights, err := rs.Fights(ctx, rep.ID)
	if err != nil || len(fights) != 1 || !fights[0].Kill || fights[0].EncounterID != 1084 {
		t.Fatalf("fights = %+v, err %v", fights, err)
	}
	var ranked int
	if err := pool.QueryRow(ctx, `select count(*) from fight_metrics where report_id = $1 and player_key like 'eu/pvp/anon-%'`,
		rep.ID).Scan(&ranked); err != nil {
		t.Fatal(err)
	}
	if ranked < 3 {
		t.Fatalf("%d ranked rows under the players' own keys, want the fixture's players", ranked)
	}
	// A second run finds the report already imported and takes nothing.
	again, err := Run(ctx, d, Options{Pages: 1, MaxReports: 5})
	if err != nil || again.Imported != 0 || again.AlreadyImported != 1 {
		t.Fatalf("second run = %+v, err %v", again, err)
	}
	// The source pair is unique: the same code cannot be imported twice by a racing run.
	if _, err := rs.Create(ctx, reports.Report{ID: "dupe00000001", Visibility: reports.Public,
		Status: reports.StatusProcessing, Source: reports.SourceWCL, SourceCode: "aBcDeFgH12345678"}); err == nil {
		t.Fatal("a second report of the same WCL code was created")
	}
}
