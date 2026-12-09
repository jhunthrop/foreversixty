// api/internal/guilds/guild_card.go
//
// The guild card's words (design/mocks/discord/dark-ledger guild-card), from the preview facts
// and the shared copy (discord.guildCard.*): the meta line, the raid week, the last night, the
// three columns and the supporters line.
package guilds

import (
	"strconv"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/card"
	"github.com/jhunthrop/foreversixty/api/internal/copygen"
	"github.com/jhunthrop/foreversixty/api/internal/schedule"
	"github.com/jhunthrop/foreversixty/api/internal/textfmt"
)

// lootWords are the loot rules in the card's words.
var lootWords = map[string]string{
	"loot_council": copygen.DiscordGuildCardLootCouncil,
	"dkp":          copygen.DiscordGuildCardLootDkp,
	"epgp":         copygen.DiscordGuildCardLootEpgp,
	"soft_reserve": copygen.DiscordGuildCardLootSoftReserve,
	"gdkp":         copygen.DiscordGuildCardLootGdkp,
	"master_loot":  copygen.DiscordGuildCardLootMasterLoot,
}

// mondayFirst is the card's week from a schedule day (0 = Sunday).
func mondayFirst(day int) int { return (day + 6) % 7 }

// GuildCardInput is the card's input for facts read at now.
func GuildCardInput(p PreviewFacts, now time.Time) card.GuildInput {
	loc := guildLocation(p.Timezone)
	in := card.GuildInput{
		Name: p.Name, Where: p.Where(), Members: copygen.DiscordGuildCardMembers.For(p.Members),
		ProgressLabel:   copygen.DiscordGuildCardProgression,
		RecruitingLabel: copygen.DiscordGuildCardRecruiting,
		NextRaidLabel:   copygen.DiscordGuildCardNextRaid,
		LastLabel:       copygen.DiscordGuildCardLastRaid,
		Level:           p.Level,
	}
	if p.Faction != nil {
		in.Faction = *p.Faction
	}
	if p.Loot != nil {
		in.Loot = lootWords[*p.Loot]
	}
	if p.Supporters > 0 {
		in.Supported = copygen.DiscordGuildCardSupportedBy.For(p.Supporters)
	}
	copy(in.DayLetters[:], strings.Fields(copygen.DiscordGuildCardDayLetters))
	in.RaidDays, in.Hours = raidWeek(p.Schedule, loc, now)
	in.Progress, in.ProgressCount = progressWords(p.Progress)
	in.Recruiting, in.RecruitingText = recruitingWords(p)
	in.NextRaid = copygen.DiscordGuildCardNoRaid
	if p.NextRaid != nil {
		in.NextRaid = textfmt.RaidDay(*p.NextRaid, loc) + ", " + textfmt.Clock(*p.NextRaid, loc)
	}
	if n := p.LastRaid; n != nil {
		in.LastWhere = copygen.Fill(copygen.DiscordGuildCardLastWhere, "{zone}", n.Zone, "{date}", textfmt.RaidDay(n.At, loc))
		in.LastKills = copygen.DiscordGuildCardKills.For(n.Kills)
		in.LastRest = []string{copygen.DiscordGuildCardWipes.For(n.Wipes), copygen.DiscordGuildCardRaiders.For(n.Raiders)}
	}
	return in
}

// raidWeek is the days the schedule raids, Monday first, and its hours line: "Mon, Thu, Sat · 7
// to 10 pm CST" when every slot keeps the same hours, else the days alone.
func raidWeek(slots []RecruitSlot, loc *time.Location, now time.Time) ([7]bool, string) {
	var days [7]bool
	if len(slots) == 0 {
		return days, ""
	}
	names := strings.Fields(copygen.DiscordGuildCardDayNames)
	same := true
	for _, s := range slots {
		days[mondayFirst(s.Day)] = true
		same = same && s.Start == slots[0].Start && s.End == slots[0].End
	}
	var listed []string
	for i, on := range days {
		if on && i < len(names) {
			listed = append(listed, names[i])
		}
	}
	list := strings.Join(listed, ", ")
	if !same {
		return days, list
	}
	at := func(hhmm string) time.Time {
		y, m, d := now.In(loc).Date()
		mins := schedule.Clock(hhmm)
		return time.Date(y, m, d, mins/60, mins%60, 0, 0, loc)
	}
	start, end := at(slots[0].Start), at(slots[0].End)
	return days, copygen.Fill(copygen.DiscordGuildCardHours, "{days}", list,
		"{start}", clockBare(start, end, loc), "{end}", textfmt.Clock(end, loc), "{zone}", end.Format("MST"))
}

// clockBare is the start's clock without its am or pm when the end shares it: "7" in "7 to 10 pm".
func clockBare(start, end time.Time, loc *time.Location) string {
	s, e := textfmt.Clock(start, loc), textfmt.Clock(end, loc)
	if s[len(s)-2:] == e[len(e)-2:] {
		return strings.TrimSuffix(s[:len(s)-3], " ")
	}
	return s
}

// progressWords is the raid and its count ("Onyxia's Lair", "1/1"), or the no-kill words.
func progressWords(p RaidProgress) (string, string) {
	if p.Down == 0 {
		return copygen.DiscordGuildCardNoKill, ""
	}
	return p.Raid, strconv.Itoa(p.Down) + "/" + strconv.Itoa(p.Total)
}

// recruitingWords are the wanted classes for their crests, or the words when the guild wants no
// class in particular or is closed.
func recruitingWords(p PreviewFacts) ([]string, string) {
	if !p.Open {
		return nil, copygen.DiscordGuildCardRecruitingClosed
	}
	var classes []string
	for _, w := range p.Wanted {
		classes = append(classes, w.Class)
	}
	if len(classes) == 0 {
		return nil, copygen.DiscordGuildCardRecruitingOpen
	}
	return classes, ""
}
