package coach

// F5 fixtures: a tank casting one Sunder Armor rank, and a Holy priest whose one heal
// rank overhealed at a chosen percentage.

import (
	"slices"
	"testing"

	"github.com/jhunthrop/foreversixty/logs/engine/summary"
)

const (
	sunderRank4ID    = 11596
	healTotalFixture = 10_000
)

// protSunderRank is the Protection warrior at level, casting casts of the Sunder Armor
// rank whose spell id is the trainable table's rank number.
func protSunderRank(t *testing.T, level int64, rank int, casts int) Input {
	t.Helper()
	in := protInput(t)
	in.Fight = withLevel(in.Fight, in.Row.GUID, level)
	in.Row = rosterRowOf(t, in.Fight, in.Row.GUID)
	var id int64
	for _, r := range in.Tables.Trainable["Sunder Armor"] {
		if r.Rank == rank {
			id = r.ID
		}
	}
	if id == 0 {
		t.Fatalf("no Sunder Armor rank %d", rank)
	}
	in.Fight = withCasts(withoutCasts(in.Fight, in.Row.GUID), in.Row.GUID, id, "Sunder Armor", seqEvery(1_000, 2_000, casts)...)
	return in
}

// sunderRank3ID is Sunder Armor rank 3's spell id in the Protection warrior's tables.
func sunderRank3ID(t *testing.T) int64 {
	t.Helper()
	for _, r := range protInput(t).Tables.Trainable["Sunder Armor"] {
		if r.Rank == 3 {
			return r.ID
		}
	}
	t.Fatal("no Sunder Armor rank 3")
	return 0
}

// withDownrank is in with family listed as a deliberate downrank.
func withDownrank(in Input, family string) Input {
	in.Tables.Rules.Downranks = append(slices.Clone(in.Tables.Rules.Downranks),
		RuleEntry{Family: family, SpellIDs: []int64{sunderRank4ID}, Verified: fixtureVerified})
	return in
}

// withRankChoice is in with rank listed as the site's rank choice for family at the
// player's level.
func withRankChoice(in Input, family string, rank int) Input {
	in.Tables.RankChoices = map[string][]int{family: {rank}}
	return in
}

// withCastSpells is in with the spec's rotation also casting ids, each under its family:
// the ranks the site's rotation casts. in's own map is not changed.
func withCastSpells(in Input, ids ...int64) Input {
	cast := make(map[string][]int64, len(in.Tables.CastSpells))
	for family, have := range in.Tables.CastSpells {
		cast[family] = slices.Clone(have)
	}
	for _, id := range ids {
		family := in.Tables.SpellFamilies[id]
		cast[family] = append(cast[family], id)
	}
	in.Tables.CastSpells = cast
	return in
}

// holyOverheal is the Holy priest casting casts of spellID, which overhealed overhealPct
// percent of healTotalFixture, with refs as the comparison.
func holyOverheal(t *testing.T, spellID int64, casts int, overhealPct int64, refs Refs) Input {
	t.Helper()
	in := withPool(holyInput(t), refs)
	guid := in.Row.GUID
	in.Fight = withCasts(in.Fight, guid, spellID, "Greater Heal", seqEvery(1_000, 2_000, casts)...)
	total := int64(healTotalFixture)
	ability := summary.Ability{SpellID: spellID, Name: "Greater Heal", Total: total,
		Overheal: total * overhealPct / 100, Effective: total - total*overhealPct/100, Hits: int64(casts)}
	in.Fight.Healing = append(slices.DeleteFunc(slices.Clone(in.Fight.Healing), func(a summary.Actor) bool {
		return a.GUID == guid
	}), summary.Actor{GUID: guid, Total: total, Abilities: []summary.Ability{ability}})
	return in
}
