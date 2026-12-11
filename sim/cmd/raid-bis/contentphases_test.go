package main

import (
	"encoding/json"
	"io"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// launchDay is a clock inside the launch phase, before raids-1 starts.
var launchDay = time.Date(2026, 11, 5, 0, 0, 0, 0, time.UTC)

// raidNight is a clock after raids-1 starts.
var raidNight = time.Date(2026, 12, 10, 0, 0, 0, 0, time.UTC)

// testPhases is a phases.json with the three boundaries the gate needs.
const testPhases = `[
	{"name": "pre-beta", "start": "0001-01-01T00:00:00Z"},
	{"name": "launch", "start": "2026-11-04T23:00:00Z"},
	{"name": "raids-1", "start": "2026-12-09T00:00:00Z"}
]`

func testGates(t *testing.T, gates string) contentGates {
	t.Helper()
	g, err := parseContentGates([]byte(`{"sources": [], "notes": "n", "gates": `+gates+`}`), []byte(testPhases), launchDay)
	if err != nil {
		t.Fatalf("parseContentGates: %v", err)
	}
	return g
}

func gatedIndex(t *testing.T, lootJSON, gates string) (lootIndex, []string) {
	t.Helper()
	dir := t.TempDir()
	if err := writeFile(t, filepath.Join(dir, "loot.json"), lootJSON); err != nil {
		t.Fatal(err)
	}
	idx, _, err := loadLootIndex(dir, nil)
	if err != nil {
		t.Fatalf("loadLootIndex: %v", err)
	}
	return testGates(t, gates).apply(idx)
}

func opensOf(t *testing.T, idx lootIndex, item int) []string {
	t.Helper()
	var out []string
	for _, s := range idx[item] {
		out = append(out, s.Opens)
	}
	return out
}

func TestTheCuratedContentPhasesLoad(t *testing.T) {
	g, err := loadContentGates(publishedRepoRoot, launchDay)
	if err != nil {
		t.Fatalf("loadContentGates: %v", err)
	}
	// The hand lists data.go used to carry now live in the curated file.
	for _, q := range []int{8756, 8789, 8790} {
		if _, ok := g.quests[q]; !ok {
			t.Errorf("quest %d (an AQ War Effort reward) is not gated", q)
		}
	}
	for _, f := range []int{609, 910, 270} {
		if _, ok := g.factions[f]; !ok {
			t.Errorf("faction %d is not gated", f)
		}
	}
	for _, name := range []string{"Lord Kazzak", "Azuregos", "Emeriss", "Lethon", "Taerar", "Ysondre"} {
		if ref, ok := g.npcNames[name]; !ok || ref.opens != "raids-1" {
			t.Errorf("world boss %s = %+v, want gated to raids-1", name, ref)
		}
	}
	if ref := g.npcs[15192]; ref.opens != "later" {
		t.Errorf("Anachronos (npc 15192) = %+v, want gated later", ref)
	}
}

// Owner ruling, round 9 (2026-11-02): battlegrounds and PvP ranks are
// live at launch and Darkspear Islands is a launch battleground, so the
// battleground reputation, quartermaster and Creeg Bothunk sources are open.
func TestTheBattlegroundGatesOpenAtLaunch(t *testing.T) {
	g, err := loadContentGates(publishedRepoRoot, launchDay)
	if err != nil {
		t.Fatalf("loadContentGates: %v", err)
	}
	for _, key := range []string{"battleground-reputation", "darkspear-islands"} {
		if closed, known := g.gateClosed[key]; !known || closed {
			t.Errorf("gate %s: known %v, closed %v; want open at launch", key, known, closed)
		}
	}
	loot := `{"sources": [
		{"id": "vendor:263570", "kind": "vendor", "name": "Creeg Bothunk", "npc_id": 263570, "items": [272060]},
		{"id": "rep:warsong-outriders:honored", "kind": "rep", "name": "Warsong Outriders", "faction_id": 889, "standing": "honored", "items": [19109]}
	], "quests": {}}`
	dir := t.TempDir()
	if err := writeFile(t, filepath.Join(dir, "loot.json"), loot); err != nil {
		t.Fatal(err)
	}
	idx, _, err := loadLootIndex(dir, nil)
	if err != nil {
		t.Fatalf("loadLootIndex: %v", err)
	}
	idx, _ = g.apply(idx)
	for _, item := range []int{272060, 19109} {
		if got := opensOf(t, idx, item); len(got) != 1 || got[0] != "" {
			t.Errorf("item %d opens %v, want open at launch", item, got)
		}
	}
}

// Round 9: the client's reputation sources (items lane F3) reach The
// Watchers and Powderfuse. Powderfuse opens with the Riverglades at launch;
// The Watchers stays gated: round 10 (owner ruling 3) found it tied to the
// Barrow Deeps, a raid that opens after launch, and no launch way to earn it.
func TestTheForeverZoneReputationsFollowTheLaunchEvidence(t *testing.T) {
	g, err := loadContentGates(publishedRepoRoot, launchDay)
	if err != nil {
		t.Fatalf("loadContentGates: %v", err)
	}
	if ref, ok := g.factions[2819]; !ok || ref.opens != "later" {
		t.Errorf("The Watchers (2819) = %+v, want gated later", ref)
	}
	if closed, known := g.gateClosed["powderfuse"]; !known || closed {
		t.Errorf("powderfuse gate: known %v, closed %v; want open at launch", known, closed)
	}
}

// Pix Xizzix sells for Tarnished Undermine Reals, the dungeon currency Blizzard
// brought back for Forever, so her stock opens with the dungeons. The other four
// Undermine traders' currency is still unknown, so they stay gated.
func TestPixXizzixOpensWithTheRealsAndTheOtherTradersStayGated(t *testing.T) {
	g, err := loadContentGates(publishedRepoRoot, launchDay)
	if err != nil {
		t.Fatalf("loadContentGates: %v", err)
	}
	if closed, known := g.gateClosed["undermine-reals"]; !known || closed {
		t.Errorf("undermine-reals gate: known %v, closed %v; want open at launch", known, closed)
	}
	if ref, gated := g.npcs[227853]; gated {
		t.Errorf("Pix Xizzix (227853) = %+v, want no gate", ref)
	}
	for _, trader := range []int{265574, 265575, 265576, 265577} {
		if ref, gated := g.npcs[trader]; !gated || ref.opens != opensLater {
			t.Errorf("trader %d = %+v (gated %v), want gated later", trader, ref, gated)
		}
	}
}

func TestParseContentGatesFailsFast(t *testing.T) {
	cases := map[string]string{
		"unknown phase":  `[{"key": "a", "phase": "phase-9", "npcs": [{"id": 1, "name": "x"}]}]`,
		"unknown field":  `[{"key": "a", "phase": "later", "npc": [1]}]`,
		"no id":          `[{"key": "a", "phase": "later"}]`,
		"duplicate npc":  `[{"key": "a", "phase": "later", "npcs": [{"id": 1, "name": "x"}]}, {"key": "b", "phase": "later", "npcs": [{"id": 1, "name": "x"}]}]`,
		"bad standing":   `[{"key": "a", "phase": "later", "factions": [{"id": 1, "name": "x", "from_standing": "best"}]}]`,
		"duplicate gate": `[{"key": "a", "phase": "later", "kinds": ["pvp"]}, {"key": "a", "phase": "later", "kinds": ["rep"]}]`,
	}
	for name, gates := range cases {
		if _, err := parseContentGates([]byte(`{"sources": [], "notes": "n", "gates": `+gates+`}`), []byte(testPhases), launchDay); err == nil {
			t.Errorf("%s: parseContentGates succeeded, want an error", name)
		}
	}
}

func TestContentGatesCloseEveryKeyType(t *testing.T) {
	loot := `{
		"sources": [
			{"id": "vendor:15192", "kind": "vendor", "name": "Anachronos", "npc_id": 15192, "items": [1]},
			{"id": "world:prince-skaldrenox", "kind": "world", "name": "Prince Skaldrenox", "items": [2]},
			{"id": "world:aged-kodo", "kind": "world", "name": "Aged Kodo", "items": [3]},
			{"id": "dungeon:stratholme", "kind": "dungeon", "name": "Stratholme", "zone_id": 2017, "bosses": [
				{"name": "Balzaphon", "npc_id": 14684, "items": [4]},
				{"name": "Baron Rivendare", "npc_id": 10440, "items": [5]}
			]},
			{"id": "dungeon:dire-maul", "kind": "dungeon", "name": "Dire Maul", "zone_id": 2557, "bosses": [{"name": "Immol'thar", "npc_id": 11496, "items": [6]}]},
			{"id": "pvp:rank-12:horde", "kind": "pvp", "name": "Rank 12", "rank": 12, "faction": "horde", "items": [7]},
			{"id": "rep:silverwing-sentinels:exalted", "kind": "rep", "name": "Silverwing Sentinels", "faction_id": 890, "standing": "exalted", "items": [8]},
			{"id": "rep:timbermaw-hold:honored", "kind": "rep", "name": "Timbermaw Hold", "faction_id": 576, "standing": "honored", "items": [9]},
			{"id": "crafted:leatherworking", "kind": "crafted", "name": "Leatherworking", "items": [10, 11]}
		],
		"quests": {
			"12": [{"quest_id": 9222, "name": "Epic Armaments of Battle - Friend of the Dawn", "faction": "both"}],
			"13": [{"quest_id": 8104, "name": "The Jewel of Kajaro", "faction": "both", "required_rep_faction": 270, "required_rep_standing": "revered"}],
			"14": [{"quest_id": 100, "name": "An Ordinary Quest", "faction": "both"}]
		}
	}`
	gates := `[
		{"key": "npc", "phase": "later", "npcs": [
			{"id": 15192, "name": "Anachronos"}, {"id": 15203, "name": "Prince Skaldrenox"}, {"id": 14684, "name": "Balzaphon"}
		]},
		{"key": "zone", "phase": "later", "zones": [{"id": 2557, "name": "Dire Maul"}]},
		{"key": "honor", "phase": "later", "kinds": ["pvp"]},
		{"key": "rep", "phase": "later", "factions": [{"id": 890, "name": "Silverwing Sentinels"}, {"id": 270, "name": "Zandalar Tribe"}]},
		{"key": "quest", "phase": "later", "quests": [{"id": 9222, "name": "Epic Armaments"}]},
		{"key": "item", "phase": "later", "items": [{"id": 10, "name": "Stormshroud Gloves"}]}
	]`
	idx, missing := gatedIndex(t, loot, gates)
	want := map[int]string{1: "later", 2: "later", 3: "", 4: "later", 5: "", 6: "later", 7: "later", 8: "later", 9: "", 10: "later", 11: "", 12: "later", 13: "later", 14: ""}
	for item, opens := range want {
		if got := opensOf(t, idx, item); len(got) != 1 || got[0] != opens {
			t.Errorf("item %d opens %v, want [%q]", item, got, opens)
		}
	}
	if len(missing) != 0 {
		t.Errorf("missing = %v, want none", missing)
	}
	if _, ok := sourceFor(4, 60, "alliance", "", idx); ok {
		t.Error("Balzaphon's drop is still obtainable at 60; it must not inherit Stratholme's open status")
	}
	if _, ok := sourceFor(5, 60, "alliance", "", idx); !ok {
		t.Error("Baron Rivendare's drop is gated; only the invasion boss should be")
	}
}

func TestContentGatesFromAStandingUp(t *testing.T) {
	loot := `{
		"sources": [
			{"id": "rep:x:friendly", "kind": "rep", "name": "X", "faction_id": 5, "standing": "friendly", "items": [1]},
			{"id": "rep:x:exalted", "kind": "rep", "name": "X", "faction_id": 5, "standing": "exalted", "items": [2]}
		],
		"quests": {}
	}`
	idx, _ := gatedIndex(t, loot, `[{"key": "x", "phase": "later", "factions": [{"id": 5, "name": "X", "from_standing": "revered"}]}]`)
	if got := opensOf(t, idx, 1); got[0] != "" {
		t.Errorf("friendly reward opens %v, want open", got)
	}
	if got := opensOf(t, idx, 2); got[0] != "later" {
		t.Errorf("exalted reward opens %v, want later", got)
	}
}

// One ungated way to an item is enough for the ranker, so a bare copy of
// a quest used to defeat the gate its twin carried (Treasure of the
// Timeless One, The Eye of Zuldazar).
func TestContentGatesCloseEveryCopyOfADuplicateQuest(t *testing.T) {
	loot := `{
		"sources": [],
		"quests": {
			"21520": [
				{"quest_id": 8745, "name": "Treasure of the Timeless One", "faction": "both"},
				{"quest_id": 8745, "name": "Treasure of the Timeless One", "faction": "both", "opens": "later", "required_rep_faction": 910}
			],
			"19593": [
				{"quest_id": 8051, "name": "The Eye of Zuldazar", "faction": "both"},
				{"quest_id": 8051, "name": "The Eye of Zuldazar", "faction": "both", "required_rep_faction": 270, "required_rep_standing": "revered"}
			]
		}
	}`
	idx, _ := gatedIndex(t, loot, `[{"key": "zg", "phase": "later", "factions": [{"id": 270, "name": "Zandalar Tribe"}]}]`)
	for _, item := range []int{21520, 19593} {
		if _, ok := sourceFor(item, 60, "alliance", "", idx); ok {
			t.Errorf("item %d is obtainable through a bare duplicate quest entry", item)
		}
	}
}

// Earthstrike: quest 8573 states no reputation, but the same item is a
// Cenarion Circle exalted reward.
func TestContentGatesCloseAQuestThroughItsItemsReputation(t *testing.T) {
	loot := `{
		"sources": [{"id": "rep:cenarion-circle:exalted", "kind": "rep", "name": "Cenarion Circle", "faction_id": 609, "standing": "exalted", "items": [21180]}],
		"quests": {"21180": [{"quest_id": 8573, "name": "Champion's Battlegear", "faction": "both"}]}
	}`
	idx, _ := gatedIndex(t, loot, `[{"key": "aq", "phase": "later", "factions": [{"id": 609, "name": "Cenarion Circle"}]}]`)
	if got := opensOf(t, idx, 21180); len(got) != 2 || got[0] != "later" || got[1] != "later" {
		t.Errorf("Earthstrike opens %v, want both ways gated later", got)
	}
}

func TestAContentGateDatedAtLaunchIsOpen(t *testing.T) {
	loot := `{"sources": [{"id": "vendor:15192", "kind": "vendor", "name": "Anachronos", "npc_id": 15192, "items": [1]}], "quests": {}}`
	idx, _ := gatedIndex(t, loot, `[{"key": "aq", "phase": "launch", "npcs": [{"id": 15192, "name": "Anachronos"}]}]`)
	if got := opensOf(t, idx, 1); got[0] != "" {
		t.Errorf("a gate dated at launch closed the vendor: %v", got)
	}
}

func TestAContentGateKeepsAStricterComputedOpens(t *testing.T) {
	loot := `{"sources": [{"id": "world:lord-kazzak", "kind": "world", "name": "Lord Kazzak", "items": [1], "opens": "later"}], "quests": {}}`
	idx, _ := gatedIndex(t, loot, `[{"key": "wb", "phase": "raids-1", "npcs": [{"id": 12397, "name": "Lord Kazzak"}]}]`)
	if got := opensOf(t, idx, 1); got[0] != "later" {
		t.Errorf("Lord Kazzak opens %v, want the stricter later kept", got)
	}
}

// Commit 3592e40a5 deleted the Anachronos gate when the vendor dropped
// out of one fetch, and it came back ungated. A missing id is now only
// reported; the gate stays and closes the source the night it returns.
func TestAContentGateWhoseSourceIsMissingIsKept(t *testing.T) {
	gates := `[{"key": "aq", "phase": "later", "npcs": [{"id": 15192, "name": "Anachronos"}]}]`
	_, missing := gatedIndex(t, `{"sources": [{"id": "world:aged-kodo", "kind": "world", "name": "Aged Kodo", "items": [3]}], "quests": {}}`, gates)
	if len(missing) != 1 || !strings.Contains(missing[0], "npc 15192 Anachronos") {
		t.Fatalf("missing = %v, want the Anachronos gate reported", missing)
	}
	idx, missing := gatedIndex(t, `{"sources": [{"id": "vendor:15192", "kind": "vendor", "name": "Anachronos", "npc_id": 15192, "items": [234032]}], "quests": {}}`, gates)
	if len(missing) != 0 {
		t.Errorf("missing = %v after the vendor returned, want none", missing)
	}
	if _, ok := sourceFor(234032, 60, "alliance", "", idx); ok {
		t.Error("the returned Anachronos vendor is ungated")
	}
}

// TestNoBannedItemIsObtainableAtLaunch is the launch guard on the
// ranker's own input: over the active build's committed loot.json with
// the curated gates applied, no item launch-banned.json bans while its
// gate is closed has a source a level-60 character of either faction can
// use. The ranker picks only from such sources, so no banned item can be
// a pick or alternative in any spec.
func TestNoBannedItemIsObtainableAtLaunch(t *testing.T) {
	idx := activeGatedLootIndex(t)
	restriction := activeItemFactionRestrictions(t)
	for id, gate := range bannedWhileClosed(t) {
		for _, faction := range []string{"alliance", "horde"} {
			// The item's own client restriction, as the ranker passes it:
			// a faction-restricted item reaches only that faction.
			if r := restriction[id]; r != "" && r != faction {
				continue
			}
			if s, ok := sourceFor(id, 60, faction, restriction[id], idx); ok {
				t.Errorf("item %d (gate %s) is obtainable at 60 for %s via %s %q", id, gate, faction, s.Kind, s.Label)
			}
		}
	}
}

// activeItemFactionRestrictions is items.json's faction_restriction per
// item id ("alliance"/"horde"), the same map main.go builds for the ranker.
func activeItemFactionRestrictions(t *testing.T) map[int]string {
	t.Helper()
	b, err := os.ReadFile(filepath.Join(activeBuildDir(t), "items.json"))
	if err != nil {
		t.Fatalf("reading items.json: %v", err)
	}
	var rows []flatItem
	if err := json.Unmarshal(b, &rows); err != nil {
		t.Fatalf("decoding items.json: %v", err)
	}
	out := map[int]string{}
	for _, r := range rows {
		if r.FactionRestriction != "" {
			out[r.ID] = factionOfRestriction(r.FactionRestriction)
		}
	}
	return out
}

func activeGatedLootIndex(t *testing.T) lootIndex {
	t.Helper()
	buildDir := activeBuildDir(t)
	idx, _, err := loadGatedLootIndex(publishedRepoRoot, buildDir, launchDay, nil, io.Discard)
	if err != nil {
		t.Fatalf("loadGatedLootIndex(%s): %v", buildDir, err)
	}
	return idx
}

// Kelm Hargunth sells one title-ranked item, and the pipeline's vendor
// backfill filed his whole stock under pvp:rank-12:horde - including
// Dryad's Wrist Bindings, which classic-db names with no honor rank. The
// ranker drops that pvp source, and the rank the vendor row inherited from
// it, so the item is gated by its reputation alone.
func TestAClassicItemWithNoHonorRankIsNoRankReward(t *testing.T) {
	dir := t.TempDir()
	loot := `{
		"sources": [
			{"id": "pvp:rank-12:horde", "kind": "pvp", "name": "Rank 12 (Horde)", "rank": 12, "faction": "horde", "title": "Legionnaire", "items": [19595, 16517]},
			{"id": "vendor:14754", "kind": "vendor", "name": "Kelm Hargunth", "npc_id": 14754, "faction": "horde", "items": [19595]}
		],
		"quests": {}
	}`
	extract := `{"items": [{"id": 19595, "required_honor_rank": 0}, {"id": 16517, "required_honor_rank": 12}]}`
	if err := writeFile(t, filepath.Join(dir, "loot.json"), loot); err != nil {
		t.Fatal(err)
	}
	if err := writeFile(t, filepath.Join(dir, classicItemTemplate), extract); err != nil {
		t.Fatal(err)
	}
	idx, _, err := loadGatedLootIndex(repoRootFixture, dir, launchDay, nil, io.Discard)
	if err != nil {
		t.Fatalf("loadGatedLootIndex: %v", err)
	}
	for _, s := range idx[19595] {
		if s.Kind == "pvp" || s.Rank != 0 {
			t.Errorf("Dryad's Wrist Bindings keeps a rank source: %+v", s)
		}
		if s.Kind == "vendor" && s.Label != "Kelm Hargunth" {
			t.Errorf("vendor label = %q, want the vendor's own name back", s.Label)
		}
	}
	if len(idx[16517]) != 1 || idx[16517][0].Kind != "pvp" {
		t.Errorf("a real rank-12 reward lost its pvp source: %+v", idx[16517])
	}
}

// A raid tier opens on its phases.json date: the source keeps its phase
// before then and loses it after, so the ranker can pick raid loot.
func TestARaidOpensOnItsPhaseDate(t *testing.T) {
	dir := t.TempDir()
	loot := `{
		"sources": [
			{"id": "raid:onyxias-lair", "kind": "raid", "name": "Onyxia's Lair", "opens": "raids-1", "bosses": [{"id": "raid:onyxias-lair:10184", "name": "Onyxia", "npc_id": 10184, "items": [17078]}]},
			{"id": "raid:molten-core", "kind": "raid", "name": "Molten Core", "opens": "later", "bosses": [{"id": "raid:molten-core:11502", "name": "Ragnaros", "npc_id": 11502, "items": [17104]}]}
		],
		"quests": {}
	}`
	if err := writeFile(t, filepath.Join(dir, "loot.json"), loot); err != nil {
		t.Fatal(err)
	}
	idx, _, err := loadLootIndex(dir, nil)
	if err != nil {
		t.Fatalf("loadLootIndex: %v", err)
	}
	for _, tc := range []struct {
		name     string
		now      time.Time
		ony, rag string
	}{
		{"launch day", launchDay, "raids-1", "later"},
		{"raid night", raidNight, "", "later"},
	} {
		g, err := parseContentGates([]byte(`{"sources": [], "notes": "n", "gates": []}`), []byte(testPhases), tc.now)
		if err != nil {
			t.Fatalf("parseContentGates: %v", err)
		}
		got, _ := g.apply(idx)
		if o := opensOf(t, got, 17078); len(o) != 1 || o[0] != tc.ony {
			t.Errorf("%s: Onyxia's loot opens = %v, want %q", tc.name, o, tc.ony)
		}
		if o := opensOf(t, got, 17104); len(o) != 1 || o[0] != tc.rag {
			t.Errorf("%s: Molten Core loot opens = %v, want %q", tc.name, o, tc.rag)
		}
	}
}

// A content gate on a phase that has started no longer closes anything.
func TestAGateOnAStartedPhaseIsOpen(t *testing.T) {
	gates := `[{"key": "wb", "phase": "raids-1", "npcs": [{"id": 12397, "name": "Lord Kazzak"}]}]`
	doc := []byte(`{"sources": [], "notes": "n", "gates": ` + gates + `}`)
	before, err := parseContentGates(doc, []byte(testPhases), launchDay)
	if err != nil {
		t.Fatalf("parseContentGates: %v", err)
	}
	after, err := parseContentGates(doc, []byte(testPhases), raidNight)
	if err != nil {
		t.Fatalf("parseContentGates: %v", err)
	}
	if !before.gateClosed["wb"] {
		t.Error("the raids-1 gate is open on launch day, want closed")
	}
	if after.gateClosed["wb"] {
		t.Error("the raids-1 gate is closed after raids-1 started, want open")
	}
}
