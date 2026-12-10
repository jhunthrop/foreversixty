package units

import (
	"sort"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
)

// Class and spec from the spells a player's lines name, for a log whose COMBATANT_INFO names
// neither in a way the tables know.
//
// Not every line a player is the source of is a spell they chose to cast: a Judgement of
// Light proc heals the rogue who struck the judged target, and the log writes that heal as
// the rogue's own. Report intw7rravd2v filed a rogue as a Retribution paladin on such
// procs. So:
//   - the class is the one most of the player's casts (SPELL_CAST_START, _SUCCESS) belong
//     to; a player with no class cast yet takes the class most of their other lines name;
//   - the spec is the one most of the player's spec-defining lines name, among the specs
//     of that class only: a rogue is never Retribution, whatever procs say;
//   - a tie keeps what the player already has.

// classSpec is a spec of one class: "Restoration" names a druid's spec and a shaman's.
type classSpec struct{ class, spec string }

// playerVotes is one player's tally.
type playerVotes struct {
	cast, other map[string]int
	spec        map[classSpec]int
}

func newPlayerVotes() *playerVotes {
	return &playerVotes{cast: map[string]int{}, other: map[string]int{}, spec: map[classSpec]int{}}
}

func (v *playerVotes) clone() *playerVotes {
	c := newPlayerVotes()
	for k, n := range v.cast {
		c.cast[k] = n
	}
	for k, n := range v.other {
		c.other[k] = n
	}
	for k, n := range v.spec {
		c.spec[k] = n
	}
	return c
}

// infer counts one line of u's and settles u's class and spec on the tally.
func (r *Registry) infer(u *Unit, e event.Event) {
	class, hasClass := r.opt.ClassBySpell[e.Spell.ID]
	spec, hasSpec := r.opt.SpecBySpell[e.Spell.ID]
	if !hasClass && !hasSpec {
		return
	}
	v := r.votes[u.GUID]
	if v == nil {
		v = newPlayerVotes()
		r.votes[u.GUID] = v
	}
	if hasClass {
		if e.Kind == event.CastSuccess || e.Kind == event.CastStart {
			v.cast[class]++
		} else {
			v.other[class]++
		}
		if u.ClassSource != "combatant_info" {
			tally := v.cast
			if len(tally) == 0 {
				tally = v.other
			}
			u.Class, u.ClassSource = leader(tally, u.Class), "inferred"
		}
	}
	if hasSpec {
		v.spec[classSpec{class: class, spec: spec}]++
	}
	if !r.specKnown(u) && len(v.spec) > 0 {
		u.Spec = v.specOf(u.Class, u.Spec)
	}
}

// specOf is the most-voted spec of class (any class's while the class is unknown), "" when
// no spec of that class has a vote.
func (v *playerVotes) specOf(class, current string) string {
	tally := map[string]int{}
	for k, n := range v.spec {
		if class == "" || k.class == "" || k.class == class {
			tally[k.spec] += n
		}
	}
	return leader(tally, current)
}

// leader is the key with the most votes; current on a tie it shares, else the first by
// name so the answer never depends on map order. "" for an empty tally.
func leader(tally map[string]int, current string) string {
	keys := make([]string, 0, len(tally))
	for k := range tally {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	best, most := "", 0
	for _, k := range keys {
		if tally[k] > most {
			best, most = k, tally[k]
		}
	}
	if most > 0 && tally[current] == most {
		return current
	}
	return best
}

// Restarted is a fresh registry for a log the logger restarted, keeping what the night
// already said about each player: their unit and their class and spec tally. A player's
// GUID outlives a restart, so a reload mid-raid does not start their spec over from the
// few casts after it (report intw7rravd2v restarted its logger eleven times and read Joe
// Frostbolt, a fire mage all night, as Arcane after one of them).
func (r *Registry) Restarted() *Registry {
	out := NewRegistry(r.opt)
	for guid, u := range r.units {
		if !u.IsPlayer() {
			continue
		}
		c := *u
		out.units[guid] = &c
		if v := r.votes[guid]; v != nil {
			out.votes[guid] = v.clone()
		}
	}
	return out
}
