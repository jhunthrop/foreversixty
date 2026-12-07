package guilds

import (
	"context"
	"net/http"
	"strings"
	"testing"
	"time"
)

// openGuild seeds an open recruiting guild with a level, wanted list, schedule (in UTC) and an
// edit age in hours.
func openGuild(t *testing.T, h *httpHarness, name string, level int, wanted, schedule string, ageHours int) int64 {
	t.Helper()
	gid := seedGuild(t, h.pool, name)
	if _, err := h.pool.Exec(context.Background(), `update guilds set recruit_open = true, faction = 'alliance',
		support_level = $2, recruit_wanted = $3::jsonb, recruit_schedule = $4::jsonb, raid_timezone = 'UTC',
		recruit_updated_at = now() - make_interval(hours => $5) where id = $1`,
		gid, level, wanted, schedule, ageHours); err != nil {
		t.Fatal(err)
	}
	return gid
}

func directoryOf(t *testing.T, h *httpHarness, query string) Directory {
	t.Helper()
	h.as(0)
	res := h.do(http.MethodGet, "/v1/guilds/recruiting?"+query, "")
	if res.StatusCode != http.StatusOK {
		t.Fatalf("directory %s = %d: %s", query, res.StatusCode, readBody(res))
	}
	var out Directory
	h.data(res, &out)
	return out
}

func names(rows []DirectoryGuild) []string {
	out := make([]string, len(rows))
	for i, r := range rows {
		out[i] = r.Name
	}
	return out
}

const fridayChicago = `[{"day":6,"start":"01:30","end":"04:00"}]`

// Level first, then the match (a schedule that answers the days beats none), then recency; a
// schedule that misses the days drops the guild, no schedule never does.
func TestDirectoryRanksByLevelThenMatchThenRecency(t *testing.T) {
	h := newHTTPHarness(t)
	openGuild(t, h, "Plain New", 0, `[]`, `[]`, 1)
	openGuild(t, h, "Plain Old Fits", 0, `[]`, fridayChicago, 5)
	openGuild(t, h, "Level One", 1, `[]`, `[]`, 9)
	openGuild(t, h, "Level Three", 3, `[]`, fridayChicago, 20)
	openGuild(t, h, "Misses Friday", 2, `[]`, `[{"day":2,"start":"01:00","end":"03:00"}]`, 1)

	d := directoryOf(t, h, "days=5&after=19:00&tz=America/Chicago&page=1")
	// Level Three is Featured, so the ranked list leaves it out; the total counts it once.
	want := []string{"Level One", "Plain Old Fits", "Plain New"}
	if got := names(d.Guilds); len(got) != len(want) || got[0] != want[0] || got[1] != want[1] || got[2] != want[2] {
		t.Fatalf("order = %v, want %v", got, want)
	}
	if got := names(d.Featured); len(got) != 1 || got[0] != "Level Three" {
		t.Fatalf("featured = %v", got)
	}
	if d.Total != 4 || d.Page != 1 {
		t.Fatalf("total %d page %d", d.Total, d.Page)
	}
	top := d.Featured[0]
	if len(top.ScheduleLocal) != 1 || top.ScheduleLocal[0] != (RecruitSlot{Day: 5, Start: "19:30", End: "22:00"}) || !top.Matched {
		t.Fatalf("local schedule = %+v", top)
	}
	if want := ProgressIn(nil); top.BossesRaid != want.Raid || top.BossesTotal != want.Total || top.BossesDown != 0 {
		t.Fatalf("progress = %s %d/%d", top.BossesRaid, top.BossesDown, top.BossesTotal)
	}
	if d.Guilds[2].Matched {
		t.Fatal("a guild with no schedule reads as matched")
	}
	if paged := directoryOf(t, h, "page=2&limit=3"); len(paged.Guilds) != 1 || paged.Total != 5 {
		t.Fatalf("page 2 = %v of %d", names(paged.Guilds), paged.Total)
	}
}

// A wanted list naming other classes drops the guild; one naming the class outranks an open one.
func TestDirectoryFiltersByClassAndRole(t *testing.T) {
	h := newHTTPHarness(t)
	openGuild(t, h, "Wants Priests", 0, `[{"class":"priest","spec":null,"note":""}]`, `[]`, 1)
	openGuild(t, h, "Wants Holy Paladins", 0, `[{"class":"paladin","spec":"paladin-holy","note":""}]`, `[]`, 1)
	openGuild(t, h, "Open To All", 0, `[]`, `[]`, 0)
	if got := names(directoryOf(t, h, "class=priest").Guilds); len(got) != 2 || got[0] != "Wants Priests" {
		t.Fatalf("priest = %v", got)
	}
	if got := names(directoryOf(t, h, "role=healer").Guilds); len(got) != 3 {
		t.Fatalf("healer = %v", got)
	}
	if got := names(directoryOf(t, h, "role=tank").Guilds); len(got) != 1 || got[0] != "Open To All" {
		t.Fatalf("tank = %v", got)
	}
}

// Featured holds at most 3 level III guilds that match the filters, the same all day.
func TestDirectoryFeatured(t *testing.T) {
	h := newHTTPHarness(t)
	for _, n := range []string{"Three A", "Three B", "Three C", "Three D"} {
		openGuild(t, h, n, 3, `[]`, fridayChicago, 1)
	}
	openGuild(t, h, "Three Misses", 3, `[]`, `[{"day":2,"start":"01:00","end":"03:00"}]`, 1)
	openGuild(t, h, "Two", 2, `[]`, fridayChicago, 1)
	q, bad := directoryQuery(map[string][]string{"days": {"5"}, "tz": {"America/Chicago"}})
	if bad != nil {
		t.Fatal(bad)
	}
	noon := time.Date(2026, 12, 6, 12, 0, 0, 0, time.UTC)
	d, err := h.store.Directory(context.Background(), q, noon)
	if err != nil {
		t.Fatal(err)
	}
	if len(d.Featured) != 3 {
		t.Fatalf("featured = %v", names(d.Featured))
	}
	// No guild shows twice: the ranked list is the matches the row did not take.
	if len(d.Guilds) != 2 || d.Total != 5 {
		t.Fatalf("ranked = %v of %d", names(d.Guilds), d.Total)
	}
	for _, g := range d.Guilds {
		for _, f := range d.Featured {
			if g.GuildID == f.GuildID {
				t.Fatalf("%s is both Featured and ranked", g.Name)
			}
		}
	}
	for _, f := range d.Featured {
		if f.Level != 3 || f.Name == "Three Misses" {
			t.Fatalf("featured %s at level %d", f.Name, f.Level)
		}
	}
	again, err := h.store.Directory(context.Background(), q, noon.Add(11*time.Hour))
	if err != nil {
		t.Fatal(err)
	}
	if a, b := names(d.Featured), names(again.Featured); a[0] != b[0] || a[1] != b[1] || a[2] != b[2] {
		t.Fatalf("featured moved within a day: %v then %v", a, b)
	}
}

// The home page's Featured places are level II and III only.
func TestFeaturedRouteTakesLevelTwoAndThree(t *testing.T) {
	h := newHTTPHarness(t)
	openGuild(t, h, "Three", 3, `[]`, `[]`, 1)
	openGuild(t, h, "Two", 2, `[]`, `[]`, 1)
	openGuild(t, h, "One", 1, `[]`, `[]`, 1)
	openGuild(t, h, "Zero", 0, `[]`, `[]`, 1)
	h.as(0)
	res := h.do(http.MethodGet, "/v1/guilds/featured?n=4", "")
	var out struct {
		Guilds []DirectoryGuild `json:"guilds"`
	}
	h.data(res, &out)
	if len(out.Guilds) != 2 {
		t.Fatalf("featured = %v", names(out.Guilds))
	}
	for _, g := range out.Guilds {
		if g.Level < 2 {
			t.Fatalf("featured %s at level %d", g.Name, g.Level)
		}
	}
}

func TestDirectoryRefusesBadParametersByName(t *testing.T) {
	h := newHTTPHarness(t)
	h.as(0)
	for query, field := range map[string]string{
		"tz=Mars/Base":         "tz",
		"tz=../../etc/passwd":  "tz",
		"days=7":               "days",
		"after=25:00":          "after",
		"page=0":               "page",
		"limit=49":             "limit",
		"role=bard&page=1":     "role",
		"play_style=chill":     "play_style",
		"page=1&faction=gnome": "faction",
	} {
		res := h.do(http.MethodGet, "/v1/guilds/recruiting?"+query, "")
		body := readBody(res)
		if res.StatusCode != http.StatusUnprocessableEntity || !strings.Contains(body, `"`+field+`"`) {
			t.Errorf("%s = %d %s, want 422 naming %s", query, res.StatusCode, body, field)
		}
	}
}
