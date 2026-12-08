package request

import (
	"errors"
	"fmt"
	"io/fs"
	"slices"

	"github.com/jhunthrop/foreversixty/sim/specs"
)

// ErrUnknownPlaystyle is a playstyle the spec does not list in
// data/curated/specs.json (sim/specs' Styles).
var ErrUnknownPlaystyle = errors.New("request: unknown playstyle")

// rotationName is the embedded rotation a request of spec in playstyle runs:
// the style's variant, apl/<spec>.<playstyle>.apl.json (`make apl-sync`
// writes it from data/curated/apl/variants/), when one is embedded, else the
// spec's default rotation. An empty playstyle is the default style. A style
// the spec does not list is refused; a listed style with no variant of its
// own (the default style) runs the default rotation. The ship gate
// (Style.Enabled) is the surfaces' concern, not the engine's: a style that
// has not shipped still sims, so it can be measured before it ships.
func rotationName(spec, playstyle string) (string, error) {
	if playstyle == "" {
		return spec, nil
	}
	styles := specs.ByKey[spec].Styles
	if !slices.ContainsFunc(styles, func(s specs.Style) bool { return s.ID == playstyle }) {
		return "", fmt.Errorf("%w: %q is not one of %s's playstyles %v", ErrUnknownPlaystyle, playstyle, spec, styleIDs(styles))
	}
	variant := spec + "." + playstyle
	if _, err := fs.Stat(aplFS, aplPath(variant)); err != nil {
		return spec, nil
	}
	return variant, nil
}

// aplPath is where an embedded rotation lives in aplFS.
func aplPath(name string) string {
	return "apl/" + name + ".apl.json"
}

func styleIDs(styles []specs.Style) []string {
	ids := make([]string, len(styles))
	for i, s := range styles {
		ids[i] = s.ID
	}
	return ids
}
