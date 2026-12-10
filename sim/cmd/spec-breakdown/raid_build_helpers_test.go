package main

import (
	"github.com/jhunthrop/foreversixty/sim/leveling"
	"github.com/jhunthrop/foreversixty/sim/raidbuilds"
)

// raidBuildDigits is spec's default raid build (raidbuilds.DefaultBuild)
// split into the client build its code names and its three trees' digits.
func raidBuildDigits(spec string) (string, [3]string, error) {
	code, err := raidbuilds.DefaultBuild("../../..", spec)
	if err != nil {
		return "", [3]string{}, err
	}
	return leveling.ParseBuildCode(code)
}
