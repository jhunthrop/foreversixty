package consumables

import (
	"slices"
	"testing"

	"github.com/jhunthrop/foreversixty/logs/engine/summary"
)

// The report's at-pull check names what each player brought and the categories the pull
// proves absent, from the same catalogue the Forever Score's Preparation reads.
func TestWithPrepNamesWhatEachPlayerBroughtAndWhatTheyLacked(t *testing.T) {
	c := Catalogue{Roles: map[string]RoleCatalogue{"dps": {
		Complete: map[string]bool{CategoryFlask: true},
		Flask:    []Entry{{SpellID: flaskSpellID, Name: "Flask of Supreme Power"}},
	}}}
	s := sheetFight()
	s.Combatants = append(s.Combatants, summary.CombatantRow{GUID: "Player-no-row"})
	s.Roster = []summary.RosterRow{{GUID: flaskHolderGUID, Role: "dps"}, {GUID: noFlaskGUID, Role: "dps"}}
	got := withPrep(s, c)
	if s.Combatants[0].Prep != nil {
		t.Fatal("withPrep changed its input")
	}
	holder, lacking, unrostered := got.Combatants[0].Prep, got.Combatants[1].Prep, got.Combatants[2].Prep
	if holder == nil || !holder.Known || !slices.Equal(holder.Present[CategoryFlask], []string{"Flask of Supreme Power"}) || len(holder.Missing) != 0 {
		t.Errorf("flask holder prep = %+v", holder)
	}
	if lacking == nil || !lacking.Known || !slices.Equal(lacking.Missing, []string{CategoryFlask}) {
		t.Errorf("no-flask prep = %+v, want flask missing", lacking)
	}
	if unrostered != nil {
		t.Errorf("a combatant with no roster row has prep %+v, want none", unrostered)
	}
}
