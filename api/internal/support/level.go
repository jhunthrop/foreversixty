package support

// LevelFor is the level a guild earns with boosts counted boosts: the highest threshold met, 0
// below the first.
func LevelFor(boosts int) int {
	level := 0
	for _, t := range Settings.Levels {
		if boosts >= t.Boosts {
			level = t.Level
		}
	}
	return level
}

// Effective is the level a guild shows: the higher of what it earned and the owner's override.
func Effective(earned int, override *int) int {
	if override != nil && *override > earned {
		return *override
	}
	return earned
}

// NextLevel is the next level above what boosts earn and how many more boosts reach it; ok is
// false at the top level.
func NextLevel(boosts int) (level, boostsNeeded int, ok bool) {
	for _, t := range Settings.Levels {
		if boosts < t.Boosts {
			return t.Level, t.Boosts - boosts, true
		}
	}
	return 0, 0, false
}

// ValidBoosts reports whether n is a boost count one supporter may give a guild.
func ValidBoosts(n int) bool { return n >= 1 && n <= Settings.MaxBoosts }
