package request

import (
	"slices"
	"strings"
	"testing"
)

const (
	frostboltRank11ID = 10181
	evocationID       = 12051
)

func TestCastSpellIDsMageFrost(t *testing.T) {
	ids, err := CastSpellIDs("mage-frost")
	if err != nil {
		t.Fatal(err)
	}
	for _, want := range []int{frostboltRank11ID, evocationID} {
		if !slices.Contains(ids, want) {
			t.Errorf("mage-frost cast spells %v lack %d", ids, want)
		}
	}
	if !slices.IsSorted(ids) {
		t.Errorf("ids are not sorted: %v", ids)
	}
	if len(slices.Compact(slices.Clone(ids))) != len(ids) {
		t.Errorf("ids carry duplicates: %v", ids)
	}
}

func TestCastSpellIDsUnknownSpec(t *testing.T) {
	_, err := CastSpellIDs("warrior-gladiator")
	if err == nil || !strings.Contains(err.Error(), "warrior-gladiator") {
		t.Fatalf("err = %v, want an error naming the spec", err)
	}
}
