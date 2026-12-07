// api/internal/guilds/recruit_details.go
//
// The recruiting card's structured details (migration 0112; plan 2026-12-06-recruiting-guilds,
// task 1): play style, loot rules, language and the raid schedule as weekly slots in the guild's
// raid time zone. One table of values here; the web's labels mirror it (web/src/lib/guild/
// directory.ts).
package guilds

import (
	"fmt"
	"regexp"
	"slices"
	"sort"
	"strings"
	"time"
)

const (
	// recruitScheduleMax is the most weekly raid slots a card carries, one a day.
	recruitScheduleMax = 7
	// recruitScheduleUpcoming is how many upcoming raid times a schedule stands in for when no
	// raid is planned.
	recruitScheduleUpcoming = 3
	// recruitDefaultLanguage is the language a card reads as until the officers say otherwise.
	recruitDefaultLanguage = "en"
	// minutesPerDay and minutesPerWeek bound the weekly clock schedule slots live on.
	minutesPerDay  = 24 * 60
	minutesPerWeek = 7 * minutesPerDay
)

// RecruitPlayStyles and RecruitLootRules are the values the 0112 checks allow.
var (
	RecruitPlayStyles = []string{"casual", "semi_hardcore", "hardcore"}
	RecruitLootRules  = []string{"loot_council", "dkp", "epgp", "soft_reserve", "gdkp", "master_loot"}
)

var (
	languageCode = regexp.MustCompile(`^[a-z]{2}$`)
	clockHHMM    = regexp.MustCompile(`^([01][0-9]|2[0-3]):[0-5][0-9]$`)
)

// RecruitSlot is one weekly raid: Day 0-6 (0 = Sunday), Start and End "HH:MM" in the guild's
// raid time zone; an End before Start runs past midnight.
type RecruitSlot struct {
	Day   int    `json:"day"`
	Start string `json:"start"`
	End   string `json:"end"`
}

// clockMinutes reads "HH:MM" as minutes after midnight; the caller has validated it.
func clockMinutes(hhmm string) int {
	var h, m int
	_, _ = fmt.Sscanf(hhmm, "%d:%d", &h, &m)
	return h*60 + m
}

// clockOf words minutes after midnight as "HH:MM".
func clockOf(minutes int) string {
	minutes = ((minutes % minutesPerDay) + minutesPerDay) % minutesPerDay
	return fmt.Sprintf("%02d:%02d", minutes/60, minutes%60)
}

// guildLocation is the guild's raid time zone, UTC when unset or unknown.
func guildLocation(tz *string) *time.Location {
	if tz == nil || *tz == "" {
		return time.UTC
	}
	loc, err := time.LoadLocation(*tz)
	if err != nil {
		return time.UTC
	}
	return loc
}

// validClock reports whether s is "HH:MM" on a 24-hour clock.
func validClock(s string) bool { return clockHHMM.MatchString(s) }

// validSchedule checks every slot and orders them by day, then start.
func validSchedule(in []RecruitSlot) ([]RecruitSlot, error) {
	if len(in) > recruitScheduleMax {
		return nil, ErrInvalidRecruit{"schedule", fmt.Sprintf("at most %d raids a week", recruitScheduleMax)}
	}
	out := make([]RecruitSlot, 0, len(in))
	for _, s := range in {
		if s.Day < 0 || s.Day > 6 {
			return nil, ErrInvalidRecruit{"schedule", "day is 0 (Sunday) to 6 (Saturday)"}
		}
		if !validClock(s.Start) || !validClock(s.End) {
			return nil, ErrInvalidRecruit{"schedule", "start and end are times like 20:00"}
		}
		if s.Start == s.End {
			return nil, ErrInvalidRecruit{"schedule", "a raid ends after it starts"}
		}
		out = append(out, s)
	}
	sort.SliceStable(out, func(i, j int) bool {
		if out[i].Day != out[j].Day {
			return out[i].Day < out[j].Day
		}
		return out[i].Start < out[j].Start
	})
	return out, nil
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

// weekMinute is a slot's start as minutes after Sunday 00:00 of its zone's week.
func (s RecruitSlot) weekMinute() int { return s.Day*minutesPerDay + clockMinutes(s.Start) }

// length is the slot's length in minutes; an end before the start runs past midnight.
func (s RecruitSlot) length() int {
	return ((clockMinutes(s.End)-clockMinutes(s.Start))%minutesPerDay + minutesPerDay) % minutesPerDay
}

// slotStarts answers the next n start times of the schedule after now, in loc, oldest first.
func slotStarts(schedule []RecruitSlot, loc *time.Location, now time.Time, n int) []time.Time {
	if len(schedule) == 0 || n <= 0 {
		return nil
	}
	local := now.In(loc)
	midnight := time.Date(local.Year(), local.Month(), local.Day(), 0, 0, 0, 0, loc)
	var out []time.Time
	// Two weeks covers n up to two raids per slot, more than the card ever asks.
	for offset := 0; offset < 14 && len(out) < n; offset++ {
		day := midnight.AddDate(0, 0, offset)
		for _, s := range schedule {
			if s.Day != int(day.Weekday()) {
				continue
			}
			m := clockMinutes(s.Start)
			at := time.Date(day.Year(), day.Month(), day.Day(), m/60, m%60, 0, 0, loc)
			if at.After(now) {
				out = append(out, at.UTC())
			}
		}
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Before(out[j]) })
	if len(out) > n {
		out = out[:n]
	}
	return out
}

// localSchedule converts the guild's slots from its zone to the viewer's, for the week holding
// now: each slot keeps its length and lands on the viewer's weekday (an evening raid that crosses
// midnight for the viewer moves to the next day). Ordered by day, then start.
func localSchedule(schedule []RecruitSlot, guildLoc, viewerLoc *time.Location, now time.Time) []RecruitSlot {
	out := make([]RecruitSlot, 0, len(schedule))
	local := now.In(guildLoc)
	sunday := time.Date(local.Year(), local.Month(), local.Day()-int(local.Weekday()), 0, 0, 0, 0, guildLoc)
	for _, s := range schedule {
		m := clockMinutes(s.Start)
		at := time.Date(sunday.Year(), sunday.Month(), sunday.Day()+s.Day, m/60, m%60, 0, 0, guildLoc).In(viewerLoc)
		start := at.Hour()*60 + at.Minute()
		out = append(out, RecruitSlot{Day: int(at.Weekday()), Start: clockOf(start), End: clockOf(start + s.length())})
	}
	sort.SliceStable(out, func(i, j int) bool { return out[i].weekMinute() < out[j].weekMinute() })
	return out
}
