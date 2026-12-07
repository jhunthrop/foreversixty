// api/internal/guilds/recruit_details.go
//
// The recruiting card's structured details (migration 0112; plan 2026-12-06-recruiting-guilds,
// task 1): play style, loot rules, language and the raid schedule as weekly slots in the guild's
// raid time zone. One table of values here; the web's labels mirror it (web/src/lib/guild/
// directory.ts).
package guilds

import (
	"errors"
	"regexp"
	"slices"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/schedule"
)

const (
	// recruitScheduleMax is the most weekly raid slots a card carries, one a day.
	recruitScheduleMax = 7
	// recruitScheduleUpcoming is how many upcoming raid times a schedule stands in for when no
	// raid is planned.
	recruitScheduleUpcoming = 3
	// recruitDefaultLanguage is the language a card reads as until the officers say otherwise.
	recruitDefaultLanguage = "en"
)

// RecruitPlayStyles and RecruitLootRules are the values the 0114 and 0118 checks allow. GDKP is
// not offered: Blizzard bans GDKP runs in Classic, and the directory never advertises one.
var (
	RecruitPlayStyles = []string{"casual", "semi_hardcore", "hardcore"}
	RecruitLootRules  = []string{"loot_council", "dkp", "epgp", "soft_reserve", "master_loot"}
)

var languageCode = regexp.MustCompile(`^[a-z]{2}$`)

// RecruitSlot is one weekly raid: Day 0-6 (0 = Sunday), Start and End "HH:MM" in the guild's
// raid time zone; an End before Start runs past midnight.
type RecruitSlot = schedule.Slot

// guildLocation is the guild's raid time zone, UTC when unset or unknown.
func guildLocation(tz *string) *time.Location {
	if tz == nil {
		return time.UTC
	}
	return schedule.Location(*tz)
}

// validSchedule checks every slot and orders them by day, then start.
func validSchedule(in []RecruitSlot) ([]RecruitSlot, error) {
	out, err := schedule.Normalize(in, recruitScheduleMax)
	var bad schedule.ErrSlot
	if errors.As(err, &bad) {
		return nil, ErrInvalidRecruit{"schedule", bad.Rule}
	}
	return out, err
}

// validChoice trims and lowercases v; "" clears the field, anything else must be one of allowed.
func validChoice(field string, v *string, allowed []string) (*string, error) {
	if v == nil {
		return nil, nil
	}
	s := strings.ToLower(strings.TrimSpace(*v))
	if s != "" && !slices.Contains(allowed, s) {
		return nil, ErrInvalidRecruit{field, "one of " + strings.Join(allowed, ", ")}
	}
	return &s, nil
}

// validLanguage is a lowercase ISO 639-1 code; "" means the default.
func validLanguage(v *string) (*string, error) {
	if v == nil {
		return nil, nil
	}
	s := strings.ToLower(strings.TrimSpace(*v))
	if s == "" {
		s = recruitDefaultLanguage
	}
	if !languageCode.MatchString(s) {
		return nil, ErrInvalidRecruit{"language", "a two-letter language code like en"}
	}
	return &s, nil
}
