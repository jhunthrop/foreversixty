package main

import (
	"os"
	"path/filepath"
	"reflect"
	"testing"
)

const raidFixtureTalents = `{"trees":[
 {"position":0,"talents":[{"id":1,"tier":0,"column":0,"max_rank":5}]},
 {"position":1,"talents":[{"id":11,"tier":0,"column":0,"max_rank":5},{"id":10,"tier":0,"column":1,"max_rank":5}]}
]}`

// writeRaidFixture lays out a scratch repo root whose
// data/curated/raid-builds.json is raidBuilds (the file's JSON).
func writeRaidFixture(t *testing.T, raidBuilds string) string {
	t.Helper()
	root := t.TempDir()
	for path, body := range map[string]string{
		"data/builds/testbuild/talents/hunter.json": raidFixtureTalents,
		"data/curated/raid-builds.json":             raidBuilds,
		"data/curated/specs.json":                   "[]",
	} {
		full := filepath.Join(root, path)
		if err := os.MkdirAll(filepath.Dir(full), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(full, []byte(body), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	return root
}

// raidBuildsJSON is a raid-builds.json holding one hunter-marksmanship entry.
func raidBuildsJSON(build string) string {
	return `{"hunter-marksmanship": {"build": "` + build + `", "recommendedRaces": ["dwarf", "troll"], "statPriority": ["Agility"]}}`
}

var raidFixtureSpec = specInfo{Spec: "hunter-marksmanship", ClassSlug: "hunter", SpecSlug: "marksmanship"}

func TestRaidTargetsSpendTheRaidBuild(t *testing.T) {
	root := writeRaidFixture(t, raidBuildsJSON("FS1:testbuild:hunter:dwarf:4/05/0:"))
	got, err := loadRaidTargets(root, "testbuild", raidFixtureSpec)
	if err != nil {
		t.Fatal(err)
	}
	if want := map[int]int{1: 4, 11: 0, 10: 5}; !reflect.DeepEqual(got, want) {
		t.Errorf("targets = %v, want the raid build's %v", got, want)
	}
}

func TestRaidTargetsRejectAStaleRaidBuildStamp(t *testing.T) {
	root := writeRaidFixture(t, raidBuildsJSON("FS1:oldbuild:hunter:dwarf:4/05/0:"))
	if _, err := loadRaidTargets(root, "testbuild", raidFixtureSpec); err == nil {
		t.Fatal("a raid build stamped for another client build: want an error, got nil")
	}
}

func TestRaidTargetsRejectASpecMissingFromRaidBuilds(t *testing.T) {
	root := writeRaidFixture(t, "{}")
	if _, err := loadRaidTargets(root, "testbuild", raidFixtureSpec); err == nil {
		t.Fatal("no raid-builds.json entry: want an error, got nil")
	}
}
