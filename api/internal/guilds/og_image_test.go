package guilds

import (
	"bytes"
	"context"
	"fmt"
	"image/png"
	"io"
	"net/http"
	"strings"
	"testing"
	"time"

	"github.com/jhunthrop/foreversixty/api/internal/card"
)

func TestPreviewVersionFollowsWhatTheImageShows(t *testing.T) {
	h := newHTTPHarness(t)
	ctx := context.Background()
	gid := seedGuild(t, h.pool, "Censored")
	setLevel(t, h, gid, 2)
	before, err := h.store.PreviewFacts(ctx, gid, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	if !before.Custom() || before.Where() != "US Hardcore" {
		t.Fatalf("facts %+v", before)
	}
	if _, err := h.pool.Exec(ctx, `update guilds set name = 'Uncensored' where id = $1`, gid); err != nil {
		t.Fatal(err)
	}
	after, err := h.store.PreviewFacts(ctx, gid, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	if after.Version() == before.Version() {
		t.Fatal("a renamed guild kept its preview version")
	}
	setLevel(t, h, gid, 1)
	dropped, err := h.store.PreviewFacts(ctx, gid, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	if dropped.Custom() {
		t.Fatal("a level I guild still has its own preview")
	}
}

func TestOGImageDrawsALevelTwoGuildAndTheBrandCardBelow(t *testing.T) {
	h := newHTTPHarness(t)
	gid := seedGuild(t, h.pool, "Censored")
	get := func() []byte {
		res := h.do(http.MethodGet, fmt.Sprintf("/v1/guilds/%d/og.png?v=x", gid), "")
		defer res.Body.Close()
		if res.StatusCode != http.StatusOK || res.Header.Get("Content-Type") != "image/png" {
			t.Fatalf("status %d, type %q", res.StatusCode, res.Header.Get("Content-Type"))
		}
		body, err := io.ReadAll(res.Body)
		if err != nil {
			t.Fatal(err)
		}
		return body
	}
	setLevel(t, h, gid, 1)
	if !bytes.Equal(get(), card.Fallback()) {
		t.Fatal("a level I guild did not get the brand card")
	}
	setLevel(t, h, gid, 2)
	body := get()
	if bytes.Equal(body, card.Fallback()) {
		t.Fatal("a level II guild got the brand card")
	}
	cfg, err := png.DecodeConfig(bytes.NewReader(body))
	if err != nil || cfg.Width != card.Width || cfg.Height != card.Height {
		t.Fatalf("not a 1200 x 630 PNG: %v %+v", err, cfg)
	}
}

// The card's words: the week Monday first with shared hours, the raid and its count, the
// wanted classes, the next raid in the guild's zone and the last night.
func TestGuildCardInputWords(t *testing.T) {
	zone, faction, loot := "America/Chicago", "horde", "loot_council"
	next := time.Date(2026, 12, 20, 1, 0, 0, 0, time.UTC) // Sat 19 Dec, 7 pm CST
	p := PreviewFacts{Name: "Olympus XXVII", Region: "us", Ruleset: "pvp", Faction: &faction, Level: 3,
		Members: 38, Supporters: 12, Loot: &loot, Timezone: &zone,
		Schedule: []RecruitSlot{{Day: 1, Start: "19:00", End: "22:00"}, {Day: 4, Start: "19:00", End: "22:00"},
			{Day: 6, Start: "19:00", End: "22:00"}},
		Progress: RaidProgress{Raid: "Onyxia's Lair", Down: 1, Total: 1}, Open: true,
		Wanted: []WantedEntry{{Class: "priest"}, {Class: "hunter"}}, NextRaid: &next,
		LastRaid: &LastNight{Zone: "Onyxia's Lair", At: next.AddDate(0, 0, -5), Kills: 1, Wipes: 2, Raiders: 38}}
	in := GuildCardInput(p, next.AddDate(0, 0, -2))
	if in.RaidDays != [7]bool{true, false, false, true, false, true, false} || in.Hours != "Mon, Thu, Sat · 7 to 10 pm CST" {
		t.Fatalf("week %v %q", in.RaidDays, in.Hours)
	}
	if in.Where != "US PvP" || in.Members != "38 members" || in.Loot != "Loot council" || in.Supported != "Supported by 12 members" {
		t.Fatalf("meta %q %q %q %q", in.Where, in.Members, in.Loot, in.Supported)
	}
	if in.Progress != "Onyxia's Lair" || in.ProgressCount != "1/1" || len(in.Recruiting) != 2 || in.NextRaid != "Sat 19 Dec, 7 pm" {
		t.Fatalf("columns %q %q %v %q", in.Progress, in.ProgressCount, in.Recruiting, in.NextRaid)
	}
	if in.LastWhere != "Onyxia's Lair, Mon 14 Dec" || in.LastKills != "1 kill" || strings.Join(in.LastRest, ",") != "2 wipes,38 raiders" {
		t.Fatalf("last %q %q %v", in.LastWhere, in.LastKills, in.LastRest)
	}
	closed := GuildCardInput(PreviewFacts{Name: "Quiet"}, next)
	if closed.RecruitingText != "Closed" || closed.NextRaid != "None planned" || closed.Progress != "No kills yet" ||
		closed.Supported != "" || closed.LastWhere != "" || closed.Hours != "" {
		t.Fatalf("closed %+v", closed)
	}
}
