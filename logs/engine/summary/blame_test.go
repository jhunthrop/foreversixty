package summary

import (
	"testing"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
)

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
