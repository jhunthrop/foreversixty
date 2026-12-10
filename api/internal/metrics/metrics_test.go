package metrics

import (
	"errors"
	"strings"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/engine"
	"github.com/jhunthrop/foreversixty/logs/engine/parquet"
	"github.com/jhunthrop/foreversixty/logs/engine/summary"
)

// fixtureRows is what the ingest derives from the fixture bundle's own
// Parquet: the rows a correct companion would have posted.
func fixtureRows(t *testing.T) []Row {
	t.Helper()
	f, err := engine.NewFixture("rpt")
	if err != nil {
		t.Fatal(err)
	}
	events, err := parquet.Unmarshal(f.Parquet)
	if err != nil {
		t.Fatal(err)
	}
	fi, sum, err := engine.Rebuild(1, engine.Header{
		EncounterID: 9001, Name: "Warden Kelthas", Difficulty: 8, Size: 5, Kill: true,
	}, events)
	if err != nil {
		t.Fatal(err)
	}
	return Derive(fi, sum)
}

func TestDeriveOneRowPerPlayerSortedByGUID(t *testing.T) {
	rows := fixtureRows(t)
	if len(rows) != 3 {
		t.Fatalf("rows = %d, want one per player", len(rows))
	}
	for i := 1; i < len(rows); i++ {
		if rows[i-1].PlayerGUID >= rows[i].PlayerGUID {
			t.Fatalf("rows are not sorted by player: %v", rows)
		}
	}
	for _, r := range rows {
		if r.EncounterID != 9001 || r.Difficulty != 8 || r.Size != 5 || !r.Kill {
			t.Fatalf("row %+v does not carry the fight header", r)
		}
		if r.DurationMS != 30000 {
			t.Fatalf("duration = %d, want the fixture's 30000", r.DurationMS)
		}
	}
}

func TestDeriveSplitsTheRolesTheEngineAssigned(t *testing.T) {
	roles := map[string]string{}
	for _, r := range fixtureRows(t) {
		roles[r.Role] = r.PlayerGUID
	}
	for _, want := range []string{"dps", "healer", "tank"} {
		if roles[want] == "" {
			t.Fatalf("roles = %v, want one of each of dps, healer, tank", roles)
		}
	}
}

func TestCompareAcceptsRowsThatMatch(t *testing.T) {
	rows := fixtureRows(t)
	if err := Compare(rows, rows); err != nil {
		t.Fatalf("identical rows should verify: %v", err)
	}
}

func TestCompareAcceptsFloatsWithinHalfAPercent(t *testing.T) {
	rows := fixtureRows(t)
	posted := append([]Row{}, rows...)
	for i := range posted {
		posted[i].MetricDPS *= 1.004
		posted[i].MetricHPS *= 1.004
	}
	if err := Compare(posted, rows); err != nil {
		t.Fatalf("a 0.4%% drift should verify: %v", err)
	}
}

// damageDealer is the index of a fixture row with a non-zero DPS, so a
// test that inflates a metric actually changes it.
func damageDealer(t *testing.T, rows []Row) int {
	t.Helper()
	for i, r := range rows {
		if r.MetricDPS > 0 {
			return i
		}
	}
	t.Fatal("the fixture has no row with damage")
	return 0
}

func TestCompareRejectsAnInflatedMetric(t *testing.T) {
	rows := fixtureRows(t)
	posted := append([]Row{}, rows...)
	posted[damageDealer(t, rows)].MetricDPS *= 2
	err := Compare(posted, rows)
	if err == nil {
		t.Fatal("a doubled metric must be rejected")
	}
	if got := err.Error(); got == "" {
		t.Fatal("the mismatch must name the field")
	}
}

func TestCompareRejectsMissingAndExtraRows(t *testing.T) {
	rows := fixtureRows(t)
	if err := Compare(rows[:2], rows); err == nil {
		t.Fatal("a missing row must be rejected")
	}
	swapped := append([]Row{}, rows...)
	swapped[0].PlayerGUID = "Player-4184-0000FFFF"
	if err := Compare(swapped, rows); err == nil {
		t.Fatal("a row for a player who was not there must be rejected")
	}
}

func TestCompareIgnoresClassSpecAndIlvlTheRebuildCannotSee(t *testing.T) {
	rows := fixtureRows(t)
	// A rebuild that derived nothing: the fixture's rebuild reads classes off the spells
	// cast (lane L.8), so blank them to stand for a log whose spells name no class.
	blind := append([]Row{}, rows...)
	for i := range blind {
		blind[i].Class, blind[i].Spec, blind[i].Ilvl = "", "", 0
	}
	posted := append([]Row{}, rows...)
	for i := range posted {
		posted[i].Class, posted[i].Spec, posted[i].Ilvl = "Warrior", "Fury", 183
	}
	if err := Compare(posted, blind); err != nil {
		t.Fatalf("a rebuild that derived no class must not reject one: %v", err)
	}
	// The companion posts no class or spec for a log without COMBATANT_INFO; the
	// rebuild's own reading is not a contradiction of nothing.
	unclaimed := append([]Row{}, rows...)
	for i := range unclaimed {
		unclaimed[i].Class, unclaimed[i].Spec = "", ""
	}
	if err := Compare(unclaimed, rows); err != nil {
		t.Fatalf("an empty posted class must not be rejected against a derived one: %v", err)
	}
	derived := append([]Row{}, rows...)
	derived[0].Class = "Mage"
	if err := Compare(posted, derived); err == nil {
		t.Fatal("a class the rebuild did derive must be enforced against a claimed one")
	}
}

// The rebuild reads item levels off the advanced block, because the fight's Parquet
// drops the character sheet's payload, while a companion that saw COMBATANT_INFO posts
// the sheet's figure. Two sources are not two claims about one number, so only a
// rebuilt figure from the character sheet is held against the posted one.
func TestCompareChecksItemLevelOnlyAgainstACharacterSheet(t *testing.T) {
	rows := fixtureRows(t)
	posted := append([]Row{}, rows...)
	for i := range posted {
		posted[i].Ilvl = 55
	}
	fallback := append([]Row{}, rows...)
	for i := range fallback {
		fallback[i].Ilvl, fallback[i].IlvlSource = 60, summary.ItemLevelFromAdvancedLogging
	}
	if err := Compare(posted, fallback); err != nil {
		t.Fatalf("a sheet's item level must not be rejected against the advanced block's: %v", err)
	}
	sheet := append([]Row{}, rows...)
	for i := range sheet {
		sheet[i].Ilvl, sheet[i].IlvlSource = 60, summary.ItemLevelFromCharacterSheet
	}
	var m *Mismatch
	if err := Compare(posted, sheet); !errors.As(err, &m) || m.Field != "ilvl" {
		t.Fatalf("err = %v, want an ilvl mismatch against a rebuilt character sheet", err)
	}
}

func TestDeriveCarriesTheItemLevelSource(t *testing.T) {
	for _, r := range fixtureRows(t) {
		if r.Ilvl != 0 && r.IlvlSource != summary.ItemLevelFromAdvancedLogging {
			t.Fatalf("row %s ilvl %d from %q, want the rebuild's advanced-block source",
				r.PlayerGUID, r.Ilvl, r.IlvlSource)
		}
	}
}

// legacyFixtureRows is the fixture's derived rows with the legacy end attached, and the
// row a 0.2.55 companion posts for the same fight: the end padded to ENCOUNTER_END plus
// the trailing window, and the rates divided by that longer duration.
func legacyFixtureRows(t *testing.T) (derived, legacy []Row) {
	t.Helper()
	f, err := engine.NewFixture("rpt")
	if err != nil {
		t.Fatal(err)
	}
	events, err := parquet.Unmarshal(f.Parquet)
	if err != nil {
		t.Fatal(err)
	}
	fi, sum, err := engine.Rebuild(1, engine.Header{
		EncounterID: 9001, Name: "Warden Kelthas", Difficulty: 8, Size: 5, Kill: true,
	}, events)
	if err != nil {
		t.Fatal(err)
	}
	derived = WithLegacyDuration(Derive(fi, sum), fi, events)
	legacy = append([]Row{}, derived...)
	for i := range legacy {
		// The fixture's ENCOUNTER_END is its last event, 30 s after the pull.
		legacy[i].DurationMS = 30000 + LegacyTrailingWindow.Milliseconds()
		scale := float64(derived[i].DurationMS) / float64(legacy[i].DurationMS)
		legacy[i].MetricDPS *= scale
		legacy[i].MetricHPS *= scale
	}
	return derived, legacy
}

func TestCompareAcceptsANewAndALegacyCompanionsEncounterEnd(t *testing.T) {
	derived, legacy := legacyFixtureRows(t)
	if err := Compare(derived, derived); err != nil {
		t.Fatalf("a row ending at the fight's last event must verify: %v", err)
	}
	if err := Compare(legacy, derived); err != nil {
		t.Fatalf("a 0.2.55 row ending at ENCOUNTER_END plus the window must verify: %v", err)
	}
}

func TestTheLegacyEncounterEndIsExactNotATolerance(t *testing.T) {
	derived, legacy := legacyFixtureRows(t)
	dealer := damageDealer(t, derived)
	for name, mutate := range map[string]func(*Row){
		"a duration between the two ends": func(r *Row) { r.DurationMS-- },
		"the legacy end with the new rates": func(r *Row) {
			r.MetricDPS, r.MetricHPS = derived[dealer].MetricDPS, derived[dealer].MetricHPS
		},
	} {
		posted := append([]Row{}, legacy...)
		mutate(&posted[dealer])
		if err := Compare(posted, derived); err == nil {
			t.Errorf("%s must be rejected", name)
		}
	}
	// Trash has no ENCOUNTER_END and no trailing window, so no legacy end.
	trash := append([]Row{}, derived...)
	for i := range trash {
		trash[i].LegacyDurationMS = 0
	}
	if err := Compare(legacy, trash); err == nil {
		t.Error("a padded end must be rejected for a fight with no ENCOUNTER_END")
	}
}

func TestCompareRejectsChangedIntegers(t *testing.T) {
	rows := fixtureRows(t)
	for _, mutate := range []func(*Row){
		func(r *Row) { r.DamageTaken += 1 },
		func(r *Row) { r.ActiveMS += 1 },
		func(r *Row) { r.Deaths += 1 },
		func(r *Row) { r.DurationMS += 1 },
		func(r *Row) { r.Kill = !r.Kill },
		func(r *Row) { r.Role = "tank-ish" },
		func(r *Row) { r.Name = "Someone Else" },
	} {
		posted := append([]Row{}, rows...)
		mutate(&posted[0])
		if err := Compare(posted, rows); err == nil {
			t.Fatalf("a changed integer field must be rejected: %+v", posted[0])
		}
	}
}

func TestCompareReportsAMismatchThatNamesTheFieldApartFromTheValue(t *testing.T) {
	rows := fixtureRows(t)
	posted := append([]Row{}, rows...)
	i := damageDealer(t, rows)
	posted[i].MetricDPS *= 2

	var m *Mismatch
	if err := Compare(posted, rows); !errors.As(err, &m) {
		t.Fatalf("err = %v, want a *Mismatch", err)
	}
	if m.Field != "metric_dps" {
		t.Fatalf("field = %q, want metric_dps and nothing else", m.Field)
	}
	if m.PlayerGUID != rows[i].PlayerGUID {
		t.Fatalf("guid = %q, want %q", m.PlayerGUID, rows[i].PlayerGUID)
	}
	// The field is safe to hand back to the sender; the message, which
	// carries the engine's own number, is for the server's log.
	if strings.Contains(m.Field, "the events give") {
		t.Fatalf("the field must not carry the engine's value: %q", m.Field)
	}
	if !strings.HasPrefix(m.Error(), m.PlayerGUID+": ") || !strings.Contains(m.Error(), "the events give") {
		t.Fatalf("message = %q, want the player and the detail", m.Error())
	}

	// A row-count mismatch belongs to no player, so it stands alone.
	if err := Compare(rows[:2], rows); !errors.As(err, &m) || m.Field != "rows" {
		t.Fatalf("err = %v, want a rows mismatch", err)
	}
	if m.Error() != m.Detail {
		t.Fatalf("message = %q, want the detail alone", m.Error())
	}
}
