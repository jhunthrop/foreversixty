package events

import (
	"context"
	"net/http"
	"slices"
	"testing"
)

// The top bar's Activity additions (design/specs/2026-12-07-top-bar.md section 9, items 2, 3, 8
// and 9).

func TestMessagesAreTheirOwnGroup(t *testing.T) {
	want := []Kind{ApplicationMessage, ApplicationMessageOfficer, LfgInvite}
	if got := KindsOf(GroupMessages); !slices.Equal(got, want) {
		t.Fatalf("messages = %v, want %v", got, want)
	}
	if !KnownGroup(GroupMessages) {
		t.Fatal("messages is not a known group")
	}
}

func TestRaidNotReadyIsAnOfficerAlert(t *testing.T) {
	s, ok := Lookup(RaidNotReady)
	if !ok || !s.Officer || !s.DefaultOn || s.Who != WhoOfficers || GroupOf(RaidNotReady) != GroupOfficer {
		t.Fatalf("raid.not_ready %+v %v group %s", s, ok, GroupOf(RaidNotReady))
	}
}

func TestWebLinkOf(t *testing.T) {
	cases := []struct {
		name string
		e    Event
		want *string
	}{
		{"explicit", Event{WebLink: "/guild/us/normal/x/applications?app=4", Link: "https://foreversixty.gg/app/guild/1"},
			ptr("/guild/us/normal/x/applications?app=4")},
		{"site link", Event{Link: "https://foreversixty.gg/guild/us/normal/x/raids/9"}, ptr("/guild/us/normal/x/raids/9")},
		{"query and anchor kept", Event{Link: "https://foreversixty.gg/sim/r/1?x=2#top"}, ptr("/sim/r/1?x=2#top")},
		{"app only", Event{Link: "https://foreversixty.gg/app/guild/2"}, nil},
		{"none", Event{}, nil},
		{"not a url", Event{Link: "::"}, nil},
	}
	for _, c := range cases {
		got := c.e.webLink()
		if (got == nil) != (c.want == nil) || (got != nil && *got != *c.want) {
			t.Errorf("%s: %v, want %v", c.name, deref(got), deref(c.want))
		}
	}
}

func ptr(s string) *string { return &s }

func deref(s *string) string {
	if s == nil {
		return "<nil>"
	}
	return *s
}

func TestRecordKeepsTheWebLinkAndData(t *testing.T) {
	pool := testPool(t)
	st := &Store{Pool: pool}
	uid := seedUser(t, pool, "wl")
	ctx := context.Background()
	e := Event{Kind: RaidShort, DedupeKey: "raid.short:1", Title: "Hyjal Summit: 2 healers short",
		Link: "https://foreversixty.gg/guild/us/normal/x/raids/1",
		Data: map[string]string{"raid_id": "1", "starts_at": "2026-12-10T02:00:00Z"}}
	if err := st.Record(ctx, []int64{uid}, e); err != nil {
		t.Fatal(err)
	}
	appOnly := Event{Kind: GuildSimPassed, DedupeKey: "g:1", Link: "https://foreversixty.gg/app/guild/2"}
	if err := st.Record(ctx, []int64{uid}, appOnly); err != nil {
		t.Fatal(err)
	}
	// A row written before the column reads its web page from link.
	exec(t, pool, `insert into user_activity (user_id, kind, title, link, dedupe_key)
		values ($1, 'report.ready', 'Old', 'https://foreversixty.gg/reports/abc', 'old')`, uid)
	rows, _, err := st.Activity(ctx, uid, ActivityQuery{Limit: 30})
	if err != nil || len(rows) != 3 {
		t.Fatalf("rows %+v %v", rows, err)
	}
	old, app, short := rows[0], rows[1], rows[2]
	if old.WebLink == nil || *old.WebLink != "/reports/abc" || old.Data == nil || len(old.Data) != 0 {
		t.Fatalf("old %+v", old)
	}
	if app.WebLink != nil {
		t.Fatalf("an app-only row has a web link %q", *app.WebLink)
	}
	if short.WebLink == nil || *short.WebLink != "/guild/us/normal/x/raids/1" ||
		short.Data["raid_id"] != "1" || short.Data["starts_at"] != "2026-12-10T02:00:00Z" {
		t.Fatalf("short %+v", short)
	}
}

func TestAllLeavesOutMessages(t *testing.T) {
	pool := testPool(t)
	st := &Store{Pool: pool}
	uid := seedUser(t, pool, "msg")
	ctx := context.Background()
	recordAll(t, st, uid, RaidPosted, ApplicationMessage, SimFinished, LfgInvite, RaidShort, ApplicationMessageOfficer)
	all, _, err := st.Activity(ctx, uid, ActivityQuery{Limit: 30})
	if err != nil || !slices.Equal(activityKinds(all), []Kind{RaidShort, SimFinished, RaidPosted}) {
		t.Fatalf("all %v %v", activityKinds(all), err)
	}
	msgs, _, _ := st.Activity(ctx, uid, ActivityQuery{Group: GroupMessages, Limit: 30})
	if !slices.Equal(activityKinds(msgs), []Kind{ApplicationMessageOfficer, LfgInvite, ApplicationMessage}) {
		t.Fatalf("messages %v", activityKinds(msgs))
	}
	if n, _ := st.UnreadActivity(ctx, uid); n != 3 {
		t.Fatalf("unread %d, messages counted", n)
	}
	// Mark all read in the bell leaves the messages unread.
	if left, err := st.MarkActivityRead(ctx, uid, msgs[0].ID); err != nil || left != 0 {
		t.Fatalf("left %d %v", left, err)
	}
	msgs, _, _ = st.Activity(ctx, uid, ActivityQuery{Group: GroupMessages, Limit: 30})
	for _, m := range msgs {
		if m.Read {
			t.Fatalf("the bell read a message row %+v", m)
		}
	}
}

func TestUnreadCountsPerGroup(t *testing.T) {
	pool := testPool(t)
	st := &Store{Pool: pool}
	uid := seedUser(t, pool, "per")
	ctx := context.Background()
	recordAll(t, st, uid, RaidPosted, RaidStarting, SimFinished, RaidShort, ReportReady, ApplicationMessage, GuildApproved)
	got, err := st.UnreadCounts(ctx, uid)
	if err != nil {
		t.Fatal(err)
	}
	want := UnreadCounts{Notifications: 6, ByGroup: map[Group]int{
		GroupRaids: 2, GroupGear: 1, GroupLogs: 1, GroupLadder: 0, GroupTiers: 0, GroupOfficer: 1, GroupAccount: 1,
	}}
	if got.Notifications != want.Notifications || len(got.ByGroup) != len(want.ByGroup) {
		t.Fatalf("counts %+v", got)
	}
	sum := 0
	for g, n := range want.ByGroup {
		if got.ByGroup[g] != n {
			t.Errorf("%s = %d, want %d", g, got.ByGroup[g], n)
		}
		sum += got.ByGroup[g]
	}
	if sum != got.Notifications {
		t.Fatalf("the groups add to %d, All is %d", sum, got.Notifications)
	}
}

func TestMarkThreadReadReadsOnlyThatThreadsRows(t *testing.T) {
	pool := testPool(t)
	st := &Store{Pool: pool}
	uid := seedUser(t, pool, "thr")
	ctx := context.Background()
	for i, id := range []string{"7", "8"} {
		e := Event{Kind: ApplicationMessage, DedupeKey: "m" + id, Data: map[string]string{"application_id": id}}
		if i == 1 {
			e.Kind = ApplicationMessageOfficer
		}
		if err := st.Record(ctx, []int64{uid}, e); err != nil {
			t.Fatal(err)
		}
	}
	if err := st.MarkThreadActivityRead(ctx, uid, []Kind{RaidShort}, "raid_id", "7"); err == nil {
		t.Fatal("a bell kind was read as a thread")
	}
	if err := st.MarkThreadActivityRead(ctx, uid, []Kind{ApplicationMessage, ApplicationMessageOfficer}, "application_id", "7"); err != nil {
		t.Fatal(err)
	}
	rows, _, _ := st.Activity(ctx, uid, ActivityQuery{Group: GroupMessages, Limit: 30})
	if len(rows) != 2 || rows[0].Read || !rows[1].Read {
		t.Fatalf("rows %+v", rows)
	}
}

// The bell ships on the web before app push: the Activity routes mount without the notification
// choices, which stay behind APP_NOTIFICATIONS_ENABLED (a nil Store).
func TestActivityMountsWithoutTheNotificationChoices(t *testing.T) {
	pool := testPool(t)
	st := &Store{Pool: pool}
	uid := seedUser(t, pool, "web")
	h := &Handler{Activity: st}
	if code, body := activityCall(t, h, http.MethodGet, "/v1/me/activity", "", uid); code != http.StatusOK {
		t.Fatalf("activity %d %s", code, body)
	}
	if code, _ := activityCall(t, h, http.MethodGet, "/v1/me/notifications", "", uid); code != http.StatusNotFound {
		t.Fatalf("notification choices mounted without the flag: %d", code)
	}
}
