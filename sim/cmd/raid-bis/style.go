package main

import (
	"fmt"
	"path/filepath"
	"slices"
	"strings"
)

// A playstyle ranking (-style) ranks a spec's non-default style
// (data/curated/specs.json "styles", e.g. hunter-survival's "weave") as its
// own set of bands: the raid pass only, on the style's guide build
// (`styles.<style>.build` in the guide), every request carrying the style so
// sim/request runs its variant rotation. The bands publish with `style` set
// (the web's bisFileForStyle reads them) into <spec>.<style>.json beside the
// spec's own file, which a style ranking never touches.

// specStyle is one entry of a spec's "styles" in data/curated/specs.json.
type specStyle struct {
	ID        string `json:"id"`
	Default   bool   `json:"default"`
	FromLevel int    `json:"fromLevel"`
}

// withPlaystyle is spec ranked in style: style must be one of the spec's
// non-default styles and every band at or above its level. An empty style
// is the spec itself.
func withPlaystyle(spec specInfo, style string, bands []int) (specInfo, error) {
	if style == "" {
		return spec, nil
	}
	i := slices.IndexFunc(spec.Styles, func(s specStyle) bool { return s.ID == style })
	if i < 0 {
		return specInfo{}, fmt.Errorf("-style %q: %s has no such playstyle (specs.json lists %v)", style, spec.Spec, styleIDs(spec.Styles))
	}
	s := spec.Styles[i]
	if s.Default {
		return specInfo{}, fmt.Errorf("-style %q is %s's default style; rank it without -style", style, spec.Spec)
	}
	for _, band := range bands {
		if band < s.FromLevel {
			return specInfo{}, fmt.Errorf("-style %q starts at level %d; band %d is below it", style, s.FromLevel, band)
		}
	}
	spec.Playstyle = style
	return spec, nil
}

func styleIDs(styles []specStyle) []string {
	ids := make([]string, len(styles))
	for i, s := range styles {
		ids[i] = s.ID
	}
	return ids
}

// rotationName is the curated rotation the spec ranks with: the spec's own,
// or for a style "<spec>.<style>" (curatedRotationPath).
func (s specInfo) rotationName() string {
	if s.Playstyle == "" {
		return s.Spec
	}
	return s.Spec + "." + s.Playstyle
}

// reportName is the output file stem: the spec, or "<spec>.<style>".
func (s specInfo) reportName() string {
	return s.rotationName()
}

// curatedRotationPath is where a rotation name lives: data/curated/apl/<spec>.json,
// or a style's data/curated/apl/variants/<spec>.<style>.json (tools/apl_paths.py).
func curatedRotationPath(repoRoot, name string) string {
	if strings.Contains(name, ".") {
		return filepath.Join(repoRoot, "data", "curated", "apl", "variants", name+".json")
	}
	return filepath.Join(repoRoot, "data", "curated", "apl", name+".json")
}

// stylePasses keeps the raid pass for a style: a playstyle is a raid
// choice, so its bands are raid bands only.
func stylePasses(spec specInfo, passes []rankPass) []rankPass {
	if spec.Playstyle == "" {
		return passes
	}
	return slices.DeleteFunc(slices.Clone(passes), func(p rankPass) bool { return p.name != presetRaid })
}
