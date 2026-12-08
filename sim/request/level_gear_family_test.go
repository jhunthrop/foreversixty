package request

import (
	"slices"
	"testing"
)

// A warrior's or rogue's thrown weapon has no thrown refill below 14 (none a
// level 10 to 13 character can earn), so a thrown slot falls back to the
// launchers the class table carries: Forever's warriors and rogues train
// bows, guns and crossbows. A launcher never falls back to a thrown weapon,
// since Auto Shot fires only from a launcher.
func TestAThrownRefillFallsBackToALauncher(t *testing.T) {
	thrown := weaponFamily(weaponThrown)
	if thrown[0] != weaponThrown {
		t.Fatalf("thrown family %v, want thrown first", thrown)
	}
	for _, launcher := range launcherSubclasses {
		if !slices.Contains(thrown, launcher) {
			t.Errorf("thrown family %v misses launcher %d", thrown, launcher)
		}
	}
	if slices.Contains(weaponFamily(weaponBow), weaponThrown) {
		t.Error("a launcher must not fall back to a thrown weapon")
	}
}
