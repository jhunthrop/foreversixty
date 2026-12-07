package guilds

import (
	"context"
	"fmt"
	"net/http"
	"strings"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
)

const viewsSite = "https://foreversixty.test"

func countViews(t *testing.T, h *httpHarness, guildID int64) int {
	t.Helper()
	var n int
	if err := h.pool.QueryRow(context.Background(),
		`select count(*) from guild_views where guild_id = $1`, guildID).Scan(&n); err != nil {
		t.Fatal(err)
	}
	return n
}

func TestRecordViewOneRowPerViewerPerDay(t *testing.T) {
	h := newHTTPHarness(t)
	ctx := context.Background()
	gid := seedGuild(t, h.pool, "Viewed")
	day := time.Date(2026, 12, 6, 10, 0, 0, 0, time.UTC)
	in := ViewIn{GuildID: gid, Source: ViewSourcePage, IP: "203.0.113.9", UserAgent: "ua", At: day}
	for _, at := range []time.Time{day, day.Add(5 * time.Hour), day.Add(24 * time.Hour)} {
		in.At = at
		if err := h.store.RecordView(ctx, in); err != nil {
			t.Fatal(err)
		}
	}
	if n := countViews(t, h, gid); n != 2 {
		t.Fatalf("rows = %d, want 2 (one per day)", n)
	}
	in.Source = ViewSourceCard
	if err := h.store.RecordView(ctx, in); err != nil {
		t.Fatal(err)
	}
	if n := countViews(t, h, gid); n != 3 {
		t.Fatalf("rows = %d, want 3 (a card view is its own source)", n)
	}
	var raw int
	if err := h.pool.QueryRow(ctx, `select count(*) from guild_views where viewer like '%203.0.113%'`).Scan(&raw); err != nil {
		t.Fatal(err)
	}
	if raw != 0 {
		t.Fatal("a raw IP was stored")
	}
}

func TestRecordViewTakesTheSelectedCharactersClassAndSpec(t *testing.T) {
	h := newHTTPHarness(t)
	ctx := context.Background()
	gid := seedGuild(t, h.pool, "Viewed")
	uid := seedUser(t, h.pool, "viewer@example.com")
	for _, c := range []struct{ key, name, class string }{
		{"us/hardcore/mainmage", "Mainmage", "mage"}, {"us/hardcore/altwar", "Altwar", "warrior"},
	} {
		if _, err := h.pool.Exec(ctx, `insert into characters (key, region, ruleset, name, class, user_id)
			values ($1, 'us', 'hardcore', $2, $3, $4)`, c.key, c.name, c.class, uid); err != nil {
			t.Fatal(err)
		}
	}
	if _, err := h.pool.Exec(ctx, `update users set main_character_key = 'us/hardcore/mainmage' where id = $1`, uid); err != nil {
		t.Fatal(err)
	}
	seedRankedReport(t, h.pool, gid, "viewsfight1")
	if _, err := h.pool.Exec(ctx, `insert into fight_metrics (report_id, fight_index, player_key, class, spec, role, fought_at)
		values ('viewsfight1', 0, 'us/hardcore/altwar', 'Warrior', 'Fury', 'dps', now())`); err != nil {
		t.Fatal(err)
	}
	at := time.Now()
	for _, key := range []string{"us/hardcore/altwar", ""} {
		if err := h.store.RecordView(ctx, ViewIn{GuildID: gid, Source: ViewSourcePage, UserID: uid,
			CharacterKey: key, At: at}); err != nil {
			t.Fatal(err)
		}
		at = at.Add(24 * time.Hour)
	}
	rows, err := h.pool.Query(ctx, `select class, coalesce(spec, '') from guild_views where guild_id = $1 order by day`, gid)
	if err != nil {
		t.Fatal(err)
	}
	defer rows.Close()
	var got []string
	for rows.Next() {
		var class, spec string
		if err := rows.Scan(&class, &spec); err != nil {
			t.Fatal(err)
		}
		got = append(got, class+"/"+spec)
	}
	if strings.Join(got, ",") != "warrior/warrior-fury,mage/" {
		t.Fatalf("class/spec = %v, want the selected warrior then the main mage", got)
	}
}

func TestViewBeaconAcceptsOnlyOurOwnPages(t *testing.T) {
	h := newHTTPHarness(t)
	h.svc.PublicBaseURL = viewsSite
	gid := seedGuild(t, h.pool, "Viewed")
	h.actor = auth.Actor{}
	post := func(source, referer string) int {
		req, err := http.NewRequest(http.MethodPost, fmt.Sprintf("%s/v1/guilds/%d/views", h.server.URL, gid),
			strings.NewReader(`{"source":"`+source+`"}`))
		if err != nil {
			t.Fatal(err)
		}
		if referer != "" {
			req.Header.Set("Referer", referer)
		}
		res, err := http.DefaultClient.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		res.Body.Close()
		return res.StatusCode
	}
	for _, c := range []struct{ source, referer string }{
		{"page", ""}, {"page", "https://evil.test/guild/us/normal/viewed"}, {"page", viewsSite + "/guild"},
		{"page", viewsSite + "/bis"},
	} {
		if code := post(c.source, c.referer); code != http.StatusNoContent {
			t.Fatalf("%v: status %d, want 204", c, code)
		}
	}
	if n := countViews(t, h, gid); n != 0 {
		t.Fatalf("a beacon from off our guild pages was counted (%d rows)", n)
	}
	if code := post("page", viewsSite+"/guild/us/hardcore/viewed"); code != http.StatusNoContent {
		t.Fatalf("status %d", code)
	}
	if code := post("card", viewsSite+"/guild"); code != http.StatusNoContent {
		t.Fatalf("status %d", code)
	}
	if n := countViews(t, h, gid); n != 2 {
		t.Fatalf("rows = %d, want the page view and the card view", n)
	}
	if code := post("banner", viewsSite+"/guild"); code != http.StatusUnprocessableEntity {
		t.Fatalf("a bad source answered %d, want 422", code)
	}
}

func TestPurgeViewsDropsOldRowsAndSalts(t *testing.T) {
	h := newHTTPHarness(t)
	ctx := context.Background()
	gid := seedGuild(t, h.pool, "Viewed")
	now := time.Date(2026, 12, 6, 12, 0, 0, 0, time.UTC)
	for _, at := range []time.Time{now.AddDate(0, 0, -401), now.AddDate(0, 0, -1), now} {
		if err := h.store.RecordView(ctx, ViewIn{GuildID: gid, Source: ViewSourcePage, IP: "x", At: at}); err != nil {
			t.Fatal(err)
		}
	}
	purged, err := h.store.PurgeViews(ctx, now)
	if err != nil {
		t.Fatal(err)
	}
	if purged != 1 || countViews(t, h, gid) != 2 {
		t.Fatalf("purged %d, left %d; want 1 and 2", purged, countViews(t, h, gid))
	}
	var salts int
	if err := h.pool.QueryRow(ctx, `select count(*) from guild_view_salts where day < $1`, utcDay(now)).Scan(&salts); err != nil {
		t.Fatal(err)
	}
	if salts != 0 {
		t.Fatalf("%d salts from before today survived the purge", salts)
	}
}
