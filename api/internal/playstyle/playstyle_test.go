package playstyle

import (
	"errors"
	"testing"

	"github.com/jhunthrop/foreversixty/sim/specs"
)

// survival is the shipped catalogue row: weave is switched off until its engine rule, band
// and build land (design/specs/2026-12-07-survival-playstyles.md, top).
func survival(t *testing.T) specs.Spec {
	t.Helper()
	spec, ok := specs.ByKey["hunter-survival"]
	if !ok || len(spec.Styles) == 0 {
		t.Fatal("hunter-survival has no styles in sim/specs")
	}
	return spec
}

// weaveOn is a test-local catalogue row with the weave switched on: what the data change does.
func weaveOn(t *testing.T) specs.Spec {
	t.Helper()
	spec := survival(t)
	styles := make([]specs.Style, len(spec.Styles))
	copy(styles, spec.Styles)
	for i := range styles {
		styles[i].Enabled = true
	}
	spec.Styles = styles
	return spec
}

func ptr(s string) *string { return &s }

var weaver = []int{0, 20, 31}
var meleeHunter = []int{0, 5, 46}

func TestResolveOrder(t *testing.T) {
	on := weaveOn(t)
	cases := []struct {
		name   string
		stored *string
		level  int
		points []int
		want   Resolved
	}{
		{"saved wins over the talents", ptr("melee"), 60, weaver, Resolved{"melee", SourceSaved}},
		{"saved weave", ptr("weave"), 60, meleeHunter, Resolved{"weave", SourceSaved}},
		{"inferred from 0/20/31", nil, 60, weaver, Resolved{"weave", SourceInferred}},
		{"melee talents fall to the default", nil, 60, meleeHunter, Resolved{"melee", SourceDefault}},
		{"no talents: the default", nil, 60, nil, Resolved{"melee", SourceDefault}},
		{"below the style's level: never inferred", nil, 59, weaver, Resolved{"melee", SourceDefault}},
		{"a saved style below its level is ignored", ptr("weave"), 58, weaver, Resolved{"melee", SourceDefault}},
		{"an unknown saved id is ignored", ptr("ranged"), 60, meleeHunter, Resolved{"melee", SourceDefault}},
		{"marksmanship leading is not this spec's weave", nil, 60, []int{0, 31, 20}, Resolved{"melee", SourceDefault}},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			got, ok := Resolve(on, tc.stored, tc.level, tc.points)
			if !ok || got != tc.want {
				t.Fatalf("Resolve = %+v, %v; want %+v", got, ok, tc.want)
			}
		})
	}
}

func TestDisabledWeaveIsNeverResolved(t *testing.T) {
	off := survival(t)
	for _, stored := range []*string{nil, ptr("weave")} {
		got, ok := Resolve(off, stored, 60, weaver)
		if !ok || got.Style != "melee" || got.Source != SourceDefault {
			t.Fatalf("Resolve(stored=%v) = %+v; a disabled weave must fall to the default", stored, got)
		}
	}
}

func TestSpecWithoutStylesResolvesNothing(t *testing.T) {
	if _, ok := Resolve(specs.ByKey["warrior-fury"], nil, 60, []int{17, 34, 0}); ok {
		t.Fatal("a spec without styles must carry no playstyle")
	}
}

func TestValidate(t *testing.T) {
	cases := []struct {
		name  string
		spec  specs.Spec
		level int
		value string
		want  error
	}{
		{"the default is always allowed", survival(t), 10, "melee", nil},
		{"weave is refused while switched off", survival(t), 60, "weave", ErrDisabled},
		{"weave once switched on", weaveOn(t), 60, "weave", nil},
		{"weave below level 60", weaveOn(t), 59, "weave", ErrBelowLevel},
		{"an unknown id", weaveOn(t), 60, "ranged", ErrUnknown},
		{"a spec without styles", specs.ByKey["warrior-fury"], 60, "melee", ErrNoStyles},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if err := Validate(tc.spec, tc.level, tc.value); !errors.Is(err, tc.want) {
				t.Fatalf("Validate = %v; want %v", err, tc.want)
			}
		})
	}
}
