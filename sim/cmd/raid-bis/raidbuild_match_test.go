package main

import (
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"

	"github.com/jhunthrop/foreversixty/sim/leveling"
)

func fixtureRaidBuildExpectation(t *testing.T) raidBuildExpectation {
	t.Helper()
	root := writeRaidFixture(t, raidBuildsJSON("FS1:testbuild:hunter:dwarf:4/05/0:"))
	targets, err := loadRaidTargets(root, "testbuild", raidFixtureSpec)
	if err != nil {
		t.Fatal(err)
	}
	trees, err := leveling.LoadTalentTrees(root, "testbuild", "hunter")
	if err != nil {
		t.Fatal(err)
	}
	return raidBuildExpectation{
		spec:    raidFixtureSpec,
		races:   map[string]string{"alliance": "night-elf", "horde": "troll"},
		trees:   trees,
		targets: targets,
	}
}

func TestRaidBuildDivergencesAcceptBandsRankedFromTheRaidBuild(t *testing.T) {
	g := fixtureRaidBuildExpectation(t)
	bands := []publishedBand{
		{Band: 60, Preset: presetBare, Faction: "alliance", Race: "night-elf", Talents: g.talentsFor(60)},
		{Band: 60, Preset: presetRaid, Faction: "horde", Race: "troll", Talents: g.talentsFor(60)},
	}
	if got := raidBuildDivergences(g, bands); len(got) != 0 {
		t.Errorf("bands ranked from the raid build diverge: %v", got)
	}
}

func TestRaidBuildDivergencesNameAStaleRaceAndStaleTalents(t *testing.T) {
	g := fixtureRaidBuildExpectation(t)
	stale := []publishedBand{
		{Band: 60, Preset: presetBare, Faction: "alliance", Race: "dwarf", Talents: "0-0-0"},
	}
	got := raidBuildDivergences(g, stale)
	if len(got) != 2 {
		t.Fatalf("want a race and a talents divergence, got %v", got)
	}
	if !strings.Contains(got[0], `race "dwarf"`) || !strings.Contains(got[0], `"night-elf"`) {
		t.Errorf("race line = %q", got[0])
	}
	if !strings.Contains(got[1], "raid-builds.json") {
		t.Errorf("talents line = %q, want it to name raid-builds.json", got[1])
	}
}

// rankedBeforeRaidFirst reports a committed file the leveling ranker wrote:
// it still carries bands below 60, and its pre-raid band wore the guide's
// leveling build. The cutover's forced bis run (raid-first plan, Task C6
// step 4) rewrites every such file; until then they cannot match.
func rankedBeforeRaidFirst(bands []publishedBand) bool {
	return slices.ContainsFunc(bands, func(b publishedBand) bool { return b.Band != bisBand })
}

// TestPublishedBISMatchesRaidBuilds: the active build's committed bis files
// wear the races and talents raid-builds.json names. A raid-builds.json edit
// that moves a race or build must come with a re-rank (bis.yml, force), or
// this fails.
func TestPublishedBISMatchesRaidBuilds(t *testing.T) {
	activeBuild, err := leveling.ReadActiveBuild(publishedRepoRoot)
	if err != nil {
		t.Fatal(err)
	}
	buildDir := filepath.Join(publishedRepoRoot, "data", "builds", activeBuild)
	files, err := filepath.Glob(filepath.Join(buildDir, "bis", "*.json"))
	if err != nil {
		t.Fatal(err)
	}
	if len(files) == 0 {
		if _, statErr := os.Stat(buildDir); statErr != nil {
			t.Skipf("data/builds/%s is not in this checkout", activeBuild)
		}
		t.Skipf("no bis files published for %s yet", activeBuild)
	}
	for _, path := range files {
		f, err := readPublishedSpecFile(path)
		if err != nil {
			t.Fatal(err)
		}
		t.Run(f.Spec, func(t *testing.T) {
			if rankedBeforeRaidFirst(f.Bands) {
				t.Skip("ranked before raid first (bands below 60); the cutover's forced bis run replaces it")
			}
			g, err := loadRaidBuildExpectation(publishedRepoRoot, buildDir, activeBuild, f.Spec)
			if err != nil {
				t.Fatal(err)
			}
			for _, line := range raidBuildDivergences(g, f.Bands) {
				t.Error(line)
			}
		})
	}
}
