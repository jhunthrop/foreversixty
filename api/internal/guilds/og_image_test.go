package guilds

import (
	"bytes"
	"context"
	"fmt"
	"image/png"
	"io"
	"net/http"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/card"
)

func TestPreviewVersionFollowsWhatTheImageShows(t *testing.T) {
	h := newHTTPHarness(t)
	ctx := context.Background()
	gid := seedGuild(t, h.pool, "Censored")
	setLevel(t, h, gid, 2)
	before, err := h.store.PreviewFacts(ctx, gid)
	if err != nil {
		t.Fatal(err)
	}
	if !before.Custom() || before.Where() != "US Hardcore" {
		t.Fatalf("facts %+v", before)
	}
	if _, err := h.pool.Exec(ctx, `update guilds set name = 'Uncensored' where id = $1`, gid); err != nil {
		t.Fatal(err)
	}
	after, err := h.store.PreviewFacts(ctx, gid)
	if err != nil {
		t.Fatal(err)
	}
	if after.Version() == before.Version() {
		t.Fatal("a renamed guild kept its preview version")
	}
	setLevel(t, h, gid, 1)
	dropped, err := h.store.PreviewFacts(ctx, gid)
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

func TestRecruitingLineNamesThreeThenCounts(t *testing.T) {
	w := []WantedEntry{{Class: "priest"}, {Class: "mage"}, {Class: "rogue"}, {Class: "warrior"}, {Class: "druid"}}
	if got := recruitingLine(w); got != "Recruiting Priest, Mage, Rogue and 2 more" {
		t.Fatalf("got %q", got)
	}
	if got := recruitingLine(nil); got != "Recruiting" {
		t.Fatalf("got %q", got)
	}
}
