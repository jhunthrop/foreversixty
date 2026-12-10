package guilds

import "testing"

// sourcedTierBosses are the 1.60.1.71346 bosses whose fights are sourced well enough for a
// written plan (design/reviews/2026-12-10-raid-bosses/sources.md): Chillhowl, Elder Tangleclaw,
// Bandalar, Old Gloomlurker and Priestess of the Eclipse. Every other new boss stays on the
// open slots until its fight is sourced.
var sourcedTierBosses = map[int64]string{
	3491: "Chillhowl",
	3486: "Elder Tangleclaw",
	3337: "Bandalar, Summit Guardian",
	3338: "Old Gloomlurker",
	3341: "Priestess of the Eclipse",
}

// TestSourcedTierBossesHaveWrittenTemplates keeps each sourced boss on its written plan, with a
// tank slot first (the pull starts there) and a healer slot.
func TestSourcedTierBossesHaveWrittenTemplates(t *testing.T) {
	for id, name := range sourcedTierBosses {
		slots, ok := encounterTemplates[id]
		if !ok {
			t.Errorf("%s (%d) has no written template", name, id)
			continue
		}
		if slots[0].Role != slotRoleTank {
			t.Errorf("%s: first slot %q is not a tank slot", name, slots[0].Key)
		}
		healers := 0
		for _, s := range slots {
			if s.Role == slotRoleHealer {
				healers++
			}
		}
		if healers == 0 {
			t.Errorf("%s: no healer slot", name)
		}
	}
}

// TestNoUnsourcedTierBossHasAWrittenTemplate: the new tier's other bosses have no written plan;
// a template for one needs its sources first.
func TestNoUnsourcedTierBossHasAWrittenTemplate(t *testing.T) {
	const onyxia = 1084
	for id := range encounterTemplates {
		if _, sourced := sourcedTierBosses[id]; !sourced && id != onyxia {
			t.Errorf("encounter %d has a written template but no sources entry", id)
		}
	}
}
