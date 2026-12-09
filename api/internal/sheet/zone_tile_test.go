package sheet

import (
	"image"
	"net/http"
	"testing"

	"github.com/jhunthrop/foreversixty/api/internal/brand"
	"github.com/jhunthrop/foreversixty/api/internal/zoneicons"
)

const onyxiaIcon = "inv_misc_head_dragon_black"

func TestZoneTileURL(t *testing.T) {
	for _, c := range []struct{ build, icon, want string }{
		{"1.60.1.70658", onyxiaIcon, "https://api.foreversixty.gg/v1/discord/tiles/zone/1.60.1.70658/" + onyxiaIcon + ".png"},
		{"1.60.1.70658", zoneicons.Generic, ""}, // a guild event's book says nothing
		{"1.60.1.70658", "inv_helmet_24", ""},
		{"", onyxiaIcon, ""},
	} {
		if got := ZoneTileURL("https://api.foreversixty.gg/", c.build, c.icon); got != c.want {
			t.Errorf("%s %s: %q, want %q", c.build, c.icon, got, c.want)
		}
	}
}

func TestZoneTileRoute(t *testing.T) {
	srv, _, _ := tileServer(t)
	icon, err := testIcons().Icon(onyxiaIcon)
	if err != nil {
		t.Fatal(err)
	}
	res := get(t, srv.URL+ZonePath+"1.60.1.70658/"+onyxiaIcon+".png")
	if res.StatusCode != http.StatusOK {
		t.Fatalf("status %d", res.StatusCode)
	}
	img, _, err := image.Decode(res.Body)
	if err != nil {
		t.Fatal(err)
	}
	if !closeColor(img.At(ringPixel.X, ringPixel.Y), opaque(brand.ColorLedgerLineInset)) {
		t.Errorf("frame %v, want the ledger's neutral lineInset", img.At(ringPixel.X, ringPixel.Y))
	}
	if !closeColor(img.At(tileRing+32, tileRing+32), icon.At(32, 32)) {
		t.Error("the zone icon is not drawn 1:1")
	}
	for _, path := range []string{
		"1.60.1.70658/" + zoneicons.Generic + ".png", "1.60.1.70658/inv_helmet_24.png",
		"9.9.9.9/" + onyxiaIcon + ".png", "1.60.1.70658/" + onyxiaIcon,
	} {
		if res := get(t, srv.URL+ZonePath+path); res.StatusCode != http.StatusNotFound {
			t.Errorf("%s: status %d", path, res.StatusCode)
		}
	}
}
