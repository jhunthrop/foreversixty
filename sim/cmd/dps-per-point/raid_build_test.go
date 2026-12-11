package main

import (
	"os"
	"path/filepath"
	"testing"
)

func writeRaidBuildsRoot(t *testing.T, build string) string {
	t.Helper()
	root := t.TempDir()
	dir := filepath.Join(root, "data", "curated")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatal(err)
	}
	body := `{"mage-frost": {"build": "` + build + `", "recommendedRaces": ["gnome", "undead"], "statPriority": ["Hit"]}}`
	if err := os.WriteFile(filepath.Join(dir, "raid-builds.json"), []byte(body), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "specs.json"), []byte("[]"), 0o644); err != nil {
		t.Fatal(err)
	}
	return root
}

func TestTheRaidCharacterWearsRaidBuildsJSON(t *testing.T) {
	root := writeRaidBuildsRoot(t, "FS1:testbuild:mage:gnome:2/05/35:")
	got, err := raidBuildDigits(root, "testbuild", "mage-frost")
	if err != nil {
		t.Fatal(err)
	}
	if want := [3]string{"2", "05", "35"}; got != want {
		t.Errorf("raid build digits = %v, want %v", got, want)
	}
}

func TestTheRaidCharacterRejectsAStaleStamp(t *testing.T) {
	root := writeRaidBuildsRoot(t, "FS1:oldbuild:mage:gnome:2/05/35:")
	if _, err := raidBuildDigits(root, "testbuild", "mage-frost"); err == nil {
		t.Fatal("a raid build stamped for another client build: want an error, got nil")
	}
}
