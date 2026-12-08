package leveling

import (
	"errors"
	"reflect"
	"testing"
)

// repoRootFixture is testdata/reporoot: a minimal stand-in for the
// site repository, carrying just one build's talents/hunter.json and
// one guide's frontmatter (recommendedRaces + the FS1 build line) -
// enough to exercise LoadTalentTrees/GuideBuildTalents's real success
// path, not just their already-tested missing-file error path.
const repoRootFixture = "testdata/reporoot"

func TestLoadTalentTreesSortsByPositionThenTierThenColumn(t *testing.T) {
	trees, err := LoadTalentTrees(repoRootFixture, "testbuild", "hunter")
	if err != nil {
		t.Fatalf("LoadTalentTrees: %v", err)
	}
	if len(trees) != 2 {
		t.Fatalf("LoadTalentTrees = %d trees, want 2", len(trees))
	}
	// Fixture's trees are given position 1 then position 0 - the loader
	// must reorder them so trees[0].Position == 0.
	if trees[0].Position != 0 || trees[1].Position != 1 {
		t.Fatalf("trees not sorted by Position: %+v", trees)
	}
	// The position-1 tree's talents are given out of (tier, column)
	// order (id 20 tier1/col0, id 10 tier0/col1, id 11 tier0/col0) - the
	// loader must sort them to id 11 (t0c0), id 10 (t0c1), id 20 (t1c0).
	tree1 := trees[1]
	if len(tree1.Talents) != 3 {
		t.Fatalf("tree1.Talents = %+v, want 3", tree1.Talents)
	}
	gotOrder := []int{tree1.Talents[0].ID, tree1.Talents[1].ID, tree1.Talents[2].ID}
	wantOrder := []int{11, 10, 20}
	for i := range wantOrder {
		if gotOrder[i] != wantOrder[i] {
			t.Fatalf("tree1 talent order = %v, want %v", gotOrder, wantOrder)
		}
	}
}

func TestLoadTalentTreesMalformedJSON(t *testing.T) {
	dir := t.TempDir()
	if err := writeFile(t, dir+"/data/builds/testbuild/talents/hunter.json", "{not json"); err != nil {
		t.Fatal(err)
	}
	if _, err := LoadTalentTrees(dir, "testbuild", "hunter"); err == nil {
		t.Fatal("LoadTalentTrees with malformed JSON: want an error, got nil")
	}
}

func TestGuideBuildTalentsReadsFS1Line(t *testing.T) {
	build, trees, err := GuideBuildTalents(repoRootFixture, "hunter", "marksmanship")
	if err != nil {
		t.Fatalf("GuideBuildTalents: %v", err)
	}
	if build != "testbuild" {
		t.Errorf("build = %q, want testbuild", build)
	}
	want := [3]string{"2050501", "50", "005"}
	if trees != want {
		t.Errorf("trees = %v, want %v", trees, want)
	}
}

func TestGuideBuildTalentsNoFS1Line(t *testing.T) {
	dir := t.TempDir()
	if err := writeFile(t, dir+"/web/src/content/guides/hunter/no-build.md", "---\ntitle: no build line\n---\n"); err != nil {
		t.Fatal(err)
	}
	if _, _, err := GuideBuildTalents(dir, "hunter", "no-build"); err == nil {
		t.Fatal("GuideBuildTalents with no FS1 line: want an error, got nil")
	}
}

func TestGuideTalentTargetsMoreTreesThanDigitsBreaksEarly(t *testing.T) {
	// GuideTalentTargets must stop at len(treeDigits) rather than index
	// out of range when guideTrees carries more entries than the FS1
	// code's three tree-digit strings (should not happen in real data,
	// but the function's own bounds check is a branch this pins).
	guideTrees := []TalentTree{
		{Talents: []TalentNode{{ID: 1, MaxRank: 5}}},
		{Talents: []TalentNode{{ID: 2, MaxRank: 5}}},
		{Talents: []TalentNode{{ID: 3, MaxRank: 5}}},
		{Talents: []TalentNode{{ID: 4, MaxRank: 5}}}, // a 4th tree - out of range for [3]string
	}
	got := GuideTalentTargets(guideTrees, [3]string{"5", "5", "5"})
	if _, ok := got[4]; ok {
		t.Fatalf("GuideTalentTargets = %v, want id 4 absent (its tree has no digit string)", got)
	}
	if len(got) != 3 {
		t.Fatalf("GuideTalentTargets = %v, want exactly 3 entries", got)
	}
}

func TestLadderTalentStringOwnTreeIndexOutOfRangeIsSkipped(t *testing.T) {
	// An ownTreeIndex that does not name a real tree (defensive: should
	// not happen with real curated data) is simply skipped rather than
	// panicking - the other trees still spend their budget in order.
	activeTrees := []TalentTree{
		{Talents: []TalentNode{{ID: 1, MaxRank: 5}}},
	}
	targets := map[int]int{1: 5}
	got := LadderTalentString(activeTrees, targets, 99, 20)
	if got != "5" {
		t.Fatalf("LadderTalentString with an out-of-range ownTreeIndex = %q, want %q (tree 0 still spent)", got, "5")
	}
}

func TestLadderTalentStringMultipleTreesJoinedWithDash(t *testing.T) {
	activeTrees := []TalentTree{
		{Talents: []TalentNode{{ID: 1, MaxRank: 5}}},
		{Talents: []TalentNode{{ID: 2, MaxRank: 5}}},
		{Talents: []TalentNode{{ID: 3, MaxRank: 5}}},
	}
	targets := map[int]int{1: 5, 2: 5, 3: 5}
	got := LadderTalentString(activeTrees, targets, 0, 60)
	// budget = 51: own tree (0) gets min(5,51)=5, remaining 46; tree 1
	// gets 5, remaining 41; tree 2 gets 5.
	if got != "5-5-5" {
		t.Fatalf("LadderTalentString = %q, want 5-5-5", got)
	}
}

func TestTalentRanksFromStringReadsByPosition(t *testing.T) {
	trees := []TalentTree{
		{Talents: []TalentNode{{ID: 1}, {ID: 2}}},
		{Talents: []TalentNode{{ID: 3}}},
	}
	got, err := TalentRanksFromString(trees, "32-1")
	if err != nil {
		t.Fatal(err)
	}
	want := map[int]int{1: 3, 2: 2, 3: 1}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("TalentRanksFromString = %v, want %v", got, want)
	}
}

func TestTalentRanksFromStringDropsZeros(t *testing.T) {
	trees := []TalentTree{{Talents: []TalentNode{{ID: 1}, {ID: 2}}}}
	got, err := TalentRanksFromString(trees, "05")
	if err != nil {
		t.Fatal(err)
	}
	if _, ok := got[1]; ok {
		t.Fatalf("TalentRanksFromString = %v, want id 1 absent (it is 0)", got)
	}
	if got[2] != 5 {
		t.Fatalf("TalentRanksFromString = %v, want id 2 = 5", got)
	}
}

func TestTalentRanksFromStringRejectsWrongTreeCount(t *testing.T) {
	trees := []TalentTree{{Talents: []TalentNode{{ID: 1}}}}
	if _, err := TalentRanksFromString(trees, "1-2"); err == nil {
		t.Fatal("TalentRanksFromString with 2 trees for a 1-tree class: want an error, got nil")
	}
}

func TestTalentRanksFromStringRejectsTooManyDigits(t *testing.T) {
	trees := []TalentTree{{Talents: []TalentNode{{ID: 1}}}}
	if _, err := TalentRanksFromString(trees, "55"); err == nil {
		t.Fatal("TalentRanksFromString with more digits than talents: want an error, got nil")
	}
}

func TestTalentRanksFromStringRejectsANonDigit(t *testing.T) {
	trees := []TalentTree{{Talents: []TalentNode{{ID: 1}}}}
	if _, err := TalentRanksFromString(trees, "x"); err == nil {
		t.Fatal("TalentRanksFromString with a non-digit: want an error, got nil")
	}
}

func TestRequireGuideBuildMatchesActiveAcceptsAMatch(t *testing.T) {
	if err := RequireGuideBuildMatchesActive("1.60.1.70009", "1.60.1.70009"); err != nil {
		t.Fatalf("matching builds: %v", err)
	}
}

func TestRequireGuideBuildMatchesActiveRejectsADrift(t *testing.T) {
	err := RequireGuideBuildMatchesActive("1.60.1.69893", "1.60.1.70009")
	if err == nil {
		t.Fatal("drifted guide build: want an error, got nil")
	}
	if !errors.Is(err, ErrGuideBuildMismatch) {
		t.Fatalf("err = %v, want it to wrap ErrGuideBuildMismatch", err)
	}
}

const raidGuideFrontmatter = "---\nbuild: 'FS1:testbuild:hunter:dwarf:2050501/50/005:'\nraidBuild: 'FS1:testbuild:hunter:dwarf:2050500/55/005:'\n---\n"

func TestGuideRaidBuildTalentsReadsRaidBuildLine(t *testing.T) {
	dir := t.TempDir()
	if err := writeFile(t, dir+"/web/src/content/guides/hunter/raid.md", raidGuideFrontmatter); err != nil {
		t.Fatal(err)
	}
	build, trees, err := GuideRaidBuildTalents(dir, "hunter", "raid")
	if err != nil {
		t.Fatalf("GuideRaidBuildTalents: %v", err)
	}
	if want := [3]string{"2050500", "55", "005"}; build != "testbuild" || trees != want {
		t.Errorf("raid build = %q %v, want testbuild %v", build, trees, want)
	}
	// The leveling reader must still see the leveling line only.
	_, levelingTrees, err := GuideBuildTalents(dir, "hunter", "raid")
	if err != nil {
		t.Fatalf("GuideBuildTalents: %v", err)
	}
	if want := [3]string{"2050501", "50", "005"}; levelingTrees != want {
		t.Errorf("leveling trees = %v, want %v", levelingTrees, want)
	}
}

func TestGuideRaidBuildTalentsFallsBackToLevelingBuild(t *testing.T) {
	_, trees, err := GuideRaidBuildTalents(repoRootFixture, "hunter", "marksmanship")
	if err != nil {
		t.Fatalf("GuideRaidBuildTalents: %v", err)
	}
	if want := [3]string{"2050501", "50", "005"}; trees != want {
		t.Errorf("trees = %v, want the leveling build %v", trees, want)
	}
}

const styleGuideFrontmatter = "---\nbuild: 'FS1:testbuild:hunter:night-elf:5/0050/500230:'\nstyles:\n  ranged:\n    buildWhy: 'Ranged first'\n  weave:\n    build: 'FS1:testbuild:hunter:night-elf:0/00530/500221:'\n    buildWhy: 'Weave'\n---\n"

func TestGuideStyleBuildTalentsReadsTheStylesBuild(t *testing.T) {
	dir := t.TempDir()
	if err := writeFile(t, dir+"/web/src/content/guides/hunter/survival.md", styleGuideFrontmatter); err != nil {
		t.Fatal(err)
	}
	build, trees, err := GuideStyleBuildTalents(dir, "hunter", "survival", "weave")
	if err != nil {
		t.Fatalf("GuideStyleBuildTalents: %v", err)
	}
	if want := [3]string{"0", "00530", "500221"}; build != "testbuild" || trees != want {
		t.Errorf("weave build = %q %v, want testbuild %v", build, trees, want)
	}
	// A style with no build of its own, and one the guide does not name, are refused.
	for _, style := range []string{"ranged", "melee"} {
		if _, _, err := GuideStyleBuildTalents(dir, "hunter", "survival", style); err == nil {
			t.Errorf("style %q: want an error, got nil", style)
		}
	}
}

func TestGuideRaidBuildTalentsMissingGuide(t *testing.T) {
	if _, _, err := GuideRaidBuildTalents(t.TempDir(), "hunter", "marksmanship"); err == nil {
		t.Fatal("missing guide: want an error, got nil")
	}
}

// Round 23 (platform): Assassination's raid build spends nothing in Subtlety,
// so its code ends in an empty tree ('.../30230302020122/:'). The tree groups
// required a digit, so the raid line never matched and the reader fell back to
// the leveling build: addon-builds, talent-search -raid, leveling-bis and
// dps-per-point all read Assassination's leveling build as its raid build.
func TestGuideBuildLinesKeepAnEmptyTree(t *testing.T) {
	dir := t.TempDir()
	guide := "---\nbuild: 'FS1:testbuild:rogue:night-elf:32530200251551031/302303/011:'\n" +
		"raidBuild: 'FS1:testbuild:rogue:night-elf:00530311251051031/30230302020122/:'\n---\n"
	if err := writeFile(t, dir+"/web/src/content/guides/rogue/assassination.md", guide); err != nil {
		t.Fatal(err)
	}
	_, trees, err := GuideRaidBuildTalents(dir, "rogue", "assassination")
	if err != nil {
		t.Fatalf("GuideRaidBuildTalents: %v", err)
	}
	if want := [3]string{"00530311251051031", "30230302020122", ""}; trees != want {
		t.Errorf("raid trees = %v, want %v", trees, want)
	}

	levelingOnly := "---\nbuild: 'FS1:testbuild:rogue:night-elf:/302303/:'\n---\n"
	if err := writeFile(t, dir+"/web/src/content/guides/rogue/combat.md", levelingOnly); err != nil {
		t.Fatal(err)
	}
	if _, trees, err := GuideBuildTalents(dir, "rogue", "combat"); err != nil || trees != [3]string{"", "302303", ""} {
		t.Errorf("leveling trees = %v (%v), want empty first and third trees", trees, err)
	}
}

func TestParseBuildCodeKeepsAnEmptyTree(t *testing.T) {
	_, trees, err := ParseBuildCode("FS1:1.60.1.70790:rogue:night-elf:00530311251051031/30230302020122/:")
	if err != nil || trees != [3]string{"00530311251051031", "30230302020122", ""} {
		t.Fatalf("got %v %v", trees, err)
	}
}
