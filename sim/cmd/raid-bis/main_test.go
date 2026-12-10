package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"

	"github.com/jhunthrop/foreversixty/sim/api"
)

func TestFormatWeights(t *testing.T) {
	got := formatWeights([]string{"agility", "crit"}, map[string]api.StatWeight{
		"agility": {Stat: "agility", Weight: 1.5, Error: 0.1},
		"crit":    {Stat: "crit", Weight: 0.75, Error: 0.05},
	})
	want := "agility=1.500 ± 0.100, crit=0.750 ± 0.050"
	if got != want {
		t.Errorf("formatWeights = %q, want %q", got, want)
	}
}

func TestFormatWeightsMissingStatDefaultsToZeroAndReadsNotSignificant(t *testing.T) {
	got := formatWeights([]string{"agility", "hit"}, map[string]api.StatWeight{
		"agility": {Stat: "agility", Weight: 1, Error: 0.1},
	})
	want := "agility=1.000 ± 0.100, hit=not significant (0.000 ± 0.000)"
	if got != want {
		t.Errorf("formatWeights = %q, want %q", got, want)
	}
}

func TestFormatWeightsFlagsHighErrorAsNotSignificant(t *testing.T) {
	got := formatWeights([]string{"melee_haste"}, map[string]api.StatWeight{
		"melee_haste": {Stat: "melee_haste", Weight: 14.87, Error: 6.0},
	})
	want := "melee_haste=not significant (14.870 ± 6.000)"
	if got != want {
		t.Errorf("formatWeights = %q, want %q", got, want)
	}
}

func TestTalentPointsSpent(t *testing.T) {
	cases := map[string]int{
		"0500000":  5,
		"5-3-0":    8,
		"":         0,
		"000":      0,
		"10-20-30": 6, // digits summed independently: 1+0+2+0+3+0
	}
	for talents, want := range cases {
		if got := talentPointsSpent(talents); got != want {
			t.Errorf("talentPointsSpent(%q) = %d, want %d", talents, got, want)
		}
	}
}

func TestWriteHeapProfileWritesAFile(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "heap.prof")
	writeHeapProfile(path)
	info, err := os.Stat(path)
	if err != nil {
		t.Fatalf("stat %s: %v", path, err)
	}
	if info.Size() == 0 {
		t.Error("heap profile file is empty")
	}
}

func TestWriteHeapProfileBadPathLogsRatherThanPanics(t *testing.T) {
	// A path under a directory that cannot exist (a file, not a
	// directory, in the middle of it) makes os.Create fail - this must
	// be logged, not fatal (writeHeapProfile's own doc: "a failure to
	// write one is logged, not fatal"). The test's assertion is simply
	// that this does not panic.
	dir := t.TempDir()
	blocker := filepath.Join(dir, "not-a-directory")
	if err := os.WriteFile(blocker, []byte("x"), 0o644); err != nil {
		t.Fatal(err)
	}
	writeHeapProfile(filepath.Join(blocker, "heap.prof"))
}

func TestRunSpecWritesReportsForBothPassesAndFactions(t *testing.T) {
	outDir := t.TempDir()
	fake := &fakeEngine{
		ReferenceDPSPerPoint: 1,
		DefaultDPS:           500,
		WeightsResult: map[string]api.StatWeight{
			"ranged_attack_power": {Stat: "ranged_attack_power", Weight: 1.0},
			"agility":             {Stat: "agility", Weight: 1.8},
		},
	}
	buildDir := buildDirFixture()
	err := runSpec(fake, repoRootFixture, buildDir, "testbuild", outDir, "hunter-marksmanship", 5, identityTalentLayout)
	if err != nil {
		t.Fatalf("runSpec: %v", err)
	}
	jsonPath := filepath.Join(outDir, "hunter-marksmanship.json")
	if _, err := os.Stat(jsonPath); err != nil {
		t.Fatalf("stat %s: %v", jsonPath, err)
	}
	mdPath := filepath.Join(outDir, "hunter-marksmanship.md")
	b, err := os.ReadFile(mdPath)
	if err != nil {
		t.Fatalf("reading %s: %v", mdPath, err)
	}
	content := string(b)
	if !strings.Contains(content, "## Alliance") || !strings.Contains(content, "## Horde") {
		t.Errorf("markdown missing both faction sections:\n%s", content)
	}
	if !strings.Contains(content, "Band 60 (") || !strings.Contains(content, "Band 60, raid preset") {
		t.Errorf("markdown missing the pre-raid or the raid band 60:\n%s", content)
	}
}

func TestRunSpecUnknownSpecErrors(t *testing.T) {
	fake := &fakeEngine{}
	err := runSpec(fake, repoRootFixture, buildDirFixture(), "testbuild", t.TempDir(), "no-such-spec", 5, identityTalentLayout)
	if err == nil {
		t.Fatal("runSpec(no-such-spec): want an error, got nil")
	}
}

func TestRunSpecWeightsFailurePropagates(t *testing.T) {
	fake := &fakeEngine{FailWeights: true}
	err := runSpec(fake, repoRootFixture, buildDirFixture(), "testbuild", t.TempDir(), "hunter-marksmanship", 5, identityTalentLayout)
	if err == nil {
		t.Fatal("runSpec with a failing weights run: want an error, got nil")
	}
}

// digitSum totals a LadderTalentString's digits ("5-5-1" -> 11) - a
// cheap, deterministic stand-in for "how many talent points this
// string spends", used below to make a fake engine's DPS a function of
// Character.Talents without needing the real engine.
func digitSum(talents string) int {
	sum := 0
	for _, r := range talents {
		if r >= '0' && r <= '9' {
			sum += int(r - '0')
		}
	}
	return sum
}

// readSpecReportForTest reads a data/builds/<build>/bis/<spec>.json
// file back into a specReport - the same shape writeSpecReport writes
// (report.go) - for a test to assert on published fields runSpec's own
// return value does not expose.
func readSpecReportForTest(t *testing.T, path string) specReport {
	t.Helper()
	b, err := os.ReadFile(path)
	if err != nil {
		t.Fatalf("reading %s: %v", path, err)
	}
	var out specReport
	if err := json.Unmarshal(b, &out); err != nil {
		t.Fatalf("decoding %s: %v", path, err)
	}
	return out
}

// TestRunSpecPublishesDifferentSetDPSForDifferentTalentStrings guards
// this lane's brief, defect 1: a direct sim of the published BM
// level-60 set gave 227 DPS with talents equipped and 201 without, yet
// the published set_dps was 200.15 for BOTH BM and MM at EVERY band -
// the tell that Character.Talents never reached the engine at all
// (character.go's bandCharacter, used by every plain-DPS site, is the
// fix). This drives two specs whose fixture guide builds spend
// different points (marksmanship.md: 5/5/5, beast-mastery.md: 1/1/1)
// through the real pipeline with a fake engine whose DPS is a function
// of Character.Talents, not of gear, and asserts their published
// set_dps differ - the same shape a real regression here would show.
func TestRunSpecPublishesDifferentSetDPSForDifferentTalentStrings(t *testing.T) {
	fake := &fakeEngine{
		ReferenceDPSPerPoint: 1,
		WeightsResult: map[string]api.StatWeight{
			"ranged_attack_power": {Stat: "ranged_attack_power", Weight: 1.0},
			"agility":             {Stat: "agility", Weight: 1.8},
		},
		DPSFunc: func(req api.SimRequest) (float64, error) {
			return 200 + float64(digitSum(req.Character.Talents))*2, nil
		},
	}

	mmDir := t.TempDir()
	if err := runSpec(fake, repoRootFixture, buildDirFixture(), "testbuild", mmDir, "hunter-marksmanship", 5, identityTalentLayout); err != nil {
		t.Fatalf("runSpec(hunter-marksmanship): %v", err)
	}
	bmDir := t.TempDir()
	if err := runSpec(fake, repoRootFixture, buildDirFixture(), "testbuild", bmDir, "hunter-beast-mastery", 5, identityTalentLayout); err != nil {
		t.Fatalf("runSpec(hunter-beast-mastery): %v", err)
	}

	mm := readSpecReportForTest(t, filepath.Join(mmDir, "hunter-marksmanship.json"))
	bm := readSpecReportForTest(t, filepath.Join(bmDir, "hunter-beast-mastery.json"))
	if len(mm.Bands) == 0 || len(bm.Bands) == 0 {
		t.Fatalf("expected at least one band report each, got mm=%d bm=%d", len(mm.Bands), len(bm.Bands))
	}
	if mm.Bands[0].Talents == bm.Bands[0].Talents {
		t.Fatalf("fixture guide builds must spend different points so this test proves something: both bands got talents %q", mm.Bands[0].Talents)
	}
	if mm.Bands[0].SetDPS == bm.Bands[0].SetDPS {
		t.Fatalf("hunter-marksmanship and hunter-beast-mastery talents differ (%q vs %q) but published set_dps is identical (%.2f) - Character.Talents is not reaching the engine", mm.Bands[0].Talents, bm.Bands[0].Talents, mm.Bands[0].SetDPS)
	}
}

// TestRunSpecEveryPlainDPSRequestCarriesTheBandsTalents is the
// narrower, per-call form of the guard above: every RunPlainDPS
// request runSpec issues (verifyBand's baseline/swaps, applySwaps'
// re-measure, rankTrinketSlot, rankSlotWithEffects, trySetCompletion -
// this lane's brief names all eight CharacterSpec construction sites)
// must carry the band's own non-empty talent string, not the zero
// value.
func TestRunSpecEveryPlainDPSRequestCarriesTheBandsTalents(t *testing.T) {
	fake := &fakeEngine{
		ReferenceDPSPerPoint: 1,
		DefaultDPS:           500,
		WeightsResult: map[string]api.StatWeight{
			"ranged_attack_power": {Stat: "ranged_attack_power", Weight: 1.0},
			"agility":             {Stat: "agility", Weight: 1.8},
		},
	}
	if err := runSpec(fake, repoRootFixture, buildDirFixture(), "testbuild", t.TempDir(), "hunter-marksmanship", 5, identityTalentLayout); err != nil {
		t.Fatalf("runSpec: %v", err)
	}
	if len(fake.TalentsSeen) == 0 {
		t.Fatal("no RunPlainDPS calls were recorded - this test proves nothing")
	}
	for i, talents := range fake.TalentsSeen {
		if talents == "" {
			t.Fatalf("RunPlainDPS call %d (gear %s) carried an empty Character.Talents", i, fake.Calls[i])
		}
	}
}

// TestRunSpecRetriesWeightsSweepAndUsesTheResolvedResult is the retry
// guard: a sweep whose reference stat measured "not positive beyond its
// own error" at the ordinary iteration count re-runs once at
// weightsRetryIterationsFactor iterations before giving up. Here the
// ordinary run (5, this test's own weightsIterations) is not trustworthy
// and the retry run is, so every band 60 entry publishes an EMPTY
// WeightsReason and the retry's own ReferenceDPSPerPoint.
func TestRunSpecRetriesWeightsSweepAndUsesTheResolvedResult(t *testing.T) {
	const weightsIterations = 5
	fake := &fakeEngine{
		DefaultDPS: 500,
		WeightsFunc: func(req api.SimRequest) (map[string]api.StatWeight, float64, error) {
			if req.Iterations == weightsIterations {
				return map[string]api.StatWeight{
					"ranged_attack_power": {Stat: "ranged_attack_power", Weight: 1, Error: -5},
					"agility":             {Stat: "agility", Weight: 1.8, Error: 0.05},
				}, -0.02, nil
			}
			return map[string]api.StatWeight{
				"ranged_attack_power": {Stat: "ranged_attack_power", Weight: 1.0, Error: 0.01},
				"agility":             {Stat: "agility", Weight: 1.8, Error: 0.05},
			}, 1.0, nil
		},
	}
	outDir := t.TempDir()
	if err := runSpec(fake, repoRootFixture, buildDirFixture(), "testbuild", outDir, "hunter-marksmanship", weightsIterations, identityTalentLayout); err != nil {
		t.Fatalf("runSpec: %v", err)
	}
	report := readSpecReportForTest(t, filepath.Join(outDir, "hunter-marksmanship.json"))
	if len(report.Bands) == 0 {
		t.Fatal("no band published")
	}
	for _, b := range report.Bands {
		if b.WeightsReason != "" {
			t.Errorf("%s %s weights_reason = %q, want \"\" (the retry resolved it)", b.Preset, b.Faction, b.WeightsReason)
		}
		if b.ReferenceDPSPerPoint == nil || *b.ReferenceDPSPerPoint != 1.0 {
			t.Errorf("%s %s reference_dps_per_point = %v, want 1.0 (the retry's own measurement)", b.Preset, b.Faction, b.ReferenceDPSPerPoint)
		}
	}
	// Each pass sweeps its ladder character, then its geared one
	// (geared_weights.go), and each sweep reads noisy then clean.
	retried := []int{weightsIterations, weightsIterations * weightsRetryIterationsFactor}
	want := slices.Concat(retried, retried, retried, retried)
	if !slices.Equal(fake.WeightsIterationsSeen, want) {
		t.Fatalf("WeightsIterationsSeen = %v, want %v", fake.WeightsIterationsSeen, want)
	}
}

// TestRunSpecFailsWhenRetryStillFails: with no lower band to borrow
// weights from (raid first), a sweep that still measures the reference
// stat "not positive beyond its own error" after its retry stops the run
// with an error naming the spec, rather than ranking on weights nobody
// measured.
func TestRunSpecFailsWhenRetryStillFails(t *testing.T) {
	fake := &fakeEngine{
		DefaultDPS: 500,
		WeightsFunc: func(req api.SimRequest) (map[string]api.StatWeight, float64, error) {
			return map[string]api.StatWeight{
				"ranged_attack_power": {Stat: "ranged_attack_power", Weight: 1, Error: -5},
				"agility":             {Stat: "agility", Weight: 1.8, Error: 0.05},
			}, -0.02, nil
		},
	}
	err := runSpec(fake, repoRootFixture, buildDirFixture(), "testbuild", t.TempDir(), "hunter-marksmanship", 5, identityTalentLayout)
	if err == nil {
		t.Fatal("runSpec with an untrustworthy sweep: want an error, got nil")
	}
	if !strings.Contains(err.Error(), "hunter-marksmanship") || !strings.Contains(err.Error(), "no trustworthy weights") {
		t.Errorf("err = %v, want it to name the spec and the untrustworthy weights", err)
	}
}

// TestRunSpecRetriesPrimaryStatWeightAndPublishesTheResolvedAnchor is
// the ranker-weights-anchor lane's own integration-level guard for
// item 3's retry rule: hunter-marksmanship's own primary stat
// (primary_stat.go) is agility. At the ordinary iteration count
// agility measures insignificant while the reference stat
// (ranged_attack_power) stays confidently significant throughout -
// this must NOT trip the pre-existing reference-stat retry/fallback
// (weights_reason stays empty) but must trip the separate primary-
// stat guard: one extra RunWeights call at
// weightsIterations*primaryStatRetryIterationsFactor, after which
// agility measures significant, so weights_low_confidence is false
// and the published scale-factor table anchors on agility
// (scale_reference_stat) with its own row never marked insignificant.
func TestRunSpecRetriesPrimaryStatWeightAndPublishesTheResolvedAnchor(t *testing.T) {
	const weightsIterations = 5
	fake := &fakeEngine{
		DefaultDPS: 500,
		WeightsFunc: func(req api.SimRequest) (map[string]api.StatWeight, float64, error) {
			reference := api.StatWeight{Stat: "ranged_attack_power", Weight: 1.0, Error: 0.01}
			agility := api.StatWeight{Stat: "agility", Weight: 1.8, Error: 1.5}
			if req.Iterations == weightsIterations*primaryStatRetryIterationsFactor {
				agility = api.StatWeight{Stat: "agility", Weight: 1.8, Error: 0.05}
			}
			return map[string]api.StatWeight{
				"ranged_attack_power": reference,
				"agility":             agility,
			}, 1.0, nil
		},
	}
	outDir := t.TempDir()
	if err := runSpec(fake, repoRootFixture, buildDirFixture(), "testbuild", outDir, "hunter-marksmanship", weightsIterations, identityTalentLayout); err != nil {
		t.Fatalf("runSpec: %v", err)
	}
	report := readSpecReportForTest(t, filepath.Join(outDir, "hunter-marksmanship.json"))
	if len(report.Bands) == 0 {
		t.Fatal("no bands published")
	}
	band := report.Bands[0]
	if band.WeightsReason != "" {
		t.Errorf("band weights_reason = %q, want \"\" (the reference stat was always significant)", band.WeightsReason)
	}
	if band.WeightsLowConfidence {
		t.Error("band weights_low_confidence = true, want false (the primary-stat retry resolved it)")
	}
	if band.ScaleReferenceStat != "agility" {
		t.Errorf("band scale_reference_stat = %q, want %q (hunter-marksmanship's own primary stat)", band.ScaleReferenceStat, "agility")
	}
	var agilityRow *weightRow
	for i := range band.Weights {
		if band.Weights[i].Stat == "agility" {
			agilityRow = &band.Weights[i]
		}
	}
	if agilityRow == nil {
		t.Fatal("no agility row published")
	}
	if agilityRow.Insignificant {
		t.Error("agility.Insignificant = true, want false (no primary stat is ever published as not significant)")
	}
	if agilityRow.ScaleFactor != 1.0 {
		t.Errorf("agility.ScaleFactor = %v, want 1.0 (it is the anchor)", agilityRow.ScaleFactor)
	}
	// Two RunWeights calls per sweep (each pass sweeps its ladder and its
	// geared character): the ordinary sweep, then the one primary-stat
	// retry - never a reference-stat retry (it was never insignificant)
	// and never a second primary-stat retry.
	if want := primaryRetrySweeps(weightsIterations); !slices.Equal(fake.WeightsIterationsSeen, want) {
		t.Fatalf("WeightsIterationsSeen = %v, want %v", fake.WeightsIterationsSeen, want)
	}
}

// primaryRetrySweeps is the RunWeights iteration counts of a run whose
// every sweep retries its primary stat once: two passes, each sweeping its
// ladder and its geared character.
func primaryRetrySweeps(weightsIterations int) []int {
	sweep := []int{weightsIterations, weightsIterations * primaryStatRetryIterationsFactor}
	return slices.Concat(sweep, sweep, sweep, sweep)
}

// TestRunSpecPublishesWeightsLowConfidenceWhenPrimaryStatRetryStill
// Fails is item 3's own fallback half: agility measures insignificant
// at every iteration count this fixture is asked for, so even after
// the one retry it is still not significant. The band must still
// publish agility as the anchor (never "not significant" on that row)
// but must carry weights_low_confidence=true as the honest signal
// that the underlying measurement never cleared its own noise floor.
func TestRunSpecPublishesWeightsLowConfidenceWhenPrimaryStatRetryStillFails(t *testing.T) {
	const weightsIterations = 5
	fake := &fakeEngine{
		DefaultDPS: 500,
		WeightsFunc: func(req api.SimRequest) (map[string]api.StatWeight, float64, error) {
			return map[string]api.StatWeight{
				"ranged_attack_power": {Stat: "ranged_attack_power", Weight: 1.0, Error: 0.01},
				"agility":             {Stat: "agility", Weight: 1.8, Error: 1.5},
			}, 1.0, nil
		},
	}
	outDir := t.TempDir()
	if err := runSpec(fake, repoRootFixture, buildDirFixture(), "testbuild", outDir, "hunter-marksmanship", weightsIterations, identityTalentLayout); err != nil {
		t.Fatalf("runSpec: %v", err)
	}
	report := readSpecReportForTest(t, filepath.Join(outDir, "hunter-marksmanship.json"))
	band := report.Bands[0]
	if !band.WeightsLowConfidence {
		t.Error("band weights_low_confidence = false, want true (agility never cleared its own error, even after the retry)")
	}
	if band.ScaleReferenceStat != "agility" {
		t.Errorf("band scale_reference_stat = %q, want %q (anchored anyway, per this lane's brief)", band.ScaleReferenceStat, "agility")
	}
	var agilityRow *weightRow
	for i := range band.Weights {
		if band.Weights[i].Stat == "agility" {
			agilityRow = &band.Weights[i]
		}
	}
	if agilityRow == nil {
		t.Fatal("no agility row published")
	}
	if agilityRow.Insignificant {
		t.Error("agility.Insignificant = true, want false (no primary stat is ever published as not significant, even at low confidence)")
	}
	// Exactly one retry per sweep - never more, however untrustworthy
	// the result stays.
	if want := primaryRetrySweeps(weightsIterations); !slices.Equal(fake.WeightsIterationsSeen, want) {
		t.Fatalf("WeightsIterationsSeen = %v, want %v", fake.WeightsIterationsSeen, want)
	}
}
