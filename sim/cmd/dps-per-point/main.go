// Command dps-per-point measures, for each spec, the damage per second
// (healing per second for a healer) one more point of the spec's
// reference stat is worth, and writes it to
// data/builds/<active build>/dps-per-point.json:
//
//	{ "warrior-arms": { "reference": "attack_power", "dps": 0.2222, "healing": false,
//	    "weapon_dps": 3.1536, "hands": { ... } }, ... }
//
// The data pipeline reads that file into Data.lua's dpsPerPoint
// (docs/contracts/addon-v2.md, contract 1); the addon's Progress
// multiplies a score delta, which is in reference-stat points, by it to
// say "+12 DPS".
//
// Every sweep also weighs the weapon the reference stat swings (the main
// hand, or the ranged weapon for a ranged-attack-power spec) as the
// engine's own weapon-DPS pseudo stat, so "weapon_dps" is the measured
// DPS one more point of that weapon's damage per second is worth (task
// L1.5): the addon no longer has to assume 14 attack power per weapon DPS
// at the level-60 rate. A melee attack-power spec whose class picks both
// hand types also carries "hands" (hands.go), measured on the raid build
// wearing the level 60 bare BiS set, the class kit and no preset.
//
// The figure is the stat-weights sweep's own raw derivative before it is
// normalised (sim/adapter.Weights divides every weight by exactly this
// number): one weights run per spec that weighs only the reference stat,
// on the level-60 character the raid preset's BiS band wears - the
// spec's raid build (data/curated/raid-builds.json), that band's gear
// and race, the class kit and the raid preset's buffs and consumables,
// against a level-63 target of no creature type. A healer is swept over
// the curated heal profile and reads the engine's healing table.
//
// A tank's reference stat is stamina, which does no damage, so tanks get
// no entry; neither does a spec whose figure is not positive beyond its
// own standard error. A spec with no entry is the addon's cue to fall
// back to "score" units.
//
//	go run ./cmd/dps-per-point -repo-root .. [-specs warrior-arms,priest-holy]
//
// -specs measures only the named specs; the run is merged into the
// existing file spec by spec, so a partial run never drops another spec's
// figure.
package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"log"
	"math"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/sim/api"
	"github.com/jhunthrop/foreversixty/sim/enginever"
	"github.com/jhunthrop/foreversixty/sim/internal/enginetalents"
	"github.com/jhunthrop/foreversixty/sim/internal/inproc"
	"github.com/jhunthrop/foreversixty/sim/internal/simdb"
	"github.com/jhunthrop/foreversixty/sim/internal/statid"
	"github.com/jhunthrop/foreversixty/sim/leveling"
	"github.com/jhunthrop/foreversixty/sim/raidbuilds"
	"github.com/jhunthrop/foreversixty/sim/request"
	"github.com/jhunthrop/foreversixty/sim/specs"
	"github.com/wowsims/classic/sim/core"
	"github.com/wowsims/classic/sim/core/proto"
)

const (
	// level is the raid character's level (the raid build is a level-60
	// build) and the bis band its gear comes from.
	level = 60
	// bandFaction is whose raid band supplies the gear and race. Both
	// factions' raid bands wear the same set; the racial difference in a
	// per-point derivative is far below its own error.
	bandFaction = "alliance"
	// healingReference is the reference stat that makes a spec a healer
	// for this file: its figure is healing per second.
	healingReference = "healing_power"
	tankRole         = "tank"
	// decimals is how finely the file states a figure; the sweep's own
	// error is larger than the last kept digit.
	decimals = 4
	// healIterationScale multiplies a healer's sweep: effective healing
	// against the heal profile's fake raid is far noisier per point than
	// damage against a dummy (priest-holy measured 0.32 ± 0.14 at the
	// damage specs' 500 iterations, 0.31 ± 0.05 at 8x).
	healIterationScale = 8
	// barePreset is the bis/<spec>.json band the hands are measured on.
	barePreset = request.BarePreset
)

// entry is one spec's figure as dps-per-point.json carries it.
type entry struct {
	Reference string  `json:"reference"`
	DPS       float64 `json:"dps"`
	Healing   bool    `json:"healing"`
	// WeaponDPS is the DPS (HPS for a healer) one more point of the swung
	// weapon's damage per second is worth on the level-60 raid character;
	// 0 when the spec does not swing it (a caster, a healer).
	WeaponDPS float64 `json:"weapon_dps"`
	// Hands is the two hand types measured apart (hands.go), for a melee
	// attack-power spec whose class picks both; nil otherwise.
	Hands *handsEntry `json:"hands,omitempty"`
}

// measurement is one sweep's figures: the reference stat's raw
// per-point derivative and the swung weapon's per-weapon-DPS derivative,
// each with its standard error, and the off hand's when the character
// holds one (hands.go).
type measurement struct {
	PerPoint, StdErr    float64
	Weapon, WeaponErr   float64
	OffHand, OffHandErr float64
}

// weaponPseudoStat is the weapon a spec's reference stat swings: the
// ranged weapon for a ranged-attack-power spec, the main hand for every
// other (a caster's or a healer's measures zero, which is the point).
func weaponPseudoStat(spec specs.Spec) proto.PseudoStat {
	if spec.ReferenceStat == "ranged_attack_power" {
		return proto.PseudoStat_PseudoStatRangedDps
	}
	return proto.PseudoStat_PseudoStatMainHandDps
}

// trustedWeapon is the weapon term when it is positive beyond its own
// error, else 0: a term inside its error is noise, not a number. A feral
// druid keeps its term: in Forever a form swings at the equipped weapon's
// DPS (Blizzard's druid deep dive, 2026-09-30).
func trustedWeapon(m measurement) float64 {
	if m.Weapon > m.WeaponErr {
		return m.Weapon
	}
	return 0
}

func main() {
	if err := run(os.Args[1:]); err != nil {
		log.Fatal(err)
	}
}

func run(args []string) error {
	fs := flag.NewFlagSet("dps-per-point", flag.ContinueOnError)
	repoRoot := fs.String("repo-root", ".", "the site repository root")
	only := fs.String("specs", "", "comma-separated spec keys to measure (default: every spec)")
	iterations := fs.Int("iterations", 500, "iterations per sweep direction, before api.WeightsIterationsFactor")
	seed := fs.Int64("seed", 7, "random seed for every sweep")
	if err := fs.Parse(args); err != nil {
		return err
	}
	active, err := leveling.ReadActiveBuild(*repoRoot)
	if err != nil {
		return err
	}
	picked, err := pickSpecs(*only)
	if err != nil {
		return err
	}
	profile, err := request.LoadHealProfile(filepath.Join(*repoRoot, "data", "curated", "heal-profile.json"))
	if err != nil {
		return err
	}
	characterFor := func(spec specs.Spec) (api.CharacterSpec, error) {
		return raidCharacter(*repoRoot, active, spec)
	}
	presetFor := func(spec specs.Spec) (*request.ResolvedPreset, error) {
		return request.ResolveFromFile(filepath.Join(*repoRoot, "data", "curated", "presets.json"), request.RaidPreset, spec)
	}
	m := engine{profile: profile}
	got, skipped := measureAll(picked, characterFor, presetFor, m, *iterations, *seed)
	bareCharacterFor := func(spec specs.Spec) (api.CharacterSpec, error) {
		return levelCharacter(*repoRoot, active, spec, barePreset)
	}
	refsFor := func(spec specs.Spec) (handRefs, bool, error) {
		return handRefsFor(filepath.Join(*repoRoot, "data", "builds", active), spec, level)
	}
	got, handsSkipped := addHands(got, picked, bareCharacterFor, refsFor, m, *iterations, *seed)
	for _, s := range append(skipped, handsSkipped...) {
		log.Printf("dps-per-point: %s", s)
	}
	path := filepath.Join(*repoRoot, "data", "builds", active, "dps-per-point.json")
	if err := writeMerged(path, got); err != nil {
		return err
	}
	fmt.Println(path)
	return nil
}

func pickSpecs(only string) ([]specs.Spec, error) {
	if only == "" {
		return specs.All, nil
	}
	var out []specs.Spec
	for _, key := range strings.Split(only, ",") {
		spec, ok := specs.ByKey[strings.TrimSpace(key)]
		if !ok {
			return nil, fmt.Errorf("no spec %q in sim/specs", key)
		}
		out = append(out, spec)
	}
	return out, nil
}

// measured is false for a tank: stamina, its reference, does no damage.
func measured(spec specs.Spec) bool { return spec.Role != tankRole }

// healing is true when the spec's reference stat is a healing stat, so
// its figure is healing per second.
func healing(spec specs.Spec) bool { return spec.ReferenceStat == healingReference }

// measurer is the engine: the reference stat's and the swung weapons' raw
// derivatives, with their standard errors, for one weights request, and a
// plain run's DPS for one request that weighs nothing.
type measurer interface {
	Measure(spec specs.Spec, req api.SimRequest) (measurement, error)
	Plain(spec specs.Spec, req api.SimRequest) (api.Estimate, error)
}

type characterFunc func(specs.Spec) (api.CharacterSpec, error)

type presetFunc func(specs.Spec) (*request.ResolvedPreset, error)

// measureAll measures every picked spec, returning the trusted figures
// and one line per spec left out, saying why.
func measureAll(picked []specs.Spec, characterFor characterFunc, presetFor presetFunc, m measurer, iterations int, seed int64) (map[string]entry, []string) {
	out := map[string]entry{}
	var skipped []string
	for _, spec := range picked {
		if !measured(spec) {
			skipped = append(skipped, fmt.Sprintf("%s: a tank's reference stat (%s) does no damage; no entry", spec.Spec, spec.ReferenceStat))
			continue
		}
		start := time.Now()
		ch, err := characterFor(spec)
		if err != nil {
			skipped = append(skipped, fmt.Sprintf("%s: %v", spec.Spec, err))
			continue
		}
		var preset *request.ResolvedPreset
		if presetFor != nil {
			if preset, err = presetFor(spec); err != nil {
				skipped = append(skipped, fmt.Sprintf("%s: resolving the raid preset: %v", spec.Spec, err))
				continue
			}
		}
		got, err := m.Measure(spec, weightsRequest(spec, ch, preset, iterations, seed))
		if err != nil {
			skipped = append(skipped, fmt.Sprintf("%s: %v", spec.Spec, err))
			continue
		}
		if got.PerPoint <= got.StdErr {
			skipped = append(skipped, fmt.Sprintf("%s: %s measured %.4f ± %.4f per point, not positive beyond its own error; no entry", spec.Spec, spec.ReferenceStat, got.PerPoint, got.StdErr))
			continue
		}
		log.Printf("dps-per-point: %s: %.4f ± %.4f per %s, %.4f ± %.4f per weapon DPS, in %s", spec.Spec, got.PerPoint, got.StdErr, spec.ReferenceStat, got.Weapon, got.WeaponErr, time.Since(start).Round(time.Second))
		out[spec.Spec] = entry{Reference: spec.ReferenceStat, DPS: got.PerPoint, Healing: healing(spec), WeaponDPS: trustedWeapon(got)}
	}
	return out, skipped
}

// handRefsFunc is handRefsFor over the active build at level 60.
type handRefsFunc func(spec specs.Spec) (handRefs, bool, error)

// addHands is got with each melee attack-power spec's hands (measureHands)
// added, measured on characterFor's character wherever its class picks both
// hand types, and one line per spec whose hands were tried and failed.
func addHands(got map[string]entry, picked []specs.Spec, characterFor characterFunc, refsFor handRefsFunc, m measurer, iterations int, seed int64) (map[string]entry, []string) {
	out := make(map[string]entry, len(got))
	for k, v := range got {
		out[k] = v
	}
	var skipped []string
	for _, spec := range picked {
		e, ok := out[spec.Spec]
		if !ok || !measuresHands(spec) {
			continue
		}
		hands, why := handsFor(spec, characterFor, refsFor, m, iterations, seed)
		if why != "" {
			skipped = append(skipped, why)
		}
		e.Hands = hands
		out[spec.Spec] = e
	}
	return out, skipped
}

// handsFor is spec's hands (measureHands), nil where none are measured, and
// why not when it tried and failed.
func handsFor(spec specs.Spec, characterFor characterFunc, refsFor handRefsFunc, m measurer, iterations int, seed int64) (*handsEntry, string) {
	refs, ok, err := refsFor(spec)
	if err != nil {
		return nil, fmt.Sprintf("%s hands: %v", spec.Spec, err)
	}
	if !ok {
		return nil, ""
	}
	ch, err := characterFor(spec)
	if err != nil {
		return nil, fmt.Sprintf("%s hands: %v", spec.Spec, err)
	}
	hands, err := measureHands(spec, ch, refs, m, iterations, seed)
	if err != nil {
		return nil, fmt.Sprintf("%s hands: %v", spec.Spec, err)
	}
	log.Printf("dps-per-point: %s hands: two-hander %.4f, pair %.4f + %.4f per weapon DPS, gap %.1f ± %.1f DPS", spec.Spec, hands.TwoHand, hands.MainHand, hands.OffHand, hands.Gap, hands.GapError)
	return hands, ""
}

// weightsRequest is the sweep for one spec: only the reference stat is
// weighed (its derivative does not depend on which other stats are
// swept beside it, and one stat is a third of the cost of six), on ch
// wearing the class kit and, when preset is not nil, the preset's
// buffs and consumables.
func weightsRequest(spec specs.Spec, ch api.CharacterSpec, preset *request.ResolvedPreset, iterations int, seed int64) api.SimRequest {
	buffs, consumes := leveling.KitBuffs(spec.Spec, ch.Level), leveling.KitConsumes(spec.Spec, ch.Level)
	// The request names its preset, so its rank choices are that
	// preset's: with none, a level-60 band would take the raid's
	// (request.PublishedPreset) on the bare band's gear.
	rankPreset := barePreset
	if preset != nil {
		buffs, consumes = preset.Layer(buffs, consumes)
		rankPreset = request.RaidPreset
	}
	ch.Buffs, ch.Consumes = buffs, consumes
	if leveling.NoMeleeAutoAttackSpecs[spec.Spec] {
		ch.DistanceFromTarget = leveling.CasterDistanceFromTarget
	}
	encounter := leveling.RankerEncounter()
	if healing(spec) {
		iterations *= healIterationScale
	}
	return api.SimRequest{
		EngineVersion: enginever.Version,
		Spec:          spec.Spec,
		Preset:        rankPreset,
		Source:        api.CharacterSource{Kind: api.SourceBuild},
		Character:     ch,
		Encounter:     encounter,
		Iterations:    iterations,
		RandomSeed:    seed,
		Weights:       &api.WeightsSpec{Stats: []string{spec.ReferenceStat}, Reference: spec.ReferenceStat},
	}
}

// raidBuildDigits is spec's default raid build (raidbuilds.DefaultBuild)
// as its three trees' digit strings, after checking its stamp names the
// active client build.
func raidBuildDigits(repoRoot, active, spec string) ([3]string, error) {
	code, err := raidbuilds.DefaultBuild(repoRoot, spec)
	if err != nil {
		return [3]string{}, err
	}
	stamp, digits, err := leveling.ParseBuildCode(code)
	if err != nil {
		return [3]string{}, fmt.Errorf("raid-builds.json %s: %w", spec, err)
	}
	if err := leveling.RequireBuildMatchesActive(stamp, active); err != nil {
		return [3]string{}, err
	}
	return digits, nil
}

// raidCharacter is spec's level-60 raid character: levelCharacter wearing
// the raid preset band.
func raidCharacter(repoRoot, active string, spec specs.Spec) (api.CharacterSpec, error) {
	return levelCharacter(repoRoot, active, spec, request.RaidPreset)
}

// levelCharacter is spec's level-60 character: its raid build, re-read by
// stable talent id against the active trees and written in the compiled
// engine's own talent layout, wearing preset's level 60 BiS set and race.
func levelCharacter(repoRoot, active string, spec specs.Spec, preset string) (api.CharacterSpec, error) {
	digits, err := raidBuildDigits(repoRoot, active, spec.Spec)
	if err != nil {
		return api.CharacterSpec{}, err
	}
	trees, err := leveling.LoadTalentTrees(repoRoot, active, spec.ClassSlug)
	if err != nil {
		return api.CharacterSpec{}, err
	}
	positional := leveling.LadderTalentString(trees, leveling.TalentTargets(trees, digits), spec.TreeIndex, level)
	engineDir, err := enginetalents.SourceDir(filepath.Join(repoRoot, "sim"))
	if err != nil {
		return api.CharacterSpec{}, err
	}
	layout, err := enginetalents.ForClass(engineDir, spec.ClassSlug)
	if err != nil {
		return api.CharacterSpec{}, err
	}
	talents, err := layout.Reposition(trees, positional)
	if err != nil {
		return api.CharacterSpec{}, err
	}
	band, err := loadBand(filepath.Join(repoRoot, "data", "builds", active), spec.Spec, level, preset)
	if err != nil {
		return api.CharacterSpec{}, err
	}
	return api.CharacterSpec{
		Name:    "dps-per-point",
		Race:    band.Race,
		Class:   spec.ClassSlug,
		Level:   level,
		Talents: talents,
		Gear:    band.gear(),
	}, nil
}

// bisBand is the part of one data/builds/<build>/bis/<spec>.json band
// this command wears.
type bisBand struct {
	Band    int    `json:"band"`
	Preset  string `json:"preset"`
	Faction string `json:"faction"`
	Race    string `json:"race"`
	Slots   []struct {
		Slot   string `json:"slot"`
		ItemID int    `json:"item_id"`
	} `json:"slots"`
}

// loadBand is one band of bis/<spec>.json: the alliance entry for band
// under preset.
func loadBand(buildDir, spec string, band int, preset string) (bisBand, error) {
	path := filepath.Join(leveling.BisDir(buildDir), spec+".json")
	b, err := os.ReadFile(path)
	if err != nil {
		return bisBand{}, err
	}
	var f struct {
		Bands []bisBand `json:"bands"`
	}
	if err := json.Unmarshal(b, &f); err != nil {
		return bisBand{}, fmt.Errorf("decoding %s: %w", path, err)
	}
	for _, b := range f.Bands {
		if b.Band == band && b.Faction == bandFaction && b.Preset == preset {
			return b, nil
		}
	}
	return bisBand{}, bandMissing{path: path, band: band, preset: preset}
}

// bandMissing is loadBand's answer for a file with no such band.
type bandMissing struct {
	path   string
	band   int
	preset string
}

func (e bandMissing) Error() string {
	return fmt.Sprintf("%s has no level-%d %s %s band", e.path, e.band, bandFaction, e.preset)
}

func (b bisBand) gear() []api.GearSlot {
	var out []api.GearSlot
	for _, s := range b.Slots {
		if s.ItemID != 0 {
			out = append(out, api.GearSlot{Slot: s.Slot, ItemID: s.ItemID})
		}
	}
	return out
}

// engine is the real measurer: the wowsims engine in this process.
type engine struct {
	profile request.HealProfile
}

func (e engine) Measure(spec specs.Spec, req api.SimRequest) (measurement, error) {
	inproc.Register()
	if healing(spec) {
		// A healer is measured over the profile's one stated fight
		// (raid-bis's healEngine.forProfile does the same).
		req.Encounter.DurationSec = e.profile.DurationSec
		req.Encounter.Variation = 0
	}
	engineReq, err := request.BuildWeights(req, request.Options{OpenIterations: true})
	if err != nil {
		return measurement{}, fmt.Errorf("building the weights request: %w", err)
	}
	weapon := weaponPseudoStat(spec)
	engineReq.PseudoStatsToWeigh = []proto.PseudoStat{weapon}
	offHand := weapon == proto.PseudoStat_PseudoStatMainHandDps && holdsOffHand(req.Character)
	if offHand {
		engineReq.PseudoStatsToWeigh = append(engineReq.PseudoStatsToWeigh, proto.PseudoStat_PseudoStatOffHandDps)
	}
	if healing(spec) {
		e.profile.AttachWeights(engineReq)
	}
	if err := simdb.AttachWeights(engineReq); err != nil {
		return measurement{}, fmt.Errorf("attaching the item database: %w", err)
	}
	res := core.StatWeights(engineReq)
	if res.GetError() != nil && res.GetError().GetMessage() != "" {
		return measurement{}, errors.New(res.GetError().GetMessage())
	}
	values := res.GetDps()
	if healing(spec) {
		values = res.GetHps()
	}
	perPoint, stdErr, err := referenceDerivative(values, req)
	if err != nil {
		return measurement{}, err
	}
	w, wErr := pseudoDerivative(values, weapon, req)
	got := measurement{PerPoint: perPoint, StdErr: stdErr, Weapon: w, WeaponErr: wErr}
	if offHand {
		got.OffHand, got.OffHandErr = pseudoDerivative(values, proto.PseudoStat_PseudoStatOffHandDps, req)
	}
	return got, nil
}

// Plain is one plain run of req (it weighs nothing): its mean DPS and standard error.
func (e engine) Plain(_ specs.Spec, req api.SimRequest) (api.Estimate, error) {
	inproc.Register()
	return inproc.PlainDPS(req)
}

// pseudoDerivative is referenceDerivative for a pseudo stat (a weapon's
// damage per second); 0 when the engine skipped it, which it does for a
// pseudo stat that moves nothing (a weapon nobody swings).
func pseudoDerivative(values *proto.StatWeightValues, ps proto.PseudoStat, req api.SimRequest) (float64, float64) {
	raw := values.GetWeights().GetPseudoStats()
	stdev := values.GetWeightsStdev().GetPseudoStats()
	if int(ps) >= len(raw) || int(ps) >= len(stdev) {
		return 0, 0
	}
	n := float64(req.Iterations * api.WeightsIterationsFactor)
	return raw[ps], stdev[ps] / math.Sqrt(n)
}

// referenceDerivative reads the reference stat's raw, un-normalised
// weight - the per-point figure sim/adapter.Weights normalises every
// other weight by - and converts the engine's population stdev to a
// standard error the way adapter.Weights does (divided by the square
// root of the merged sample count).
func referenceDerivative(values *proto.StatWeightValues, req api.SimRequest) (float64, float64, error) {
	reference, ok := statid.Parse(req.Weights.Reference)
	if !ok {
		return 0, 0, fmt.Errorf("reference stat %q is not a known stat id", req.Weights.Reference)
	}
	raw := values.GetWeights().GetStats()
	stdev := values.GetWeightsStdev().GetStats()
	if int(reference) >= len(raw) || int(reference) >= len(stdev) {
		return 0, 0, fmt.Errorf("the engine returned no weight for %s", req.Weights.Reference)
	}
	n := float64(req.Iterations * api.WeightsIterationsFactor)
	return raw[reference], stdev[reference] / math.Sqrt(n), nil
}

// writeMerged writes got over the figures already at path (a partial
// run keeps every spec it did not measure), one spec per line, keys
// sorted, figures rounded to decimals. A carried file's retired leveling
// bands are not read, so the next write drops them.
//
// Rounding to four decimals writes an error below 0.00005 as 0: a
// warrior's paired-stream sweep reads "dps_error": 0 for that reason,
// not because it has no error. And Data.lua's heap stood at 1,992.3 KB
// under Lua 5.1 after task L1.5, 55.7 KB under the addon's 2 MB budget:
// the next figure added here needs a size decision first. The hands
// (hands.go) were that decision: only the melee attack-power specs whose
// class picks both hand types carry them (warrior Arms and Fury, hunter
// Survival).
func writeMerged(path string, got map[string]entry) error {
	merged := map[string]entry{}
	if b, err := os.ReadFile(path); err == nil {
		if err := json.Unmarshal(b, &merged); err != nil {
			return fmt.Errorf("decoding %s: %w", path, err)
		}
	} else if !errors.Is(err, os.ErrNotExist) {
		return err
	}
	for k, v := range got {
		merged[k] = v
	}
	keys := make([]string, 0, len(merged))
	for k := range merged {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	scale := math.Pow(10, decimals)
	var buf bytes.Buffer
	buf.WriteString("{\n")
	round := func(v float64) float64 { return math.Round(v*scale) / scale }
	for i, k := range keys {
		e := merged[k]
		e.DPS = round(e.DPS)
		e.WeaponDPS = round(e.WeaponDPS)
		e.Hands = e.Hands.rounded(round)
		key, _ := json.Marshal(k)
		value, err := json.Marshal(e)
		if err != nil {
			return err
		}
		sep := ","
		if i == len(keys)-1 {
			sep = ""
		}
		fmt.Fprintf(&buf, "  %s: %s%s\n", key, value, sep)
	}
	buf.WriteString("}\n")
	return os.WriteFile(path, buf.Bytes(), 0o644)
}
