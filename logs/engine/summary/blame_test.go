package summary

import (
	"testing"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
	"github.com/jhunthrop/foreversixty/logs/engine/units"
)

// Shadow Word: Death's backlash is written with no source at all, so report intw7rravd2v's
// Gloomlurker pull 4 read Cue Bensis's death as "(Environment)". A sourceless spell hit
// named for a spell the victim cast in the fight is the victim's own; a sourceless hit of
// a spell they never cast, and a real ENVIRONMENTAL_DAMAGE line, keep no source.
func TestASourcelessBacklashOfTheVictimsOwnSpellIsTheirs(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	sourceless := func(sec float64, victim string, id int64, name string, amount, overkill int64) event.Event {
		e := dmg(sec, units.NoGUID, victim, id, name, amount, overkill)
		e.Dest.Flags = 0x512
		return e
	}
	fall := sourceless(5, hunter, event.EnvironmentalSpellID, "Falling", 900, 100)
	fall.Name = "ENVIRONMENTAL_DAMAGE"
	for _, e := range []event.Event{
		cast(1, mage, boss, 1309636, "Shadow Word: Death"),
		sourceless(2, mage, 1309598, "Shadow Word: Death", 4732, 968),
		{Time: at(2), Kind: event.Death, Name: "UNIT_DIED", Dest: event.Unit{GUID: mage, Flags: 0x512}},
		sourceless(3, hunter, 1309598, "Shadow Word: Death", 500, 0),
		fall,
		{Time: at(5), Kind: event.Death, Name: "UNIT_DIED", Dest: event.Unit{GUID: hunter, Flags: 0x512}},
	} {
		reg.Observe(e)
		a.Add(e)
	}
	s := a.Snapshot(fixtureFight(), "test")
	if len(s.Deaths) != 2 {
		t.Fatalf("deaths = %d, want 2", len(s.Deaths))
	}
	if kb := s.Deaths[0].KillingBlow; kb == nil || kb.SourceGUID != mage || kb.SpellName != "Shadow Word: Death" {
		t.Errorf("killing blow = %+v, want the priest's own Shadow Word: Death", kb)
	}
	for _, hit := range s.Deaths[1].Last {
		if hit.SourceGUID != units.NoGUID {
			t.Errorf("hit %+v on a player who never cast it, want no source", hit)
		}
	}
}

// The game writes some boss debuffs as the carrier's own aura: Ancient of Decay casts
// Mycosis (1258747) and every tick of the Mycosis debuff (1258971) names the player who
// carries it as its source. Report intw7rravd2v pull 28 read "Killed by Joe Frostbolt,
// Mycosis" for six of its nineteen deaths. A player's own hit on themselves with a spell a
// creature cast in the fight is the creature's.
func TestASelfSourcedBossDebuffIsTheCastersKill(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	self := func(sec float64, amount, overkill int64) event.Event {
		e := dmg(sec, mage, mage, 1258971, "Mycosis", amount, overkill)
		e.Name = "SPELL_PERIODIC_DAMAGE"
		e.Dest.Flags = 0x512
		return e
	}
	bossCast := cast(1, boss, "", 1258747, "Mycosis")
	bossCast.Source.Name, bossCast.Source.Flags = "Ancient of Decay", 0xa48
	lifeTap := dmg(4, hunter, hunter, 1454, "Life Tap", 300, 50)
	lifeTap.Dest.Flags = 0x512
	for _, e := range []event.Event{
		bossCast,
		self(2, 515, -1),
		self(3, 515, 404),
		{Time: at(3), Kind: event.Death, Name: "UNIT_DIED", Dest: event.Unit{GUID: mage, Flags: 0x512}},
		// A warlock's Life Tap is their own, and stays theirs.
		lifeTap,
		{Time: at(4), Kind: event.Death, Name: "UNIT_DIED", Dest: event.Unit{GUID: hunter, Flags: 0x512}},
	} {
		reg.Observe(e)
		a.Add(e)
	}
	s := a.Snapshot(fixtureFight(), "test")
	if len(s.Deaths) != 2 {
		t.Fatalf("deaths = %d, want 2", len(s.Deaths))
	}
	kb := s.Deaths[0].KillingBlow
	if kb == nil || kb.SourceGUID != boss {
		t.Fatalf("killing blow = %+v, want the boss that cast Mycosis", kb)
	}
	for _, hit := range s.Deaths[0].Last {
		if hit.SourceGUID != boss {
			t.Errorf("recap hit %+v names the victim, want the boss", hit)
		}
	}
	if kb := s.Deaths[1].KillingBlow; kb == nil || kb.SourceGUID != hunter {
		t.Errorf("killing blow = %+v, want the player's own Life Tap to stay theirs", kb)
	}
}
