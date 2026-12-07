package guilds

import (
	"context"
	"strings"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/events"
	"github.com/jhunthrop/foreversixty/api/internal/notify"
)

func notReadyRow(name, class string, edit func(*ReadinessRow)) ReadinessRow {
	r := ReadinessRow{CharacterKey: "us/hardcore/" + strings.ToLower(name), Name: name, Class: class,
		Enchants: EnchantsView{Checked: true, MissingSlots: []string{}}, Consumables: ConsumablesView{State: consumablesStocked},
		TalentPointsRead: true}
	if edit != nil {
		edit(&r)
	}
	return r
}

// The shortfalls are the Readiness page's own words (readiness-view.ts readinessShortfalls with
// upgrades off): the gain to BiS is never a shortfall.
func TestBoardShortfallsSpeakThePagesWords(t *testing.T) {
	no, yes := false, true
	cases := []struct {
		name       string
		row        ReadinessRow
		attunement bool
		want       string
	}{
		{"ready", notReadyRow("A", "mage", func(r *ReadinessRow) { r.GearGap = &GearGapView{Upgrades: 4} }), true, ""},
		{"no export", notReadyRow("A", "mage", func(r *ReadinessRow) { r.NoExport = true }), false, "no export yet"},
		{"enchants", notReadyRow("A", "mage", func(r *ReadinessRow) { r.Enchants.MissingSlots = []string{"head", "chest"} }), false,
			"2 enchants missing"},
		{"one enchant", notReadyRow("A", "mage", func(r *ReadinessRow) { r.Enchants.MissingSlots = []string{"head"} }), false,
			"1 enchant missing"},
		{"bags named", notReadyRow("A", "mage", func(r *ReadinessRow) {
			r.FlaskFood = &FlaskFoodView{}
			r.Consumables.State = consumablesShort
		}), false, "no flask or elixir, no food"},
		{"bags unnamed", notReadyRow("A", "mage", func(r *ReadinessRow) { r.Consumables.State = consumablesShort }), false,
			"consumables short"},
		{"talents", notReadyRow("A", "mage", func(r *ReadinessRow) { r.TalentPointsUnspent = 1 }), false, "1 talent point unspent"},
		{"attunement", notReadyRow("A", "mage", func(r *ReadinessRow) { r.Attuned = &no }), true, "not attuned"},
		{"attunement not asked", notReadyRow("A", "mage", func(r *ReadinessRow) { r.Attuned = &no }), false, ""},
		{"attuned", notReadyRow("A", "mage", func(r *ReadinessRow) { r.Attuned = &yes }), true, ""},
	}
	for _, c := range cases {
		if got := strings.Join(boardShortfalls(c.row, c.attunement), ", "); got != c.want {
			t.Errorf("%s: %q, want %q", c.name, got, c.want)
		}
	}
}

// The not-ready raiders are the page's short list: graded rows with a shortfall, or with nothing
// read at all ("nothing shared"); leveling characters are never on it.
func TestNotReadyRaidersAreThePagesShortList(t *testing.T) {
	fifty := 50
	rows := []ReadinessRow{
		notReadyRow("Kraggor", "warrior", func(r *ReadinessRow) { r.TalentPointsUnspent = 2 }),
		notReadyRow("Thornhide", "druid", nil),
		{CharacterKey: "k", Name: "Blank", Class: "rogue", Enchants: EnchantsView{MissingSlots: []string{}},
			Consumables: ConsumablesView{State: consumablesUnknown}},
		notReadyRow("Lowbie", "hunter", func(r *ReadinessRow) { r.Level = &fifty; r.TalentPointsUnspent = 3 }),
		notReadyRow("Mirelle", "priest", func(r *ReadinessRow) { r.NoExport = true }),
	}
	got := notReadyRaiders(rows, false)
	var names []string
	for _, r := range got {
		names = append(names, r.name+": "+strings.Join(r.lacks, ", "))
	}
	if want := "Kraggor: 2 talent points unspent|Blank: nothing shared|Mirelle: no export yet"; strings.Join(names, "|") != want {
		t.Fatalf("raiders %q, want %q", strings.Join(names, "|"), want)
	}
}

func TestNotReadyEventNamesUpToThreeRaiders(t *testing.T) {
	p := notify.RaidPosted{RaidID: 7, Title: "Ony", Zone: raidZoneOny, StartsAt: time.Date(2026, 12, 9, 2, 0, 0, 0, time.UTC)}
	g := Guild{ID: 3, Region: "us", Ruleset: "hardcore", Name: "Olympus"}
	raiders := []notReadyRaider{
		{name: "Kraggor", class: "warrior", lacks: []string{"2 enchants missing", "no food"}},
		{name: "Mirelle", class: "priest", lacks: []string{"no export yet"}},
		{name: "Uzi", class: "rogue", lacks: []string{"nothing shared"}},
		{name: "Frickin", class: "mage", lacks: []string{"not attuned"}},
		{name: "Gorvash", class: "shaman", lacks: []string{"no food"}},
	}
	e := notReadyEvent(g, p, raiders)
	if e.Kind != events.RaidNotReady || e.Audience.Kind != events.ToGuildOfficers || e.Audience.GuildID != 3 {
		t.Fatalf("event %+v", e)
	}
	if e.Title != "Onyxia's Lair: 5 not raid-ready" {
		t.Fatalf("title %q", e.Title)
	}
	if want := "Kraggor: 2 enchants missing, no food · Mirelle: no export yet · Uzi: nothing shared · and 2 more"; e.Body != want {
		t.Fatalf("body %q, want %q", e.Body, want)
	}
	if e.Segments[0].Class != "warrior" || e.WebLink != "/guild/us/hardcore/olympus/readiness" ||
		e.DedupeKey != raidKey(events.RaidNotReady, p) || e.Data["starts_at"] != "2026-12-09T02:00:00Z" {
		t.Fatalf("event %+v", e)
	}
	if e := notReadyEvent(g, p, raiders[:1]); e.Title != "Onyxia's Lair: 1 not raid-ready" ||
		e.Body != "Kraggor: 2 enchants missing, no food" {
		t.Fatalf("one raider %q / %q", e.Title, e.Body)
	}
}

// raid.not_ready goes out with raid.short, a day before a planned raid, once, and only when a
// signed raider is not ready.
func TestRunEventScheduleTellsTheOfficersWhoIsNotReady(t *testing.T) {
	w, pub := eventsWorld(t)
	soon := time.Now().Add(24 * time.Hour).UTC().Truncate(time.Minute).Format(time.RFC3339)
	raid := w.createRaids(t, raidBody(soon, 0))[0]
	seedExport(t, w.h.pool, w.officer, officerKey, "us", "hardcore", "Thornhide")
	w.signUp(t, raid.ID, officerKey, "Thornhide", "druid", w.officer, SignupIn)
	w.signUp(t, raid.ID, member2Key, "Mirelle", "priest", w.member2, SignupIn)
	at := raid.StartsAt.Add(-24 * time.Hour)
	run, err := w.h.svc.RunEventSchedule(context.Background(), at)
	if err != nil || run.NotReady != 1 {
		t.Fatalf("run %+v %v", run, err)
	}
	got := pub.ofKind(events.RaidNotReady)
	if len(got) != 1 || !strings.Contains(got[0].Body, "Mirelle: no export yet") ||
		!strings.HasPrefix(got[0].Title, "Onyxia's Lair: ") || got[0].Audience.Kind != events.ToGuildOfficers {
		t.Fatalf("not ready %+v", got)
	}
	if strings.HasSuffix(got[0].WebLink, "/readiness") == false {
		t.Fatalf("web link %q", got[0].WebLink)
	}
}

func TestDueKindsCarryNotReadyWithShort(t *testing.T) {
	now := time.Date(2026, 11, 4, 12, 0, 0, 0, time.UTC)
	got := dueKinds(scheduledRaid{ID: 1, StartsAt: now.Add(24 * time.Hour), Status: RaidPlanned}, now)
	if len(got) != 2 || got[0] != events.RaidShort || got[1] != events.RaidNotReady {
		t.Fatalf("due %v", got)
	}
}
