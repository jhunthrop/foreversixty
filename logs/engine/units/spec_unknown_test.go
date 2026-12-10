package units

import (
	"testing"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
)

// Forever's COMBATANT_INFO writes its own spec ids (1491 for a Fury warrior on 1.60.1), which no
// table names. Such an id says nothing about the spec, so the spells cast still vote; a retail id
// the tables know still silences them.
func TestAnUnknownSpecIDLeavesTheSpecToTheSpellsCast(t *testing.T) {
	cases := []struct {
		specID int64
		want   string
	}{{1491, "Fury"}, {73, ""}}
	for _, c := range cases {
		r := NewRegistry(Options{ClassBySpec: RetailSpecClass, SpecBySpell: map[int64]string{12328: "Fury"}})
		guid := "Player-6930-0062AED0"
		r.Observe(event.Event{Time: at, Kind: event.CastSuccess,
			Source: event.Unit{GUID: guid, Name: "Go-Hogs-PvP-US", Flags: 0x511}})
		r.Observe(event.Event{Time: at, Kind: event.CombatantInfo,
			Combatant: &event.Combatant{GUID: guid, SpecID: c.specID}})
		r.Observe(event.Event{Time: at, Kind: event.CastSuccess,
			Source: event.Unit{GUID: guid, Name: "Go-Hogs-PvP-US", Flags: 0x511},
			Spell:  event.Spell{ID: 12328, Name: "Death Wish"}})
		if u, _ := r.Get(guid); u.Spec != c.want {
			t.Errorf("spec id %d: spec = %q, want %q", c.specID, u.Spec, c.want)
		}
	}
}
