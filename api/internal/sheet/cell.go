package sheet

import (
	"image"
	"image/color"
	"slices"
	"strings"
	"sync"

	"github.com/jhunthrop/foreversixty/api/internal/brand"
)

// socketMasks are the socket's outer shape and the icon's clip, drawn once.
var socketMasks = sync.OnceValues(func() (*image.Alpha, *image.Alpha) {
	return brand.RoundRectMask(int(d(sockW)), int(d(sockW)), d(sockR)), brand.RoundRectMask(int(d(iconW)), int(d(iconW)), d(sockR-ringW))
})

// fitSlack is how far, in logical px, a line may run past the text box and still fit:
// under one pixel of a browser's sub-pixel layout, as the mock's own fit script measures it.
const fitSlack = 1

// cellText is a cell's words after the fit rule (spec §B.3): the name's lines and style, the
// meta lines chosen, and the gold line.
type cellText struct {
	name      []string
	nameStyle style
	nameColor color.RGBA
	nameLH    float64 // the name block's line height, logical
	meta      []string
	gold      string
	label     [][]word // an empty slot's "{Slot} · {status}", wrapped
	goldInk   color.RGBA
	goldStyle style
	w         float64 // the text box's width, logical
}

// cell is a laid-out cell: its words and its socket.
type cell struct {
	cellText
	icon  image.Image // nil for an empty socket; the greyed two-hander on a covered off hand
	ring  color.RGBA
	empty bool
}

// fitCell applies the fit rule to one slot's words in a column cell's text box.
func (r *renderer) fitCell(kind string, sl Slot) (cellText, error) {
	return r.fitCellIn(kind, sl, textW)
}

// fitCellIn applies the fit rule in a text box w logical px wide. The meta line is the source
// (the mock's "Vosh'gajin · LBRS") or the item level, the slot's word only when nothing else
// fits, so a cell is never blank.
func (r *renderer) fitCellIn(kind string, sl Slot, w float64) (cellText, error) {
	if sl.Empty {
		return r.fitEmpty(kind, sl, w)
	}
	ct, err := r.fitName(sl, w)
	if err != nil {
		return ct, err
	}
	var candidates []string
	if kind == KindChar {
		if ct.gold, ct.goldInk, ct.goldStyle, err = r.gainLine(sl, w); err != nil {
			return ct, err
		}
		candidates = orLabel(sl.Slot, itemLevelMeta(sl.ItemLevel))
	} else {
		candidates = orLabel(sl.Slot, metaCandidates(sl.Meta)...)
	}
	lines := 2
	if len(ct.name) > 1 {
		lines = 1
	}
	if ct.gold != "" {
		lines--
	}
	ct.meta, err = r.fitMeta(candidates, lines, w)
	return ct, err
}

// orLabel is the candidates, then the slot's word as the last resort.
func orLabel(slot string, candidates ...string) []string {
	out := make([]string, 0, len(candidates)+1)
	for _, c := range candidates {
		if c != "" {
			out = append(out, c)
		}
	}
	return append(out, SlotLabel(slot))
}

// fitEmpty is an empty socket's words, muted: "{Slot} · Empty" (/char), "{Slot} · No pick"
// (/bis) and "Off hand · Two-handed". A /char slot with an upgrade waiting adds the pick in gold
// under it ("BiS: Royal Seal of Eldre'Thalas"); a pick too long for that moves the lead-in onto
// the muted label ("Trinket 2 · Empty · BiS:") so the gold name never reads as the worn item; a
// pick with no name shows the panel's status.
func (r *renderer) fitEmpty(kind string, sl Slot, w float64) (cellText, error) {
	status := CopyNone
	if sl.TwoHandOff {
		status = CopyTwoHand
	} else if kind == KindChar {
		status = CopyEmpty
	}
	ct := cellText{w: w}
	label := SlotLabel(sl.Slot) + metaJoin + status
	if kind == KindChar && sl.Gain != "" && !sl.TwoHandOff {
		gold, style, leadIn, err := r.emptyPick(sl, w)
		if err != nil {
			return cellText{}, err
		}
		ct.gold, ct.goldInk, ct.goldStyle = gold, colorGold, style
		label += leadIn
	}
	lead, err := r.faces.text(styleMeta)
	if err != nil {
		return cellText{}, err
	}
	words := spanWords(lead, colorMuted, label)
	if sl.TwoHandOff {
		words = keepLastTogether(words)
	}
	ct.label = wrapWords(words, d(w+fitSlack))
	return ct, nil
}

// emptyPick is an empty /char slot's gold line and its style, with the lead-in the label takes
// when the pick only fits bare: "BiS: {pick}", else "{pick}" (lead-in " · BiS:"), else the gain.
func (r *renderer) emptyPick(sl Slot, w float64) (string, style, string, error) {
	if sl.Pick != "" {
		for _, try := range []struct{ line, leadIn string }{
			{CopyBisPick + sl.Pick, ""},
			{sl.Pick, metaJoin + strings.TrimSpace(CopyBisPick)},
		} {
			fitted, ok, err := r.shrinkToFit(styleGold, try.line, w)
			if err != nil || ok {
				return try.line, fitted, try.leadIn, err
			}
		}
	}
	return sl.Gain, styleGold, "", nil
}

// named is prefix+name, or "" without a name.
func named(prefix, name string) string {
	if name == "" {
		return ""
	}
	return prefix + name
}

// gainLine is a worn /char cell's last line, its ink and style: a modelled gain in the gain
// green, naming the pick when it fits ("+11.0 DPS · Dawn Armor"); a pick with no figure in the
// meta's muted regular ("Upgrade: Dawn Armor", else "Gain not modelled yet"); "" with no upgrade.
func (r *renderer) gainLine(sl Slot, w float64) (string, color.RGBA, style, error) {
	if sl.Gain == "" {
		return "", color.RGBA{}, styleGold, nil
	}
	st, ink := styleGold, colorGain
	withPick, bare := named(sl.Gain+metaJoin, sl.Pick), sl.Gain
	if !isFigure(sl.Gain) {
		// A pick with no figure names the pick; with none that fits, the line stays empty.
		st, ink = styleMeta, colorMuted
		withPick, bare = named(CopyUpgradePick, sl.Pick), ""
	}
	if withPick != "" {
		if fitted, ok, err := r.shrinkToFit(st, withPick, w); err != nil || ok {
			return withPick, ink, fitted, err
		}
	}
	return bare, ink, st, nil
}

// pickMinPx is the smallest a gain line shrinks to so it can name its pick.
const pickMinPx = 15

// shrinkToFit is st at the largest size from its own down to pickMinPx at which line fits the
// cell's text box; ok is false when none does.
func (r *renderer) shrinkToFit(st style, line string, w float64) (style, bool, error) {
	for px := st.size; px >= pickMinPx; px-- {
		try := st
		try.size = px
		t, err := r.faces.text(try)
		if err != nil {
			return st, false, err
		}
		if t.width(line) <= d(w+fitSlack) {
			return try, true, nil
		}
	}
	return st, false, nil
}

// fitName draws the name on one line at 20 px, shrinking 1 px at a time to 14 px; a name still
// wider takes two lines at 14/17, word-wrapped. Nothing is cut.
func (r *renderer) fitName(sl Slot, w float64) (cellText, error) {
	col := colorText
	if sl.known() {
		col = qualityText[sl.Quality]
	}
	maxW := d(w + fitSlack)
	for px := nameMaxPx; px >= nameMinPx; px-- {
		t, err := r.faces.text(nameStyle(px))
		if err != nil {
			return cellText{}, err
		}
		if t.width(sl.Name) <= maxW {
			return cellText{name: []string{sl.Name}, nameStyle: nameStyle(px), nameColor: col, nameLH: nameLH, w: w}, nil
		}
	}
	t, err := r.faces.text(styleNameTwo)
	if err != nil {
		return cellText{}, err
	}
	lines, _ := t.wrap(sl.Name, maxW)
	return cellText{name: lines, nameStyle: styleNameTwo, nameColor: col, nameLH: nameTwoLH, w: w}, nil
}

// fitMeta is the first candidate that fits the lines available; none fits, none. Each candidate
// is tried broken between its " · " parts first (the separator is dropped at the break, so the
// slot label stands alone rather than leaving an orphaned "58" or "Bothunk"), then word-wrapped
// as a browser would, before the next, shorter candidate.
func (r *renderer) fitMeta(candidates []string, lines int, w float64) ([]string, error) {
	if lines <= 0 {
		return nil, nil
	}
	t, err := r.faces.text(styleMeta)
	if err != nil {
		return nil, err
	}
	maxW := d(w + fitSlack)
	for _, c := range candidates {
		if wrapped, fits := wrapParts(t, c, maxW); fits && len(wrapped) <= lines {
			return wrapped, nil
		}
		if wrapped, fits := t.wrap(c, maxW); fits && len(wrapped) <= lines {
			return wrapped, nil
		}
	}
	return nil, nil
}

// wrapParts lays s out greedily by its " · " parts, word-wrapping a part only when it cannot
// fit a line alone.
func wrapParts(t text, s string, maxW float64) (lines []string, fits bool) {
	fits = true
	var line string
	for _, part := range strings.Split(s, metaJoin) {
		next := part
		if line != "" {
			next = line + metaJoin + part
		}
		if t.width(next) <= maxW {
			line = next
			continue
		}
		if line != "" {
			lines = append(lines, line)
		}
		if t.width(part) <= maxW {
			line = part
			continue
		}
		words, ok := t.wrap(part, maxW)
		fits = fits && ok
		lines = append(lines, words[:len(words)-1]...)
		line = words[len(words)-1]
	}
	if line != "" {
		lines = append(lines, line)
	}
	return lines, fits
}

// layoutCell is the slot's words, fitted to a text box w logical px wide, and its socket's art.
// A covered off hand shows the two-hander that covers it, greyed, as the site's paperdoll does.
func (r *renderer) layoutCell(kind string, sl Slot, w float64) (cell, error) {
	ct, err := r.fitCellIn(kind, sl, w)
	if err != nil {
		return cell{}, err
	}
	if sl.TwoHandOff && sl.Icon != "" {
		img, err := iconOrQuestionMark(r.icons, sl.Icon)
		if err != nil {
			return cell{}, err
		}
		return cell{cellText: ct, icon: greyed(img), ring: colorEmptyRing}, nil
	}
	if sl.Empty {
		return cell{cellText: ct, empty: true}, nil
	}
	ring := colorEmptyRing
	icon := sl.Icon
	if sl.known() {
		ring = qualityRing[sl.Quality]
	} else {
		icon = QuestionMark
	}
	img, err := iconOrQuestionMark(r.icons, icon)
	if err != nil {
		return cell{}, err
	}
	return cell{cellText: ct, icon: img, ring: ring}, nil
}

// drawCell draws a cell at logical (x, y): the socket on the outer edge, the text beside it,
// right-aligned in the right column.
func (r *renderer) drawCell(c cell, x, y int, right bool) error {
	sockX, textX, a := x, x+sockW+gap, alignLeft
	if right {
		sockX, textX, a = x+cellW-sockW, x+cellW-sockW-gap-textW, alignRight
	}
	r.socket(c, sockX, y)
	return r.drawWords(c, textX, float64(y+nameTopNudge), a)
}

// drawWeapon draws a weapon in its column of the weapons row: the socket centred, the words
// centred under it.
func (r *renderer) drawWeapon(c cell, x, y int) error {
	r.socket(c, x+(weaponColW-sockW)/2, y)
	return r.drawWords(c, x+(weaponColW-weaponTxtW)/2, float64(y+sockW+6), alignCentre)
}

// drawWords draws a cell's name, label, meta and gold lines from top in its text box.
func (r *renderer) drawWords(c cell, textX int, top float64, a align) error {
	for _, line := range c.name {
		nameT, err := r.faces.text(c.nameStyle)
		if err != nil {
			return err
		}
		tx, ty := at(float64(textX), top)
		nameT.drawAligned(r.img, c.nameColor, tx, d(c.w), ty, a, line)
		top += c.nameLH
	}
	for _, line := range c.label {
		tx, ty := at(float64(textX), top)
		drawWords(r.img, line, tx, d(c.w), ty, a)
		top += metaLH
	}
	return r.drawMetaAndGold(c, textX, top, a)
}

func (r *renderer) drawMetaAndGold(c cell, textX int, top float64, a align) error {
	meta, err := r.faces.text(styleMeta)
	if err != nil {
		return err
	}
	for _, line := range c.meta {
		tx, ty := at(float64(textX), top)
		meta.drawAligned(r.img, colorMuted, tx, d(c.w), ty, a, line)
		top += metaLH
	}
	if c.gold == "" {
		return nil
	}
	gold, err := r.faces.text(c.goldStyle)
	if err != nil {
		return err
	}
	tx, ty := at(float64(textX), top)
	gold.drawAligned(r.img, c.goldInk, tx, d(c.w), ty, a, c.gold)
	return nil
}

// socket is the 36 x 36 socket: a 2 px quality ring with radius 4 around the icon at 32 x 32,
// or the empty socket's fill and ring.
func (r *renderer) socket(c cell, x, y int) {
	px, py := at(float64(x), float64(y))
	p := image.Pt(int(px), int(py))
	outer, inner := socketMasks()
	inset := int(d(ringW))
	if c.empty {
		brand.FillMask(r.img, p, outer, colorEmptyRing)
		brand.FillMask(r.img, p.Add(image.Pt(inset, inset)), inner, colorEmptyFill)
		return
	}
	brand.FillMask(r.img, p, outer, c.ring)
	brand.FillMask(r.img, p.Add(image.Pt(inset, inset)), inner, colorBlack)
	brand.PlaceImage(r.img, p.Add(image.Pt(inset, inset)), int(d(iconW)), int(d(iconW)), c.icon, inner)
}

// keepLastTogether joins the last two words into one unbreakable word, so "main hand" never
// leaves "hand" alone on a line.
func keepLastTogether(words []word) []word {
	if len(words) < 2 {
		return words
	}
	n := len(words)
	joined := words[n-2]
	joined.text += " " + words[n-1].text
	return append(slices.Clone(words[:n-2]), joined)
}

// coveredBrightness is the covered off hand's dimming, the web's .pdf-covered
// (grayscale(1) brightness(0.55)).
const coveredBrightness = 0.55

// greyed is img in grey at coveredBrightness, its alpha kept.
func greyed(img image.Image) *image.NRGBA {
	b := img.Bounds()
	out := image.NewNRGBA(image.Rect(0, 0, b.Dx(), b.Dy()))
	for y := b.Min.Y; y < b.Max.Y; y++ {
		for x := b.Min.X; x < b.Max.X; x++ {
			c := color.NRGBAModel.Convert(img.At(x, y)).(color.NRGBA)
			lum := (0.2126*float64(c.R) + 0.7152*float64(c.G) + 0.0722*float64(c.B)) * coveredBrightness
			v := uint8(lum + 0.5)
			out.SetNRGBA(x-b.Min.X, y-b.Min.Y, color.NRGBA{R: v, G: v, B: v, A: c.A})
		}
	}
	return out
}
