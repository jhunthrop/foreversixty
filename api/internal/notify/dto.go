package notify

import "github.com/jhunthrop/foreversixty/api/internal/auth"

// reasonFailedFiveTimes is why a saved webhook is not posting (spec 10).
const reasonFailedFiveTimes = "failed five times"

// blockOf is the wire shape of a saved webhook. It reads no credential: the
// Webhook it takes does not hold one.
func blockOf(w Webhook) *auth.DiscordBlock {
	block := &auth.DiscordBlock{
		ChannelID: w.ChannelID,
		Name:      w.Name,
		Events: auth.DiscordEvents{
			SimFinished:   w.Events[EventSimFinished],
			UploadParsed:  w.Events[EventUploadParsed],
			UploadPrivate: w.Events[EventUploadPrivate],
		},
		Failures: w.Failures,
		Source:   string(w.Source),
		GuildID:  w.GuildID,
	}
	if w.LastError != "" {
		block.LastError = &w.LastError
	}
	if w.DisabledAt != nil {
		reason := reasonFailedFiveTimes
		block.DisabledReason = &reason
	}
	return block
}
