package main

import (
	"path/filepath"
	"reflect"
	"strings"
	"testing"

	"github.com/jhunthrop/foreversixty/sim/api"
)

var survivalStyles = specInfo{
	Spec: "hunter-survival", ClassSlug: "hunter", SpecSlug: "marksmanship",
	Styles: []specStyle{{ID: "melee", Default: true, FromLevel: 1}, {ID: "weave", FromLevel: 60}},
}

func TestWithPlaystyleRanksOnlyANonDefaultStyleAtItsLevel(t *testing.T) {
	got, err := withPlaystyle(survivalStyles, "weave")
	if err != nil {
		t.Fatal(err)
	}
	if got.Playstyle != "weave" || got.reportName() != "hunter-survival.weave" || got.rotationName() != "hunter-survival.weave" {
		t.Errorf("weave: playstyle %q, report %q, rotation %q", got.Playstyle, got.reportName(), got.rotationName())
	}
	if same, err := withPlaystyle(survivalStyles, ""); err != nil || same.Playstyle != "" || same.reportName() != "hunter-survival" {
		t.Errorf("no style: %+v, %v; want the spec itself", same.Playstyle, err)
	}
	late := survivalStyles
	late.Styles = []specStyle{{ID: "melee", Default: true, FromLevel: 1}, {ID: "weave", FromLevel: 61}}
	for _, tc := range []struct {
		spec  specInfo
		style string
		want  string
	}{
		{survivalStyles, "ranged", "no such playstyle"},
		{survivalStyles, "melee", "default style"},
		{late, "weave", "below it"},
	} {
		if _, err := withPlaystyle(tc.spec, tc.style); err == nil || !strings.Contains(err.Error(), tc.want) {
			t.Errorf("style %q: got %v, want an error naming %q", tc.style, err, tc.want)
		}
	}
}

func TestAStyleRanksTheRaidPassOnly(t *testing.T) {
	passes := []rankPass{{name: presetBare}, {name: presetRaid}}
	if got := stylePasses(survivalStyles, passes); len(got) != 2 {
		t.Errorf("no style: %d passes, want both", len(got))
	}
	weave, err := withPlaystyle(survivalStyles, "weave")
	if err != nil {
		t.Fatal(err)
	}
	if got := stylePasses(weave, passes); len(got) != 1 || got[0].name != presetRaid {
		t.Errorf("weave passes = %v, want the raid pass only", got)
	}
}

func TestAStyleReadsItsVariantRotation(t *testing.T) {
	if got, want := curatedRotationPath("/r", "hunter-survival"), filepath.Join("/r", "data", "curated", "apl", "hunter-survival.json"); got != want {
		t.Errorf("default rotation path %q, want %q", got, want)
	}
	if got, want := curatedRotationPath("/r", "hunter-survival.weave"), filepath.Join("/r", "data", "curated", "apl", "variants", "hunter-survival.weave.json"); got != want {
		t.Errorf("weave rotation path %q, want %q", got, want)
	}
}

func TestEveryStyleRequestCarriesThePlaystyle(t *testing.T) {
	weave, err := withPlaystyle(survivalStyles, "weave")
	if err != nil {
		t.Fatal(err)
	}
	ch := bandCharacter("x", "night-elf", "hunter", weave.Spec, 60, "", nil)
	for name, req := range map[string]api.SimRequest{
		"plain":   plainRequest(weave, ch, 10, 1),
		"weights": weightsRequest(weave, ch, 10, 1),
	} {
		if req.Character.Playstyle != "weave" {
			t.Errorf("%s request playstyle %q, want weave", name, req.Character.Playstyle)
		}
	}
	if got := plainRequest(survivalStyles, ch, 10, 1).Character.Playstyle; got != "" {
		t.Errorf("the default style's request playstyle %q, want empty", got)
	}
}

func TestAStyleSpendsItsStyleBuild(t *testing.T) {
	root := writeRaidFixture(t,
		`{"hunter-survival": {"build": "FS1:testbuild:hunter:dwarf:2/50/0:", "recommendedRaces": ["night-elf", "orc"], "statPriority": ["Hit"],
		  "styles": {"weave": {"build": "FS1:testbuild:hunter:dwarf:4/05/0:", "statPriority": ["Hit"]}}}}`)
	weave, err := withPlaystyle(survivalStyles, "weave")
	if err != nil {
		t.Fatal(err)
	}
	got, err := loadRaidTargets(root, "testbuild", weave)
	if err != nil {
		t.Fatal(err)
	}
	if want := map[int]int{1: 4, 11: 0, 10: 5}; !reflect.DeepEqual(got, want) {
		t.Errorf("weave targets = %v, want the weave build %v", got, want)
	}
}
