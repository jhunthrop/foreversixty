// api/internal/guilds/raids_discord.go
//
// The raid posts to the guild's Discord channel (design/specs/2026-10-26-guild-raids.md
// §6.2): raid_posted on a create, raid_changed on a time change or a cancel. A post needs
// the box ticked on that save, runs after the write commits, and never fails the request.
// Counts are those at posting; the message is never edited.
package guilds

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"slices"
	"strings"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/httpx"
	"github.com/jhunthrop/foreversixty/api/internal/notify"
)

// RaidEvents is the guild channel's poster (notify.GuildDeliverer); nil posts nothing.
type RaidEvents interface {
	RaidPosted(ctx context.Context, guildID int64, e notify.RaidPosted)
	RaidChanged(ctx context.Context, guildID int64, e notify.RaidChanged)
	// ReportReady posts the raid-night report; posted is false when it did not reach a channel.
	ReportReady(ctx context.Context, guildID int64, e notify.ReportReady) (posted bool, err error)
	// RaidReminder sends the day-before reminder; sent is false when it reached no channel.
	RaidReminder(ctx context.Context, guildID int64, e notify.RaidPosted) (ref notify.ReminderRef, sent bool, err error)
	// RaidReminderWithdrawn deletes a sent reminder again; a failure is logged, never returned.
	RaidReminderWithdrawn(ctx context.Context, guildID int64, ref notify.ReminderRef)
}

// raidPathFormat is the raid page under the guild page's path.
const raidPathFormat = "%s/raids/%d"

// cancelRequest is the optional body of POST …/raids/{raid}/cancel.
type cancelRequest struct {
	PostToDiscord *bool `json:"post_to_discord"`
}

// ticked reports whether the save carried the box, ticked.
func ticked(box *bool) bool { return box != nil && *box }

// decodeOptionalJSON is decodeJSON for a body that may be empty.
func decodeOptionalJSON(w http.ResponseWriter, r *http.Request, v any) error {
	err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxJSONBody)).Decode(v)
	if err == nil || errors.Is(err, io.EOF) {
		return nil
	}
	httpx.WriteError(w, r, http.StatusBadRequest, "invalid", "body must be JSON", nil)
	return err
}

// rememberDiscordDefaults stores the two boxes as the guild's remembered defaults when the
// save carried either, on the webhook channel and on the bot's install, so whichever posts
// reads them back. A box the save left out keeps that destination's own current default. A
// failure is logged: the raid itself was saved.
func (s *Service) rememberDiscordDefaults(ctx context.Context, guildID int64, post, remind *bool) {
	if post == nil && remind == nil {
		return
	}
	if s.discordOn() {
		s.rememberOnWebhook(ctx, guildID, post, remind)
	}
	if s.botOn() {
		s.rememberOnInstall(ctx, guildID, post, remind)
	}
}

func (s *Service) rememberOnWebhook(ctx context.Context, guildID int64, post, remind *bool) {
	w, connected, err := s.Discord.GuildChannel(ctx, guildID)
	if err != nil || !connected {
		// No channel saved has nothing to remember the boxes on.
		s.logDiscordDefaults(guildID, "webhook", err)
		return
	}
	p, r := boxOr(post, w.PostDefault), boxOr(remind, w.RemindDefault)
	s.logDiscordDefaults(guildID, "webhook", s.Discord.SetGuildDiscordDefaults(ctx, guildID, p, r))
}

func (s *Service) rememberOnInstall(ctx context.Context, guildID int64, post, remind *bool) {
	d, err := s.Bot.Destination(ctx, guildID)
	if err != nil {
		s.logDiscordDefaults(guildID, "bot", err)
		return
	}
	p, r := boxOr(post, d.PostDefault), boxOr(remind, d.RemindDefault)
	s.logDiscordDefaults(guildID, "bot", s.Bot.SetDiscordDefaults(ctx, guildID, p, r))
}

// boxOr is the save's box, else the destination's current default.
func boxOr(box *bool, current bool) bool {
	if box != nil {
		return *box
	}
	return current
}

func (s *Service) logDiscordDefaults(guildID int64, destination string, err error) {
	if err != nil {
		s.logger().Error("guilds", "op", "raid_discord_defaults", "guild_id", guildID, "destination", destination, "err", err)
	}
}

// raidPost is what every raid embed needs for one raid view, in the guild's terms.
func (s *Service) raidPost(ctx context.Context, g Guild, v RaidView) notify.RaidPosted {
	in := notify.RaidPosted{
		GuildName: g.Name, Title: v.Title, StartsAt: v.StartsAt,
		RaidID:  v.ID,
		Zone:    v.Zone,
		RaidURL: strings.TrimRight(s.PublicBaseURL, "/") + RaidPagePath(GuildPagePath(g), v.ID),
		Counts: notify.RaidCounts{
			In: v.Counts.In, Late: v.Counts.Late, Bench: v.Counts.Bench, Out: v.Counts.Out,
			Tanks: v.Counts.Tanks, Healers: v.Counts.Healers, DPS: v.Counts.DPS,
		},
		Roster: rosterLines(v.Signups),
		// A guild event counts no roles (events spec §3.5): its post lists one plain list.
		NoRoles: v.ZoneKind == ZoneEvent,
	}
	if v.GuildTimezone != nil {
		in.Timezone = *v.GuildTimezone
	}
	if crest := CrestURL(s.Store.APIBaseURL, g.ID, g.CrestKey); crest != nil {
		in.CrestURL = *crest
	}
	if header := supportPerksOf(s.Store.APIBaseURL, g).HeaderURL; header != nil {
		in.HeaderURL = *header
	}
	if v.Size != nil {
		in.Size, in.SizeKnown = *v.Size, true
	}
	if t := s.postCompTarget(ctx, v); t != nil && v.ZoneKind != ZoneEvent {
		in.Target = &notify.RoleTarget{Tanks: t.Tanks, Healers: t.Healers, Melee: t.Melee, Ranged: t.Ranged}
	}
	in.Missing, in.Short = coverNames(v.Cover)
	return in
}

// postCompTarget is the raid's comp target for its post: the view's when it carries one, else the
// officer's row or the zone default. A failed read posts the zone default, logged.
func (s *Service) postCompTarget(ctx context.Context, v RaidView) *CompTarget {
	if v.CompTarget != nil {
		return v.CompTarget
	}
	targets, err := s.Store.compTargetsOf(ctx, []int64{v.ID})
	if err != nil {
		s.logger().Warn("guilds", "op", "raid_post_comp_target", "raid_id", v.ID, "err", err)
		return compTargetOf(zoneOf(v.Zone), nil)
	}
	var own *RoleCounts
	if c, ok := targets[v.ID]; ok {
		own = &c
	}
	return compTargetOf(zoneOf(v.Zone), own)
}

// coverNames are the cover rows nobody signed brings and those too few bring, by name.
func coverNames(rows []CoverRow) (missing, short []string) {
	for _, r := range rows {
		switch r.State {
		case CoverMissing:
			missing = append(missing, r.Name)
		case CoverShort:
			short = append(short, r.Name)
		}
	}
	return missing, short
}

// rosterLines are the sign-ups as the post lists them (spec 2026-10-28 §P.9): name, class,
// spec, role and state of every row.
func rosterLines(signups []SignupView) []notify.RosterLine {
	out := make([]notify.RosterLine, len(signups))
	for i, sg := range signups {
		out[i] = notify.RosterLine{Name: sg.Name, Class: sg.Class, Spec: sg.Spec, Role: sg.Role, State: sg.State}
	}
	return out
}

// postGuild reads the guild the posts name; ok is false (and the failure logged) when it
// cannot, or when there is no poster.
func (s *Service) postGuild(ctx context.Context, guildID int64, op string) (Guild, bool) {
	if s.RaidEvents == nil {
		return Guild{}, false
	}
	g, err := s.Store.getGuild(ctx, guildID)
	if err != nil {
		s.logger().Error("guilds", "op", op, "guild_id", guildID, "err", err)
		return Guild{}, false
	}
	return g, true
}

// raidPostBudget bounds every post one request makes, together. The posts stay in the
// request (no goroutine outlives it on Cloud Run) but on a detached context, so a client
// that disconnects does not abort them.
const raidPostBudget = 8 * time.Second

// postContext is ctx detached from its cancel and bounded by the budget.
func (s *Service) postContext(ctx context.Context) (context.Context, context.CancelFunc) {
	budget := s.raidPostBudget
	if budget == 0 {
		budget = raidPostBudget
	}
	return context.WithTimeout(context.WithoutCancel(ctx), budget)
}

// postCreated posts one raid_posted per raid, soonest first, within the budget, and returns
// the ids it posted; once the budget is spent the rest are skipped with one log line (their
// schedule rows stay due, so the schedule run posts them).
func (s *Service) postCreated(ctx context.Context, guildID int64, views []RaidView) []int64 {
	ctx, cancel := s.postContext(ctx)
	defer cancel()
	g, ok := s.postGuild(ctx, guildID, "raid_posted")
	if !ok {
		return nil
	}
	sorted := slices.SortedFunc(slices.Values(views), func(a, b RaidView) int { return a.StartsAt.Compare(b.StartsAt) })
	posted := make([]int64, 0, len(sorted))
	for i, v := range sorted {
		if ctx.Err() != nil {
			s.logSkipped(guildID, sorted[i:])
			return posted
		}
		s.RaidEvents.RaidPosted(ctx, guildID, s.raidPost(ctx, g, v))
		posted = append(posted, v.ID)
	}
	return posted
}

// logSkipped names the raids whose posts the spent budget left out.
func (s *Service) logSkipped(guildID int64, views []RaidView) {
	ids := make([]int64, len(views))
	for i, v := range views {
		ids[i] = v.ID
	}
	s.logger().Warn("guilds", "op", "raid_post_skipped", "guild_id", guildID, "raid_ids", ids)
}

// postChanged posts raid_changed for v: moved from was, or cancelled when was is nil.
func (s *Service) postChanged(ctx context.Context, guildID int64, v RaidView, was *time.Time) {
	ctx, cancel := s.postContext(ctx)
	defer cancel()
	g, ok := s.postGuild(ctx, guildID, "raid_changed")
	if !ok {
		return
	}
	s.RaidEvents.RaidChanged(ctx, guildID, notify.RaidChanged{RaidPosted: s.raidPost(ctx, g, v), Was: was, Cancelled: was == nil})
}
