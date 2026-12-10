package reports

import (
	"testing"

	"github.com/jhunthrop/foreversixty/logs/engine/summary"
)

// The role the published fight shows is the one the API ranks on: a companion posts the
// role a Protection paladin's numbers give (dps on a pull he out-dealt what he took), the
// rebuild reads his spec and ranks him a tank, and the page must not say otherwise.
func TestThePublishedRoleIsTheRebuildsRole(t *testing.T) {
	posted := summary.Summary{Roster: []summary.RosterRow{{GUID: "Player-1", Role: "dps"}}}
	rebuilt := summary.Summary{Roster: []summary.RosterRow{{GUID: "Player-1", Role: "tank", Spec: "Protection"}}}
	overlayDerivedRoster(&posted, rebuilt, nil)
	if got := posted.Roster[0].Role; got != "tank" {
		t.Errorf("role = %q, want the rebuild's tank", got)
	}
}

// A companion at or below 0.2.55 posts a duration padded two seconds past ENCOUNTER_END
// (metrics.LegacyTrailingWindow), which the fight list does not use: report intw7rravd2v
// pull 28 listed 1:41 (101065 ms) over a chart of 1:43 (103062 ms). The published fight
// takes the rebuild's duration and its rates with it.
func TestThePublishedFightTakesTheRebuildsDuration(t *testing.T) {
	posted := summary.Summary{DurationMS: 4000, Roster: []summary.RosterRow{{
		GUID: "Player-1", DamageDone: 4000, HealingDone: 2000, DamageTaken: 1000, ActiveMS: 3000,
		DPS: 1000, HPS: 500, DTPS: 250, ActivityPct: 75,
	}}}
	alignDuration(&posted, 2000)
	r := posted.Roster[0]
	if posted.DurationMS != 2000 || r.DPS != 2000 || r.HPS != 1000 || r.DTPS != 500 || r.ActivityPct != 100 {
		t.Errorf("summary = %d ms, row = %+v; want 2000 ms, 2000 dps, 1000 hps, 500 dtps, 100%% active",
			posted.DurationMS, r)
	}
	same := summary.Summary{DurationMS: 2000, Roster: []summary.RosterRow{{GUID: "Player-1", DPS: 7}}}
	alignDuration(&same, 2000)
	if same.Roster[0].DPS != 7 {
		t.Errorf("an agreeing duration must leave the rates alone, dps = %v", same.Roster[0].DPS)
	}
}
