package enginetalents

import (
	"testing"

	"github.com/jhunthrop/foreversixty/sim/leveling"
	"github.com/jhunthrop/foreversixty/sim/raidbuilds"
	"github.com/wowsims/classic/sim/core"
	"google.golang.org/protobuf/reflect/protoreflect"
)

// repoRoot is the site repository root, from this package's own
// directory (sim/internal/enginetalents), three levels up.
const repoRoot = "../../.."

// engineFieldRank reads one named field off a filled engine talents
// message - the int32 rank, or 1/0 for a bool (one-rank) field - the
// one shape Reposition's callers need to check regardless of which of
// those two kinds a given talent happens to compile to.
func engineFieldRank(m protoreflect.Message, field string) int {
	fd := m.Descriptor().Fields().ByName(protoreflect.Name(field))
	if fd == nil {
		return -1
	}
	v := m.Get(fd)
	if fd.Kind() == protoreflect.BoolKind {
		if v.Bool() {
			return 1
		}
		return 0
	}
	return int(v.Int())
}

// TestRepositionPutsRankedTalentsOnTheEnginesOwnIndex is the table
// test this lane's brief asks for: a known Ret Paladin and Elemental
// Shaman build, read from the real guides and the real active build's
// trees, must put every ranked talent on the COMPILED engine's own
// field - proto/<class>.proto's own "// node <id>" comment, read by
// ForClass - never on whatever index that talent happens to occupy in
// the active build's own (tier, column) order.
//
// Both cases are real, not synthetic: the engine's proto (built from
// client 1.60.1.69893) still carries Improved Holy Strike and Crusade
// in paladin's Holy and Retribution trees - both gone from the active
// build (1.60.1.70009) - which shifts every talent after them by one
// field; and the engine's shaman proto has Elemental Fury and
// Elemental Alacrity in each other's slot outright. A positional
// string bypassing Reposition would misread exactly the talents this
// test pins.
func TestRepositionPutsRankedTalentsOnTheEnginesOwnIndex(t *testing.T) {
	build, err := leveling.ReadActiveBuild(repoRoot)
	if err != nil {
		t.Fatal(err)
	}
	dir := engineDir(t)

	cases := []struct {
		name, class, specSlug string
		treeIndex             int
		// wantField maps a stable talent id this build ranks to the
		// real engine field (proto/<class>.proto's own field name)
		// Reposition must place its rank on.
		wantField map[int]string
	}{
		{
			// data/curated/specs.json: paladin-retribution's own
			// tree_index.
			name:      "retribution paladin",
			class:     "paladin",
			specSlug:  "retribution",
			treeIndex: 2,
			wantField: map[int]string{
				105703: "conviction",            // ranked in this build; must resolve by id, not coast on position.
				105693: "vengeance",             // ranked; 1.60.1.70707's rework moved the Retribution rows around it.
				110882: "champion_of_the_light", // ranked 5/5 since 70707 gave it five ranks.
				105692: "unsealed_wrath",        // unranked (0) in this build - Encode must still omit it, not leak a stray digit onto it.
			},
		},
		{
			// data/curated/specs.json: shaman-elemental's own
			// tree_index.
			name:      "elemental shaman",
			class:     "shaman",
			specSlug:  "elemental",
			treeIndex: 0,
			wantField: map[int]string{
				104766: "elemental_fury",     // active idx14, engine idx7 - the direct swap this lane's brief names.
				104771: "elemental_alacrity", // tier 1 col 2: the node id the client gives Elemental Alacrity since 1.60.1.70707.
				104765: "elemental_warding",  // tier 2 col 1. The two used to share a rank in the guide build, so a
				// fixture that named 104765 "elemental_alacrity" passed by coincidence until round 20 moved
				// Elemental Warding to 2 points (Elemental Alacrity stays at 3).
			},
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			trees, err := leveling.LoadTalentTrees(repoRoot, build, tc.class)
			if err != nil {
				t.Fatal(err)
			}
			layout, err := ForClass(dir, tc.class)
			if err != nil {
				t.Fatal(err)
			}
			code, err := raidbuilds.DefaultBuild(repoRoot, tc.class+"-"+tc.specSlug)
			if err != nil {
				t.Fatal(err)
			}
			raidBuild, digits, err := leveling.ParseBuildCode(code)
			if err != nil {
				t.Fatal(err)
			}
			if err := leveling.RequireBuildMatchesActive(raidBuild, build); err != nil {
				t.Fatalf("fixture drifted - %v", err)
			}
			targets := leveling.TalentTargets(trees, digits)
			site := leveling.LadderTalentString(trees, targets, tc.treeIndex, 60)

			engineString, err := layout.Reposition(trees, site)
			if err != nil {
				t.Fatalf("Reposition: %v", err)
			}

			cl := classLayouts()[tc.class]
			core.FillTalentsProto(cl.msg.ProtoReflect(), engineString, cl.sizes)

			for id, field := range tc.wantField {
				want := targets[id]
				if got := engineFieldRank(cl.msg.ProtoReflect(), field); got != want {
					t.Errorf("talent %d: engine field %q = %d, want %d (the raid build's own target)", id, field, got, want)
				}
			}
		})
	}
}

// TestSiteAndEngineLayoutsAgreeAfterTheLiveTreeRegeneration records the
// state the engine's proto regeneration from the live trees (2026-10-07)
// left: paladin and shaman, the two classes whose layouts used to
// diverge (stale Improved Holy Strike and Crusade fields; Elemental Fury
// and Alacrity swapped), now read the site's positional string
// unchanged, so Reposition is the identity for them. The bypass guard
// that used to demand a divergence moved to a layout stand-in
// (cmd/raid-bis TestBandTalentStringsUsesTheGivenLayoutNotTheSiteOrder);
// this test fails if a class drifts again, so the drift is noticed
// rather than silently absorbed by Reposition.
func TestSiteAndEngineLayoutsAgreeAfterTheLiveTreeRegeneration(t *testing.T) {
	build, err := leveling.ReadActiveBuild(repoRoot)
	if err != nil {
		t.Fatal(err)
	}
	dir := engineDir(t)

	for _, tc := range []struct {
		class, specSlug string
		treeIndex       int
	}{
		{"paladin", "retribution", 2},
		{"shaman", "elemental", 0},
	} {
		t.Run(tc.class, func(t *testing.T) {
			trees, err := leveling.LoadTalentTrees(repoRoot, build, tc.class)
			if err != nil {
				t.Fatal(err)
			}
			layout, err := ForClass(dir, tc.class)
			if err != nil {
				t.Fatal(err)
			}
			code, err := raidbuilds.DefaultBuild(repoRoot, tc.class+"-"+tc.specSlug)
			if err != nil {
				t.Fatal(err)
			}
			raidBuild, digits, err := leveling.ParseBuildCode(code)
			if err != nil {
				t.Fatal(err)
			}
			if err := leveling.RequireBuildMatchesActive(raidBuild, build); err != nil {
				t.Fatalf("fixture drifted - %v", err)
			}
			targets := leveling.TalentTargets(trees, digits)
			site := leveling.LadderTalentString(trees, targets, tc.treeIndex, 60)

			engineString, err := layout.Reposition(trees, site)
			if err != nil {
				t.Fatal(err)
			}
			if engineString != site {
				t.Fatalf("%s: the engine reads %q where the site writes %q - the engine proto was regenerated "+
					"from an older build than the site's active one; run `make talents` in the fork",
					tc.class, engineString, site)
			}
		})
	}
}
