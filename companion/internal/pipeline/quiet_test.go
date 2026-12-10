package pipeline_test

import (
	"encoding/json"
	"slices"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/companion/internal/fakeapi"
	"github.com/jhunthrop/foreversixty/companion/internal/fixture"
	"github.com/jhunthrop/foreversixty/logs/engine/session"
)

// onlyReport is the one report the fake server holds.
func onlyReport(t *testing.T, r *rig) *fakeapi.Report {
	t.Helper()
	reps := r.srv.Reports()
	if len(reps) != 1 {
		t.Fatalf("the server holds %d reports", len(reps))
	}
	for _, rep := range reps {
		return rep
	}
	return nil
}

func fightIndexes(rep *fakeapi.Report) []int {
	var out []int
	for i := range rep.Fights {
		out = append(out, i)
	}
	slices.Sort(out)
	return out
}

// A wipe is followed by a run back that writes next to nothing, so the line
// that closes the encounter can be minutes away. Once the log has been quiet
// past session.QuietAfterEnd the tick closes the encounter itself and queues
// it, and the fights that follow keep their indexes.
func TestAQuietLogAfterEncounterEndUploadsTheFight(t *testing.T) {
	r := newRig(t, 1<<20)
	r.write(fixture.Header + fixture.Zone + fixture.Encounter(0))
	if err := r.tick(); err != nil {
		t.Fatal(err)
	}
	if got := fightIndexes(onlyReport(t, r)); len(got) != 0 {
		t.Fatalf("fights %v arrived before the log went quiet", got)
	}

	// Quiet, but not yet for long enough: the fight stays open.
	r.clock = r.clock.Add(session.QuietAfterEnd - 3*time.Second)
	if err := r.tick(); err != nil {
		t.Fatal(err)
	}
	if got := fightIndexes(onlyReport(t, r)); len(got) != 0 {
		t.Fatalf("fights %v arrived before the quiet period ran out", got)
	}

	r.clock = r.clock.Add(2 * time.Second)
	if err := r.tick(); err != nil {
		t.Fatal(err)
	}
	if got := fightIndexes(onlyReport(t, r)); !slices.Equal(got, []int{1}) {
		t.Fatalf("fights = %v after the quiet period, want [1]", got)
	}
	if st := r.pipe.Status(); st.Fights != 1 {
		t.Errorf("status fights = %d, want 1", st.Fights)
	}

	// More quiet ticks do not close it again.
	r.clock = r.clock.Add(time.Minute)
	if err := r.tick(); err != nil {
		t.Fatal(err)
	}
	if st := r.pipe.Status(); st.Fights != 1 {
		t.Errorf("status fights = %d after more quiet, want 1", st.Fights)
	}

	r.write(fixture.Heartbeat(0) + fixture.Encounter(1) + fixture.Heartbeat(1))
	if err := r.tick(); err != nil {
		t.Fatal(err)
	}
	r.settle()

	// The same night with the line after the wipe on time.
	ref := newRig(t, 1<<20)
	ref.write(fixture.Header + fixture.Zone + fixture.Encounter(0) + fixture.Heartbeat(0) +
		fixture.Encounter(1) + fixture.Heartbeat(1))
	ref.settle()

	got, want := onlyReport(t, r), onlyReport(t, ref)
	if g, w := fightIndexes(got), fightIndexes(want); !slices.Equal(g, w) || len(w) != 2 {
		t.Fatalf("fights = %v, want %v", g, w)
	}
	for i, w := range want.Fights {
		g := got.Fights[i]
		if string(g.Summary) != string(w.Summary) {
			t.Errorf("fight %d summary differs:\n got %s\nwant %s", i, g.Summary, w.Summary)
		}
		gr, _ := json.Marshal(g.RawRange)
		wr, _ := json.Marshal(w.RawRange)
		if string(gr) != string(wr) {
			t.Errorf("fight %d raw range = %s, want %s", i, gr, wr)
		}
	}
}

// A pull that goes quiet before ENCOUNTER_END is still a pull.
func TestAQuietPullInProgressIsNotUploaded(t *testing.T) {
	r := newRig(t, 1<<20)
	enc := fixture.Encounter(0)
	r.write(fixture.Header + fixture.Zone + enc[:len(enc)-len(lastLine(enc))])
	if err := r.tick(); err != nil {
		t.Fatal(err)
	}
	r.clock = r.clock.Add(10 * session.QuietAfterEnd)
	if err := r.tick(); err != nil {
		t.Fatal(err)
	}
	if got := fightIndexes(onlyReport(t, r)); len(got) != 0 {
		t.Fatalf("fights %v were uploaded mid-pull", got)
	}
}

// lastLine is the final newline-terminated line of s.
func lastLine(s string) string {
	i := len(s) - 1
	for i > 0 && s[i-1] != '\n' {
		i--
	}
	return s[i:]
}
