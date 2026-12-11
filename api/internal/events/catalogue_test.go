package events

import "testing"

// Raid first retired the leveling bands, and band.entered with them: no catalogue entry and no
// Activity group.
func TestNoBandEnteredEvent(t *testing.T) {
	if _, ok := Lookup("band.entered"); ok {
		t.Fatal("band.entered is still in the catalogue")
	}
	for kind := range kindGroups {
		if kind == "band.entered" {
			t.Fatal("band.entered still has an Activity group")
		}
	}
}
