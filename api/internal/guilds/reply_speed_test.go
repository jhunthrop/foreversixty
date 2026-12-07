package guilds

import (
	"context"
	"fmt"
	"net/http"
	"testing"
	"time"
)

// seedAnswered files an application created ago, answered after hours: by an officer message
// when byMessage, else by a decision with status.
func seedAnswered(t *testing.T, h *httpHarness, gid, officer int64, n int, ago time.Duration, hours float64,
	byMessage bool, status string) {
	t.Helper()
	ctx := context.Background()
	uid := seedUser(t, h.pool, fmt.Sprintf("speed-%d-%d@example.com", gid, n))
	created := time.Now().Add(-ago)
	answered := created.Add(time.Duration(hours * float64(time.Hour)))
	var decided *time.Time
	if !byMessage {
		decided = &answered
	}
	var id int64
	if err := h.pool.QueryRow(ctx, `insert into guild_applications (guild_id, user_id, character_key, status, created_at, decided_at)
		values ($1, $2, $3, $4, $5, $6) returning id`, gid, uid, fmt.Sprintf("us/hardcore/speed%d", n), status, created, decided).
		Scan(&id); err != nil {
		t.Fatal(err)
	}
	if byMessage {
		if _, err := h.pool.Exec(ctx, `insert into guild_application_messages (application_id, author_user_id, author_role, body, created_at)
			values ($1, $2, 'officer', 'hi', $3)`, id, officer, answered); err != nil {
			t.Fatal(err)
		}
	}
}

func TestReplySpeedNeedsThreeAnsweredApplications(t *testing.T) {
	h := newHTTPHarness(t)
	gid, officer := recruitGuild(t, h, "Swift")
	day := 24 * time.Hour
	seedAnswered(t, h, gid, officer, 1, 10*day, 4, true, ApplicationPending)
	seedAnswered(t, h, gid, officer, 2, 20*day, 6, false, ApplicationDeclined)
	// Neither a withdrawal nor an application past 90 days counts.
	seedAnswered(t, h, gid, officer, 3, 5*day, 1, false, ApplicationWithdrawn)
	seedAnswered(t, h, gid, officer, 4, 120*day, 2, false, ApplicationAccepted)

	var card RecruitCard
	h.as(0)
	h.data(h.do(http.MethodGet, fmt.Sprintf("/v1/guilds/%d/recruit", gid), ""), &card)
	if card.ReplyHours != nil {
		t.Fatalf("two answered: reply_hours %d, want null", *card.ReplyHours)
	}

	seedAnswered(t, h, gid, officer, 5, 30*day, 30, false, ApplicationAccepted)
	h.data(h.do(http.MethodGet, fmt.Sprintf("/v1/guilds/%d/recruit", gid), ""), &card)
	if card.ReplyHours == nil || *card.ReplyHours != 6 {
		t.Fatalf("medians of 4, 6 and 30 hours: reply_hours %v, want 6", card.ReplyHours)
	}
}

func TestTheFirstAnswerCountsAndHoursRoundUp(t *testing.T) {
	h := newHTTPHarness(t)
	gid, officer := recruitGuild(t, h, "Quick")
	day := 24 * time.Hour
	for i, hrs := range []float64{0.2, 0.5, 70} {
		seedAnswered(t, h, gid, officer, i+1, 3*day+time.Duration(i)*time.Hour, hrs, true, ApplicationPending)
	}
	got, err := h.store.ReplyHours(context.Background(), []int64{gid})
	if err != nil || got[gid] != 1 {
		t.Fatalf("reply hours %v %v, want 1", got, err)
	}
	if wholeHours(6.01) != 7 || wholeHours(6) != 6 || wholeHours(0) != 1 {
		t.Fatal("whole hours")
	}
}
