package discordbot

import (
	"strconv"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/copygen"
	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/notify"
)

// The custom-id shape of a raid post button.
const (
	raidIDPrefix = "raid"
	// pickIDPrefix leads the character select's custom id (the press flow reads it).
	pickIDPrefix = "pick"
	idSeparator  = ":"
	idParts      = 3
)

// Raid statuses as the guilds store writes them.
const (
	statusCancelled = "cancelled"
	statusDone      = "done"
	statusLocked    = "locked"
)

// signUpStates are the five sign-up buttons, in row order: Label is the answer every surface
// shows (shared.raid.answer.*: Going, Late, Bench, Maybe, Can't), on the button and in a sentence.
var signUpStates = []struct{ State, Label string }{
	{guilds.SignupIn, copygen.SharedRaidAnswerGoing},
	{guilds.SignupLate, copygen.SharedRaidAnswerLate},
	{guilds.SignupBench, copygen.SharedRaidAnswerBench},
	{guilds.SignupMaybe, copygen.SharedRaidAnswerMaybe},
	{guilds.SignupOut, copygen.SharedRaidAnswerCant},
}

// answerWord is a sign-up state's answer (Going, Late, Bench, Maybe, Can't); false for none.
func answerWord(state string) (string, bool) {
	for _, s := range signUpStates {
		if s.State == state {
			return s.Label, true
		}
	}
	return "", false
}

// answerRows are the sign-up answers on one row and the link after them on its own: five
// answers fill a Discord row.
func answerRows(answers ActionRow, link Component) []ActionRow {
	return append([]ActionRow{answers}, rowOf(link)...)
}

// postCopy is the words of the post's buttons.
var postCopy = struct{ RaidPage, OpenNight string }{
	RaidPage:  copygen.SharedHomeRaidPageLink,
	OpenNight: copygen.DiscordPostOpenNight,
}

// PostState is the look of a raid's post at now: cancelled, then done, then ended once the
// end has come, then locked, then moved until the raid starts, else open.
func PostState(status string, startsAt, endsAt time.Time, movedFrom *time.Time, now time.Time) notify.RaidPostState {
	switch {
	case status == statusCancelled:
		return notify.PostCancelled
	case status == statusDone:
		return notify.PostDone
	case !now.Before(endsAt):
		return notify.PostEnded
	case status == statusLocked:
		return notify.PostLocked
	case movedFrom != nil && now.Before(startsAt):
		return notify.PostMoved
	}
	return notify.PostOpen
}

// PostMessage is the bot's raid post in p.State: the one embed and its one row. Every
// state sends its row (possibly empty), so an edit clears buttons a state no longer has.
func PostMessage(p notify.RaidPost, raidURL, nightURL string, now time.Time) Message {
	return Message{Embeds: []notify.Embed{notify.RaidPostEmbed(p, now)}, Components: postRows(p, raidURL, nightURL)}
}

func postRows(p notify.RaidPost, raidURL, nightURL string) []ActionRow {
	switch p.State {
	case notify.PostDone:
		return rowOf(linkButton(postCopy.OpenNight, nightURL))
	case notify.PostCancelled:
		return rowOf(linkButton(postCopy.RaidPage, raidURL))
	}
	live := p.State == notify.PostOpen || p.State == notify.PostMoved || p.State == notify.PostTomorrow
	row := make(ActionRow, 0, len(signUpStates))
	for _, s := range signUpStates {
		answer := answerButton(s.Label, raidCustomID(p.RaidID, s.State))
		answer.Disabled = !live
		row = append(row, answer)
	}
	return answerRows(row, linkButton(postCopy.RaidPage, raidURL))
}

// answerButton is one of the four sign-up answers. All four share the neutral Secondary style:
// a post or card cannot show each viewer's own answer, and a coloured In read as already
// chosen (owner, 2026-10-31).
func answerButton(label, customID string) Component {
	return Component{Kind: KindButton, Style: StyleSecondary, Label: label, CustomID: customID}
}

// rowOf is one action row of the components that can be sent: a link button with no url is
// left out, and no components is no row (an edit sends an empty list).
func rowOf(components ...Component) []ActionRow {
	row := make(ActionRow, 0, len(components))
	for _, c := range components {
		if c.Style != StyleLink || c.URL != "" {
			row = append(row, c)
		}
	}
	if len(row) == 0 {
		return nil
	}
	return []ActionRow{row}
}

func linkButton(label, url string) Component {
	return Component{Kind: KindButton, Style: StyleLink, Label: label, URL: url}
}

// raidCustomID is a post button's custom id: raid:{raid}:{state}.
func raidCustomID(raidID int64, state string) string {
	return strings.Join([]string{raidIDPrefix, strconv.FormatInt(raidID, 10), state}, idSeparator)
}

// parseRaidCustomID reads a post button's custom id; ok is false for any other shape.
func parseRaidCustomID(id string) (raidID int64, state string, ok bool) {
	parts := strings.Split(id, idSeparator)
	if len(parts) != idParts || parts[0] != raidIDPrefix || !knownSignUpState(parts[2]) {
		return 0, "", false
	}
	raidID, err := strconv.ParseInt(parts[1], 10, 64)
	if err != nil || raidID <= 0 {
		return 0, "", false
	}
	return raidID, parts[2], true
}

func knownSignUpState(state string) bool {
	for _, s := range signUpStates {
		if s.State == state {
			return true
		}
	}
	return false
}
