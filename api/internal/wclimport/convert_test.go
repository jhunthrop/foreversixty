package wclimport

import (
	"bytes"
	"encoding/json"
	"flag"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/character"
	"github.com/jhunthrop/foreversixty/api/internal/engine"
	"github.com/jhunthrop/foreversixty/logs/engine/session"
)

var update = flag.Bool("update", false, "rewrite testdata/fixture.log from the converter")

// fixture is a trimmed, anonymised copy of a real Forever Onyxia kill on WCL (report
// aBcDeFgH12345678 fight 3): four players, two pets and Onyxia, up to three events of each
// shape.
func fixture(t *testing.T) (Report, []Event) {
	t.Helper()
	var rep Report
	decodeFile(t, "testdata/report.json", &rep)
	var evs Events
	decodeFile(t, "testdata/events.json", &evs)
	return rep, evs.Events
}

func decodeFile(t *testing.T, path string, v any) {
	t.Helper()
	b, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal(b, v); err != nil {
		t.Fatalf("decode %s: %v", path, err)
	}
}

func convertFixture(t *testing.T) ([]byte, *Converter) {
	t.Helper()
	rep, evs := fixture(t)
	var buf bytes.Buffer
	c := NewConverter(&buf, rep)
	if err := c.Header(); err != nil {
		t.Fatal(err)
	}
	if err := c.Fight(rep.Fights[0], Raids[0], evs); err != nil {
		t.Fatal(err)
	}
	if err := c.Flush(); err != nil {
		t.Fatal(err)
	}
	return buf.Bytes(), c
}

func TestConvertMatchesGolden(t *testing.T) {
	got, _ := convertFixture(t)
	golden := filepath.Join("testdata", "fixture.log")
	if *update {
		if err := os.WriteFile(golden, got, 0o644); err != nil {
			t.Fatal(err)
		}
	}
	want, err := os.ReadFile(golden)
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(got, want) {
		t.Fatalf("converted log differs from %s; run go test -run TestConvertMatchesGolden -update and review the diff", golden)
	}
}

// TestConvertedLogParsesAsAKill runs the converted text through the same engine session the
// whole-log parse uses: every line must decode, and the pull must close as the Onyxia kill
// the fixture is, under the client's encounter id and difficulty.
func TestConvertedLogParsesAsAKill(t *testing.T) {
	text, conv := convertFixture(t)
	s := session.New(engine.SessionOptions("fixture", time.Now().UTC(), true))
	res, err := s.Feed(text, 0)
	if err != nil {
		t.Fatal(err)
	}
	end, err := s.Close()
	if err != nil {
		t.Fatal(err)
	}
	h := s.Health()
	if h.ParseErrors != 0 || len(h.UnknownEvents) != 0 || h.Layout != "retail-v22" || !h.AdvancedLogging {
		t.Fatalf("health = %+v", h)
	}
	closed := append(res.Closed, end.Closed...)
	if len(closed) != 1 {
		t.Fatalf("%d fights closed, want 1", len(closed))
	}
	f := closed[0].Fight
	if f.EncounterID != 1084 || f.Difficulty != 186 || f.Size != 40 || !f.Kill || f.Zone != "Onyxia's Lair" {
		t.Fatalf("fight = encounter %d difficulty %d size %d kill %v zone %q", f.EncounterID, f.Difficulty, f.Size, f.Kill, f.Zone)
	}
	if conv.Lines < 100 {
		t.Fatalf("only %d lines written", conv.Lines)
	}
	wantDone := wclDamageDone(t)
	for _, a := range closed[0].Summary.DamageDone {
		name, _ := character.SplitUnit(a.Name)
		if want, ok := wantDone[name]; ok && a.Effective != want {
			t.Errorf("%s damage done = %d, WCL's events add up to %d", name, a.Effective, want)
		}
		delete(wantDone, name)
	}
	for name := range wantDone {
		t.Errorf("%s did damage in the fixture and has no damage-done row", name)
	}
}

// wclDamageDone adds up the fixture's damage to the boss by player, a pet's under its
// owner, the way WCL's damage-done table does.
func wclDamageDone(t *testing.T) map[string]int64 {
	rep, evs := fixture(t)
	owner := map[int64]int64{}
	for _, p := range rep.FriendlyPets {
		owner[p.ID] = p.PetOwner
	}
	name := map[int64]string{}
	for _, a := range rep.Friendlies {
		name[a.ID] = a.Name
	}
	out := map[string]int64{}
	for _, e := range evs {
		if e.Type != "damage" || e.SourceID == nil || e.TargetIsFriendly || e.Amount == 0 {
			continue
		}
		id := *e.SourceID
		if o, ok := owner[id]; ok {
			id = o
		}
		if n, ok := name[id]; ok {
			out[n] += e.Amount
		}
	}
	return out
}

func TestPlayerUnitNameKeysBackToTheCharacter(t *testing.T) {
	tests := []struct{ name, server, region, unit, key string }{
		{"Trundle Blast", "PvP", "EU", "Trundle-Blast-PvP-EU", "eu/pvp/trundle-blast"},
		{"Mork", "Normal", "US", "Mork-Normal-US", "us/normal/mork"},
		{"Ana Bell", "Roleplay PvP", "US", "Ana-Bell-RP-US", "us/rp/ana-bell"},
		{"Grim Tusk", "Hardcore", "eu", "Grim-Tusk-Hardcore-EU", "eu/hardcore/grim-tusk"},
	}
	for _, tt := range tests {
		got := PlayerUnitName(tt.name, tt.server, tt.region)
		if got != tt.unit {
			t.Errorf("PlayerUnitName(%q, %q, %q) = %q, want %q", tt.name, tt.server, tt.region, got, tt.unit)
		}
		if key := character.KeyFromUnit("us", character.RulesetNormal, got); key != tt.key {
			t.Errorf("%q keys as %q, want %q", got, key, tt.key)
		}
	}
}

func TestGameEncounterID(t *testing.T) {
	for wcl, game := range map[int64]int64{251084: 1084, 3337: 3337, 3491: 3491} {
		if got := GameEncounterID(wcl); got != game {
			t.Errorf("GameEncounterID(%d) = %d, want %d", wcl, got, game)
		}
	}
}

func TestDamageLines(t *testing.T) {
	rep, _ := fixture(t)
	c := NewConverter(&bytes.Buffer{}, rep)
	c.roster.mapID = 249
	player := rep.Friendlies[0].ID
	boss := rep.Enemies[0].ID
	hit := func(e Event) Event {
		e.Type, e.SourceID, e.TargetID = "damage", &player, &boss
		return e
	}
	tests := []struct {
		name   string
		event  Event
		prefix string
		tail   string
	}{
		{"swing crit", hit(Event{Ability: Ability{GUID: 1, Name: "Melee", Type: 1}, HitType: 2, Amount: 900}),
			"SWING_DAMAGE,", ",900,900,-1,1,0,0,0,1,nil,nil"},
		{"periodic area tick", hit(Event{Ability: Ability{GUID: 10894, Name: "Shadow Word: Pain", Type: 32}, HitType: 1, Amount: 300, Tick: true, IsAoE: true}),
			"SPELL_PERIODIC_DAMAGE,", ",300,300,-1,32,0,0,0,nil,nil,nil,AOE"},
		{"killing blow carries its overkill", hit(Event{Ability: Ability{GUID: 133, Name: "Fireball", Type: 4}, HitType: 1, Amount: 50, Overkill: 20, Unmit: 70}),
			"SPELL_DAMAGE,", ",70,70,20,4,0,0,0,nil,nil,nil,ST"},
		{"dodge", hit(Event{Ability: Ability{GUID: 1, Name: "Melee", Type: 1}, HitType: 7}),
			"SWING_MISSED,", ",DODGE,nil"},
		{"ranged miss", hit(Event{Ability: Ability{GUID: 75, Name: "Auto Shot", Type: 1}, HitType: 0}),
			"RANGE_MISSED,", ",MISS,nil"},
		{"full absorb", hit(Event{Ability: Ability{GUID: 133, Name: "Fireball", Type: 4}, HitType: 1, Absorbed: 400}),
			"SPELL_MISSED,", ",ABSORB,nil,400,400,nil,ST"},
	}
	for _, tt := range tests {
		got := c.damage(tt.event)
		if !strings.HasPrefix(got, tt.prefix) || !strings.HasSuffix(got, tt.tail) {
			t.Errorf("%s: %s", tt.name, got)
		}
	}
}

func petInstances(rep Report, fightID int64) int {
	n := 0
	for _, p := range rep.FriendlyPets {
		if k, ok := fightInstances(p, fightID); ok {
			n += int(k)
		}
	}
	return n
}

func TestFightWritesEncounterLinesAndSkipsWhatHasNoLine(t *testing.T) {
	rep, _ := fixture(t)
	var buf bytes.Buffer
	c := NewConverter(&buf, rep)
	f := rep.Fights[0]
	feign := Event{Timestamp: f.StartTime + 10, Type: "death", Feign: true, TargetID: &rep.Friendlies[0].ID}
	outside := Event{Timestamp: f.EndTime + 1000, Type: "cast", SourceID: &rep.Friendlies[0].ID}
	if err := c.Fight(f, Raids[1], []Event{feign, outside, {Timestamp: f.StartTime, Type: "encounterstart"}}); err != nil {
		t.Fatal(err)
	}
	if err := c.Flush(); err != nil {
		t.Fatal(err)
	}
	var lines []string
	summons := 0
	for _, l := range strings.Split(strings.TrimSpace(buf.String()), "\n") {
		if strings.Contains(l, "  SPELL_SUMMON,") {
			summons++
			continue
		}
		lines = append(lines, l)
	}
	if len(lines) != 3 {
		t.Fatalf("lines = %q", lines)
	}
	// The pull's pets: each instance gets its owner's summon at the pull.
	if want := petInstances(rep, f.ID); summons != want || want == 0 {
		t.Errorf("%d summons, want one per pet instance (%d)", summons, want)
	}
	for i, want := range []string{`ZONE_CHANGE,2981,"Hyjal Summit",242`, `ENCOUNTER_START,1084,"Onyxia",242,40,2981`, `ENCOUNTER_END,1084,"Onyxia",242,40,1,`} {
		if !strings.Contains(lines[i], want) {
			t.Errorf("line %d = %q, want %q", i, lines[i], want)
		}
	}
	if c.Skipped["death"] != 1 || c.Skipped["encounterstart"] != 1 {
		t.Errorf("skipped = %v", c.Skipped)
	}
}

// WCL names a pull after what it reached: report GxCpwQB94D8jnatZ's first 3342 wipe is
// "Restoring the Polar God", the rest "The Restoration of Ala'ro". Every pull of an
// encounter is written under the name of the report's kill of it.
func TestEveryPullOfAnEncounterCarriesTheKillsName(t *testing.T) {
	rep := Report{Fights: []Fight{
		{ID: 16, Boss: 3342, Name: "Restoring the Polar God"},
		{ID: 17, Boss: 3342, Name: "The Restoration of Ala'ro"},
		{ID: 18, Boss: 3342, Name: "The Restoration of Ala'ro", Kill: true},
		{ID: 19, Boss: 3343, Name: "Tracker Stillwind"},
	}}
	c := NewConverter(&bytes.Buffer{}, rep)
	for _, f := range rep.Fights[:3] {
		if got := c.encounterName(f); got != "The Restoration of Ala'ro" {
			t.Errorf("fight %d named %q", f.ID, got)
		}
	}
	unkilled := Report{Fights: []Fight{{ID: 1, Boss: 1, Name: "Early"}, {ID: 2, Boss: 1, Name: "Late"}}}
	if got := NewConverter(&bytes.Buffer{}, unkilled).encounterName(unkilled.Fights[0]); got != "Late" {
		t.Errorf("an unkilled encounter is named %q, want its last pull's", got)
	}
}
