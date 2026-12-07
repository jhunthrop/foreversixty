// api/internal/guilds/header_test.go
package guilds

import (
	"context"
	"fmt"
	"net/http"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/auth"
)

func TestSupportPerksShowFromLevelOne(t *testing.T) {
	key, tag := "guilds/7/header/abcdef0123456789.webp", "CNS"
	g := Guild{ID: 7, HeaderKey: &key, Tag: &tag}
	if p := supportPerksOf("https://api.test", g); p.HeaderURL != nil || p.Tag != nil {
		t.Fatalf("level 0 perks = %+v, want none", p)
	}
	g.SupportLevel = 1
	p := supportPerksOf("https://api.test", g)
	if p.HeaderURL == nil || *p.HeaderURL != "https://api.test/v1/guilds/7/header.webp?v=abcdef0123456789" {
		t.Fatalf("level 1 header = %v", p.HeaderURL)
	}
	if p.Tag == nil || *p.Tag != "CNS" {
		t.Fatalf("level 1 tag = %v, want CNS", p.Tag)
	}
}

func TestPutHeaderByANonOfficerIs403(t *testing.T) {
	h, _ := newCrestHarness(t)
	gid := seedGuild(t, h.pool, "Forever")
	uid := seedUser(t, h.pool, "header-member@example.com")
	seedCharacter(t, h.pool, gid, uid, "us/hardcore/headermember", "member", true)
	syncMembership(t, h.pool, gid, uid)
	h.actor = auth.Actor{UserID: uid, Role: "user", Method: "session"}

	res := h.putCrestMultipart(t, fmt.Sprintf("/v1/guilds/%d/header", gid), genTestPNG(t, 1600, 400))
	if res.StatusCode != http.StatusForbidden {
		t.Fatalf("member header upload = %d, want 403", res.StatusCode)
	}
}

func TestHeaderShowsOnHomeOnlyFromLevelOne(t *testing.T) {
	h, _ := newCrestHarness(t)
	gid := seedGuild(t, h.pool, "Forever")
	seedOfficer(t, h, gid, "header-officer@example.com", "us/hardcore/headerofficer")

	put := h.putCrestMultipart(t, fmt.Sprintf("/v1/guilds/%d/header", gid), genTestPNG(t, 1600, 500))
	if put.StatusCode != http.StatusOK {
		t.Fatalf("officer header upload = %d, want 200", put.StatusCode)
	}
	if res := h.do(http.MethodPut, fmt.Sprintf("/v1/guilds/%d/tag", gid), `{"tag":"FRV"}`); res.StatusCode != http.StatusOK {
		t.Fatalf("tag = %d, want 200", res.StatusCode)
	}
	if res := h.do(http.MethodPut, fmt.Sprintf("/v1/guilds/%d/tag", gid), `{"tag":"too-long!"}`); res.StatusCode != http.StatusUnprocessableEntity {
		t.Fatalf("bad tag = %d, want 422", res.StatusCode)
	}

	type homeGuild struct {
		Guild struct {
			SupportLevel int     `json:"support_level"`
			HeaderURL    *string `json:"header_url"`
			Tag          *string `json:"tag"`
		} `json:"guild"`
	}
	var level0 homeGuild
	h.data(h.do(http.MethodGet, fmt.Sprintf("/v1/guilds/%d/home", gid), ""), &level0)
	if level0.Guild.HeaderURL != nil || level0.Guild.Tag != nil {
		t.Fatalf("level 0 home = %+v, want no header or tag", level0.Guild)
	}

	if _, err := h.pool.Exec(context.Background(), `update guilds set support_level = 1 where id = $1`, gid); err != nil {
		t.Fatal(err)
	}
	var level1 homeGuild
	h.data(h.do(http.MethodGet, fmt.Sprintf("/v1/guilds/%d/home", gid), ""), &level1)
	if level1.Guild.HeaderURL == nil || level1.Guild.Tag == nil || *level1.Guild.Tag != "FRV" {
		t.Fatalf("level 1 home = %+v, want the header and tag FRV", level1.Guild)
	}
}
