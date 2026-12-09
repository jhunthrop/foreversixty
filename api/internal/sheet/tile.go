package sheet

import (
	"image"
	"image/color"
	"strconv"
	"strings"
	"sync"

	"github.com/jhunthrop/foreversixty/api/internal/brand"
	"github.com/jhunthrop/foreversixty/api/internal/zoneicons"
)

// The tile (spec §A.4): a 72 x 72 PNG, a 4 px ring in the quality colour around the icon at
// 64 x 64, 1:1, never resampled. The corners round as the mock draws them: 8 px outside, 2 px
// on the icon.
const (
	TileSide  = 72
	tileRing  = 4
	tileIcon  = TileSide - 2*tileRing
	tileOuter = 8
	tileInner = 2
)

// TilePath is the tiles route's prefix.
const TilePath = "/v1/discord/tiles/"

// TileURL is the tile's public URL: {apiBase}/v1/discord/tiles/{build}/{item}.png. It is the
// Thumbnail URL the panel's item rows carry.
func TileURL(apiBase, build string, itemID int) string {
	return strings.TrimRight(apiBase, "/") + TilePath + build + "/" + strconv.Itoa(itemID) + ".png"
}

// ZonePath is the zone tiles' prefix: {apiBase}/v1/discord/tiles/zone/{build}/{icon}.png.
const ZonePath = TilePath + "zone/"

// ZoneTileURL is a raid zone's framed tile, the report embeds' thumbnail (dark ledger d2), or
// empty for an icon that is not a zone's own (a guild event's generic book says nothing) or no
// build.
func ZoneTileURL(apiBase, build, icon string) string {
	if build == "" || !zoneicons.IsZoneIcon(icon) {
		return ""
	}
	return strings.TrimRight(apiBase, "/") + ZonePath + build + "/" + icon + ".png"
}

var tileMasks = sync.OnceValues(func() (*image.Alpha, *image.Alpha) {
	return brand.RoundRectMask(TileSide, TileSide, tileOuter), brand.RoundRectMask(tileIcon, tileIcon, tileInner)
})

// Tile draws icon in its quality ring; an unknown quality gets the empty ring (#262e40).
func Tile(icon image.Image, quality int) ([]byte, error) {
	ring := colorEmptyRing
	if knownQuality(quality) {
		ring = qualityRing[quality]
	}
	return encodePNG(tileImage(icon, ring))
}

// ZoneTile draws a zone or boss icon in the ledger's neutral frame (color.ledger.lineInset):
// quality rings are for items only. Same measure as Tile: 64 px art 1:1 in a 4 px frame.
func ZoneTile(icon image.Image) ([]byte, error) {
	return encodePNG(tileImage(icon, opaque(brand.ColorLedgerLineInset)))
}

func tileImage(icon image.Image, ring color.RGBA) *image.NRGBA {
	outer, inner := tileMasks()
	img := image.NewNRGBA(image.Rect(0, 0, TileSide, TileSide))
	brand.FillMask(img, image.Point{}, outer, ring)
	p := image.Pt(tileRing, tileRing)
	brand.FillMask(img, p, inner, colorBlack)
	brand.PlaceImage(img, p, tileIcon, tileIcon, icon, inner)
	return img
}
