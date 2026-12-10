package main

import (
	"github.com/jhunthrop/foreversixty/sim/leveling"
	"github.com/jhunthrop/foreversixty/sim/raidbuilds"
)

// loadRaidTargets reads the talents every pass of a spec spends from, by
// stable talent id (leveling.GuideTalentTargets), against the active build's
// trees: the spec's raid build (data/curated/raid-builds.json). The bare
// (pre-raid) pass and the raid pass wear the same build; a playstyle
// (spec.Playstyle) wears its own `styles.<style>.build`. The build's stamp
// must name the active build, because the positional digit read is only
// right for the tree shape it was authored against.
func loadRaidTargets(repoRoot, activeBuild string, spec specInfo) (map[int]int, error) {
	code, err := raidBuildCode(repoRoot, spec)
	if err != nil {
		return nil, err
	}
	build, digits, err := leveling.ParseBuildCode(code)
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

// raidBuildCode is the FS1 code a spec ranks on: its style's build when it
// ranks a playstyle, its default raid build otherwise.
func raidBuildCode(repoRoot string, spec specInfo) (string, error) {
	if spec.Playstyle != "" {
		return raidbuilds.StyleBuild(repoRoot, spec.Spec, spec.Playstyle)
	}
	return raidbuilds.DefaultBuild(repoRoot, spec.Spec)
}
