package main

import (
	"reflect"
	"testing"

	"github.com/jhunthrop/foreversixty/sim/leveling"
	"github.com/jhunthrop/foreversixty/sim/raidbuilds"
)

// TestOnlyBand60: a run publishes level 60 only, a pre-raid (bare) and a raid
// entry per faction, and nothing below it (raid first, ruling 9).
func TestOnlyBand60(t *testing.T) {
	report := runPresetSpec(t, presetFake())
	bands := map[int]bool{}
	for _, b := range report.Bands {
		bands[b.Band] = true
	}
	if want := map[int]bool{bisBand: true}; !reflect.DeepEqual(bands, want) {
		t.Fatalf("bands = %v, want only %d", bands, bisBand)
	}
	for _, preset := range []string{presetBare, presetRaid} {
		if got := len(entriesWith(report, bisBand, preset)); got != 2 {
			t.Errorf("band %d has %d %s entries, want one per faction", bisBand, got, preset)
		}
	}
}

// TestPreRaidUsesRaidBuild: the bare (pre-raid) pass spends the spec's raid
// build, raid-builds.json's default (Contradiction 1 of the raid-first plan).
func TestPreRaidUsesRaidBuild(t *testing.T) {
	root := writeRaidFixture(t, raidBuildsJSON("FS1:testbuild:hunter:dwarf:4/05/0:"))
	got, err := loadRaidTargets(root, "testbuild", raidFixtureSpec)
	if err != nil {
		t.Fatal(err)
	}
	code, err := raidbuilds.DefaultBuild(root, raidFixtureSpec.Spec)
	if err != nil {
		t.Fatal(err)
	}
	_, digits, err := leveling.ParseBuildCode(code)
	if err != nil {
		t.Fatal(err)
	}
	trees, err := leveling.LoadTalentTrees(root, "testbuild", "hunter")
	if err != nil {
		t.Fatal(err)
	}
	if want := leveling.GuideTalentTargets(trees, digits); !reflect.DeepEqual(got, want) {
		t.Errorf("pre-raid targets = %v, want the raid build's %v", got, want)
	}
}
