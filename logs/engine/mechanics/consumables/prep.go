// logs/engine/mechanics/consumables/prep.go
package consumables

import (
	"github.com/jhunthrop/foreversixty/logs/engine/summary"
	"github.com/jhunthrop/foreversixty/logs/engine/units"
)

// ForRow is the catalogue a roster row's player is weighed against: the role's, narrowed to
// what the spec's raid preset carries at the row's level (ForPlayer). The Forever Score's
// Preparation and the report's at-pull check both read it. false when the role has none.
func (c Catalogue) ForRow(row summary.RosterRow) (RoleCatalogue, bool) {
	return c.ForPlayer(row.Role, units.DataSpecSlug(row.Class, row.Spec), row.Level)
}

// WithPrep is s with every combatant's at-pull consumable check (summary.Prep) filled from
// the default catalogue. A combatant with no roster row or whose role has no catalogue keeps
// a nil Prep. s itself is unchanged.
func WithPrep(s summary.Summary) summary.Summary {
	return withPrep(s, Load())
}

func withPrep(s summary.Summary, c Catalogue) summary.Summary {
	rows := make(map[string]summary.RosterRow, len(s.Roster))
	for _, r := range s.Roster {
		rows[r.GUID] = r
	}
	combatants := make([]summary.CombatantRow, len(s.Combatants))
	for i, cr := range s.Combatants {
		combatants[i] = cr
		combatants[i].Prep = nil
		row, ok := rows[cr.GUID]
		if !ok {
			continue
		}
		if rc, ok := c.ForRow(row); ok {
			prep := prepOf(s, cr.GUID, rc)
			combatants[i].Prep = &prep
		}
	}
	s.Combatants = combatants
	return s
}

// prepOf reads one player's pull against rc.
func prepOf(s summary.Summary, guid string, rc RoleCatalogue) summary.Prep {
	pull := AtPull(s, guid, rc)
	out := summary.Prep{Known: pull.Known, Present: map[string][]string{}, Missing: []string{}}
	for _, cat := range categories {
		for _, e := range pull.Present[cat] {
			out.Present[cat] = append(out.Present[cat], e.Name)
		}
		if rc.MissedAtPull(pull, cat) {
			out.Missing = append(out.Missing, cat)
		}
	}
	return out
}
