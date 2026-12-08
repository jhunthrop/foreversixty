package request

import (
	"errors"
	"testing"

	"github.com/wowsims/classic/sim/core/proto"
	goproto "google.golang.org/protobuf/proto"
)

const survival = "hunter-survival"

// applySurvival is applySpec for a level-60 night elf Survival hunter in
// the raid preset, in playstyle.
func applySurvival(t *testing.T, playstyle string) (*proto.Player, error) {
	t.Helper()
	player := &proto.Player{Class: proto.Class_ClassHunter, Race: proto.Race_RaceNightElf, Level: 60}
	return player, applySpec(player, survival, playstyle, "hunter", RaidPreset, "night-elf", 60)
}

func mustRotation(t *testing.T, name string) *proto.APLRotation {
	t.Helper()
	rot, err := rotation(name, survival, "hunter", RaidPreset, "night-elf", 60)
	if err != nil {
		t.Fatal(err)
	}
	return rot
}

// The default style, named or left unset, runs the spec's default rotation;
// the weave runs its variant (data/curated/apl/variants/hunter-survival.weave.json).
func TestAPlaystyleLoadsItsRotation(t *testing.T) {
	melee := mustRotation(t, survival)
	weave := mustRotation(t, survival+".weave")
	if goproto.Equal(melee, weave) {
		t.Fatal("the weave variant is the default rotation; the test cannot tell them apart")
	}
	for _, tc := range []struct {
		playstyle string
		want      *proto.APLRotation
	}{
		{"", melee},
		{"melee", melee},
		{"weave", weave},
	} {
		player, err := applySurvival(t, tc.playstyle)
		if err != nil {
			t.Fatalf("playstyle %q: %v", tc.playstyle, err)
		}
		if !goproto.Equal(player.Rotation, tc.want) {
			t.Errorf("playstyle %q did not load its rotation", tc.playstyle)
		}
	}
}

func TestAnUnknownPlaystyleIsRefused(t *testing.T) {
	for _, tc := range []struct{ spec, playstyle string }{
		{survival, "ranged"},
		// A spec with no playstyles lists none, so any style is unknown.
		{"hunter-marksmanship", "weave"},
	} {
		if _, err := rotationName(tc.spec, tc.playstyle); !errors.Is(err, ErrUnknownPlaystyle) {
			t.Errorf("%s in %q: got %v, want ErrUnknownPlaystyle", tc.spec, tc.playstyle, err)
		}
	}
	if _, err := applySurvival(t, "ranged"); !errors.Is(err, ErrUnknownPlaystyle) {
		t.Errorf("applySpec in an unknown playstyle: got %v, want ErrUnknownPlaystyle", err)
	}
}

func TestRotationSHAFollowsThePlaystyle(t *testing.T) {
	melee, weave := RotationSHA(survival, ""), RotationSHA(survival, "weave")
	if melee == "" || weave == "" || melee == weave {
		t.Fatalf("RotationSHA: melee %q, weave %q; want two different non-empty hashes", melee, weave)
	}
	if got := RotationSHA(survival, "melee"); got != melee {
		t.Errorf("RotationSHA for the default style = %q, want the default rotation's %q", got, melee)
	}
	if got := RotationSHA(survival, "ranged"); got != "" {
		t.Errorf("RotationSHA for an unknown style = %q, want empty", got)
	}
}
