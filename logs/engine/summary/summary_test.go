// logs/engine/summary/summary_test.go
package summary

import (
	"encoding/json"
	"fmt"
	"slices"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/logs/engine/event"
	"github.com/jhunthrop/foreversixty/logs/engine/fight"
	"github.com/jhunthrop/foreversixty/logs/engine/units"
)

var t0 = time.Date(2026, 9, 26, 20, 10, 0, 0, time.UTC)

const (
	tank   = "Player-4184-000000A1"
	healer = "Player-4184-000000A2"
	mage   = "Player-4184-000000A3"
	hunter = "Player-4184-000000A4"
	pet    = "Pet-0-2085-2284-7855-165189-01000000B1"
	boss   = "Creature-0-2085-2284-7855-169753-0000AA0001"
	bossB  = "Creature-0-2085-2284-7855-169754-0000AA0002"
	totem  = "Creature-0-2085-2284-7855-170343-0000AA0002"
)

func at(sec float64) time.Time { return t0.Add(time.Duration(sec * float64(time.Second))) }

func opts(t *testing.T) (Options, *units.Registry) {
	t.Helper()
	r := units.NewRegistry(units.Options{ClassBySpec: units.RetailSpecClass})
	o := DefaultOptions()
	o.Registry = r
	o.SpecNames = units.RetailSpecName
	return o, r
}

func dmg(sec float64, src, dst string, spellID int64, spellName string, amount, overkill int64) event.Event {
	name := "SPELL_DAMAGE"
	if spellID == 0 {
		name = "SWING_DAMAGE"
	}
	return event.Event{
		Time: at(sec), Kind: event.Damage, Name: name,
		Source: event.Unit{GUID: src, Flags: 0x512}, Dest: event.Unit{GUID: dst, Flags: 0xa48},
		Spell:    event.Spell{ID: spellID, Name: spellName, School: 0x10},
		Amount:   event.OptInt{V: amount, OK: true},
		Overkill: event.OptInt{V: overkill, OK: true},
	}
}

func heal(sec float64, src, dst string, spellID int64, spellName string, amount, overheal int64) event.Event {
	return event.Event{
		Time: at(sec), Kind: event.Heal, Name: "SPELL_HEAL",
		Source: event.Unit{GUID: src, Flags: 0x512}, Dest: event.Unit{GUID: dst, Flags: 0x512},
		Spell:    event.Spell{ID: spellID, Name: spellName, School: 0x2},
		Amount:   event.OptInt{V: amount, OK: true},
		Overheal: event.OptInt{V: overheal, OK: true},
	}
}

// cast builds a cast-success line, in the same flags dmg uses: players
// 0x512, enemies 0xa48.
func cast(sec float64, src, dst string, spellID int64, spellName string) event.Event {
	return event.Event{
		Time: at(sec), Kind: event.CastSuccess, Name: "SPELL_CAST_SUCCESS",
		Source: event.Unit{GUID: src, Flags: 0x512}, Dest: event.Unit{GUID: dst, Flags: 0xa48},
		Spell: event.Spell{ID: spellID, Name: spellName},
	}
}

// fixtureEvents is the fixture fight every table test is checked against.
// The expected numbers below are computed by hand from these lines.
func fixtureEvents() []event.Event {
	return []event.Event{
		{Time: at(0), Kind: event.Summon, Name: "SPELL_SUMMON",
			Source: event.Unit{GUID: hunter, Name: "Thalgrit-Nightslayer", Flags: 0x512},
			Dest:   event.Unit{GUID: pet, Name: "Ashfang", Flags: 0x1114}},
		{Time: at(0), Kind: event.CombatantInfo, Name: "COMBATANT_INFO",
			Combatant: &event.Combatant{GUID: tank, SpecID: 73, ItemLevel: 183,
				Talents: []int64{202751},
				Auras:   []event.Aura{{SourceGUID: healer, SpellID: 17}, {SourceGUID: tank, SpellID: 871}}}},
		dmg(1, mage, boss, 116, "Frostbolt", 1000, -1),
		dmg(2, mage, boss, 116, "Frostbolt", 500, -1),
		dmg(2, pet, boss, 0, "", 200, -1),
		dmg(3, boss, tank, 334660, "Anima Lash", 800, -1),
		heal(4, healer, tank, 2060, "Heal", 1000, 400),
		{Time: at(5), Kind: event.CastStart, Name: "SPELL_CAST_START",
			Source: event.Unit{GUID: mage, Flags: 0x512}, Spell: event.Spell{ID: 116, Name: "Frostbolt"}},
		{Time: at(6), Kind: event.CastSuccess, Name: "SPELL_CAST_SUCCESS",
			Source: event.Unit{GUID: mage, Flags: 0x512}, Spell: event.Spell{ID: 116, Name: "Frostbolt"}},
		{Time: at(6), Kind: event.CastFailed, Name: "SPELL_CAST_FAILED",
			Source: event.Unit{GUID: mage, Flags: 0x512}, Spell: event.Spell{ID: 116, Name: "Frostbolt"},
			FailedType: "Not enough mana"},
		{Time: at(7), Kind: event.AuraApplied, Name: "SPELL_AURA_APPLIED",
			Source: event.Unit{GUID: mage, Flags: 0x512}, Dest: event.Unit{GUID: boss, Flags: 0xa48},
			Spell: event.Spell{ID: 122, Name: "Frost Nova"}, AuraType: "DEBUFF"},
		{Time: at(11), Kind: event.AuraRemoved, Name: "SPELL_AURA_REMOVED",
			Source: event.Unit{GUID: mage, Flags: 0x512}, Dest: event.Unit{GUID: boss, Flags: 0xa48},
			Spell: event.Spell{ID: 122, Name: "Frost Nova"}, AuraType: "DEBUFF"},
		{Time: at(12), Kind: event.Interrupt, Name: "SPELL_INTERRUPT",
			Source: event.Unit{GUID: tank, Flags: 0x512}, Dest: event.Unit{GUID: boss, Flags: 0xa48},
			Spell: event.Spell{ID: 6552, Name: "Pummel"}, ExtraSpell: event.Spell{ID: 334653, Name: "Anima Surge"}},
		{Time: at(13), Kind: event.Dispel, Name: "SPELL_DISPEL",
			Source: event.Unit{GUID: healer, Flags: 0x512}, Dest: event.Unit{GUID: mage, Flags: 0x512},
			Spell: event.Spell{ID: 527, Name: "Purify"}, ExtraSpell: event.Spell{ID: 321038, Name: "Wrack Soul"},
			AuraType: "DEBUFF"},
		{Time: at(14), Kind: event.Missed, Name: "SWING_MISSED",
			Source: event.Unit{GUID: boss, Flags: 0xa48}, Dest: event.Unit{GUID: tank, Flags: 0x512},
			MissType: "PARRY"},
		{Time: at(15), Kind: event.Absorbed, Name: "SPELL_ABSORBED",
			Source: event.Unit{GUID: boss, Flags: 0xa48}, Dest: event.Unit{GUID: tank, Flags: 0x512},
			ExtraUnit:  event.Unit{GUID: healer, Flags: 0x512},
			ExtraSpell: event.Spell{ID: 17, Name: "Power Word: Shield"},
			Amount:     event.OptInt{V: 300, OK: true}, Total: event.OptInt{V: 450, OK: true}},
		dmg(15.5, boss, tank, 0, "", 900, -1),
		// The same swing, written again at impact with the tank's health on it.
		// It must not become a second hit anywhere; it only fills in the health.
		{Time: at(15.5), Kind: event.DamageLanded, Name: "SWING_DAMAGE_LANDED",
			Source: event.Unit{GUID: boss, Flags: 0xa48}, Dest: event.Unit{GUID: tank, Flags: 0x512},
			Amount: event.OptInt{V: 900, OK: true}, Overkill: event.OptInt{V: -1, OK: true},
			Adv: event.Advanced{OK: true, InfoGUID: tank, CurrentHP: 5000, MaxHP: 20000}},
		dmg(16, boss, tank, 334660, "Anima Lash", 5000, 1200),
		{Time: at(16), Kind: event.Death, Name: "UNIT_DIED",
			Dest: event.Unit{GUID: tank, Flags: 0x512}},
		{Time: at(19), Kind: event.Energize, Name: "SPELL_ENERGIZE",
			Source: event.Unit{GUID: mage, Flags: 0x512}, Dest: event.Unit{GUID: mage, Flags: 0x512},
			Spell:     event.Spell{ID: 34428, Name: "Victory Rush"},
			Amount:    event.OptInt{V: 50, OK: true},
			PowerType: event.OptInt{V: 0, OK: true}, MaxPower: event.OptInt{V: 1000, OK: true},
			Adv: event.Advanced{OK: true, InfoGUID: mage, PowerType: 0, CurrentPower: 900, MaxPower: 1000}},
		dmg(20, mage, boss, 116, "Frostbolt", 2000, 700),
		// Friendly fire: the mage's Frostbolt hitting the healer's totem (a friendly
		// unit) is the totem's damage taken and nobody's damage done.
		{Time: at(20), Kind: event.Damage, Name: "SPELL_DAMAGE",
			Source: event.Unit{GUID: mage, Flags: 0x512}, Dest: event.Unit{GUID: totem, Name: "Earthen Wall Totem", Flags: 0x2111},
			Spell:    event.Spell{ID: 116, Name: "Frostbolt", School: 0x10},
			Amount:   event.OptInt{V: 4000, OK: true},
			Overkill: event.OptInt{V: -1, OK: true}},
		{Time: at(20), Kind: event.Death, Name: "UNIT_DIED",
			Dest: event.Unit{GUID: boss, Flags: 0xa48}},
	}
}

// fixtureFight is the fight fixtureEvents plays out, shared by build() and
// the mechanics tests so a table keyed on its encounter id matches.
func fixtureFight() fight.Fight {
	return fight.Fight{
		Index: 1, Kind: fight.Encounter, EncounterID: 9001, Name: "Warden Kelthas",
		Difficulty: 8, Size: 5, Kill: true, Start: at(0), End: at(20),
		Players: []string{tank, healer, mage, hunter},
	}
}

// A live bundle's events carry no ENCOUNTER_START payload, so the summary names the encounter
// for the ingest; report intw7rravd2v's last Priestess pull read "Encounter 3341" without it.
// Trash has no encounter name.
func TestSnapshotNamesTheEncounter(t *testing.T) {
	_, _, s := build(t)
	if s.EncounterName != "Warden Kelthas" {
		t.Errorf("encounter name = %q, want Warden Kelthas", s.EncounterName)
	}
	o, _ := opts(t)
	a := New(o)
	a.Start(at(0))
	trash := fight.Fight{Index: 2, Kind: fight.Trash, Name: "Trash", Start: at(0), End: at(5)}
	if got := a.Snapshot(trash, "test").EncounterName; got != "" {
		t.Errorf("trash encounter name = %q, want none", got)
	}
}

func build(t *testing.T) (*Accumulator, fight.Fight, Summary) {
	t.Helper()
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	f := fixtureFight()
	for _, e := range fixtureEvents() {
		reg.Observe(e)
		a.Add(e)
	}
	return a, f, a.Snapshot(f, "test")
}

// jsonOf renders a value as JSON, so two renderings can be compared as
// bytes.
func jsonOf(t *testing.T, v any) string {
	t.Helper()
	b, err := json.Marshal(v)
	if err != nil {
		t.Fatal(err)
	}
	return string(b)
}

// jsonIndentOf renders a value as indented JSON, for the committed golden:
// a text file a human can diff is worth the extra bytes.
func jsonIndentOf(t *testing.T, v any) string {
	t.Helper()
	b, err := json.MarshalIndent(v, "", "  ")
	if err != nil {
		t.Fatal(err)
	}
	return string(b)
}

func actorByGUID(rows []Actor, guid string) (Actor, bool) {
	for _, r := range rows {
		if r.GUID == guid {
			return r, true
		}
	}
	return Actor{}, false
}

func TestDamageDoneCreditsPetsToTheirOwner(t *testing.T) {
	_, _, s := build(t)
	m, ok := actorByGUID(s.DamageDone, mage)
	if !ok {
		t.Fatal("no mage row")
	}
	// 1000 + 500 + 2000, less the 700 the last hit overkilled.
	if m.Effective != 2800 {
		t.Errorf("mage damage = %d, want 2800", m.Effective)
	}
	if len(m.Abilities) != 1 || m.Abilities[0].SpellID != 116 {
		t.Fatalf("mage abilities = %+v", m.Abilities)
	}
	if m.Abilities[0].Overkill != 700 {
		t.Errorf("overkill = %d, want 700 (the -1s clamp to zero)", m.Abilities[0].Overkill)
	}
	// Sized by what landed: the 2000 hit overkilled by 700, so the largest hit is 1300.
	if m.Abilities[0].Min != 500 || m.Abilities[0].Max != 1300 {
		t.Errorf("min/max = %d/%d", m.Abilities[0].Min, m.Abilities[0].Max)
	}
	h, ok := actorByGUID(s.DamageDone, hunter)
	if !ok {
		t.Fatal("the pet's damage must appear on the hunter's row")
	}
	if h.Effective != 200 {
		t.Errorf("hunter damage = %d, want the pet's 200", h.Effective)
	}
	if _, isOwnRow := actorByGUID(s.DamageDone, pet); isOwnRow {
		t.Error("the pet must not have its own row")
	}
}

func TestFriendlyFireIsDamageTakenAndNobodysDamageDone(t *testing.T) {
	_, _, s := build(t)
	m, _ := actorByGUID(s.DamageDone, mage)
	for _, pair := range m.Targets {
		if pair.GUID == totem {
			t.Errorf("the friendly totem must not be a target of the mage's damage done: %+v", m.Targets)
		}
	}
	tt, ok := actorByGUID(s.DamageTaken, totem)
	if !ok || tt.Effective != 4000 {
		t.Fatalf("the totem's damage taken = %+v, want 4000", tt)
	}
}

// TestAbilityMinStaysAtATrueZero guards against Ability.Min conflating "no
// hit recorded yet" with "the lowest hit so far was a genuine zero" (a
// fully resisted or otherwise informational hit lands for 0). Once a real
// zero-amount hit is recorded, later larger hits must not overwrite it.
func TestAbilityMinStaysAtATrueZero(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	events := []event.Event{
		dmg(1, mage, boss, 116, "Frostbolt", 0, -1),
		dmg(2, mage, boss, 116, "Frostbolt", 500, -1),
		dmg(3, mage, boss, 116, "Frostbolt", 900, -1),
	}
	for _, e := range events {
		reg.Observe(e)
		a.Add(e)
	}
	s := a.Snapshot(fight.Fight{Index: 1, Start: at(0), End: at(3)}, "test")
	m, ok := actorByGUID(s.DamageDone, mage)
	if !ok {
		t.Fatal("no mage row")
	}
	if len(m.Abilities) != 1 || m.Abilities[0].Min != 0 {
		t.Fatalf("min = %+v, want 0 (a genuine zero-amount hit, not overwritten by later larger hits)", m.Abilities)
	}
	if m.Abilities[0].Max != 900 {
		t.Errorf("max = %d, want 900", m.Abilities[0].Max)
	}
}

func TestPerSecondSeries(t *testing.T) {
	_, _, s := build(t)
	m, _ := actorByGUID(s.DamageDone, mage)
	// Buckets: second 1 = 1000, second 2 = 500, second 20 = 2000 less 700 overkill.
	if len(m.Series) != 21 {
		t.Fatalf("series has %d buckets, want 21", len(m.Series))
	}
	if m.Series[1] != 1000 || m.Series[2] != 500 || m.Series[20] != 1300 {
		t.Errorf("series = %v", m.Series)
	}
	if m.Series[0] != 0 || m.Series[3] != 0 {
		t.Errorf("quiet seconds must be zero, got %v", m.Series[:4])
	}
}

func TestDamageTakenAndTheAbsorbCredit(t *testing.T) {
	_, _, s := build(t)
	tk, ok := actorByGUID(s.DamageTaken, tank)
	if !ok {
		t.Fatal("no tank row in damage taken")
	}
	// 800 + 900 (the swing, once, not its landed line too) + 5000, less the 1200 the
	// killing blow overkilled: what the target could still take is what counts.
	if tk.Effective != 5500 {
		t.Errorf("tank damage taken = %d, want 5500", tk.Effective)
	}
	if tk.Abilities[0].SpellID != 334660 || tk.Abilities[0].Effective != 4600 {
		t.Errorf("abilities are sorted by effective damage, got %+v", tk.Abilities[0])
	}
	var melee *Ability
	for i := range tk.Abilities {
		if tk.Abilities[i].SpellID == 0 {
			melee = &tk.Abilities[i]
		}
	}
	if melee == nil || melee.Misses["PARRY"] != 1 {
		t.Errorf("the parried swing must appear as a melee miss, got %+v", melee)
	}
	hl, ok := actorByGUID(s.Healing, healer)
	if !ok {
		t.Fatal("no healer row")
	}
	// 1000 heal with 400 overheal is 600 effective, plus a 300 absorb.
	if hl.Effective != 900 {
		t.Errorf("healer effective = %d, want 900", hl.Effective)
	}
	if hl.Overheal != 400 {
		t.Errorf("overheal = %d, want 400", hl.Overheal)
	}
	if hl.Absorbed != 300 {
		t.Errorf("absorbed = %d, want 300", hl.Absorbed)
	}
	// The pair carries the overheal too: the 1000 heal with 400 over on its target.
	var healed *Pair
	for i := range hl.Targets {
		if hl.Targets[i].Overheal > 0 {
			healed = &hl.Targets[i]
		}
	}
	if healed == nil || healed.Overheal != 400 {
		t.Errorf("healing pairs = %+v, want one carrying 400 overheal", hl.Targets)
	}
	for _, row := range s.DamageDone {
		for _, pair := range row.Targets {
			if pair.Overheal != 0 {
				t.Errorf("damage pair %s carries overheal %d", pair.Name, pair.Overheal)
			}
		}
	}
}

func TestDeathsKeepTheKillingBlowAndTheAurasHeld(t *testing.T) {
	_, _, s := build(t)
	if len(s.Deaths) != 1 {
		t.Fatalf("deaths = %d, want 1 (only players count)", len(s.Deaths))
	}
	d := s.Deaths[0]
	if d.GUID != tank || d.AtMS != 16000 {
		t.Errorf("death = %+v", d)
	}
	if d.KillingBlow == nil || d.KillingBlow.Amount != 5000 || d.KillingBlow.Overkill != 1200 {
		t.Fatalf("killing blow = %+v", d.KillingBlow)
	}
	if len(d.Last) != 3 {
		t.Fatalf("last damage = %d events, want the three hits on the tank (the landed line is not a fourth)", len(d.Last))
	}
	if d.Last[1].HPAfter != 5000 || d.Last[1].MaxHP != 20000 {
		t.Errorf("the swing should carry the health its landed line reported, got %+v", d.Last[1])
	}
	if d.Last[0].SpellName != "Anima Lash" {
		t.Errorf("first recorded hit = %+v", d.Last[0])
	}
	if len(d.Heals) != 1 || d.Heals[0].SpellName != "Heal" || d.Heals[0].Amount != 1000 || d.Heals[0].Overheal != 400 {
		t.Errorf("heals before the death = %+v, want the healer's one Heal on the tank", d.Heals)
	}
	if d.KillingBlow.SpellName != "Anima Lash" || d.KillingBlow.Overkill != 1200 {
		t.Errorf("killing blow = %+v, want the hit that overkilled", d.KillingBlow)
	}
}

func TestAurasUpAtThePullAreCountedFromItsStart(t *testing.T) {
	_, _, s := build(t)
	// The tank's combatant snapshot lists spell 17 (from the healer) and 871 (their own);
	// neither has an APPLIED line, so without seeding they would not exist.
	var seeded *AuraTrack
	for i := range s.Auras {
		if s.Auras[i].TargetGUID == tank && s.Auras[i].SpellID == 871 {
			seeded = &s.Auras[i]
		}
	}
	if seeded == nil {
		t.Fatal("the aura the snapshot said was up at the pull is missing")
	}
	if seeded.Name != "Spell #871" || len(seeded.Segments) != 1 || seeded.Segments[0].StartMS != 0 {
		t.Errorf("seeded track = %+v, want one segment from the pull's start named by its id", *seeded)
	}
	if seeded.Applications != 0 {
		t.Errorf("a seeded aura was not applied during the fight: applications = %d", seeded.Applications)
	}
	if !seeded.Seeded {
		t.Error("a track opened from the combatant snapshot must say Seeded")
	}
}

// seededAfterStart summarises a pull whose COMBATANT_INFO lands lateMS after
// the fight opened, carrying aura 871, plus a mid-fight APPLIED of aura 122
// on the same player and an APPLIED of 2048 just before the snapshot.
func seededAfterStart(t *testing.T, lateMS int64) Summary {
	t.Helper()
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	late := at(float64(lateMS) / 1000)
	applied := func(when time.Time, id int64) event.Event {
		return event.Event{Time: when, Kind: event.AuraApplied, Name: "SPELL_AURA_APPLIED",
			Source: event.Unit{GUID: tank, Flags: 0x512}, Dest: event.Unit{GUID: tank, Flags: 0x512},
			Spell: event.Spell{ID: id, Name: "X"}, AuraType: "BUFF"}
	}
	for _, e := range []event.Event{
		applied(at(0), 2048),
		{Time: late, Kind: event.CombatantInfo, Name: "COMBATANT_INFO",
			Combatant: &event.Combatant{GUID: tank, Auras: []event.Aura{{SourceGUID: tank, SpellID: 871}, {SourceGUID: tank, SpellID: 2048}}}},
		applied(at(5), 122),
		dmg(20, tank, boss, 0, "", 100, -1),
	} {
		reg.Observe(e)
		a.Add(e)
	}
	return a.Snapshot(fixtureFight(), "test")
}

func TestASnapshotAfterTheFightOpensStillMarksItsAurasSeeded(t *testing.T) {
	s := seededAfterStart(t, 1)
	got := map[int64]AuraTrack{}
	for _, tr := range s.Auras {
		if tr.TargetGUID == tank {
			got[tr.SpellID] = tr
		}
	}
	if tr := got[871]; !tr.Seeded || len(tr.Segments) == 0 || tr.Segments[0].StartMS != 1 {
		t.Errorf("871 from a snapshot 1 ms late = %+v, want Seeded with its segment at 1 ms", tr)
	}
	if !got[2048].Seeded {
		t.Error("an aura applied before the snapshot that the snapshot lists was up at the pull: want Seeded")
	}
	if got[122].Seeded {
		t.Error("an aura applied mid-fight is not seeded")
	}
}

func TestAuraUptimeAndSegments(t *testing.T) {
	_, _, s := build(t)
	var nova *AuraTrack
	for i := range s.Auras {
		if s.Auras[i].SpellID == 122 {
			nova = &s.Auras[i]
		}
	}
	if nova == nil {
		t.Fatal("Frost Nova track missing")
	}
	if nova.UptimeMS != 4000 {
		t.Errorf("uptime = %d ms, want 4000", nova.UptimeMS)
	}
	if len(nova.Segments) != 1 || nova.Segments[0].StartMS != 7000 || nova.Segments[0].EndMS != 11000 {
		t.Errorf("segments = %+v", nova.Segments)
	}
	if nova.Applications != 1 || len(nova.Appliers) != 1 || nova.Appliers[0] != mage {
		t.Errorf("applications = %d appliers = %v", nova.Applications, nova.Appliers)
	}
}

func TestAnAuraStillUpAtTheEndIsClosedAtTheFightEnd(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	e := event.Event{Time: at(2), Kind: event.AuraApplied, Name: "SPELL_AURA_APPLIED",
		Source: event.Unit{GUID: healer, Flags: 0x512}, Dest: event.Unit{GUID: tank, Flags: 0x512},
		Spell: event.Spell{ID: 17, Name: "Power Word: Shield"}, AuraType: "BUFF"}
	reg.Observe(e)
	a.Add(e)
	a.Add(dmg(10, boss, tank, 1, "x", 1, -1))
	s := a.Snapshot(fight.Fight{Index: 1, Start: at(0), End: at(10)}, "test")
	if len(s.Auras) != 1 || s.Auras[0].UptimeMS != 8000 {
		t.Fatalf("auras = %+v", s.Auras)
	}
}

func TestCastsInterruptsDispels(t *testing.T) {
	_, _, s := build(t)
	var frostbolt *CastRow
	for i := range s.Casts {
		if s.Casts[i].GUID == mage && s.Casts[i].SpellID == 116 {
			frostbolt = &s.Casts[i]
		}
	}
	if frostbolt == nil {
		t.Fatal("no frostbolt cast row")
	}
	if frostbolt.Started != 1 || frostbolt.Succeeded != 1 || frostbolt.Failed != 1 {
		t.Errorf("casts = %+v", *frostbolt)
	}
	if frostbolt.CastTimeMS != 1000 {
		t.Errorf("cast time = %d ms, want 1000 from the start-success pair", frostbolt.CastTimeMS)
	}
	if frostbolt.FailReasons["Not enough mana"] != 1 {
		t.Errorf("fail reasons = %v", frostbolt.FailReasons)
	}
	if len(frostbolt.Sequence) != 1 || frostbolt.Sequence[0] != 6000 {
		t.Errorf("sequence = %v", frostbolt.Sequence)
	}
	if len(s.Interrupts) != 1 || s.Interrupts[0].ExtraSpellName != "Anima Surge" {
		t.Errorf("interrupts = %+v", s.Interrupts)
	}
	if len(s.Dispels) != 1 || s.Dispels[0].ExtraSpellName != "Wrack Soul" {
		t.Errorf("dispels = %+v", s.Dispels)
	}
}

// TestExchangeRowsBreakTiesOnTheFullMapKey guards against exchangeRows
// falling back on map iteration order — which Go does not guarantee is
// stable across iterations — when two rows tie on Count, SourceGUID and
// ExtraSpellID. The comparator must also break ties on TargetGUID and
// SpellID, the rest of exchangeKey, so the order is a function of the data
// and not of how the map happened to be walked.
func TestExchangeRowsBreakTiesOnTheFullMapKey(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	// Same source, same extra spell removed, count 1 each: these tie on
	// the comparator's first three fields and differ only by target.
	events := []event.Event{
		{Time: at(1), Kind: event.Dispel, Name: "SPELL_DISPEL",
			Source: event.Unit{GUID: healer, Flags: 0x512}, Dest: event.Unit{GUID: hunter, Flags: 0x512},
			Spell: event.Spell{ID: 527, Name: "Purify"}, ExtraSpell: event.Spell{ID: 999, Name: "Curse"},
			AuraType: "DEBUFF"},
		{Time: at(2), Kind: event.Dispel, Name: "SPELL_DISPEL",
			Source: event.Unit{GUID: healer, Flags: 0x512}, Dest: event.Unit{GUID: mage, Flags: 0x512},
			Spell: event.Spell{ID: 527, Name: "Purify"}, ExtraSpell: event.Spell{ID: 999, Name: "Curse"},
			AuraType: "DEBUFF"},
		// Same source, same target, same extra spell, count 1 each: these
		// tie on the first three fields AND on TargetGUID, and differ only
		// by the primary spell used to cast the dispel.
		{Time: at(3), Kind: event.Dispel, Name: "SPELL_DISPEL",
			Source: event.Unit{GUID: healer, Flags: 0x512}, Dest: event.Unit{GUID: tank, Flags: 0x512},
			Spell: event.Spell{ID: 528, Name: "Mass Dispel"}, ExtraSpell: event.Spell{ID: 999, Name: "Curse"},
			AuraType: "DEBUFF"},
		{Time: at(4), Kind: event.Dispel, Name: "SPELL_DISPEL",
			Source: event.Unit{GUID: healer, Flags: 0x512}, Dest: event.Unit{GUID: tank, Flags: 0x512},
			Spell: event.Spell{ID: 527, Name: "Purify"}, ExtraSpell: event.Spell{ID: 999, Name: "Curse"},
			AuraType: "DEBUFF"},
	}
	for _, e := range events {
		reg.Observe(e)
		a.Add(e)
	}
	f := fight.Fight{Index: 1, Start: at(0), End: at(4)}
	// GUIDs sort tank < mage < hunter (the fixture GUIDs end ...A1, ...A3,
	// ...A4), so with Count, SourceGUID and ExtraSpellID tied throughout,
	// the four distinct (target, spellID) rows must land in this order:
	// tank/527, tank/528, mage/527, hunter/527.
	want := []struct {
		target  string
		spellID int64
	}{
		{tank, 527}, {tank, 528}, {mage, 527}, {hunter, 527},
	}
	for trial := range 20 {
		s := a.Snapshot(f, "test")
		if len(s.Dispels) != len(want) {
			t.Fatalf("trial %d: dispels = %d, want %d", trial, len(s.Dispels), len(want))
		}
		for i, w := range want {
			if s.Dispels[i].TargetGUID != w.target || s.Dispels[i].SpellID != w.spellID {
				t.Fatalf("trial %d: dispels not ordered by the full key, got %+v", trial, s.Dispels)
			}
		}
	}
}

func TestResourcesFromTheAdvancedBlock(t *testing.T) {
	_, _, s := build(t)
	// The mage's energize and advanced blocks, plus the tank's own from the swing that
	// landed on them: a landed line's block describes the target, power included.
	if len(s.Resources) != 2 {
		t.Fatalf("resources = %+v", s.Resources)
	}
	r := s.Resources[1]
	if r.GUID != mage || r.PowerType != 0 || r.Gained != 50 {
		t.Errorf("resource = %+v", r)
	}
	if len(r.Series) != 20 || r.Series[19] != 900 {
		t.Errorf("series len=%d tail=%v", len(r.Series), r.Series[len(r.Series)-1:])
	}
}

func TestThreatReportsItsModelAndSaysWhenItIsIncomplete(t *testing.T) {
	_, _, s := build(t)
	if len(s.Threat) == 0 {
		t.Fatal("no threat rows")
	}
	for _, r := range s.Threat {
		if r.ModelVersion != "base-1" {
			t.Errorf("model = %q", r.ModelVersion)
		}
		if r.Complete {
			t.Error("with no modifier table the threat model must report itself incomplete")
		}
	}
	// The mage did 2800 effective damage (3500 less 700 overkill), so 2800 threat
	// under the base model: a dead target owes no threat for the surplus.
	for _, r := range s.Threat {
		if r.GUID == mage && r.Threat != 2800 {
			t.Errorf("mage threat = %f, want 2800", r.Threat)
		}
	}
	withTable := BaseThreat{Modifiers: map[int64]float64{116: 0.5}}
	if !withTable.Complete() {
		t.Error("a model with modifiers is complete")
	}
	if got := withTable.Damage(dmg(1, mage, boss, 116, "Frostbolt", 100, -1)); got != 50 {
		t.Errorf("modified threat = %f, want 50", got)
	}
}

func TestRosterAndRankingMetrics(t *testing.T) {
	a, f, s := build(t)
	if len(s.Roster) != 4 {
		t.Fatalf("roster = %d rows, want 4", len(s.Roster))
	}
	byGUID := map[string]RosterRow{}
	for _, r := range s.Roster {
		byGUID[r.GUID] = r
	}
	if byGUID[mage].Role != "dps" || byGUID[healer].Role != "healer" || byGUID[tank].Role != "tank" {
		t.Errorf("roles = mage %q healer %q tank %q",
			byGUID[mage].Role, byGUID[healer].Role, byGUID[tank].Role)
	}
	if byGUID[tank].Deaths != 1 {
		t.Errorf("tank deaths = %d", byGUID[tank].Deaths)
	}
	if byGUID[tank].Class != "Warrior" || byGUID[tank].Spec != "Protection" {
		t.Errorf("tank class/spec = %q %q", byGUID[tank].Class, byGUID[tank].Spec)
	}
	if got := byGUID[mage].DPS; got != 140 { // 2800 effective over 20 seconds
		t.Errorf("mage dps = %f, want 140", got)
	}

	rows := a.Metrics("report-1", f, s, "test")
	if len(rows) != 4 {
		t.Fatalf("metrics = %d rows", len(rows))
	}
	for _, r := range rows {
		if r.ReportID != "report-1" || r.EncounterID != 9001 || !r.Kill ||
			r.Difficulty != 8 || r.Size != 5 || r.DurationMS != 20000 || r.EngineVersion != "test" {
			t.Fatalf("metric row = %+v", r)
		}
		if r.PlayerGUID == mage && (r.Metric != "dps" || r.Value != 140) {
			t.Errorf("mage metric = %s %f", r.Metric, r.Value)
		}
		if r.PlayerGUID == healer && r.Metric != "hps" {
			t.Errorf("healer metric = %s", r.Metric)
		}
	}

	trash := f
	trash.Kind = fight.Trash
	if got := a.Metrics("report-1", trash, s, "test"); got != nil {
		t.Errorf("trash must not produce ranking rows, got %d", len(got))
	}
}

func TestCombatantRowsCarryGearAndTalents(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	for _, e := range fixtureEvents() {
		reg.Observe(e)
		a.Add(e)
	}
	s := a.Snapshot(fight.Fight{Index: 1, Start: at(0), End: at(20), Players: []string{tank}}, "test")
	if len(s.Combatants) != 1 {
		t.Fatalf("combatants = %+v", s.Combatants)
	}
	c := s.Combatants[0]
	if c.GUID != tank || c.SpecID != 73 || c.Spec != "Protection" || c.ItemLevel != 183 {
		t.Errorf("combatant = %+v", c)
	}
	if len(c.Talents) != 1 || c.Talents[0] != 202751 {
		t.Errorf("talents = %v", c.Talents)
	}
}

// TestNilRegistryFallsBackToGUIDs pins the contract that Options.Registry
// may be nil (Task 9's startFight sets it after New, not before): names
// fall back to the raw GUID and pet ownership cannot be resolved, but
// nothing panics.
func TestNilRegistryFallsBackToGUIDs(t *testing.T) {
	o := DefaultOptions()
	// o.Registry is left nil on purpose.
	a := New(o)
	a.Start(at(0))
	events := []event.Event{
		dmg(1, mage, boss, 116, "Frostbolt", 1000, -1),
		dmg(2, pet, boss, 0, "", 200, -1),
	}
	for _, e := range events {
		a.Add(e)
	}
	s := a.Snapshot(fight.Fight{Index: 1, Start: at(0), End: at(2), Players: []string{mage}}, "test")
	m, ok := actorByGUID(s.DamageDone, mage)
	if !ok {
		t.Fatal("no mage row")
	}
	if m.Name != mage {
		t.Errorf("name = %q, want the raw GUID %q with no registry", m.Name, mage)
	}
	// With no registry, owner() cannot resolve the pet to its owner, so the
	// pet's damage lands on its own GUID rather than being credited to the
	// hunter.
	p, ok := actorByGUID(s.DamageDone, pet)
	if !ok {
		t.Fatal("with no registry the pet's damage must land on the pet's own GUID")
	}
	if p.Name != pet {
		t.Errorf("pet name = %q, want the raw GUID", p.Name)
	}
	if len(s.Roster) != 1 || s.Roster[0].Name != mage {
		t.Errorf("roster = %+v, want the mage's row named by its GUID", s.Roster)
	}
}

// TestSnapshotCopiesFightLevelFieldsRatingNeeds covers the additive fields
// the rating engine (logs/engine/rating) needs from a fight-level source it
// otherwise has no access to, since rating.Score's signature takes only a
// summary.Summary, never a fight.Fight (docs/superpowers/specs/2026-09-21-
// performance-rating-design.md §1.2's bracket key, §2's wipe rule).
func TestSnapshotCopiesFightLevelFieldsRatingNeeds(t *testing.T) {
	_, f, s := build(t)
	if s.EncounterID != f.EncounterID {
		t.Errorf("EncounterID = %d, want %d", s.EncounterID, f.EncounterID)
	}
	if s.Difficulty != f.Difficulty {
		t.Errorf("Difficulty = %d, want %d", s.Difficulty, f.Difficulty)
	}
	if s.Kill != f.Kill {
		t.Errorf("Kill = %v, want %v", s.Kill, f.Kill)
	}
}

func TestSnapshotIsDeterministic(t *testing.T) {
	first, _, _ := build(t)
	_, f, _ := build(t)
	a, b := first.Snapshot(f, "test"), first.Snapshot(f, "test")
	ja, err := json.Marshal(a)
	if err != nil {
		t.Fatal(err)
	}
	jb, err := json.Marshal(b)
	if err != nil {
		t.Fatal(err)
	}
	if string(ja) != string(jb) {
		t.Fatal("two snapshots of the same accumulator differ")
	}
}

func TestRecomputingFromTheEventsMatchesTheStreamedSummary(t *testing.T) {
	// The property the spec asks for: rebuilding a fresh Accumulator from
	// the same script of events, 20 times over, reproduces the exact same
	// summary bytes every time as the one built once in build(t). This is
	// deliberately the same event order each trial: order is semantically
	// load-bearing for the per-second series, cast start/success pairing,
	// and the death windows, so a shuffled run would not be a stronger
	// version of this property, only a different and failing one.
	streamed, f, want := build(t)
	_ = streamed

	for trial := range 20 {
		o, reg := opts(t)
		a := New(o)
		a.Start(at(0))
		// Registry order does not affect the summary, so observe first.
		evs := fixtureEvents()
		for _, e := range evs {
			reg.Observe(e)
		}
		for _, e := range evs {
			a.Add(e)
		}
		got := a.Snapshot(f, "test")
		jw, err := json.Marshal(want)
		if err != nil {
			t.Fatal(err)
		}
		jg, err := json.Marshal(got)
		if err != nil {
			t.Fatal(err)
		}
		if string(jw) != string(jg) {
			t.Fatalf("trial %d: recomputed summary differs from the streamed one", trial)
		}
	}
}

// TestSnapshotDoesNotAliasLiveAccumulatorState covers the live-tail use
// Snapshot's doc comment advertises: a snapshot already handed to a caller
// must not change when later events land in the accumulator.
func TestSnapshotDoesNotAliasLiveAccumulatorState(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	f := fight.Fight{Index: 1, Kind: fight.Encounter, Start: at(0), End: at(30),
		Players: []string{tank, healer, mage}}
	for _, e := range fixtureEvents() {
		reg.Observe(e)
		a.Add(e)
	}

	early := a.Snapshot(f, "test")
	before := jsonOf(t, early)

	// Everything the accumulator mutates in place: a per-second bucket an
	// earlier event already wrote, a miss type, a cast failure reason, a
	// cast sequence, and a resource series bucket.
	later := []event.Event{
		dmg(1, mage, boss, 116, "Frostbolt", 9999, -1),
		{Time: at(21), Kind: event.Missed, Name: "SWING_MISSED",
			Source: event.Unit{GUID: boss, Flags: 0xa48}, Dest: event.Unit{GUID: tank, Flags: 0x512},
			MissType: "DODGE"},
		{Time: at(22), Kind: event.CastFailed, Name: "SPELL_CAST_FAILED",
			Source: event.Unit{GUID: mage, Flags: 0x512}, Spell: event.Spell{ID: 116, Name: "Frostbolt"},
			FailedType: "Out of range"},
		{Time: at(23), Kind: event.CastSuccess, Name: "SPELL_CAST_SUCCESS",
			Source: event.Unit{GUID: mage, Flags: 0x512}, Spell: event.Spell{ID: 116, Name: "Frostbolt"}},
		{Time: at(19), Kind: event.Energize, Name: "SPELL_ENERGIZE",
			Source: event.Unit{GUID: mage, Flags: 0x512}, Dest: event.Unit{GUID: mage, Flags: 0x512},
			Spell:     event.Spell{ID: 34428, Name: "Victory Rush"},
			Amount:    event.OptInt{V: 50, OK: true},
			PowerType: event.OptInt{V: 0, OK: true}, MaxPower: event.OptInt{V: 1000, OK: true},
			Adv: event.Advanced{OK: true, InfoGUID: mage, PowerType: 0, CurrentPower: 100, MaxPower: 1000}},
	}
	for _, e := range later {
		reg.Observe(e)
		a.Add(e)
	}

	if after := jsonOf(t, early); after != before {
		t.Fatalf("the snapshot changed after later events landed:\nbefore %s\nafter  %s", before, after)
	}

	// And the new snapshot really does see the new events, so the test is
	// not passing because nothing was folded in.
	late := a.Snapshot(f, "test")
	if jsonOf(t, late) == before {
		t.Fatal("the later events changed nothing at all; the test proves nothing")
	}
}

// TestSnapshotIsSafeToSerialiseWhileTheParseContinues is the race-detector
// half of the same guarantee: the companion renders a snapshot off the
// parse goroutine every few seconds.
func TestSnapshotIsSafeToSerialiseWhileTheParseContinues(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	f := fight.Fight{Index: 1, Kind: fight.Encounter, Start: at(0), End: at(30),
		Players: []string{tank, healer, mage}}
	for _, e := range fixtureEvents() {
		reg.Observe(e)
		a.Add(e)
	}
	snap := a.Snapshot(f, "test")

	done := make(chan string, 1)
	go func() { done <- jsonOf(t, snap) }()
	for i := 0; i < 200; i++ {
		a.Add(dmg(float64(i%25), mage, boss, 116, "Frostbolt", int64(i), -1))
	}
	<-done
}

// TestAnEnergizeWithNoDestinationOpensNoResourceRow covers the guard that
// used to test Source while keying on Dest.
func TestAnEnergizeWithNoDestinationOpensNoResourceRow(t *testing.T) {
	o, _ := opts(t)
	a := New(o)
	a.Start(at(0))
	for _, dest := range []string{"", units.NoGUID} {
		a.Add(event.Event{
			Time: at(1), Kind: event.Energize, Name: "SPELL_ENERGIZE",
			Source:    event.Unit{GUID: mage, Flags: 0x512},
			Dest:      event.Unit{GUID: dest},
			Amount:    event.OptInt{V: 50, OK: true},
			PowerType: event.OptInt{V: 0, OK: true},
		})
	}
	rows := a.Snapshot(fight.Fight{Index: 1, Start: at(0), End: at(2)}, "test").Resources
	for _, r := range rows {
		if r.GUID == "" || r.GUID == units.NoGUID {
			t.Errorf("a resource row was opened for GUID %q", r.GUID)
		}
	}
	if len(rows) != 0 {
		t.Errorf("got %d resource rows, want none", len(rows))
	}
}

// TestActivityPctIsClampedAtOneHundred covers a fight shorter than the
// activity gap: markActive credits a full ActiveGap for an actor's first
// action, so the ratio can exceed one and the table would show a
// percentage the engine invented.
func TestActivityPctIsClampedAtOneHundred(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	e := dmg(0.2, mage, boss, 116, "Frostbolt", 100, -1)
	reg.Observe(e)
	a.Add(e)
	f := fight.Fight{Index: 1, Kind: fight.Encounter, Start: at(0), End: at(0.2),
		Players: []string{mage}}
	s := a.Snapshot(f, "test")
	if len(s.Roster) != 1 {
		t.Fatalf("roster = %+v", s.Roster)
	}
	row := s.Roster[0]
	if row.ActivityPct > 100 {
		t.Errorf("activity = %v%%, want it clamped at 100", row.ActivityPct)
	}
	if row.ActivityPct != 100 {
		t.Errorf("activity = %v%%, want 100 for an actor active for the whole fight", row.ActivityPct)
	}
	// The underlying accounting is untouched: it is what the ranking
	// metric divides by, so clamping it would change a ranked number.
	if row.ActiveMS != o.ActiveGap.Milliseconds() {
		t.Errorf("active_ms = %d, want the full gap %d", row.ActiveMS, o.ActiveGap.Milliseconds())
	}
}

// A melee swing is logged twice: SWING_DAMAGE with what was thrown and
// SWING_DAMAGE_LANDED with what the target took. A swing a shield ate in full is
// 11,097 on the first line and 0 absorbed 11,097 on the second, and the tables and
// the death recap count what landed. A swing with no landed line counts as thrown.
func TestASwingCountsAsItLanded(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	landed := func(sec float64, amount, absorbed int64) event.Event {
		e := dmg(sec, boss, tank, 0, "", amount, -1)
		e.Kind, e.Name = event.DamageLanded, "SWING_DAMAGE_LANDED"
		e.Absorbed = event.OptInt{V: absorbed, OK: true}
		return e
	}
	events := []event.Event{
		dmg(1, boss, tank, 0, "", 11097, 1546),
		landed(1.012, 0, 11097),
		dmg(3, boss, tank, 0, "", 4000, 0),
		landed(3.010, 3000, 1000),
		dmg(5, boss, tank, 0, "", 2500, 0), // no landed line: counts as thrown
		// Landed for nothing with no absorb on the line: the client that writes the
		// absorb on its own SPELL_ABSORBED line. What was thrown is what was soaked.
		dmg(6, boss, tank, 0, "", 6263, 4411),
		landed(6.002, 0, 0),
	}
	for _, e := range events {
		reg.Observe(e)
		a.Add(e)
	}
	s := a.Snapshot(fight.Fight{Index: 1, Kind: fight.Encounter, Start: at(0), End: at(8), Players: []string{tank}}, "test")
	taken, ok := actorByGUID(s.DamageTaken, tank)
	if !ok {
		t.Fatal("no damage taken row for the tank")
	}
	// 0 + 3,000 + 2,500 + 0 landed; 11,097 + 1,000 + 6,263 absorbed, on the melee row.
	if taken.Effective != 5500 {
		t.Fatalf("taken effective = %d, want 5500", taken.Effective)
	}
	melee := taken.Abilities[0]
	if melee.Hits != 4 || melee.Max != 3000 || melee.Absorbed != 18360 {
		t.Fatalf("melee = %+v, want 4 hits, a largest of 3000 and 18360 absorbed", melee)
	}
}

// The landed line of a swing a shield ate in full carries the target at full health,
// whatever they were on; the recap keeps that hit's health blank rather than 100%.
func TestAFullyAbsorbedSwingLeavesNoHealthReading(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	landed := func(sec float64, amount, absorbed int64, hp int64) event.Event {
		e := dmg(sec, boss, tank, 0, "", amount, -1)
		e.Kind, e.Name = event.DamageLanded, "SWING_DAMAGE_LANDED"
		e.Absorbed = event.OptInt{V: absorbed, OK: true}
		e.Adv = event.Advanced{OK: true, InfoGUID: tank, CurrentHP: hp, MaxHP: 30000}
		return e
	}
	events := []event.Event{
		dmg(1, boss, tank, 0, "", 5000, 0),
		landed(1.01, 5000, 0, 20000),
		dmg(2, boss, tank, 0, "", 11097, 1546),
		landed(2.01, 0, 11097, 30000),
		dmg(3, boss, tank, 0, "", 40000, 20000),
	}
	events = append(events, event.Event{Time: at(3.5), Kind: event.Death, Name: "UNIT_DIED", Dest: event.Unit{GUID: tank, Flags: 0x512}})
	for _, e := range events {
		reg.Observe(e)
		a.Add(e)
	}
	s := a.Snapshot(fight.Fight{Index: 1, Kind: fight.Encounter, Start: at(0), End: at(5), Players: []string{tank}}, "test")
	if len(s.Deaths) != 1 {
		t.Fatalf("deaths = %d, want 1", len(s.Deaths))
	}
	var soaked, landedHit *DamageRef
	for i := range s.Deaths[0].Last {
		ref := &s.Deaths[0].Last[i]
		switch ref.Amount {
		case 0:
			soaked = ref
		case 5000:
			landedHit = ref
		}
	}
	if landedHit == nil || landedHit.HPAfter != 20000 {
		t.Fatalf("landed hit = %+v, want health 20000 read off its landed line", landedHit)
	}
	if soaked == nil || soaked.Absorbed != 11097 || soaked.HPAfter != 0 || soaked.MaxHP != 0 {
		t.Fatalf("soaked swing = %+v, want 11097 absorbed and no health reading", soaked)
	}
}

// A hit a shield ate in full arrives as a miss of type ABSORB carrying the amount on
// one client, and as a damage line landing for 0 on another; both count as absorbed.
func TestAnAbsorbMissCountsItsAmountAsAbsorbed(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	miss := event.Event{
		Time: at(2), Kind: event.Missed, Name: "SWING_MISSED",
		Source: event.Unit{GUID: boss, Flags: 0xa48}, Dest: event.Unit{GUID: tank, Flags: 0x512},
		MissType: "ABSORB", Amount: event.OptInt{V: 4200, OK: true},
	}
	for _, e := range []event.Event{dmg(1, boss, tank, 0, "", 3000, 0), miss} {
		reg.Observe(e)
		a.Add(e)
	}
	s := a.Snapshot(fight.Fight{Index: 1, Kind: fight.Encounter, Start: at(0), End: at(5), Players: []string{tank}}, "test")
	taken, _ := actorByGUID(s.DamageTaken, tank)
	melee := taken.Abilities[0]
	if melee.Absorbed != 4200 || melee.Misses["ABSORB"] != 1 || melee.Hits != 1 {
		t.Fatalf("melee taken = %+v, want 4200 absorbed, one absorb miss, one hit", melee)
	}
	done, _ := actorByGUID(s.DamageDone, boss)
	if done.Abilities[0].Absorbed != 4200 {
		t.Fatalf("melee done = %+v, want 4200 absorbed", done.Abilities[0])
	}
}

// A hit a shield ate in full, logged as an ABSORB miss, sits on the death recap as a
// hit that landed for nothing with what was absorbed, like a swing landing for 0.
func TestADeathRecapListsAbsorbMisses(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	miss := event.Event{
		Time: at(2), Kind: event.Missed, Name: "SWING_MISSED",
		Source: event.Unit{GUID: boss, Flags: 0xa48}, Dest: event.Unit{GUID: tank, Flags: 0x512},
		MissType: "ABSORB", Amount: event.OptInt{V: 3922, OK: true},
	}
	events := []event.Event{
		dmg(1, boss, tank, 0, "", 3000, 0),
		miss,
		dmg(3, boss, tank, 0, "", 40000, 20000),
		{Time: at(3.5), Kind: event.Death, Name: "UNIT_DIED", Dest: event.Unit{GUID: tank, Flags: 0x512}},
	}
	for _, e := range events {
		reg.Observe(e)
		a.Add(e)
	}
	s := a.Snapshot(fight.Fight{Index: 1, Kind: fight.Encounter, Start: at(0), End: at(5), Players: []string{tank}}, "test")
	if len(s.Deaths) != 1 {
		t.Fatalf("deaths = %d, want 1", len(s.Deaths))
	}
	var soaked *DamageRef
	for i := range s.Deaths[0].Last {
		if s.Deaths[0].Last[i].Absorbed == 3922 {
			soaked = &s.Deaths[0].Last[i]
		}
	}
	if soaked == nil || soaked.Amount != 0 || soaked.AtMS != 2000 {
		t.Fatalf("recap = %+v, want the absorbed miss as a 0 hit with 3922 absorbed at 2000ms", s.Deaths[0].Last)
	}
}

// A statue's casts and a hunter's pet's casts belong on their owner's page: the damage
// tables already fold them there, and a Casts tab that does not is the one place a pet's
// work disappears when a reader picks the player who owns it.
func TestCastRowsNameTheCastersOwner(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	events := []event.Event{
		{Time: at(0), Kind: event.Summon, Name: "SPELL_SUMMON",
			Source: event.Unit{GUID: hunter, Name: "Thalgrit-Nightslayer", Flags: 0x512},
			Dest:   event.Unit{GUID: pet, Name: "Ashfang", Flags: 0x1114}},
		cast(1, hunter, boss, 34026, "Kill Command"),
		cast(2, pet, boss, 17253, "Bite"),
	}
	for _, e := range events {
		reg.Observe(e)
		a.Add(e)
	}
	s := a.Snapshot(fight.Fight{Index: 1, Kind: fight.Encounter, Start: at(0), End: at(3),
		Players: []string{hunter}}, "test")

	row := func(guid string, spellID int64) CastRow {
		t.Helper()
		for _, r := range s.Casts {
			if r.GUID == guid && r.SpellID == spellID {
				return r
			}
		}
		t.Fatalf("no cast row for %s / %d in %+v", guid, spellID, s.Casts)
		return CastRow{}
	}
	if got := row(pet, 17253).OwnerGUID; got != hunter {
		t.Errorf("the pet's row owner = %q, want the hunter %q", got, hunter)
	}
	if got := row(hunter, 34026).OwnerGUID; got != hunter {
		t.Errorf("the hunter's own row owner = %q, want their own guid %q", got, hunter)
	}
	// The pet keeps its own row and its own name: "via Ashfang" is the web's job, and it
	// needs the two apart.
	if got := row(pet, 17253).Name; got != "Ashfang" {
		t.Errorf("the pet's row name = %q, want Ashfang", got)
	}
}

// A guardian can cast before the log has said whose it is. The shaman's Greater Fire
// Elemental starts its first Fire Blast on the tick it is summoned, and the summon line
// flags it a neutral NPC, which is not ownable; the guardian flag and the advanced
// block's owner GUID only arrive with the cast itself. Reading the owner when the row is
// opened left the elemental owning itself, and its rows then belonged to no player's
// scope and to no source of their own, so they vanished from the Casts tab entirely.
func TestCastRowsOwnAGuardianTheSummonCouldNotClaim(t *testing.T) {
	const elemental = "Creature-0-2085-2284-7855-95061-00006E99B6"
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	start := event.Event{Time: at(0.1), Kind: event.CastStart, Name: "SPELL_CAST_START",
		Source: event.Unit{GUID: elemental, Name: "Greater Fire Elemental", Flags: 0x2112},
		Spell:  event.Spell{ID: 57984, Name: "Fire Blast"}}
	success := cast(0.3, elemental, boss, 57984, "Fire Blast")
	success.Source.Flags = 0x2112
	success.Adv = event.Advanced{OK: true, InfoGUID: elemental, OwnerGUID: mage,
		CurrentHP: 100, MaxHP: 100}
	events := []event.Event{
		{Time: at(0), Kind: event.Summon, Name: "SPELL_SUMMON",
			Source: event.Unit{GUID: mage, Name: "Morrowlyn-Nightslayer", Flags: 0x512},
			// 0xa28 is what the client writes on the summon line: a neutral NPC, which
			// is not on the summoner's side and so cannot be claimed by it yet.
			Dest: event.Unit{GUID: elemental, Name: "Greater Fire Elemental", Flags: 0xa28}},
		start,
		success,
	}
	for _, e := range events {
		reg.Observe(e)
		a.Add(e)
	}
	s := a.Snapshot(fight.Fight{Index: 1, Kind: fight.Encounter, Start: at(0), End: at(3),
		Players: []string{mage}}, "test")
	if len(s.Casts) != 1 {
		t.Fatalf("casts = %+v, want one row", s.Casts)
	}
	if got := s.Casts[0].OwnerGUID; got != mage {
		t.Errorf("the guardian's row owner = %q, want the shaman %q", got, mage)
	}
	if got := s.Casts[0].Name; got != "Greater Fire Elemental" {
		t.Errorf("the guardian's row name = %q, want its own", got)
	}
}

// A pet resummoned mid-fight is a new GUID every time, so one statue channelling one
// spell read as three rows of 15, 2 and 2 under its owner, scattered by a table that
// sorts on the count. One owner, one pet name, one spell: one row.
func TestCastRowsFoldARepeatedPetIntoOneRow(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	var events []event.Event
	// Three statues, summoned in turn, casting 3, 2 and 1 times.
	for i, casts := range []int{3, 2, 1} {
		guid := fmt.Sprintf("Creature-0-2085-2284-7855-60849-00006E99A%d", i)
		events = append(events, event.Event{Time: at(float64(i * 10)), Kind: event.Summon,
			Name:   "SPELL_SUMMON",
			Source: event.Unit{GUID: healer, Name: "Sunwick-Nightslayer", Flags: 0x512},
			Dest:   event.Unit{GUID: guid, Name: "Jade Serpent Statue", Flags: 0x2112}})
		for n := range casts {
			events = append(events, cast(float64(i*10+n+1), guid, tank, 198533, "Soothing Mist"))
		}
	}
	for _, e := range events {
		reg.Observe(e)
		a.Add(e)
	}
	s := a.Snapshot(fight.Fight{Index: 1, Kind: fight.Encounter, Start: at(0), End: at(40),
		Players: []string{healer, tank}}, "test")
	var rows []CastRow
	for _, r := range s.Casts {
		if r.Name == "Jade Serpent Statue" {
			rows = append(rows, r)
		}
	}
	if len(rows) != 1 {
		t.Fatalf("statue rows = %+v, want one", rows)
	}
	if rows[0].Succeeded != 6 {
		t.Errorf("succeeded = %d, want 3+2+1", rows[0].Succeeded)
	}
	if rows[0].OwnerGUID != healer {
		t.Errorf("owner = %q, want the healer %q", rows[0].OwnerGUID, healer)
	}
	want := []int64{1000, 2000, 3000, 11000, 12000, 21000}
	if !slices.Equal(rows[0].Sequence, want) {
		t.Errorf("sequence = %v, want the six casts in order %v", rows[0].Sequence, want)
	}
}

// Report 26g4xo3x4nll fight 24: a shaman's recap ran from 1:07 to his death at 4:37, ten
// Hurricane ticks over three and a half minutes and forty "+0" heals on him at full health.
// The recap keeps the last twenty seconds and the heals that did something; a death with no
// hit in the window still keeps the last hit, which is the killing blow.
func TestADeathRecapKeepsTheLastTwentySecondsAndHealsThatLanded(t *testing.T) {
	o, reg := opts(t)
	a := New(o)
	a.Start(at(0))
	events := []event.Event{
		dmg(10, boss, tank, 1, "Hurricane", 500, 0),
		heal(11, healer, tank, 2, "Rejuvenation", 300, 300),
		dmg(90, boss, tank, 1, "Hurricane", 500, 0),
		heal(91, healer, tank, 2, "Rejuvenation", 300, 300),
		heal(92, healer, tank, 2, "Rejuvenation", 300, 100),
		dmg(100, boss, tank, 1, "Hurricane", 900, 400),
		{Time: at(100.1), Kind: event.Death, Name: "UNIT_DIED", Dest: event.Unit{GUID: tank, Flags: 0x512}},
		dmg(130, boss, healer, 1, "Hurricane", 900, 400),
		{Time: at(160), Kind: event.Death, Name: "UNIT_DIED", Dest: event.Unit{GUID: healer, Flags: 0x512}},
	}
	for _, e := range events {
		reg.Observe(e)
		a.Add(e)
	}
	s := a.Snapshot(fight.Fight{Index: 1, Kind: fight.Encounter, Start: at(0), End: at(170), Players: []string{tank, healer}}, "test")
	if len(s.Deaths) != 2 {
		t.Fatalf("deaths = %d, want 2", len(s.Deaths))
	}
	tankDeath, healerDeath := s.Deaths[0], s.Deaths[1]
	if len(tankDeath.Last) != 2 || tankDeath.Last[0].AtMS != 90000 {
		t.Errorf("tank recap hits = %+v, want the two hits from 90s", tankDeath.Last)
	}
	if len(tankDeath.Heals) != 1 || tankDeath.Heals[0].AtMS != 92000 {
		t.Errorf("tank recap heals = %+v, want only the heal that landed at 92s", tankDeath.Heals)
	}
	if len(healerDeath.Last) != 1 || healerDeath.KillingBlow == nil || healerDeath.KillingBlow.AtMS != 130000 {
		t.Errorf("healer recap = %+v / %+v, want the 130s hit kept as the killing blow", healerDeath.Last, healerDeath.KillingBlow)
	}
}
