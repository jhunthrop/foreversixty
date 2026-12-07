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

// threadHarness is a recruiting guild with an officer, a plain member and one application.
type threadHarness struct {
	h                     *httpHarness
	pub                   *recordingPublisher
	gid, officer, member  int64
	applicantID, appID    int64
	messagesPath, appPath string
}

func newThreadHarness(t *testing.T, name string) threadHarness {
	t.Helper()
	h := newHTTPHarness(t)
	pub := &recordingPublisher{}
	h.svc.Events = pub
	h.svc.PublicBaseURL = "https://foreversixty.gg"
	gid, officer := recruitGuild(t, h, name)
	member := seedUser(t, h.pool, name+"-member@example.com")
	seedVerifiedMember(t, h, gid, member, strings.ToLower(name)+"member", "member")
	openRecruiting(t, h, gid, officer)
	uid, key := applicant(t, h, name+"-app@example.com", strings.ToLower(name)+"app")
	h.as(uid)
	var a Application
	h.data(h.do(http.MethodPost, fmt.Sprintf("/v1/guilds/%d/applications", gid), applyBody(key, false)), &a)
	base := fmt.Sprintf("/v1/guilds/%d/applications/%d", gid, a.ID)
	return threadHarness{h: h, pub: pub, gid: gid, officer: officer, member: member, applicantID: uid, appID: a.ID,
		messagesPath: base + "/messages", appPath: base}
}

func TestApplicationThreadIsTheApplicantsAndTheOfficers(t *testing.T) {
	th := newThreadHarness(t, "Threads")
	h := th.h

	h.as(th.member)
	if got := h.status(http.MethodGet, th.messagesPath, ""); got != http.StatusForbidden {
		t.Fatalf("member read = %d, want 403", got)
	}
	if got := h.status(http.MethodPost, th.messagesPath, `{"body":"hi"}`); got != http.StatusForbidden {
		t.Fatalf("member post = %d, want 403", got)
	}

	h.as(th.applicantID)
	var m ApplicationMessage
	res := h.do(http.MethodPost, th.messagesPath, `{"body":"  When do you raid?  "}`)
	if res.StatusCode != http.StatusCreated {
		t.Fatalf("applicant post = %d", res.StatusCode)
	}
	h.data(res, &m)
	if m.Body != "When do you raid?" || m.AuthorRole != AuthorApplicant || !m.Own || m.AuthorName != "threadsapp" {
		t.Fatalf("applicant message %+v", m)
	}
	e := th.pub.waitFor(t, events.ApplicationMessageOfficer, 1)[0]
	if e.Audience.Kind != events.ToGuildOfficers || e.Audience.GuildID != th.gid || e.Body != "When do you raid?" {
		t.Fatalf("officer event %+v", e)
	}

	h.as(th.officer)
	h.data(h.do(http.MethodPost, th.messagesPath, `{"body":"Tue and Thu, 8pm server. <b>@everyone</b>"}`), &m)
	if m.AuthorRole != AuthorOfficer || m.Body != "Tue and Thu, 8pm server. <b>@everyone</b>" {
		t.Fatalf("officer message %+v", m)
	}
	e = th.pub.waitFor(t, events.ApplicationMessage, 1)[0]
	if e.Audience.Kind != events.ToUsers || len(e.Audience.UserIDs) != 1 || e.Audience.UserIDs[0] != th.applicantID ||
		!strings.HasSuffix(e.Link, "/recruit") {
		t.Fatalf("applicant event %+v", e)
	}

	var thread ApplicationThread
	h.as(th.applicantID)
	h.data(h.do(http.MethodGet, th.messagesPath, ""), &thread)
	if len(thread.Messages) != 2 || thread.Closed || thread.Role != AuthorApplicant ||
		!thread.Messages[0].Own || thread.Messages[1].Own || thread.Messages[1].AuthorRole != AuthorOfficer {
		t.Fatalf("thread %+v", thread)
	}

	h.data(h.do(http.MethodPost, th.messagesPath, `{"body":"Thu works for me."}`), &m)
	h.as(th.officer)
	var page struct{ Rows []OfficerApplication }
	h.data(h.do(http.MethodGet, fmt.Sprintf("/v1/guilds/%d/applications", th.gid), ""), &page)
	if len(page.Rows) != 1 || page.Rows[0].MessageCount != 3 || page.Rows[0].LastMessageFrom == nil ||
		*page.Rows[0].LastMessageFrom != AuthorApplicant {
		t.Fatalf("officer list thread summary %+v", page.Rows)
	}
}

func TestApplicationThreadRefusals(t *testing.T) {
	th := newThreadHarness(t, "Refusals")
	h := th.h
	h.as(th.applicantID)
	long := fmt.Sprintf(`{"body":%q}`, strings.Repeat("a", 1001))
	if got := h.status(http.MethodPost, th.messagesPath, long); got != http.StatusUnprocessableEntity {
		t.Fatalf("1001 characters = %d, want 422", got)
	}
	if got := h.status(http.MethodPost, th.messagesPath, `{"body":"   "}`); got != http.StatusUnprocessableEntity {
		t.Fatalf("blank = %d, want 422", got)
	}
	exact := fmt.Sprintf(`{"body":%q}`, strings.Repeat("é", 1000))
	if got := h.status(http.MethodPost, th.messagesPath, exact); got != http.StatusCreated {
		t.Fatalf("1000 characters = %d, want 201", got)
	}

	h.as(th.officer)
	if got := h.status(http.MethodPost, th.appPath+"/decline", ""); got != http.StatusOK {
		t.Fatalf("decline = %d", got)
	}
	h.as(th.applicantID)
	if got := h.status(http.MethodPost, th.messagesPath, `{"body":"Thanks anyway"}`); got != http.StatusCreated {
		t.Fatalf("a day after the decision = %d, want 201", got)
	}
	if _, err := h.pool.Exec(context.Background(), `update guild_applications set decided_at = $2 where id = $1`,
		th.appID, time.Now().Add(-15*24*time.Hour)); err != nil {
		t.Fatal(err)
	}
	if got := h.status(http.MethodPost, th.messagesPath, `{"body":"Still there?"}`); got != http.StatusConflict {
		t.Fatalf("15 days after the decision = %d, want 409", got)
	}
	var thread ApplicationThread
	h.data(h.do(http.MethodGet, th.messagesPath, ""), &thread)
	if !thread.Closed || thread.ClosesAt == nil || len(thread.Messages) != 2 {
		t.Fatalf("closed thread %+v", thread)
	}
}

func TestWithdrawnApplicationClosesItsThread(t *testing.T) {
	th := newThreadHarness(t, "Withdrawn")
	h := th.h
	h.as(th.applicantID)
	if got := h.status(http.MethodPost, th.appPath+"/withdraw", ""); got != http.StatusOK {
		t.Fatalf("withdraw = %d", got)
	}
	if got := h.status(http.MethodPost, th.messagesPath, `{"body":"wait"}`); got != http.StatusConflict {
		t.Fatalf("after withdraw = %d, want 409", got)
	}
}

func TestThreadWindow(t *testing.T) {
	now := time.Date(2026, 12, 6, 12, 0, 0, 0, time.UTC)
	decided := now.Add(-13 * 24 * time.Hour)
	old := now.Add(-14 * 24 * time.Hour)
	for _, c := range []struct {
		name   string
		a      Application
		closed bool
	}{
		{"pending", Application{Status: ApplicationPending}, false},
		{"withdrawn", Application{Status: ApplicationWithdrawn, DecidedAt: &now}, true},
		{"declined 13 days ago", Application{Status: ApplicationDeclined, DecidedAt: &decided}, false},
		{"accepted 14 days ago", Application{Status: ApplicationAccepted, DecidedAt: &old}, true},
	} {
		if closed, _ := threadWindow(c.a, now); closed != c.closed {
			t.Errorf("%s: closed %v", c.name, closed)
		}
	}
}
