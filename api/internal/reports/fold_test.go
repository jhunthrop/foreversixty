package reports

import (
	"testing"

	"github.com/jhunthrop/foreversixty/logs/engine/summary"
)

func pullAs(ms int64, spec string) summary.Summary {
	return summary.Summary{DurationMS: ms, Roster: []summary.RosterRow{{GUID: "J", Name: "Joe", Class: "Mage", Spec: spec}}}
}

// The night's spec is the one a player held for the most pull time, as on the web
// (night.ts nightSpec): report intw7rravd2v read Joe Frostbolt as Fire on most pulls and
// Arcane on the last, and the night table took the last. An even split goes to the latest.
func TestFoldRostersFilesAPlayerUnderTheSpecHeldLongest(t *testing.T) {
	cases := []struct {
		name string
		sums []summary.Summary
		want string
	}{
		{"most time", []summary.Summary{pullAs(60_000, "Fire"), pullAs(60_000, "Fire"), pullAs(30_000, "Arcane")}, "Fire"},
		{"even split", []summary.Summary{pullAs(60_000, "Fire"), pullAs(60_000, "Arcane")}, "Arcane"},
		{"no spec on a pull", []summary.Summary{pullAs(60_000, "Fire"), pullAs(90_000, "")}, "Fire"},
	}
	for _, tc := range cases {
		rows := foldRosters(tc.sums)
		if len(rows) != 1 || rows[0].Spec != tc.want {
			t.Errorf("%s: spec = %+v, want %s", tc.name, rows, tc.want)
		}
	}
}
