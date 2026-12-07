// api/internal/guilds/raid_progress.go
//
// A guild's progress named by its raid: "Onyxia's Lair 1/1". The tier can hold several raids, so
// a bare "1/1" would read as a cleared tier; every progress line names the raid it counts.
package guilds

// RaidProgress is a guild's standing in one first-tier raid of the boss table: the raid's name,
// how many of its bosses the guild has killed, and how many it holds.
type RaidProgress struct {
	Raid  string
	Down  int
	Total int
}

// ProgressIn names the raid a guild has the most progress in, from the encounters it has killed
// (any encounter outside the table is ignored). A tie, or no kill at all, goes to the raid the
// table lists first, so a one-raid tier always names that raid. The zero value means the table
// holds no raid.
func ProgressIn(killed []int64) RaidProgress {
	return progressIn(firstTierRaids, killed)
}

func progressIn(raids []tierRaid, killed []int64) RaidProgress {
	dead := make(map[int64]bool, len(killed))
	for _, id := range killed {
		dead[id] = true
	}
	var best RaidProgress
	for i, r := range raids {
		p := RaidProgress{Raid: r.Name, Total: len(r.Bosses)}
		for _, b := range r.Bosses {
			if dead[b.EncounterID] {
				p.Down++
			}
		}
		if i == 0 || p.Down > best.Down {
			best = p
		}
	}
	return best
}
