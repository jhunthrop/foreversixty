// logs/engine/summary/summary.go
// Package summary turns a fight's events into the tables the report page
// opens without a query. Everything is a running accumulator fed one event
// at a time, so Snapshot during a live fight costs no more than a sort.
package summary

import (
	"sort"
	"time"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
	"github.com/jhunthrop/foreversixty/logs/engine/fight"
	"github.com/jhunthrop/foreversixty/logs/engine/mechanics"
	"github.com/jhunthrop/foreversixty/logs/engine/units"
)

// Options tunes the accumulators. Every lookup table is injected: the
// engine ships no spell ids of its own.
type Options struct {
	// Bucket is the width of the per-second series. Default one second.
	Bucket time.Duration
	// ActiveGap is how long an actor counts as active after each action.
	// Default 1.5 seconds.
	ActiveGap time.Duration
	// DeathHealWindow is how many heals to keep before each death; more
	// than the damage window because a healer's ticks come thick.
	DeathHealWindow int
	// DeathWindow is how many damage events to keep before each death.
	// Default ten, which is what the deaths view shows.
	DeathWindow int
	// DeathRecapWindow is how far before each death a kept hit or heal may
	// be: ten hits can span minutes on a pull where nothing threatened the
	// player until the end. Default twenty seconds, what the recap says.
	DeathRecapWindow time.Duration
	// DeathAuraWindow is how far back to look for auras applied and
	// removed around a death. Default ten seconds.
	DeathAuraWindow time.Duration
	// Registry names units and resolves pet owners. Required.
	Registry *units.Registry
	// Threat computes threat per point of damage and healing. Default
	// BaseThreat{}, which reports itself as incomplete.
	Threat ThreatModel
	// SpecNames maps a COMBATANT_INFO spec id to the spec's name.
	SpecNames map[int64]string
	// Mechanics is the curated table for the fight's encounter; nil when there is none.
	Mechanics *mechanics.Table
	// EngagedWindow is how long after dealing or taking damage a hostile unit
	// still counts as engaged, for spreading healing threat. Default ten seconds.
	EngagedWindow time.Duration
}

// DefaultOptions returns the values the session uses. Registry must still
// be set by the caller.
func DefaultOptions() Options {
	return Options{
		Bucket:           time.Second,
		ActiveGap:        1500 * time.Millisecond,
		DeathWindow:      10,
		DeathHealWindow:  40,
		DeathAuraWindow:  10 * time.Second,
		DeathRecapWindow: 20 * time.Second,
		Threat:           BaseThreat{},
		EngagedWindow:    10 * time.Second,
	}
}

func (o Options) withDefaults() Options {
	d := DefaultOptions()
	if o.Bucket <= 0 {
		o.Bucket = d.Bucket
	}
	if o.ActiveGap <= 0 {
		o.ActiveGap = d.ActiveGap
	}
	if o.DeathWindow <= 0 {
		o.DeathWindow = d.DeathWindow
	}
	if o.DeathHealWindow <= 0 {
		o.DeathHealWindow = d.DeathHealWindow
	}
	if o.DeathRecapWindow <= 0 {
		o.DeathRecapWindow = d.DeathRecapWindow
	}
	if o.DeathAuraWindow <= 0 {
		o.DeathAuraWindow = d.DeathAuraWindow
	}
	if o.Threat == nil {
		o.Threat = d.Threat
	}
	if o.EngagedWindow <= 0 {
		o.EngagedWindow = d.EngagedWindow
	}
	return o
}

// Summary is everything precomputed for one fight.
type Summary struct {
	EngineVersion string `json:"engine_version"`
	FightIndex    int    `json:"fight_index"`
	DurationMS    int64  `json:"duration_ms"`
	// EncounterID, Difficulty and Kill mirror fight.Fight's own fields
	// (fight.go:37-42). They are additive: the rating engine
	// (logs/engine/rating) is a pure function over summary.Summary alone
	// (never fight.Fight, per that package's own "why a new package, not a
	// change to summary" ruling), and needs a fight-level bracket key
	// (encounter_id, difficulty) and the wipe rule (§2 of
	// docs/superpowers/specs/2026-09-21-performance-rating-design.md) to
	// know whether to exclude Output. Nothing else in this package reads
	// them; they are carried through from Snapshot's own f fight.Fight.
	EncounterID int64 `json:"encounter_id,omitempty"`
	// EncounterName is the name ENCOUNTER_START gave the encounter. A fight's events do not
	// carry it (the Parquet schema has no column for the payload), so this is how a live
	// bundle tells the ingest what the pull was called; a client's encounter table lacks
	// new raids' bosses, and the boss unit's name is not always the encounter's.
	EncounterName string `json:"encounter_name,omitempty"`
	Difficulty    int64  `json:"difficulty,omitempty"`
	// Kill is omitempty: absent means not a kill, the same assumption
	// every existing consumer of a Summary already makes (fight.Fight's
	// own Kill has no such convention to inherit, since Fight is never
	// partially absent the way a wipe leaves this field at its zero
	// value) -- sim/adapter builds a Summary directly, never sets Kill at
	// all, and a bare "kill" carried an unqualified false into every sim
	// golden fixture until this was caught in review.
	Kill bool `json:"kill,omitempty"`

	DamageDone   []Actor `json:"damage_done"`
	DamageTaken  []Actor `json:"damage_taken"`
	Healing      []Actor `json:"healing"`
	HealingTaken []Actor `json:"healing_taken"`

	Deaths         []Death         `json:"deaths"`
	Auras          []AuraTrack     `json:"auras"`
	Casts          []CastRow       `json:"casts"`
	Interrupts     []ExchangeRow   `json:"interrupts"`
	Dispels        []ExchangeRow   `json:"dispels"`
	Resources      []ResourceTrack `json:"resources"`
	Threat         []ThreatRow     `json:"threat"`
	ThreatByTarget []ThreatPair    `json:"threat_by_target"`
	Taunts         []Taunt         `json:"taunts"`
	Combatants     []CombatantRow  `json:"combatants"`
	Roster         []RosterRow     `json:"roster"`

	Mechanics MechanicsBlock `json:"mechanics"`
	// Phases are the stretches this fight was fought in, from the encounter's
	// curated table. Empty for an encounter with no table, no phases, or a pull
	// that never reached one.
	Phases []Phase `json:"phases"`
}

// threatPair is one player's running threat on one enemy: the total, and the
// per-second buckets it was built in. Kept as float64 so the rounding happens
// once, at Snapshot, rather than compounding over a fight's worth of heals.
type threatPair struct {
	total  float64
	series []float64
}

// Accumulator folds a fight's events into a Summary.
type Accumulator struct {
	opt   Options
	start time.Time
	end   time.Time

	damageDone   map[string]*actor
	damageTaken  map[string]*actor
	healingDone  map[string]*actor
	healingTaken map[string]*actor

	active      map[string]*activity
	deaths      []*death
	recent      map[string][]DamageRef
	recentHeals map[string][]HealRef
	auras       map[auraKey]*auraTrack
	// spellNames is every spell id an event named, so a track seeded from
	// a combatant snapshot can be named by any line that mentions the
	// spell, not only an aura line on the same target.
	spellNames map[int64]string
	// creatureCasts is the creature that last cast each spell name, so a boss debuff the
	// game writes as its carrier's own aura can be laid at the caster's door (blame.go).
	creatureCasts map[string]string
	// playerCasts is the spell names each player cast, so a sourceless backlash of their
	// own spell (Shadow Word: Death) reads as theirs (blame.go).
	playerCasts map[string]map[string]bool
	casts       map[castKey]*castRow
	pending     map[castKey]time.Time
	exchanges   map[exchangeKey]*ExchangeRow
	resources   map[resourceKey]*resourceTrack
	threat      map[string]float64
	// threatBy is per-target threat: player guid -> enemy guid -> the pair.
	threatBy map[string]map[string]*threatPair
	// engaged is the last instant each hostile unit dealt or took damage,
	// for spreading healing threat over whatever it is in combat with.
	engaged map[string]time.Time
	taunts  []Taunt
	// swings holds each SWING_DAMAGE until its SWING_DAMAGE_LANDED arrives or
	// the echo passes: the landed line is what the target took, absorbs and
	// all, and the swing line is what the attacker threw.
	swings []event.Event
	// The last cast of each taunt, so its debuff landing is not a second taunt.
	tauntCasts map[tauntKey]int64
	combatants map[string]*event.Combatant
	// levels is the highest item level the advanced block gave each unit on a
	// line whose block describes that unit (the player's own lines).
	levels map[string]int64
	// mechanicHits is spell id -> player guid -> the hit tally, folded from
	// the Damage case for every spell the fight's mechanics table lists.
	mechanicHits map[int64]map[string]*MechanicHit
	// mechanicCasts is, per listed interrupt spell, every cast an enemy began
	// and when it was stopped, so an effect tick can be laid against the cast
	// it belongs to; mechanicEffects is every tick of a listed effect id.
	mechanicCasts   map[int64][]mechanicCast
	mechanicEffects map[int64][]mechanicEffect
	// phaseAt is the first instant each of the encounter's phase triggers fired,
	// by its index in the table's Phases.
	phaseAt map[int]time.Time
}

// New returns an accumulator for one fight.
func New(o Options) *Accumulator {
	return &Accumulator{
		opt:             o.withDefaults(),
		damageDone:      map[string]*actor{},
		damageTaken:     map[string]*actor{},
		healingDone:     map[string]*actor{},
		healingTaken:    map[string]*actor{},
		active:          map[string]*activity{},
		recent:          map[string][]DamageRef{},
		recentHeals:     map[string][]HealRef{},
		auras:           map[auraKey]*auraTrack{},
		spellNames:      map[int64]string{},
		creatureCasts:   map[string]string{},
		playerCasts:     map[string]map[string]bool{},
		casts:           map[castKey]*castRow{},
		pending:         map[castKey]time.Time{},
		exchanges:       map[exchangeKey]*ExchangeRow{},
		resources:       map[resourceKey]*resourceTrack{},
		threat:          map[string]float64{},
		threatBy:        map[string]map[string]*threatPair{},
		engaged:         map[string]time.Time{},
		combatants:      map[string]*event.Combatant{},
		levels:          map[string]int64{},
		mechanicHits:    map[int64]map[string]*MechanicHit{},
		mechanicCasts:   map[int64][]mechanicCast{},
		mechanicEffects: map[int64][]mechanicEffect{},
		phaseAt:         map[int]time.Time{},
	}
}

// Start marks the fight's beginning, which the per-second series and every
// millisecond offset are measured from.
func (a *Accumulator) Start(at time.Time) {
	a.start, a.end = at, at
}

// ms is the offset of t from the fight's start, never negative.
func (a *Accumulator) ms(t time.Time) int64 {
	if t.Before(a.start) {
		return 0
	}
	return t.Sub(a.start).Milliseconds()
}

func (a *Accumulator) bucket(t time.Time) int {
	if t.Before(a.start) {
		return 0
	}
	return int(t.Sub(a.start) / a.opt.Bucket)
}

// name resolves a display name through the registry.
func (a *Accumulator) name(guid string) string {
	// The game's null GUID is the source of falling, drowning and the
	// fight's own hazards; a table that prints it as sixteen zeros tells
	// the reader nothing.
	if guid == units.NoGUID {
		return "Environment"
	}
	if a.opt.Registry == nil {
		return guid
	}
	return a.opt.Registry.Name(guid)
}

// owner resolves a pet to its player so pet damage lands on the player's
// row, which is what every table in the report shows.
func (a *Accumulator) owner(guid string) string {
	if a.opt.Registry == nil {
		return guid
	}
	return a.opt.Registry.Owner(guid)
}

// swingEcho is how long after a SWING_DAMAGE its SWING_DAMAGE_LANDED can
// follow and still be the same swing; the two are a few milliseconds apart.
const swingEcho = 250 * time.Millisecond

// Add folds one event in. Events must arrive in the order they were logged.
//
// A melee swing is logged twice: SWING_DAMAGE with what the attacker threw,
// and SWING_DAMAGE_LANDED with what the target took -- the amount after a
// shield soaked it, the absorb, the overkill and the health it left. A swing
// a shield ate in full is 11,097 on the first line and 0 on the second, so
// the first is held until the second arrives and folded with its figures;
// a swing with no landed line within the echo is folded as it was thrown.
func (a *Accumulator) Add(e event.Event) {
	// A _SUPPORT line restates damage or healing already reported on
	// another line, attributing a slice of it to the player whose buff
	// caused it (an Augmentation Evoker's Ebon Might, for instance).
	// Counting it would double every augmented hit, so the accumulator
	// skips it. Attributing support damage to the supporter is a report
	// question and belongs to whichever lane owns that view.
	if e.Supporter != "" {
		return
	}
	a.flushSwings(e.Time)
	if e.Kind == event.Damage && e.Name == "SWING_DAMAGE" {
		a.noteTime(e)
		a.swings = append(a.swings, e)
		return
	}
	if e.Kind == event.DamageLanded {
		if i := a.pendingSwing(e); i >= 0 {
			swing := a.swings[i]
			a.swings = append(a.swings[:i], a.swings[i+1:]...)
			a.addNow(landedSwing(swing, e))
		}
	}
	a.addNow(e)
}

// noteTime keeps the fight's first and last instants, held swings included.
func (a *Accumulator) noteTime(e event.Event) {
	if a.start.IsZero() {
		a.start = e.Time
	}
	if e.Time.After(a.end) {
		a.end = e.Time
	}
}

// flushSwings folds the held swings whose echo has passed by `now`, in order.
func (a *Accumulator) flushSwings(now time.Time) {
	for len(a.swings) > 0 && now.Sub(a.swings[0].Time) > swingEcho {
		swing := a.swings[0]
		a.swings = a.swings[1:]
		a.addNow(swing)
	}
}

// pendingSwing is the index of the held swing a landed line repeats: the
// latest from the same attacker at the same target, or -1.
func (a *Accumulator) pendingSwing(landed event.Event) int {
	for i := len(a.swings) - 1; i >= 0; i-- {
		if a.swings[i].Source.GUID == landed.Source.GUID && a.swings[i].Dest.GUID == landed.Dest.GUID {
			return i
		}
	}
	return -1
}

// landedSwing is the swing as it landed: the throw's line with the target's
// figures written over it, each where the landed line carries one.
func landedSwing(swing, landed event.Event) event.Event {
	out := swing
	if landed.Amount.OK {
		out.Amount = landed.Amount
	}
	if landed.Overkill.OK {
		out.Overkill = landed.Overkill
	}
	if landed.Absorbed.OK {
		out.Absorbed = landed.Absorbed
	}
	// A swing that landed for nothing was soaked in full, whether the landed line says
	// so (one client writes the absorb there) or leaves it on a SPELL_ABSORBED line of
	// its own (another writes 0): what was thrown is what the shield ate.
	if landed.Amount.OK && landed.Amount.V == 0 && out.Absorbed.V < swing.Amount.V {
		out.Absorbed = event.OptInt{V: swing.Amount.V, OK: true}
	}
	if landed.Blocked.OK {
		out.Blocked = landed.Blocked
	}
	if landed.Resisted.OK {
		out.Resisted = landed.Resisted
	}
	return out
}

// addNow folds one event in, held or not.
func (a *Accumulator) addNow(e event.Event) {
	a.noteTime(e)
	if e.Spell.ID != 0 && e.Spell.Name != "" {
		a.spellNames[e.Spell.ID] = e.Spell.Name
	}
	a.addDamageAndHealing(e)
	a.addCastsAndExchanges(e)
	a.noteCreatureCast(e)
	a.noteMechanicCast(e)
	a.notePhase(e)
	a.noteTaunt(e)
	a.addAuras(e)
	a.addResources(e)
	a.addDeaths(e)
	a.noteLevel(e)
	if e.Kind == event.CombatantInfo && e.Combatant != nil {
		a.combatants[e.Combatant.GUID] = e.Combatant
		a.seedAuras(e)
	}
}

// seedAuras opens a track for every aura the combatant snapshot says was
// already up at the pull. The log writes no APPLIED line for those, so
// without this a flask, a raid buff or a mitigation cast just before the
// pull read as absent until it dropped, and uptime was a floor. The
// snapshot carries only spell ids: the track is named by the first aura
// event that mentions the spell, and "Spell #id" if none ever does.
func (a *Accumulator) seedAuras(e event.Event) {
	for _, aura := range e.Combatant.Auras {
		if aura.SpellID == 0 {
			continue
		}
		key := auraKey{target: e.Combatant.GUID, spellID: aura.SpellID}
		if tr, ok := a.auras[key]; ok {
			// Applied before the snapshot was written: the snapshot still
			// says it was up at the pull.
			tr.Seeded = true
			continue
		}
		tr := &auraTrack{appliers: map[string]bool{}}
		tr.TargetGUID, tr.TargetName = e.Combatant.GUID, a.name(e.Combatant.GUID)
		tr.SpellID, tr.Name, tr.Type, tr.Seeded = aura.SpellID, "", "BUFF", true
		tr.open, tr.openAt, tr.openStacks = true, e.Time, 1
		tr.openSource = aura.SourceGUID
		if aura.SourceGUID != "" && aura.SourceGUID != units.NoGUID {
			tr.appliers[aura.SourceGUID] = true
		}
		a.auras[key] = tr
	}
}

// Snapshot renders the tables. It sorts and copies but does not mutate the
// accumulator, and every slice and map it hands out is the caller's own, so
// it is safe to call every few seconds during a live fight and to serialise
// the result while the parse goes on.
func (a *Accumulator) Snapshot(f fight.Fight, engineVersion string) Summary {
	// A swing held for its landed line at the fight's very end is folded as thrown.
	a.flushSwings(a.end.Add(2 * swingEcho))
	// The fight's own wall length, the same figure the fight list shows, so a pull has
	// one length everywhere and every per-second figure divides by it. A fight still
	// open has no end yet, so it runs to the last event seen.
	dur := a.end.Sub(a.start)
	if !f.InProgress && f.End.After(f.Start) {
		dur = f.End.Sub(f.Start)
	}
	if dur < 0 {
		dur = 0
	}
	s := Summary{
		EngineVersion:  engineVersion,
		FightIndex:     f.Index,
		DurationMS:     dur.Milliseconds(),
		EncounterID:    f.EncounterID,
		Difficulty:     f.Difficulty,
		Kill:           f.Kill,
		DamageDone:     a.actors(a.damageDone),
		DamageTaken:    a.actors(a.damageTaken),
		Healing:        a.actors(a.healingDone),
		HealingTaken:   a.actors(a.healingTaken),
		Deaths:         a.deathRows(),
		Auras:          a.auraRows(),
		Casts:          a.castRows(),
		Interrupts:     a.exchangeRows("interrupt"),
		Dispels:        a.exchangeRows("dispel"),
		Resources:      a.resourceRows(),
		Threat:         a.threatRows(),
		ThreatByTarget: a.threatPairs(),
		Taunts:         a.tauntRows(),
		Combatants:     a.combatantRows(),
	}
	s.Mechanics = a.mechanicsBlock(s.Deaths)
	s.Phases = a.phaseRows(s.DurationMS)
	s.Roster = a.rosterRows(f, s)
	if f.Kind == fight.Encounter {
		s.EncounterName = f.Name
	}
	return s
}

// copySlice returns a copy of s. Snapshot hands its result to a caller
// that may hold it while the accumulator keeps folding events in, so every
// slice that comes out of accumulator state is copied on the way: an
// already-rendered snapshot must never change underneath its reader, and a
// companion serialising one off the parse goroutine must not race.
func copySlice[T any](s []T) []T {
	if s == nil {
		return nil
	}
	return append(make([]T, 0, len(s)), s...)
}

// copyMap is copySlice for the maps Snapshot hands out.
func copyMap[K comparable, V any](m map[K]V) map[K]V {
	if m == nil {
		return nil
	}
	c := make(map[K]V, len(m))
	for k, v := range m {
		c[k] = v
	}
	return c
}

// sortActors orders rows by effective amount descending, then GUID, so two
// runs over the same input produce the same bytes.
func sortActors(rows []Actor) {
	sort.Slice(rows, func(i, j int) bool {
		if rows[i].Effective != rows[j].Effective {
			return rows[i].Effective > rows[j].Effective
		}
		return rows[i].GUID < rows[j].GUID
	})
}
