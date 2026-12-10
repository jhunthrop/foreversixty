package leveling

import (
	"fmt"
	"os"
	"slices"
	"strings"
	"testing"

	"github.com/jhunthrop/foreversixty/sim/raidbuilds"
	"github.com/jhunthrop/foreversixty/sim/specs"
)

// level60GoldenPath is every raid build's level 60 talent string, recorded
// before the leveling reservations (ladder-first, ladder-order) were
// deleted. FOREVER_UPDATE_GOLDEN=1 rewrites it.
const level60GoldenPath = "testdata/level60-strings.golden"

// realRepoRoot is the site repository root, from sim/leveling.
const realRepoRoot = "../.."

// level60Strings is "<spec>[.<style>] <talents>" for every raid build in
// raid-builds.json: its level 60 LadderTalentString on the active build's
// trees, the string raid-bis publishes.
func level60Strings(t *testing.T) string {
	t.Helper()
	active, err := ReadActiveBuild(realRepoRoot)
	if err != nil {
		t.Fatal(err)
	}
	builds, err := raidbuilds.Load(realRepoRoot)
	if err != nil {
		t.Fatal(err)
	}
	var lines []string
	for _, spec := range specs.All {
		b, ok := builds[spec.Spec]
		if !ok {
			continue
		}
		codes := map[string]string{spec.Spec: b.Build}
		for style, s := range b.Styles {
			codes[spec.Spec+"."+style] = s.Build
		}
		for name, code := range codes {
			lines = append(lines, name+" "+level60String(t, active, spec, code))
		}
	}
	slices.Sort(lines)
	return strings.Join(lines, "\n") + "\n"
}

func level60String(t *testing.T, active string, spec specs.Spec, code string) string {
	t.Helper()
	build, digits, err := ParseBuildCode(code)
	if err != nil {
		t.Fatal(err)
	}
	trees, err := LoadTalentTrees(realRepoRoot, build, spec.ClassSlug)
	if err != nil {
		t.Fatal(err)
	}
	activeTrees, err := LoadTalentTrees(realRepoRoot, active, spec.ClassSlug)
	if err != nil {
		t.Fatal(err)
	}
	return LadderTalentString(activeTrees, TalentTargets(trees, digits), spec.TreeIndex, 60)
}

// TestLevel60StringUnchanged: removing the leveling reservations leaves every
// raid build's level 60 string exactly as it was (raid first, ruling 9).
func TestLevel60StringUnchanged(t *testing.T) {
	got := level60Strings(t)
	if os.Getenv("FOREVER_UPDATE_GOLDEN") != "" {
		if err := os.WriteFile(level60GoldenPath, []byte(got), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	want, err := os.ReadFile(level60GoldenPath)
	if err != nil {
		t.Fatalf("%v (FOREVER_UPDATE_GOLDEN=1 writes it)", err)
	}
	if got != string(want) {
		t.Errorf("level 60 strings moved:\n%s", fmt.Sprint(lineDiff(string(want), got)))
	}
}

// lineDiff lists the lines of want missing from got and the reverse.
func lineDiff(want, got string) []string {
	w, g := strings.Split(want, "\n"), strings.Split(got, "\n")
	var out []string
	for _, l := range w {
		if !slices.Contains(g, l) {
			out = append(out, "- "+l)
		}
	}
	for _, l := range g {
		if !slices.Contains(w, l) {
			out = append(out, "+ "+l)
		}
	}
	return out
}
