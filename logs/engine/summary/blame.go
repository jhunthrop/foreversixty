// logs/engine/summary/blame.go
package summary

import (
	"github.com/jhunthrop/foreversixty/logs/engine/event"
	"github.com/jhunthrop/foreversixty/logs/engine/units"
)

// noteCreatureCast remembers which creature cast each spell name. Some boss debuffs are
// written as the carrier's own aura, the cast as the boss's: Ancient of Decay casts
// Mycosis (1258747) and every tick of the debuff (1258971) names the player carrying it as
// its source. The name, not the id, ties the two together.
func (a *Accumulator) noteCreatureCast(e event.Event) {
	if (e.Kind != event.CastSuccess && e.Kind != event.CastStart) || e.Spell.Name == "" {
		return
	}
	if units.Parse(e.Source.GUID).Kind != units.KindCreature {
		return
	}
	a.creatureCasts[e.Spell.Name] = e.Source.GUID
}

// blame names the real source of a hit on victim: a hit the victim is written as dealing
// to themselves with a spell a creature cast in the fight is the creature's. Every other
// hit, a warlock's own Life Tap included, keeps the source the log gave it.
func (a *Accumulator) blame(victim string, hit DamageRef) DamageRef {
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

// blameAll applies blame to each hit of a death recap.
func (a *Accumulator) blameAll(victim string, hits []DamageRef) []DamageRef {
	for i := range hits {
		hits[i] = a.blame(victim, hits[i])
	}
	return hits
}
