package support

import (
	"bytes"
	"os"
	"path/filepath"
	"testing"
)

func TestLevelFor(t *testing.T) {
	cases := map[int]int{0: 0, 2: 0, 3: 1, 4: 1, 5: 2, 9: 2, 10: 3, 40: 3}
	for boosts, want := range cases {
		if got := LevelFor(boosts); got != want {
			t.Errorf("LevelFor(%d) = %d, want %d", boosts, got, want)
		}
	}
}

func TestEffective(t *testing.T) {
	three := 3
	if got := Effective(1, &three); got != 3 {
		t.Errorf("Effective(1, 3) = %d", got)
	}
	if got := Effective(2, nil); got != 2 {
		t.Errorf("Effective(2, nil) = %d", got)
	}
	one := 1
	if got := Effective(2, &one); got != 2 {
		t.Errorf("Effective(2, 1) = %d", got)
	}
}

func TestNextLevel(t *testing.T) {
	if level, need, ok := NextLevel(6); level != 3 || need != 4 || !ok {
		t.Errorf("NextLevel(6) = %d, %d, %v", level, need, ok)
	}
	if level, need, ok := NextLevel(0); level != 1 || need != 3 || !ok {
		t.Errorf("NextLevel(0) = %d, %d, %v", level, need, ok)
	}
	if _, _, ok := NextLevel(12); ok {
		t.Error("NextLevel(12) ok")
	}
}

func TestValidBoosts(t *testing.T) {
	for n, want := range map[int]bool{0: false, 1: true, 10: true, 11: false} {
		if ValidBoosts(n) != want {
			t.Errorf("ValidBoosts(%d) != %v", n, want)
		}
	}
}

func TestEmbeddedConfigMatchesTheDataFile(t *testing.T) {
	data, err := os.ReadFile(filepath.Join("..", "..", "..", "data", "support.json"))
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(data, configJSON) {
		t.Fatal("api/internal/support/support.json differs from data/support.json; copy the data file over")
	}
	if Settings.PriceCents != 350 || Settings.MaxBoosts != 10 || Settings.MaxLevel() != 3 {
		t.Fatalf("settings = %+v", Settings)
	}
}

func TestParseConfigRefusesFallingLevels(t *testing.T) {
	_, err := parseConfig([]byte(`{"price_cents":1,"max_boosts":1,"levels":[{"level":1,"boosts":5},{"level":2,"boosts":3}]}`))
	if err == nil {
		t.Fatal("falling thresholds accepted")
	}
}
