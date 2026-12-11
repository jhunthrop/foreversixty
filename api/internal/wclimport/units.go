package wclimport

import (
	"fmt"
	"strings"

	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/logs/engine/units"
)

// The unit flags the client writes, by the unit's kind and side.
const (
	flagsPlayer      uint32 = 0x514  // raid member, friendly, player controlled, player
	flagsFriendlyPet uint32 = 0x1114 // raid member's pet
	flagsFriendlyNPC uint32 = 0xa18  // outsider, friendly, NPC
	flagsHostileNPC  uint32 = 0xa48  // outsider, hostile, NPC
	flagsHostilePet  uint32 = 0x1248 // outsider, hostile, NPC-controlled pet
	flagsNone        uint32 = 0x80000000
	noRaidFlags      uint32 = 0x80000000
	// spawnStride packs an actor id and its instance into one spawn uid, so two actor
	// entries of one game id (two hunters' Hawks) stay two units.
	spawnStride = 4096
	// playerLevel is every raider's level: the current tier is a level 60 tier.
	playerLevel = 60
)

// unit is one side of a log line.
type unit struct {
	guid, name string
	flags      uint32
	raid       uint32
	owner      string
	player     bool
}

// noUnit is the empty side: the environment, or no target.
var noUnit = unit{guid: units.NoGUID, flags: flagsNone, raid: noRaidFlags}

// field is the unit's four combat-log fields.
func (u unit) field() string {
	name := "nil"
	if u.name != "" {
		name = quote(u.name)
	}
	return fmt.Sprintf("%s,%s,0x%x,0x%x", u.guid, name, u.flags, u.raid)
}

// roster resolves a WCL actor id and instance to the unit the client would have written.
type roster struct {
	mapID   int64
	players map[int64]Actor
	npcs    map[int64]Actor
	pets    map[int64]Actor
	hostile map[int64]bool
}

func newRoster(rep Report) *roster {
	r := &roster{players: map[int64]Actor{}, npcs: map[int64]Actor{}, pets: map[int64]Actor{}, hostile: map[int64]bool{}}
	for _, a := range rep.Friendlies {
		if isNPC(a.Type) {
			r.npcs[a.ID] = a
			continue
		}
		if a.Type == "Pet" {
			r.pets[a.ID] = a
			continue
		}
		r.players[a.ID] = a
	}
	for _, a := range rep.Enemies {
		r.npcs[a.ID] = a
		r.hostile[a.ID] = true
	}
	for _, a := range rep.FriendlyPets {
		r.pets[a.ID] = a
	}
	for _, a := range rep.EnemyPets {
		r.pets[a.ID] = a
		r.hostile[a.ID] = true
	}
	return r
}

func isNPC(t string) bool { return t == "NPC" || t == "Boss" || t == "Unknown" }

// of resolves an event side: an actor id with its instance, or an inline unit.
func (r *roster) of(id *int64, inline *InlineUnit, instance int64, friendly bool) unit {
	if id != nil {
		return r.byID(*id, instance, friendly)
	}
	if inline == nil || inline.ID < 0 || inline.GUID == 0 {
		return noUnit
	}
	if u, ok := r.known(inline.ID, instance); ok {
		return u
	}
	return r.npc(Actor{ID: inline.ID, GUID: inline.GUID, Name: inline.Name}, instance, friendly)
}

// byID resolves an actor id the event names directly.
func (r *roster) byID(id, instance int64, friendly bool) unit {
	if id < 0 {
		return noUnit
	}
	if u, ok := r.known(id, instance); ok {
		return u
	}
	return r.npc(Actor{ID: id, GUID: id}, instance, friendly)
}

func (r *roster) known(id, instance int64) (unit, bool) {
	if a, ok := r.players[id]; ok {
		return r.player(a), true
	}
	if a, ok := r.pets[id]; ok {
		return r.pet(a, instance), true
	}
	if a, ok := r.npcs[id]; ok {
		return r.npc(a, instance, !r.hostile[id]), true
	}
	return unit{}, false
}

func (r *roster) player(a Actor) unit {
	return unit{
		guid: fmt.Sprintf("Player-0-%08X", a.GUID), name: PlayerUnitName(a.Name, a.Server, a.Region),
		flags: flagsPlayer, raid: noRaidFlags, player: true,
	}
}

func (r *roster) pet(a Actor, instance int64) unit {
	flags, owner := flagsFriendlyPet, ""
	if r.hostile[a.ID] {
		flags = flagsHostilePet
	}
	if o, ok := r.players[a.PetOwner]; ok {
		owner = r.player(o).guid
	}
	return unit{guid: r.creatureGUID("Pet", a, instance), name: a.Name, flags: flags, raid: noRaidFlags, owner: owner}
}

func (r *roster) npc(a Actor, instance int64, friendly bool) unit {
	flags := flagsHostileNPC
	if friendly {
		flags = flagsFriendlyNPC
	}
	return unit{guid: r.creatureGUID("Creature", a, instance), name: a.Name, flags: flags, raid: noRaidFlags}
}

// creatureGUID is the client's Creature-0-server-map-zone-npcID-spawn form, with the NPC
// id where the engine reads it and one spawn uid per actor instance.
func (r *roster) creatureGUID(kind string, a Actor, instance int64) string {
	if instance < 1 {
		instance = 1
	}
	return fmt.Sprintf("%s-0-0-%d-0-%d-%010X", kind, r.mapID, a.GUID, a.ID*spawnStride+instance)
}

// PlayerUnitName is a character's unit as the launch client writes it: the two-word name
// joined by hyphens, then the ruleset and the region ("Trundle-Blast-PvP-EU"), which
// character.SplitUnit reads back into the character's key.
func PlayerUnitName(name, server, region string) string {
	parts := strings.Fields(name)
	parts = append(parts, rulesetSegment(server), strings.ToUpper(strings.TrimSpace(region)))
	return strings.Join(parts, "-")
}

// rulesetSegment is the ruleset word the client writes for a WCL server name ("PvP",
// "Normal", "Roleplay PvP"); a name that spells no ruleset is kept, without spaces.
func rulesetSegment(server string) string {
	ruleset, ok := character.RulesetNamed(server)
	if !ok {
		return strings.ReplaceAll(strings.TrimSpace(server), " ", "")
	}
	switch ruleset {
	case character.RulesetPvP:
		return "PvP"
	case character.RulesetRP:
		return "RP"
	case character.RulesetHardcore:
		return "Hardcore"
	default:
		return "Normal"
	}
}

// quote writes a name as the client quotes it. A double quote cannot appear inside one.
func quote(s string) string { return `"` + strings.ReplaceAll(s, `"`, `'`) + `"` }
