package guilds

import (
	"encoding/json"
	"os"
	"path/filepath"
	"testing"
)

// The cross-surface role parity check (dark ledger final gate): the one fixture raid gives the same
// role numbers in the addon's roster payload as on the web comp, the Discord post, iOS and Android.
// Each surface's test reads docs/contracts/fixtures/role-parity.json and its raid.

const parityFixtures = "../../../docs/contracts/fixtures"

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

func TestRoleParityInTheAddonRoster(t *testing.T) {
	var parity struct {
		Raid  string     `json:"raid"`
		Going RoleCounts `json:"going"`
		Late  RoleCounts `json:"late"`
	}
	readParityJSON(t, "role-parity.json", &parity)
	var raid struct {
		Data struct {
			Signups []struct {
				Name, Class, Role, State string
				// SpecName is the spec's catalogue name, what a stored sign-up carries ("Survival").
				SpecName string `json:"spec_name"`
			} `json:"signups"`
		} `json:"data"`
	}
	readParityJSON(t, parity.Raid, &raid)
	signups := make([]Signup, len(raid.Data.Signups))
	for i, s := range raid.Data.Signups {
		signups[i] = Signup{Name: s.Name, Class: s.Class, Spec: s.SpecName, Role: s.Role, State: s.State}
	}
	r := addonRoster(RaidView{Counts: countSignups(signups)}, nil, 0, false)
	if r.Going != parity.Going {
		t.Errorf("addon roster Going = %+v, parity %+v", r.Going, parity.Going)
	}
	if r.Late != parity.Late {
		t.Errorf("addon roster Late = %+v, parity %+v", r.Late, parity.Late)
	}
}
