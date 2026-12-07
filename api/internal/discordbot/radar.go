// api/internal/discordbot/radar.go
//
// The Recruitment Radar's card (plan 2026-12-06-looking-for-guild, task 3): one player who is
// looking for a guild and fits it, posted to the guild's recruiting channel: crest, name, spec,
// level and role, the nights they can raid in the guild's own clock, their note, and a link to
// their character page.
package discordbot

import (
	"context"
	"strconv"

	"github.com/jhunthrop/foreversixty/api/internal/copygen"
	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/lfg"
	"github.com/jhunthrop/foreversixty/api/internal/notify"
)

// radarCopy is the Radar card's words.
var radarCopy = struct {
	Author, Level, Role, Availability, Footer string
}{
	Author:       copygen.DiscordRadarAuthor,
	Level:        copygen.DiscordRadarLevel,
	Role:         copygen.DiscordRadarRole,
	Availability: copygen.DiscordRadarAvailability,
	Footer:       copygen.DiscordRadarFooter,
}

// maxRadarNoteRunes bounds the player's note on the card (the listing holds at most 300).
const maxRadarNoteRunes = 300

var _ lfg.RadarPoster = (*Service)(nil)

// PostRadar implements lfg.RadarPoster: the card in the guild's recruiting channel. No install,
// the bot removed, or no recruiting channel is OutcomeNoBot.
func (s *Service) PostRadar(ctx context.Context, guildID int64, p lfg.RadarPost) (string, error) {
	in, found, err := s.d.Store.InstallFor(ctx, guildID)
	if err != nil {
		return "", err
	}
	if !found || in.RemovedInDiscord || in.RecruitChannelID == nil {
		return guilds.OutcomeNoBot, nil
	}
	msg := Message{Embeds: []notify.Embed{s.radarEmbed(p)}}
	if _, err := s.d.REST.CreateMessage(ctx, *in.RecruitChannelID, msg); err != nil {
		return refusedOr(err)
	}
	return guilds.OutcomeSent, nil
}

// radarEmbed draws one Radar card.
func (s *Service) radarEmbed(p lfg.RadarPost) notify.Embed {
	e := notify.Embed{
		Author: radarCopy.Author, Title: notify.Collapse(p.Name) + " · " + p.SpecClass, URL: p.URL,
		Description: clipRunes(p.Note, maxRadarNoteRunes), Color: accentColor,
		Footer: fill(radarCopy.Footer, "{Guild}", notify.Collapse(p.GuildName)),
	}
	if p.Class != "" {
		e.Thumbnail = s.crestURL(p.Class)
	}
	if p.Level != nil {
		e.Fields = append(e.Fields, notify.EmbedField{Name: radarCopy.Level, Value: strconv.Itoa(*p.Level), Inline: true})
	}
	e.Fields = append(e.Fields, notify.EmbedField{Name: radarCopy.Role, Value: p.Role, Inline: true})
	if p.Availability != "" {
		e.Fields = append(e.Fields, notify.EmbedField{Name: radarCopy.Availability, Value: p.Availability})
	}
	return e
}
