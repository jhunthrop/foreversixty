package main

import (
	"errors"
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"

	"github.com/jhunthrop/foreversixty/sim/api"
	"github.com/jhunthrop/foreversixty/sim/request"
	"github.com/jhunthrop/foreversixty/sim/specs"
	"github.com/wowsims/classic/sim/core/proto"
)

func TestTanksAreNotMeasuredAndHealersReportHealing(t *testing.T) {
	cases := map[string]struct {
		measured, healing bool
	}{
		"warrior-arms":        {true, false},
		"hunter-marksmanship": {true, false},
		"priest-holy":         {true, true},
		"warrior-protection":  {false, false},
		"druid-feral-bear":    {false, false},
	}
	for key, want := range cases {
		spec := specs.ByKey[key]
		if got := measured(spec); got != want.measured {
			t.Errorf("measured(%s) = %v, want %v", key, got, want.measured)
		}
		if got := healing(spec); got != want.healing {
			t.Errorf("healing(%s) = %v, want %v", key, got, want.healing)
		}
	}
}

func TestTheWeightsRequestWeighsOnlyTheReferenceStatAtSixty(t *testing.T) {
	spec := specs.ByKey["warrior-arms"]
	ch := api.CharacterSpec{Name: "x", Race: "human", Class: "warrior", Level: 60, Talents: "t"}
	req := weightsRequest(spec, ch, nil, 250, 7)
	if req.Weights == nil || !reflect.DeepEqual(req.Weights.Stats, []string{"attack_power"}) || req.Weights.Reference != "attack_power" {
		t.Fatalf("weights = %+v, want only attack_power as its own reference", req.Weights)
	}
	if req.Character.Level != 60 || req.Iterations != 250 || req.RandomSeed != 7 || req.Spec != "warrior-arms" {
		t.Fatalf("request = %+v", req)
	}
	if req.Encounter.TargetType != api.TargetTypeUnknown {
		t.Fatalf("target type %q: a raid boss grants no slaying bonus", req.Encounter.TargetType)
	}
	holy := weightsRequest(specs.ByKey["priest-holy"], api.CharacterSpec{Class: "priest", Level: 60}, nil, 250, 7)
	if holy.Iterations != 250*healIterationScale {
		t.Fatalf("a healer sweeps %d iterations, want %d: its healing figure is far noisier than a damage one", holy.Iterations, 250*healIterationScale)
	}
	mage := weightsRequest(specs.ByKey["mage-fire"], api.CharacterSpec{Class: "mage", Level: 60}, nil, 250, 7)
	if len(mage.Character.Buffs) == 0 {
		t.Fatal("the mage's class kit (Arcane Brilliance) is missing")
	}
	if mage.Character.DistanceFromTarget == 0 {
		t.Fatal("a caster stands out of melee range")
	}
}

// The hands' character is the bare band's (its gear, the class kit, no
// preset buffs), so its request must say bare: a level-60 request with no
// preset takes the raid preset's rank choices (request.PublishedPreset),
// and then ran the raid rotation's ranks on bare gear (Elemental went dry
// and measured about half its bare spell power figure).
func TestTheBareCharacterIsMeasuredUnderTheBarePresetAndTheRaidUnderTheRaids(t *testing.T) {
	spec := specs.ByKey["shaman-elemental"]
	ch := api.CharacterSpec{Class: "shaman", Level: 60}
	if got := weightsRequest(spec, ch, nil, 250, 7).Preset; got != request.BarePreset {
		t.Errorf("bare request preset = %q, want %q", got, request.BarePreset)
	}
	if got := weightsRequest(spec, ch, &request.ResolvedPreset{}, 250, 7).Preset; got != request.RaidPreset {
		t.Errorf("raid request preset = %q, want %q", got, request.RaidPreset)
	}
}

// fakeMeasurer returns canned figures by spec: the reference stat's per
// point and its error, then the weapon term and its error.
type fakeMeasurer map[string][4]float64

func (f fakeMeasurer) Measure(spec specs.Spec, _ api.SimRequest) (measurement, error) {
	v, ok := f[spec.Spec]
	if !ok {
		return measurement{}, errors.New("no figure")
	}
	return measurement{PerPoint: v[0], StdErr: v[1], Weapon: v[2], WeaponErr: v[3]}, nil
}

func (f fakeMeasurer) Plain(specs.Spec, api.SimRequest) (api.Estimate, error) {
	return api.Estimate{}, errors.New("no plain runs here")
}

func fakeCharacter(spec specs.Spec) (api.CharacterSpec, error) {
	return api.CharacterSpec{Name: "x", Race: "human", Class: spec.ClassSlug, Level: 60}, nil
}

func TestMeasureKeepsOnlyFiguresPositiveBeyondTheirError(t *testing.T) {
	m := fakeMeasurer{
		"warrior-arms": {0.4213, 0.01, 5.9, 0.1},
		"priest-holy":  {1.25, 0.05, 0, 0},
		"mage-fire":    {0.02, 0.05, 0, 0}, // inside its own error: noise, not a number
	}
	want := []string{"warrior-arms", "priest-holy", "mage-fire", "warrior-protection"}
	var picked []specs.Spec
	for _, key := range want {
		picked = append(picked, specs.ByKey[key])
	}
	got, skipped := measureAll(picked, fakeCharacter, nil, m, 100, 7)
	if len(got) != 2 {
		t.Fatalf("got %v, want warrior-arms and priest-holy only", got)
	}
	if !reflect.DeepEqual(got["warrior-arms"], entry{Reference: "attack_power", DPS: 0.4213, Healing: false, WeaponDPS: 5.9}) {
		t.Fatalf("warrior-arms = %+v", got["warrior-arms"])
	}
	if !reflect.DeepEqual(got["priest-holy"], entry{Reference: "healing_power", DPS: 1.25, Healing: true}) {
		t.Fatalf("priest-holy = %+v", got["priest-holy"])
	}
	if len(skipped) != 2 || !strings.Contains(strings.Join(skipped, "\n"), "mage-fire") || !strings.Contains(strings.Join(skipped, "\n"), "warrior-protection") {
		t.Fatalf("skipped = %v", skipped)
	}
}

func TestWriteMergesIntoTheExistingFileInSpecOrder(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "dps-per-point.json")
	if err := os.WriteFile(path, []byte(`{"warrior-arms": {"reference": "attack_power", "dps": 0.1, "healing": false}, "mage-fire": {"reference": "spell_power", "dps": 0.9, "healing": false}}`), 0o644); err != nil {
		t.Fatal(err)
	}
	err := writeMerged(path, map[string]entry{
		"warrior-arms": {Reference: "attack_power", DPS: 0.42134567, Healing: false},
		"priest-holy":  {Reference: "healing_power", DPS: 1.25, Healing: true},
	})
	if err != nil {
		t.Fatal(err)
	}
	b, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	want := "{\n" +
		`  "mage-fire": {"reference":"spell_power","dps":0.9,"healing":false,"weapon_dps":0},` + "\n" +
		`  "priest-holy": {"reference":"healing_power","dps":1.25,"healing":true,"weapon_dps":0},` + "\n" +
		`  "warrior-arms": {"reference":"attack_power","dps":0.4213,"healing":false,"weapon_dps":0}` + "\n" +
		"}\n"
	if string(b) != want {
		t.Fatalf("file =\n%s\nwant\n%s", b, want)
	}
}

func TestTheWeaponTermIsTheWeaponTheReferenceStatSwings(t *testing.T) {
	cases := map[string]proto.PseudoStat{
		"warrior-arms":        proto.PseudoStat_PseudoStatMainHandDps,
		"rogue-combat":        proto.PseudoStat_PseudoStatMainHandDps,
		"hunter-marksmanship": proto.PseudoStat_PseudoStatRangedDps,
		"hunter-survival":     proto.PseudoStat_PseudoStatMainHandDps,
		"mage-frost":          proto.PseudoStat_PseudoStatMainHandDps,
	}
	for key, want := range cases {
		if got := weaponPseudoStat(specs.ByKey[key]); got != want {
			t.Errorf("weaponPseudoStat(%s) = %v, want %v", key, got, want)
		}
	}
}

// Forever's druid deep dive (Blizzard, 2026-09-30): a form's auto attack
// "is now the same as the DPS of the Druid's equipped weapon", and "abilities
// that deal weapon damage likewise use these damage values" (Shred, Claw,
// Ravage). The cat keeps the weapon term the engine measures, like any melee.
func TestTheCatKeepsItsMeasuredWeaponTerm(t *testing.T) {
	m := fakeMeasurer{"druid-feral": {0.1, 0.001, 1.1, 0.001}}
	picked := []specs.Spec{specs.ByKey["druid-feral"]}
	got, _ := measureAll(picked, fakeCharacter, nil, m, 100, 7)
	if got["druid-feral"].WeaponDPS != 1.1 {
		t.Fatalf("raid entry = %+v, want the measured 1.1 per weapon DPS", got["druid-feral"])
	}
}

// Raid-first: the file carries the level 60 figures only. A carried file's
// leveling bands are dropped on the next write, and -bands is gone.
func TestOutputHasNoBands(t *testing.T) {
	path := filepath.Join(t.TempDir(), "dps-per-point.json")
	carried := `{"warrior-arms": {"reference":"attack_power","dps":0.2,"healing":false,"weapon_dps":3,` +
		`"bands":{"20":{"level":25,"dps":0.0385,"dps_error":0,"weapon_dps":0.5432,"weapon_dps_error":0.0007}}}}`
	if err := os.WriteFile(path, []byte(carried), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := writeMerged(path, map[string]entry{"mage-frost": {Reference: "spell_power", DPS: 0.4824}}); err != nil {
		t.Fatal(err)
	}
	b, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	if strings.Contains(string(b), `"bands"`) {
		t.Fatalf("file still carries bands:\n%s", b)
	}
	if err := run([]string{"-bands", "20"}); err == nil || !strings.Contains(err.Error(), "-bands") {
		t.Fatalf("run(-bands 20) = %v, want the retired flag rejected", err)
	}
}
