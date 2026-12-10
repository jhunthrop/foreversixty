package discordbot

import (
	"context"
	"errors"
	"fmt"
	"strconv"
	"strings"

	"github.com/jhunthrop/foreversixty/api/internal/copygen"
	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/notify"
	"github.com/jhunthrop/foreversixty/api/internal/textfmt"
)

// The sign-up flow's links and member-text bounds.
const (
	setupPath     = "/setup"
	signupAnchor  = "#signup"
	memberTextMax = 100
	memberTextOut = 200
)

// signupAsk is one sign-up asked from Discord: the account, its server's guild, the raid and
// the state, and the character when it is already chosen. Update answers by replacing the
// message the component sits on (the character select).
type signupAsk struct {
	GuildID, RaidID, UserID int64
	State, CharacterKey     string
	Update                  bool
}

// reply is one ephemeral sentence with at most the given link buttons.
func (a signupAsk) reply(text string, buttons ...Component) Reply {
	return pressReply(text, a.Update, buttons...)
}

func pressReply(text string, update bool, buttons ...Component) Reply {
	return Reply{Message: Message{Content: text, Ephemeral: true, Components: rowOf(buttons...)}, Update: update}
}

// fill replaces each {marker} in template with its value: fill(t, "{Name}", "Zulmara", …).
func fill(template string, pairs ...string) string {
	return strings.NewReplacer(pairs...).Replace(template)
}

// memberText is member-written text (a raid title, a character name) made to render literally.
func memberText(raw string) string {
	return notify.EscapeWithin(notify.Collapse(raw), memberTextMax, memberTextOut)
}

// stateWord is the sign-up state as a sentence says it: the shared answer ("Going").
func stateWord(state string) string {
	for _, s := range signUpStates {
		if s.State == state {
			return s.Label
		}
	}
	return state
}

func roleWord(role string) string {
	if w, ok := roleWords[role]; ok {
		return w
	}
	return roleWords[guilds.RoleDPS]
}

// press answers a raid post's In, Late, Bench or Out (custom id raid:{raid}:{state}).
func (s *Service) press(ctx context.Context, in Interaction) (Reply, error) {
	raidID, state, ok := parseRaidCustomID(in.CustomID())
	if !ok {
		return pressReply(pressCopy.Failure, false), nil
	}
	a, refused, ok := s.resolveAsker(ctx, in, false)
	if !ok {
		return refused, nil
	}
	a.RaidID, a.State = raidID, state
	return s.runFlow(ctx, in, a), nil
}

// resolveAsker is the flow's steps 1 and 2: the presser's linked account, then the server's
// guild. ok is false with the answer when either is missing.
func (s *Service) resolveAsker(ctx context.Context, in Interaction, update bool) (signupAsk, Reply, bool) {
	userID, linked, err := s.viewer(ctx, in)
	if err != nil {
		return signupAsk{}, s.saveFailed(in, update, fmt.Errorf("discordbot: signup viewer: %w", err)), false
	}
	if !linked {
		return signupAsk{}, pressReply(pressCopy.NotLinked, update, s.linkButton()), false
	}
	guildID, bound, err := s.serverGuild(ctx, in)
	if err != nil {
		return signupAsk{}, s.saveFailed(in, update, fmt.Errorf("discordbot: signup server: %w", err)), false
	}
	if !bound {
		return signupAsk{}, pressReply(commonCopy.Unbound, update), false
	}
	return signupAsk{GuildID: guildID, UserID: userID, Update: update}, Reply{}, true
}

// runFlow is signupFlow with an unexpected failure answered by the failure sentence and
// logged by ids only.
func (s *Service) runFlow(ctx context.Context, in Interaction, a signupAsk) Reply {
	rep, err := s.signupFlow(ctx, a)
	if err != nil {
		return s.saveFailed(in, a.Update, err)
	}
	return rep
}

func (s *Service) saveFailed(in Interaction, update bool, err error) Reply {
	s.log.Error("discordbot", "op", "discord_signup", "outcome", "failed", "interaction", in.ID, "err", err)
	return pressReply(pressCopy.Failure, update)
}

// signupFlow runs experience §3.3.2 from step 2 on: the raid must be the guild's; then its
// state; then the account's characters; then the site's sign-up.
func (s *Service) signupFlow(ctx context.Context, a signupAsk) (Reply, error) {
	raid, found, err := s.d.Guilds.GetRaid(ctx, a.GuildID, a.RaidID)
	if err != nil {
		return Reply{}, fmt.Errorf("discordbot: signup raid: %w", err)
	}
	if !found {
		return a.reply(pressCopy.Failure), nil
	}
	if refusal := s.raidRefusal(raid); refusal != "" {
		return a.reply(refusal), nil
	}
	cands, err := s.freshCandidates(ctx, a.GuildID, a.UserID)
	if err != nil {
		return Reply{}, err
	}
	verified := verifiedOf(cands)
	if len(verified) == 0 {
		return s.notSignable(ctx, a, cands)
	}
	if a.CharacterKey != "" {
		c, ok := chosen(verified, a.CharacterKey)
		if !ok {
			return a.reply(pressCopy.Failure), nil
		}
		return s.signUp(ctx, a, c)
	}
	if len(verified) == 1 {
		return s.signUp(ctx, a, verified[0])
	}
	if a.State == guilds.SignupOut {
		c, ok, err := s.onlySignedUp(ctx, a, verified)
		if err != nil {
			return Reply{}, err
		}
		if ok {
			return s.signUp(ctx, a, c)
		}
	}
	return s.characterSelect(ctx, a, raid, verified), nil
}

// onlySignedUp is the one of verified signed up In, Late or Bench for the raid: an Out press then
// means that character, with no select (bot spec §3.3.2, amended 2026-11-05). ok is false when
// none or several are.
func (s *Service) onlySignedUp(ctx context.Context, a signupAsk, verified []guilds.SignupCandidate) (guilds.SignupCandidate, bool, error) {
	view, found, err := s.d.Guilds.MemberRaidView(ctx, a.GuildID, a.UserID, a.RaidID)
	if err != nil || !found {
		return guilds.SignupCandidate{}, false, err
	}
	signed := map[string]bool{}
	for _, sg := range view.Signups {
		if sg.State != guilds.SignupOut {
			signed[sg.CharacterKey] = true
		}
	}
	var only []guilds.SignupCandidate
	for _, c := range verified {
		if signed[c.CharacterKey] {
			only = append(only, c)
		}
	}
	if len(only) != 1 {
		return guilds.SignupCandidate{}, false, nil
	}
	return only[0], true, nil
}

// raidRefusal is the sentence of a raid nobody can sign up for from Discord: cancelled, ended
// (Ruling 11; a done raid has ended too) or locked. "" when it is open.
func (s *Service) raidRefusal(raid guilds.Raid) string {
	switch {
	case raid.Status == guilds.RaidCancelled:
		return pressCopy.Cancelled
	case raid.Status == guilds.RaidDone || raid.Ended(s.now()):
		return pressCopy.Ended
	case raid.Status == guilds.RaidLocked:
		return pressCopy.Locked
	}
	return ""
}

func verifiedOf(cands []guilds.SignupCandidate) []guilds.SignupCandidate {
	out := make([]guilds.SignupCandidate, 0, len(cands))
	for _, c := range cands {
		if c.Verified {
			out = append(out, c)
		}
	}
	return out
}

// chosen is the verified character a select value or a /signup option names: by key, or by
// its name typed in full.
func chosen(verified []guilds.SignupCandidate, ref string) (guilds.SignupCandidate, bool) {
	for _, c := range verified {
		if c.CharacterKey == ref {
			return c, true
		}
	}
	for _, c := range verified {
		if strings.EqualFold(c.Name, ref) {
			return c, true
		}
	}
	return guilds.SignupCandidate{}, false
}

// notSignable answers an account with no verified character in the guild: none at all (a
// Discord-only account is asked to pick one), one waiting for approval, or several.
func (s *Service) notSignable(ctx context.Context, a signupAsk, cands []guilds.SignupCandidate) (Reply, error) {
	switch len(cands) {
	case 0:
		if may, err := s.mayPick(ctx, a.UserID, true); err != nil || may {
			return a.reply(pressCopy.PickFirst), err
		}
		return s.notMember(ctx, a)
	case 1:
		return a.reply(fill(pressCopy.WaitingOne, "{Name}", memberText(cands[0].Name))), nil
	}
	return a.reply(pressCopy.WaitingMany), nil
}

func (s *Service) notMember(ctx context.Context, a signupAsk) (Reply, error) {
	name, err := s.d.Guilds.GuildName(ctx, a.GuildID)
	if err != nil {
		return Reply{}, fmt.Errorf("discordbot: signup guild name: %w", err)
	}
	setup := linkButton(pressCopy.SetupButton, s.d.PublicBaseURL+setupPath)
	return a.reply(fill(pressCopy.NotMember, "{Guild}", memberText(name)), setup), nil
}

// signUp signs c up, unless the state asks for a spec the character has never picked: then it
// answers "Which spec tonight?" instead (spec 2026-10-28 §P.10.2).
// raidKind is the kind of the asked raid's zone (raid, dungeon or event); "" when the raid is
// not the guild's, which the sign-up then refuses on its own.
func (s *Service) raidKind(ctx context.Context, a signupAsk) (string, error) {
	raid, found, err := s.d.Guilds.GetRaid(ctx, a.GuildID, a.RaidID)
	if err != nil {
		return "", fmt.Errorf("discordbot: signup raid: %w", err)
	}
	if !found {
		return "", nil
	}
	z, _ := guilds.ZoneByKey(raid.Zone)
	return z.Kind, nil
}

func (s *Service) signUp(ctx context.Context, a signupAsk, c guilds.SignupCandidate) (Reply, error) {
	kind, err := s.raidKind(ctx, a)
	if err != nil {
		return Reply{}, err
	}
	if needsSpec(a.State, kind, c) {
		return s.specAsk(ctx, a, c)
	}
	rep, _, err := s.commitSignup(ctx, a, c, "")
	return rep, err
}

// commitSignup calls the site's sign-up for c with role ("" is the character's default) and
// words the outcome; signed is false when the sign-up was refused (the answer says why).
func (s *Service) commitSignup(ctx context.Context, a signupAsk, c guilds.SignupCandidate, role string) (rep Reply, signed bool, err error) {
	res, err := s.d.Guilds.SignUp(ctx, guilds.SignupCommand{
		GuildID: a.GuildID, RaidID: a.RaidID, ActorID: a.UserID, CharacterKey: c.CharacterKey, State: a.State, Role: role,
	})
	switch {
	case err == nil:
		return s.outcome(ctx, a, res), true, nil
	case errors.Is(err, guilds.ErrNotMember):
		rep, err = s.notMember(ctx, a)
		return rep, false, err
	case errors.Is(err, guilds.ErrCharacterNotVerified):
		return a.reply(fill(pressCopy.WaitingOne, "{Name}", memberText(c.Name))), false, nil
	}
	if text, ok := signupRefusal(err); ok {
		return a.reply(text), false, nil
	}
	return Reply{}, false, fmt.Errorf("discordbot: signup: %w", err)
}

// signupRefusal is the sentence of a refusal the sign-up service answers.
func signupRefusal(err error) (string, bool) {
	var notOfClass *guilds.RoleNotOfClassError
	switch {
	case errors.As(err, &notOfClass):
		return notOfClass.Message(), true
	case errors.Is(err, guilds.ErrSignupRateLimited):
		return pressCopy.RateLimited, true
	case errors.Is(err, guilds.ErrRaidLocked):
		return pressCopy.Locked, true
	case errors.Is(err, guilds.ErrRaidEnded):
		return pressCopy.Ended, true
	case errors.Is(err, guilds.ErrRaidCancelled):
		return pressCopy.Cancelled, true
	}
	return "", false
}

// outcome states the sign-up in the shared answer line (shared.raid.answered), as /raid, the
// push confirmation and the web top bar do: "Onyxia's Lair, Sat 12 Dec: Going · Zulmara as DPS",
// then the count for Going, or the other character moved to Bench. A press of the answer already
// held repeats the line. The post is not touched: the service's mark brings it up to date through
// the coalesced edit.
func (s *Service) outcome(ctx context.Context, a signupAsk, res guilds.SignupResult) Reply {
	noRoles := res.Raid.ZoneKind == guilds.ZoneEvent
	line := answeredLine(pressRaid(res.Raid.Title, raidDay(res.Raid)), a.State, memberText(res.Character.Name), res.Character.Role, noRoles)
	change := changeSpecButtons(a.State, res.Raid.ZoneKind, a.RaidID, res.Character)
	attending := a.State == guilds.SignupIn || a.State == guilds.SignupLate
	switch {
	case res.Unchanged:
	case attending && res.Moved != nil:
		line += "\n" + fill(pressCopy.Moved, "{Other}", memberText(*res.Moved))
	case a.State == guilds.SignupIn:
		line += lineJoin + countClause(res.Raid)
	}
	switch a.State {
	case guilds.SignupLate:
		return a.reply(line, append(change, linkButton(pressCopy.NoteButton, s.noteURL(ctx, a.RaidID)))...)
	case guilds.SignupOut:
		return a.reply(line)
	}
	return a.reply(line, change...)
}

// pressRaid is the night a press answers, "Onyxia's Lair, Sat 12 Dec": the day lets a guild with
// two raids of one title a week tell which the press landed on.
func pressRaid(title, day string) string {
	return fill(pressCopy.Raid, "{Title}", memberText(title), "{Date}", day)
}

// raidDay is the raid's day as the outcomes name it, "Thu 10 Dec", in the guild's raid zone
// (UTC when the guild never set one), the /signup raid choices' own date.
func raidDay(v guilds.RaidView) string {
	zone := ""
	if v.GuildTimezone != nil {
		zone = *v.GuildTimezone
	}
	return textfmt.RaidDay(v.StartsAt, textfmt.Location(zone))
}

// answeredLine is the shared raid-and-answer line a player's own answer is stated in on every
// surface, "{raid}: {answer}", then the character and, for Going and Late at a night with roles,
// its role: "Onyxia's Lair: Going · Zulmara as DPS". An empty name leaves the character out; an
// answer this build does not know reads as the raw state.
func answeredLine(raid, state, name, role string, noRoles bool) string {
	template := commandCopy.RaidAnswerNameless
	if name != "" {
		template = commandCopy.RaidAnswer
	}
	attending := state == guilds.SignupIn || state == guilds.SignupLate
	answered := fill(copygen.SharedRaidAnswered, "{raid}", raid, "{answer}", stateWord(state))
	return fill(roleless(template, noRoles || !attending), "{answered}", answered, "{Name}", name,
		"{Role}", roleWord(role))
}

// roleAs is the role clause of a sign-up sentence; roleless drops it for a guild event, which
// has no roles anywhere (events spec §3.5): "Ashenveil is In for Guild event, Thu 10 Dec."
const roleAs = " as {Role}"

func roleless(template string, noRoles bool) string {
	if !noRoles {
		return template
	}
	return strings.Replace(template, roleAs, "", 1)
}

// countClause is "23 of 40 signed up" (Going plus Late), or "23 signed up" for a raid of
// unknown size.
func countClause(v guilds.RaidView) string {
	signed := strconv.Itoa(v.Counts.In + v.Counts.Late)
	if v.Size == nil {
		return fill(pressCopy.CountOpen, "{n}", signed)
	}
	return fill(pressCopy.Count, "{signed}", signed, "{size}", strconv.Itoa(*v.Size))
}

// noteURL is the raid page's sign-up section; "" (no button) when it cannot be read.
func (s *Service) noteURL(ctx context.Context, raidID int64) string {
	if page := s.raidPageURL(ctx, raidID); page != "" {
		return page + signupAnchor
	}
	return ""
}

// raidPageURL is the raid page; "" (no button) when it cannot be read.
func (s *Service) raidPageURL(ctx context.Context, raidID int64) string {
	facts, found, err := s.d.Guilds.RaidPostFacts(ctx, raidID)
	if err != nil {
		s.log.Warn("discordbot", "op", "discord_signup", "outcome", "raid_link_failed", "raid_id", raidID, "err", err)
	}
	if err != nil || !found {
		return ""
	}
	return facts.RaidURL
}
