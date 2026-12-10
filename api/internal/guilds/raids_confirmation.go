// api/internal/guilds/raids_confirmation.go
//
// The sign-up PUT's confirmation: the line the apps post in place of a raid notification after
// a player answered from it without opening the app (spec 2026-11-08-app-flows F1). It is
// composed here, after the write, so it can hold what only the answer knows: a Late's minutes
// and the arrival time in the guild's raid time zone. The words are push.event.raid* in
// apps/shared/copy/server.json, the answer word is shared.raid.answer.* (answerWords).
package guilds

import (
	"strconv"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/copygen"
	"github.com/jhunthrop/foreversixty/api/internal/textfmt"
)

// SignupConfirmation is the notification the app posts after a background answer.
type SignupConfirmation struct {
	Title string `json:"title"`
	Body  string `json:"body"`
}

// signupConfirmation words the answer state (with a Late's minutes) for name on raid; moved
// is the character rule R3 moved to Bench, nil when none.
func signupConfirmation(raid RaidView, name, state string, lateMinutes *int16, moved *string) SignupConfirmation {
	tz := ""
	if raid.GuildTimezone != nil {
		tz = *raid.GuildTimezone
	}
	loc := textfmt.Location(tz)
	pull := raid.StartsAt
	answer := answerWords[state]
	c := SignupConfirmation{Title: copygen.Fill(copygen.PushEventRaidAnswered, "{raid}", raid.ZoneName, "{answer}", answer)}
	switch {
	case state == SignupLate && lateMinutes != nil:
		c.Title = copygen.Fill(copygen.PushEventRaidAnsweredLate, "{raid}", raid.ZoneName, "{answer}", answer,
			"{minutes}", strconv.Itoa(int(*lateMinutes)))
		arrival := pull.Add(time.Duration(*lateMinutes) * time.Minute)
		c.Body = copygen.Fill(copygen.PushEventRaidArriving, "{name}", name, "{time}", textfmt.RaidClock(arrival, loc))
	case isAttending(state):
		c.Body = copygen.Fill(copygen.PushEventRaidPull, "{name}", name, "{time}", textfmt.RaidClock(pull, loc))
	default:
		c.Body = copygen.Fill(copygen.PushEventRaidName, "{name}", name)
	}
	if moved != nil {
		c.Body += " " + copygen.Fill(copygen.RaidMoved, "{name}", *moved)
	}
	return c
}
