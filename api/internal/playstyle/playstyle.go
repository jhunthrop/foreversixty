// Package playstyle resolves and validates a character's playstyle (design/specs/
// 2026-12-07-survival-playstyles.md sections 3.2 and 9.4): a variant of one spec key, read
// from the generated catalogue (sim/specs, from data/curated/specs.json), never a spec of its
// own. A style switched off (Enabled false, the ship gate) is never stored, inferred or shown.
package playstyle

import (
	"errors"

	"github.com/jhunthrop/foreversixty/sim/specs"
)

// Source says where a resolved style came from.
type Source string

const (
	// SourceSaved is the player's stored choice.
	SourceSaved Source = "saved"
	// SourceInferred is the style's Detect rule over the character's talents.
	SourceInferred Source = "inferred"
	// SourceDefault is the spec's default style.
	SourceDefault Source = "default"
)

// Resolved is a character's style and where it came from.
type Resolved struct {
	Style  string `json:"playstyle"`
	Source Source `json:"playstyle_source"`
}

var (
	// ErrNoStyles refuses a playstyle on a spec with one style.
	ErrNoStyles = errors.New("playstyle: the spec has no playstyles")
	// ErrUnknown refuses an id the spec does not list.
	ErrUnknown = errors.New("playstyle: not one of the spec's playstyles")
	// ErrDisabled refuses a style that has not shipped yet.
	ErrDisabled = errors.New("playstyle: that playstyle is not available yet")
	// ErrBelowLevel refuses a style below its level band.
	ErrBelowLevel = errors.New("playstyle: the character is below that playstyle's level")
)

// available reports whether style can be shown for a character at level.
func available(style specs.Style, level int) bool {
	return style.Enabled && level >= style.FromLevel
}

// Validate checks a value the player asks to store for a character of spec at level.
func Validate(spec specs.Spec, level int, value string) error {
	if len(spec.Styles) == 0 {
		return ErrNoStyles
	}
	for _, style := range spec.Styles {
		if style.ID != value {
			continue
		}
		switch {
		case !style.Enabled:
			return ErrDisabled
		case level < style.FromLevel:
			return ErrBelowLevel
		}
		return nil
	}
	return ErrUnknown
}

// Resolve is the API's half of the precedence (section 3.2 steps 2, 4, 5): the stored choice
// when it is still available, else the first style whose Detect rule matches the talent
// points, else the default. ok is false for a spec without styles.
func Resolve(spec specs.Spec, stored *string, level int, points []int) (Resolved, bool) {
	if len(spec.Styles) == 0 {
		return Resolved{}, false
	}
	if stored != nil {
		for _, style := range spec.Styles {
			if style.ID == *stored && available(style, level) {
				return Resolved{Style: style.ID, Source: SourceSaved}, true
			}
		}
	}
	for _, style := range spec.Styles {
		if style.Detect != nil && available(style, level) && detects(*style.Detect, spec.TreeIndex, points) {
			return Resolved{Style: style.ID, Source: SourceInferred}, true
		}
	}
	for _, style := range spec.Styles {
		if style.Default {
			return Resolved{Style: style.ID, Source: SourceDefault}, true
		}
	}
	return Resolved{}, false
}

// detects is a Detect rule over a point split: at least MinPoints in the rule's tree, with
// the spec's own tree strictly leading.
func detects(rule specs.StyleDetect, specTree int, points []int) bool {
	if rule.TreeIndex >= len(points) || specTree >= len(points) {
		return false
	}
	for i, p := range points {
		if i != specTree && p >= points[specTree] {
			return false
		}
	}
	return points[rule.TreeIndex] >= rule.MinPoints
}
