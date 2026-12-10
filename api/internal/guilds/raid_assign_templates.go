// api/internal/guilds/raid_assign_templates.go
//
// The raid assignment templates (spec 2026-11-05-web-layout §7.2, owner decision: manual only,
// per encounter). A boss with a written template gets its slots: the jobs a raid leader fills
// before the pull, in the order the call goes out, each written from the fight's real
// mechanics. A boss the client carries that has no written template yet (the 1.60.1.71346 raid
// tier arrived before its fights were researched) gets openSlots instead: the three role
// groups every pull has and nothing about the fight, so officers still assign and the page
// says no plan is written. A raid whose bosses the client does not carry yet reads "not in the
// game client yet".
package guilds

// Slot role filters: the roster group a slot is for, or any. The filter only orders the picker
// and flags an off-role pick; it never refuses one.
const (
	slotRoleTank   = "tank"
	slotRoleHealer = "healer"
	slotRoleMelee  = "melee"
	slotRoleRanged = "ranged"
	slotRoleAny    = "any"
)

// maxSlotKeyLen is raid_assignments.slot_key's check.
const maxSlotKeyLen = 40

// slotTemplate is one assignment slot. Count is how many names the slot takes at most; Warning
// is the short tag a raid warning line starts with ("MT"); Purpose is the one line that says
// what the slot does in the fight.
type slotTemplate struct {
	Key     string
	Label   string
	Warning string
	Purpose string
	Count   int
	Role    string
}

// encounterTemplates is each boss's slots by its DungeonEncounter id.
var encounterTemplates = map[int64][]slotTemplate{
	// Onyxia (Onyxia's Lair, 40): phase 1 on the ground, phase 2 in the air with whelps from
	// both caves and Deep Breath, phase 3 back down with Bellowing Roar and more whelps. Nothing
	// she casts is interrupted, and there is no curse, poison or magic to clear, so the template
	// has no interrupt or dispel slots.
	1084: {
		{Key: "main_tank", Label: "Main tank", Warning: "MT", Count: 1, Role: slotRoleTank,
			Purpose: "Picks her up and holds her side-on to the raid in phases 1 and 3."},
		{Key: "off_tank", Label: "Off tank (phase 3, fear)", Warning: "OT", Count: 2, Role: slotRoleTank,
			Purpose: "Builds threat from the landing and takes her when Bellowing Roar or Knock Away drops the main tank."},
		{Key: "main_tank_heals", Label: "Main tank healers", Warning: "MT heals", Count: 4, Role: slotRoleHealer,
			Purpose: "Heal the main tank only, through Flame Breath and Cleave, from behind her flank."},
		{Key: "off_tank_heals", Label: "Off tank healers", Warning: "OT heals", Count: 2, Role: slotRoleHealer,
			Purpose: "Keep the off tanks up, and swap to whoever has her after a fear."},
		{Key: "raid_heals", Label: "Raid healers", Warning: "Raid heals", Count: 6, Role: slotRoleHealer,
			Purpose: "Fireballs in phase 2, then whelp bites and lava eruptions in phase 3."},
		{Key: "fear_cover", Label: "Fear cover", Warning: "Fear Ward / Tremor", Count: 2, Role: slotRoleAny,
			Purpose: "Fear Ward on the main tank, or a Tremor Totem by the tank group, before each Bellowing Roar."},
		{Key: "whelps_west", Label: "Whelps, west cave", Warning: "Whelps W", Count: 3, Role: slotRoleAny,
			Purpose: "Pick up the west cave's whelps in phases 2 and 3 and kill them away from the raid."},
		{Key: "whelps_east", Label: "Whelps, east cave", Warning: "Whelps E", Count: 3, Role: slotRoleAny,
			Purpose: "Pick up the east cave's whelps in phases 2 and 3 and kill them away from the raid."},
		{Key: "breath_callers", Label: "Deep Breath callers", Warning: "Breath calls", Count: 2, Role: slotRoleAny,
			Purpose: "Call her flight line on voice so the raid clears it before Deep Breath lands."},
		{Key: "p2_ranged_west", Label: "Phase 2 ranged, west side", Warning: "P2 west", Count: 10, Role: slotRoleRanged,
			Purpose: "Spread along the west wall and keep casting while she is in the air."},
		{Key: "p2_ranged_east", Label: "Phase 2 ranged, east side", Warning: "P2 east", Count: 10, Role: slotRoleRanged,
			Purpose: "Spread along the east wall and keep casting while she is in the air."},
		{Key: "soulstones", Label: "Soulstones and rebirths", Warning: "SS / Rez", Count: 3, Role: slotRoleAny,
			Purpose: "Soulstone a healer before the pull; Rebirth goes to a tank first."},
	},

	// The 1.60.1.71346 tier. Every line below is from the sources in
	// design/reviews/2026-12-10-raid-bosses/sources.md; a boss whose fight is not sourced has
	// no entry and takes openSlots.

	// Chillhowl (The Barrow Deeps, 10): one phase. Rime Slam stacks Bitter Cold on the tank
	// (+2% Rime Slam damage taken a stack), so the tanks trade; spread 5+ yards for Stalagmite
	// Upheaval; Frigid Squall pulls the raid in for Blizzard, so be more than 20 yards out when
	// it ends; Furious Smash hits 20 yards round him and leaves a puddle. Method.gg's guide plans
	// 2 tanks, 2 healers and 6 DPS.
	3491: {
		{Key: "first_tank", Label: "First tank", Warning: "Tank 1", Count: 1, Role: slotRoleTank,
			Purpose: "Holds him at the room edge so Furious Smash puddles stay out of the middle."},
		{Key: "second_tank", Label: "Second tank (Bitter Cold swap)", Warning: "Tank 2", Count: 1, Role: slotRoleTank,
			Purpose: "Taunts as Bitter Cold stacks on the first tank (2% more Rime Slam damage a stack); trade back the same way."},
		{Key: "tank_heals", Label: "Tank healer", Warning: "Tank heals", Count: 1, Role: slotRoleHealer,
			Purpose: "Heal the tank through every Rime Slam; it hits harder with each Bitter Cold stack."},
		{Key: "raid_heals", Label: "Raid healer", Warning: "Raid heals", Count: 1, Role: slotRoleHealer,
			Purpose: "Heal the raid through Blizzard after each Frigid Squall."},
		{Key: "spread_call", Label: "Spread caller", Warning: "Spread call", Count: 1, Role: slotRoleAny,
			Purpose: "Call 5+ yards apart for Stalagmite Upheaval, and more than 20 yards out when Frigid Squall ends."},
	},
	// Elder Tangleclaw (The Barrow Deeps, 10): his totems. Call of the Earth brings four Earthen
	// Rumblers, then one every 5 sec until its totem is destroyed; Furious Assault speeds his
	// swings 10% a hit, stacking, until its totem is destroyed; Crushing Waters encases a player
	// in a bubble that ticks Nature until the bubble is destroyed; Flame Nova hits every player;
	// Chain Lightning hits up to 5; at 0% Totemic Resurgence brings back each missing totem and
	// fully heals the active ones. How many totems stand at once is not sourced, so the totem
	// job is one slot and its count of 3 is only a cap that fits the 6 DPS of a 10 player raid.
	3486: {
		{Key: "main_tank", Label: "Main tank", Warning: "MT", Count: 1, Role: slotRoleTank,
			Purpose: "Holds Elder Tangleclaw; Furious Assault speeds his swings 10% a hit, stacking, until its totem is destroyed."},
		{Key: "rumbler_tank", Label: "Earthen Rumbler tank", Warning: "Rumblers", Count: 1, Role: slotRoleTank,
			Purpose: "Holds the Earthen Rumblers: four from Call of the Earth, then one every 5 sec until its totem is destroyed."},
		{Key: "totem_kill", Label: "Totem killers", Warning: "Totems", Count: 3, Role: slotRoleAny,
			Purpose: "Destroy his totems. At 0% Totemic Resurgence brings back each missing totem and fully heals the ones still up."},
		{Key: "bubble_breakers", Label: "Bubble breakers", Warning: "Bubbles", Count: 2, Role: slotRoleAny,
			Purpose: "Destroy the Crushing Waters bubble on a trapped player; it ticks Nature until it is destroyed."},
		{Key: "healers", Label: "Healers", Warning: "Heals", Count: 2, Role: slotRoleHealer,
			Purpose: "Both tanks first, then the raid through Flame Nova, Chain Lightning (up to 5 targets) and the bubbles."},
	},
	// Bandalar, Summit Guardian (Hyjal Summit, 20): Wild Slash is a 15 yard Nature cone in
	// front of him; Entangling Roots roots 5 players with Nature damage and is dispelled; Heaven's
	// Wrath follows on 3 players, cannot be dispelled and strikes 10 yards round each when it
	// ends; Force of Nature calls 7 Treants. Warcraft Tavern plans 2 tanks and 4 to 5 healers.
	3337: {
		{Key: "main_tank", Label: "Main tank", Warning: "MT", Count: 1, Role: slotRoleTank,
			Purpose: "Holds Bandalar facing away from the raid; Wild Slash is a 15 yard cone in front of him."},
		{Key: "treant_tank", Label: "Treant tank", Warning: "Treants", Count: 1, Role: slotRoleTank,
			Purpose: "Gathers all 7 Treants from each Force of Nature into one pile for the AoE."},
		{Key: "tank_heals", Label: "Tank healers", Warning: "Tank heals", Count: 2, Role: slotRoleHealer,
			Purpose: "Keep the main tank and the Treant tank up."},
		{Key: "raid_heals", Label: "Raid healers", Warning: "Raid heals", Count: 3, Role: slotRoleHealer,
			Purpose: "Heal the rooted players and anyone a Heaven's Wrath strike catches."},
		{Key: "root_dispels", Label: "Root dispels", Warning: "Roots", Count: 3, Role: slotRoleAny,
			Purpose: "Dispel Entangling Roots off the five rooted players to free them and stop the damage."},
		{Key: "wrath_call", Label: "Heaven's Wrath caller", Warning: "Wrath call", Count: 1, Role: slotRoleAny,
			Purpose: "Call the three Heaven's Wrath players out of the raid and apart; the 10 yard strikes stack."},
		{Key: "treant_aoe", Label: "Treant AoE", Warning: "Treant AoE", Count: 6, Role: slotRoleAny,
			Purpose: "AoE the Treants down on their tank before the next Force of Nature."},
	},
	// Old Gloomlurker (Hyjal Summit, 20): Unnerving Mist hides anyone far off; he waits hidden
	// in his lake, the main tank goes in first, and leaving the water after the pull resets him;
	// he knocks the main tank back out of sight; the Foglurker add hits hard, needs its own
	// healing and the raid ignores it; Beseech the Mists spawns a Mist-Forgotten Horror that
	// channels Writhing Agony on the raid until it dies and needs no tank. Warcraft Tavern plans
	// 2 tanks and 5 healers.
	3338: {
		{Key: "main_tank", Label: "Main tank", Warning: "MT", Count: 1, Role: slotRoleTank,
			Purpose: "Goes into the lake first to find and pick him up; his knockback throws you out of sight, so the raid follows the pings."},
		{Key: "foglurker_tank", Label: "Foglurker tank", Warning: "Foglurker", Count: 1, Role: slotRoleTank,
			Purpose: "Holds the Foglurker; the raid leaves it alone."},
		{Key: "tank_heals", Label: "Main tank healers", Warning: "MT heals", Count: 2, Role: slotRoleHealer,
			Purpose: "Keep the main tank up, through the knockbacks too."},
		{Key: "foglurker_heals", Label: "Foglurker tank healer", Warning: "Fog heals", Count: 1, Role: slotRoleHealer,
			Purpose: "Heal the Foglurker tank only; it hits hard."},
		{Key: "raid_heals", Label: "Raid healers", Warning: "Raid heals", Count: 2, Role: slotRoleHealer,
			Purpose: "Heal the raid through Writhing Agony until the Horror dies."},
		{Key: "horror_hunters", Label: "Horror killers", Warning: "Horror", Count: 5, Role: slotRoleAny,
			Purpose: "Find each Mist-Forgotten Horror from Beseech the Mists and kill it fast; it needs no tank."},
		{Key: "mist_call", Label: "Mist caller", Warning: "Mist call", Count: 1, Role: slotRoleAny,
			Purpose: "Ping the raid back together in the mist. Leaving the water after the pull resets him."},
	},
	// Priestess of the Eclipse, Anara Chillwind (Hyjal Summit, 20): Lunar and Umbral phases.
	// Lunar Fire and Umbral Fire hit everyone within 20 yards when they end or are dispelled, so
	// the other tank taunts and the debuffed tank runs out; Lunar Mark (6 players) and Umbral
	// Mark (3 players) are Magic, are dispelled at the room edges, and leave a collapsing star or
	// a black hole where they come off; top the raid before Starfall; Astral and Umbral Bulwark
	// drain the mana of whoever hits them; Lunar Cascade and Singularity can be line of sighted
	// under the ramp to the building behind her. Warcraft Tavern plans 2 tanks and 5 healers.
	3341: {
		{Key: "first_tank", Label: "First tank", Warning: "Tank 1", Count: 1, Role: slotRoleTank,
			Purpose: "Takes her first; on Lunar Fire or Umbral Fire the second tank taunts and you run 20 yards out of the raid."},
		{Key: "second_tank", Label: "Second tank (Fire swap)", Warning: "Tank 2", Count: 1, Role: slotRoleTank,
			Purpose: "Taunts on each Lunar Fire or Umbral Fire while the debuffed tank runs out; trade again on the next one."},
		{Key: "tank_heals", Label: "Tank healers", Warning: "Tank heals", Count: 2, Role: slotRoleHealer,
			Purpose: "Keep both tanks up through the Fire ticks and the swaps."},
		{Key: "raid_heals", Label: "Raid healers", Warning: "Raid heals", Count: 3, Role: slotRoleHealer,
			Purpose: "Top the raid before Starfall."},
		{Key: "mark_dispels", Label: "Mark dispels (Magic)", Warning: "Marks", Count: 4, Role: slotRoleAny,
			Purpose: "Dispel Lunar Mark (6 players) and Umbral Mark (3) at the room edges, away from the raid; each leaves a collapsing star or black hole."},
		{Key: "phase_call", Label: "Phase caller", Warning: "Phase call", Count: 1, Role: slotRoleAny,
			Purpose: "Call the stop on Astral and Umbral Bulwark; you can break line of sight to Lunar Cascade and Singularity under the ramp."},
	},
}

// openSlots is the template of a boss with no written one: who tanks, who heals and who takes
// the other jobs, each called by the raid leader. It states nothing about the fight.
var openSlots = []slotTemplate{
	{Key: "tanks", Label: "Tanks", Warning: "Tanks", Count: 3, Role: slotRoleTank,
		Purpose: "Tank this pull in the order the raid leader calls."},
	{Key: "healers", Label: "Healers", Warning: "Heals", Count: 8, Role: slotRoleHealer,
		Purpose: "Heal the targets the raid leader gives you for this pull."},
	{Key: "jobs", Label: "Other jobs", Warning: "Jobs", Count: 6, Role: slotRoleAny,
		Purpose: "Any other job the raid leader gives out for this pull."},
}

// templateOf is the boss's slots and whether they are its written template; a boss with none
// written gets openSlots.
func templateOf(encounterID int64) ([]slotTemplate, bool) {
	if slots, ok := encounterTemplates[encounterID]; ok {
		return slots, true
	}
	return openSlots, false
}

// slotOf finds one slot of the boss's template.
func slotOf(encounterID int64, key string) (slotTemplate, bool) {
	slots, _ := templateOf(encounterID)
	for _, s := range slots {
		if s.Key == key {
			return s, true
		}
	}
	return slotTemplate{}, false
}

// tierRaidOf is the client's raid for a zone key; false when the client carries none for it.
func tierRaidOf(zoneKey string) (tierRaid, bool) {
	for _, r := range firstTierRaids {
		if r.Key == zoneKey {
			return r, true
		}
	}
	return tierRaid{}, false
}

// encounterOf is the boss of the zone's raid with that id, when the raid has it.
func encounterOf(zoneKey string, encounterID int64) (tierBoss, bool) {
	raid, ok := tierRaidOf(zoneKey)
	if !ok {
		return tierBoss{}, false
	}
	for _, b := range raid.Bosses {
		if b.EncounterID == encounterID {
			return b, true
		}
	}
	return tierBoss{}, false
}
