package metrics

import (
	"testing"

	"github.com/jhunthrop/foreversixty/logs/engine/fight"
	"github.com/jhunthrop/foreversixty/logs/engine/summary"
)

// The rebuild reads a tank spec off the spells cast and ranks a Protection paladin as a
// tank; a companion, whose registry reads no spec off the spells, posts the role his
// numbers give. Both are honest, so either is accepted; any third role is not.
func TestCompareAcceptsTheSpecRoleOrTheActivityRole(t *testing.T) {
	prot := summary.RosterRow{GUID: "Player-6800-005584CD", Name: "Barion-Oathbringer-PvP-US",
		Spec: "Protection", Role: "tank", DamageDone: 51954, DamageTaken: 20088}
	derived := Derive(fight.Fight{EncounterID: 3338}, summary.Summary{Roster: []summary.RosterRow{prot}})
	for _, posted := range []string{"tank", "dps"} {
		got := append([]Row{}, derived...)
		got[0].Role = posted
		if err := Compare(got, derived); err != nil {
			t.Errorf("posted role %q: %v", posted, err)
		}
	}
	got := append([]Row{}, derived...)
	got[0].Role = "healer"
	if err := Compare(got, derived); err == nil {
		t.Error("a healer role the events do not give should be rejected")
	}
}

// A player who neither dealt nor took a named hit in a short pull has no name in the
// rebuild, which falls back to the GUID (report intw7rravd2v pull 31, an 8 s reset: "name
// is \"Do-Ts-PvP-US\", the events give \"Player-6930-0009425E\""). A GUID is no name to
// contradict; a different real name still is.
func TestCompareChecksTheNameOnlyWhenTheRebuildHasOne(t *testing.T) {
	const guid = "Player-6930-0009425E"
	derived := Derive(fight.Fight{EncounterID: 3344},
		summary.Summary{Roster: []summary.RosterRow{{GUID: guid, Name: guid, Role: "dps"}}})
	got := append([]Row{}, derived...)
	got[0].Name = "Do-Ts-PvP-US"
	if err := Compare(got, derived); err != nil {
		t.Errorf("a name the rebuild could not read was rejected: %v", err)
	}
	named := Derive(fight.Fight{EncounterID: 3344},
		summary.Summary{Roster: []summary.RosterRow{{GUID: guid, Name: "Do-Ts-PvP-US", Role: "dps"}}})
	got = append([]Row{}, named...)
	got[0].Name = "Someone-Else-PvP-US"
	if err := Compare(got, named); err == nil {
		t.Error("a name that contradicts the rebuild's should be rejected")
	}
}
