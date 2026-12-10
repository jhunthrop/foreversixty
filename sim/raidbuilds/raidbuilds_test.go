package raidbuilds

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/jhunthrop/foreversixty/sim/leveling"
)

const repoRoot = "../.."

func TestDefaultBuildFallsBackToTopLevel(t *testing.T) {
	builds, err := Load(repoRoot)
	if err != nil {
		t.Fatal(err)
	}
	got, err := DefaultBuild(repoRoot, "hunter-survival")
	if err != nil {
		t.Fatal(err)
	}
	if want := builds["hunter-survival"].Build; got != want {
		t.Fatalf("DefaultBuild(hunter-survival) = %q, want the top-level build %q", got, want)
	}
}

func TestStyleBuildWeave(t *testing.T) {
	builds, err := Load(repoRoot)
	if err != nil {
		t.Fatal(err)
	}
	got, err := StyleBuild(repoRoot, "hunter-survival", "weave")
	if err != nil {
		t.Fatal(err)
	}
	want := builds["hunter-survival"].Styles["weave"].Build
	if want == "" || got != want {
		t.Fatalf("StyleBuild(hunter-survival, weave) = %q, want %q", got, want)
	}
	if got == builds["hunter-survival"].Build {
		t.Fatalf("the weave build must differ from the melee build")
	}
}

func TestUnknownSpecErrors(t *testing.T) {
	for name, call := range map[string]func() error{
		"DefaultBuild": func() error { _, err := DefaultBuild(repoRoot, "warrior-gladiator"); return err },
		"StyleBuild":   func() error { _, err := StyleBuild(repoRoot, "warrior-gladiator", "weave"); return err },
		"Races":        func() error { _, err := Races(repoRoot, "warrior-gladiator"); return err },
	} {
		err := call()
		if err == nil || !strings.Contains(err.Error(), "warrior-gladiator") {
			t.Errorf("%s: err = %v, want an error naming the spec", name, err)
		}
	}
}

func TestUnknownStyleErrors(t *testing.T) {
	_, err := StyleBuild(repoRoot, "hunter-survival", "turret")
	if err == nil || !strings.Contains(err.Error(), "turret") {
		t.Fatalf("err = %v, want an error naming the style", err)
	}
}

func TestMissingBuildIsAnErrorNamingTheSpec(t *testing.T) {
	root := t.TempDir()
	dir := filepath.Join(root, "data", "curated")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatal(err)
	}
	body := `{"mage-frost": {"statPriority": ["Hit"], "recommendedRaces": ["gnome", "human"]}}`
	if err := os.WriteFile(filepath.Join(dir, fileName), []byte(body), 0o644); err != nil {
		t.Fatal(err)
	}
	if _, err := Load(root); err == nil || !strings.Contains(err.Error(), "mage-frost") {
		t.Fatalf("err = %v, want an error naming mage-frost", err)
	}
}

func TestRacesAreTheRecommendedPair(t *testing.T) {
	races, err := Races(repoRoot, "hunter-survival")
	if err != nil {
		t.Fatal(err)
	}
	if len(races) != 2 {
		t.Fatalf("Races(hunter-survival) = %v, want two", races)
	}
}

// TestDefaultBuildMatchesGuideRaidBuild pins the move: until the guides go
// (raid-first Task S2 deletes this test with GuideRaidBuildTalents), every
// spec's default raid build equals the guide's raidBuild, or its build where
// the guide has none.
func TestDefaultBuildMatchesGuideRaidBuild(t *testing.T) {
	var specs []struct {
		Spec      string `json:"spec"`
		ClassSlug string `json:"class_slug"`
		SpecSlug  string `json:"spec_slug"`
	}
	b, err := os.ReadFile(filepath.Join(repoRoot, "data", "curated", "specs.json"))
	if err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal(b, &specs); err != nil {
		t.Fatal(err)
	}
	for _, s := range specs {
		got, err := DefaultBuild(repoRoot, s.Spec)
		if err != nil {
			t.Fatal(err)
		}
		gotBuild, gotTrees, err := leveling.ParseBuildCode(got)
		if err != nil {
			t.Fatalf("%s: %v", s.Spec, err)
		}
		wantBuild, wantTrees, err := leveling.GuideRaidBuildTalents(repoRoot, s.ClassSlug, s.SpecSlug)
		if err != nil {
			t.Fatal(err)
		}
		if gotBuild != wantBuild || gotTrees != wantTrees {
			t.Errorf("%s: raid-builds.json %s %v, guide %s %v", s.Spec, gotBuild, gotTrees, wantBuild, wantTrees)
		}
	}
}
