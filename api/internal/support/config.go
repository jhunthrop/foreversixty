// Package support is guild support (docs/superpowers/specs/2026-12-06-free-app-and-guild-boosts-design.md,
// plan docs/superpowers/plans/2026-12-06-guild-support.md): a member boosts the guild one of
// their characters is in with 1 to 10 boosts a month through a Stripe subscription made only
// through Checkout (Managed Payments), and the guild's counted boosts set its level. The
// numbers and perks come from one file, data/support.json, embedded here as support.json (a
// test keeps the two byte for byte equal).
package support

import (
	_ "embed"
	"encoding/json"
	"fmt"
)

//go:embed support.json
var configJSON []byte

// Threshold is one level and the guild boosts it takes.
type Threshold struct {
	Level  int `json:"level"`
	Boosts int `json:"boosts"`
}

// Config is data/support.json: the price of one boost a month, the most one supporter gives a
// guild, the level thresholds in rising order, and the perk lists ("all" for every supporter,
// "1" to "3" per level).
type Config struct {
	PriceCents int                 `json:"price_cents"`
	Currency   string              `json:"currency"`
	MaxBoosts  int                 `json:"max_boosts"`
	Levels     []Threshold         `json:"levels"`
	Perks      map[string][]string `json:"perks"`
}

// Settings is the one parsed copy of the embedded config.
var Settings = mustParse(configJSON)

// mustParse reads the embedded file and fails the process at start when it is malformed: a
// broken price table must never reach a checkout.
func mustParse(raw []byte) Config {
	c, err := parseConfig(raw)
	if err != nil {
		panic(err)
	}
	return c
}

// parseConfig reads and checks a config: a price, a maximum, and thresholds rising in both
// level and boosts.
func parseConfig(raw []byte) (Config, error) {
	var c Config
	if err := json.Unmarshal(raw, &c); err != nil {
		return Config{}, fmt.Errorf("support: config: %w", err)
	}
	if c.PriceCents <= 0 || c.MaxBoosts <= 0 || len(c.Levels) == 0 {
		return Config{}, fmt.Errorf("support: config: price, max_boosts and levels are required")
	}
	for i := 1; i < len(c.Levels); i++ {
		if c.Levels[i].Level <= c.Levels[i-1].Level || c.Levels[i].Boosts <= c.Levels[i-1].Boosts {
			return Config{}, fmt.Errorf("support: config: levels must rise")
		}
	}
	return c, nil
}

// MaxLevel is the highest level the config names.
func (c Config) MaxLevel() int { return c.Levels[len(c.Levels)-1].Level }
