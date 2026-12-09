package card

import (
	"fmt"
	"image"
	"image/color"
	"math"
	"strings"

	"github.com/jhunthrop/foreversixty/api/internal/brand"
	"github.com/jhunthrop/foreversixty/api/internal/sheet"
	"golang.org/x/image/font"
)

// RaidHeaderWidth and RaidHeaderHeight are the raid post's header image (the mock's .hdr): the
// embed shows it full width under the roster.
const (
	RaidHeaderWidth  = 1200
	RaidHeaderHeight = 300
)

// RaidHeaderInput is what the raid header shows: the guild and where it plays over the raid's
// name, its size and when, and the faction crest in a ring at the right. Art is the painting
// behind (the guild's own header from level I, else nil for the cave).
type RaidHeaderInput struct {
	Kicker  string // "OLYMPUS XXVII · US PvP"
	Title   string // "Onyxia's Lair"
	When    string // "40-man · Sat 19 Dec, 7 pm CST"
	Faction string // "alliance", "horde" or ""
	Art     image.Image
	Crest   image.Image // the guild's own crest in the ring; nil for the faction crest
}

// The header's measures (the mock's .hdr, 1200 x 300 at 1x).
const (
	raidHeaderPadX      = 60
	raidHeaderKickerY   = 96
	raidHeaderTitleY    = 186
	raidHeaderWhenY     = 232
	raidHeaderKickerPx  = 26
	raidHeaderCrestPx   = 34
	raidHeaderRingPx    = 150
	raidHeaderRingRight = 70
	raidHeaderRingTop   = 56
	raidHeaderRingLine  = 2
	raidHeaderMarkPx    = 108
	raidHeaderFootPx    = 11
	raidHeaderTextRight = 300
)

// The hero veil over the art (the mock's .hdr .art): the canvas brown, near opaque at the left
// under the words and thinner to the right, where the art shows.
var raidHeaderVeil = color.NRGBA{R: 0x12, G: 0x0c, B: 0x08, A: 0xff}

const (
	raidHeaderVeilLeft  = 0.94
	raidHeaderVeilMid   = 0.86
	raidHeaderVeilRight = 0.62
	raidHeaderVeilAt    = 0.52
)

// The ring's ink per faction: the faction bar colours; the gilt with no faction.
var raidHeaderRing = map[string]color.NRGBA{
	"alliance": brand.ColorFactionAllianceBar,
	"horde":    brand.ColorFactionHordeBar,
}

// RenderRaidHeader draws the raid post's 1200 x 300 header.
func RenderRaidHeader(in RaidHeaderInput) ([]byte, error) {
	art := in.Art
	if art == nil {
		cave, err := brand.CaveArt()
		if err != nil {
			return nil, err
		}
		art = cave
	}
	img := image.NewRGBA(image.Rect(0, 0, RaidHeaderWidth, RaidHeaderHeight))
	coverArt(img, art)
	veilAcross(img)
	foot := image.Rect(0, RaidHeaderHeight-raidHeaderFootPx, RaidHeaderWidth, RaidHeaderHeight)
	if err := brand.ChromeFoot(img, foot, 1); err != nil {
		return nil, err
	}
	if err := drawRaidHeaderRing(img, in.Faction, in.Crest); err != nil {
		return nil, err
	}
	if err := drawRaidHeaderWords(img, in); err != nil {
		return nil, err
	}
	return encode(img)
}

// coverArt is art scaled to cover the image, centred, its overflow cropped.
func coverArt(img *image.RGBA, art image.Image) {
	b := art.Bounds()
	w, h := img.Bounds().Dx(), img.Bounds().Dy()
	scale := math.Max(float64(w)/float64(b.Dx()), float64(h)/float64(b.Dy()))
	sw, sh := int(math.Ceil(float64(b.Dx())*scale)), int(math.Ceil(float64(b.Dy())*scale))
	brand.PlaceImage(img, image.Pt((w-sw)/2, int(float64(h-sh)*0.4)), sw, sh, art, nil)
}

// veilAcross lays the hero veil from left to right.
func veilAcross(img *image.RGBA) {
	w := img.Bounds().Dx()
	for x := range w {
		t := float64(x) / float64(w)
		a := raidHeaderVeilLeft + (raidHeaderVeilMid-raidHeaderVeilLeft)*t/raidHeaderVeilAt
		if t > raidHeaderVeilAt {
			a = raidHeaderVeilMid + (raidHeaderVeilRight-raidHeaderVeilMid)*(t-raidHeaderVeilAt)/(1-raidHeaderVeilAt)
		}
		brand.FillRect(img, image.Rect(x, 0, x+1, img.Bounds().Dy()), brand.WithAlpha(raidHeaderVeil, a))
	}
}

// drawRaidHeaderRing is the guild's crest in its ring at the right: its own upload, else the
// faction crest, else the seal.
func drawRaidHeaderRing(img *image.RGBA, faction string, crest image.Image) error {
	x := RaidHeaderWidth - raidHeaderRingRight - raidHeaderRingPx
	ink, ok := raidHeaderRing[faction]
	if !ok {
		ink = brand.ColorLedgerMetalGilt
	}
	ring := brand.RingMask(raidHeaderRingPx, raidHeaderRingPx, raidHeaderRingPx/2, raidHeaderRingLine)
	brand.FillMask(img, image.Pt(x, raidHeaderRingTop), ring, ink)
	mark, err := raidHeaderMark(faction, crest)
	if err != nil {
		return err
	}
	in := (raidHeaderRingPx - raidHeaderMarkPx) / 2
	brand.PlaceImage(img, image.Pt(x+in, raidHeaderRingTop+in), raidHeaderMarkPx, raidHeaderMarkPx, mark, nil)
	return nil
}

func raidHeaderMark(faction string, crest image.Image) (image.Image, error) {
	if crest != nil {
		return crest, nil
	}
	if faction == "" {
		return brand.Seal()
	}
	return sheet.FactionCrest(faction)
}

// drawRaidHeaderWords is the kicker with the faction crest, the raid's name in the display face,
// and the size and time under it.
func drawRaidHeaderWords(img *image.RGBA, in RaidHeaderInput) error {
	faces, err := raidHeaderFaces()
	if err != nil {
		return err
	}
	maxW := RaidHeaderWidth - raidHeaderPadX - raidHeaderTextRight
	x := raidHeaderPadX
	if in.Faction != "" {
		crest, err := sheet.FactionCrest(in.Faction)
		if err != nil {
			return err
		}
		brand.PlaceImage(img, image.Pt(x, raidHeaderKickerY-raidHeaderCrestPx+4), raidHeaderCrestPx, raidHeaderCrestPx, crest, nil)
		x += raidHeaderCrestPx + 14
	}
	drawText(img, faces[0], inkLedger2, x, raidHeaderKickerY, fit(faces[0], in.Kicker, maxW-(x-raidHeaderPadX)))
	title := strings.TrimSpace(in.Title)
	face := faces[1]
	if measure(face, title) > maxW {
		face = faces[2]
	}
	drawText(img, face, inkLedger1, raidHeaderPadX, raidHeaderTitleY, fit(face, title, maxW))
	drawText(img, faces[0], inkLedger2, raidHeaderPadX, raidHeaderWhenY, fit(faces[0], in.When, maxW))
	return nil
}

// raidHeaderFaces are the kicker and time line's face, the title's and the title's smaller form.
func raidHeaderFaces() ([3]font.Face, error) {
	var out [3]font.Face
	for i, spec := range []struct {
		face brand.Face
		px   float64
	}{{brand.OpenSans400, raidHeaderKickerPx}, {brand.Marcellus400, 84}, {brand.Marcellus400, 60}} {
		f, err := brand.NewFace(spec.face, spec.px)
		if err != nil {
			return out, fmt.Errorf("card: %w", err)
		}
		out[i] = f
	}
	return out, nil
}
