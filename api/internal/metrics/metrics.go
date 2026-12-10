// Package metrics is the ranking row the companion sends, the ingest
// verifies, and the rankings store writes: one row per player per boss
// fight.
//
// The wire shape here is the Phase 3 contract's MetricsRow. The engine
// has summary.MetricRow, which is a different thing - one row per player
// per *metric*, carrying the report id and the engine version - so the
// contract's row lives here until the engine gains a summary.MetricsRow
// of this shape and both this package and the companion's copy can be
// deleted in its favour.
package metrics

import (
	"fmt"
	"math"
	"sort"
	"time"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
	"github.com/jhunthrop/foreversixty/logs/engine/fight"
	"github.com/jhunthrop/foreversixty/logs/engine/summary"
)

// Tolerance is how far a float may drift before verification calls it a
// mismatch: half a percent, as the contract sets it. Integers are exact.
const Tolerance = 0.005

// LegacyTrailingWindow is how far past ENCOUNTER_END a companion on engine 0.6.0 or
// earlier (companion 0.2.55 and every release before it) ends an encounter its trailing
// window closed: that segmenter padded the end to ENCOUNTER_END plus the window, a time
// no event carries, and divided the fight's rates by the padded duration. Engine 0.6.1
// (the first companion release after 0.2.55) ends a fight at its last event, as the
// rebuild does. Compare accepts the padded end as an exact alternative, never a range,
// so installed companions keep verifying until they update. Delete it once no companion
// at or below 0.2.55 posts any more.
const LegacyTrailingWindow = 2 * time.Second

// Row is one player's line for one fight. The JSON names are the
// contract's and the companion writes exactly these.
type Row struct {
	PlayerGUID  string  `json:"player_guid"`
	Name        string  `json:"name"`
	Class       string  `json:"class"`
	Spec        string  `json:"spec"`
	Role        string  `json:"role"`
	Ilvl        int64   `json:"ilvl"`
	MetricDPS   float64 `json:"metric_dps"`
	MetricHPS   float64 `json:"metric_hps"`
	DamageTaken int64   `json:"damage_taken"`
	ActiveMS    int64   `json:"active_ms"`
	Deaths      int     `json:"deaths"`
	EncounterID int64   `json:"encounter_id"`
	Difficulty  int64   `json:"difficulty"`
	Size        int64   `json:"size"`
	DurationMS  int64   `json:"duration_ms"`
	Kill        bool    `json:"kill"`
	// IlvlSource is where a rebuild's Ilvl came from (summary.ItemLevelFrom*). It is
	// never on the wire: a sender's word on its own source proves nothing, so Compare
	// reads it only off the derived row.
	IlvlSource string `json:"-"`
	// LegacyDurationMS is the duration a companion at or below 0.2.55 posts for this
	// encounter (LegacyTrailingWindow), zero for a fight with no ENCOUNTER_END. Like
	// IlvlSource it is set on derived rows only (WithLegacyDuration), never read off the
	// wire.
	LegacyDurationMS int64 `json:"-"`
	// ActivityRole is the role the player's numbers alone give (summary.ActivityRole),
	// which is what a companion posts: its registry reads no spec off the spells cast, so
	// it cannot know a Protection paladin is a tank. Set on derived rows only.
	ActivityRole string `json:"-"`
}

// Derive projects a rebuilt fight and summary onto the contract's rows,
// ordered by player GUID so two runs produce the same slice.
func Derive(f fight.Fight, s summary.Summary) []Row {
	out := make([]Row, 0, len(s.Roster))
	for _, r := range s.Roster {
		out = append(out, Row{
			PlayerGUID: r.GUID, Name: r.Name, Class: r.Class, Spec: r.Spec,
			Role: r.Role, ActivityRole: summary.ActivityRole(r),
			Ilvl: r.ItemLevel, IlvlSource: r.ItemLevelSource,
			MetricDPS: r.DPS, MetricHPS: r.HPS, DamageTaken: r.DamageTaken,
			ActiveMS: r.ActiveMS, Deaths: r.Deaths,
			EncounterID: f.EncounterID, Difficulty: f.Difficulty, Size: f.Size,
			DurationMS: s.DurationMS, Kill: f.Kill,
		})
	}
	sort.Slice(out, func(i, j int) bool { return out[i].PlayerGUID < out[j].PlayerGUID })
	return out
}

// WithLegacyDuration returns copies of a rebuilt fight's rows carrying the duration a
// companion at or below 0.2.55 posts for it: from the pull to the fight's last
// ENCOUNTER_END plus LegacyTrailingWindow. A fight with no ENCOUNTER_END has none, and
// its rows come back unchanged.
func WithLegacyDuration(rows []Row, f fight.Fight, events []event.Event) []Row {
	out := append([]Row{}, rows...)
	var end time.Time
	for _, e := range events {
		if e.Kind == event.EncounterEnd {
			end = e.Time
		}
	}
	if f.Kind != fight.Encounter || end.IsZero() {
		return out
	}
	legacy := end.Add(LegacyTrailingWindow).Sub(f.Start).Milliseconds()
	for i := range out {
		out[i].LegacyDurationMS = legacy
	}
	return out
}

// Mismatch is one disagreement between a posted row and the row the
// events produce. Field names what disagreed and is all a rejection may
// safely tell the sender: the message carries the engine's own value
// too, and a companion that learns that on rejection learns exactly what
// to post next time. Callers put Error() in the server's log and Field
// in the response.
type Mismatch struct {
	PlayerGUID string
	Field      string
	Detail     string
}

// Error is the server's log line: the player, the field, and the value
// the events give.
func (m *Mismatch) Error() string {
	if m.PlayerGUID == "" {
		return m.Detail
	}
	return m.PlayerGUID + ": " + m.Detail
}

// mismatchf builds a Mismatch for one field of one player's row.
func mismatchf(guid, field, format string, args ...any) *Mismatch {
	return &Mismatch{PlayerGUID: guid, Field: field, Detail: fmt.Sprintf(format, args...)}
}

// Compare reports the first way posted differs from derived, or nil when
// they agree. Every error it returns is a *Mismatch. Integers must match exactly and floats must be within
// Tolerance, except for the three fields a rebuild cannot always see -
// class, spec, and item level - which are checked only when the rebuild
// derived one of its own, and item level only when the rebuild read it off
// a character sheet.
func Compare(posted, derived []Row) error {
	if len(posted) != len(derived) {
		return &Mismatch{Field: "rows",
			Detail: fmt.Sprintf("%d rows posted, the events produce %d", len(posted), len(derived))}
	}
	byGUID := make(map[string]Row, len(posted))
	for _, r := range posted {
		byGUID[r.PlayerGUID] = r
	}
	for _, want := range derived {
		got, ok := byGUID[want.PlayerGUID]
		if !ok {
			return &Mismatch{Field: "rows",
				Detail: fmt.Sprintf("no row posted for player %s", want.PlayerGUID)}
		}
		if m := compareRow(want.PlayerGUID, got, want); m != nil {
			return m
		}
	}
	return nil
}

func compareRow(guid string, got, want Row) *Mismatch {
	for _, f := range []struct {
		name      string
		got, want int64
	}{
		{"damage_taken", got.DamageTaken, want.DamageTaken},
		{"active_ms", got.ActiveMS, want.ActiveMS},
		{"deaths", int64(got.Deaths), int64(want.Deaths)},
		{"encounter_id", got.EncounterID, want.EncounterID},
		{"difficulty", got.Difficulty, want.Difficulty},
		{"size", got.Size, want.Size},
	} {
		if f.got != f.want {
			return mismatchf(guid, f.name, "%s is %d, the events give %d", f.name, f.got, f.want)
		}
	}
	scale, ok := durationScale(got.DurationMS, want)
	if !ok {
		return mismatchf(guid, "duration_ms", "duration_ms is %d, the events give %d",
			got.DurationMS, want.DurationMS)
	}
	for _, f := range []struct {
		name      string
		got, want float64
	}{
		{"metric_dps", got.MetricDPS, want.MetricDPS * scale},
		{"metric_hps", got.MetricHPS, want.MetricHPS * scale},
	} {
		if !within(f.got, f.want) {
			return mismatchf(guid, f.name, "%s is %g, the events give %g", f.name, f.got, f.want)
		}
	}
	// A player the rebuild saw no named line for is named by GUID (summary's fallback): no
	// name to contradict. Report intw7rravd2v's 8 s pull 31 was refused on exactly that.
	if want.Name != want.PlayerGUID && want.Name != "" && got.Name != want.Name {
		return mismatchf(guid, "name", "name is %q, the events give %q", got.Name, want.Name)
	}
	if got.Role != want.Role && got.Role != want.ActivityRole {
		return mismatchf(guid, "role", "role is %q, the events give %q", got.Role, want.Role)
	}
	// Class and spec come from COMBATANT_INFO, whose payload the Parquet
	// schema does not carry (see engine.Header), and the companion's
	// registry has seen the whole log where a rebuild sees one fight. So
	// they are checked only when both sides name one: an empty derivation
	// is not evidence of a forgery, and an empty posted value is no claim
	// at all (the rebuild reads a class and a spec off the spells cast
	// since lane L.8, which the companion's own registry does not, so a
	// log without COMBATANT_INFO posts neither).
	for _, f := range []struct {
		name      string
		got, want string
	}{
		{"class", got.Class, want.Class},
		{"spec", got.Spec, want.Spec},
	} {
		if f.got != "" && f.want != "" && f.got != f.want {
			return mismatchf(guid, f.name, "%s is %q, the events give %q", f.name, f.got, f.want)
		}
	}
	if m := compareIlvl(guid, got, want); m != nil {
		return m
	}
	if got.Kill != want.Kill {
		return mismatchf(guid, "kill", "kill is %v, the events give %v", got.Kill, want.Kill)
	}
	return nil
}

// durationScale checks a posted duration against the rebuilt one, or exactly against the
// legacy padded end (LegacyTrailingWindow), and returns what the rebuilt rates must be
// multiplied by to be the ones a sender of that duration computed: one for the rebuild's
// own end, the ratio of the two durations for the legacy end.
func durationScale(posted int64, want Row) (float64, bool) {
	switch {
	case posted == want.DurationMS:
		return 1, true
	case want.LegacyDurationMS != 0 && posted == want.LegacyDurationMS:
		return float64(want.DurationMS) / float64(want.LegacyDurationMS), true
	default:
		return 0, false
	}
}

// compareIlvl holds a posted item level against a rebuilt one only when the rebuild read
// its figure off a character sheet. Without the sheet's payload in the Parquet the
// rebuild falls back to the advanced block's level, a different figure for the same
// player (55 on the sheet, 60 in the block, on report intw7rravd2v), while a companion
// that saw the sheet anywhere earlier in the log posts the sheet's. A fallback is not a
// contradiction of a sheet, and the sender cannot be asked which it used, so a forged
// item level is the raw-sample job's to catch, which re-reads the log text.
func compareIlvl(guid string, got, want Row) *Mismatch {
	if want.IlvlSource != summary.ItemLevelFromCharacterSheet || got.Ilvl == want.Ilvl {
		return nil
	}
	return mismatchf(guid, "ilvl", "ilvl is %d, the events give %d", got.Ilvl, want.Ilvl)
}

// within reports whether got is within Tolerance of want, relative to
// want, with an exact match required when want is zero.
func within(got, want float64) bool {
	if want == 0 {
		return got == 0
	}
	return math.Abs(got-want)/math.Abs(want) <= Tolerance
}
