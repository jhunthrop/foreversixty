package lfg

import (
	"context"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/mail"
)

func (h *harness) matchMail(f *mail.Fake) *MatchMail {
	return &MatchMail{Store: h.svc.Store, Mailer: f, PublicBaseURL: "https://foreversixty.gg",
		APIBaseURL: "https://api.foreversixty.gg", Now: func() time.Time { return h.now }}
}

func (h *harness) runMail(m *MatchMail) MailResult {
	h.t.Helper()
	res, err := m.Run(context.Background())
	if err != nil {
		h.t.Fatal(err)
	}
	return res
}

// mailedPlayer lists a holy priest with match emails on (email given) or off.
func (h *harness) mailedPlayer(slug, email string, on bool) int64 {
	u := h.user(email)
	in := healer()
	in.EmailMatches = on
	if on && email == "" {
		// Switched on while the account had an email, which it has since lost.
		h.exec(`update users set email = $2 where id = $1`, u, slug+"@example.com")
		h.list(u, h.character(u, slug, "priest"), in)
		h.exec(`update users set email = null where id = $1`, u)
		return u
	}
	h.list(u, h.character(u, slug, "priest"), in)
	return u
}

func TestMatchMailOnlyToOptedInVerifiedPlayers(t *testing.T) {
	h := newHarness(t)
	h.guild("Censored", 0, 0)
	h.mailedPlayer("opted", "opted@example.com", true)
	h.mailedPlayer("quiet", "quiet@example.com", false)
	h.mailedPlayer("noemail", "", true)
	f := &mail.Fake{}
	h.runMail(h.matchMail(f))
	if len(f.Sent) != 1 || f.Sent[0].To != "opted@example.com" {
		t.Fatalf("sent: %+v", f.Sent)
	}
}

func TestMatchMailAtMostOnceAWeek(t *testing.T) {
	h := newHarness(t)
	h.guild("Censored", 0, 0)
	h.mailedPlayer("opted", "opted@example.com", true)
	f := &mail.Fake{}
	m := h.matchMail(f)
	h.runMail(m)
	h.now = h.now.Add(6 * 24 * time.Hour)
	h.runMail(m)
	if len(f.Sent) != 1 {
		t.Fatalf("inside a week: %d emails", len(f.Sent))
	}
	h.now = h.now.Add(24 * time.Hour)
	h.runMail(m)
	if len(f.Sent) != 2 {
		t.Fatalf("after a week: %d emails", len(f.Sent))
	}
}

func TestMatchMailNamesThreeGuildsLevelThreeFirst(t *testing.T) {
	h := newHarness(t)
	for _, g := range []struct {
		name  string
		level int
	}{{"Alpha", 0}, {"Bravo", 1}, {"Charlie", 3}, {"Delta", 2}, {"Echo", 0}} {
		h.guild(g.name, g.level, 0)
	}
	h.mailedPlayer("opted", "opted@example.com", true)
	f := &mail.Fake{}
	h.runMail(h.matchMail(f))
	if len(f.Sent) != 1 {
		t.Fatalf("emails: %d", len(f.Sent))
	}
	body := f.Sent[0].Text
	c, d, b := strings.Index(body, "Charlie"), strings.Index(body, "Delta"), strings.Index(body, "Bravo")
	if c < 0 || d < 0 || b < 0 || c > d || d > b || strings.Contains(body, "Alpha") || strings.Contains(body, "Echo") {
		t.Fatalf("guilds in the email:\n%s", body)
	}
	if !strings.Contains(body, "Level III") {
		t.Fatalf("no level words:\n%s", body)
	}
}

func TestUnsubscribeClearsTheFlagAndRefusesATamperedToken(t *testing.T) {
	h := newHarness(t)
	h.guild("Censored", 0, 0)
	u := h.mailedPlayer("opted", "opted@example.com", true)
	f := &mail.Fake{}
	m := h.matchMail(f)
	h.runMail(m)
	link := regexp.MustCompile(`/v1/lfg/unsubscribe\?token=[0-9a-f]+`).FindString(f.Sent[0].Text)
	if link == "" {
		t.Fatalf("no unsubscribe link:\n%s", f.Sent[0].Text)
	}
	mux := http.NewServeMux()
	MountUnsubscribe(mux, m)
	get := func(path string) int {
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, httptest.NewRequest("GET", path, nil))
		return w.Code
	}
	tampered := link[:len(link)-1] + map[bool]string{true: "1", false: "0"}[strings.HasSuffix(link, "0")]
	if code := get(tampered); code != http.StatusBadRequest {
		t.Fatalf("tampered token: %d", code)
	}
	if code := get(link); code != http.StatusSeeOther {
		t.Fatalf("unsubscribe: %d", code)
	}
	var on bool
	if err := h.pool.QueryRow(context.Background(), `select bool_or(email_matches) from lfg_listings where user_id = $1`,
		u).Scan(&on); err != nil || on {
		t.Fatalf("email_matches still on: %v %v", on, err)
	}
}
