package summary

import (
	"testing"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
	"github.com/jhunthrop/foreversixty/logs/engine/units"
)

// A whole-file rebuild sees COMBATANT_INFO, whose Forever spec id no table names; the roster must
// still carry the spec the spells named, as the companion's per-fight rebuild already did.
func TestTheRosterNamesTheInferredSpecBesideAnUnknownSpecID(t *testing.T) {
	reg := units.NewRegistry(units.Options{ClassBySpec: units.RetailSpecClass,
		SpecBySpell: map[int64]string{12328: "Fury"}})
	o := DefaultOptions()
	o.Registry = reg
	o.SpecNames = units.RetailSpecName
	a := New(o)
	a.Start(at(0))
	f := fixtureFight()
	for _, e := range []event.Event{
		{Time: at(0), Kind: event.CastSuccess, Name: "SPELL_CAST_SUCCESS",
			Source: event.Unit{GUID: mage, Name: "Go-Hogs-PvP-US", Flags: 0x512}},
		{Time: at(0), Kind: event.CombatantInfo, Name: "COMBATANT_INFO",
			Combatant: &event.Combatant{GUID: mage, SpecID: 1491, ItemLevel: 56}},
		{Time: at(1), Kind: event.CastSuccess, Name: "SPELL_CAST_SUCCESS",
			Source: event.Unit{GUID: mage, Name: "Go-Hogs-PvP-US", Flags: 0x512},
			Spell:  event.Spell{ID: 12328, Name: "Death Wish"}},
	} {
		reg.Observe(e)
		a.Add(e)
	}
	s := a.Snapshot(f, "test")
	found := false
	for _, r := range s.Roster {
		if r.GUID != mage {
			continue
		}
		found = true
		if r.Spec != "Fury" || r.SpecID != 1491 {
			t.Fatalf("roster row = spec %q id %d, want Fury beside 1491", r.Spec, r.SpecID)
		}
	}
	if !found {
		t.Fatal("no roster row for the player")
	}
}
