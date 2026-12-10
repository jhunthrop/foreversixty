package event

import "testing"

// TestEveryKindReadsBackByName walks the constants from Unknown up to the
// first one with no name, so a kind appended to the list without a name in
// kindNames fails here, and every named kind must read back as itself.
func TestEveryKindReadsBackByName(t *testing.T) {
	declared := 0
	for k := Unknown; ; k++ {
		if _, ok := kindNames[k]; !ok {
			break
		}
		declared++
		if got := KindByName(k.String()); got != k {
			t.Errorf("KindByName(%q) = %v, want %v", k.String(), got, k)
		}
	}
	if declared != len(kindNames) {
		t.Fatalf("%d kinds are named but only %d are contiguous from Unknown", len(kindNames), declared)
	}
	if WorldMarker >= Kind(declared) {
		t.Fatalf("WorldMarker (%d) has no name", WorldMarker)
	}
	if KindByName("no_such_kind") != Unknown {
		t.Fatal("an unknown name must read back as Unknown")
	}
}
