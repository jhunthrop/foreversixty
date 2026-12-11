package upgrades

// RaidLevel is the one BiS band there is: the raid lists are ranked at level 60 only, and
// upgrades and the Forever Score are for level 60 characters (raid first, ruling 6).
const RaidLevel = 60

// RaidBand is the BiS band a character reads: RaidLevel at level 60 and over; false below
// 60 or when the level is unknown.
func RaidBand(level *int) (int, bool) {
	if level == nil || *level < RaidLevel {
		return 0, false
	}
	return RaidLevel, true
}
