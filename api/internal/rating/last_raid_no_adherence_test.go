package rating

import (
	"reflect"
	"testing"
)

// The raid-first cut took rotation adherence out of last raid: the facts carry no adherence
// and the row the rating writes has no column for it.
func TestLastRaidHasNoAdherence(t *testing.T) {
	if _, ok := reflect.TypeOf(LastRaidFacts{}).FieldByName("Adherence"); ok {
		t.Error("LastRaidFacts still carries Adherence")
	}
	if _, ok := reflect.TypeOf(Store{}).FieldByName("levels"); ok {
		t.Error("Store still reads the roster's levels for the adherence band")
	}
}
