package addon

import (
	"context"
	"testing"
)

// The 1.60.1.71309 client answers GetRealmName() with "", so the addon saves its records with
// an empty ruleset. Before the fix such an export landed on the normal ruleset beside the
// player's real PvP character, and the PvP character kept a weeks-old export from another spec.
const (
	freshFury = "FS1:1.60.1.71309:warrior:windshaper-skyborne:30303213002/050530045122100231/0:|level=60|who=Go%20Hogs:"
	staleProt = "FS1:1.60.1.70790:warrior:windshaper-skyborne:01/04/050233120301021351:|level=46|who=Go%20Hogs:CAMWOW%20US2%20Realm%204%20PvP"
)

func (h *harness) ownCharacter(key, region, ruleset, name string) {
	h.t.Helper()
	if _, err := h.pool.Exec(context.Background(),
		`insert into characters (key, region, ruleset, name, class, user_id, source)
		 values ($1, $2, $3, $4, 'warrior', $5, 'bnet')`, key, region, ruleset, name, h.owner); err != nil {
		h.t.Fatal(err)
	}
}

func (h *harness) exportKeys() map[string]string {
	h.t.Helper()
	rows, err := h.pool.Query(context.Background(),
		`select character_key, export from addon_exports where user_id = $1`, h.owner)
	if err != nil {
		h.t.Fatal(err)
	}
	defer rows.Close()
	out := map[string]string{}
	for rows.Next() {
		var key, export string
		if err := rows.Scan(&key, &export); err != nil {
			h.t.Fatal(err)
		}
		out[key] = export
	}
	return out
}

func TestAnExportWithNoRealmLandsOnTheOwnersOneCharacterOfThatName(t *testing.T) {
	h := newHarness(t)
	h.ownCharacter("us/pvp/go-hogs", "us", "pvp", "Go Hogs")
	if err := h.store.PutExports(t.Context(), h.owner, []Export{
		{Name: "Go Hogs", Ruleset: "", Region: "us", Export: freshFury},
		{Name: "Go Hogs", Ruleset: "CAMWOW US2 Realm 4 PvP", Region: "us", Export: staleProt},
	}); err != nil {
		t.Fatal(err)
	}
	got := h.exportKeys()
	if len(got) != 1 || got["us/pvp/go-hogs"] != freshFury {
		t.Fatalf("exports = %v, want only us/pvp/go-hogs holding the 71309 export", got)
	}
}

func TestTheNewerClientBuildWinsWhenTwoRecordsNameOneCharacter(t *testing.T) {
	h := newHarness(t)
	// Either order of the batch: the companion sorts by name, then ruleset.
	for _, batch := range [][]Export{
		{{Name: "Go Hogs", Ruleset: "PvP", Region: "us", Export: freshFury},
			{Name: "Go Hogs", Ruleset: "CAMWOW US2 Realm 4 PvP", Region: "us", Export: staleProt}},
		{{Name: "Go Hogs", Ruleset: "CAMWOW US2 Realm 4 PvP", Region: "us", Export: staleProt},
			{Name: "Go Hogs", Ruleset: "PvP", Region: "us", Export: freshFury}},
	} {
		if err := h.store.PutExports(t.Context(), h.owner, batch); err != nil {
			t.Fatal(err)
		}
		if got := h.exportKeys(); got["us/pvp/go-hogs"] != freshFury {
			t.Fatalf("us/pvp/go-hogs = %q, want the 71309 export", got["us/pvp/go-hogs"])
		}
	}
}

func TestAnExportWithNoRealmAndNoSingleMatchStaysOnTheDefaultRuleset(t *testing.T) {
	h := newHarness(t)
	h.ownCharacter("us/pvp/go-hogs", "us", "pvp", "Go Hogs")
	h.ownCharacter("us/rp/go-hogs", "us", "rp", "Go Hogs")
	if err := h.store.PutExports(t.Context(), h.owner, []Export{
		{Name: "Go Hogs", Ruleset: "", Region: "us", Export: freshFury},
		{Name: "Solo", Ruleset: "", Region: "us", Export: freshFury},
	}); err != nil {
		t.Fatal(err)
	}
	got := h.exportKeys()
	if got["us/normal/go-hogs"] != freshFury || got["us/normal/solo"] != freshFury {
		t.Fatalf("exports = %v, want both on the normal ruleset (nothing guessed)", got)
	}
}

func TestAnExportWithNoRealmPrefersTheBattleNetCharacterOverAnExportCopy(t *testing.T) {
	h := newHarness(t)
	h.ownCharacter("us/pvp/go-hogs", "us", "pvp", "Go Hogs")
	if _, err := h.pool.Exec(t.Context(),
		`insert into characters (key, region, ruleset, name, class, user_id, source)
		 values ('us/normal/go-hogs', 'us', 'normal', 'Go Hogs', 'warrior', $1, 'export')`, h.owner); err != nil {
		t.Fatal(err)
	}
	if err := h.store.PutExports(t.Context(), h.owner, []Export{
		{Name: "Go Hogs", Ruleset: "", Region: "us", Export: freshFury},
	}); err != nil {
		t.Fatal(err)
	}
	got := h.exportKeys()
	if len(got) != 1 || got["us/pvp/go-hogs"] != freshFury {
		t.Fatalf("exports = %v, want only us/pvp/go-hogs holding the export", got)
	}
}
