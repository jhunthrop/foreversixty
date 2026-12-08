// Command leveling-bis ranks the best leveling gear for a spec, once
// per spec and band, never per character (the design doc's own words:
// docs/superpowers/specs/2026-09-28-leveling-bis-design.md). For every
// band and both factions it ranks every eligible item per slot by the
// spec's own stat weights, picks the best per slot (trinkets by an
// engine-verified top-item-level ranking instead, since they carry no
// scorable stats - trinkets.go), verifies the pick against its
// runner-up with a real sim, and writes the result as
// data/builds/<build>/bis/<spec>.json (lane bis-web's read contract -
// report.go's specReport) plus a readable markdown table for humans.
//
// Usage (from the repository root):
//
//	go run ./sim/cmd/leveling-bis -spec hunter-marksmanship -bands 20,30,40,60
//	go run ./sim/cmd/leveling-bis -all
//	go run ./sim/cmd/leveling-bis -all -specs priest-discipline,priest-holy,priest-shadow
//
// See docs/superpowers/specs/2026-09-28-leveling-bis-design.md for the
// design this implements and this lane's own brief (repeated in the
// lane report) for the exact rules.
package main

import (
	"context"
	"flag"
	"fmt"
	"log"
	"maps"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"runtime/pprof"
	"strconv"
	"strings"
	"syscall"
	"time"

	"github.com/jhunthrop/foreversixty/sim/api"
	"github.com/jhunthrop/foreversixty/sim/internal/enginetalents"
	"github.com/jhunthrop/foreversixty/sim/internal/simdb"
	"github.com/jhunthrop/foreversixty/sim/leveling"
	"github.com/jhunthrop/foreversixty/sim/request"
)

func main() {
	if err := run(os.Args[0], os.Args[1:]); err != nil {
		log.Fatalf("leveling-bis: %v", err)
	}
}

// defaultBandsFlag is the leveling-bis band list: 20 through 60, step
// 10 - "the best you can wear at level L", one list per rung a leveling
// character actually stops on to gear up. Owner ruling 2026-09-29: five
// bands, not the earlier 10..60 step 5 (a list every five levels was
// noise, and nothing below 20 is worth gearing for).
const defaultBandsFlag = "20,30,40,50,60"

// run takes execPath and args explicitly (main passes os.Args[0] and
// os.Args[1:]) rather than reading the process's own os.Args and the
// package-global flag.CommandLine directly: a dedicated flag.FlagSet
// per call is what lets a test invoke run more than once in the same
// process (flag.CommandLine is shared package state - a second
// flag.String("repo-root", ...) against it panics with "flag
// redefined") - this codebase's own rule, explicit dependencies over
// globals, applied to the one dependency run() has that a fake could
// not otherwise replace: which binary runAllSpecsIsolated re-execs.
func run(execPath string, args []string) error {
	fs := flag.NewFlagSet("leveling-bis", flag.ContinueOnError)
	repoRoot := fs.String("repo-root", ".", "the site repository root (data/curated/specs.json must be under it)")
	spec := fs.String("spec", "hunter-marksmanship", "the spec to rank (data/curated/specs.json's spec slug); ignored when -all is set")
	style := fs.String("style", "", "with -spec: rank one of the spec's non-default playstyles (specs.json styles, e.g. weave) on its guide build and variant rotation, raid pass only, into <spec>.<style>.json (style.go)")
	all := fs.Bool("all", false, "rank every spec in data/curated/specs.json with a written rotation (data/curated/apl/<spec>.json state == \"written\"), one output file per spec - what make bis and the nightly workflow run")
	specsFlag := fs.String("specs", "", "under -all: rank only these written specs (comma-separated slugs, one of bis.yml's matrix legs); every name must have a written rotation")
	bandsFlag := fs.String("bands", defaultBandsFlag, "comma-separated level bands")
	build := fs.String("build", "", "data build to read from data/builds/<build>; defaults to web/src/data/active-build.json's build")
	weightsIterations := fs.Int("weights-iterations", 100, "iterations PER DIRECTION the weights sweep runs (multiplied by the engine's own WeightsIterationsFactor); the brief allows reducing this to stay under the time budget")
	out := fs.String("out", "", "output directory; defaults to data/builds/<build>/bis under -repo-root (lane bis-web's read contract)")
	raceSweepMode := fs.Bool("race-sweep", false, "sweep every legal race on the published sets under -bis-dir without ranking gear (race_sweep.go); writes <spec>.races.json under -out")
	bisDir := fs.String("bis-dir", "", "-race-sweep: the directory of published reports to sweep (a frozen copy of data/builds/<build>/bis)")
	raceIterations := fs.Int("race-iterations", 10000, "-race-sweep: iterations per race (healers: the effective count)")
	raceSeed := fs.Int64("race-seed", 1, "-race-sweep: the random seed every race runs on")
	memProfile := fs.String("memprofile", "", "write a heap profile to this path (a per-spec suffix is added under -all: <path>.<spec>) - diagnostic only, go tool pprof -top <file>")
	if err := fs.Parse(args); err != nil {
		return err
	}

	if *memProfile != "" && !*all {
		defer writeHeapProfile(*memProfile)
	}
	only := parseSpecsFlag(*specsFlag)
	if len(only) > 0 && !*all {
		return fmt.Errorf("-specs narrows -all; a single spec is -spec %s", only[0])
	}

	if _, err := os.Stat(filepath.Join(*repoRoot, "data", "curated", "specs.json")); err != nil {
		return fmt.Errorf("-repo-root %q does not look like the site repository (data/curated/specs.json not found): %w", *repoRoot, err)
	}

	activeBuild := *build
	if activeBuild == "" {
		var err error
		activeBuild, err = leveling.ReadActiveBuild(*repoRoot)
		if err != nil {
			return err
		}
	}
	buildDir := filepath.Join(*repoRoot, "data", "builds", activeBuild)

	outDir := *out
	if outDir == "" {
		outDir = filepath.Join(*repoRoot, "data", "builds", activeBuild, "bis")
	}

	bands, err := parseBands(*bandsFlag)
	if err != nil {
		return err
	}

	// -all runs each spec in its OWN subprocess (runSpecSubprocess)
	// rather than looping runSpec in this process. This is a direct
	// fix for a real incident: a full -all run (20 written specs, the
	// default 11 bands, both factions) was killed after 1h52min at
	// ~35GB RSS, starving every other lane on the machine, against
	// this brief's 30-minute/well-under-memory budget. Bisecting it
	// (see the lane report) found no single pathological spec - every
	// spec sampled alone finished in under a minute at a few hundred
	// MB RSS - which points at slow, sustained growth ACROSS a single
	// long-lived process issuing many thousands of one-shot engine
	// sims (weights + verify + trinket-rank, per band, per faction,
	// per spec), not a bug in any one spec's own data. A subprocess
	// per spec makes each spec's peak memory the WHOLE process's peak
	// memory - the OS reclaims everything the moment that subprocess
	// exits, the same guarantee an explicit in-process GC/
	// FreeOSMemory call cannot make if something really is being held
	// reachable across specs. It also gives each spec a hard wall-
	// clock ceiling (specTimeout) so one hung spec cannot silently
	// re-create the same incident.
	if *raceSweepMode {
		if *bisDir == "" || *out == "" {
			return fmt.Errorf("-race-sweep needs -bis-dir and -out (it never writes under data/builds)")
		}
		return runRaceSweep(realEngine{}, raceSweepConfig{
			RepoRoot: *repoRoot, BuildDir: buildDir, BISDir: *bisDir, OutDir: outDir,
			Spec: *spec, Iterations: *raceIterations, Seed: *raceSeed,
		}, resolveTalentLayout)
	}
	if *all {
		if *style != "" {
			return fmt.Errorf("-style ranks one spec's playstyle; use -spec, not -all")
		}
		return runAllSpecsIsolated(execPath, specTimeout, *repoRoot, activeBuild, outDir, only, *bandsFlag, *weightsIterations, *memProfile)
	}
	return runSpecInStyle(realEngine{}, *repoRoot, buildDir, activeBuild, outDir, *spec, *style, bands, *weightsIterations, resolveTalentLayout)
}

// specTimeout bounds one spec's subprocess: it catches a hang rather
// than repeating the incident this function's caller documents, while
// leaving room for the slowest honest spec. A healer at band 60 runs its
// ranking sims at healIterationScale times the DPS count on top of set
// completion and the verify-best guard, which took the five healers past
// the old five-minute ceiling on 2026-10-08 and had the nightly skip
// them all. Thirty minutes held until sim round 15 (heal rank rows, the 2.3
// heal profile): on 2026-11-04 Holy paladin, Holy priest and Restoration
// shaman were each killed at 30m while reconciling band 60, and the run lost
// every spec's picks. Forty-five minutes fits them while the -all run still
// ends inside bis.yml's 300-minute job (about 142 min for the other 25 specs).
// Eighty since 2026-11-05: the re-admitted items and raid enchants put the
// slowest healer near the old cap. Since 2026-11-12 bis.yml ranks one class
// per matrix leg (-specs), so the job budget is per class, not per night.
const specTimeout = 80 * time.Minute

// runAllSpecsIsolated runs specsToRank's list (the written specs, or the
// ones only names), one subprocess per spec, and reports which (if any)
// failed or hung - see run()'s own doc for why this is a subprocess loop
// and not an in-process one. execPath and timeout are run()'s own
// explicit dependencies threaded one level further (execPath is normally
// os.Args[0]; timeout is normally specTimeout) so a test can point both
// at a fast, scripted stand-in process instead of re-execing the real,
// slow ranking binary.
func runAllSpecsIsolated(execPath string, timeout time.Duration, repoRoot, activeBuild, outDir string, only []string, bandsFlag string, weightsIterations int, memProfile string) error {
	specs, err := specsToRank(repoRoot, only)
	if err != nil {
		return err
	}

	overallStart := time.Now()
	var failed []string
	for _, s := range specs {
		specStart := time.Now()
		if err := runSpecSubprocess(execPath, timeout, repoRoot, activeBuild, outDir, s, bandsFlag, weightsIterations, memProfile); err != nil {
			// -all is a nightly batch of independent units of work - a
			// mage bug returning no engine data this run genuinely
			// cannot rank should not cost every OTHER spec its BiS
			// list too (a real failure mode this lane's own -all dry
			// run hit: hunter-survival's reference stat, character.go's
			// referenceStatOverride doc). Log it, keep going, and fail
			// the whole run at the end if anything did not make it -
			// visible in CI, but never at the cost of the specs that
			// succeeded.
			log.Printf("leveling-bis: spec %s FAILED, skipping: %v", s, err)
			failed = append(failed, s)
			continue
		}
		log.Printf("leveling-bis: spec %s done in %.1fs", s, time.Since(specStart).Seconds())
	}
	log.Printf("leveling-bis: %d spec(s) attempted, %d failed, total run time %.1fs", len(specs), len(failed), time.Since(overallStart).Seconds())
	if len(failed) > 0 {
		return fmt.Errorf("%d of %d spec(s) failed: %s", len(failed), len(specs), strings.Join(failed, ", "))
	}
	return nil
}

// runSpecSubprocess re-execs execPath (run()'s own os.Args[0] - a real
// executable in both `go run` (go run builds one to a temp path first)
// and a built binary, so this works identically in dev and in `make
// bis`/the nightly workflow) for exactly one spec, forwarding its
// stdout/stderr live so the parent's log stays one continuous stream.
// -all is deliberately NOT forwarded (this call always names -spec),
// which is what keeps this from recursing.
func runSpecSubprocess(execPath string, timeout time.Duration, repoRoot, build, outDir, spec, bandsFlag string, weightsIterations int, memProfile string) error {
	ctx, cancel := context.WithTimeout(context.Background(), timeout)
	defer cancel()
	args := []string{
		"-repo-root", repoRoot,
		"-spec", spec,
		"-bands", bandsFlag,
		"-build", build,
		"-out", outDir,
		"-weights-iterations", strconv.Itoa(weightsIterations),
	}
	if memProfile != "" {
		args = append(args, "-memprofile", memProfile+"."+spec)
	}
	cmd := exec.CommandContext(ctx, execPath, args...)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	// The spec runs in its own process group so a timeout kills every
	// descendant, not just the direct child: a grandchild left holding
	// stdout kept CI's test binary waiting a full minute ("Test I/O
	// incomplete 1m0s after exiting"). WaitDelay bounds that wait for
	// anything the group kill still misses.
	cmd.SysProcAttr = &syscall.SysProcAttr{Setpgid: true}
	cmd.Cancel = func() error { return syscall.Kill(-cmd.Process.Pid, syscall.SIGKILL) }
	cmd.WaitDelay = 5 * time.Second
	err := cmd.Run()
	if ctx.Err() == context.DeadlineExceeded {
		return fmt.Errorf("spec %s did not finish within %s (killed) - the incident this lane's report documents; this is the safety net, not the fix", spec, timeout)
	}
	return err
}

// factionWork is one faction's own working state for one band, carried
// from the first half of runSpec's own per-faction loop (buildBandPool
// through rankTrinketSlot) to reconcileFactionTrinkets
// (faction_trinkets.go, this lane's brief bis-ranker-integrity-15) and
// on into the loop's second half (rankSlotWithEffects onward) - split
// into two passes so both factions' own trinket tournaments are
// finished, and reconcilable against each other, before either one's
// picks continue into the rest of the pipeline.
type factionWork struct {
	faction        string
	race           string
	pool           bandPool
	bySlot         map[string][]scored
	pickBySlot     map[string][]scored
	picks          map[string]slotPick
	trinketSeconds float64
}

// goodWeights is a band's trusted weights, kept for the next band's
// fallback (see runSpec's lastGood).
type goodWeights struct {
	weights              map[string]float64
	referenceDPSPerPoint float64
	band                 int
}

// talentLayout is enginetalents.Layout's own Reposition method,
// abstracted the same way engineRunner abstracts the real engine: a
// test supplies a layout matching its own synthetic talent ids
// (identityTalentLayout, testhelpers_test.go) instead of resolving,
// and validating every talent against, the real compiled engine.
type talentLayout interface {
	Reposition(trees []leveling.TalentTree, s string) (string, error)
}

// talentLayoutResolver resolves a class's talentLayout given the site
// repository root - runSpec's own explicit dependency for where that
// layout comes from, the same role engineRunner plays for where a sim
// result comes from.
type talentLayoutResolver func(repoRoot, class string) (talentLayout, error)

// resolveTalentLayout is run()'s production talentLayoutResolver: the
// compiled engine's own talent-string layout for class, read from its
// proto source under repoRoot/sim (sim/internal/enginetalents' own
// doc).
func resolveTalentLayout(repoRoot, class string) (talentLayout, error) {
	engineDir, err := enginetalents.SourceDir(filepath.Join(repoRoot, "sim"))
	if err != nil {
		return nil, err
	}
	layout, err := enginetalents.ForClass(engineDir, class)
	if err != nil {
		return nil, err
	}
	return layout, nil
}

// runSpec ranks one spec across every band and both factions and writes
// its two output files (json, md) under outDir.
func runSpec(runner engineRunner, repoRoot, buildDir, activeBuild, outDir, spec string, bands []int, weightsIterations int, resolveLayout talentLayoutResolver) error {
	return runSpecInStyle(runner, repoRoot, buildDir, activeBuild, outDir, spec, "", bands, weightsIterations, resolveLayout)
}

// runSpecInStyle is runSpec for one of the spec's playstyles (style.go); an
// empty style is runSpec itself.
func runSpecInStyle(runner engineRunner, repoRoot, buildDir, activeBuild, outDir, spec, style string, bands []int, weightsIterations int, resolveLayout talentLayoutResolver) error {
	specInfo, err := loadSpec(repoRoot, spec)
	if err != nil {
		return err
	}
	if specInfo, err = withPlaystyle(specInfo, style, bands); err != nil {
		return err
	}
	// The file stem and the rotation the ranking reads: the spec, or <spec>.<style>.
	reportName, rotationName := specInfo.reportName(), specInfo.rotationName()
	runner, healProfile, err := withHealerEngine(runner, repoRoot, specInfo)
	if err != nil {
		return err
	}
	raidPreset, err := resolveRaidPreset(repoRoot, specInfo)
	if err != nil {
		return fmt.Errorf("resolving the %s preset for %s: %w", presetRaid, spec, err)
	}
	if specInfo.RaidEnchants, err = loadRaidEnchants(repoRoot, specInfo); err != nil {
		return err
	}
	guide, err := loadGuideRaces(repoRoot, buildDir, specInfo.ClassSlug, specInfo.SpecSlug)
	if err != nil {
		return err
	}
	// The shared talent-truncation rule (sim/leveling, moved verbatim
	// out of sim/request/ladder.go by this lane): the guide's level-60
	// build, read by stable talent id, re-resolved against the
	// ACTIVE build's own trees so a talent the active build no longer
	// carries is dropped rather than silently misaligning every digit
	// after it (sim/leveling's own GuideTalentTargets doc explains why
	// - the same paladin build-drift finding sim/request/ladder_test.go
	// guards against). One read per spec, not per band: the trees and
	// targets do not change across bands, only how many points
	// LadderTalentString spends from them.
	// Both guide builds, read by stable talent id against the active
	// build's trees (raid_build.go): the leveling build for every leveling
	// band and the bare band 60, the raid build for the raid preset's
	// band 60 only. Each stamp is checked against the active build there.
	targets, err := loadPassTargets(repoRoot, activeBuild, specInfo)
	if err != nil {
		return err
	}
	activeTrees, err := leveling.LoadTalentTrees(repoRoot, activeBuild, specInfo.ClassSlug)
	if err != nil {
		return err
	}

	// engineLayout: the COMPILED engine's own talent string layout for
	// this class, by stable talent id (sim/internal/enginetalents' own
	// doc). The engine's proto was last regenerated from a client build
	// that is not always the site's active one - paladin and shaman
	// both drift - so every talent string this spec hands the engine
	// below is written in engineLayout's own field order, never
	// activeTrees' positional order directly. resolveLayout is an
	// explicit dependency (like runner, above) rather than a direct
	// enginetalents.SourceDir/ForClass call, so a test can supply a
	// layout for its own synthetic talent ids instead of the real
	// compiled engine's (testhelpers_test.go's identityTalentLayout).
	engineLayout, err := resolveLayout(repoRoot, specInfo.ClassSlug)
	if err != nil {
		return err
	}

	items, unconfirmed, missing, err := loadCandidates(buildDir, specInfo.ClassSlug)
	if err != nil {
		return err
	}
	for _, m := range missing {
		log.Printf("leveling-bis: %s: %s", spec, m)
	}
	// rating-units lane: items/<class>.json states hit/crit/dodge/
	// parry/block/defense as the RATING number the client's own
	// tooltip shows (ItemModType 31/32/12-15), but every weight
	// score() (score.go) dots a candidate's stats against was measured
	// by the weights sweep per SIM UNIT (percent) - the same unit
	// data/pipeline/simdb/ratings.py already divides item/enchant
	// stats into before they reach simdb.bin. Loaded once per spec run
	// (this build's own gametables/combatratings.txt level-60 row
	// never changes within a run) and applied to every candidate right
	// here, before any band's score() ever sees one, so every
	// downstream consumer of a candidate's Stats already agrees with
	// the engine's own units.
	ratingFactorsForBuild, err := loadRatingFactors(buildDir)
	if err != nil {
		return err
	}
	items = convertCandidateRatings(items, ratingFactorsForBuild)
	// This lane's brief, item 1: markNotInSimDB (data.go) reads this
	// build's own embedded item database once per spec, the same way
	// ratingFactorsForBuild just did - every candidate report.go can
	// ever publish as a final pick already carries the flag before any
	// band's own eligible()/pick()/tournament pass runs.
	items = markNotInSimDB(items)
	items = withEngineWeaponDamage(items, simdb.Weapon)
	// A tank is ranked on tank score, not damage (score_tank.go). The
	// memo (memo.go) answers every repeated sim from the first run of it.
	memo := newMemoRunner(roleRunner(runner, specInfo))
	runner = memo
	defer func() {
		hits, misses := memo.stats()
		log.Printf("leveling-bis: %s: sim memo: %d sims run, %d answered from memory", spec, misses, hits)
	}()
	// itemFactionRestriction: item id -> its own client-stated
	// faction_restriction, for correctedRepSource's general check
	// (data.go's own doc: a mined rep source's Side is wrong for a real
	// handful of WSG honored-tier items, and the item's own hard
	// restriction outranks it whenever they disagree).
	itemFactionRestriction := make(map[int]string, len(items))
	for _, c := range items {
		if c.FactionRestriction != "" {
			itemFactionRestriction[c.ID] = c.FactionRestriction
		}
	}
	lootIdx, questFloors, err := loadGatedLootIndex(repoRoot, buildDir, itemFactionRestriction, os.Stderr)
	if err != nil {
		return err
	}
	// 2026-09-28 quest-levels lane: resolve each candidate's REAL level
	// gate (quest min_level / crafted item-level proxy, not just the
	// item's own required_level, which a quest or crafted reward almost
	// always states as 0) once, before any band uses eligible().
	items = applyEffectiveRequiredLevels(items, lootIdx, questFloors)
	// Round 9: an item's own client reputation requirement holds every
	// source of it to that standing and side (reputation.go).
	lootIdx = applyItemReputations(lootIdx, items)

	// This lane's brief, item 5's second half: read once per spec (the
	// rotation does not change per band/faction) whether this spec's own
	// APL casts Backstab or Ambush anywhere - weapon_requirements.go's
	// own doc for why that, not a hand-maintained spec list, is what
	// decides whether main_hand/off_hand get restricted to daggers below.
	requiresDagger, err := aplRotationRequiresDagger(repoRoot, rotationName)
	if err != nil {
		return fmt.Errorf("checking %s's rotation for a dagger requirement: %w", spec, err)
	}

	// Caster sweep, bis-ranker-integrity-4 lane, item 2: read once per
	// spec, the same way requiresDagger is, whether this spec's own
	// rotation casts Shoot at all - score.go's own doc for why a
	// wand's flat DPS may only ever count for a spec whose rotation
	// actually fires it (mage/priest-shadow/warlock do; shaman-
	// elemental and druid-balance do not).
	castsShoot, err := aplRotationCastsShoot(repoRoot, rotationName)
	if err != nil {
		return fmt.Errorf("checking %s's rotation for a Shoot cast: %w", spec, err)
	}

	// This lane's brief (bis-ranker-integrity-10), item 3: read once
	// per spec, the same way requiresDagger/castsShoot are (the class's
	// weapon proficiency does not change per band/faction) - the
	// Go-side safety net so a data regression that puts an illegal
	// weapon subclass in <class>.json (a druid polearm, a rogue two-hand axe)
	// never reaches a published pick, whatever score() thinks of its
	// stats. weaponSubclassesSource is logged once so the nightly log
	// says whether this run read a published table or fell back to
	// weapon_requirements.go's own static one.
	setCat, err := loadSetCatalog(buildDir)
	if err != nil {
		return err
	}
	weaponSubclasses, weaponSubclassesSource, err := loadWeaponSubclasses(buildDir, specInfo.ClassSlug)
	if err != nil {
		return fmt.Errorf("loading %s's weapon proficiency: %w", specInfo.ClassSlug, err)
	}
	log.Printf("leveling-bis: %s: weapon proficiency source: %s", spec, weaponSubclassesSource)

	// The previous published report is read before this run can overwrite it:
	// a band keeps its published set when the new one does not beat it.
	incumbents, err := loadIncumbentSets(filepath.Join(buildDir, "bis", reportName+".json"))
	if err != nil {
		return err
	}

	factions := []factionRace{
		{"alliance", guide.AllianceRace},
		{"horde", guide.HordeRace},
	}
	racesByFaction := make(map[string][]string, len(factions))
	for _, f := range factions {
		if racesByFaction[f.name], err = request.LegalRaces(buildDir, specInfo.ClassSlug, f.name); err != nil {
			return err
		}
	}
	previous := map[string]map[string]slotPick{"alliance": nil, "horde": nil}
	// notInSimWarned: this lane's brief, item 1's last sentence - "log
	// every stripped id once per spec run at warning level so the
	// nightly log names them". A single id can carry a SimStatus of
	// notInSimReason on many bands/factions in this same spec run (the
	// same relic is often BiS at several levels in a row); this map
	// dedupes so the nightly log names each such id exactly once per
	// spec, not once per band+faction it happened to win in.
	notInSimWarned := make(map[int]bool)

	// anchorStat/anchorOK: this lane's brief (ranker-weights-anchor),
	// item 1/2 - the weight_stats row id normalizeScaleFactors
	// (weights.go) anchors this spec's published scale-factor table
	// to, resolved once per spec (primaryAnchorStat's own doc,
	// primary_stat.go) rather than once per band, since it never
	// varies by band. anchorOK is false only for a spec this command's
	// own primaryStatBySpec table has no entry for - unreachable in
	// production (TestPrimaryStatCoversEverySpec, primary_stat_test.go)
	// but handled the same way an absent primary row always is: an
	// empty anchorStat, which both normalizeScaleFactors and
	// primaryStatSignificanceCheck treat as "nothing to anchor on,
	// fall back to the pre-existing rule".
	anchorStat, anchorOK := primaryAnchorStat(specInfo)
	if !anchorOK {
		log.Printf("leveling-bis: %s: no primary_stat entry for this spec - scale factors fall back to the largest-significant-weight rule", spec)
		anchorStat = ""
	}

	var reports []bandReport
	// lastGood tracks, per pass (a raid pass never falls back to bare
	// weights), the most recent LOWER band whose own sweep measured its reference
	// stat positive beyond its own error - this lane's brief, item 1's
	// fallback: a band whose own sweep (even re-run at
	// weightsRetryIterationsFactor iterations) still cannot be trusted
	// ranks and verifies its picks against this band's weights instead
	// of an empty map, rather than publishing nine empty slots over a
	// noisy sweep (warlock-destruction band 60's own repro). Bands run
	// in ascending order (defaultBandsFlag's own doc), so "the nearest
	// lower band" is simply the last one stored.
	lastGood := map[string]goodWeights{}
	for _, band := range bands {
		// priorPicks is every faction's picks at the previous band, which
		// both passes of this band diff against; only the bare pass
		// advances it, so the raid pass at level 60 reads the same
		// previous band the bare one does.
		priorPicks := maps.Clone(previous)
		for _, pass := range stylePasses(specInfo, passesFor(specInfo, band, raidPreset)) {
			specInfo := pass.spec
			lg := lastGood[pass.name]
			// talents is the published band string, kept in the site's own
			// (active-build) layout - talentPoints and buildReport's own
			// "talents" field both read it unconverted, since that is the
			// layout the web planner decodes. engineTalents is the SAME
			// build, repositioned onto the compiled engine's own field
			// order (engineLayout, above) - every character this band
			// builds for the engine (ladderCh and every rank/verify/set
			// character below) is spent from engineTalents, never talents,
			// or paladin and shaman misread every talent at and after the
			// first talent whose tree position moved between the engine's
			// proto build and the active one (this lane's own brief).
			talents, engineTalents, err := bandTalentStrings(activeTrees, targets.forPass(pass.name), specInfo.TreeIndex, band, engineLayout, leveling.ForSpec(specInfo.Spec))
			if err != nil {
				return fmt.Errorf("band %d: %w", band, err)
			}
			talentPoints := talentPointsSpent(talents)

			weapon := ladderWeapon(items, band)
			ladderCh := ladderCharacter(guide.AllianceRace, specInfo.ClassSlug, band, engineTalents, weapon, ladderMeleeWeapons(items, band, specInfo.Spec)...)
			ladderCh = tankLadderCharacter(specInfo, items, band, ladderCh)

			weightsStart := time.Now()
			// Round 8: the band ranks by weights measured on a character
			// wearing its own first-pass set, not on the bare ladder
			// character (geared_weights.go).
			measured, err := gearedBandWeights(runner, specInfo, band, weightsIterations, anchorStat, ladderCh,
				func(w map[string]float64, referenceDPSPerPoint float64) []api.GearSlot {
					wandCredit := 0.0
					if castsShoot {
						wandCredit = fullWandScorePerDPS(referenceDPSPerPoint)
					}
					first := pickBand(items, lootIdx, specInfo, band, factions[0].name, w, wandCredit, weaponSubclasses, requiresDagger)
					return buildGear(clearTrinketPlaceholders(first.picks))
				})
			if err != nil {
				return err
			}
			wreq, wresult, referenceDPSPerPoint, weightsReason, weightsLowConfidence := measured.request, measured.result, measured.referenceDPSPerPoint, measured.reason, measured.lowConfidence
			// weightsSeconds covers the whole band, including either
			// retry above when one ran - a single per-band number, the
			// same field buildReport has always taken one of.
			weightsSeconds := time.Since(weightsStart).Seconds()
			// buildBandPool/score() only ever need the plain number (a
			// candidate's stats dotted against it), and only for a weight
			// this command's own significance bar trusts -- effectiveWeights
			// (weights.go) zeros the rest, so an insignificant (possibly
			// negative) weight cannot move a ranking. wresult itself (with
			// Error and Insignificant) still rides through to buildReport
			// unchanged, so the published JSON keeps publishing what
			// isWeightSignificant says about each one instead of a bare,
			// unqualified number.
			weights := effectiveWeights(wresult)
			bandReferenceDPSPerPoint := referenceDPSPerPoint
			if weightsReason != "" {
				if lg.weights != nil {
					// The fallback half of the guard: rank and verify this
					// band's picks against the nearest lower band's own
					// trusted weights instead of an empty map, and say
					// exactly that in the published weights_reason - an
					// empty slot is only ever published when no candidate
					// exists, never because a sweep was noisy (this lane's
					// brief).
					weights = lg.weights
					bandReferenceDPSPerPoint = lg.referenceDPSPerPoint
					weightsReason = fallbackWeightsReason(specInfo.ReferenceStat, wresult, referenceDPSPerPoint, band, lg.band)
				} else {
					// No earlier band to fall back to (this is the lowest
					// band run, or every band so far has been untrustworthy)
					// - the whole sweep is untrustworthy (see
					// referenceMeasurementReason's own doc) and nothing it
					// measured may rank an item or convert a wand's flat
					// DPS into score units for this band, so both feeds a
					// corrupted reference could poison are cleared the
					// same way an unmeasured band always reads: no weight,
					// no reference to convert against.
					weights = map[string]float64{}
					bandReferenceDPSPerPoint = 0
				}
				log.Printf("leveling-bis: %s band %d: %s", spec, band, weightsReason)
			} else {
				lastGood[pass.name] = goodWeights{weights: weights, referenceDPSPerPoint: bandReferenceDPSPerPoint, band: band}
			}
			log.Printf("leveling-bis: %s band %d weights (%.1fs): %s", spec, band, weightsSeconds, formatWeights(specInfo.WeightStats, wresult))

			// Round 8: a band ranked by a geared sweep is ranked by the
			// ladder sweep too, start to finish, and each faction publishes
			// the better verified set (band_pipeline.go chooseRun).
			ranker := bandRanker{
				runner: runner, spec: specInfo, pass: pass.name, band: band, talents: engineTalents,
				items: items, lootIdx: lootIdx, weaponSubclasses: weaponSubclasses,
				requiresDagger: requiresDagger, castsShoot: castsShoot, setCat: setCat, factions: factions,
			}
			variants := []rankingWeights{{
				label: "geared", request: wreq, result: wresult, weights: weights,
				referenceDPSPerPoint: bandReferenceDPSPerPoint, reason: weightsReason, lowConfidence: weightsLowConfidence,
			}}
			if measured.ladder == nil {
				variants[0].label = "ladder"
			} else {
				l := measured.ladder
				variants = append(variants, rankingWeights{
					label: "ladder", request: l.request, result: l.result, weights: effectiveWeights(l.result),
					referenceDPSPerPoint: l.referenceDPSPerPoint, reason: l.reason, lowConfidence: l.lowConfidence,
				})
			}
			rankStart := time.Now()
			runs := make([]map[string]*factionRun, len(variants))
			if err := forEach(len(variants), runsConcurrently(runner), func(i int) error {
				var rankErr error
				runs[i], rankErr = ranker.rank(variants[i])
				return rankErr
			}); err != nil {
				return err
			}
			log.Printf("leveling-bis: %s band %d %s: ranked under %d weight set(s) in %.1fs", spec, band, pass.name, len(variants), time.Since(rankStart).Seconds())

			for _, f := range factions {
				chosen := 0
				if len(runs) > 1 {
					finals := make([]map[string]slotPick, len(runs))
					for i := range runs {
						finals[i] = runs[i][f.name].verified.picks
					}
					var scores []float64
					if chosen, scores, err = chooseRun(runner, specInfo, f.race, band, engineTalents, finals); err != nil {
						return fmt.Errorf("band %d %s: %w", band, f.name, err)
					}
					log.Printf("leveling-bis: %s band %d %s %s: publishing the %s weights' set (geared %.1f, ladder %.1f)", spec, band, f.name, pass.name, variants[chosen].label, scores[0], scores[1])
				}
				run, v := runs[chosen][f.name], variants[chosen]
				wreq, wresult, bandReferenceDPSPerPoint, weightsReason, weightsLowConfidence := v.request, v.result, v.referenceDPSPerPoint, v.reason, v.lowConfidence
				pool, bySlot, pickBySlot := run.pool, run.bySlot, run.pickBySlot
				trinketSeconds, effectSeconds := run.trinketSeconds, run.effectSeconds
				verified, considered, heldUnconfirmed := run.verified, run.considered, run.heldUnconfirmed
				verifyStart := time.Now()
				incumbentGear := incumbents[incumbentKey{Band: band, Preset: pass.name, Faction: f.name}]
				if incumbent, ok := incumbentPicks(incumbentGear, verified.picks, pickBySlot); ok {
					considered = append(considered, consideredSet{Label: consideredIncumbent, Picks: incumbent})
				} else if len(incumbentGear) > 0 {
					log.Printf("leveling-bis: %s band %d %s %s: the previous published set is not reproducible on this run's pools; the guard cannot compare it", spec, band, f.name, pass.name)
				}
				var kept *keptAlternative
				verified, kept, err = keepVerifyBest(runner, specInfo, f.race, specInfo.ClassSlug, band, engineTalents, verified, considered)
				if err != nil {
					return fmt.Errorf("band %d %s: %w", band, f.name, err)
				}
				if kept != nil {
					log.Printf("leveling-bis: %s band %d %s %s: kept %s (%.1f +/- %.1f beats the final set's %.1f +/- %.1f; differs in %v)", spec, band, f.name, pass.name, kept.Kept, kept.KeptScore, kept.KeptError, kept.NewScore, kept.NewError, kept.DifferingSlots)
				}
				picks, swaps, verifyErrors := verified.picks, verified.swaps, verified.errors
				setDPS, setDPSError, err := measureFinalSet(runner, specInfo, f.race, band, engineTalents, picks)
				if err != nil {
					return fmt.Errorf("band %d %s: measuring the final set at %d iterations: %w", band, f.name, finalSetIterations, err)
				}
				// The race sweep: the final set on every race the class can be
				// in this faction, at the published figure's count and seed
				// (the guide race's own run is the one just measured).
				sweep, err := sweepRaces(runner, specInfo, f.race, racesByFaction[f.name], band, engineTalents, buildGear(picks), finalSetIterations, verifySeed)
				if err != nil {
					return fmt.Errorf("band %d %s: %w", band, f.name, err)
				}
				log.Printf("leveling-bis: %s band %d %s %s: race sweep: %s", spec, band, f.name, pass.name, formatRaceSweep(sweep))
				for _, e := range verifyErrors {
					log.Printf("leveling-bis: %s band %d %s: could not verify %s", spec, band, f.name, e)
				}
				verifySeconds := run.verifySeconds + time.Since(verifyStart).Seconds()

				report := buildReport(specInfo, band, f.name, f.race, talents, talentPoints, wresult, specInfo.WeightStats, picks, setDPS, swaps, pool.NoSource, priorPicks[f.name], weightsSeconds, verifySeconds, verifyErrors, pool.Coverage, bySlot, bandReferenceDPSPerPoint, weightsReason)
				// This lane's brief (ranker-weights-anchor), item 3:
				// weights_low_confidence is this band's own flag (set
				// above, once per band, before the faction loop) - not
				// per-faction data, but published on every faction's own
				// report the same way every other band-level field here is.
				report.WeightsLowConfidence = weightsLowConfidence
				report.Preset = pass.name
				report.Style = specInfo.Playstyle
				report.UnconfirmedWithinErrorHeld = heldUnconfirmed
				report.KeptAlternative = kept
				report.SetDPSError = setDPSError
				report.RaceSweep = &sweep
				report.Slots = withEnchantIDs(specInfo, report.Slots)
				report.Slots = withSourceKindPicks(report.Slots, sourceFilterInputs{Spec: specInfo.Spec, Picks: picks, PickBySlot: pickBySlot, ReferenceDPSPerPoint: bandReferenceDPSPerPoint})
				filtered, filterNotes := measureFilteredSets(runner, filteredSetInputs{Spec: specInfo, Race: f.race, Band: band, Talents: engineTalents, Picks: picks, PickBySlot: pickBySlot, SetDPS: setDPS, SetDPSError: setDPSError})
				report.FilteredSetDPS = filtered
				for _, note := range filterNotes {
					log.Printf("leveling-bis: %s band %d %s %s: %s", spec, band, f.name, pass.name, note)
				}
				// "No primary stat ever published as 'not significant'"
				// (this lane's brief, item 3) - clears Insignificant on
				// exactly the anchor row, on an otherwise-trustworthy band
				// (see forceAnchorRowSignificant's own doc for why an
				// already-untrustworthy band is excluded). Must run before
				// normalizeScaleFactors below, which trusts this flag when
				// deciding whether the anchor row is even usable as a
				// divisor.
				report.Weights = forceAnchorRowSignificant(report.Weights, anchorStat, weightsReason)
				// This lane's brief, item 3: what the site publishes is per
				// RATING point (what the item's own tooltip shows), not per
				// sim unit (percent) - publishWeightRatingUnits (report.go)
				// converts exactly the rating-family rows, keeping the raw
				// sim-unit weight under weight_per_percent. Applied here,
				// once per band+faction, rather than inside buildReport
				// itself - see that function's own doc for why.
				report.Weights = publishWeightRatingUnits(report.Weights, ratingFactorsForBuild)
				// This lane's brief (bis-weights-simc, extended by
				// ranker-weights-anchor): republish the same rows again,
				// this time in the SimulationCraft/Pawn-familiar
				// scale-factor convention (per point, normalized to the
				// spec's own PRIMARY stat = 1.00, anchorStat) - see
				// normalizeScaleFactors' own doc (weights.go) for why this
				// runs after, not instead of, publishWeightRatingUnits
				// above (it needs the already-converted per-rating-point
				// Weight, not the raw per-percent one).
				report.Weights, report.ScaleReferenceStat = normalizeScaleFactors(report.Weights, report.ReferenceDPSPerPoint, anchorStat)
				// Owner correction, 2026-09-30, after player review: haste
				// is not a table row on the site's own weight rail any
				// more, only a one-line caption built from this one number
				// - see bandReport.HasteScaleFactor's own doc.
				report.HasteScaleFactor = hasteScaleFactorFromRows(report.Weights, report.ScaleReferenceStat)
				// Owner correction, 2026-09-30, after the caption's own
				// doubled-suffix bug was found on screenshot review: a
				// plain inventory check (does this band's own eligible
				// pool carry a haste stat at all), independent of whether
				// the sweep's own sample happened to land significant -
				// see bandReport.HasteOnItems' own doc.
				report.HasteOnItems = bandHasHasteCandidate(pool.Scored, pool.NoSource)
				// hit_to_cap and expertise_to_cap: where the published set
				// stands against the miss table (hitToCap's own doc), on
				// this faction's race - never the weights sweep's own
				// character, whose first-pass gear and race the page does
				// not show.
				profile, err := runner.HitProfileFor(publishedSetRequest(wreq, f.race, picks))
				if err != nil {
					return fmt.Errorf("band %d hit profile: %w", band, err)
				}
				report.HitToCap = reportHitToCap(hitToCapFor(specInfo.Spec, profile))
				report.ExpertiseToCap = expertiseToCapFor(specInfo.Spec, profile)
				if err := annotateTankBand(runner, specInfo, f.race, band, engineTalents, picks, &report); err != nil {
					return fmt.Errorf("band %d %s tank figures: %w", band, f.name, err)
				}
				if err := attachHealerFields(&report, runner, specInfo, f.race, specInfo.ClassSlug, band, engineTalents, picks); err != nil {
					return fmt.Errorf("band %d %s: %w", band, f.name, err)
				}
				reports = append(reports, report)
				if pass.name == presetBare {
					previous[f.name] = picks
				}

				// This lane's brief, item 1's last sentence: name every id
				// this band published with SimStatus "not_in_sim" once per
				// spec run, at warning level, so the nightly log tells the
				// Python data lane exactly which ids its own simdb.bin
				// rebuild needs to carry a row for (report.go's own
				// SimStatus/SetDPSPartial doc has the full reasoning).
				for _, row := range report.Slots {
					if row.SimStatus != notInSimReason || notInSimWarned[row.ItemID] {
						continue
					}
					notInSimWarned[row.ItemID] = true
					log.Printf("leveling-bis: %s: WARNING item %d (%s) is not in this build's simdb.bin (simdb.Known false) - stripped by simdb.Attach's UnequipUnknown before every sim, published score-decided with sim_status=not_in_sim", spec, row.ItemID, row.ItemName)
				}

				// This is the per-spec/band/faction breakdown the controller
				// asked for after the memory incident: weights (once per
				// band, logged above), trinket-rank and verify seconds
				// separately per faction, so a slow band/spec is visible
				// without re-deriving it from timestamps.
				log.Printf("leveling-bis: %s band %d %s: set DPS %.1f, trinket-rank %.1fs, effect-rank+set-completion %.1fs, verify %.1fs, %d no-source, %d cross-class set item(s) excluded, %d weapon candidate(s) with no dps (lane data-weapons' gap), %d rare-spawn drop(s) given way (%s), %d verify errors", spec, band, f.name, setDPS, trinketSeconds, effectSeconds, verifySeconds, len(pool.NoSource), len(pool.CrossClassSet), len(pool.NoDPSWeapon), pool.RareSpawnSkipped, rareSpawnSlotSummary(pool.Coverage), len(verifyErrors))
				// lane rank-guardrails, guardrail A: one line per band+faction
				// naming how much of the slot table a reader is actually
				// looking at versus how much the ranker could see at all -
				// the same coverage the published JSON's own Coverage field
				// carries (report.go's coverageSummary), so a nightly log
				// reader sees the honesty gap without opening the JSON.
				log.Printf("leveling-bis: %s band %d %s: coverage %s", spec, band, f.name, coverageSummary(pool.Coverage))
			}
		}
	}

	if err := requireBandsMatchGuide(repoRoot, buildDir, activeBuild, specInfo, reports); err != nil {
		return err
	}
	jsonPath := filepath.Join(outDir, reportName+".json")
	presets := map[string]request.ResolvedPreset{presetRaid: raidPreset}
	if err := writeSpecReport(jsonPath, spec, activeBuild, reports, presets, withHealProfile(healProfile), withRunConditions(rankerRunConditions(specInfo, weightsIterations))); err != nil {
		return fmt.Errorf("writing %s: %w", jsonPath, err)
	}
	mdPath := filepath.Join(outDir, reportName+".md")
	if err := writeMarkdown(mdPath, specInfo, reports); err != nil {
		return fmt.Errorf("writing %s: %w", mdPath, err)
	}
	log.Printf("leveling-bis: wrote %s and %s (%d client_unconfirmed item(s) excluded before ranking)", jsonPath, mdPath, unconfirmed)
	return nil
}

// formatWeights renders the log line a nightly run's own console shows
// per band: every weight with its ± error, and "not significant" for
// one report.go's isWeightSignificant would grey out on the page - so
// a reader watching the run does not have to open the JSON to see the
// same honesty the page shows.
func formatWeights(order []string, weights map[string]api.StatWeight) string {
	parts := make([]string, len(order))
	for i, id := range order {
		w := weights[id]
		if !isWeightSignificant(w) {
			parts[i] = fmt.Sprintf("%s=not significant (%.3f ± %.3f)", id, w.Weight, w.Error)
			continue
		}
		parts[i] = fmt.Sprintf("%s=%.3f ± %.3f", id, w.Weight, w.Error)
	}
	return strings.Join(parts, ", ")
}

// talentPointsSpent sums a leveling.LadderTalentString result's own
// digits rather than recomputing level-9: LadderTalentString may spend
// fewer points than the budget allows (its own doc: "If the guide
// build itself spends fewer than level-9 points... the remainder is
// left unspent") - reading the count back off the string it actually
// produced reports what was truly spent, with no second formula that
// could drift from the first.
// bandTalentStrings is one band's talent build in both layouts this
// pipeline needs: site - the published band `talents` field, in the
// active build's own (tier, column) order, truncated to this band's
// points - and engine - the SAME points, repositioned onto the
// compiled engine's own field order (sim/internal/enginetalents' own
// doc) so a character this pipeline hands the engine reads correctly
// even for a class (paladin, shaman - this lane's own brief) whose
// tree shape moved between the engine's proto build and the active
// one. Every rank/verify/set/weights character this pipeline builds
// must be spent from engine, never site; pulling the pairing out of
// the band loop into its own function gives a test one place to pin
// that invariant for a real class the two layouts are known to
// differ on, rather than trusting every call site to keep passing the
// right one of the two strings by hand.
func bandTalentStrings(activeTrees []leveling.TalentTree, targets map[int]int, treeIndex, band int, layout talentLayout, opts ...leveling.LadderOption) (site, engine string, err error) {
	site = leveling.LadderTalentString(activeTrees, targets, treeIndex, band, opts...)
	engine, err = layout.Reposition(activeTrees, site)
	if err != nil {
		return "", "", fmt.Errorf("converting talents to the engine's own layout: %w", err)
	}
	return site, engine, nil
}

func talentPointsSpent(talents string) int {
	total := 0
	for _, r := range talents {
		if r >= '0' && r <= '9' {
			total += int(r - '0')
		}
	}
	return total
}

func parseBands(s string) ([]int, error) {
	parts := strings.Split(s, ",")
	out := make([]int, 0, len(parts))
	for _, p := range parts {
		n, err := strconv.Atoi(strings.TrimSpace(p))
		if err != nil {
			return nil, fmt.Errorf("-bands: %q is not a number: %w", p, err)
		}
		out = append(out, n)
	}
	return out, nil
}

// writeHeapProfile writes a pprof heap snapshot to path - `go tool
// pprof -top <path>` afterward ranks what is still reachable when the
// process exits (deferred from run(), so this fires on both a clean
// finish and the early return -all's per-spec failure path can still
// take). It is diagnostic only: nightly runs do not pass -memprofile,
// and a failure to write one is logged, not fatal - losing a profile
// should never be why an otherwise-successful ranking run reports
// itself as failed.
func writeHeapProfile(path string) {
	f, err := os.Create(path)
	if err != nil {
		log.Printf("leveling-bis: -memprofile: creating %s: %v", path, err)
		return
	}
	defer f.Close()
	runtime.GC()
	if err := pprof.WriteHeapProfile(f); err != nil {
		log.Printf("leveling-bis: -memprofile: writing %s: %v", path, err)
	}
}
