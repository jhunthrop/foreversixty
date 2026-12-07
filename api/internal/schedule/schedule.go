// api/internal/schedule/schedule.go
//
// Weekly raid slots on a 24-hour clock, shared by the recruiting card (a guild's raid nights,
// guilds.RecruitSlot) and Looking for guild (a player's availability, internal/lfg): validation,
// conversion between time zones, the day and hour filters and the overlap the matchers score.
package schedule

import (
	"fmt"
	"regexp"
	"slices"
	"sort"
	"strings"
	"time"
)

const (
	// MinutesPerDay and MinutesPerWeek bound the weekly clock slots live on.
	MinutesPerDay  = 24 * 60
	MinutesPerWeek = 7 * MinutesPerDay
	// NoClock marks an unset after or before filter.
	NoClock = -1
)

var clockHHMM = regexp.MustCompile(`^([01][0-9]|2[0-3]):[0-5][0-9]$`)

// Slot is one weekly window: Day 0-6 (0 = Sunday), Start and End "HH:MM" in its owner's time
// zone; an End before Start runs past midnight.
type Slot struct {
	Day   int    `json:"day"`
	Start string `json:"start"`
	End   string `json:"end"`
}

// ErrSlot is a slot list that breaks a rule; Rule words it for the player.
type ErrSlot struct{ Rule string }

func (e ErrSlot) Error() string { return "schedule: " + e.Rule }

// Clock reads "HH:MM" as minutes after midnight; the caller has validated it.
func Clock(hhmm string) int {
	var h, m int
	_, _ = fmt.Sscanf(hhmm, "%d:%d", &h, &m)
	return h*60 + m
}

// ClockOf words minutes after midnight as "HH:MM".
func ClockOf(minutes int) string {
	minutes = ((minutes % MinutesPerDay) + MinutesPerDay) % MinutesPerDay
	return fmt.Sprintf("%02d:%02d", minutes/60, minutes%60)
}

// ValidClock reports whether s is "HH:MM" on a 24-hour clock.
func ValidClock(s string) bool { return clockHHMM.MatchString(s) }

// Location is the named IANA zone, UTC when empty or unknown.
func Location(name string) *time.Location {
	if name == "" {
		return time.UTC
	}
	loc, err := time.LoadLocation(name)
	if err != nil {
		return time.UTC
	}
	return loc
}

// ParseZone reads an IANA zone a client sent; ok is false for anything else (LoadLocation also
// reads a path, and an IANA name never holds "..").
func ParseZone(name string) (*time.Location, bool) {
	if strings.Contains(name, "..") || strings.HasPrefix(name, "/") {
		return nil, false
	}
	loc, err := time.LoadLocation(name)
	if err != nil {
		return nil, false
	}
	return loc, true
}

// Normalize checks every slot (at most limit) and orders them by day, then start.
func Normalize(in []Slot, limit int) ([]Slot, error) {
	if len(in) > limit {
		return nil, ErrSlot{fmt.Sprintf("at most %d a week", limit)}
	}
	out := make([]Slot, 0, len(in))
	for _, s := range in {
		if s.Day < 0 || s.Day > 6 {
			return nil, ErrSlot{"day is 0 (Sunday) to 6 (Saturday)"}
		}
		if !ValidClock(s.Start) || !ValidClock(s.End) {
			return nil, ErrSlot{"start and end are times like 20:00"}
		}
		if s.Start == s.End {
			return nil, ErrSlot{"a window ends after it starts"}
		}
		out = append(out, s)
	}
	sort.SliceStable(out, func(i, j int) bool { return out[i].WeekMinute() < out[j].WeekMinute() })
	return out, nil
}

// WeekMinute is the slot's start as minutes after Sunday 00:00 of its zone's week.
func (s Slot) WeekMinute() int { return s.Day*MinutesPerDay + Clock(s.Start) }

// Length is the slot's length in minutes; an end before the start runs past midnight.
func (s Slot) Length() int {
	return ((Clock(s.End)-Clock(s.Start))%MinutesPerDay + MinutesPerDay) % MinutesPerDay
}

// Starts answers the next n start times of the slots after now, in loc, oldest first.
func Starts(slots []Slot, loc *time.Location, now time.Time, n int) []time.Time {
	if len(slots) == 0 || n <= 0 {
		return nil
	}
	local := now.In(loc)
	midnight := time.Date(local.Year(), local.Month(), local.Day(), 0, 0, 0, 0, loc)
	var out []time.Time
	// Two weeks covers n up to two per slot, more than any caller asks.
	for offset := 0; offset < 14 && len(out) < n; offset++ {
		day := midnight.AddDate(0, 0, offset)
		for _, s := range slots {
			if s.Day != int(day.Weekday()) {
				continue
			}
			m := Clock(s.Start)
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

// Local converts slots from one zone to another for the week holding now: each slot keeps its
// length and lands on the target's weekday (an evening window that crosses midnight for the
// viewer moves to the next day). Ordered by day, then start.
func Local(slots []Slot, from, to *time.Location, now time.Time) []Slot {
	out := make([]Slot, 0, len(slots))
	local := now.In(from)
	sunday := time.Date(local.Year(), local.Month(), local.Day()-int(local.Weekday()), 0, 0, 0, 0, from)
	for _, s := range slots {
		m := Clock(s.Start)
		at := time.Date(sunday.Year(), sunday.Month(), sunday.Day()+s.Day, m/60, m%60, 0, 0, from).In(to)
		start := at.Hour()*60 + at.Minute()
		out = append(out, Slot{Day: int(at.Weekday()), Start: ClockOf(start), End: ClockOf(start + s.Length())})
	}
	sort.SliceStable(out, func(i, j int) bool { return out[i].WeekMinute() < out[j].WeekMinute() })
	return out
}

// Filter is a viewer's days and hours: Days 0-6 (empty is any day), After and Before minutes
// after midnight or NoClock.
type Filter struct {
	Days          []int
	After, Before int
}

// Asks reports whether the filter asks for any days or hours.
func (f Filter) Asks() bool { return len(f.Days) > 0 || f.After != NoClock || f.Before != NoClock }

// Fits reports whether any slot (in the filter's zone) falls on one of its days and starts within
// its hours.
func Fits(slots []Slot, f Filter) bool {
	for _, s := range slots {
		start := Clock(s.Start)
		if len(f.Days) > 0 && !slices.Contains(f.Days, s.Day) {
			continue
		}
		if f.After != NoClock && start < f.After {
			continue
		}
		if f.Before != NoClock && start > f.Before {
			continue
		}
		return true
	}
	return false
}

// Overlap is how many minutes a week the two slot lists share, both in the same zone. A slot
// that runs past Saturday midnight wraps to Sunday.
func Overlap(a, b []Slot) int {
	total := 0
	for _, x := range a {
		for _, y := range b {
			total += pairOverlap(x, y)
		}
	}
	return total
}

func pairOverlap(x, y Slot) int {
	xs, xe := x.WeekMinute(), x.WeekMinute()+x.Length()
	got := 0
	for _, shift := range []int{-MinutesPerWeek, 0, MinutesPerWeek} {
		ys := y.WeekMinute() + shift
		if lo, hi := max(xs, ys), min(xe, ys+y.Length()); hi > lo {
			got += hi - lo
		}
	}
	return got
}
