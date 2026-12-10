// logs/engine/fight/ending_test.go
package fight

import (
	"encoding/json"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
)

func encounterAt(sec float64, kind event.Kind) event.Event {
	return event.Event{Time: at(sec), Kind: kind, Line: int64(sec * 10), Offset: int64(sec * 100),
		Encounter: &event.Encounter{ID: 3344, Name: "Ancient of Decay"}}
}

func fightJSON(t *testing.T, f *Fight) string {
	t.Helper()
	b, err := json.Marshal(f)
	if err != nil {
		t.Fatal(err)
	}
	return string(b)
}

// After a wipe the raid runs back and the log goes quiet, so the event past
// the trailing window that would close the encounter may be minutes away.
// CloseEnding closes it at once, and the fight is the one that event would
// have closed: same index, same end, same last line and offset.
func TestCloseEndingClosesAnEndedEncounterAsTheNextEventWould(t *testing.T) {
	evs := []event.Event{encounterAt(1, event.EncounterStart), playerHit(2),
		encounterAt(40, event.EncounterEnd), playerHit(40.5)}
	next, after := playerHit(60), playerHit(62)

	byEvent := NewSegmenter(Options{Trailing: 2 * time.Second})
	run(byEvent, evs)
	want := byEvent.Feed(next).Closed

	quiet := NewSegmenter(Options{Trailing: 2 * time.Second})
	run(quiet, evs)
	if !quiet.Ending() {
		t.Fatal("an encounter past ENCOUNTER_END must report that it is ending")
	}
	got := quiet.CloseEnding(next.Line, next.Offset)
	if want == nil || got == nil {
		t.Fatalf("closed by event = %v, closed quietly = %v", want, got)
	}
	if g, w := fightJSON(t, got), fightJSON(t, want); g != w {
		t.Errorf("closed quietly = %s\nclosed by event = %s", g, w)
	}
	if quiet.Ending() || quiet.Open() != nil {
		t.Error("the segmenter still holds the encounter after closing it")
	}
	if again := quiet.CloseEnding(next.Line, next.Offset); again != nil {
		t.Errorf("a second close returned %+v, want nil", *again)
	}

	// The line that would have closed it opens the next fight, with the
	// index it would have had.
	step := quiet.Feed(next)
	if step.Closed != nil || !step.Opened || step.Fight.Kind != Trash {
		t.Fatalf("the next line = %+v, want it to open trash and close nothing", step)
	}
	byEvent.Feed(after)
	quiet.Feed(after)
	a, b := byEvent.Flush(), quiet.Flush()
	if a == nil || b == nil {
		t.Fatalf("next fight by event = %v, quietly = %v", a, b)
	}
	if g, w := fightJSON(t, b), fightJSON(t, a); g != w || a.Index != 2 {
		t.Errorf("next fight quietly = %s\nby event = %s", g, w)
	}
}

// A pull in progress can go quiet for seconds; only an encounter that has
// logged ENCOUNTER_END, never one still running and never trash, is closed.
func TestCloseEndingLeavesEverythingButAnEndedEncounterOpen(t *testing.T) {
	for _, tc := range []struct {
		name string
		evs  []event.Event
	}{
		{"an encounter still running", []event.Event{encounterAt(1, event.EncounterStart), playerHit(2)}},
		{"trash", []event.Event{playerHit(1), playerHit(5)}},
		{"nothing open", nil},
	} {
		t.Run(tc.name, func(t *testing.T) {
			s := NewSegmenter(Options{Trailing: 2 * time.Second, MinTrash: 0})
			run(s, tc.evs)
			if s.Ending() {
				t.Error("Ending = true")
			}
			if f := s.CloseEnding(1000, 100000); f != nil {
				t.Errorf("closed %+v", *f)
			}
		})
	}
}

// The ending survives a restart: a restored segmenter closes it the same way.
func TestCloseEndingAfterRestore(t *testing.T) {
	s := NewSegmenter(Options{Trailing: 2 * time.Second})
	run(s, []event.Event{encounterAt(1, event.EncounterStart), playerHit(2), encounterAt(40, event.EncounterEnd)})
	revived := RestoreSegmenter(Options{Trailing: 2 * time.Second}, s.State())
	if !revived.Ending() {
		t.Fatal("the ending was lost across restore")
	}
	f := revived.CloseEnding(401, 4001)
	if f == nil || f.Kind != Encounter || f.Index != 1 || !f.End.Equal(at(40)) || f.EndOffset != 4001 {
		t.Fatalf("closed = %+v", f)
	}
}
