// logs/engine/summary/blame.go
package summary

import (
	"github.com/jhunthrop/foreversixty/logs/engine/event"
	"github.com/jhunthrop/foreversixty/logs/engine/units"
)

// noteCreatureCast remembers which creature cast each spell name, and which spell names
// each player cast. Some boss debuffs are
// written as the carrier's own aura, the cast as the boss's: Ancient of Decay casts
// Mycosis (1258747) and every tick of the debuff (1258971) names the player carrying it as
// its source. The name, not the id, ties the two together.
func (a *Accumulator) noteCreatureCast(e event.Event) {
	if (e.Kind != event.CastSuccess && e.Kind != event.CastStart) || e.Spell.Name == "" {
		return
	}
	switch units.Parse(e.Source.GUID).Kind {
	case units.KindCreature:
		a.creatureCasts[e.Spell.Name] = e.Source.GUID
	case units.KindPlayer:
		names := a.playerCasts[e.Source.GUID]
		if names == nil {
			names = map[string]bool{}
			a.playerCasts[e.Source.GUID] = names
		}
		names[e.Spell.Name] = true
	}
}

// blame names the real source of a hit on victim: a hit the victim is written as dealing
// to themselves with a spell a creature cast in the fight is the creature's, and a
// sourceless spell hit named for a spell the victim cast is the victim's own (Shadow Word:
// Death's backlash is written with no source). Every other hit, a warlock's own Life Tap
// and a real ENVIRONMENTAL_DAMAGE line included, keeps the source the log gave it.
func (a *Accumulator) blame(victim string, hit DamageRef) DamageRef {
	if a.ownBacklash(victim, hit) {
		hit.SourceGUID, hit.SourceName = victim, a.name(victim)
		return hit
	}
	if hit.SourceGUID != victim {
		return hit
	}
	caster, ok := a.creatureCasts[hit.SpellName]
	if !ok {
		return hit
	}
	hit.SourceGUID, hit.SourceName = caster, a.name(caster)
	return hit
}

// ownBacklash reports whether a hit with no source is the victim's own spell turned on
// them: a spell hit, never ENVIRONMENTAL_DAMAGE, named for a spell the victim cast.
func (a *Accumulator) ownBacklash(victim string, hit DamageRef) bool {
	if hit.SourceGUID != units.NoGUID && hit.SourceGUID != "" {
		return false
	}
	if hit.SpellID == 0 || hit.SpellID == event.EnvironmentalSpellID {
		return false
	}
	return a.playerCasts[victim][hit.SpellName]
}

// blameAll applies blame to each hit of a death recap.
func (a *Accumulator) blameAll(victim string, hits []DamageRef) []DamageRef {
	for i := range hits {
		hits[i] = a.blame(victim, hits[i])
	}
	return hits
}
