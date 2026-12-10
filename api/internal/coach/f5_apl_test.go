package coach

import (
	"context"
	"os"
	"path/filepath"
	"testing"
)

// f5BuildFiles are the build files TablesFor reads for a mage; addon-data.json is not
// among them.
var f5BuildFiles = []string{
	manifestFile, "spellranks.json", "levels.json",
	filepath.Join("spellconst", "mage.json"), filepath.Join("trainables", "mage.json"),
}

// buildsWithoutAddonData copies the active build's coach inputs into a scratch builds
// directory that carries no addon-data.json.
func buildsWithoutAddonData(t *testing.T) string {
	t.Helper()
	build := activeBuild(t)
	dir := t.TempDir()
	for _, name := range f5BuildFiles {
		body, err := os.ReadFile(filepath.Join(repoBuilds, build, name))
		if err != nil {
			t.Fatal(err)
		}
		dst := filepath.Join(dir, build, name)
		if err := os.MkdirAll(filepath.Dir(dst), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(dst, body, 0o644); err != nil {
			t.Fatal(err)
		}
	}
	if _, err := os.Stat(filepath.Join(dir, build, "addon-data.json")); !os.IsNotExist(err) {
		t.Fatal("the scratch build must not carry addon-data.json")
	}
	return dir
}

// frostMageLowFrostbolt is the golden's Fury warrior made a level 60 Frost mage casting
// 22 Frostbolts one rank below the top trainable one, with tables read from builds.
func frostMageLowFrostbolt(t *testing.T, builds string) Input {
	t.Helper()
	s := withLevel(withRole(goldenFight(t), furyGUID, "Mage", "Frost", RoleDPS), furyGUID, fixtureLevel)
	in := Input{Fight: s, Row: rosterRowOf(t, s, furyGUID), Size: 40, BossName: onyxiaName, Refs: noPool(0)}
	ft := &FileTables{BuildsDir: builds, CoachDir: ruleFilesDir}
	tables, err := ft.TablesFor(context.Background(), in.Row, onyxiaEncounterID, webFoughtAt)
	if err != nil {
		t.Fatal(err)
	}
	in.Tables = tables
	var top, below TrainableRank
	for _, r := range tables.Trainable["Frostbolt"] {
		if int64(r.Level) <= fixtureLevel && r.Rank > top.Rank {
			below, top = top, r
		}
	}
	if below.ID == 0 {
		t.Fatalf("no Frostbolt rank below the top in %v", tables.Trainable["Frostbolt"])
	}
	in.Fight = withCasts(withoutCasts(in.Fight, furyGUID), furyGUID, below.ID, "Frostbolt", seqEvery(1_000, 2_500, 22)...)
	return in
}

func TestF5ReadsAPLNotAddonData(t *testing.T) {
	in := frostMageLowFrostbolt(t, buildsWithoutAddonData(t))
	o := ranks(in, CountedTime(in))
	if o.Finding == nil || o.Finding.Code != CodeRanks {
		t.Fatalf("a low-rank Frostbolt with no addon-data.json: want an F5 finding, got %+v", o)
	}
	if len(o.Finding.Facts.Spells) == 0 || o.Finding.Facts.Spells[0].Name != "Frostbolt" {
		t.Errorf("the finding names %+v, want Frostbolt", o.Finding.Facts.Spells)
	}
}

func TestF5TablesCarryTheAPLsCastSpells(t *testing.T) {
	in := frostMageLowFrostbolt(t, buildsWithoutAddonData(t))
	if got := in.Tables.SpellFamilies[10181]; got != "Frostbolt" {
		t.Errorf("spell 10181's family = %q, want Frostbolt", got)
	}
	found := false
	for _, id := range in.Tables.CastSpells["Frostbolt"] {
		found = found || id == 10181
	}
	if !found {
		t.Errorf("CastSpells[Frostbolt] = %v, want the APL's rank 11 (10181)", in.Tables.CastSpells["Frostbolt"])
	}
}
