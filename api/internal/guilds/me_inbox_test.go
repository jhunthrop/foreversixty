package guilds

import (
	"context"
	"fmt"
	"net/http"
	"strings"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/events"
)

// The top bar's reads (design/specs/2026-12-07-top-bar.md section 9, items 4, 5 and 9).

func (h *httpHarness) inbox(uid int64) InboxView {
	h.t.Helper()
	h.as(uid)
	var v InboxView
	h.data(h.do(http.MethodGet, "/v1/me/inbox", ""), &v)
	return v
}

func (h *httpHarness) unread(uid int64, query string) UnreadView {
	h.t.Helper()
	h.as(uid)
	var v UnreadView
	h.data(h.do(http.MethodGet, "/v1/me/unread"+query, ""), &v)
	return v
}

func TestInboxIsOneRowPerThreadWithItsUnread(t *testing.T) {
	th := newThreadHarness(t, "Inbox")
	h := th.h
	thread := fmt.Sprintf("application-%d", th.appID)

	// A pending application with no messages is the officer's conversation; its note is the
	// last word, and nothing is unread yet.
	v := h.inbox(th.officer)
	if len(v.Rows) != 1 || v.Unread != 0 || len(v.OfficerGuilds) != 1 || v.OfficerGuilds[0].ID != th.gid {
		t.Fatalf("officer inbox %+v", v)
	}
	r := v.Rows[0]
	if r.Thread != thread || r.Kind != InboxApplication || r.Side != AuthorOfficer || r.Status == nil || *r.Status != ApplicationPending ||
		r.Character == nil || r.Character.Name != "inboxapp" || r.LastMessage == nil || r.LastMessage.Author != AuthorApplicant ||
		r.LastMessage.Body != "Two tiers of heals." || r.Guild.Name != "Inbox" ||
		r.WebLink != fmt.Sprintf("/guild/us/hardcore/inbox/applications?app=%d", th.appID) {
		t.Fatalf("officer row %+v", r)
	}

	h.as(th.applicantID)
	if got := h.status(http.MethodPost, th.messagesPath, `{"body":"When do you raid?"}`); got != http.StatusCreated {
		t.Fatalf("post = %d", got)
	}
	v = h.inbox(th.officer)
	if v.Unread != 1 || v.Rows[0].Unread != 1 || v.Rows[0].LastMessage.Body != "When do you raid?" || v.Rows[0].LastMessage.Own {
		t.Fatalf("after the applicant's message %+v", v.Rows[0])
	}
	if u := h.unread(th.officer, ""); u.Messages != 1 {
		t.Fatalf("bar messages %d", u.Messages)
	}

	// Reading the thread from the bell clears it.
	h.as(th.officer)
	var left InboxUnread
	h.data(h.do(http.MethodPost, "/v1/me/inbox/"+thread+"/read", ""), &left)
	if left.Unread != 0 || h.inbox(th.officer).Rows[0].Unread != 0 {
		t.Fatalf("left %d", left.Unread)
	}

	// The officer's reply is the applicant's unread, and the applicant's row opens the recruit
	// page; reading the thread's messages reads it.
	h.as(th.officer)
	if got := h.status(http.MethodPost, th.messagesPath, `{"body":"Tue and Thu."}`); got != http.StatusCreated {
		t.Fatalf("reply = %d", got)
	}
	v = h.inbox(th.applicantID)
	if len(v.Rows) != 1 || v.Unread != 1 || v.Rows[0].Side != AuthorApplicant || v.Rows[0].WebLink != "/guild/us/hardcore/inbox/recruit" ||
		len(v.OfficerGuilds) != 0 {
		t.Fatalf("applicant inbox %+v", v)
	}
	h.as(th.applicantID)
	if got := h.status(http.MethodGet, th.messagesPath, ""); got != http.StatusOK {
		t.Fatalf("thread read = %d", got)
	}
	if v := h.inbox(th.applicantID); v.Unread != 0 {
		t.Fatalf("reading the thread left %d unread", v.Unread)
	}
}

func TestInboxThreadReadIsTheSidesOnly(t *testing.T) {
	th := newThreadHarness(t, "Sides")
	h := th.h
	if v := h.inbox(th.member); len(v.Rows) != 0 || v.Unread != 0 {
		t.Fatalf("a member's inbox %+v", v)
	}
	h.as(th.member)
	for _, thread := range []string{fmt.Sprintf("application-%d", th.appID), "application-999999", "nope-1", "application-x"} {
		if got := h.status(http.MethodPost, "/v1/me/inbox/"+thread+"/read", ""); got != http.StatusNotFound {
			t.Errorf("%s read = %d, want 404", thread, got)
		}
	}
	h.as(0)
	if got := h.status(http.MethodGet, "/v1/me/inbox", ""); got != http.StatusUnauthorized {
		t.Fatalf("signed out = %d", got)
	}
}

func TestInviteToApplyIsAThread(t *testing.T) {
	h := newHTTPHarness(t)
	gid, officer := recruitGuild(t, h, "Callers")
	uid, key := applicant(t, h, "invited@example.com", "invitee")
	ctx := context.Background()
	if _, err := h.pool.Exec(ctx, `insert into lfg_invites (guild_id, character_key, sent_by) values ($1, $2, $3)`,
		gid, key, officer); err != nil {
		t.Fatal(err)
	}
	inbox := &events.Store{Pool: h.pool}
	e := events.Event{Kind: events.LfgInvite, Audience: events.Users(uid), DedupeKey: "lfg-invite-1",
		Data: map[string]string{"guild_id": fmt.Sprint(gid)}}
	if err := inbox.Record(ctx, []int64{uid}, e); err != nil {
		t.Fatal(err)
	}
	v := h.inbox(uid)
	if len(v.Rows) != 1 || v.Unread != 1 {
		t.Fatalf("invited inbox %+v", v)
	}
	r := v.Rows[0]
	if r.Kind != InboxInvite || r.Side != SideInvited || r.Status != nil || r.ApplicationID != nil || r.Character == nil ||
		r.Character.Name != "invitee" || r.Guild.ID != gid || r.WebLink != "/guild/us/hardcore/callers/recruit" ||
		r.Thread != fmt.Sprintf("invite-%d", gid) {
		t.Fatalf("invite row %+v", r)
	}
	h.as(uid)
	if got := h.status(http.MethodPost, "/v1/me/inbox/"+r.Thread+"/read", ""); got != http.StatusOK {
		t.Fatalf("read invite = %d", got)
	}
	if v := h.inbox(uid); v.Unread != 0 || v.Rows[0].Unread != 0 {
		t.Fatalf("after read %+v", v)
	}
	// Applying answers the invite: it leaves the inbox for the application thread.
	openRecruiting(t, h, gid, officer)
	h.as(uid)
	if got := h.status(http.MethodPost, fmt.Sprintf("/v1/guilds/%d/applications", gid), applyBody(key, false)); got != http.StatusCreated {
		t.Fatalf("apply = %d", got)
	}
	if v := h.inbox(uid); len(v.Rows) != 1 || v.Rows[0].Kind != InboxApplication {
		t.Fatalf("after applying %+v", v.Rows)
	}
}

func TestUnreadCountsTheBellAndTheNextRaid(t *testing.T) {
	w := newRaidWorld(t, false)
	h := w.h
	ctx := context.Background()
	inbox := &events.Store{Pool: h.pool}
	for i, k := range []events.Kind{events.RaidPosted, events.SimFinished, events.RaidShort, events.ApplicationMessage} {
		if err := inbox.Record(ctx, []int64{w.member}, events.Event{Kind: k, DedupeKey: fmt.Sprintf("k%d", i)}); err != nil {
			t.Fatal(err)
		}
	}
	u := h.unread(w.member, "")
	if u.Notifications != 3 || u.ByGroup[events.GroupRaids] != 1 || u.ByGroup[events.GroupGear] != 1 ||
		u.ByGroup[events.GroupOfficer] != 1 || u.NextRaid != nil {
		t.Fatalf("unread %+v", u)
	}
	if _, ok := u.ByGroup[events.GroupMessages]; ok {
		t.Fatal("messages is a bell group")
	}

	// A raid past the week is not the bar's; one inside it is, with the member's own answer.
	far := time.Now().Add(9 * 24 * time.Hour).UTC().Truncate(time.Minute).Format(time.RFC3339)
	w.createRaids(t, raidBody(far, 0))
	if u := h.unread(w.member, ""); u.NextRaid != nil {
		t.Fatalf("a raid 9 days out is the bar's: %+v", u.NextRaid)
	}
	soon := time.Now().Add(2 * 24 * time.Hour).UTC().Truncate(time.Minute)
	raid := w.createRaids(t, raidBody(soon.Format(time.RFC3339), 0))[0]
	next := h.unread(w.member, "").NextRaid
	if next == nil || next.RaidID != raid.ID || next.GuildID != w.gid || next.OwnState != nil || next.Signed != 0 ||
		next.Size == nil || *next.Size != 40 || next.Zone != raidZoneOny || next.ZoneName != "Onyxia's Lair" ||
		!next.StartsAt.Equal(soon) || next.Path != fmt.Sprintf("/guild/us/hardcore/olympus/raids/%d", raid.ID) {
		t.Fatalf("next raid %+v", next)
	}
	w.as(w.member)
	if res := w.putSignup(raid.ID, memberKeyA, `{"state":"in"}`); res.StatusCode != http.StatusOK {
		t.Fatalf("sign up = %d", res.StatusCode)
	}
	next = h.unread(w.member, fmt.Sprintf("?guild_id=%d&character_key=%s", w.gid, memberKeyA)).NextRaid
	if next == nil || next.OwnState == nil || *next.OwnState != SignupIn || next.Signed != 1 {
		t.Fatalf("signed next raid %+v", next)
	}
	// Another guild's id shows no raid; a bad id is a 400.
	if u := h.unread(w.member, "?guild_id=999999"); u.NextRaid != nil {
		t.Fatalf("not a member, yet %+v", u.NextRaid)
	}
	h.as(w.member)
	if got := h.status(http.MethodGet, "/v1/me/unread?guild_id=x", ""); got != http.StatusBadRequest {
		t.Fatalf("bad guild_id = %d", got)
	}
	res := h.do(http.MethodGet, "/v1/me/unread", "")
	if cc := res.Header.Get("Cache-Control"); !strings.Contains(cc, "no-store") || !strings.Contains(cc, "private") {
		t.Fatalf("cache-control %q", cc)
	}
	res.Body.Close()
}
