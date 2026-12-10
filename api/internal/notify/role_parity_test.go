package notify

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strconv"
	"testing"
)

// The cross-surface role parity check (dark ledger final gate): the one fixture raid gives the same
// role numbers on the Discord post's headings as on the web comp, the addon roster payload, iOS and
// Android. Each surface's test reads docs/contracts/fixtures/role-parity.json and its raid.

const parityFixtures = "../../../docs/contracts/fixtures"

type parityRoles struct {
	Tanks   int `json:"tanks"`
	Healers int `json:"healers"`
	Melee   int `json:"melee"`
	Ranged  int `json:"ranged"`
}

type roleParity struct {
	Raid  string      `json:"raid"`
	Going parityRoles `json:"going"`
	Late  parityRoles `json:"late"`
}

func readParityJSON(t *testing.T, name string, into any) {
	t.Helper()
	raw, err := os.ReadFile(filepath.Join(parityFixtures, name))
	if err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal(raw, into); err != nil {
		t.Fatalf("%s: %v", name, err)
	}
}

func TestRoleParityOnTheDiscordPost(t *testing.T) {
	var parity roleParity
	readParityJSON(t, "role-parity.json", &parity)
	var raid struct {
		Data struct {
			Signups []struct {
				Name, Class, Role, State string
				// SpecName is the spec's catalogue name, what the post's rows carry ("Survival").
				SpecName string `json:"spec_name"`
			} `json:"signups"`
		} `json:"data"`
	}
	readParityJSON(t, parity.Raid, &raid)
	roster := make([]RosterLine, len(raid.Data.Signups))
	for i, s := range raid.Data.Signups {
		roster[i] = RosterLine{Name: s.Name, Class: s.Class, Spec: s.SpecName, Role: s.Role, State: s.State}
	}
	headings := map[string]bool{}
	for _, f := range rosterFieldsWithin(roster, nil, nil, defaultLimits()) {
		headings[f.Name] = true
	}
	for _, want := range []struct {
		label       string
		going, late int
	}{
		{rosterCopy.Tanks, parity.Going.Tanks, parity.Late.Tanks},
		{rosterCopy.Healers, parity.Going.Healers, parity.Late.Healers},
		{rosterCopy.Melee, parity.Going.Melee, parity.Late.Melee},
		{rosterCopy.Ranged, parity.Going.Ranged, parity.Late.Ranged},
	} {
		heading := withRoleLate(counted(want.label, want.going), want.late)
		if !headings[heading] {
			t.Errorf("no heading %q (going %s, late %s) among %v", heading, strconv.Itoa(want.going),
				strconv.Itoa(want.late), headings)
		}
	}
}
