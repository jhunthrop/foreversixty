// logs/engine/fight/fight_test.go
package fight

import (
	"math"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
)

var t0 = time.Date(2026, 9, 26, 20, 10, 0, 0, time.UTC)

const (
	player = "Player-4184-000000A1"
	mage   = "Player-4184-000000A3"
	mob    = "Creature-0-2085-2284-7855-169753-0000AA0001"
)

func at(sec float64) time.Time {
	return t0.Add(time.Duration(sec * float64(time.Second)))
}

func hit(sec float64, src, dst string, srcFlags, dstFlags uint32) event.Event {
	return event.Event{
		Time: at(sec), Kind: event.Damage, Name: "SPELL_DAMAGE",
		Line: int64(sec * 10), Offset: int64(sec * 100),
		Source: event.Unit{GUID: src, Flags: srcFlags},
		Dest:   event.Unit{GUID: dst, Flags: dstFlags},
		Amount: event.OptInt{V: 100, OK: true},
	}
}

// playerHit is a player hitting a hostile NPC.
func playerHit(sec float64) event.Event { return hit(sec, mage, mob, 0x512, 0xa48) }

func run(s *Segmenter, evs []event.Event) []*Fight {
	var closed []*Fight
	for _, e := range evs {
		if st := s.Feed(e); st.Closed != nil {
			closed = append(closed, st.Closed)
		}
	}
	return closed
}

func TestEncounterStartAndEndNameTheFight(t *testing.T) {
	s := NewSegmenter(Options{Trailing: 0})
	evs := []event.Event{
		{Time: at(0), Kind: event.ZoneChange, Zone: &event.Zone{ID: 2284, Name: "Sanguine Depths"}},
		{Time: at(1), Kind: event.EncounterStart, Line: 10,
			Encounter: &event.Encounter{ID: 9001, Name: "Warden Kelthas", Difficulty: 8, Size: 5}},
		playerHit(2),
		{Time: at(40), Kind: event.EncounterEnd, Line: 400,
			Encounter: &event.Encounter{ID: 9001, Name: "Warden Kelthas", Kill: true}},
	}
	closed := run(s, evs)
	if len(closed) != 1 {
		t.Fatalf("closed %d fights, want 1", len(closed))
	}
	f := closed[0]
	if f.Kind != Encounter || f.Name != "Warden Kelthas" || f.EncounterID != 9001 {
		t.Errorf("fight = %+v", *f)
	}
	if !f.Kill || f.Difficulty != 8 || f.Size != 5 {
		t.Errorf("kill=%v difficulty=%d size=%d", f.Kill, f.Difficulty, f.Size)
	}
	if f.Zone != "Sanguine Depths" || f.ZoneID != 2284 {
		t.Errorf("zone = %q %d", f.Zone, f.ZoneID)
	}
	if f.Duration() != 39*time.Second {
		t.Errorf("duration = %s, want 39s", f.Duration())
	}
	if len(f.Players) != 1 || f.Players[0] != mage {
		t.Errorf("players = %v", f.Players)
	}
	if f.Index != 1 || f.InProgress {
		t.Errorf("index = %d in progress = %v", f.Index, f.InProgress)
	}
}

func TestTrailingWindowKeepsDotTicksInsideTheEncounter(t *testing.T) {
	s := NewSegmenter(Options{Trailing: 2 * time.Second})
	evs := []event.Event{
		{Time: at(1), Kind: event.EncounterStart,
			Encounter: &event.Encounter{ID: 9001, Name: "Warden Kelthas"}},
		playerHit(2),
		{Time: at(40), Kind: event.EncounterEnd,
			Encounter: &event.Encounter{ID: 9001, Name: "Warden Kelthas", Kill: true}},
		playerHit(41), // a tick inside the window
		playerHit(50), // past the window: this one closes the fight
	}
	var closed []*Fight
	var inside, outside bool
	for i, e := range evs {
		st := s.Feed(e)
		if st.Closed != nil {
			closed = append(closed, st.Closed)
		}
		if i == 3 && st.Fight != nil {
			inside = true
		}
		if i == 4 && st.Fight != nil && st.Fight.Kind == Trash {
			outside = true
		}
	}
	if !inside {
		t.Error("a tick inside the trailing window must still belong to the encounter")
	}
	if len(closed) != 1 || closed[0].Kind != Encounter {
		t.Fatalf("closed = %d fights", len(closed))
	}
	if closed[0].End != at(41) {
		t.Errorf("encounter ended at %s, want the last event inside the trailing window", closed[0].End)
	}
	if !outside {
		t.Error("the event past the window opens a new trash fight")
	}
}

// A fight ends at its own last event however it closes, never at a boundary no event of
// the fight carries: the ingest rebuilds a fight from its events alone and must arrive at
// the same end, and so the same duration, as the session that closed it.
func TestAFightEndsAtItsLastEventHoweverItCloses(t *testing.T) {
	encounterStart := func(sec float64) event.Event {
		return event.Event{Time: at(sec), Kind: event.EncounterStart,
			Encounter: &event.Encounter{ID: 9001, Name: "Warden Kelthas"}}
	}
	encounterEnd := func(sec float64) event.Event {
		return event.Event{Time: at(sec), Kind: event.EncounterEnd,
			Encounter: &event.Encounter{ID: 9001, Name: "Warden Kelthas"}}
	}
	for _, tc := range []struct {
		name  string
		evs   []event.Event
		flush bool // the stream ends with the fight still open
	}{
		{"a hit past the trailing window", []event.Event{
			encounterStart(1), playerHit(2), encounterEnd(40), playerHit(40.5), playerHit(50)}, false},
		{"the next pull inside the trailing window", []event.Event{
			encounterStart(1), playerHit(2), encounterEnd(40), playerHit(40.5), encounterStart(41.5)}, false},
		{"the end of the stream inside the trailing window", []event.Event{
			encounterStart(1), playerHit(2), encounterEnd(40), playerHit(40.5)}, true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			s := NewSegmenter(Options{Trailing: 2 * time.Second})
			closed := run(s, tc.evs)
			if tc.flush {
				if f := s.Flush(); f != nil {
					closed = append(closed, f)
				}
			}
			if len(closed) == 0 || closed[0].Kind != Encounter {
				t.Fatalf("closed = %d fights, want the encounter first", len(closed))
			}
			if closed[0].End != at(40.5) {
				t.Errorf("encounter ended at %s, want its last event at %s", closed[0].End, at(40.5))
			}
		})
	}
}

func TestTrashIsSegmentedByGapsWithNoEncounterEvents(t *testing.T) {
	s := NewSegmenter(Options{Gap: 5 * time.Second, MinTrash: time.Second})
	var evs []event.Event
	for _, sec := range []float64{0, 1, 2, 3} { // pull one
		evs = append(evs, playerHit(sec))
	}
	for _, sec := range []float64{20, 21, 22} { // pull two, after a long gap
		evs = append(evs, playerHit(sec))
	}
	closed := run(s, evs)
	if len(closed) != 1 {
		t.Fatalf("closed %d fights mid-stream, want 1", len(closed))
	}
	if closed[0].Kind != Trash || closed[0].Name != "Trash" {
		t.Errorf("first pull = %+v", *closed[0])
	}
	if closed[0].Duration() != 3*time.Second {
		t.Errorf("first pull duration = %s, want 3s", closed[0].Duration())
	}
	last := s.Flush()
	if last == nil || last.Index != 2 {
		t.Fatalf("flush = %+v", last)
	}
	if last.Duration() != 2*time.Second {
		t.Errorf("second pull duration = %s, want 2s", last.Duration())
	}
}

func TestAStraySwingIsNotAFight(t *testing.T) {
	s := NewSegmenter(Options{Gap: 5 * time.Second, MinTrash: 3 * time.Second})
	run(s, []event.Event{playerHit(0)})
	if f := s.Flush(); f != nil {
		t.Fatalf("a one-second segment became fight %+v", *f)
	}
	// The index was not consumed, so the next real fight is still 1.
	run(s, []event.Event{playerHit(100), playerHit(104)})
	f := s.Flush()
	if f == nil || f.Index != 1 {
		t.Fatalf("next fight = %+v, want index 1", f)
	}
}

func TestFriendlyOnlyEventsDoNotOpenAFight(t *testing.T) {
	s := NewSegmenter(Options{})
	evs := []event.Event{
		{Time: at(0), Kind: event.Heal,
			Source: event.Unit{GUID: player, Flags: 0x512},
			Dest:   event.Unit{GUID: mage, Flags: 0x512}},
		hit(1, player, mage, 0x512, 0x512), // a duel-free friendly fire line
		{Time: at(2), Kind: event.AuraApplied,
			Source: event.Unit{GUID: player, Flags: 0x512},
			Dest:   event.Unit{GUID: mage, Flags: 0x512}},
	}
	for _, e := range evs {
		if st := s.Feed(e); st.Fight != nil {
			t.Fatalf("event %s opened a fight", e.Kind)
		}
	}
	if s.Open() != nil {
		t.Error("no fight should be open")
	}
}

// A pull of neutral beasts is a fight: they keep their neutral flags while they fight.
func TestANeutralBeastPullIsAFight(t *testing.T) {
	s := NewSegmenter(Options{MinTrash: 0})
	beastHit := hit(0, mage, mob, 0x512, 0xa28)
	if st := s.Feed(beastHit); !st.Opened {
		t.Fatal("hitting a neutral beast opened no fight")
	}
	// Two neutral units, or two friendly ones, are still no fight.
	quiet := NewSegmenter(Options{MinTrash: 0})
	if st := quiet.Feed(hit(0, mob, mob, 0xa28, 0xa28)); st.Fight != nil {
		t.Fatal("two neutral units opened a fight")
	}
}

func TestKillsAndDeathsAreCounted(t *testing.T) {
	s := NewSegmenter(Options{MinTrash: 0})
	evs := []event.Event{
		playerHit(0),
		{Time: at(1), Kind: event.Death, Dest: event.Unit{GUID: mob, Flags: 0xa48}},
		{Time: at(2), Kind: event.Death, Dest: event.Unit{GUID: player, Flags: 0x512}},
		playerHit(3),
	}
	run(s, evs)
	f := s.Flush()
	if f == nil {
		t.Fatal("no fight")
	}
	if f.MobDeaths != 1 {
		t.Errorf("mob deaths = %d, want 1", f.MobDeaths)
	}
	if f.Deaths != 1 {
		t.Errorf("player deaths = %d, want 1", f.Deaths)
	}
}

func TestRaidMarkersAreRecordedOnce(t *testing.T) {
	s := NewSegmenter(Options{MinTrash: 0})
	marked := playerHit(0)
	marked.Dest.Raid = 0x08 // triangle
	marked.Dest.Name = "Hollow Sentinel"
	again := playerHit(1)
	again.Dest.Raid = 0x08
	run(s, []event.Event{marked, again})
	f := s.Flush()
	if f == nil || len(f.Markers) != 1 {
		t.Fatalf("markers = %+v", f)
	}
	if f.Markers[0].Flag != 0x08 || f.Markers[0].Name != "Hollow Sentinel" {
		t.Errorf("marker = %+v", f.Markers[0])
	}
}

func TestOpenIsACopySoCallersCannotMutateTheSegmenter(t *testing.T) {
	s := NewSegmenter(Options{})
	s.Feed(playerHit(0))
	open := s.Open()
	if open == nil || !open.InProgress {
		t.Fatal("expected an open fight")
	}
	open.Name = "tampered"
	if again := s.Open(); again.Name == "tampered" {
		t.Error("Open must return a copy")
	}
}

func TestStateRoundTripKeepsTheOpenFight(t *testing.T) {
	s := NewSegmenter(Options{MinTrash: 0})
	s.Feed(event.Event{Time: at(0), Kind: event.ZoneChange, Zone: &event.Zone{ID: 2284, Name: "Sanguine Depths"}})
	s.Feed(event.Event{Time: at(1), Kind: event.EncounterStart,
		Encounter: &event.Encounter{ID: 9001, Name: "Warden Kelthas"}})
	s.Feed(playerHit(2))

	revived := RestoreSegmenter(Options{MinTrash: 0}, s.State())
	revived.Feed(playerHit(3))
	end := revived.Feed(event.Event{Time: at(10), Kind: event.EncounterEnd,
		Encounter: &event.Encounter{ID: 9001, Name: "Warden Kelthas", Kill: true}})
	f := end.Closed
	if f == nil {
		f = revived.Flush()
	}
	if f == nil {
		t.Fatal("the open fight was lost across restore")
	}
	if f.Name != "Warden Kelthas" || !f.Kill || f.Zone != "Sanguine Depths" {
		t.Errorf("fight = %+v", *f)
	}
	if len(f.Players) != 1 {
		t.Errorf("players lost across restore: %v", f.Players)
	}
}

func TestFlushOnAnEmptySegmenterIsNil(t *testing.T) {
	if f := NewSegmenter(Options{}).Flush(); f != nil {
		t.Fatalf("flush = %+v, want nil", f)
	}
}

// TestADiscardedTrashSegmentIsReportedAsDiscarded covers the signal a
// caller needs to drop the accumulator it opened for a segment that
// closes without being reported.
func TestADiscardedTrashSegmentIsReportedAsDiscarded(t *testing.T) {
	s := NewSegmenter(Options{Gap: 5 * time.Second, MinTrash: 3 * time.Second})
	// One stray swing, then a long enough quiet period to close it.
	if st := s.Feed(playerHit(0)); !st.Opened {
		t.Fatal("the first hit did not open a fight")
	}
	st := s.Feed(playerHit(100))
	if st.Closed != nil {
		t.Fatalf("a one-second trash segment was reported as fight %+v", *st.Closed)
	}
	if !st.Discarded {
		t.Fatal("the discarded segment was not reported as discarded")
	}
	// A fight that closes normally is reported, not discarded.
	next := s.Feed(playerHit(104))
	if next.Discarded {
		t.Error("nothing was discarded on this event")
	}
	closed := s.Feed(playerHit(200))
	if closed.Closed == nil {
		t.Fatal("the four-second segment should have been reported")
	}
	if closed.Discarded {
		t.Error("a reported fight must not also be marked discarded")
	}
}

func TestAWipeRemembersTheBossHealth(t *testing.T) {
	s := NewSegmenter(Options{Trailing: 0})
	boss := "Creature-0-1-2-3-9001-0000000001"
	evs := []event.Event{
		{Time: at(1), Kind: event.EncounterStart, Line: 10,
			Encounter: &event.Encounter{ID: 9001, Name: "Warden Kelthas", Difficulty: 8, Size: 5}},
		playerHit(2),
		// A player's spell on the boss: the advanced block describes the caster, so it
		// says nothing about the boss.
		{Time: at(3), Kind: event.Damage, Name: "SPELL_DAMAGE",
			Source: event.Unit{GUID: "Player-1-A", Name: "Mage", Flags: 0x511},
			Dest:   event.Unit{GUID: boss, Name: "Warden Kelthas", Flags: 0xa48},
			Adv:    event.Advanced{OK: true, InfoGUID: "Player-1-A", CurrentHP: 100, MaxHP: 100}},
		// The boss's own swing carries the boss's health.
		{Time: at(4), Kind: event.Damage, Name: "SWING_DAMAGE",
			Source: event.Unit{GUID: boss, Name: "Warden Kelthas", Flags: 0xa48},
			Dest:   event.Unit{GUID: "Player-1-A", Name: "Mage", Flags: 0x511},
			Adv:    event.Advanced{OK: true, InfoGUID: boss, CurrentHP: 2300, MaxHP: 10000}},
		{Time: at(40), Kind: event.EncounterEnd, Line: 400,
			Encounter: &event.Encounter{ID: 9001, Name: "Warden Kelthas", Kill: false}},
	}
	closed := run(s, evs)
	if len(closed) != 1 {
		t.Fatalf("closed %d fights, want 1", len(closed))
	}
	if got := closed[0].BossHealthPct; got != 23 {
		t.Errorf("boss health = %v, want 23 (the last block that named the boss)", got)
	}
}

// bossSwing is the boss's own swing, whose advanced block carries the boss's health.
func bossSwing(sec float64, boss, name string, hp, maxHP int64) event.Event {
	return event.Event{Time: at(sec), Kind: event.Damage, Name: "SWING_DAMAGE",
		Line: int64(sec * 10), Offset: int64(sec * 100),
		Source: event.Unit{GUID: boss, Name: name, Flags: 0xa48},
		Dest:   event.Unit{GUID: "Player-1-A", Name: "Mage", Flags: 0x511},
		Adv:    event.Advanced{OK: true, InfoGUID: boss, CurrentHP: hp, MaxHP: maxHP}}
}

// A pull the log never wrote ENCOUNTER_END for (the stream stopped, the logger restarted)
// still says how far the boss got: report intw7rravd2v's Gloomlurker pull 19 had the boss
// at 43% in its last block and showed no health at all.
func TestAnEncounterWithNoEndStillRemembersTheBossHealth(t *testing.T) {
	s := NewSegmenter(Options{Trailing: 0})
	boss := "Creature-0-1-2-3-250070-0000000001"
	run(s, []event.Event{
		{Time: at(1), Kind: event.EncounterStart, Line: 10,
			Encounter: &event.Encounter{ID: 3338, Name: "Old Gloomlurker", Difficulty: 242, Size: 20}},
		bossSwing(2, boss, "Old Gloomlurker", 619596, 1428900),
	})
	f := s.Flush()
	if f == nil {
		t.Fatal("the open encounter should close on Flush")
	}
	if got, want := f.BossHealthPct, float64(619596)/1428900*100; got != want {
		t.Errorf("boss health = %v, want %v", got, want)
	}
}

// A restored segmenter keeps the health a wipe ended on even when the boss is not seen
// again before the fight closes.
func TestARestoredEndingEncounterKeepsItsBossHealth(t *testing.T) {
	s := NewSegmenter(Options{Trailing: 2 * time.Second})
	boss := "Creature-0-1-2-3-250076-0000000001"
	run(s, []event.Event{
		{Time: at(1), Kind: event.EncounterStart, Line: 10,
			Encounter: &event.Encounter{ID: 3344, Name: "Ancient of Decay", Difficulty: 242, Size: 20}},
		bossSwing(2, boss, "Ancient of Decay", 1446534, 1976588),
		{Time: at(3), Kind: event.EncounterEnd, Line: 30,
			Encounter: &event.Encounter{ID: 3344, Name: "Ancient of Decay", Kill: false}},
	})
	r := RestoreSegmenter(Options{Trailing: 2 * time.Second}, s.State())
	closed := r.Feed(playerHit(10)).Closed
	if closed == nil {
		t.Fatal("the trailing window should have closed the encounter")
	}
	if got, want := closed.BossHealthPct, float64(1446534)/1976588*100; got != want {
		t.Errorf("boss health = %v, want %v", got, want)
	}
}

// BossWatch is the boss reading the segmenter keeps, usable on its own by a caller that
// rebuilds a fight from its events (api/internal/engine.Rebuild).
func TestBossWatchReadsTheNamedBossOnly(t *testing.T) {
	boss := "Creature-0-1-2-3-250076-0000000001"
	add := "Creature-0-1-2-3-274411-0000000002"
	w := NewBossWatch("Ancient of Decay")
	if got := w.Pct(false); got != -1 {
		t.Errorf("unseen boss = %v, want -1", got)
	}
	w.Observe(bossSwing(1, boss, "Ancient of Decay", 500, 1000))
	w.Observe(bossSwing(2, add, "Fungus", 1, 1000))
	if got := w.Pct(false); got != 50 {
		t.Errorf("boss health = %v, want 50 (the add is not the boss)", got)
	}
	if got := w.Pct(true); got != 0 {
		t.Errorf("a kill = %v, want 0", got)
	}
}

// The encounter "Priestess of the Eclipse" is fought as the unit "Anara Chillwind"
// (npc 249787, 1,606,846 health), with a 4,763-health helper of the same name casting
// Collapsing Star: no unit carries the encounter's name, so report intw7rravd2v's eight
// Priestess pulls read -1. With no unit named for the encounter, the boss is the hostile
// creature with the most health.
func TestBossWatchFallsBackToTheBiggestHostileWhenNoUnitCarriesTheName(t *testing.T) {
	anara := "Creature-0-6830-2981-8810-249787-000099F709"
	helper := "Creature-0-6830-2981-8810-265464-00001A1E29"
	pet := "Pet-0-1-2-3-416-0000000003"
	w := NewBossWatch("Priestess of the Eclipse")
	w.Observe(bossSwing(1, helper, "Anara Chillwind", 4763, 4763))
	w.Observe(bossSwing(2, anara, "Anara Chillwind", 1205134, 1606846))
	petSwing := bossSwing(3, pet, "Imp", 1, 9000000)
	petSwing.Source.Flags = 0x1111
	w.Observe(petSwing)
	want := float64(1205134) / 1606846 * 100
	if got := w.Pct(false); math.Abs(got-want) > 1e-9 {
		t.Errorf("boss health = %v, want %v (the biggest hostile, not the helper or a pet)", got, want)
	}
}

// A council is several boss units named for the encounter: the reading is their pooled
// health, so a pull that killed one of three equal bosses reads two thirds, not the last
// unit a block happened to describe. A same-named helper under half the biggest boss's
// health is not part of the pool.
func TestBossWatchPoolsACouncilsHealth(t *testing.T) {
	w := NewBossWatch("The Twin Keepers")
	w.Observe(bossSwing(1, "Creature-0-1-2-3-100-01", "Keeper Thalor", 0, 1000))
	w.Observe(bossSwing(2, "Creature-0-1-2-3-101-02", "Keeper Velis", 500, 1000))
	w.Observe(bossSwing(3, "Creature-0-1-2-3-102-03", "Keeper Wisp", 10, 10))
	if got := w.Pct(false); got != 25 {
		t.Errorf("council health = %v, want 25 (500 of 2000)", got)
	}
}

func TestBossNameMatchesTheUnitLoosely(t *testing.T) {
	cases := []struct {
		encounter, unit string
		want            bool
	}{
		{"Halkias, the Sin-Stained Goliath", "Halkias", true},
		{"Amarth, The Harvester", "Amarth", true},
		{"Stichflesh", "Surgeon Stitchflesh", true},
		{"General Kaal", "Grand Overseer", false},
		{"General Kaal", "General Kaal", true},
		{"Kryxis the Voracious", "Ravenous Dreadbat", false},
	}
	for _, tc := range cases {
		if got := bossNameMatches(tc.encounter, tc.unit); got != tc.want {
			t.Errorf("bossNameMatches(%q, %q) = %v, want %v", tc.encounter, tc.unit, got, tc.want)
		}
	}
}

// Report 26g4xo3x4nll's "The Restoration of Ala'ro" (encounter 3342) is an event fight: the
// raid heals Ala'ro while killing the corrupted druids, so a 3:40 wipe read Ala'ro at 100.0%.
// An encounter whose named unit the players heal reads -1, unknown, on a wipe.
func TestBossWatchCallsAnEventFightsHealedUnitUnknown(t *testing.T) {
	alaro := "Creature-0-0-2981-0-254170-0000000001"
	w := NewBossWatch("The Restoration of Ala'ro")
	w.Observe(bossSwing(1, alaro, "Ala'ro", 99_000, 100_000))
	w.Observe(event.Event{Time: at(2), Kind: event.Heal, Name: "SPELL_HEAL",
		Source:   event.Unit{GUID: "Player-1-A", Name: "Priest", Flags: 0x511},
		Dest:     event.Unit{GUID: alaro, Name: "Ala'ro", Flags: 0xa48},
		Amount:   event.OptInt{V: 900, OK: true},
		Overheal: event.OptInt{V: 0, OK: true}})
	if got := w.Pct(false); got != -1 {
		t.Errorf("event fight wipe = %v, want -1", got)
	}
	if got := w.Pct(true); got != 0 {
		t.Errorf("event fight kill = %v, want 0", got)
	}
	// WCL names the first wipe "Restoring the Polar God": no unit carries that name, and a
	// healed friendly NPC still marks the event fight.
	polar := NewBossWatch("Restoring the Polar God")
	polar.Observe(bossSwing(1, alaro, "Ala'ro", 99_000, 100_000))
	polar.Observe(event.Event{Time: at(2), Kind: event.Heal, Name: "SPELL_HEAL",
		Source:   event.Unit{GUID: "Player-1-A", Name: "Priest", Flags: 0x511},
		Dest:     event.Unit{GUID: alaro, Name: "Ala'ro", Flags: 0xa18},
		Amount:   event.OptInt{V: 900, OK: true},
		Overheal: event.OptInt{V: 0, OK: true}})
	if got := polar.Pct(false); got != -1 {
		t.Errorf("event fight wipe under another name = %v, want -1", got)
	}
	// A heal on a hunter's pet or a totem is no event fight.
	boss := NewBossWatch("Ancient of Decay")
	boss.Observe(bossSwing(1, "Creature-0-1-2-3-250076-0000000001", "Ancient of Decay", 500, 1000))
	boss.Observe(event.Event{Time: at(2), Kind: event.Heal, Name: "SPELL_HEAL",
		Source:   event.Unit{GUID: "Player-1-A", Name: "Priest", Flags: 0x511},
		Dest:     event.Unit{GUID: "Creature-0-1-2-3-416-0000000009", Name: "Healing Stream Totem", Flags: 0x2111},
		Amount:   event.OptInt{V: 900, OK: true},
		Overheal: event.OptInt{V: 0, OK: true}})
	if got := boss.Pct(false); got != 50 {
		t.Errorf("a healed guardian made the wipe read %v, want 50", got)
	}
}
