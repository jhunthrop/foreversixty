package db

import "testing"

func TestLatestVersionIsTheNewestMigration(t *testing.T) {
	got, err := LatestVersion()
	if err != nil {
		t.Fatal(err)
	}
	if got < 123 {
		t.Fatalf("LatestVersion = %d, want at least 123 (report_source)", got)
	}
}

func TestCompareVersion(t *testing.T) {
	tests := []struct {
		name    string
		version int64
		dirty   bool
		want    uint
		ok      bool
	}{
		{"current", 123, false, 123, true},
		{"ahead of this build", 124, false, 123, true},
		{"behind", 122, false, 123, false},
		{"dirty", 123, true, 123, false},
	}
	for _, tt := range tests {
		if err := compareVersion(tt.version, tt.dirty, tt.want); (err == nil) != tt.ok {
			t.Errorf("%s: err = %v", tt.name, err)
		}
	}
}
