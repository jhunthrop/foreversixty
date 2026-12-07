package guilds

import (
	"testing"
)

// Maybe is a fifth answer: stored, counted on its own, outside every confirmed total and the comp.
func TestMaybeIsAnAnswerOutsideTheConfirmedTotals(t *testing.T) {
	w := newRaidWorld(t, true)
	raid := w.createRaid(t)
	w.as(w.member)
	v := w.signup(t, raid.ID, memberKeyA, `{"state":"maybe","role":"tank"}`).Raid
	if v.Counts.Maybe != 1 || v.Counts.In != 0 || v.Counts.Late != 0 || v.Counts.Bench != 0 || v.Counts.Tanks != 0 ||
		v.Counts.LateGroups.Tanks != 0 {
		t.Fatalf("counts = %+v", v.Counts)
	}
	if len(v.Signups) != 1 || v.Signups[0].State != SignupMaybe {
		t.Fatalf("signups = %+v", v.Signups)
	}
	for class, n := range v.Counts.Classes {
		if n != 0 {
			t.Fatalf("a Maybe counted in classes: %s = %d", class, n)
		}
	}
	// An In on the account's other character is its place; the Maybe rides its Also line.
	v = w.signup(t, raid.ID, memberKeyB, `{"state":"in"}`).Raid
	if v.Counts.In != 1 || v.Counts.Maybe != 0 || len(v.Signups) != 1 || len(v.Signups[0].Also) != 1 ||
		v.Signups[0].Also[0].State != SignupMaybe {
		t.Fatalf("counts = %+v signups = %+v", v.Counts, v.Signups)
	}
}

func TestPlaceRankPutsMaybeBetweenBenchAndOut(t *testing.T) {
	if !(placeRank[SignupBench] < placeRank[SignupMaybe] && placeRank[SignupMaybe] < placeRank[SignupOut]) {
		t.Fatalf("place rank %v", placeRank)
	}
	c := countSignups([]Signup{{State: SignupMaybe, Role: RoleHealer}, {State: SignupIn, Role: RoleHealer, Class: "priest"}})
	if c.Maybe != 1 || c.In != 1 || c.Healers != 1 {
		t.Fatalf("counts %+v", c)
	}
}
