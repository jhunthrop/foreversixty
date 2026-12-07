package guilds

import "testing"

func TestProgressInNamesTheRaidWithTheMostKills(t *testing.T) {
	raids := []tierRaid{
		{Name: "Onyxia's Lair", Bosses: []tierBoss{{EncounterID: 1}}},
		{Name: "Barrow Deeps", Bosses: []tierBoss{{EncounterID: 2}, {EncounterID: 3}, {EncounterID: 4}}},
	}
	cases := []struct {
		name   string
		killed []int64
		want   RaidProgress
	}{
		{"no kill names the first raid", nil, RaidProgress{Raid: "Onyxia's Lair", Total: 1}},
		{"a tie keeps the first raid", []int64{1, 2}, RaidProgress{Raid: "Onyxia's Lair", Down: 1, Total: 1}},
		{"more kills elsewhere wins", []int64{1, 2, 3}, RaidProgress{Raid: "Barrow Deeps", Down: 2, Total: 3}},
		{"encounters outside the table are ignored", []int64{99, 1}, RaidProgress{Raid: "Onyxia's Lair", Down: 1, Total: 1}},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if got := progressIn(raids, tc.killed); got != tc.want {
				t.Fatalf("progressIn = %+v, want %+v", got, tc.want)
			}
		})
	}
	if got := progressIn(nil, []int64{1}); got != (RaidProgress{}) {
		t.Fatalf("empty table = %+v", got)
	}
}

func TestProgressInNamesTheGeneratedTablesRaid(t *testing.T) {
	got := ProgressIn(nil)
	if got.Raid != firstTierRaids[0].Name || got.Total != len(firstTierRaids[0].Bosses) || got.Down != 0 {
		t.Fatalf("ProgressIn(nil) = %+v", got)
	}
}
