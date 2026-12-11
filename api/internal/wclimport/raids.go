package wclimport

// Raid is one Forever raid the import reads, keyed by its zone on forever.warcraftlogs.com,
// with what the client writes for it in its own combat log.
type Raid struct {
	// WCLZone is the zone id on the Forever WCL host (/v1/zones).
	WCLZone int64
	// MapID and Zone are the ZONE_CHANGE and ENCOUNTER_START instance the client writes.
	MapID int64
	Zone  string
	// Difficulty is the client's DifficultyID. WCL reports its own normalised difficulty (3
	// for every Forever raid), so the client's id comes from the build's tables: Hyjal Summit
	// is 242 "20 Player" (read from a real upload, report intw7rravd2v), Barrow Deeps its
	// 10-player sibling 243 (Difficulty.db2 1.60.1.71346), and Onyxia's Lair 186, the
	// locked 40 Player row of MapDifficulty for map 249 (the unlocked 9 is the Era row).
	Difficulty int64
}

// Raids is the current tier. A new raid is a row here: its bosses come from /v1/zones.
var Raids = []Raid{
	{WCLZone: 3001, MapID: 249, Zone: "Onyxia's Lair", Difficulty: 186},
	{WCLZone: 3002, MapID: 2981, Zone: "Hyjal Summit", Difficulty: 242},
	{WCLZone: 3003, MapID: 3052, Zone: "The Barrow Deeps", Difficulty: 243},
}

// wclEncounterOffset is what WCL adds to a remade Era boss's encounter id to tell it from
// the Era boss of the same id: Forever's Onyxia is 251084 on WCL and 1084 in the log.
const wclEncounterOffset = 250000

// GameEncounterID is the encounter id the client writes for a WCL encounter id.
func GameEncounterID(wclID int64) int64 {
	if wclID > wclEncounterOffset {
		return wclID - wclEncounterOffset
	}
	return wclID
}
