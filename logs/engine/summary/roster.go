// logs/engine/summary/roster.go
package summary

import (
	"sort"
	"time"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
	"github.com/jhunthrop/foreversixty/logs/engine/fight"
)

// CombatantRow is one player's gear and talents at the pull, and what they brought into it.
type CombatantRow struct {
	GUID      string       `json:"guid"`
	Name      string       `json:"name"`
	SpecID    int64        `json:"spec_id,omitempty"`
	Spec      string       `json:"spec,omitempty"`
	ItemLevel int64        `json:"item_level,omitempty"`
	Gear      []event.Item `json:"gear"`
	Talents   []int64      `json:"talents"`
	// RaidBuffs and MissingBuffs are always empty: no parse ever had a raid buff
	// table, and the at-pull check is Prep. They stay only because
	// api/internal/sims still reads RaidBuffs for a character's recorded buffs.
	RaidBuffs    []AuraRef `json:"raid_buffs"`
	MissingBuffs []int64   `json:"missing_buffs"`
	// Prep is the at-pull consumable check, filled after the summary by
	// consumables.WithPrep (which reads Auras and Casts, so it cannot run inside
	// the accumulator). Nil when the player's role has no catalogue.
	Prep *Prep `json:"prep,omitempty"`
}

// Prep is what one player brought into the pull against their role's catalogue, narrowed to
// their spec's raid preset: the same reading the Forever Score's Preparation makes.
type Prep struct {
	// Known is false when the log has no character sheet for the player: then Present
	// says nothing and Missing is empty.
	Known bool `json:"known"`
	// Present is, by category, the names of the catalogue entries up at the pull.
	Present map[string][]string `json:"present"`
	// Missing is the categories the pull proves absent (consumables MissedAtPull).
	Missing []string `json:"missing"`
}

// Where a roster row's item level came from (RosterRow.ItemLevelSource).
const (
	// ItemLevelFromCharacterSheet is COMBATANT_INFO's item level.
	ItemLevelFromCharacterSheet = "combatant_info"
	// ItemLevelFromAdvancedLogging is the highest level the advanced block gave the
	// player in this fight, used when the log has no character sheet for them.
	ItemLevelFromAdvancedLogging = "advanced_logging"
)

// RosterRow is one player's line in the fight's roster.
type RosterRow struct {
	GUID        string `json:"guid"`
	Name        string `json:"name"`
	Class       string `json:"class,omitempty"`
	ClassSource string `json:"class_source,omitempty"`
	SpecID      int64  `json:"spec_id,omitempty"`
	Spec        string `json:"spec,omitempty"`
	Role        string `json:"role"`
	ItemLevel   int64  `json:"item_level,omitempty"`
	// ItemLevelSource says where ItemLevel came from: ItemLevelFromCharacterSheet or
	// ItemLevelFromAdvancedLogging, empty when there is no item level. The two disagree
	// on the same player (the sheet averages the gear, the advanced block is the
	// client's own figure), so a check comparing two derivations compares like with like.
	ItemLevelSource string `json:"item_level_source,omitempty"`
	// Level is the character level. The log never carries it (the advanced
	// block's level is the item level), so this package never sets it: the
	// API ingest overlays it from the site's own character record, and 0
	// means no matched character.
	Level       int64   `json:"level,omitempty"`
	ActiveMS    int64   `json:"active_ms"`
	ActivityPct float64 `json:"activity_pct"`
	Deaths      int     `json:"deaths"`
	DamageDone  int64   `json:"damage_done"`
	HealingDone int64   `json:"healing_done"`
	DamageTaken int64   `json:"damage_taken"`
	DPS         float64 `json:"dps"`
	HPS         float64 `json:"hps"`
	DTPS        float64 `json:"dtps"`
	// ExecutionScore is fight_metrics.execution_score (api/internal/sims/score.go),
	// a simulator-relative ratio computed independently by the API layer
	// and never set by this package (always nil here). It exists so the
	// API layer can overlay it onto the roster row it rebuilds before
	// calling rating.Score (logs/engine/rating), whose fixed signature
	// takes only a summary.Summary and has no other parameter for a
	// value that lives in a separate database table
	// (docs/superpowers/specs/2026-09-21-performance-rating-design.md
	// §1.3, §4.4).
	ExecutionScore *float64 `json:"execution_score,omitempty"`
}

// MetricRow is one ranking metric row: one player, one fight.
type MetricRow struct {
	ReportID      string    `json:"report_id"`
	FightIndex    int       `json:"fight_index"`
	PlayerGUID    string    `json:"player_guid"`
	PlayerName    string    `json:"player_name"`
	Class         string    `json:"class,omitempty"`
	SpecID        int64     `json:"spec_id,omitempty"`
	Spec          string    `json:"spec,omitempty"`
	Role          string    `json:"role"`
	Metric        string    `json:"metric"`
	Value         float64   `json:"value"`
	ActiveMS      int64     `json:"active_ms"`
	ItemLevel     int64     `json:"item_level,omitempty"`
	DurationMS    int64     `json:"duration_ms"`
	EncounterID   int64     `json:"encounter_id"`
	Difficulty    int64     `json:"difficulty"`
	Size          int64     `json:"size"`
	Kill          bool      `json:"kill"`
	Date          time.Time `json:"date"`
	EngineVersion string    `json:"engine_version"`
}

func (a *Accumulator) threatRows() []ThreatRow {
	out := make([]ThreatRow, 0, len(a.threat))
	for guid, v := range a.threat {
		out = append(out, ThreatRow{
			GUID: guid, Name: a.name(guid), Threat: v,
			ModelVersion: a.opt.Threat.Version(), Complete: a.opt.Threat.Complete(),
		})
	}
	sort.Slice(out, func(i, j int) bool {
		if out[i].Threat != out[j].Threat {
			return out[i].Threat > out[j].Threat
		}
		return out[i].GUID < out[j].GUID
	})
	return out
}

func (a *Accumulator) combatantRows() []CombatantRow {
	out := make([]CombatantRow, 0, len(a.combatants))
	for guid, c := range a.combatants {
		row := CombatantRow{
			GUID: guid, Name: a.name(guid),
			SpecID: c.SpecID, Spec: a.opt.SpecNames[c.SpecID],
			ItemLevel: c.ItemLevel,
			Gear:      copySlice(c.Gear), Talents: copySlice(c.Talents),
			RaidBuffs: []AuraRef{}, MissingBuffs: []int64{},
		}
		if row.Gear == nil {
			row.Gear = []event.Item{}
		}
		if row.Talents == nil {
			row.Talents = []int64{}
		}
		out = append(out, row)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].GUID < out[j].GUID })
	return out
}

// rosterRows builds one line per player present, from the tables already
// computed so nothing is scanned twice.
func (a *Accumulator) rosterRows(f fight.Fight, s Summary) []RosterRow {
	index := func(rows []Actor) map[string]Actor {
		m := make(map[string]Actor, len(rows))
		for _, r := range rows {
			m[r.GUID] = r
		}
		return m
	}
	dd, hd, dt := index(s.DamageDone), index(s.Healing), index(s.DamageTaken)
	deaths := map[string]int{}
	for _, d := range s.Deaths {
		deaths[d.GUID]++
	}
	specs := map[string]*event.Combatant{}
	for g, c := range a.combatants {
		specs[g] = c
	}

	seconds := float64(s.DurationMS) / 1000
	out := make([]RosterRow, 0, len(f.Players))
	for _, guid := range f.Players {
		row := RosterRow{GUID: guid, Name: a.name(guid), Deaths: deaths[guid]}
		inferredSpec := ""
		if a.opt.Registry != nil {
			if u, ok := a.opt.Registry.Get(guid); ok {
				row.Class, row.ClassSource = u.Class, u.ClassSource
				row.SpecID, row.ItemLevel = u.SpecID, u.ItemLevel
				inferredSpec = u.Spec
			}
		}
		if c, ok := specs[guid]; ok {
			row.SpecID, row.ItemLevel = c.SpecID, c.ItemLevel
		}
		row.ItemLevel, row.ItemLevelSource = a.itemLevel(guid, row.ItemLevel)
		row.Spec = a.opt.SpecNames[row.SpecID]
		if row.Spec == "" {
			row.Spec = inferredSpec // read off the spells cast; the log named no spec we know
		}
		row.DamageDone = dd[guid].Effective
		row.HealingDone = hd[guid].Effective
		row.DamageTaken = dt[guid].Effective
		row.ActiveMS = dd[guid].ActiveMS
		if row.ActiveMS == 0 {
			row.ActiveMS = hd[guid].ActiveMS
		}
		if seconds > 0 {
			row.DPS = float64(row.DamageDone) / seconds
			row.HPS = float64(row.HealingDone) / seconds
			row.DTPS = float64(row.DamageTaken) / seconds
			// markActive credits a full ActiveGap for an actor's first
			// action, so on a fight shorter than that gap the ratio can
			// exceed one. Clamp what the table shows; the underlying
			// ActiveMS is what the ranking metric divides by and is left
			// alone.
			row.ActivityPct = min(float64(row.ActiveMS)/float64(s.DurationMS)*100, 100)
		}
		row.Role = role(row)
		out = append(out, row)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].GUID < out[j].GUID })
	return out
}

// tankSpecs are the specs whose players are tanks whatever one fight had them deal, and
// healerSpecs the ones whose players are healers whatever one fight had them heal.
var (
	tankSpecs   = map[string]bool{"Protection": true, "Guardian": true}
	healerSpecs = map[string]bool{"Holy": true, "Discipline": true, "Restoration": true}
	// tankableSpecs are the specs whose players tank on some pulls and deal damage on
	// others: a bear and a cat are both Feral, and a deep Fury warrior tanks in Fury.
	tankableSpecs = map[string]bool{"Feral": true, "Fury": true, "Arms": true}
)

// role picks the metric a player is ranked on, from the spec when the log names one, so a
// player keeps one role across every pull of a night. A tank spec is a tank on every pull,
// so a Protection paladin is not ranked among the dps on the pull he out-dealt the damage he
// took; a healer spec is a healer on the pull she died early in; a Feral druid or a Fury
// or Arms warrior is a tank when they took more than they dealt; every other spec deals
// damage, so a Demonology warlock whose Life Taps and Hellfire outweigh his damage is no
// tank. With no spec, the role is what the player did (ActivityRole).
func role(r RosterRow) string {
	switch {
	case r.Spec == "":
		return ActivityRole(r)
	case tankSpecs[r.Spec]:
		return "tank"
	case healerSpecs[r.Spec]:
		return "healer"
	case tankableSpecs[r.Spec] && r.DamageTaken > r.DamageDone:
		return "tank"
	default:
		return "dps"
	}
}

// ActivityRole is the role read off what the player did alone: more healing than damage
// is a healer, more damage taken than dealt a tank. A companion, whose registry reads no
// spec off the spells cast, posts this role.
func ActivityRole(r RosterRow) string {
	switch {
	case r.HealingDone > r.DamageDone:
		return "healer"
	case r.DamageTaken > r.DamageDone:
		return "tank"
	default:
		return "dps"
	}
}

// Metrics builds the ranking rows for a closed fight. Only encounters are
// ranked: trash has nothing to compare against.
func (a *Accumulator) Metrics(reportID string, f fight.Fight, s Summary, engineVersion string) []MetricRow {
	if f.Kind != fight.Encounter {
		return nil
	}
	out := make([]MetricRow, 0, len(s.Roster))
	for _, r := range s.Roster {
		row := MetricRow{
			ReportID: reportID, FightIndex: f.Index,
			PlayerGUID: r.GUID, PlayerName: r.Name,
			Class: r.Class, SpecID: r.SpecID, Spec: r.Spec, Role: r.Role,
			ActiveMS: r.ActiveMS, ItemLevel: r.ItemLevel,
			DurationMS: s.DurationMS, EncounterID: f.EncounterID,
			Difficulty: f.Difficulty, Size: f.Size, Kill: f.Kill,
			Date: f.Start, EngineVersion: engineVersion,
		}
		switch r.Role {
		case "healer":
			row.Metric, row.Value = "hps", r.HPS
		case "tank":
			row.Metric, row.Value = "dtps", r.DTPS
		default:
			row.Metric, row.Value = "dps", r.DPS
		}
		out = append(out, row)
	}
	return out
}

// itemLevel is the player's item level and its source: the character sheet's figure
// when there is one, else the advanced block's, else none.
func (a *Accumulator) itemLevel(guid string, sheet int64) (int64, string) {
	switch {
	case sheet != 0:
		return sheet, ItemLevelFromCharacterSheet
	case a.levels[guid] != 0:
		return a.levels[guid], ItemLevelFromAdvancedLogging
	default:
		return 0, ""
	}
}

// noteLevel keeps the highest item level the advanced block reports for the unit
// it describes. Only a line whose block belongs to that unit counts.
func (a *Accumulator) noteLevel(e event.Event) {
	if !e.Adv.OK || e.Adv.InfoGUID == "" || e.Adv.Level <= a.levels[e.Adv.InfoGUID] {
		return
	}
	a.levels[e.Adv.InfoGUID] = e.Adv.Level
}
