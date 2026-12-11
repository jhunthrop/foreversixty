package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"slices"
	"testing"

	"github.com/jhunthrop/foreversixty/sim/api"
	"github.com/jhunthrop/foreversixty/sim/request"
)

// raidBuffedDPS is what the fake engine reports for a request carrying
// the fixture raid preset's debuff, so a raid entry's set DPS differs
// from the bare one's.
const (
	bareFixtureDPS = 500.0
	raidFixtureDPS = 650.0
)

func presetFake() *fakeEngine {
	return &fakeEngine{
		ReferenceDPSPerPoint: 1,
		DPSFunc: func(req api.SimRequest) (float64, error) {
			if slices.Contains(req.Character.Buffs, "sunder_armor") {
				return raidFixtureDPS, nil
			}
			return bareFixtureDPS, nil
		},
		WeightsResult: map[string]api.StatWeight{
			"ranged_attack_power": {Stat: "ranged_attack_power", Weight: 1.0},
			"agility":             {Stat: "agility", Weight: 1.8},
		},
	}
}

func runPresetSpec(t *testing.T, fake *fakeEngine) specReport {
	t.Helper()
	outDir := t.TempDir()
	if err := runSpec(fake, repoRootFixture, buildDirFixture(), "testbuild", outDir, "hunter-marksmanship", 5, identityTalentLayout); err != nil {
		t.Fatalf("runSpec: %v", err)
	}
	raw, err := os.ReadFile(filepath.Join(outDir, "hunter-marksmanship.json"))
	if err != nil {
		t.Fatal(err)
	}
	var got specReport
	if err := json.Unmarshal(raw, &got); err != nil {
		t.Fatal(err)
	}
	return got
}

func entriesWith(report specReport, band int, preset string) []bandReport {
	var out []bandReport
	for _, b := range report.Bands {
		if b.Band == band && b.Preset == preset {
			out = append(out, b)
		}
	}
	return out
}

func TestRaidEntryIsMeasuredUnderTheRaidPresetAndBareIsNot(t *testing.T) {
	report := runPresetSpec(t, presetFake())
	for _, b := range entriesWith(report, 60, presetBare) {
		if b.SetDPS != bareFixtureDPS {
			t.Errorf("bare %s set_dps = %v, want %v", b.Faction, b.SetDPS, bareFixtureDPS)
		}
	}
	for _, b := range entriesWith(report, 60, presetRaid) {
		if b.SetDPS != raidFixtureDPS {
			t.Errorf("raid %s set_dps = %v, want %v", b.Faction, b.SetDPS, raidFixtureDPS)
		}
		if len(b.Slots) == 0 || len(b.Weights) == 0 || b.Talents == "" || b.Race == "" {
			t.Errorf("raid %s entry is not the same shape as the bare one: %+v", b.Faction, b)
		}
	}
}

func TestRaidWeightsComeFromTheBuffedCharacter(t *testing.T) {
	fake := presetFake()
	runPresetSpec(t, fake)
	raidSweeps, bareSweeps := 0, 0
	for _, buffs := range fake.WeightsBuffsSeen {
		if slices.Contains(buffs, "battle_shout") && slices.Contains(buffs, "sunder_armor") {
			raidSweeps++
		} else if !slices.Contains(buffs, "battle_shout") && !slices.Contains(buffs, "sunder_armor") {
			bareSweeps++
		}
	}
	// A sweep the fake finds insignificant is retried, in both passes alike.
	if raidSweeps == 0 || raidSweeps != bareSweeps {
		t.Errorf("weights sweeps: %d raid and %d bare, want the same positive number (%v)", raidSweeps, bareSweeps, fake.WeightsBuffsSeen)
	}
}

func TestRaidPassCarriesThePresetConsumables(t *testing.T) {
	fake := presetFake()
	runPresetSpec(t, fake)
	raid := 0
	for i, buffs := range fake.BuffsSeen {
		if slices.Contains(buffs, "sunder_armor") {
			raid++
			if !slices.Contains(fake.ConsumesSeen[i], "elixir_of_the_mongoose") {
				t.Fatalf("raid call %d lacks the preset consumable: %v", i, fake.ConsumesSeen[i])
			}
		}
	}
	if raid == 0 {
		t.Fatal("no raid-buffed call was recorded")
	}
}

func TestSpecReportPublishesThePresetsObject(t *testing.T) {
	report := runPresetSpec(t, presetFake())
	raid, ok := report.Presets[presetRaid]
	if !ok {
		t.Fatalf("presets = %v, want a raid entry", report.Presets)
	}
	if raid.Label != "Raid-ready, Phase 1" || raid.Notes == "" {
		t.Errorf("raid label/notes = %q / %q", raid.Label, raid.Notes)
	}
	if len(raid.Buffs) != 1 || raid.Buffs[0].ID != "battle_shout" || raid.Buffs[0].Label != "Battle Shout" {
		t.Errorf("raid buffs = %+v", raid.Buffs)
	}
	if len(raid.Debuffs) != 1 || raid.Debuffs[0].ID != "sunder_armor" {
		t.Errorf("raid debuffs = %+v", raid.Debuffs)
	}
	if len(raid.Consumes) != 1 || raid.Consumes[0].ID != "elixir_of_the_mongoose" {
		t.Errorf("raid consumes = %+v", raid.Consumes)
	}
}

// Readers that take the first entry for a band and faction (the API's
// LoadBand, seedguild) must find the bare one, so it is always written
// before the raid one.
func TestBareEntriesAreWrittenBeforeTheirRaidTwins(t *testing.T) {
	report := runPresetSpec(t, presetFake())
	firstSeen := map[string]string{}
	for _, b := range report.Bands {
		key := b.Faction
		if _, ok := firstSeen[key]; !ok {
			firstSeen[key] = b.Preset
		}
	}
	for key, preset := range firstSeen {
		if preset != presetBare {
			t.Errorf("%s: the first entry is %q, want bare", key, preset)
		}
	}
}

// Round 9 (ranks lane): rank choices are per preset, and a request with no
// preset takes PublishedPreset(level), which is raid at 60. Every request a
// pass builds names the pass's preset, so the bare-60 rank rows reach the
// bare-60 sets.
func TestEveryPassRequestNamesItsPreset(t *testing.T) {
	base := specInfo{Spec: "priest-shadow", ClassSlug: "priest", ReferenceStat: "spell_power", WeightStats: []string{"spell_power"}}
	for _, pass := range passesFor(base, request.ResolvedPreset{}) {
		ch := bandCharacter("verify", "undead", "priest", base.Spec, bisBand, "", nil)
		if got := plainRequest(pass.spec, ch, 10, 7).Preset; got != pass.name {
			t.Errorf("%s pass: plain request preset %q, want %q", pass.name, got, pass.name)
		}
		if got := weightsRequest(pass.spec, ch, 10, weightsSeed).Preset; got != pass.name {
			t.Errorf("%s pass: weights request preset %q, want %q", pass.name, got, pass.name)
		}
	}
}
