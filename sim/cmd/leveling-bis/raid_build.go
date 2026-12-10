package main

import (
	"github.com/jhunthrop/foreversixty/sim/leveling"
	"github.com/jhunthrop/foreversixty/sim/raidbuilds"
)

// passTargets is a spec's two level-60 talent targets, each addressed by
// stable talent id (leveling.GuideTalentTargets): the guide's leveling
// build, which every leveling band and the bare band 60 spend from, and
// the spec's raid build (data/curated/raid-builds.json), which only the
// raid preset's band 60 spends from.
type passTargets struct {
	leveling map[int]int
	raid     map[int]int
}

// forPass picks the targets a ranking pass spends from: the raid
// preset's pass wears the raid build, every other pass the leveling one.
func (t passTargets) forPass(pass string) map[int]int {
	if pass == presetRaid {
		return t.raid
	}
	return t.leveling
}

// buildCodeReader returns one FS1 build split into the client build it
// names and its three trees' digit strings (leveling.ParseBuildCode's shape).
type buildCodeReader func() (string, [3]string, error)

// loadPassTargets reads both of a spec's builds against the active
// build's trees. Each build's stamp must name the active build (the
// positional digit read is only right for the tree shape it was authored
// against; leveling.RequireGuideBuildMatchesActive's own doc).
//
// A playstyle (spec.Playstyle) ranks on its own raid build,
// raid-builds.json's `styles.<style>.build`, in every pass.
func loadPassTargets(repoRoot, activeBuild string, spec specInfo) (passTargets, error) {
	if spec.Playstyle != "" {
		styleTargets, err := buildTargets(repoRoot, activeBuild, spec, func() (string, [3]string, error) {
			return raidCode(raidbuilds.StyleBuild(repoRoot, spec.Spec, spec.Playstyle))
		})
		if err != nil {
			return passTargets{}, err
		}
		return passTargets{leveling: styleTargets, raid: styleTargets}, nil
	}
	levelingTargets, err := buildTargets(repoRoot, activeBuild, spec, func() (string, [3]string, error) {
		return leveling.GuideBuildTalents(repoRoot, spec.ClassSlug, spec.SpecSlug)
	})
	if err != nil {
		return passTargets{}, err
	}
	raidTargets, err := buildTargets(repoRoot, activeBuild, spec, func() (string, [3]string, error) {
		return raidCode(raidbuilds.DefaultBuild(repoRoot, spec.Spec))
	})
	if err != nil {
		return passTargets{}, err
	}
	return passTargets{leveling: levelingTargets, raid: raidTargets}, nil
}

// raidCode splits a raid-builds.json code, passing a lookup error through.
func raidCode(code string, err error) (string, [3]string, error) {
	if err != nil {
		return "", [3]string{}, err
	}
	return leveling.ParseBuildCode(code)
}

func buildTargets(repoRoot, activeBuild string, spec specInfo, read buildCodeReader) (map[int]int, error) {
	build, digits, err := read()
	if err != nil {
		return nil, err
	}
	if err := leveling.RequireGuideBuildMatchesActive(build, activeBuild); err != nil {
		return nil, err
	}
	trees, err := leveling.LoadTalentTrees(repoRoot, build, spec.ClassSlug)
	if err != nil {
		return nil, err
	}
	return leveling.GuideTalentTargets(trees, digits), nil
}
