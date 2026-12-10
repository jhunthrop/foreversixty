package main

import "testing"

// The Fury shape (warrior-fury band 60, 1.60.1.71309): the head-to-head kept a pair of
// one-handers, yet the main hand's alternatives led with two-handers at +0.00 DPS (Grand
// Marshal's Claymore, High Warlord's Greatsword), so the page and the addon offered a two-hander
// to a dual wielder. A two-hander is not one hand of a pair: a dual wielder's main-hand
// alternatives and source re-picks keep the pick's own hand type.
func furyHandsPool() map[string][]scored {
	pool := []scored{
		{candidate: candidate{ID: 234542, Name: "High Warlord's Greatsword", ClassID: itemClassWeapon, TwoHand: true, Slots: []string{"main_hand"}}, Score: 20},
		{candidate: candidate{ID: 22384, Name: "Persuader", ClassID: itemClassWeapon, Slots: []string{"main_hand"}}, Score: 12},
		{candidate: candidate{ID: 1728, Name: "Teebu's Blazing Longsword", ClassID: itemClassWeapon, Slots: []string{"main_hand"}}, Score: 11},
		{candidate: candidate{ID: 12590, Name: "Felstriker", ClassID: itemClassWeapon, Slots: []string{"main_hand"}}, Score: 10},
	}
	return candidatesBySlot(pool)
}

func pairPicks(bySlot map[string][]scored) map[string]slotPick {
	persuader := bySlot["main_hand"][1]
	return withMainHand("warrior-fury", bySlot, pick("warrior-fury", bySlot), slotPick{Item: &persuader})
}

func TestADualWieldersMainHandAlternativesKeepThePair(t *testing.T) {
	bySlot := furyHandsPool()
	picks := pairPicks(bySlot)
	pk := picks["main_hand"]
	if pk.Item == nil || pk.Item.ID != 22384 || picks["off_hand"].Item == nil {
		t.Fatalf("fixture: hands %v + %v, want Persuader and an off hand", pk.Item, picks["off_hand"].Item)
	}
	pool := mainHandPool("warrior-fury", "main_hand", bySlot["main_hand"], pk.Item)
	alts := buildAlternatives(pk, "main_hand", pool, picks, 0.15, nil, 1000)
	for _, a := range alts {
		if a.ItemID == 234542 {
			t.Fatalf("alternatives %+v offer a two-hander beside a dual-wield pick", alts)
		}
	}
	// Teebu's is the off hand beside it (the pair-mate rule), so Felstriker is what is left.
	if len(alts) == 0 || alts[0].ItemID != 12590 {
		t.Errorf("alternatives %+v, want Felstriker first", alts)
	}
}

func TestADualWieldersSourceRepicksKeepThePair(t *testing.T) {
	bySlot := furyHandsPool()
	picks := pairPicks(bySlot)
	for _, c := range rankedPool("warrior-fury", "main_hand", bySlot, picks["main_hand"].Item) {
		if c.TwoHand {
			t.Fatalf("the main hand's re-pick pool offers %s beside a dual-wield pick", c.Name)
		}
	}
}

func TestATwoHanderWonByTheHeadToHeadKeepsTwoHanders(t *testing.T) {
	bySlot := furyHandsPool()
	greatsword := bySlot["main_hand"][0]
	pool := mainHandPool("warrior-fury", "main_hand", bySlot["main_hand"], &greatsword)
	for _, c := range pool {
		if !c.TwoHand {
			t.Fatalf("a two-hander pick's pool offers the one-hander %s, half a pair", c.Name)
		}
	}
}

func TestASpecThatDoesNotDualWieldKeepsBothHandTypes(t *testing.T) {
	bySlot := furyHandsPool()
	persuader := bySlot["main_hand"][1]
	pool := mainHandPool("paladin-retribution", "main_hand", bySlot["main_hand"], &persuader)
	if len(pool) != len(bySlot["main_hand"]) {
		t.Errorf("pool %d of %d: a one-hander and shield against a two-hander is a real choice there", len(pool), len(bySlot["main_hand"]))
	}
}
