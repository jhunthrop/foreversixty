package main

import (
	"testing"
)

func TestParseGearOverride(t *testing.T) {
	for _, tc := range []struct {
		in   string
		want gearOverride
		ok   bool
	}{
		{"main_hand=12784", gearOverride{slot: "main_hand", itemID: 12784}, true},
		{"ranged=12651:664", gearOverride{slot: "ranged", itemID: 12651, enchantID: 664}, true},
		{"off_hand=0", gearOverride{slot: "off_hand"}, true},
		{"main_hand", gearOverride{}, false},
		{"=5", gearOverride{}, false},
		{"main_hand=x", gearOverride{}, false},
		{"ranged=5:y", gearOverride{}, false},
	} {
		got, err := parseGearOverride(tc.in)
		if (err == nil) != tc.ok {
			t.Errorf("parseGearOverride(%q) error = %v, want ok %v", tc.in, err, tc.ok)
			continue
		}
		if tc.ok && got != tc.want {
			t.Errorf("parseGearOverride(%q) = %+v, want %+v", tc.in, got, tc.want)
		}
	}
}

// A weave wears a two-hander over the band's dual wield: the main hand is
// replaced, the off hand emptied, every other slot untouched, and the band
// itself is not edited.
func TestBandWithGearReplacesAndEmptiesSlots(t *testing.T) {
	band := bisBand{Slots: []bisSlot{
		{Slot: "head", ItemID: 1},
		{Slot: "main_hand", ItemID: 2, EnchantID: 9},
		{Slot: "off_hand", ItemID: 3},
	}}
	worn := band.withGear([]gearOverride{{slot: "main_hand", itemID: 12784}, {slot: "off_hand"}})

	gear := worn.gear()
	if len(gear) != 2 || gear[0].ItemID != 1 || gear[1].Slot != "main_hand" || gear[1].ItemID != 12784 || gear[1].Enchant != 0 {
		t.Errorf("worn gear = %+v, want head 1 and main_hand 12784 with no enchant", gear)
	}
	if band.Slots[1].ItemID != 2 {
		t.Errorf("the band itself changed: %+v", band.Slots)
	}
}
