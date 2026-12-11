package summary

import "testing"

// A role follows the spec: a tank spec's: report intw7rravd2v's Protection
// paladin was a tank on the pull he took more than he dealt and dps on the two he did not,
// so his 183 DPS sat in the raid's dps median. Every other spec keeps the reading of what
// the player did.
func TestATankSpecIsATankWhateverTheFightDealt(t *testing.T) {
	cases := []struct {
		row  RosterRow
		want string
	}{
		{RosterRow{Spec: "Protection", DamageDone: 51954, DamageTaken: 20088}, "tank"},
		{RosterRow{Spec: "Guardian", DamageDone: 900, DamageTaken: 100}, "tank"},
		{RosterRow{Spec: "Protection", HealingDone: 9000, DamageDone: 100}, "tank"},
		{RosterRow{Spec: "Fury", DamageDone: 100, DamageTaken: 900}, "tank"},
		{RosterRow{Spec: "Holy", HealingDone: 900, DamageDone: 100}, "healer"},
		{RosterRow{Spec: "Retribution", DamageDone: 900, DamageTaken: 100}, "dps"},
		// Report 26g4xo3x4nll fight 27: a Demonology warlock's Life Taps and Hellfire took
		// 185,354 against 116,725 dealt; he is dps.
		{RosterRow{Spec: "Demonology", DamageDone: 116725, DamageTaken: 185354}, "dps"},
		{RosterRow{Spec: "Feral", DamageDone: 126427, DamageTaken: 274488}, "tank"},
		{RosterRow{Spec: "Feral", DamageDone: 900, DamageTaken: 100}, "dps"},
		{RosterRow{Spec: "Restoration", DamageDone: 900, HealingDone: 100}, "healer"},
		{RosterRow{DamageDone: 100, DamageTaken: 900}, "tank"},
		{RosterRow{DamageDone: 900, DamageTaken: 100}, "dps"},
	}
	for _, c := range cases {
		if got := role(c.row); got != c.want {
			t.Errorf("role(%+v) = %q, want %q", c.row, got, c.want)
		}
	}
}

// ActivityRole is the role read off what the player did alone, with no spec: what a
// companion's registry, which reads no spec off the spells cast, posts and the ingest
// must still accept.
func TestActivityRoleIgnoresTheSpec(t *testing.T) {
	r := RosterRow{Spec: "Protection", DamageDone: 51954, DamageTaken: 20088}
	if got := ActivityRole(r); got != "dps" {
		t.Errorf("ActivityRole = %q, want dps", got)
	}
}
