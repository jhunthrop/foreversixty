package card

import (
	"image"
	"image/draw"
	"math"
	"strings"

	"github.com/jhunthrop/foreversixty/api/internal/brand"
)

// GuildInput is everything a supported guild's link preview shows (plan
// 2026-12-06-guild-analytics-and-previews, task 3): the guild's header image (nil draws the cave
// art), its mark (the uploaded crest, else the faction emblem; nil draws the seal), its name, where
// it plays, its progression line, what it recruits ("" when closed) and its support level.
type GuildInput struct {
	Name        string
	Where       string
	Progression string
	Recruiting  string
	Level       int
	Mark        image.Image
	Header      image.Image
}

// The guild preview's measures.
const (
	guildMarkPx   = 132
	guildMarkRing = 4
	guildMarkGap  = 30
	guildBadgePx  = 112
	// guildRingAlpha is the mark's ring, the cream at the crest's 55 %.
	guildRingAlpha = 0.55
	copyGuild      = "Guild"
)

// RenderGuild draws a guild's 1200 x 630 link preview: the header art under the veil, the seal
// and the site's name at the top, the support badge in the top right corner, then the mark beside
// the guild's name, where it plays, its progression and what it recruits, over the fan-made line.
func RenderGuild(in GuildInput) ([]byte, error) {
	f, err := newFaces()
	if err != nil {
		return nil, err
	}
	art := in.Header
	if art == nil {
		if art, err = brand.CaveArt(); err != nil {
			return nil, err
		}
	}
	img := backgroundOf(art)
	if err := drawSeal(img, marginX, marginY, sealPage); err != nil {
		return nil, err
	}
	drawText(img, f.brand, inkCream2, marginX+sealPage+sealGap, marginY+sealPage/2+14, copyBrand)
	if badge, err := brand.BoostBadge(in.Level); err == nil {
		brand.PlaceImage(img, image.Pt(Width-marginX-guildBadgePx, marginY-12), guildBadgePx, guildBadgePx, badge, nil)
	}
	if err := drawGuildLines(img, f, in); err != nil {
		return nil, err
	}
	return encode(img)
}

// drawGuildLines draws the lines from the foot up and the mark beside the name and the line
// under it.
func drawGuildLines(img *image.RGBA, f *faces, in GuildInput) error {
	y := Height - marginY - 34
	drawText(img, f.body, inkText, marginX, y, fit(f.body, copyGuild+lineJoin+copyFanLine, Width-2*marginX))
	if r := strings.TrimSpace(in.Recruiting); r != "" {
		y -= 42
		drawText(img, f.body, inkCream2, marginX, y, fit(f.body, r, Width-2*marginX))
	}
	if p := strings.TrimSpace(in.Progression); p != "" {
		y -= 42
		drawText(img, f.body, inkCream2, marginX, y, fit(f.body, p, Width-2*marginX))
	}
	leadY := y - 56
	titleY := leadY - 66
	markTop := (titleY - 54 + leadY - guildMarkPx + 8) / 2
	if err := drawGuildMark(img, image.Pt(marginX, markTop), in.Mark); err != nil {
		return err
	}
	x := marginX + guildMarkPx + guildMarkGap
	maxW := Width - marginX - x
	drawText(img, f.lead, inkCream2, x, leadY, fit(f.lead, in.Where, maxW))
	name := strings.TrimSpace(in.Name)
	if name == "" {
		name = copyGuild
	}
	drawTitle(img, f, x, titleY, name, maxW)
	return nil
}

// drawGuildMark draws the guild's mark clipped to a disc inside a cream ring; nil draws the seal.
func drawGuildMark(img draw.Image, at image.Point, mark image.Image) error {
	ring := brand.RingMask(guildMarkPx, guildMarkPx, guildMarkPx/2, guildMarkRing)
	cream := brand.ColorForeverCream2
	cream.A = uint8(math.Round(guildRingAlpha * 255))
	brand.FillMask(img, at, ring, cream)
	disc := guildMarkPx - 2*guildMarkRing
	discMask := brand.RoundRectMask(disc, disc, float64(disc)/2)
	in := at.Add(image.Pt(guildMarkRing, guildMarkRing))
	brand.FillMask(img, in, discMask, brand.ColorBaseRaised)
	if mark == nil {
		seal, err := brand.Seal()
		if err != nil {
			return err
		}
		mark = seal
	}
	brand.PlaceImage(img, in, disc, disc, mark, discMask)
	return nil
}
