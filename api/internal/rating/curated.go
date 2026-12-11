package rating

import (
	"github.com/jhunthrop/foreversixty/logs/engine/mechanics"
	"github.com/jhunthrop/foreversixty/logs/engine/mechanics/consumables"
	"github.com/jhunthrop/foreversixty/logs/engine/mechanics/utility"
	ratingengine "github.com/jhunthrop/foreversixty/logs/engine/rating"
	"github.com/jhunthrop/foreversixty/logs/engine/summary"
	"github.com/jhunthrop/foreversixty/logs/engine/units"
)

// curatedTablesFor selects the curated data one roster row's rating needs: the fight's
// own encounter mechanics table (nil if none curated yet - Score handles that by
// excluding Survival/Mechanics, §1.1), this player's spec's utility table, and this
// player's consumable catalogue (preparationCatalogue).
func curatedTablesFor(row summary.RosterRow, encounterID int64) ratingengine.CuratedTables {
	var out ratingengine.CuratedTables
	if m, ok := mechanics.Load(encounterID); ok {
		out.Mechanics = &m
	}
	if u, ok := utility.Load(units.SpecSlug(row.Class, row.Spec)); ok {
		out.Utility = &u
	}
	out.Consumables = preparationCatalogue(row)
	return out
}

// preparationCatalogue is the consumable catalogue Preparation weighs row's player against:
// the role's, narrowed to what the spec's raid preset carries at the row's level
// (consumables.Catalogue.ForPlayer, the coach's pull check reads the same), so a flask a
// feral cat or a level 30 druid never carries costs no points. nil when the role has none.
func preparationCatalogue(row summary.RosterRow) *consumables.RoleCatalogue {
	rc, ok := consumables.Load().ForRow(row)
	if !ok {
		return nil
	}
	return &rc
}
