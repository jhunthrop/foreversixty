package main

import (
	"fmt"
	"math"
	"sort"
)

// The hands head-to-head. A dual-wielder (leveling.DualWieldSpecs) whose
// class can also wear a two-hander chooses between the two by score alone in
// pick() (twoHandBeatsPair), and every later pass keeps a two-hander out of
// its main hand (rankSlotWithEffects, set completion). Score has no term for
// what a rotation does with one big swing against two small ones, so a
// two-hander the sim prefers never reached a sim at all: the Survival weave
// published Teebu's Blazing Longsword and Bagh Nakh while Arcanite Reaper
// measured 3% higher on the same set (2026-12-07). rankWeaponHands sims the
// best two-handers against the best dual-wield pairs on the same set, and the
// other hand type replaces the current one when it measures higher beyond
// the two runs' combined error.

// weaponHandsTopN is how many of each hand type the head-to-head sims: the
// best by score, plus two-handers whose proc the engine implements (score
// cannot see one), up to the same count again.
const weaponHandsTopN = 3

// weaponHandsIterations is each head-to-head run's count: enough that a 1%
// difference clears the runs' error at band 60, unlike the 100-iteration
// effect tournament.
const weaponHandsIterations = 1000

// handsTrial is one weapon choice worn on the band's set.
type handsTrial struct {
	picks  map[string]slotPick
	twoH   bool
	label  string
	dps    float64
	stdErr float64
}

// weaponHandsApplies reports whether spec chooses between hand types: a
// dual-wielder with both a two-hander and a one-hander in its main-hand pool.
func weaponHandsApplies(dualWield bool, mainHand []scored) bool {
	if !dualWield {
		return false
	}
	var oneH, twoH bool
	for _, c := range mainHand {
		oneH = oneH || !c.TwoHand
		twoH = twoH || c.TwoHand
	}
	return oneH && twoH
}

// handsShortlist is the head-to-head's main hands of one type: the top
// weaponHandsTopN by score, then up to weaponHandsTopN more whose effect the
// engine implements. The main-hand list arrives best score first.
func handsShortlist(mainHand []scored, twoHand bool) []scored {
	var byScore, byEffect []scored
	for _, c := range mainHand {
		if c.TwoHand != twoHand {
			continue
		}
		switch {
		case len(byScore) < weaponHandsTopN:
			byScore = append(byScore, c)
		case len(byEffect) < weaponHandsTopN && hasImplementedEffect(c.candidate):
			byEffect = append(byEffect, c)
		}
	}
	return append(byScore, byEffect...)
}

// handsTrials is every set the head-to-head sims: the current set first (the
// best of its hand type the earlier passes found), then each shortlisted
// main hand of the other type worn with the off hand it would get
// (withMainHand: a two-hander empties it, a one-hander beside the emptied
// off hand gets its best partner).
func handsTrials(spec string, bySlot map[string][]scored, picks map[string]slotPick) []handsTrial {
	current := picks["main_hand"].Item
	trials := []handsTrial{{picks: picks, twoH: current.TwoHand, label: current.Name}}
	for _, c := range handsShortlist(bySlot["main_hand"], !current.TwoHand) {
		item := c
		trials = append(trials, handsTrial{
			picks: withMainHand(spec, bySlot, picks, slotPick{Item: &item}),
			twoH:  item.TwoHand,
			label: item.Name,
		})
	}
	return trials
}

// rankWeaponHands is the head-to-head (this file's doc). Within the current
// hand type the set is left as the earlier passes chose it; only the other
// type can replace it, and only beyond error.
func rankWeaponHands(runner engineRunner, spec specInfo, dualWield bool, race string, level int, talents string, picks map[string]slotPick, bySlot map[string][]scored) (map[string]slotPick, []string) {
	current := picks["main_hand"].Item
	if current == nil || !weaponHandsApplies(dualWield, bySlot["main_hand"]) {
		return picks, nil
	}
	var measured []handsTrial
	var notes []string
	for _, tr := range handsTrials(spec.Spec, bySlot, picks) {
		ch := bandCharacter("weapon-hands", race, spec.ClassSlug, spec.Spec, level, talents, buildGear(tr.picks))
		dps, stdErr, err := runner.RunPlainDPSWithError(plainRequest(spec, ch, weaponHandsIterations, verifySeed))
		if err != nil {
			notes = append(notes, fmt.Sprintf("weapon hands: %s: %v", tr.label, err))
			continue
		}
		tr.dps, tr.stdErr = dps, stdErr
		measured = append(measured, tr)
	}
	if len(measured) == 0 || measured[0].picks["main_hand"].Item.ID != current.ID {
		return picks, notes // the current set did not measure: nothing to compare against
	}
	base := measured[0]
	best := bestOfOtherHands(measured, base.twoH)
	if best == nil {
		return picks, notes
	}
	if best.dps-base.dps <= math.Hypot(best.stdErr, base.stdErr) {
		notes = append(notes, fmt.Sprintf("weapon hands: kept %s (%.1f); best %s %s %.1f", base.label, base.dps, handsName(best.twoH), best.label, best.dps))
		return picks, notes
	}
	out := clonePicksMap(best.picks)
	winner := *out["main_hand"].Item
	winner.MeasuredDPS = best.dps
	loser := *current
	loser.MeasuredDPS = base.dps
	out["main_hand"] = slotPick{Item: &winner, RunnerUp: &loser}
	notes = append(notes, fmt.Sprintf("weapon hands: %s %s (%.1f +/- %.1f) beats %s %s (%.1f +/- %.1f)",
		handsName(best.twoH), best.label, best.dps, best.stdErr, handsName(base.twoH), base.label, base.dps, base.stdErr))
	return out, notes
}

// bestOfOtherHands is the highest-measuring trial of the other hand type.
func bestOfOtherHands(measured []handsTrial, twoH bool) *handsTrial {
	var other []handsTrial
	for _, tr := range measured {
		if tr.twoH != twoH {
			other = append(other, tr)
		}
	}
	if len(other) == 0 {
		return nil
	}
	sort.SliceStable(other, func(i, j int) bool { return other[i].dps > other[j].dps })
	return &other[0]
}

func handsName(twoH bool) string {
	if twoH {
		return "two-hander"
	}
	return "dual wield"
}
