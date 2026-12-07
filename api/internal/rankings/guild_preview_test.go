package rankings

import (
	"context"
	"testing"
)

// The guild page carries the support level and, from level II, the link preview's version, which
// the Worker puts in og:image (web/src/lib/report/og-meta.ts guildPreviewImage).
func TestGuildPageCarriesThePreviewVersionFromLevelTwo(t *testing.T) {
	h := newHarness(t)
	serve(t, h)
	type page struct {
		Guild struct {
			SupportLevel   int     `json:"support_level"`
			PreviewVersion *string `json:"preview_version"`
		} `json:"guild"`
	}
	read := func() page {
		var p page
		h.data(h.get("/v1/guilds/us/hardcore/forever-sixty"), &p)
		return p
	}
	setLevel := func(level int) {
		if _, err := h.pool.Exec(context.Background(), `update guilds set support_level = $2 where id = $1`, h.guildID, level); err != nil {
			t.Fatal(err)
		}
	}
	setLevel(1)
	if p := read(); p.Guild.SupportLevel != 1 || p.Guild.PreviewVersion != nil {
		t.Fatalf("level I page = %+v, want no preview version", p.Guild)
	}
	setLevel(2)
	p := read()
	if p.Guild.SupportLevel != 2 || p.Guild.PreviewVersion == nil || *p.Guild.PreviewVersion == "" {
		t.Fatalf("level II page = %+v, want a preview version", p.Guild)
	}
}
