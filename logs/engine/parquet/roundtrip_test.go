package parquet

import (
	"os"
	"reflect"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
	"github.com/jhunthrop/foreversixty/logs/engine/layout"
	"github.com/jhunthrop/foreversixty/logs/engine/lexer"
)

// roundTripFixtures is every decoder fixture with the layout it is written
// in, so the round trip covers every event shape the engine knows.
var roundTripFixtures = []struct {
	path   string
	layout func() layout.Layout
}{
	{"../event/testdata/v16.log", layout.RetailV16},
	{"../event/testdata/v16-levelling.log", layout.RetailV16},
	{"../event/testdata/v22.log", layout.RetailV22},
	{"../event/testdata/v22-shapes.log", layout.RetailV22},
	{"../event/testdata/forever-1.60.log", layout.RetailV22},
	{"../event/testdata/forever-1.60-encounter.log", layout.RetailV22},
}

func decodeFixture(t *testing.T, path string, l layout.Layout) []event.Event {
	t.Helper()
	text, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	d := event.NewDecoder(l, time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC))
	var out []event.Event
	lx := lexer.New()
	emit := func(ln lexer.Line) error {
		out = append(out, d.Decode(ln))
		return nil
	}
	if err := lx.Feed(text, 0, emit); err != nil {
		t.Fatal(err)
	}
	if err := lx.Flush(emit); err != nil {
		t.Fatal(err)
	}
	return out
}

// TestEveryFixtureEventSurvivesTheRoundTrip is the tamper sample's premise:
// an event written to Parquet and read back must project onto the very row
// it was written as. WORLD_MARKER_* and the other kinds declared after
// Durability once read back as "unknown", which flagged an honest report
// (intw7rravd2v) as tampered.
func TestEveryFixtureEventSurvivesTheRoundTrip(t *testing.T) {
	for _, fx := range roundTripFixtures {
		evs := decodeFixture(t, fx.path, fx.layout())
		b, err := Marshal(evs)
		if err != nil {
			t.Fatal(err)
		}
		back, err := Unmarshal(b)
		if err != nil {
			t.Fatal(err)
		}
		if len(back) != len(evs) {
			t.Fatalf("%s: %d events written, %d read", fx.path, len(evs), len(back))
		}
		// Write sorts by time, so rows are matched by their line number,
		// which is unique within one fixture.
		wrote := make(map[int64]Row, len(evs))
		for _, e := range evs {
			wrote[e.Line] = RowOf(e)
		}
		for _, e := range back {
			got := RowOf(e)
			if want := wrote[got.Line]; !reflect.DeepEqual(want, got) {
				t.Errorf("%s line %d %s: read back kind %q, wrote %q (rows %+v vs %+v)",
					fx.path, got.Line, got.Event, got.Kind, want.Kind, got, want)
			}
		}
	}
}
