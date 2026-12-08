package main

import (
	"strings"
	"testing"
)

// The Survival weave's shape (2026-12-07): two one-handers outscore the
// best two-hander as a pair, so pick() keeps the two-hander out of the main
// hand, yet the sim measures the two-hander higher.
func weaveHandsPool() map[string][]scored {
	pool := []scored{
		{candidate: candidate{ID: 1728, Name: "Teebu's Blazing Longsword", ClassID: itemClassWeapon, Slots: []string{"main_hand"}}, Score: 10},
		{candidate: candidate{ID: 250618, Name: "Bagh Nakh", ClassID: itemClassWeapon, Slots: []string{"main_hand"}}, Score: 9},
		{candidate: candidate{ID: 12784, Name: "Arcanite Reaper", ClassID: itemClassWeapon, TwoHand: true, Slots: []string{"main_hand"}}, Score: 15},
	}
	return candidatesBySlot(pool)
}

const (
	dualWieldGear = "main_hand=1728;off_hand=250618;"
	twoHanderGear = "main_hand=12784;"
)

func TestTheHeadToHeadSimsTheTwoHanderTheShortlistDropped(t *testing.T) {
	bySlot := weaveHandsPool()
	if twoHandBeatsPair(bySlot) {
		t.Fatal("fixture: the pair must outscore the two-hander, as on the weave band")
	}
	picks := pick("hunter-survival", bySlot)
	if got := picks["main_hand"].Item; got == nil || got.TwoHand {
		t.Fatalf("fixture: pick() main hand %v, want the score-picked one-hander", got)
	}

	engine := &fakeEngine{DPSByGear: map[string]float64{dualWieldGear: 1032.8, twoHanderGear: 1063.5}, DefaultStdErr: 2}
	spec := specInfo{Spec: "hunter-survival", ClassSlug: "hunter"}
	got, notes := rankWeaponHands(engine, spec, true, "night-elf", 60, "", picks, bySlot)
	if mh := got["main_hand"].Item; mh == nil || mh.ID != 12784 || mh.MeasuredDPS != 1063.5 {
		t.Fatalf("main hand %+v, want Arcanite Reaper measured at 1063.5 (notes %v)", mh, notes)
	}
	if got["off_hand"].Item != nil {
		t.Errorf("off hand %v beside a two-hander, want empty", got["off_hand"].Item)
	}
	if ru := got["main_hand"].RunnerUp; ru == nil || ru.ID != 1728 {
		t.Errorf("runner-up %v, want the dual-wield main hand it beat", ru)
	}
	if !containsCall(engine.Calls, twoHanderGear) || !containsCall(engine.Calls, dualWieldGear) {
		t.Errorf("sims %v, want both the pair and the two-hander", engine.Calls)
	}
}

func TestTheHeadToHeadKeepsTheSetInsideTheError(t *testing.T) {
	bySlot := weaveHandsPool()
	picks := pick("hunter-survival", bySlot)
	engine := &fakeEngine{DPSByGear: map[string]float64{dualWieldGear: 1000, twoHanderGear: 1002}, DefaultStdErr: 2}
	got, notes := rankWeaponHands(engine, specInfo{Spec: "hunter-survival", ClassSlug: "hunter"}, true, "orc", 60, "", picks, bySlot)
	if got["main_hand"].Item.ID != 1728 || got["off_hand"].Item == nil {
		t.Fatalf("a two-hander inside the error replaced the pair: %v", got["main_hand"].Item)
	}
	if len(notes) != 1 || !strings.Contains(notes[0], "kept") {
		t.Errorf("notes %v, want one 'kept' line", notes)
	}
}

// The other direction: a score-picked two-hander loses to the pair the sim
// prefers.
func TestTheHeadToHeadCanReturnToDualWield(t *testing.T) {
	bySlot := weaveHandsPool()
	reaper := bySlot["main_hand"][0]
	if !reaper.TwoHand {
		t.Fatalf("fixture: %v is not the best-scored entry", reaper.Name)
	}
	picks := withMainHand("hunter-survival", bySlot, pick("hunter-survival", bySlot), slotPick{Item: &reaper})
	engine := &fakeEngine{DPSByGear: map[string]float64{dualWieldGear: 1100, twoHanderGear: 1000}, DefaultStdErr: 2}
	got, _ := rankWeaponHands(engine, specInfo{Spec: "hunter-survival", ClassSlug: "hunter"}, true, "orc", 60, "", picks, bySlot)
	if got["main_hand"].Item.ID != 1728 || got["off_hand"].Item == nil || got["off_hand"].Item.ID != 250618 {
		t.Fatalf("hands %v + %v, want the pair", got["main_hand"].Item, got["off_hand"].Item)
	}
}

// A spec that does not dual wield (Enhancement under the owner's rule, Arms)
// already settles a two-hander against a one-hander by sim; the head-to-head
// runs nothing for it.
func TestTheHeadToHeadIsForDualWieldersOnly(t *testing.T) {
	bySlot := weaveHandsPool()
	picks := pick("shaman-enhancement", bySlot)
	engine := &fakeEngine{DefaultDPS: 1000}
	rankWeaponHands(engine, specInfo{Spec: "shaman-enhancement", ClassSlug: "shaman"}, false, "orc", 60, "", picks, bySlot)
	if len(engine.Calls) != 0 {
		t.Errorf("sims %v for a spec that does not dual wield, want none", engine.Calls)
	}
}

func containsCall(calls []string, key string) bool {
	for _, c := range calls {
		if c == key {
			return true
		}
	}
	return false
}
