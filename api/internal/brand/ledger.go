package brand

import (
	"image"
	"image/color"
	"image/draw"
	"math"

	xdraw "golang.org/x/image/draw"
)

// The dark ledger's paint for the generated images (design/mocks/discord/dark-ledger, the
// web's ledger.css and book.css): the canvas, the chrome leather with its torn foot, and the
// ornate plate with its pewter rim, gilt rules and gilt corners. Lengths are CSS px, drawn at
// scale s device px per CSS px.

// The canvas's light (book.desk.lamp and falloff): a faint warm light from the top centre and a
// darkening towards the corners.
const (
	canvasLampAlpha    = 0.05
	canvasFalloffStart = 0.55
	canvasFalloffAlpha = 0.45
)

var canvasLamp = color.NRGBA{R: 0xff, G: 0xba, B: 0x76, A: 0xff}

// Canvas fills r with the ledger canvas: the flat ground, the lamp and the falloff.
func Canvas(dst *image.RGBA, r image.Rectangle) {
	base := ColorLedgerSurfaceCanvas
	w, h := float64(r.Dx()), float64(r.Dy())
	for y := r.Min.Y; y < r.Max.Y; y++ {
		fy := (float64(y-r.Min.Y) + 0.5) / h
		for x := r.Min.X; x < r.Max.X; x++ {
			fx := (float64(x-r.Min.X) + 0.5) / w
			lamp := math.Hypot((fx-0.5)/0.7, fy/0.6)
			c := Over(base, canvasLamp, canvasLampAlpha*math.Max(0, 1-lamp/0.75*1))
			fall := math.Hypot((fx-0.5)/1.3, (fy-0.2)/1.2)
			if fall > canvasFalloffStart {
				k := math.Min(1, (fall-canvasFalloffStart)/(1-canvasFalloffStart))
				c = Over(c, color.Black, canvasFalloffAlpha*k)
			}
			dst.SetRGBA(x, y, c)
		}
	}
}

// The chrome's measures (book.css): the leather tile's drawn side and the tear strip, 24 px
// deep with its top 12 px above the chrome's foot.
const (
	leatherTileCSS = 384
	tearStripCSS   = 24
	tearAboveCSS   = 12
	tearWidthCSS   = 2048
)

// The chrome's light from the top (book.chrome.lit): warm at .055, gone by 68 px.
const (
	chromeLitAlpha = 0.055
	chromeLitCSS   = 68
)

var chromeLit = color.NRGBA{R: 0xff, G: 0xd6, B: 0xa0, A: 0xff}

// Chrome paints the chrome leather into r, lit from the top, with the torn edge along its foot:
// the leather runs on past r.Max.Y to the tear's ragged line, over its fibrous rim.
func Chrome(dst draw.Image, r image.Rectangle, s float64) error {
	leather, err := leatherAt(s)
	if err != nil {
		return err
	}
	tileOver(dst, r, leather, nil)
	lit := int(math.Round(chromeLitCSS * s))
	for y := 0; y < lit && r.Min.Y+y < r.Max.Y; y++ {
		a := chromeLitAlpha * (1 - float64(y)/float64(lit))
		FillRect(dst, image.Rect(r.Min.X, r.Min.Y+y, r.Max.X, r.Min.Y+y+1), WithAlpha(chromeLit, a))
	}
	return tear(dst, r, s, leather, r.Max.Y-int(math.Round(tearAboveCSS*s)), false)
}

// ChromeFoot paints the chrome leather into r with the torn edge along its top: the foot band
// under a hero image, the top bar's tear turned over (the mock's raid header).
func ChromeFoot(dst draw.Image, r image.Rectangle, s float64) error {
	leather, err := leatherAt(s)
	if err != nil {
		return err
	}
	tileOver(dst, r, leather, nil)
	strip := int(math.Round(tearStripCSS * s))
	return tear(dst, r, s, leather, r.Min.Y+int(math.Round(tearAboveCSS*s))-strip, true)
}

// tear draws a torn edge across r's width from y: the rim polygon in the rim colour, then the
// leather through the sheet polygon, repeated along the strip; up turns it over.
func tear(dst draw.Image, r image.Rectangle, s float64, leather image.Image, y int, up bool) error {
	rim, sheet, err := tearMasks(s)
	if err != nil {
		return err
	}
	if up {
		rim, sheet = flipMask(rim), flipMask(sheet)
	}
	w, h := rim.Bounds().Dx(), rim.Bounds().Dy()
	for x := r.Min.X; x < r.Max.X; x += w {
		at := image.Pt(x, y)
		clip := image.Rect(x, y, min(r.Max.X, x+w), y+h)
		draw.DrawMask(dst, clip, image.NewUniform(ColorLedgerChromeRim), image.Point{}, rim, image.Point{}, draw.Over)
		tileOver(dst, clip, leather, &maskAt{sheet, at})
	}
	return nil
}

// flipMask is m turned upside down.
func flipMask(m *image.Alpha) *image.Alpha {
	b := m.Bounds()
	out := image.NewAlpha(image.Rect(0, 0, b.Dx(), b.Dy()))
	for y := range b.Dy() {
		copy(out.Pix[y*out.Stride:y*out.Stride+b.Dx()], m.Pix[(b.Dy()-1-y)*m.Stride:(b.Dy()-1-y)*m.Stride+b.Dx()])
	}
	return out
}

// maskAt is a mask placed with its origin at a point of the destination.
type maskAt struct {
	m  *image.Alpha
	at image.Point
}

// tileOver repeats tile over r from r's origin, through the placed mask when there is one.
func tileOver(dst draw.Image, r image.Rectangle, tile image.Image, mask *maskAt) {
	tb := tile.Bounds()
	for y := r.Min.Y; y < r.Max.Y; y += tb.Dy() {
		for x := r.Min.X; x < r.Max.X; x += tb.Dx() {
			cell := image.Rect(x, y, x+tb.Dx(), y+tb.Dy()).Intersect(r)
			if mask == nil {
				draw.Draw(dst, cell, tile, tb.Min, draw.Over)
				continue
			}
			draw.DrawMask(dst, cell, tile, tb.Min, mask.m, cell.Min.Sub(mask.at), draw.Over)
		}
	}
}

// leatherAt is the leather tile at its drawn size for scale s.
func leatherAt(s float64) (image.Image, error) {
	src, err := leatherImage()
	if err != nil {
		return nil, err
	}
	side := int(math.Round(leatherTileCSS * s))
	if src.Bounds().Dx() == side {
		return src, nil
	}
	out := image.NewRGBA(image.Rect(0, 0, side, side))
	xdraw.CatmullRom.Scale(out, out.Bounds(), src, src.Bounds(), xdraw.Src, nil)
	return out, nil
}

// The ornate plate (ledger.css .plate.ornate): a 3 px pewter rim, the hero ground with the grain
// and a warm top light, a gilt rule 7 px in with a fainter one 3 px inside it, the gilt corners
// 4 px in, a dark outline and a drop shadow.
const (
	plateRimCSS       = 3
	plateRadiusCSS    = 7
	plateRuleInsetCSS = 7
	plateRuleGapCSS   = 3
	plateRuleAlpha    = 0.45
	plateRule2Alpha   = 0.22
	plateGrainAlpha   = 0.35
	plateGlowAlpha    = 0.12
	plateGlowCSS      = 150
	plateCornerInset  = 4
	plateShadowCSS    = 14
	plateShadowAlpha  = 0.5
)

// The plate's pewter rim and hero ground, top to bottom (ledger.css).
var (
	plateRim = []gradientStop{
		{0, color.NRGBA{0xa2, 0x8b, 0x6c, 0xff}}, {0.35, color.NRGBA{0x78, 0x62, 0x4a, 0xff}},
		{0.65, color.NRGBA{0x52, 0x3f, 0x2d, 0xff}}, {1, color.NRGBA{0x8a, 0x74, 0x59, 0xff}},
	}
	plateGround = []gradientStop{{0, ColorLedgerSurfaceHero}, {1, color.NRGBA{0x30, 0x22, 0x1a, 0xff}}}
	plateLine   = color.NRGBA{0x16, 0x0e, 0x07, 0xff}
	plateGlow   = color.NRGBA{0xff, 0xbe, 0x6e, 0xff}
)

// Plate draws the ornate plate into r with gilt corners cornerCSS px on a side (44 on the sheet,
// 72 on a 1200 px card).
func Plate(dst draw.Image, r image.Rectangle, s float64, cornerCSS int) error {
	px := func(v float64) int { return int(math.Round(v * s)) }
	plateShadow(dst, r, px(plateShadowCSS))
	rad := plateRadiusCSS * s
	outline := r.Inset(-1)
	FillMask(dst, outline.Min, RoundRectMask(outline.Dx(), outline.Dy(), rad+1), plateLine)
	fillGradient(dst, r, RoundRectMask(r.Dx(), r.Dy(), rad), plateRim)
	in := r.Inset(px(plateRimCSS))
	inMask := RoundRectMask(in.Dx(), in.Dy(), rad-plateRimCSS*s)
	fillGradient(dst, in, inMask, plateGround)
	leather, err := leatherAt(s)
	if err != nil {
		return err
	}
	tileOver(dst, in, leather, &maskAt{ScaleMask(inMask, plateGrainAlpha), in.Min})
	glow := px(plateGlowCSS)
	for y := 0; y < glow && y < in.Dy(); y++ {
		a := plateGlowAlpha * (1 - float64(y)/float64(glow))
		FillRect(dst, image.Rect(in.Min.X, in.Min.Y+y, in.Max.X, in.Min.Y+y+1), WithAlpha(plateGlow, a))
	}
	line := math.Max(1, math.Round(s))
	rule := r.Inset(px(plateRuleInsetCSS))
	FillMask(dst, rule.Min, RingMask(rule.Dx(), rule.Dy(), 3*s, line), WithAlpha(ColorLedgerMetalGilt, plateRuleAlpha))
	rule2 := rule.Inset(int(line) + px(plateRuleGapCSS))
	FillMask(dst, rule2.Min, RingMask(rule2.Dx(), rule2.Dy(), 2*s, line), WithAlpha(ColorLedgerMetalGilt, plateRule2Alpha))
	return giltCorners(dst, r, px(plateCornerInset), px(float64(cornerCSS)))
}

// plateShadow is the plate's soft drop shadow, stacked rings fading out below it.
func plateShadow(dst draw.Image, r image.Rectangle, spread int) {
	if spread <= 0 {
		return
	}
	step := plateShadowAlpha / float64(spread)
	for i := spread; i > 0; i-- {
		sh := r.Add(image.Pt(0, spread/2)).Inset(-i)
		FillMask(dst, sh.Min, RoundRectMask(sh.Dx(), sh.Dy(), float64(i)+8), WithAlpha(color.NRGBA{A: 0xff}, step/2))
	}
}

// gradientStop is one stop of a vertical gradient, at 0 (top) to 1 (bottom).
type gradientStop struct {
	at float64
	c  color.NRGBA
}

// fillGradient paints a vertical gradient over r through mask.
func fillGradient(dst draw.Image, r image.Rectangle, mask *image.Alpha, stops []gradientStop) {
	g := image.NewNRGBA(image.Rect(0, 0, 1, r.Dy()))
	for y := range r.Dy() {
		g.SetNRGBA(0, y, gradientAt(stops, (float64(y)+0.5)/float64(r.Dy())))
	}
	full := image.NewNRGBA(image.Rect(0, 0, r.Dx(), r.Dy()))
	for y := range r.Dy() {
		c := g.NRGBAAt(0, y)
		row := full.Pix[y*full.Stride : y*full.Stride+r.Dx()*4]
		for x := 0; x < len(row); x += 4 {
			row[x], row[x+1], row[x+2], row[x+3] = c.R, c.G, c.B, c.A
		}
	}
	draw.DrawMask(dst, r, full, image.Point{}, mask, image.Point{}, draw.Over)
}

func gradientAt(stops []gradientStop, t float64) color.NRGBA {
	for i := 1; i < len(stops); i++ {
		a, b := stops[i-1], stops[i]
		if t <= b.at {
			k := (t - a.at) / (b.at - a.at)
			mix := func(x, y uint8) uint8 { return uint8(math.Round(float64(x)*(1-k) + float64(y)*k)) }
			return color.NRGBA{mix(a.c.R, b.c.R), mix(a.c.G, b.c.G), mix(a.c.B, b.c.B), mix(a.c.A, b.c.A)}
		}
	}
	return stops[len(stops)-1].c
}

// giltCorners draws the gilt corner in each corner of r, inset px in, side px on a side,
// mirrored as ledger.css mirrors it.
func giltCorners(dst draw.Image, r image.Rectangle, inset, side int) error {
	tl, err := cornerImage(side)
	if err != nil {
		return err
	}
	for c, p := range map[Corner]image.Point{
		TopLeft:     {r.Min.X + inset, r.Min.Y + inset},
		TopRight:    {r.Max.X - inset - side, r.Min.Y + inset},
		BottomRight: {r.Max.X - inset - side, r.Max.Y - inset - side},
		BottomLeft:  {r.Min.X + inset, r.Max.Y - inset - side},
	} {
		img := mirror(tl, c == TopRight || c == BottomRight, c == BottomRight || c == BottomLeft)
		draw.Draw(dst, img.Bounds().Add(p), img, image.Point{}, draw.Over)
	}
	return nil
}

// mirror is src flipped across x, y or both.
func mirror(src *image.NRGBA, flipX, flipY bool) *image.NRGBA {
	b := src.Bounds()
	out := image.NewNRGBA(image.Rect(0, 0, b.Dx(), b.Dy()))
	for y := range b.Dy() {
		for x := range b.Dx() {
			sx, sy := x, y
			if flipX {
				sx = b.Dx() - 1 - x
			}
			if flipY {
				sy = b.Dy() - 1 - y
			}
			out.SetNRGBA(x, y, src.NRGBAAt(b.Min.X+sx, b.Min.Y+sy))
		}
	}
	return out
}

// Corner is which corner of a plate an ornament sits in; the art draws the top left, and the
// others mirror it.
type Corner int

// The four corners.
const (
	TopLeft Corner = iota
	TopRight
	BottomRight
	BottomLeft
)
