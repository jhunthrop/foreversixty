package units

import (
	"testing"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
)

const rogueGUID = "Player-6932-005CA722"

func inferOptions() Options {
	return Options{
		ClassBySpell: map[int64]string{16511: "Rogue", 20343: "Paladin", 11366: "Mage", 30451: "Mage"},
		SpecBySpell:  map[int64]string{16511: "Subtlety", 20343: "Retribution", 11366: "Fire", 30451: "Arcane"},
	}
}

func line(kind event.Kind, guid string, spellID int64) event.Event {
	return event.Event{Time: at, Kind: kind,
		Source: event.Unit{GUID: guid, Name: "Ziggy-Bone-PvP-US", Flags: 0x512},
		Dest:   event.Unit{GUID: guid, Name: "Ziggy-Bone-PvP-US", Flags: 0x512},
		Spell:  event.Spell{ID: spellID}}
}

// A Judgement of Light proc heals the rogue who struck the judged target, and the log writes
// the heal as the rogue's own: report intw7rravd2v filed Ziggy Bone, a Subtlety rogue, as a
// Retribution paladin. The class is what the player casts; the spec is one of that class's.
func TestProcsWrittenAsThePlayersOwnDoNotMakeThemAnotherClass(t *testing.T) {
	r := NewRegistry(inferOptions())
	r.Observe(line(event.CastSuccess, rogueGUID, 16511))
	for range 3 {
		r.Observe(line(event.Heal, rogueGUID, 20343))
	}
	u, _ := r.Get(rogueGUID)
	if u.Class != "Rogue" || u.Spec != "Subtlety" {
		t.Errorf("rogue reads %s/%s, want Rogue/Subtlety", u.Class, u.Spec)
	}
}

// Only procs so far: the class waits on the player's casts, and a spec of a class the player
// turns out not to be is dropped once their own casts say otherwise.
func TestAClassFromProcsYieldsToTheFirstCast(t *testing.T) {
	r := NewRegistry(inferOptions())
	r.Observe(line(event.Heal, rogueGUID, 20343))
	if u, _ := r.Get(rogueGUID); u.Class != "Paladin" {
		t.Fatalf("class = %q, want the procs' Paladin while nothing was cast", u.Class)
	}
	r.Observe(line(event.Damage, rogueGUID, 16511))
	r.Observe(line(event.CastSuccess, rogueGUID, 16511))
	if u, _ := r.Get(rogueGUID); u.Class != "Rogue" || u.Spec != "Subtlety" {
		t.Errorf("rogue reads %s/%s after a cast, want Rogue/Subtlety", u.Class, u.Spec)
	}
}

// A logger restart starts a fresh registry, but a player's GUID outlives it: the class and
// spec tally carries over, so a few Arcane Blasts after a reload do not outvote a night of
// Pyroblasts. Creatures do not carry over.
func TestARestartedRegistryKeepsThePlayersTally(t *testing.T) {
	mage := "Player-6800-002FF794"
	boss := "Creature-0-1-2-3-249787-000099F709"
	r := NewRegistry(inferOptions())
	r.Observe(event.Event{Time: at, Kind: event.Damage,
		Source: event.Unit{GUID: boss, Name: "Anara Chillwind", Flags: 0xa48},
		Dest:   event.Unit{GUID: mage, Name: "Joe-Frostbolt-PvP-US", Flags: 0x512}})
	for range 5 {
		r.Observe(line(event.CastSuccess, mage, 11366))
	}
	next := r.Restarted()
	for range 2 {
		next.Observe(line(event.CastSuccess, mage, 30451))
	}
	if u, _ := next.Get(mage); u.Class != "Mage" || u.Spec != "Fire" {
		t.Errorf("mage reads %s/%s after the restart, want Mage/Fire", u.Class, u.Spec)
	}
	if _, ok := next.Get(boss); ok {
		t.Error("a creature carried over the restart")
	}
	if u, _ := r.Get(mage); u.Spec != "Fire" {
		t.Errorf("the old registry changed: %q", u.Spec)
	}
}
