// logs/engine/session/quiet_test.go
package session

import (
	"bytes"
	"os"
	"testing"

	"github.com/jhunthrop/foreversixty/logs/engine/fight"
)

// encounterLog is the Forever fixture cut after the encounter's last line
// (its ENCOUNTER_END and the trailing hits), and the trash that follows.
func encounterLog(t *testing.T) (all []byte, cut int) {
	t.Helper()
	src, err := os.ReadFile("../event/testdata/forever-1.60-encounter.log")
	if err != nil {
		t.Fatal(err)
	}
	i := bytes.Index(src, []byte("Highland Spider"))
	cut = bytes.LastIndexByte(src[:i], '\n') + 1
	return src, cut
}

func feedAll(t *testing.T, s *Session, src []byte, offset int64, into *Result) {
	t.Helper()
	r, err := s.Feed(src, offset)
	if err != nil {
		t.Fatal(err)
	}
	into.Closed = append(into.Closed, r.Closed...)
}

func closeAll(t *testing.T, s *Session, into *Result) {
	t.Helper()
	r, err := s.Close()
	if err != nil {
		t.Fatal(err)
	}
	into.Closed = append(into.Closed, r.Closed...)
}

// A wipe's encounter closes once the stream has been quiet past
// QuietAfterEnd, with no later line needed, and every fight that comes out
// (this one and the ones after it) is byte-identical to the fights a stream
// whose next line arrived on time produces.
func TestAQuietStreamClosesAnEndedEncounterAsTheNextLineWould(t *testing.T) {
	src, cut := encounterLog(t)
	want, _ := feed(t, opts(), src, len(src))

	s := New(opts())
	var got Result
	feedAll(t, s, src[:cut], 0, &got)
	if len(got.Closed) != 0 {
		t.Fatalf("closed %d fights before the quiet period", len(got.Closed))
	}
	if r := s.Quiet(QuietAfterEnd - 1); len(r.Closed) != 0 {
		t.Fatal("closed before the stream was quiet for QuietAfterEnd")
	}
	r := s.Quiet(QuietAfterEnd)
	if len(r.Closed) != 1 || r.Closed[0].Fight.Kind != fight.Encounter {
		t.Fatalf("quiet closed %d fights, want the encounter", len(r.Closed))
	}
	if _, _, open := s.Snapshot(); open {
		t.Error("the encounter is still live after closing")
	}
	if r := s.Quiet(QuietAfterEnd * 10); len(r.Closed) != 0 {
		t.Fatal("the encounter closed twice")
	}
	got.Closed = append(got.Closed, r.Closed...)
	feedAll(t, s, src[cut:], int64(cut), &got)
	closeAll(t, s, &got)

	if g, w := jsonOf(t, got.Closed), jsonOf(t, want.Closed); g != w {
		t.Fatalf("quiet close changed the fights:\n got %s\nwant %s", g, w)
	}
}

// An encounter that has not logged ENCOUNTER_END is a pull in progress,
// however quiet; it is never closed by time.
func TestAQuietStreamLeavesAPullInProgressOpen(t *testing.T) {
	src, _ := encounterLog(t)
	cut := bytes.Index(src, []byte("ENCOUNTER_END"))
	s := New(opts())
	if _, err := s.Feed(src[:cut], 0); err != nil {
		t.Fatal(err)
	}
	if r := s.Quiet(QuietAfterEnd * 100); len(r.Closed) != 0 {
		t.Fatalf("closed %d fights mid-pull", len(r.Closed))
	}
	if _, _, open := s.Snapshot(); !open {
		t.Fatal("the pull in progress was closed")
	}
}

// A companion restarted after ENCOUNTER_END replays the encounter and still
// closes it on a quiet stream; one restarted after the quiet close resumes
// with the next fight's index.
func TestAQuietCloseSurvivesARestart(t *testing.T) {
	src, cut := encounterLog(t)
	want, _ := feed(t, opts(), src, len(src))

	restore := func(s *Session) *Session {
		blob, err := s.State()
		if err != nil {
			t.Fatal(err)
		}
		revived, err := Restore(opts(), blob)
		if err != nil {
			t.Fatal(err)
		}
		replay, err := ReplayOffset(blob)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := revived.Feed(src[replay:cut], replay); err != nil {
			t.Fatal(err)
		}
		return revived
	}

	s := New(opts())
	if _, err := s.Feed(src[:cut], 0); err != nil {
		t.Fatal(err)
	}
	s = restore(s) // restarted while the encounter waits out its trailing window
	var got Result
	got.Closed = append(got.Closed, s.Quiet(QuietAfterEnd).Closed...)
	s = restore(s) // restarted after the quiet close
	feedAll(t, s, src[cut:], int64(cut), &got)
	closeAll(t, s, &got)

	if g, w := jsonOf(t, got.Closed), jsonOf(t, want.Closed); g != w {
		t.Fatalf("restarts around a quiet close changed the fights:\n got %s\nwant %s", g, w)
	}
}
