package parse

import (
	"strings"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/engine"
	"github.com/jhunthrop/foreversixty/logs/engine/event"
	logparquet "github.com/jhunthrop/foreversixty/logs/engine/parquet"
)

var markerAt = time.Date(2026, 12, 8, 21, 0, 0, 0, time.UTC)

// worldMarkers is the pair of events report intw7rravd2v fight 51 was
// flagged over, as the decoder builds them.
func worldMarkers() []event.Event {
	return []event.Event{
		{Time: markerAt, Line: 10, Name: "WORLD_MARKER_PLACED", Kind: event.WorldMarker,
			Zone: &event.Zone{ID: 572}, Amount: event.OptInt{V: 0, OK: true},
			Critical: event.OptBool{V: true, OK: true}},
		{Time: markerAt.Add(time.Second), Line: 11, Name: "WORLD_MARKER_REMOVED", Kind: event.WorldMarker,
			Amount: event.OptInt{V: 0, OK: true}, Critical: event.OptBool{V: false, OK: true}},
	}
}

// storedCopy puts events through the same Parquet write and read the
// ingest and storedEvents use.
func storedCopy(t *testing.T, evs []event.Event) []event.Event {
	t.Helper()
	b, err := logparquet.Marshal(evs)
	if err != nil {
		t.Fatal(err)
	}
	back, err := logparquet.Unmarshal(b)
	if err != nil {
		t.Fatal(err)
	}
	return back
}

func TestWorldMarkersMatchAfterTheParquetRoundTrip(t *testing.T) {
	evs := worldMarkers()
	if why, note := sameEvents(storedCopy(t, evs), evs, nil); why != "" || note != "" {
		t.Fatalf("an honest world marker compared unequal: why=%q note=%q", why, note)
	}
}

func TestAMismatchNamesTheColumnAndBothValues(t *testing.T) {
	stored, reparsed := worldMarkers(), worldMarkers()
	stored[1].Amount = event.OptInt{V: 3, OK: true}
	stored[1].Critical = event.OptBool{}
	why, _ := sameEvents(stored, reparsed, nil)
	for _, want := range []string{
		"event 1 (WORLD_MARKER_REMOVED)",
		`amount stored "3", the raw bytes give "0"`,
		`critical stored "null", the raw bytes give "false"`,
	} {
		if !strings.Contains(why, want) {
			t.Errorf("message %q lacks %q", why, want)
		}
	}
}

func TestTheEngineVersionTableEndsAtTheServersEngine(t *testing.T) {
	if last := engineChanges[len(engineChanges)-1].version; last != engine.Version {
		t.Fatalf("engineChanges ends at %s, the engine is %s: add the new version (and any column it changed)",
			last, engine.Version)
	}
}

func TestAnEngineChangeExcusesOnlyItsOwnColumns(t *testing.T) {
	saved := engineChanges
	t.Cleanup(func() { engineChanges = saved })
	engineChanges = []engineChange{{version: "1.0.0"}, {version: "1.1.0", columns: []string{"amount"}}, {version: "1.2.0"}}

	stored, reparsed := worldMarkers(), worldMarkers()
	stored[1].Amount = event.OptInt{V: 3, OK: true}

	cases := []struct {
		name, from, to string
		flagged        bool
	}{
		{"an older companion, a column its upgrade changed", "1.0.0", "1.2.0", false},
		{"the same version is exact", "1.2.0", "1.2.0", true},
		{"a version after the change excuses nothing", "1.1.0", "1.2.0", true},
		{"an unknown version excuses nothing", "9.9.9", "1.2.0", true},
		{"a newer companion than the server excuses nothing", "1.2.0", "1.0.0", true},
	}
	for _, c := range cases {
		why, note := sameEvents(stored, reparsed, excusedColumns(c.from, c.to))
		if (why != "") != c.flagged {
			t.Errorf("%s: why=%q, flagged want %v", c.name, why, c.flagged)
		}
		if !c.flagged && !strings.Contains(note, "amount") {
			t.Errorf("%s: an excused difference must still be logged, note=%q", c.name, note)
		}
	}

	// An excused column never covers a column it does not list, nor a
	// different event count.
	stored[1].Critical = event.OptBool{}
	if why, _ := sameEvents(stored, reparsed, excusedColumns("1.0.0", "1.2.0")); why == "" {
		t.Error("a difference outside the changed columns was excused")
	}
	if why, _ := sameEvents(stored[:1], reparsed, excusedColumns("1.0.0", "1.2.0")); why == "" {
		t.Error("a different event count was excused")
	}
}
