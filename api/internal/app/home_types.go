package app

import "time"

// The home answer's states (app spec §5.2 F2): ok, or why there is no comparison to show.
const (
	StateOK      = "ok"
	StateNoGear  = "no_gear"
	StateBelow60 = "below_60"
	StateNoSpec  = "no_spec"
	StateNoList  = "no_list"
)

// WornNotInData is a worn item's label when the build's item data lacks it.
const WornNotInData = "Not in our item data yet"

// Home is GET /v1/characters/{region}/{ruleset}/{name}/home: the character's raid upgrades at
// level 60, what is already best in slot and when it last synced. Every array is present, never null.
type Home struct {
	// Character is the character key.
	Character string `json:"character"`
	State     string `json:"state"`
	// Spec is the spec the band is for (the site's key, "hunter-beast-mastery"); null when
	// the character has no spec the data knows.
	Spec *string `json:"spec"`
	// Band is the level band, BandLabel its words ("60") and Preset what it was ranked under
	// ("raid"); all null below level 60 or when no band applies.
	Band      *int    `json:"band"`
	BandLabel *string `json:"band_label"`
	Preset    *string `json:"preset"`
	// Unit is what every gain counts ("dps", "hps", "tank_score") and UnitWord how a figure
	// reads it ("DPS", "HPS", "score"); null without a band.
	Unit     *string `json:"unit"`
	UnitWord *string `json:"unit_word"`
	// DataBuild is the build the item ids and icons belong to.
	DataBuild string `json:"data_build"`
	// UpgradeCount is len(Upgrades). TotalGain is the sum of every gain with a figure, one
	// decimal; null when it is not above 0 (the site shows no gain figure then).
	UpgradeCount int      `json:"upgrade_count"`
	TotalGain    *float64 `json:"total_gain"`
	// NotSimCheckedCount counts weapons with no listed alternative; NotModelledCount every
	// upgrade whose words are not a figure.
	NotSimCheckedCount int `json:"not_sim_checked_count"`
	NotModelledCount   int `json:"not_modelled_count"`
	// SyncedAt is when the stored export was true in the game and SyncedFrom where it came
	// from ("addon", "blizzard"); both null with no export.
	SyncedAt    *time.Time `json:"synced_at"`
	SyncedFrom  *string    `json:"synced_from"`
	Upgrades    []Upgrade  `json:"upgrades"`
	AlreadyBest []Best     `json:"already_best"`
}

// Item is an item as the build's table knows it; Name, Quality, Icon and ItemLevel are null
// when the table lacks the item. Icon is the icon id: the image is
// /data/{data_build}/icons/{icon}.webp on the site.
type Item struct {
	ID        int     `json:"id"`
	Name      *string `json:"name"`
	Quality   *int    `json:"quality"`
	Icon      *string `json:"icon"`
	ItemLevel *int    `json:"item_level"`
}

// Pick is the band's pick with its short source line.
type Pick struct {
	Item
	SourceLine string `json:"source_line"`
}

// Worn is the worn item. Known is false when the item data lacks it; Label is its name, or
// WornNotInData.
type Worn struct {
	Item
	Known bool   `json:"known"`
	Label string `json:"label"`
}

// Upgrade is one slot whose pick beats what is worn, in the order the apps show them: empty
// slots, then measured gains largest first, then the rest in frame order.
type Upgrade struct {
	Slot      string `json:"slot"`
	SlotLabel string `json:"slot_label"`
	Pick      Pick   `json:"pick"`
	// Worn is null for an empty slot.
	Worn *Worn `json:"worn"`
	// Gain is the pick's gain in Unit, one decimal, null when there is no figure. GainWords
	// is what the row reads: the signed figure, "Gain not modelled yet" (no figure, or a pick
	// whose effect the sim leaves out) or "not sim-checked". Modelled is true when GainWords
	// is the figure.
	Gain      *float64 `json:"gain"`
	GainWords string   `json:"gain_words"`
	Modelled  bool     `json:"modelled"`
}

// Best is a slot already wearing the pick, or a measured tie with it.
type Best struct {
	Slot      string `json:"slot"`
	SlotLabel string `json:"slot_label"`
	Item      Item   `json:"item"`
}
