// logs/engine/fight/fight.go
// Package fight splits a log into fights. ENCOUNTER_START names a fight;
// everything else is segmented by gaps in hostile combat and labelled
// "Trash" with the zone, which is what makes dungeon logs with no encounter
// events work the same way as raid logs.
package fight

import (
	"sort"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
	"github.com/jhunthrop/foreversixty/logs/engine/units"
)

// Kind separates named encounters from everything else.
type Kind string

// The kinds. The strings are stable: they appear in report.json.
const (
	Encounter Kind = "encounter"
	Trash     Kind = "trash"
)

// Marker is a raid target marker seen on a unit during the fight.
type Marker struct {
	GUID string    `json:"guid"`
	Name string    `json:"name"`
	Flag uint32    `json:"flag"`
	Time time.Time `json:"time"`
}

// Fight is one segment of the log.
type Fight struct {
	Index       int       `json:"index"`
	Kind        Kind      `json:"kind"`
	EncounterID int64     `json:"encounter_id,omitempty"`
	Name        string    `json:"name"`
	Difficulty  int64     `json:"difficulty,omitempty"`
	Size        int64     `json:"size,omitempty"`
	Kill        bool      `json:"kill"`
	InProgress  bool      `json:"in_progress"`
	ZoneID      int64     `json:"zone_id,omitempty"`
	Zone        string    `json:"zone,omitempty"`
	Start       time.Time `json:"start"`
	End         time.Time `json:"end"`
	StartLine   int64     `json:"start_line"`
	EndLine     int64     `json:"end_line"`
	StartOffset int64     `json:"start_offset"`
	EndOffset   int64     `json:"end_offset"`
	Players     []string  `json:"players"`
	// Group is the players flagged MINE, PARTY or RAID while this fight
	// ran: the logger's group as it stood for this pull. See Counter.
	Group   []string `json:"group"`
	Markers []Marker `json:"markers,omitempty"`
	// MobDeaths is how many hostile NPCs died in range, each counted once.
	MobDeaths int `json:"mob_deaths"`
	// GroupKills is how many of those the group killed.
	GroupKills int `json:"group_kills"`
	// Deaths is every player death in range; GroupDeaths only the group's.
	Deaths      int `json:"deaths"`
	GroupDeaths int `json:"group_deaths"`
	// BossHealthPct is the boss's health, as a percentage, the last time
	// the log showed it: what a wipe got the boss down to. Zero on a kill
	// and on trash; -1 when no advanced block ever named the boss.
	BossHealthPct float64 `json:"boss_health_pct,omitempty"`

	counts  *Counter
	boss    BossWatch
	markers map[string]Marker
}

// Duration is the fight's wall length.
func (f *Fight) Duration() time.Duration {
	if f.End.Before(f.Start) {
		return 0
	}
	return f.End.Sub(f.Start)
}

// Options tunes segmentation.
type Options struct {
	// Gap closes a trash fight when hostile combat has been quiet this long.
	Gap time.Duration
	// MinTrash drops a trash segment shorter than this: a single stray
	// swing in a city is not a fight.
	MinTrash time.Duration
	// Trailing keeps an encounter open after ENCOUNTER_END so that the
	// damage-over-time ticks that land afterwards are counted.
	Trailing time.Duration
	// CritterMaxHP is the most maximum health a neutral unit can have and
	// still be a critter, never a mob death (see Counter). The game data in
	// this repository has no creature types, so the line is drawn by health:
	// a critter has a handful of points, the weakest level-one neutral beast
	// on Forever has 42. Zero takes the default.
	CritterMaxHP int64
	// FeignDeathSpells are the spell ids of a hunter's Feign Death. A player
	// UNIT_DIED within FeignDeathWindow after that player's own cast of one
	// is held as a possible feign, and taken back if the player then acts
	// (see Counter). The Forever build's spell data has one, 5384; the other
	// "Feign Death" names in it are talents and creature spells. Nil takes
	// the default.
	FeignDeathSpells []int64
	// FeignDeathWindow is how soon after the cast the death must come. Zero
	// takes the default, one second.
	FeignDeathWindow time.Duration
}

// DefaultOptions are the values the CLI and the session use. A zero Gap
// takes the default; a zero MinTrash or Trailing disables that behaviour on
// purpose, so pass a negative value to ask for the default instead.
func DefaultOptions() Options {
	return Options{Gap: 5 * time.Second, MinTrash: 3 * time.Second, Trailing: 2 * time.Second,
		CritterMaxHP: 10, FeignDeathSpells: []int64{5384}, FeignDeathWindow: time.Second}
}

func (o Options) withDefaults() Options {
	d := DefaultOptions()
	if o.Gap <= 0 {
		o.Gap = d.Gap
	}
	if o.MinTrash < 0 {
		o.MinTrash = d.MinTrash
	}
	if o.Trailing < 0 {
		o.Trailing = d.Trailing
	}
	if o.CritterMaxHP <= 0 {
		o.CritterMaxHP = d.CritterMaxHP
	}
	if o.FeignDeathSpells == nil {
		o.FeignDeathSpells = d.FeignDeathSpells
	}
	if o.FeignDeathWindow <= 0 {
		o.FeignDeathWindow = d.FeignDeathWindow
	}
	return o
}

// Step is the segmenter's verdict on one event.
type Step struct {
	// Closed is a fight that ended before this event was assigned. It is
	// nil when nothing closed, and nil for a trash segment too short to
	// report.
	Closed *Fight
	// Fight is the fight this event belongs to, or nil when the event fell
	// outside any fight.
	Fight *Fight
	// Opened is true when Fight was opened by this event.
	Opened bool
	// Discarded is true when a fight ended and was dropped rather than
	// reported, which today means a trash segment shorter than MinTrash.
	// Closed is nil in that case, so without this a caller holding an
	// accumulator for the segment would never learn it can let go of it.
	Discarded bool
}

// State is the segmenter in a form that survives a restart.
type State struct {
	Next      int       `json:"next"`
	Open      *Fight    `json:"open,omitempty"`
	Zone      string    `json:"zone,omitempty"`
	ZoneID    int64     `json:"zone_id,omitempty"`
	LastFight time.Time `json:"last_fight,omitempty"`
	Ending    bool      `json:"ending,omitempty"`
	EndAt     time.Time `json:"end_at,omitempty"`
}

// Segmenter turns a stream of events into fights.
type Segmenter struct {
	opt       Options
	next      int
	open      *Fight
	zone      string
	zoneID    int64
	lastFight time.Time
	ending    bool
	endAt     time.Time
}

// NewSegmenter returns a segmenter. Zero fields in o take their defaults.
func NewSegmenter(o Options) *Segmenter {
	return &Segmenter{opt: o.withDefaults(), next: 1}
}

// RestoreSegmenter rebuilds a segmenter from saved state.
func RestoreSegmenter(o Options, s State) *Segmenter {
	sg := NewSegmenter(o)
	sg.next, sg.zone, sg.zoneID = s.Next, s.Zone, s.ZoneID
	sg.lastFight, sg.ending, sg.endAt = s.LastFight, s.Ending, s.EndAt
	if s.Open != nil {
		f := *s.Open
		f.counts = restoreCounter(sg.opt, f)
		f.boss = NewBossWatch(f.Name)
		f.markers = map[string]Marker{}
		for _, m := range f.Markers {
			f.markers[m.GUID] = m
		}
		sg.open = &f
	}
	if sg.next == 0 {
		sg.next = 1
	}
	return sg
}

// State captures the segmenter for serialisation.
func (s *Segmenter) State() State {
	st := State{Next: s.next, Zone: s.zone, ZoneID: s.zoneID,
		LastFight: s.lastFight, Ending: s.ending, EndAt: s.endAt}
	if s.open != nil {
		f := *s.open
		s.open.counts.Apply(&f)
		f.Markers = s.open.snapshotMarkers()
		st.Open = &f
	}
	return st
}

// Open returns the fight in progress, or nil.
func (s *Segmenter) Open() *Fight {
	if s.open == nil {
		return nil
	}
	f := *s.open
	s.open.counts.Apply(&f)
	f.Markers = s.open.snapshotMarkers()
	f.InProgress = true
	return &f
}

// closeInto closes the open fight and records the outcome on step,
// including the case where the fight was dropped rather than reported.
func (s *Segmenter) closeInto(step *Step, line, offset int64) {
	wasOpen := s.open != nil
	step.Closed = s.close(line, offset)
	step.Discarded = wasOpen && step.Closed == nil
}

// Feed assigns one event.
func (s *Segmenter) Feed(e event.Event) Step {
	var step Step

	if e.Kind == event.ZoneChange && e.Zone != nil {
		s.zone, s.zoneID = e.Zone.Name, e.Zone.ID
	}

	// An encounter boundary always wins over gap segmentation.
	if e.Kind == event.EncounterStart && e.Encounter != nil {
		s.closeInto(&step, e.Line, e.Offset)
		s.open = s.newFight(Encounter, e)
		s.open.EncounterID = e.Encounter.ID
		s.open.Name = e.Encounter.Name
		s.open.boss = NewBossWatch(e.Encounter.Name)
		s.open.Difficulty = e.Encounter.Difficulty
		s.open.Size = e.Encounter.Size
		step.Fight, step.Opened = s.open, true
		s.assign(e)
		return step
	}
	if e.Kind == event.EncounterEnd && e.Encounter != nil && s.open != nil && s.open.Kind == Encounter {
		s.open.Kill = e.Encounter.Kill
		s.assign(e)
		s.open.BossHealthPct = s.open.boss.Pct(s.open.Kill)
		step.Fight = s.open
		if s.opt.Trailing > 0 {
			s.ending, s.endAt = true, e.Time.Add(s.opt.Trailing)
		} else {
			s.closeInto(&step, e.Line, e.Offset)
		}
		return step
	}

	combat := hostileCombat(e)

	switch {
	case s.ending && !e.Time.Before(s.endAt):
		// The encounter's trailing window has run out.
		s.closeInto(&step, e.Line, e.Offset)
	case s.open != nil && s.open.Kind == Trash && e.Time.Sub(s.lastFight) > s.opt.Gap:
		// Hostile combat has been quiet for longer than the gap.
		s.closeInto(&step, e.Line, e.Offset)
	}

	if s.open == nil {
		if !combat {
			return step
		}
		s.open = s.newFight(Trash, e)
		s.open.Name = "Trash"
		step.Opened = true
	}
	if combat {
		s.lastFight = e.Time
	}
	s.assign(e)
	step.Fight = s.open
	return step
}

// Flush closes the fight still open at the end of the stream.
func (s *Segmenter) Flush() *Fight {
	if s.open == nil {
		return nil
	}
	return s.close(s.open.EndLine, s.open.EndOffset)
}

// Ending reports whether the open fight is an encounter that has logged
// ENCOUNTER_END and is only waiting out its trailing window.
func (s *Segmenter) Ending() bool { return s.open != nil && s.ending }

// CloseEnding closes an encounter that has logged ENCOUNTER_END without
// waiting for the event past its trailing window, which after a wipe can be
// minutes away. line and offset are those the next line of the stream will
// carry, so the fight is exactly the one that line would have closed. Nil
// when no encounter is ending: a pull still running and trash never close
// here.
func (s *Segmenter) CloseEnding(line, offset int64) *Fight {
	if !s.Ending() {
		return nil
	}
	return s.close(line, offset)
}

func (s *Segmenter) newFight(k Kind, e event.Event) *Fight {
	return &Fight{
		Index: s.next, Kind: k,
		ZoneID: s.zoneID, Zone: s.zone,
		Start: e.Time, End: e.Time,
		StartLine: e.Line, EndLine: e.Line,
		StartOffset: e.Offset, EndOffset: e.Offset,
		InProgress: true,
		counts:     NewCounter(s.opt),
		markers:    map[string]Marker{},
	}
}

func (s *Segmenter) assign(e event.Event) {
	f := s.open
	if f == nil {
		return
	}
	if f.Kind == Encounter {
		f.boss.Observe(e)
	}
	if e.Time.After(f.End) {
		f.End = e.Time
	}
	f.EndLine, f.EndOffset = e.Line, e.Offset
	f.counts.Observe(e)
	for _, u := range [...]event.Unit{e.Source, e.Dest} {
		if u.GUID == "" || u.GUID == units.NoGUID || u.Raid == 0 {
			continue
		}
		if _, seen := f.markers[u.GUID]; !seen {
			f.markers[u.GUID] = Marker{GUID: u.GUID, Name: u.Name, Flag: u.Raid, Time: e.Time}
		}
	}
}

// close ends the open fight at its own last event (assign keeps End there), never at
// the boundary that closed it - the end of a trailing window, the next pull, a logger
// restart - which no event of the fight carries. The ingest rebuilds a fight from its
// events alone (api/internal/engine.Rebuild) and verifies the duration exactly, so the
// session's end must be one the events give.
func (s *Segmenter) close(line, offset int64) *Fight {
	f := s.open
	s.open, s.ending = nil, false
	if f == nil {
		return nil
	}
	if line > f.EndLine {
		f.EndLine, f.EndOffset = line, offset
	}
	f.InProgress = false
	f.counts.Apply(f)
	// An encounter the log never ended (the stream stopped, the logger restarted) still
	// says how far the boss got. A restored fight that has not seen the boss since keeps
	// the reading ENCOUNTER_END already took.
	if f.Kind == Encounter && (f.boss.Seen() || f.BossHealthPct == 0) {
		f.BossHealthPct = f.boss.Pct(f.Kill)
	}
	f.Markers = f.snapshotMarkers()
	if f.Kind == Trash && f.Duration() < s.opt.MinTrash {
		return nil // too short to be a fight; the index is not consumed
	}
	f.Index = s.next
	s.next++
	return f
}

func (f *Fight) snapshotMarkers() []Marker {
	out := make([]Marker, 0, len(f.markers))
	for _, m := range f.markers {
		out = append(out, m)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].GUID < out[j].GUID })
	if len(out) == 0 {
		return nil
	}
	return out
}

// hostileCombat reports whether an event is combat between opposed sides,
// which is what starts and sustains a trash fight. Buffs cast in a city and
// a player eating do not. A neutral (yellow) beast the group fights is the
// other side as much as a hostile one is: it keeps its neutral flags for the
// whole fight, and the summary already counts it as an enemy (units.Enemy).
func hostileCombat(e event.Event) bool {
	switch e.Kind {
	case event.Damage, event.DamageLanded, event.Missed, event.Absorbed, event.PartyKill:
	default:
		return false
	}
	src, dst := e.Source.Flags, e.Dest.Flags
	if src == 0 && dst == 0 {
		return false
	}
	return units.Enemy(src) != units.Enemy(dst)
}

// BossWatch follows an encounter's boss through the advanced blocks of a fight's events.
// The segmenter keeps one per encounter; a caller that rebuilds a fight from its events
// alone keeps its own.
//
// Which units are the boss:
//   - the hostile creatures carrying the encounter's name (bossNameMatches), when any does;
//   - otherwise every hostile creature, since an encounter is not always named for the unit
//     fought ("Priestess of the Eclipse" is the unit "Anara Chillwind").
//
// Of those, the boss is every unit holding at least half the health of the biggest one, so
// a council's members pool and a same-named helper or an add does not. The reading is the
// pool's health as each unit's last block left it, over the pool's full health.
//
// An encounter in which the players heal an NPC (no pet, guardian or unit of the group) is
// an event fight ("The Restoration of Ala'ro", whose first wipe WCL names "Restoring the
// Polar God", where the raid heals the god while Elder Minderel waits untouched): no unit's
// health measures progress, so such a wipe reads -1 (unknown).
type BossWatch struct {
	name   string
	units  map[string]bossUnit
	healed bool
}

// bossUnit is one candidate's last reading.
type bossUnit struct {
	hp, maxHP int64
	named     bool
}

// NewBossWatch watches for the boss of the encounter named name.
func NewBossWatch(name string) BossWatch { return BossWatch{name: name} }

// Observe reads a hostile creature's health from an event's advanced block, whichever
// side of the event the block described.
func (w *BossWatch) Observe(e event.Event) {
	if w.name != "" && e.Kind == event.Heal && e.Effective() > 0 &&
		units.Parse(e.Source.GUID).Kind == units.KindPlayer &&
		units.Parse(e.Dest.GUID).Kind == units.KindCreature &&
		e.Dest.Flags&(units.FlagTypePet|units.FlagTypeGuardian|units.FlagControlPlayer|units.FlagAffiliationGroup) == 0 {
		w.healed = true
	}
	if w.name == "" || !e.Adv.OK || e.Adv.MaxHP <= 0 {
		return
	}
	var u event.Unit
	switch e.Adv.InfoGUID {
	case e.Source.GUID:
		u = e.Source
	case e.Dest.GUID:
		u = e.Dest
	default:
		return
	}
	if units.Parse(u.GUID).Kind != units.KindCreature || !units.Enemy(u.Flags) ||
		u.Flags&(units.FlagTypePet|units.FlagTypeGuardian) != 0 {
		return
	}
	if w.units == nil {
		w.units = map[string]bossUnit{}
	}
	w.units[u.GUID] = bossUnit{hp: e.Adv.CurrentHP, maxHP: e.Adv.MaxHP, named: bossNameMatches(w.name, u.Name)}
}

// Seen reports whether any block described a unit the watch could read as the boss.
func (w BossWatch) Seen() bool { return len(w.units) > 0 }

// Pct is what the encounter left the boss at, as a percentage: 0 on a kill, -1 when no
// block ever described a candidate or the players healed the named unit (an event fight).
func (w BossWatch) Pct(kill bool) float64 {
	if kill {
		return 0
	}
	if w.healed {
		return -1
	}
	pool := w.pool()
	var top, hp, maxHP int64
	for _, u := range pool {
		top = max(top, u.maxHP)
	}
	for _, u := range pool {
		if 2*u.maxHP >= top {
			hp, maxHP = hp+u.hp, maxHP+u.maxHP
		}
	}
	if maxHP <= 0 {
		return -1
	}
	return float64(hp) / float64(maxHP) * 100
}

// pool is the units carrying the encounter's name, or every candidate when none does.
func (w BossWatch) pool() []bossUnit {
	var named, all []bossUnit
	for _, u := range w.units {
		all = append(all, u)
		if u.named {
			named = append(named, u)
		}
	}
	if len(named) > 0 {
		return named
	}
	return all
}

// bossNameMatches says whether a unit is the encounter's boss by name. The
// encounter's name is not always the unit's to the letter: "Halkias, the
// Sin-Stained Goliath" is the unit "Halkias", and the encounter "Stichflesh"
// is the unit "Surgeon Stitchflesh". A unit matches when one of its words is
// one of the encounter's, allowing one letter's slip in a word of six or
// more.
func bossNameMatches(encounter, unit string) bool {
	if encounter == unit {
		return true
	}
	for _, a := range nameWords(unit) {
		for _, b := range nameWords(encounter) {
			if sameWord(a, b) {
				return true
			}
		}
	}
	return false
}

var stopWords = map[string]bool{
	"the": true, "lord": true, "high": true, "grand": true, "surgeon": true,
	"general": true, "commander": true, "executor": true,
}

// nameWords is the words of a name worth matching: four letters or more,
// lowercased, titles left out.
func nameWords(name string) []string {
	var out []string
	for _, w := range strings.FieldsFunc(strings.ToLower(name), func(r rune) bool {
		return !(r >= 'a' && r <= 'z' || r == '\'')
	}) {
		if len(w) >= 4 && !stopWords[w] {
			out = append(out, w)
		}
	}
	return out
}

// sameWord is equality, or one letter off in a word long enough for that to
// be a typo rather than another word.
func sameWord(a, b string) bool {
	if a == b {
		return true
	}
	if len(a) < 6 || len(b) < 6 || abs(len(a)-len(b)) > 1 {
		return false
	}
	i, j, edits := 0, 0, 0
	for i < len(a) && j < len(b) {
		if a[i] == b[j] {
			i++
			j++
			continue
		}
		edits++
		if edits > 1 {
			return false
		}
		switch {
		case len(a) > len(b):
			i++
		case len(b) > len(a):
			j++
		default:
			i++
			j++
		}
	}
	return edits+(len(a)-i)+(len(b)-j) <= 1
}

func abs(n int) int {
	if n < 0 {
		return -n
	}
	return n
}
