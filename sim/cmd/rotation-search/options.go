package main

import (
	"errors"
	"flag"
	"fmt"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/jhunthrop/foreversixty/sim/request"
)

// options is one search's parameters, named and defaulted to match
// sim/cmd/talent-search's own flag set wherever the two commands share
// a concern.
type options struct {
	repoRoot, spec, variant, faction, preset, build, buildCode, out, engineSrc string
	gear                                                                       []gearOverride
	level                                                                      int
	iterations                                                                 int // screening and probe iterations
	confirmIterations                                                          int
	rounds                                                                     int
	seed                                                                       int64
	probeOnly                                                                  bool
}

func parseOptions(args []string) (options, error) {
	var o options
	fs := flag.NewFlagSet("rotation-search", flag.ContinueOnError)
	fs.StringVar(&o.repoRoot, "repo-root", ".", "the site repository root")
	fs.StringVar(&o.spec, "spec", "", "spec slug from data/curated/specs.json (required)")
	fs.IntVar(&o.level, "level", 60, "level band; this command only supports 60 today")
	fs.StringVar(&o.faction, "faction", "alliance", "faction whose BiS band (gear and race) to wear")
	fs.StringVar(&o.preset, "preset", request.BarePreset, "sim preset: bare (gear and class kit) or raid (the Phase 1 raid buffs and consumables on the raid band's gear)")
	fs.StringVar(&o.variant, "variant", "", "search the spec's second rotation, data/curated/apl/variants/<spec>.<variant>.json, instead of its default")
	fs.Func("gear", "slot=item[:enchant] worn over the BiS band, repeatable; item 0 empties the slot (main_hand=12784 off_hand=0)", func(v string) error {
		g, err := parseGearOverride(v)
		o.gear = append(o.gear, g)
		return err
	})
	fs.StringVar(&o.buildCode, "build-code", "", "FS1 build code to wear instead of the guide's (FS1:<build>:<class>:<race>:<t1>/<t2>/<t3>:)")
	fs.StringVar(&o.build, "build", "", "client build; defaults to web/src/data/active-build.json's")
	fs.IntVar(&o.iterations, "iterations", 300, "iterations for screening every mutation and every probe")
	fs.IntVar(&o.confirmIterations, "confirm", 800, "iterations for confirming the final rotation")
	fs.IntVar(&o.rounds, "rounds", 6, "greedy hill-climb rounds, at most")
	fs.Int64Var(&o.seed, "seed", 7, "one seed for every sim (paired comparisons)")
	fs.BoolVar(&o.probeOnly, "probe-only", false, "write only the baseline and the action-probe table (steps 1-2); skip the mutation search")
	fs.StringVar(&o.out, "out", "", "report directory; defaults to design/reviews/rotation-search under -repo-root")
	fs.StringVar(&o.engineSrc, "engine-src", "", "engine module source directory; defaults to go list -m's")
	if err := fs.Parse(args); err != nil {
		return o, err
	}
	if o.spec == "" {
		return o, errors.New("-spec is required")
	}
	if o.level != 60 {
		return o, fmt.Errorf("-level %d: rotation-search only supports level 60 - a curated rotation's ranks are authored for max level and this tool does not rewrite them down", o.level)
	}
	if o.out == "" {
		o.out = filepath.Join(o.repoRoot, "design", "reviews", "rotation-search")
	}
	return o, nil
}

// gearOverride is one -gear flag: a slot of the BiS band replaced.
type gearOverride struct {
	slot              string
	itemID, enchantID int
}

// parseGearOverride reads "slot=item" or "slot=item:enchant".
func parseGearOverride(v string) (gearOverride, error) {
	slot, rest, ok := strings.Cut(v, "=")
	if !ok || slot == "" {
		return gearOverride{}, fmt.Errorf("-gear %q: want slot=item[:enchant]", v)
	}
	item, enchant, hasEnchant := strings.Cut(rest, ":")
	g := gearOverride{slot: slot}
	var err error
	if g.itemID, err = strconv.Atoi(item); err != nil || g.itemID < 0 {
		return gearOverride{}, fmt.Errorf("-gear %q: item %q is not an item id", v, item)
	}
	if hasEnchant {
		if g.enchantID, err = strconv.Atoi(enchant); err != nil || g.enchantID < 0 {
			return gearOverride{}, fmt.Errorf("-gear %q: enchant %q is not an enchant id", v, enchant)
		}
	}
	return g, nil
}
