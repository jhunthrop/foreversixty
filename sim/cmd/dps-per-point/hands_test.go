package main

import (
	"errors"
	"math"
	"os"
	"path/filepath"
	"reflect"
	"strconv"
	"strings"
	"testing"

	"github.com/jhunthrop/foreversixty/sim/api"
	"github.com/jhunthrop/foreversixty/sim/specs"
)

// The real case (2026-12-10): a level 60 Arms warrior's band character measured 378.4 DPS with
// High Warlord's Greatsword and 253.3 with Axe of the Deep Woods and Frostbite, +125.1, where the
// addon's single main-hand term said +96.0; and a Fury warrior's off hand measured 0.70 DPS per
// off-hand weapon DPS, which the addon counted as nothing.

// handsMeasurer answers by the character's hands: the main hand's item id picks the canned
// figures (reference per point, main-hand term, off-hand term) and the plain DPS.
type handsMeasurer map[int]struct {
	perPoint, main, off, dps float64
}

func mainHandOf(ch api.CharacterSpec) int {
	for _, slot := range ch.Gear {
		if slot.Slot == "main_hand" {
			return slot.ItemID
		}
	}
	return 0
}

func (h handsMeasurer) Measure(_ specs.Spec, req api.SimRequest) (measurement, error) {
	v, ok := h[mainHandOf(req.Character)]
	if !ok {
		return measurement{}, errors.New("no figure")
	}
	return measurement{PerPoint: v.perPoint, StdErr: 0.0001, Weapon: v.main, WeaponErr: 0.002,
		OffHand: v.off, OffHandErr: 0.001}, nil
}

func (h handsMeasurer) Plain(_ specs.Spec, req api.SimRequest) (api.Estimate, error) {
	if req.Weights != nil {
		return api.Estimate{}, errors.New("a plain run weighs nothing")
	}
	v, ok := h[mainHandOf(req.Character)]
	if !ok {
		return api.Estimate{}, errors.New("no figure")
	}
	return api.Estimate{Mean: v.dps, Error: 0.3}, nil
}

const (
	blackblade = 12592 // a two-hander
	persuader  = 22384 // a one-hander
	felstriker = 12590 // a one-hander
	shield     = 12602
	dagger     = 14555
)

// writeHandsFixture writes a build directory whose warrior and rogue bands pick these hands at
// band 60: Arms a two-hander, Fury a pair, Protection a one-hander and a shield, Combat two daggers.
func writeHandsFixture(t *testing.T) string {
	t.Helper()
	dir := t.TempDir()
	band := func(main, off int) string {
		slots := `{"slot":"main_hand","item_id":` + strconv.Itoa(main) + `}`
		if off != 0 {
			slots += `,{"slot":"off_hand","item_id":` + strconv.Itoa(off) + `}`
		}
		return `{"bands":[{"band":60,"preset":"bare","faction":"alliance","race":"human","slots":[` + slots + `]}]}`
	}
	files := map[string]string{
		"bis/warrior-arms.json":       band(blackblade, 0),
		"bis/warrior-fury.json":       band(persuader, felstriker),
		"bis/warrior-protection.json": band(persuader, shield),
		"bis/rogue-combat.json":       band(dagger, dagger),
		"items/warrior.json": `{"items":[` +
			`{"id":12592,"inventory_type":17,"dps":59.43,"stats":{}},` +
			`{"id":22384,"inventory_type":13,"dps":45.71,"stats":{"hit":10,"crit":14}},` +
			`{"id":12590,"inventory_type":13,"dps":45.59,"stats":{}},` +
			`{"id":12602,"inventory_type":14,"dps":0,"stats":{"stamina":10}}]}`,
		"items/rogue.json": `{"items":[{"id":14555,"inventory_type":13,"dps":40.1,"stats":{"agility":5}}]}`,
	}
	for name, body := range files {
		path := filepath.Join(dir, name)
		if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(body), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	return dir
}

func TestTheHandReferencesAreTheClasssOwnBandPicksOfEachHandType(t *testing.T) {
	dir := writeHandsFixture(t)
	arms, ok, err := handRefsFor(dir, specs.ByKey["warrior-arms"], 60)
	if err != nil || !ok {
		t.Fatalf("arms: ok %v, err %v", ok, err)
	}
	want := handRefs{
		TwoHand:  handRef{ItemID: blackblade, WeaponDPS: 59.43, Stats: map[string]float64{}},
		MainHand: handRef{ItemID: persuader, WeaponDPS: 45.71, Stats: map[string]float64{"hit": 10, "crit": 14}},
		OffHand:  handRef{ItemID: felstriker, WeaponDPS: 45.59, Stats: map[string]float64{}},
	}
	if !reflect.DeepEqual(arms, want) {
		t.Fatalf("arms references =\n%+v\nwant its own two-hander and Fury's pair\n%+v", arms, want)
	}
	fury, ok, err := handRefsFor(dir, specs.ByKey["warrior-fury"], 60)
	if err != nil || !ok || !reflect.DeepEqual(fury, want) {
		t.Fatalf("fury references = %+v (ok %v, err %v), want its own pair and Arms' two-hander", fury, ok, err)
	}
	if _, ok, err := handRefsFor(dir, specs.ByKey["rogue-combat"], 60); ok || err != nil {
		t.Fatalf("a rogue has no two-hander to measure against: ok %v, err %v", ok, err)
	}
}

func TestOnlyAMeleeAttackPowerSpecMeasuresItsHands(t *testing.T) {
	for key, want := range map[string]bool{
		"warrior-fury": true, "warrior-arms": true, "hunter-survival": true,
		"hunter-marksmanship": false, "mage-fire": false, "priest-holy": false, "warrior-protection": false,
	} {
		if got := measuresHands(specs.ByKey[key]); got != want {
			t.Errorf("measuresHands(%s) = %v, want %v", key, got, want)
		}
	}
}

func TestTheEntryCarriesBothHandTypesTermsAndTheMeasuredGapBetweenThem(t *testing.T) {
	dir := writeHandsFixture(t)
	m := handsMeasurer{
		blackblade: {perPoint: 0.129, main: 2.3399, dps: 316.7},
		persuader:  {perPoint: 0.1178, main: 1.8271, off: 0.3564, dps: 274.8},
	}
	characterFor := func(spec specs.Spec) (api.CharacterSpec, error) {
		return api.CharacterSpec{Class: spec.ClassSlug, Level: level,
			Gear: []api.GearSlot{{Slot: "head", ItemID: 1}, {Slot: "main_hand", ItemID: blackblade}}}, nil
	}
	refsFor := func(spec specs.Spec) (handRefs, bool, error) {
		return handRefsFor(dir, spec, level)
	}
	measuredSpecs := map[string]entry{
		"warrior-arms": {Reference: "attack_power", DPS: 0.13},
		"mage-frost":   {Reference: "spell_power", DPS: 0.5},
	}
	picked := []specs.Spec{specs.ByKey["warrior-arms"], specs.ByKey["mage-frost"]}
	got, skipped := addHands(measuredSpecs, picked, characterFor, refsFor, m, 100, 7)
	if len(skipped) != 0 {
		t.Fatalf("skipped %v", skipped)
	}
	if measuredSpecs["warrior-arms"].Hands != nil {
		t.Fatal("addHands changed its input")
	}
	if got["mage-frost"].Hands != nil {
		t.Fatal("a caster carries hands")
	}
	hands := got["warrior-arms"].Hands
	if hands == nil {
		t.Fatal("warrior-arms carries no hands")
	}
	if hands.TwoHand != 2.3399 || hands.MainHand != 1.8271 || hands.OffHand != 0.3564 {
		t.Fatalf("terms = %+v, want the two-hander's on the two-hand character and the pair's on the pair's", hands)
	}
	if math.Abs(hands.Gap-41.9) > 1e-9 || math.Abs(hands.GapError-math.Sqrt(0.18)) > 1e-9 {
		t.Fatalf("gap = %v ± %v, want 316.7 - 274.8 = 41.9 ± sqrt(0.3² + 0.3²)", hands.Gap, hands.GapError)
	}
	if hands.References.MainHand.ItemID != persuader {
		t.Fatalf("references = %+v", hands.References)
	}
}

func TestTheOffHandIsWeighedOnlyWhenTheCharacterHoldsOne(t *testing.T) {
	pair := api.CharacterSpec{Gear: []api.GearSlot{{Slot: "main_hand", ItemID: 1}, {Slot: "off_hand", ItemID: 2}}}
	two := api.CharacterSpec{Gear: []api.GearSlot{{Slot: "main_hand", ItemID: 1}}}
	if !holdsOffHand(pair) || holdsOffHand(two) {
		t.Fatal("holdsOffHand reads the off_hand slot")
	}
}

func TestWriteRoundsTheHands(t *testing.T) {
	path := filepath.Join(t.TempDir(), "dps-per-point.json")
	err := writeMerged(path, map[string]entry{
		"warrior-arms": {Reference: "attack_power", DPS: 0.13, WeaponDPS: 2.34, Hands: &handsEntry{
			TwoHand: 2.339912, MainHand: 1.827123, OffHand: 0.356441, Gap: 41.912345, GapError: 0.424264,
			References: handRefs{TwoHand: handRef{ItemID: blackblade, WeaponDPS: 59.43}},
		}},
	})
	if err != nil {
		t.Fatal(err)
	}
	b, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	for _, want := range []string{`"two_hand_weapon_dps":2.3399`, `"main_hand_weapon_dps":1.8271`,
		`"off_hand_weapon_dps":0.3564`, `"gap":41.9123`, `"gap_error":0.4243`, `"two_hand":{"item_id":12592,"weapon_dps":59.43}`} {
		if !strings.Contains(string(b), want) {
			t.Errorf("file lacks %s:\n%s", want, b)
		}
	}
}
