package request

import (
	"testing"

	"github.com/jhunthrop/foreversixty/sim/leveling"
	"github.com/jhunthrop/foreversixty/sim/raidbuilds"
)

// raidBuildTalents is spec's default raid build (raidbuilds.DefaultBuild)
// split into the client build its code names and its three trees' digits.
func raidBuildTalents(t *testing.T, spec string) (string, [3]string) {
	t.Helper()
	code, err := raidbuilds.DefaultBuild(repoRoot, spec)
	if err != nil {
		t.Fatal(err)
	}
	build, digits, err := leveling.ParseBuildCode(code)
	if err != nil {
		t.Fatal(err)
	}
	return build, digits
}
