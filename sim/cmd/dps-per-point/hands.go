package main

// The hands (2026-12-10). A dual-wield class compares a two-hander with a pair of one-handers, and
// one weapon term measured on whatever the band wears cannot price that: an Arms warrior's band
// character measured 378.4 DPS with High Warlord's Greatsword and 253.3 with Axe of the Deep Woods
// and Frostbite (+125.1), where the addon's main-hand term said +96.0, and a Fury warrior's off
// hand, measured at 0.70 DPS per off-hand weapon DPS, counted as nothing. So a melee
// attack-power spec whose class picks both hand types is measured twice more at level 60: on its
// bare character (the raid build in the level 60 bare BiS set) holding the class's own two-hander pick, and holding the class's own pair. Each
// character's weapon terms price its own hand type, and the gap between the two characters' plain
// DPS, with the reference weapons beside it, lets the addon price a swap from one type to the other
// through its own scores (the reference weapons' stats are valued the way it values everything).

import (
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"os"
	"path/filepath"

	"github.com/jhunthrop/foreversixty/sim/api"
	"github.com/jhunthrop/foreversixty/sim/specs"
)

// plainIterationScale multiplies the sweep's iterations for the two plain runs a gap is the
// difference of: a gap is two means, each carrying its own error.
const plainIterationScale = 8

// The client's inventory types of the hand items (ItemDisplayInfo's InventoryType).
const (
	inventoryOneHand  = 13
	inventoryTwoHand  = 17
	inventoryMainHand = 21
	inventoryOffHand  = 22
)

// handRef is one reference weapon: its item, its own DPS and its stats in the site's names, which
// are the addon's, so the addon scores it as it scores any weapon.
type handRef struct {
	ItemID    int                `json:"item_id"`
	WeaponDPS float64            `json:"weapon_dps"`
	Stats     map[string]float64 `json:"stats,omitempty"`
}

// handRefs are the weapons a band's hands are measured with: a two-hander and a pair.
type handRefs struct {
	TwoHand  handRef `json:"two_hand"`
	MainHand handRef `json:"main_hand"`
	OffHand  handRef `json:"off_hand"`
}

// handsEntry is one band's hands: DPS per +1 weapon DPS of a two-hander (on the two-hand
// character), of a pair's main hand and its off hand (on the pair's), and the gap, the two-hand
// character's plain DPS minus the pair's, each with its standard error.
type handsEntry struct {
	TwoHand       float64  `json:"two_hand_weapon_dps"`
	TwoHandError  float64  `json:"two_hand_weapon_dps_error"`
	MainHand      float64  `json:"main_hand_weapon_dps"`
	MainHandError float64  `json:"main_hand_weapon_dps_error"`
	OffHand       float64  `json:"off_hand_weapon_dps"`
	OffHandError  float64  `json:"off_hand_weapon_dps_error"`
	Gap           float64  `json:"gap"`
	GapError      float64  `json:"gap_error"`
	References    handRefs `json:"references"`
}

// rounded is h with every figure at `round`'s precision (the references are data, kept as read).
func (h *handsEntry) rounded(round func(float64) float64) *handsEntry {
	if h == nil {
		return nil
	}
	out := *h
	out.TwoHand, out.TwoHandError = round(h.TwoHand), round(h.TwoHandError)
	out.MainHand, out.MainHandError = round(h.MainHand), round(h.MainHandError)
	out.OffHand, out.OffHandError = round(h.OffHand), round(h.OffHandError)
	out.Gap, out.GapError = round(h.Gap), round(h.GapError)
	return &out
}

// measuresHands is true for a melee spec whose reference stat is attack power: its weapons are its
// hands. Whether its class picks both hand types is the references' to say (handRefsFor).
func measuresHands(spec specs.Spec) bool {
	return measured(spec) && spec.ReferenceStat == "attack_power"
}

// holdsOffHand is true when the character has an off-hand slot filled: its off hand is weighed.
func holdsOffHand(ch api.CharacterSpec) bool {
	for _, slot := range ch.Gear {
		if slot.Slot == "off_hand" && slot.ItemID != 0 {
			return true
		}
	}
	return false
}

// withHands is ch holding main in the main hand and off (0: nothing) in the off hand.
func withHands(ch api.CharacterSpec, main, off int) api.CharacterSpec {
	gear := make([]api.GearSlot, 0, len(ch.Gear)+1)
	for _, slot := range ch.Gear {
		if slot.Slot != "main_hand" && slot.Slot != "off_hand" {
			gear = append(gear, slot)
		}
	}
	gear = append(gear, api.GearSlot{Slot: "main_hand", ItemID: main})
	if off != 0 {
		gear = append(gear, api.GearSlot{Slot: "off_hand", ItemID: off})
	}
	ch.Gear = gear
	return ch
}

// itemRecord is the part of data/builds/<build>/items/<class>.json a reference weapon needs.
type itemRecord struct {
	ID            int                `json:"id"`
	InventoryType int                `json:"inventory_type"`
	DPS           float64            `json:"dps"`
	Stats         map[string]float64 `json:"stats"`
}

// loadClassItems is the class's item file by id.
func loadClassItems(buildDir, classSlug string) (map[int]itemRecord, error) {
	path := filepath.Join(buildDir, "items", classSlug+".json")
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	var f struct {
		Items []itemRecord `json:"items"`
	}
	if err := json.Unmarshal(b, &f); err != nil {
		return nil, fmt.Errorf("decoding %s: %w", path, err)
	}
	out := make(map[int]itemRecord, len(f.Items))
	for _, item := range f.Items {
		if _, seen := out[item.ID]; !seen {
			out[item.ID] = item
		}
	}
	return out, nil
}

func (r itemRecord) ref() handRef {
	stats := r.Stats
	if stats == nil {
		stats = map[string]float64{}
	}
	return handRef{ItemID: r.ID, WeaponDPS: r.DPS, Stats: stats}
}

func oneHandWeapon(r itemRecord, hand string) bool {
	switch r.InventoryType {
	case inventoryOneHand:
		return true
	case inventoryMainHand:
		return hand == "main_hand"
	case inventoryOffHand:
		return hand == "off_hand"
	}
	return false
}

// bandHands is a band's main-hand and off-hand picks (0: none).
func bandHands(b bisBand) (main, off int) {
	for _, s := range b.Slots {
		switch s.Slot {
		case "main_hand":
			main = s.ItemID
		case "off_hand":
			off = s.ItemID
		}
	}
	return main, off
}

// handRefsFor is band's reference weapons for spec: the two-hander and the pair its class picks at
// that band in the bare preset, the spec's own first and then its class's other specs' in
// sim/specs order. false when the class picks only one hand type there (a rogue, a shaman).
func handRefsFor(buildDir string, spec specs.Spec, band int) (handRefs, bool, error) {
	items, err := loadClassItems(buildDir, spec.ClassSlug)
	if err != nil {
		return handRefs{}, false, err
	}
	candidates := []specs.Spec{spec}
	for _, other := range specs.All {
		if other.ClassSlug == spec.ClassSlug && other.Spec != spec.Spec {
			candidates = append(candidates, other)
		}
	}
	var refs handRefs
	var haveTwo, havePair bool
	for _, candidate := range candidates {
		b, err := loadBand(buildDir, candidate.Spec, band, barePreset)
		var missing bandMissing
		if errors.Is(err, os.ErrNotExist) || errors.As(err, &missing) {
			// A spec of the class with no such band is no reference.
			continue
		}
		if err != nil {
			return handRefs{}, false, err
		}
		main, off := bandHands(b)
		mainItem, mainKnown := items[main]
		offItem, offKnown := items[off]
		switch {
		case !haveTwo && mainKnown && mainItem.InventoryType == inventoryTwoHand:
			refs.TwoHand, haveTwo = mainItem.ref(), true
		case !havePair && mainKnown && offKnown && oneHandWeapon(mainItem, "main_hand") &&
			oneHandWeapon(offItem, "off_hand"):
			refs.MainHand, refs.OffHand, havePair = mainItem.ref(), offItem.ref(), true
		}
	}
	return refs, haveTwo && havePair, nil
}

// plainRequest is the band character's plain run: weightsRequest's character, kit and encounter,
// weighing nothing, at plainIterationScale times the sweep's iterations.
func plainRequest(spec specs.Spec, ch api.CharacterSpec, iterations int, seed int64) api.SimRequest {
	req := weightsRequest(spec, ch, nil, iterations*plainIterationScale, seed)
	req.Weights = nil
	return req
}

// measureHands is ch's band measured holding refs' two-hander and refs' pair.
func measureHands(spec specs.Spec, ch api.CharacterSpec, refs handRefs, m measurer, iterations int,
	seed int64) (*handsEntry, error) {
	two := withHands(ch, refs.TwoHand.ItemID, 0)
	pair := withHands(ch, refs.MainHand.ItemID, refs.OffHand.ItemID)
	twoTerms, err := m.Measure(spec, weightsRequest(spec, two, nil, iterations, seed))
	if err != nil {
		return nil, fmt.Errorf("the two-hand character: %w", err)
	}
	pairTerms, err := m.Measure(spec, weightsRequest(spec, pair, nil, iterations, seed))
	if err != nil {
		return nil, fmt.Errorf("the pair's character: %w", err)
	}
	twoDPS, err := m.Plain(spec, plainRequest(spec, two, iterations, seed))
	if err != nil {
		return nil, fmt.Errorf("the two-hand character's plain run: %w", err)
	}
	pairDPS, err := m.Plain(spec, plainRequest(spec, pair, iterations, seed))
	if err != nil {
		return nil, fmt.Errorf("the pair's plain run: %w", err)
	}
	return &handsEntry{
		TwoHand: trustedWeapon(twoTerms), TwoHandError: twoTerms.WeaponErr,
		MainHand: trustedWeapon(pairTerms), MainHandError: pairTerms.WeaponErr,
		OffHand: trustedOffHand(pairTerms), OffHandError: pairTerms.OffHandErr,
		Gap:        twoDPS.Mean - pairDPS.Mean,
		GapError:   math.Hypot(twoDPS.Error, pairDPS.Error),
		References: refs,
	}, nil
}

// trustedOffHand is trustedWeapon for the off hand.
func trustedOffHand(m measurement) float64 {
	if m.OffHand > m.OffHandErr {
		return m.OffHand
	}
	return 0
}
