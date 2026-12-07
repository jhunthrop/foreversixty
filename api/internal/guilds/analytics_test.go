package guilds

import (
	"context"
	"fmt"
	"net/http"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
)

func setLevel(t *testing.T, h *httpHarness, guildID int64, level int) {
	t.Helper()
	if _, err := h.pool.Exec(context.Background(), `update guilds set support_level = $2 where id = $1`, guildID, level); err != nil {
		t.Fatal(err)
	}
}

// seedViews writes n page views of guildID on day, by distinct anonymous viewers, class set.
func seedViews(t *testing.T, h *httpHarness, guildID int64, day time.Time, source string, n int, class, spec *string) {
	t.Helper()
	for i := range n {
		if _, err := h.pool.Exec(context.Background(), `insert into guild_views (guild_id, day, source, viewer, class, spec)
			values ($1, $2, $3, $4, $5, $6)`, guildID, utcDay(day), source, fmt.Sprintf("v%d-%s-%v", i, source, class), class, spec); err != nil {
			t.Fatal(err)
		}
	}
}

func TestAnalyticsLockedBelowLevelTwo(t *testing.T) {
	h := newHTTPHarness(t)
	gid := seedGuild(t, h.pool, "Small")
	setLevel(t, h, gid, 1)
	out, err := h.store.GuildAnalytics(context.Background(), gid, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	if !out.Locked || out.UnlockLevel != 2 || out.Days != nil {
		t.Fatalf("got %+v, want locked with unlock_level 2 and nothing else", out)
	}
}

func TestAnalyticsThirtyDaysClassesAndCompare(t *testing.T) {
	h := newHTTPHarness(t)
	ctx := context.Background()
	now := time.Date(2026, 12, 6, 12, 0, 0, 0, time.UTC)
	gid := seedGuild(t, h.pool, "Big")
	setLevel(t, h, gid, 2)
	seedViews(t, h, gid, now, ViewSourcePage, 3, strp("priest"), strp("priest-holy"))
	seedViews(t, h, gid, now.AddDate(0, 0, -1), ViewSourcePage, 2, strp("rogue"), nil)
	seedViews(t, h, gid, now.AddDate(0, 0, -2), ViewSourceCard, 4, nil, nil)
	seedViews(t, h, gid, now.AddDate(0, 0, -40), ViewSourcePage, 9, nil, nil)
	// Peers: two recruiting guilds in us/hardcore (1 and 5 views), one in another ruleset and one
	// not recruiting, neither counted.
	peers := map[string]struct {
		ruleset string
		open    bool
		views   int
	}{"PeerA": {"hardcore", true, 1}, "PeerB": {"hardcore", true, 5}, "Other": {"normal", true, 50}, "Closed": {"hardcore", false, 50}}
	for name, p := range peers {
		var id int64
		if err := h.pool.QueryRow(ctx, `insert into guilds (region, ruleset, name, recruit_open) values ('us', $1, $2, $3) returning id`,
			p.ruleset, name, p.open).Scan(&id); err != nil {
			t.Fatal(err)
		}
		seedViews(t, h, id, now, ViewSourcePage, p.views, nil, nil)
	}
	out, err := h.store.GuildAnalytics(ctx, gid, now)
	if err != nil {
		t.Fatal(err)
	}
	if out.Locked || len(out.Days) != analyticsDays {
		t.Fatalf("days = %d, locked %v; want 30 open days", len(out.Days), out.Locked)
	}
	if out.Days[29].Day != "2026-12-06" || out.Days[29].PageViews != 3 || out.Days[27].CardViews != 4 {
		t.Fatalf("days end %+v / %+v", out.Days[29], out.Days[27])
	}
	if out.PageViews != 5 || out.CardViews != 4 {
		t.Fatalf("totals %d page, %d card; want 5 and 4 (the 40-day-old views left out)", out.PageViews, out.CardViews)
	}
	if len(out.Classes) != 1 || out.Classes[0].Class != "priest" || out.Classes[0].Viewers != 3 ||
		len(out.Classes[0].Specs) != 1 || out.Classes[0].Specs[0].Spec != "priest-holy" {
		t.Fatalf("classes = %+v; want priest (3, holy) and the 2-viewer rogue hidden", out.Classes)
	}
	c := out.Compare
	if c == nil || c.Guilds != 2 || c.Median == nil || *c.Median != 3 || c.PageViews != 5 {
		t.Fatalf("compare = %+v; want the median 3 of the two us/hardcore recruiting peers", c)
	}
}

func TestAnalyticsRouteIsForOfficers(t *testing.T) {
	h := newHTTPHarness(t)
	gid := seedGuild(t, h.pool, "Gate")
	setLevel(t, h, gid, 2)
	member := seedUser(t, h.pool, "member@example.com")
	seedCharacter(t, h.pool, gid, member, "us/hardcore/member", "member", true)
	recomputeMembership(t, h.pool, gid, member)
	h.actor = auth.Actor{UserID: member, Role: "user", Method: "session"}
	res := h.do(http.MethodGet, fmt.Sprintf("/v1/guilds/%d/analytics", gid), "")
	res.Body.Close()
	if res.StatusCode != http.StatusForbidden {
		t.Fatalf("a member got %d, want 403", res.StatusCode)
	}
	officer := seedUser(t, h.pool, "officer@example.com")
	seedCharacter(t, h.pool, gid, officer, "us/hardcore/officer", "officer", true)
	recomputeMembership(t, h.pool, gid, officer)
	h.actor = auth.Actor{UserID: officer, Role: "user", Method: "session"}
	var out Analytics
	h.data(h.do(http.MethodGet, fmt.Sprintf("/v1/guilds/%d/analytics", gid), ""), &out)
	if out.Locked || len(out.Days) != analyticsDays {
		t.Fatalf("officer got %+v", out)
	}
	// The web gives site moderators the officer view, so they read what officers read.
	moderator := seedUser(t, h.pool, "moderator@example.com")
	h.actor = auth.Actor{UserID: moderator, Role: "moderator", Method: "session"}
	var seen Analytics
	h.data(h.do(http.MethodGet, fmt.Sprintf("/v1/guilds/%d/analytics", gid), ""), &seen)
	if seen.Locked || len(seen.Days) != analyticsDays {
		t.Fatalf("moderator got %+v", seen)
	}
}
