package guilds

import (
	"bytes"
	"fmt"
	"image/png"
	"io"
	"net/http"
	"strings"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/card"
)

// The header's words: the guild and where it plays, the zone, its size and the start in the
// guild's clock; an event has no size.
func TestRaidHeaderFactsWords(t *testing.T) {
	horde := "horde"
	g := Guild{ID: 7, Name: "Olympus XXVII", Region: "us", Ruleset: "pvp", Faction: &horde}
	r := Raid{ID: 9, Zone: raidZoneOny, StartsAt: time.Date(2026, 12, 20, 1, 0, 0, 0, time.UTC)}
	in := raidHeaderFactsOf(g, r, "America/Chicago").input(nil, nil)
	if in.Kicker != "Olympus XXVII · US PvP" || in.Title != "Onyxia's Lair" || in.Faction != "horde" ||
		in.When != "40-man · Sat 19 Dec, 7 pm CST" {
		t.Fatalf("input = %+v", in)
	}
	f := raidHeaderFactsOf(g, r, "America/Chicago")
	f.Size = 0
	if f.when() != "Sat 19 Dec, 7 pm CST" {
		t.Fatalf("sizeless when = %q", f.when())
	}
}

// The guild's own header joins from level I only, and every fact the image shows (or the
// raid's creation instant) moves the version.
func TestRaidHeaderVersionFollowsTheFacts(t *testing.T) {
	key := "guilds/7/header/abc.webp"
	g := Guild{ID: 7, Name: "Olympus XXVII", Region: "us", Ruleset: "pvp", HeaderKey: &key}
	r := Raid{ID: 9, Zone: raidZoneOny, StartsAt: time.Date(2026, 12, 20, 1, 0, 0, 0, time.UTC),
		CreatedAt: time.Date(2026, 12, 1, 12, 0, 0, 123456000, time.UTC)}
	base := raidHeaderFactsOf(g, r, "America/Chicago")
	if base.HeaderKey != "" {
		t.Fatal("a level 0 guild's header was used")
	}
	g.SupportLevel = HeaderMinLevel
	if raidHeaderFactsOf(g, r, "America/Chicago").HeaderKey != key {
		t.Fatal("a level I guild's header was not used")
	}
	moved := r
	moved.CreatedAt = r.CreatedAt.Add(time.Microsecond)
	later := r
	later.StartsAt = r.StartsAt.Add(time.Hour)
	for name, f := range map[string]raidHeaderFacts{
		"created": raidHeaderFactsOf(Guild{ID: 7, Name: g.Name, Region: "us", Ruleset: "pvp"}, moved, "America/Chicago"),
		"start":   raidHeaderFactsOf(Guild{ID: 7, Name: g.Name, Region: "us", Ruleset: "pvp"}, later, "America/Chicago"),
		"zone":    raidHeaderFactsOf(Guild{ID: 7, Name: g.Name, Region: "us", Ruleset: "pvp"}, r, "Europe/Paris"),
	} {
		if f.version() == base.version() {
			t.Fatalf("%s did not move the version", name)
		}
	}
	if got := raidHeaderURL("https://api.test", 7, base); got != "https://api.test/v1/guilds/7/raids/9/header.png?v="+base.version() {
		t.Fatalf("url = %q", got)
	}
}

// The raid post carries the header URL, the route draws it for that v only, and a wrong or
// missing v or another raid is a 404.
func TestRaidHeaderRouteAnswersTheRightVersionOnly(t *testing.T) {
	w := newRaidWorld(t, true)
	raid := w.raidAt(t, raidZoneOny, time.Now().Add(48*time.Hour).UTC().Truncate(time.Minute))
	post, err := w.h.svc.raidPostFor(t.Context(), w.gid, raid)
	if err != nil {
		t.Fatal(err)
	}
	url := post.HeaderURL
	if !strings.Contains(url, fmt.Sprintf("/v1/guilds/%d/raids/%d/header.png?v=", w.gid, raid.ID)) {
		t.Fatalf("post header = %q", url)
	}
	path := url[strings.Index(url, "/v1/"):]
	res := w.h.do(http.MethodGet, path, "")
	body, _ := io.ReadAll(res.Body)
	_ = res.Body.Close()
	if res.StatusCode != http.StatusOK || res.Header.Get("Content-Type") != "image/png" {
		t.Fatalf("status %d, type %q", res.StatusCode, res.Header.Get("Content-Type"))
	}
	cfg, err := png.DecodeConfig(bytes.NewReader(body))
	if err != nil || cfg.Width != card.RaidHeaderWidth || cfg.Height != card.RaidHeaderHeight {
		t.Fatalf("not a 1200 x 300 PNG: %v %+v", err, cfg)
	}
	for _, bad := range []string{
		fmt.Sprintf("/v1/guilds/%d/raids/%d/header.png?v=0000", w.gid, raid.ID),
		fmt.Sprintf("/v1/guilds/%d/raids/%d/header.png", w.gid, raid.ID),
		fmt.Sprintf("/v1/guilds/%d/raids/%d/header.png?v=x", w.gid, raid.ID+1000),
	} {
		res := w.h.do(http.MethodGet, bad, "")
		_ = res.Body.Close()
		if res.StatusCode != http.StatusNotFound {
			t.Fatalf("%s: status %d, want 404", bad, res.StatusCode)
		}
	}
}
