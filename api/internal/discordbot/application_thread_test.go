package discordbot

import (
	"context"
	"encoding/json"
	"strings"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/guilds"
	"github.com/jhunthrop/foreversixty/api/internal/notify"
)

// threadHarness is an installed bot with a recruiting channel and one posted application.
func newThreadHarness(t *testing.T) (*installHarness, int64) {
	t.Helper()
	h := newInstallHarness(t)
	h.callback(h.gid, "code=c", h.officerActor())
	ctx := context.Background()
	name, channel := "recruitment", "c2"
	if err := h.svc.d.Store.SetRecruitChannel(ctx, h.gid, &channel, &name); err != nil {
		t.Fatal(err)
	}
	var appID int64
	if err := h.svc.d.Store.Pool.QueryRow(ctx, `insert into guild_applications (guild_id, user_id, character_key)
		values ($1, $2, 'us/normal/mirelle') returning id`, h.gid, h.uid).Scan(&appID); err != nil {
		t.Fatal(err)
	}
	h.rest.MessageID = "post1"
	post := guilds.ApplicationPost{ID: appID, Character: "Mirelle", GuildName: "Olympus XXVII", ReviewURL: "https://site.test/a"}
	if word, err := h.svc.PostApplication(ctx, h.gid, post); err != nil || word != guilds.OutcomeSent {
		t.Fatalf("post: %q %v", word, err)
	}
	h.rest.MessageID = "tm1"
	return h, appID
}

func callsOf(h *installHarness, method string) []RESTCall {
	var out []RESTCall
	for _, c := range h.rest.Calls() {
		if c.Method == method {
			out = append(out, c)
		}
	}
	return out
}

func TestTheFirstMessageStartsTheThreadAndLaterOnesPostIntoIt(t *testing.T) {
	h, appID := newThreadHarness(t)
	ctx := context.Background()
	post := guilds.ApplicationThreadPost{ApplicationID: appID, MessageID: 1, Character: "Mirelle",
		AuthorName: "Mirelle", AuthorRole: guilds.AuthorApplicant, Body: "When do you raid? @everyone **now**"}
	id, err := h.svc.MirrorApplicationMessage(ctx, h.gid, post)
	if err != nil || id != "tm1" {
		t.Fatalf("first: %q %v", id, err)
	}
	starts := callsOf(h, "StartThread")
	if len(starts) != 1 || starts[0].ChannelID != "c2" || starts[0].MessageID != "post1" ||
		starts[0].Message.Content != "Application: Mirelle" {
		t.Fatalf("start = %+v", starts)
	}
	officer := guilds.ApplicationThreadPost{ApplicationID: appID, MessageID: 2, Character: "Mirelle",
		AuthorName: "Thornhide", AuthorRole: guilds.AuthorOfficer, Body: "Tue and Thu."}
	if _, err := h.svc.MirrorApplicationMessage(ctx, h.gid, officer); err != nil {
		t.Fatal(err)
	}
	if n := len(callsOf(h, "StartThread")); n != 1 {
		t.Fatalf("a second thread was started: %d", n)
	}
	var inThread []RESTCall
	for _, c := range callsOf(h, "CreateMessage") {
		if c.ChannelID == "thread-post1" {
			inThread = append(inThread, c)
		}
	}
	if len(inThread) != 2 {
		t.Fatalf("thread messages = %+v", inThread)
	}
	first, second := inThread[0].Message, inThread[1].Message
	if !strings.HasPrefix(first.Content, "**Mirelle, applicant**\n") || !strings.Contains(first.Content, `\*\*now\*\*`) ||
		len(first.Components) != 1 || first.Components[0][0].CustomID != applicationCustomID(applicationReply, appID) {
		t.Fatalf("applicant message = %+v", first)
	}
	if !strings.HasPrefix(second.Content, "**Thornhide, officer**\n") || len(second.Components) != 0 {
		t.Fatalf("officer message = %+v", second)
	}
	raw, err := json.Marshal(first)
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(string(raw), `"allowed_mentions":{"parse":[]}`) {
		t.Fatalf("mentions not disabled: %s", raw)
	}
}

func TestNoRecruitingPostMirrorsNothing(t *testing.T) {
	h := newInstallHarness(t)
	h.callback(h.gid, "code=c", h.officerActor())
	id, err := h.svc.MirrorApplicationMessage(context.Background(), h.gid,
		guilds.ApplicationThreadPost{ApplicationID: 999, AuthorRole: guilds.AuthorOfficer, Body: "x"})
	if err != nil || id != "" || len(callsOf(h, "StartThread")) != 0 {
		t.Fatalf("mirror without a post: %q %v", id, err)
	}
}

func TestWithdrawArchivesTheThread(t *testing.T) {
	h, appID := newThreadHarness(t)
	ctx := context.Background()
	if err := h.svc.CloseApplicationThread(ctx, h.gid, appID); err != nil || len(callsOf(h, "ArchiveThread")) != 0 {
		t.Fatalf("no thread yet: %v", err)
	}
	if _, err := h.svc.MirrorApplicationMessage(ctx, h.gid, guilds.ApplicationThreadPost{ApplicationID: appID,
		Character: "Mirelle", AuthorRole: guilds.AuthorApplicant, Body: "hi"}); err != nil {
		t.Fatal(err)
	}
	if err := h.svc.CloseApplicationThread(ctx, h.gid, appID); err != nil {
		t.Fatal(err)
	}
	if arch := callsOf(h, "ArchiveThread"); len(arch) != 1 || arch[0].ChannelID != "thread-post1" {
		t.Fatalf("archive = %+v", arch)
	}
}

func replySubmitOf(customID, discordUser, text string) Interaction {
	data, _ := json.Marshal(map[string]any{"custom_id": customID, "components": []any{
		map[string]any{"type": 1, "components": []any{map[string]any{"type": 4, "custom_id": modalInputID, "value": text}}},
	}})
	return Interaction{Type: typeModalSubmit, GuildID: "srv1", DiscordUserID: discordUser, Data: data}
}

func TestReplyOpensAModalAndOnlyALinkedOfficerSends(t *testing.T) {
	h := newInstallHarness(t)
	h.callback(h.gid, "code=c", h.officerActor())
	ctx := context.Background()

	press := applicationPressOf("gapp:reply:9", "d-unlinked")
	if !opensModal(press) {
		t.Fatal("reply must open its modal without a lookup")
	}
	rep, err := h.svc.applicationRoute(ctx, press)
	if err != nil || rep.Modal == nil || rep.Modal.CustomID != "gapp:send:9" || !rep.Modal.Paragraph ||
		rep.Modal.MaxLength != 1000 {
		t.Fatalf("modal = %+v %v", rep.Modal, err)
	}

	rep, err = h.svc.applicationRoute(ctx, replySubmitOf("gapp:send:9", "d-unlinked", "Welcome"))
	if err != nil || rep.Message.Content != threadCopy.Unlinked || len(h.guilds.messages) != 0 {
		t.Fatalf("unlinked: %q %v, stored %+v", rep.Message.Content, err, h.guilds.messages)
	}
	if err := h.svc.d.Store.SaveLink(ctx, h.uid, "d-officer", "Thornhide"); err != nil {
		t.Fatal(err)
	}
	h.setStanding(func(s *notify.GuildStanding) { s.Officer = false })
	rep, _ = h.svc.applicationRoute(ctx, replySubmitOf("gapp:send:9", "d-officer", "Welcome"))
	if rep.Message.Content != threadCopy.OfficersOnly || len(h.guilds.messages) != 0 {
		t.Fatalf("member: %q, stored %+v", rep.Message.Content, h.guilds.messages)
	}
	h.setStanding(func(s *notify.GuildStanding) { s.Officer = true })
	rep, err = h.svc.applicationRoute(ctx, replySubmitOf("gapp:send:9", "d-officer", "  Welcome aboard  "))
	if err != nil || rep.Message.Content != threadCopy.Sent || !rep.Message.Ephemeral {
		t.Fatalf("officer: %+v %v", rep.Message, err)
	}
	if len(h.guilds.messages) != 1 || h.guilds.messages[0] != (fakeThreadMessage{h.gid, 9, h.uid, guilds.AuthorOfficer, "Welcome aboard"}) {
		t.Fatalf("stored %+v", h.guilds.messages)
	}
	h.guilds.messageErr = guilds.ErrThreadClosed
	if rep, _ := h.svc.applicationRoute(ctx, replySubmitOf("gapp:send:9", "d-officer", "late")); rep.Message.Content != threadCopy.Closed {
		t.Fatalf("closed: %q", rep.Message.Content)
	}
}
