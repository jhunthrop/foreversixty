package wclimport

import (
	"bufio"
	"fmt"
	"io"
	"strconv"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/logs/engine/units"
)

// logHeader is the first line the launch client writes: dialect 22, advanced logging on,
// build 1.60.1, project 18.
const logHeader = "COMBAT_LOG_VERSION,22,ADVANCED_LOG_ENABLED,1,BUILD_VERSION,1.60.1,PROJECT_ID,18"

// The spell ids the client writes under prefixes of their own.
const (
	meleeSpellID    = 1    // WCL's "Melee": the client's SWING_ lines
	autoShotSpellID = 75   // Auto Shot: RANGE_
	shootSpellID    = 5019 // Shoot (wands): RANGE_
)

// WCL hit types (the v1 hitType enum) the converter reads.
const (
	hitMiss         = 0
	hitCrit         = 2
	hitAbsorb       = 3
	hitBlockedCrit  = 5
	hitGlancing     = 6
	hitDodge        = 7
	hitParry        = 8
	hitDeflect      = 9
	hitImmune       = 10
	hitReflect      = 12
	hitEvade        = 13
	hitResistFull   = 14
	hitCrushing     = 15
	hitResistedCrit = 17
)

// missTypes are the hit types the client writes as a _MISSED line, by its miss type.
var missTypes = map[int64]string{
	hitMiss: "MISS", hitAbsorb: "ABSORB", hitDodge: "DODGE", hitParry: "PARRY",
	hitDeflect: "DEFLECT", hitImmune: "IMMUNE", hitReflect: "REFLECT", hitEvade: "EVADE",
	hitResistFull: "RESIST",
}

// Converter writes a WCL report back out as WoWCombatLog text in the launch client's
// dialect. One converter writes one report: the header, then each fight in order.
type Converter struct {
	w      *bufio.Writer
	rep    Report
	roster *roster
	zone   int64
	// Skipped counts the events of each type the client has no line for.
	Skipped map[string]int
	// Lines counts the lines written.
	Lines int
}

// NewConverter starts a converter writing to w.
func NewConverter(w io.Writer, rep Report) *Converter {
	return &Converter{w: bufio.NewWriterSize(w, 1<<16), rep: rep, roster: newRoster(rep), zone: -1, Skipped: map[string]int{}}
}

// Header writes the log's first line, stamped at the report's start.
func (c *Converter) Header() error {
	return c.line(0, logHeader)
}

// Fight writes one boss pull: the zone when it changes, ENCOUNTER_START, every event the
// client has a line for, and ENCOUNTER_END. The encounter lines are written from the
// fight itself, so a fight whose stream lost its encounterstart still opens and closes.
func (c *Converter) Fight(f Fight, raid Raid, events []Event) error {
	c.roster.mapID = raid.MapID
	if c.zone != raid.MapID {
		if err := c.line(f.StartTime, fmt.Sprintf("ZONE_CHANGE,%d,%s,%d", raid.MapID, quote(raid.Zone), raid.Difficulty)); err != nil {
			return err
		}
		c.zone = raid.MapID
	}
	encounter := GameEncounterID(f.Boss)
	if err := c.line(f.StartTime, fmt.Sprintf("ENCOUNTER_START,%d,%s,%d,%d,%d",
		encounter, quote(c.encounterName(f)), raid.Difficulty, f.Size, raid.MapID)); err != nil {
		return err
	}
	if err := c.owners(f); err != nil {
		return err
	}
	for _, e := range events {
		if e.Timestamp < f.StartTime || e.Timestamp > f.EndTime {
			continue
		}
		body, ok := c.event(e)
		if !ok {
			c.Skipped[e.Type]++
			continue
		}
		if err := c.line(e.Timestamp, body); err != nil {
			return err
		}
	}
	return c.line(f.EndTime, fmt.Sprintf("ENCOUNTER_END,%d,%s,%d,%d,%d,%d",
		encounter, quote(c.encounterName(f)), raid.Difficulty, f.Size, boolInt(f.Kill), f.EndTime-f.StartTime))
}

// owners writes a SPELL_SUMMON from owner to pet for every pet of the pull, at its start.
// The client wrote the pet's summon whenever it was cast, usually before the pull, and the
// import reads boss pulls only; the engine takes a pet's owner from a summon (or from an
// advanced block naming the pet, which a totem's lines never do), so without these a pet
// summoned before the pull would be nobody's damage. The spell is left unnamed (id 0).
func (c *Converter) owners(f Fight) error {
	for _, a := range c.rep.FriendlyPets {
		instances, in := fightInstances(a, f.ID)
		if !in {
			continue
		}
		for i := int64(1); i <= instances; i++ {
			pet := c.roster.pet(a, i)
			if pet.owner == "" {
				continue
			}
			owner := c.roster.player(c.roster.players[a.PetOwner])
			if err := c.line(f.StartTime, strings.Join([]string{"SPELL_SUMMON", owner.field(), pet.field(), "0,nil,0x0"}, ",")); err != nil {
				return err
			}
		}
	}
	return nil
}

// fightInstances is how many of an actor a fight held, and whether it held any.
func fightInstances(a Actor, fightID int64) (int64, bool) {
	for _, f := range a.Fights {
		if f.ID == fightID {
			return max(f.Instances, 1), true
		}
	}
	return 0, false
}

// encounterName is the one name every pull of an encounter is written under. WCL names a pull
// after what the pull reached, so one encounter can carry two names in one report (3342's
// wipe is "Restoring the Polar God", its kill "The Restoration of Ala'ro"); the name of the
// report's last kill of the encounter wins, else that of its last pull.
func (c *Converter) encounterName(f Fight) string {
	name, killed := f.Name, false
	for _, other := range c.rep.Fights {
		if other.Boss != f.Boss || other.Name == "" || (killed && !other.Kill) {
			continue
		}
		name, killed = other.Name, killed || other.Kill
	}
	return name
}

// Flush writes out what is buffered.
func (c *Converter) Flush() error {
	if err := c.w.Flush(); err != nil {
		return fmt.Errorf("wclimport: write log: %w", err)
	}
	return nil
}

// line writes one stamped line at ms after the report's start. The stamp carries no zone
// offset, which the engine reads as UTC.
func (c *Converter) line(ms int64, body string) error {
	t := time.UnixMilli(c.rep.Start + ms).UTC()
	if _, err := fmt.Fprintf(c.w, "%d/%d/%d %02d:%02d:%02d.%03d  %s\n",
		int(t.Month()), t.Day(), t.Year(), t.Hour(), t.Minute(), t.Second(), t.Nanosecond()/1e6, body); err != nil {
		return fmt.Errorf("wclimport: write log: %w", err)
	}
	c.Lines++
	return nil
}

// event is the line body for one event, and false for a type the client writes no line
// for (or one the encounter lines already stand for).
func (c *Converter) event(e Event) (string, bool) {
	switch e.Type {
	case "damage":
		return c.damage(e), true
	case "heal":
		return c.heal(e), true
	case "cast":
		return c.spellLine("SPELL_CAST_SUCCESS", e, c.advanced(e)), true
	case "begincast":
		return c.spellLine("SPELL_CAST_START", e), true
	case "applybuff", "applydebuff", "removebuff", "removedebuff", "refreshbuff", "refreshdebuff":
		return c.aura(e), true
	case "applybuffstack", "applydebuffstack", "removebuffstack", "removedebuffstack":
		return c.auraDose(e), true
	case "resourcechange":
		return c.spellLine("SPELL_ENERGIZE", e, c.advanced(e),
			itoa(e.ResourceChange), itoa(e.Waste), itoa(e.ResourceChangeType), itoa(e.MaxResourceAmount)), true
	case "absorbed":
		return c.absorbed(e), true
	case "summon":
		return c.spellLine("SPELL_SUMMON", e), true
	case "create":
		return c.spellLine("SPELL_CREATE", e), true
	case "resurrect":
		return c.spellLine("SPELL_RESURRECT", e), true
	case "extraattacks":
		return c.spellLine("SPELL_EXTRA_ATTACKS", e, itoa(e.Extra)), true
	case "interrupt":
		return c.spellLine("SPELL_INTERRUPT", e, c.extraSpell(e)), true
	case "dispel":
		kind := "DEBUFF"
		if e.IsBuff {
			kind = "BUFF"
		}
		return c.spellLine("SPELL_DISPEL", e, c.extraSpell(e), kind), true
	case "death":
		return c.death(e)
	case "combatantinfo":
		return c.combatant(e), true
	}
	return "", false
}

func (c *Converter) source(e Event) unit {
	return c.roster.of(e.SourceID, e.Source, e.SourceInstance, e.SourceIsFriendly)
}

func (c *Converter) target(e Event) unit {
	return c.roster.of(e.TargetID, e.Target, e.TargetInstance, e.TargetIsFriendly)
}

// spellLine is name, source, target, the spell, then rest.
func (c *Converter) spellLine(name string, e Event, rest ...string) string {
	parts := append([]string{name, c.source(e).field(), c.target(e).field(), spell(e.Ability)}, rest...)
	return strings.Join(parts, ",")
}

func spell(a Ability) string {
	return fmt.Sprintf("%d,%s,0x%x", a.GUID, quote(a.Name), a.Type)
}

func (c *Converter) extraSpell(e Event) string {
	if e.ExtraAbility == nil {
		return "0,nil,0x0"
	}
	return spell(*e.ExtraAbility)
}

// advanced is the 19-field advanced block, of the unit WCL says it describes; an event WCL
// carries no block for writes an empty one, which the engine reads as no information.
func (c *Converter) advanced(e Event) string {
	var info unit
	switch e.ResourceActor {
	case 1:
		info = c.source(e)
	case 2:
		info = c.target(e)
	default:
		return emptyAdvanced
	}
	owner := info.owner
	if owner == "" {
		owner = units.NoGUID
	}
	var power Resource
	if len(e.ClassResources) > 0 {
		power = e.ClassResources[0]
	}
	level := 0
	if info.player {
		level = playerLevel
	}
	return fmt.Sprintf("%s,%s,%d,%d,%d,%d,%d,0,0,%d,%d,%d,%d,%d,%.2f,%.2f,%d,%.4f,%d",
		info.guid, owner, e.HitPoints, e.MaxHitPoints, e.AttackPower, e.SpellPower, e.Armor,
		e.Absorb, power.Type, power.Amount, power.Max, power.Cost,
		float64(e.X)/100, float64(e.Y)/100, e.MapID, float64(e.Facing)/100, level)
}

// emptyAdvanced is an advanced block that names no unit.
var emptyAdvanced = units.NoGUID + "," + units.NoGUID + ",0,0,0,0,0,0,0,0,-1,0,0,0,0.00,0.00,0,0.0000,0"

// damagePrefix is the prefix the client writes for a hit: a swing, a ranged auto attack,
// a periodic tick, or a spell.
func damagePrefix(e Event) string {
	switch {
	case e.Ability.GUID == meleeSpellID:
		return "SWING"
	case e.Ability.GUID == autoShotSpellID || e.Ability.GUID == shootSpellID:
		return "RANGE"
	case e.Tick:
		return "SPELL_PERIODIC"
	}
	return "SPELL"
}

func (c *Converter) damage(e Event) string {
	prefix := damagePrefix(e)
	if miss, ok := missOf(e); ok {
		return c.missed(e, prefix, miss)
	}
	head := []string{prefix + "_DAMAGE", c.source(e).field(), c.target(e).field()}
	if prefix != "SWING" {
		head = append(head, spell(e.Ability))
	}
	// The log's amount includes the overkill; WCL's does not.
	overkill := int64(-1)
	if e.Overkill > 0 {
		overkill = e.Overkill
	}
	base := e.Unmit
	if base == 0 {
		base = e.Amount
	}
	parts := append(head, c.advanced(e),
		itoa(e.Amount+max(e.Overkill, 0)), itoa(base), itoa(overkill), itoa(e.Ability.Type),
		itoa(e.Resisted), itoa(e.Blocked), itoa(e.Absorbed),
		boolField(isCrit(e.HitType)), boolField(e.HitType == hitGlancing), boolField(e.HitType == hitCrushing))
	if prefix != "SWING" {
		parts = append(parts, scope(e))
	}
	return strings.Join(parts, ",")
}

// missOf is the miss type of a hit that did no damage: a miss, an avoidance, or a hit a
// shield ate whole.
func missOf(e Event) (string, bool) {
	if miss, ok := missTypes[e.HitType]; ok {
		return miss, true
	}
	if e.Amount == 0 && e.Absorbed > 0 {
		return "ABSORB", true
	}
	return "", false
}

// missed is the _MISSED line. A full absorb carries the amount it ate; the area tag
// follows a spell or periodic miss, never a swing or a ranged one.
func (c *Converter) missed(e Event, prefix, miss string) string {
	parts := []string{prefix + "_MISSED", c.source(e).field(), c.target(e).field()}
	if prefix != "SWING" {
		parts = append(parts, spell(e.Ability))
	}
	parts = append(parts, miss, "nil")
	if miss == "ABSORB" {
		parts = append(parts, itoa(e.Absorbed), itoa(max(e.Unmit, e.Absorbed)), boolField(isCrit(e.HitType)))
	}
	if prefix == "SPELL" || prefix == "SPELL_PERIODIC" {
		parts = append(parts, scope(e))
	}
	return strings.Join(parts, ",")
}

// heal writes the client's heal fields: healedToHP, amount (which includes the overheal
// and a heal absorb), overheal, absorbed, critical. WCL's amount is the effective heal.
func (c *Converter) heal(e Event) string {
	name := "SPELL_HEAL"
	if e.Tick {
		name = "SPELL_PERIODIC_HEAL"
	}
	toHP := e.Amount + e.Overheal
	return c.spellLine(name, e, c.advanced(e),
		itoa(toHP), itoa(toHP+e.Absorbed), itoa(e.Overheal), itoa(e.Absorbed), boolField(e.HitType == hitCrit))
}

func (c *Converter) aura(e Event) string {
	name := map[string]string{
		"applybuff": "SPELL_AURA_APPLIED", "applydebuff": "SPELL_AURA_APPLIED",
		"removebuff": "SPELL_AURA_REMOVED", "removedebuff": "SPELL_AURA_REMOVED",
		"refreshbuff": "SPELL_AURA_REFRESH", "refreshdebuff": "SPELL_AURA_REFRESH",
	}[e.Type]
	return c.spellLine(name, e, auraType(e.Type))
}

func (c *Converter) auraDose(e Event) string {
	name := "SPELL_AURA_APPLIED_DOSE"
	if strings.HasPrefix(e.Type, "remove") {
		name = "SPELL_AURA_REMOVED_DOSE"
	}
	return c.spellLine(name, e, auraType(e.Type), itoa(e.Stack))
}

func auraType(t string) string {
	if strings.Contains(t, "debuff") {
		return "DEBUFF"
	}
	return "BUFF"
}

// absorbed is SPELL_ABSORBED: the attacker, the shielded target, the attacking spell (a
// swing names none), the shield's caster and its spell, and the amount it ate.
func (c *Converter) absorbed(e Event) string {
	attacker := c.roster.byID(e.Attacker, e.AttackerI, !e.TargetIsFriendly)
	parts := []string{"SPELL_ABSORBED", attacker.field(), c.target(e).field()}
	if e.ExtraAbility != nil && e.ExtraAbility.GUID != meleeSpellID {
		parts = append(parts, spell(*e.ExtraAbility))
	}
	parts = append(parts, c.source(e).field(), spell(e.Ability), itoa(e.Amount), itoa(e.Amount), "nil")
	return strings.Join(parts, ",")
}

// death is UNIT_DIED for the unit that died. A feign is no death.
func (c *Converter) death(e Event) (string, bool) {
	if e.Feign {
		return "", false
	}
	return strings.Join([]string{"UNIT_DIED", noUnit.field(), c.target(e).field(), "0"}, ","), true
}

// combatant is the version 22 COMBATANT_INFO line: the GUID, faction, the stat block in
// the v22 order (layout.RetailV22's StatIndex), the spec, talents, gear and auras.
func (c *Converter) combatant(e Event) string {
	who := c.source(e)
	stats := []int64{
		e.Faction, e.Strength, e.Agility, e.Stamina, e.Intellect, e.Dodge, e.Parry, e.Block, 0,
		e.CritMelee, e.CritRanged, e.CritSpell, 0, 0, e.HasteMelee, e.HasteRange, e.HasteSpell,
		0, 0, 0, 0, 0, e.Armor, e.SpecID,
	}
	parts := []string{"COMBATANT_INFO", who.guid}
	for _, s := range stats {
		parts = append(parts, itoa(s))
	}
	parts = append(parts, talents(e.TalentTree), "(0,0,0,0)", gear(e.Gear), c.auras(e.Auras), "0", "0", "0", "0")
	return strings.Join(parts, ",")
}

func talents(tree []Talent) string {
	out := make([]string, 0, len(tree))
	for _, t := range tree {
		out = append(out, fmt.Sprintf("(%d,%d,%d)", t.NodeID, t.ID, t.Rank))
	}
	return "[" + strings.Join(out, ",") + "]"
}

func gear(items []Item) string {
	out := make([]string, 0, len(items))
	for _, it := range items {
		enchants := ""
		if it.PermanentEnchant != 0 || it.TemporaryEnchant != 0 {
			enchants = fmt.Sprintf("%d,%d,0", it.PermanentEnchant, it.TemporaryEnchant)
		}
		gems := make([]int64, 0, len(it.Gems))
		for _, g := range it.Gems {
			gems = append(gems, g.ID)
		}
		out = append(out, fmt.Sprintf("(%d,%d,(%s),(%s),(%s))", it.ID, it.ItemLevel, enchants, ints(it.BonusIDs), ints(gems)))
	}
	return "[" + strings.Join(out, ",") + "]"
}

// auras is the flat source, spell list the engine reads (event.auraList).
func (c *Converter) auras(list []Aura) string {
	out := make([]string, 0, 2*len(list))
	for _, a := range list {
		out = append(out, c.roster.byID(a.Source, 0, true).guid, itoa(a.Ability))
	}
	return "[" + strings.Join(out, ",") + "]"
}

func ints(v []int64) string {
	out := make([]string, len(v))
	for i, n := range v {
		out[i] = itoa(n)
	}
	return strings.Join(out, ",")
}

func isCrit(hit int64) bool {
	return hit == hitCrit || hit == hitBlockedCrit || hit == hitResistedCrit
}

func scope(e Event) string {
	if e.IsAoE {
		return "AOE"
	}
	return "ST"
}

func boolField(b bool) string {
	if b {
		return "1"
	}
	return "nil"
}

func boolInt(b bool) int {
	if b {
		return 1
	}
	return 0
}

func itoa(n int64) string { return strconv.FormatInt(n, 10) }
