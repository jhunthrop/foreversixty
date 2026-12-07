// api/internal/guilds/applicant_event.go
//
// guild.applicant (spec 2026-11-08-app-flows F3): when someone applies, the guild's officers
// hear it. The push opens the applicant sheet (/app/guild/{id}/applicants/{app}) and offers
// Accept and Decline; Review is the notification itself. Published after the application
// commits, off the request; a failure never fails the application.
package guilds

import (
	"context"
	"fmt"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/jhunthrop/foreversixty/api/internal/events"
)

// applicantBodyMax is how many runes of a message a thread's notification carries.
const applicantBodyMax = 140

// applicantCopy is the words of guild.applicant (top bar spec, section 9 item 7): the title names
// the applicant, the body what they bring.
var applicantCopy = struct {
	Title, Unknown, ItemLevel, Separator, Accept, Decline string
}{
	Title:     "%s applied",
	Unknown:   "Applied to %s.",
	ItemLevel: "%d item level",
	Separator: " · ",
	Accept:    "Accept",
	Decline:   "Decline",
}

// ApplicantPagePath is the app's applicant sheet for one application.
func ApplicantPagePath(guildID, applicationID int64) string {
	return fmt.Sprintf("/app/guild/%d/applicants/%d", guildID, applicationID)
}

// publishApplicant tells the guild's officers about application a, off the request.
func (s *Service) publishApplicant(ctx context.Context, guildID int64, a Application) {
	s.background(ctx, func(ctx context.Context) []events.Event {
		g, err := s.Store.getGuild(ctx, guildID)
		if err != nil {
			s.logger().Error("guilds", "op", "applicant_event", "guild_id", guildID, "err", err)
			return nil
		}
		return []events.Event{s.applicantEvent(g, a)}
	})
}

// applicantEvent is guild.applicant for application a of guild g. The app opens the applicant
// sheet; the web the Applications page with the application open. Crest and data's class colour
// the applicant's name.
func (s *Service) applicantEvent(g Guild, a Application) events.Event {
	id := strconv.FormatInt(a.ID, 10)
	gid := strconv.FormatInt(a.GuildID, 10)
	e := events.Event{
		Kind:      events.GuildApplicant,
		Audience:  events.Audience{Kind: events.ToGuildOfficers, GuildID: a.GuildID},
		DedupeKey: string(events.GuildApplicant) + ":" + id,
		Title:     applicantTitle(a.Character),
		Body:      applicantBody(g.Name, a),
		Link:      s.PublicBaseURL + ApplicantPagePath(a.GuildID, a.ID),
		WebLink:   ApplicationWebPath(GuildPagePath(g), a.ID),
		Thread:    "guild-" + gid + "-applicants",
		Collapse:  string(events.GuildApplicant) + "-" + id,
		Actions:   applicantActions(a.GuildID, a.ID),
		// The apps word an action's result from these (round 7 row 2), never from the title.
		Data: map[string]string{"guild_id": gid, "application_id": id,
			"applicant_name": a.Character.Name, "applicant": applicantLine(a.Character)},
	}
	if c := a.Character.Class; c != nil && *c != "" {
		e.Crest, e.Data["class"] = *c, *c
	}
	return e
}

// applicantActions are Accept and Decline: each POSTs the officer's decision with no body.
func applicantActions(guildID, applicationID int64) []events.Action {
	action := func(decision, title string) events.Action {
		return events.Action{ID: "application_" + decision, Title: title, Method: "POST",
			Path: fmt.Sprintf("/v1/guilds/%d/applications/%d/%s", guildID, applicationID, decision)}
	}
	return []events.Action{action("accept", applicantCopy.Accept), action("decline", applicantCopy.Decline)}
}

// applicantTitle names the applicant: "Mirelle applied".
func applicantTitle(c ApplicantCharacter) string {
	return fmt.Sprintf(applicantCopy.Title, c.Name)
}

// applicantLine is the applicant as the apps word them, "Mirelle, Holy Priest 60", each part
// only when known.
func applicantLine(c ApplicantCharacter) string {
	if who := applicantWho(c); who != "" {
		return c.Name + ", " + who
	}
	return c.Name
}

// applicantWho is the applicant's spec, class and level, "Holy Priest 60", each only when known.
func applicantWho(c ApplicantCharacter) string {
	var words []string
	for _, w := range []*string{c.SpecName, c.Class} {
		if w != nil && *w != "" {
			words = append(words, capitalize(*w))
		}
	}
	if c.Level != nil && *c.Level > 0 {
		words = append(words, strconv.Itoa(*c.Level))
	}
	return strings.Join(words, " ")
}

// applicantBody is what the applicant brings, each part only when known: "Holy Priest 60 ·
// Healer · 63 item level"; "Applied to {guild}." when nothing is.
func applicantBody(guildName string, a Application) string {
	c := a.Character
	var parts []string
	if who := applicantWho(c); who != "" {
		parts = append(parts, who)
	}
	if c.Group != nil && *c.Group != "" {
		parts = append(parts, capitalize(*c.Group))
	}
	if c.ItemLevel != nil && *c.ItemLevel > 0 {
		parts = append(parts, fmt.Sprintf(applicantCopy.ItemLevel, *c.ItemLevel))
	}
	if len(parts) == 0 {
		return fmt.Sprintf(applicantCopy.Unknown, guildName)
	}
	return strings.Join(parts, applicantCopy.Separator)
}

// capitalize upper-cases a word's first letter ("priest" reads "Priest").
func capitalize(w string) string {
	r, size := utf8.DecodeRuneInString(w)
	return strings.ToUpper(string(r)) + w[size:]
}
