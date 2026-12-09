package sheet

import (
	"fmt"
	"image"
	"image/color"
	"strconv"
	"strings"
	"sync"

	"github.com/jhunthrop/foreversixty/api/internal/brand"
)

// The geometry in logical px (dark ledger, design/mocks/discord/dark-ledger sheet.png); the PNG
// is drawn at scale 2. The leather title band with its torn foot across the top, then the canvas
// with the gear on one ornate plate: the two columns of the character frame, the figures under
// the left column, a gilt rule, and the three weapons in a row; the footer line under the plate.
const (
	scale = 2

	// Width and Height are the PNG's size.
	Width  = sheetW * scale
	Height = sheetH * scale

	sheetW = edge*2 + inset*2 + cellW*2 + midGap // 660
	sheetH = footerY + footerLH + edge

	// Discord shows the sheet about 550 px wide on desktop and 350 px on a phone, so the type
	// is set large against the canvas: a 16 px meta line is about 13 px on desktop.
	bandH   = 80 // the title band
	edge    = 10 // the canvas around the plate
	tearGap = 6  // the tear's ragged foot reaches about 6 px under the band
	inset   = 26 // the card's padding: the corner ornaments sit in it
	cardTop = bandH + edge + tearGap
	cornerW = 44 // the ornaments at the site's small size

	pad    = edge + inset // the slots' left edge
	row0   = cardTop + inset
	pitch  = 72
	cellW  = 284
	midGap = 20
	sockW  = 36
	sockR  = 4
	ringW  = 2
	iconW  = 32 // the icons' native 64 px at scale 2: never upscaled
	gap    = 10
	textW  = cellW - sockW - gap - 4 // 234

	nameTopNudge = -3 // the name's line box sits 3 px above the cell
	nameMaxPx    = 21
	nameMinPx    = 16
	nameLH       = 25
	nameTwoLH    = 19
	metaLH       = 20

	rightX = sheetW - pad - cellW

	// The figures sit under the left column's six slots, beside Trinket 1 and 2.
	figuresY = row0 + pitch*6 + 8
	figureW  = 150

	// The weapons: a gilt rule under the columns, then Main hand, Off hand and Ranged in three
	// centred columns, the socket over the words.
	ruleY      = row0 + pitch*8 + 2
	weaponsRow = ruleY + 18
	weaponColW = (sheetW - 2*pad) / 3
	weaponTxtW = weaponColW - 8
	weaponH    = sockW + 6 + nameLH + 2*metaLH
	cardBottom = weaponsRow + weaponH + inset - 6
	footerY    = cardBottom + 10
	footerLH   = 22

	bandCrest = 48 // the class crest leading the band
	bandSeal  = 44 // the seal closing it, as the site's nav bar draws it
	bandPadX  = 18
)

// The frame's columns without Shirt and Tabard (spec §B.2), both top-aligned as in the game:
// the left column's six sit on the right column's rows 1 to 6.
var (
	leftColumn  = []string{"head", "neck", "shoulder", "back", "chest", "wrist"}
	rightColumn = []string{"hands", "waist", "legs", "feet", "finger1", "finger2", "trinket1", "trinket2"}
)

// The text styles: Marcellus for the title and the big figure, Open Sans for every other word,
// with no letter spacing (round 5's tracking.label is 0 on the web).
var (
	styleKicker  = style{face: brand.OpenSans400, size: 16, lineHeight: 20}
	styleTitle   = style{face: brand.Marcellus400, size: 30, lineHeight: 34}
	styleBrand   = style{face: brand.Marcellus400, size: 19, lineHeight: 22}
	styleMark    = style{face: brand.OpenSans400, size: 14, lineHeight: 18}
	styleFooter  = style{face: brand.OpenSans400, size: 16, lineHeight: footerLH}
	styleMeta    = style{face: brand.OpenSans400, size: 16, lineHeight: metaLH}
	styleGold    = style{face: brand.OpenSans600, size: 16, lineHeight: metaLH}
	styleNameTwo = style{face: brand.OpenSans600, size: nameMinPx, lineHeight: nameTwoLH}
	styleRange   = style{face: brand.OpenSans400, size: 14, lineHeight: 18}
	styleILvlLab = style{face: brand.OpenSans600, size: 14, lineHeight: 18}
	styleILvl    = style{face: brand.Marcellus400, size: 34, lineHeight: 38}
	styleFaction = style{face: brand.OpenSans400, size: 18, lineHeight: 22}
)

func nameStyle(px int) style {
	return style{face: brand.OpenSans600, size: float64(px), lineHeight: nameLH}
}

// d is a logical length in device px.
func d(v float64) float64 { return v * scale }

// at is a logical position in device px.
func at(x, y float64) (float64, float64) { return d(x), d(y) }

// renderer is one render's faces and art.
type renderer struct {
	faces *faceSet
	icons IconSource
	img   *image.RGBA
}

func newRenderer(icons IconSource) *renderer {
	return &renderer{faces: newFaceSet(), icons: icons}
}

func (r *renderer) draw(s Sheet) (*image.RGBA, error) {
	r.img = image.NewRGBA(image.Rect(0, 0, Width, Height))
	steps := []func(Sheet) error{r.surface, r.header, r.cells, r.figures, r.footer}
	for _, step := range steps {
		if err := step(s); err != nil {
			return nil, err
		}
	}
	return r.img, nil
}

// surface is the canvas, the chrome band with its torn foot, and the ornate plate: the same for
// every sheet, so painted once and copied.
func (r *renderer) surface(Sheet) error {
	bg, err := surfaceImage()
	if err != nil {
		return err
	}
	copy(r.img.Pix, bg.Pix)
	return nil
}

var surfaceImage = sync.OnceValues(func() (*image.RGBA, error) {
	img := image.NewRGBA(image.Rect(0, 0, Width, Height))
	brand.Canvas(img, img.Bounds())
	if err := brand.Chrome(img, image.Rect(0, 0, Width, int(d(bandH))), scale); err != nil {
		return nil, err
	}
	card := image.Rect(int(d(edge)), int(d(cardTop)), int(d(sheetW-edge)), int(d(cardBottom)))
	if err := brand.Plate(img, card, scale, cornerW); err != nil {
		return nil, err
	}
	// The gilt rules: over the figures under the left column, and across over the weapons.
	brand.FillRect(img, image.Rect(int(d(pad)), int(d(figuresY-8)), int(d(pad+cellW)), int(d(figuresY-8))+1), colorRule)
	brand.FillRect(img, image.Rect(int(d(pad)), int(d(ruleY)), int(d(sheetW-pad)), int(d(ruleY))+1), colorRule)
	return img, nil
})

// header is the band's words: the class crest, the title over the kicker, and the site's seal and
// name at the right.
func (r *renderer) header(s Sheet) error {
	crest, err := r.icons.Crest(s.Class)
	if err != nil {
		return err
	}
	top := (bandH - bandCrest) / 2.0
	brand.PlaceImage(r.img, image.Pt(int(d(bandPadX)), int(d(top))), int(d(bandCrest)), int(d(bandCrest)), crest, nil)
	title, err := r.faces.text(styleTitle)
	if err != nil {
		return err
	}
	kicker, err := r.faces.text(styleKicker)
	if err != nil {
		return err
	}
	textX := bandPadX + bandCrest + 12.0
	block := styleTitle.lineHeight + styleKicker.lineHeight
	y := (bandH - block) / 2
	titleColor := colorCream
	if s.Kind == KindChar {
		titleColor = classColors[s.Class]
	}
	maxW := d(sheetW - textX - 170)
	tx, ty := at(textX, y)
	title.draw(r.img, titleColor, tx, ty, fitWidth(title, s.Title, maxW))
	tx, ty = at(textX, y+styleTitle.lineHeight)
	kicker.draw(r.img, colorText, tx, ty, fitWidth(kicker, kickerLine(s), maxW))
	return r.mark()
}

// mark is the site's seal and name at the band's right: "Forever Sixty" over "foreversixty.gg".
func (r *renderer) mark() error {
	sealImg, err := seal()
	if err != nil {
		return err
	}
	right := float64(sheetW - bandPadX)
	top := (bandH - bandSeal) / 2.0
	brand.PlaceImage(r.img, image.Pt(int(d(right-bandSeal)), int(d(top))), int(d(bandSeal)), int(d(bandSeal)), sealImg, nil)
	name, err := r.faces.text(styleBrand)
	if err != nil {
		return err
	}
	url, err := r.faces.text(styleMark)
	if err != nil {
		return err
	}
	textRight := d(right - bandSeal - 10)
	y := (bandH - styleBrand.lineHeight - styleMark.lineHeight) / 2
	name.draw(r.img, colorText, textRight-name.width(CopyBrand), d(y), CopyBrand)
	url.draw(r.img, colorMuted, textRight-url.width(CopyMark), d(y+styleBrand.lineHeight), CopyMark)
	return nil
}

// footer is the sheet's last line, on the ground under the card.
func (r *renderer) footer(s Sheet) error {
	t, err := r.faces.text(styleFooter)
	if err != nil {
		return err
	}
	x, y := at(pad, footerY)
	t.draw(r.img, colorFooter, x, y, fitWidth(t, s.Footer, d(sheetW-2*pad)))
	return nil
}

// fitWidth trims s with "..." until it draws within maxW device px.
func fitWidth(t text, s string, maxW float64) string {
	if t.width(s) <= maxW {
		return s
	}
	runes := []rune(s)
	for len(runes) > 0 {
		runes = runes[:len(runes)-1]
		cut := strings.TrimRight(string(runes), " ") + "..."
		if t.width(cut) <= maxW {
			return cut
		}
	}
	return ""
}

// kickerLine is the band's second line: /bis names its range there ("Best in slot · Phase 1
// raid"), as the mock's "Best in slot at 60 · dungeons, crafts and reputation".
func kickerLine(s Sheet) string {
	if s.Kind == KindBis && s.Subtitle != "" {
		return s.Kicker + metaJoin + s.Subtitle
	}
	return s.Kicker
}

// placement is where a slot's cell sits, in logical px: a column cell (right-styled in the
// right column) or a weapon, centred in its column of the weapons row.
type placement struct {
	key    string
	x, y   int
	right  bool
	weapon bool
}

// placements are the frame's cells (spec §B.3): the left and right columns, then the weapons
// row. The off hand is always placed: under a two-handed main hand it shows the two-hander
// greyed and "Two-handed", as the site's paperdoll does.
func placements() []placement {
	out := make([]placement, 0, len(slotLabels))
	for i, k := range leftColumn {
		out = append(out, placement{key: k, x: pad, y: row0 + pitch*i})
	}
	for i, k := range rightColumn {
		out = append(out, placement{key: k, x: rightX, y: row0 + pitch*i, right: true})
	}
	for i, k := range []string{"main_hand", SlotOff, "ranged"} {
		out = append(out, placement{key: k, x: pad + weaponColW*i, y: weaponsRow, weapon: true})
	}
	return out
}

// cells draws every placed slot.
func (r *renderer) cells(s Sheet) error {
	for _, p := range placements() {
		w := float64(textW)
		if p.weapon {
			w = weaponTxtW
		}
		c, err := r.layoutCell(s.Kind, s.cellFor(p.key), w)
		if err != nil {
			return err
		}
		if p.weapon {
			err = r.drawWeapon(c, p.x, p.y)
		} else {
			err = r.drawCell(c, p.x, p.y, p.right)
		}
		if err != nil {
			return err
		}
	}
	return nil
}

// figure is one of the figures under the left column: a label over a large figure, with an
// optional line under it.
type figure struct {
	label, value string
	col          color.RGBA
	sub          string
}

// figureList is the sheet's figures: /bis the band's level; /char the item level, drawn only
// when every worn item is known (paperdoll spec §3.5; the caller leaves Subtitle empty
// otherwise), and the modelled upgrades summed ("+54.2" over "DPS · 6 slots").
func figureList(s Sheet) []figure {
	var out []figure
	if s.Kind == KindBis {
		if s.Level > 0 {
			out = append(out, figure{label: CopyLevel, value: strconv.Itoa(s.Level), col: colorCream})
		}
		return out
	}
	if s.Subtitle != "" {
		out = append(out, figure{label: CopyItemLevel, value: s.Subtitle, col: colorCream})
	}
	if up, ok := upgradeFigure(s); ok {
		out = append(out, up)
	}
	return out
}

// upgradeFigure is the /char upgrades summary: the summed gain in the gain green, its unit and
// the slots it spans under it.
func upgradeFigure(s Sheet) (figure, bool) {
	value, unit, ok := strings.Cut(s.UpgradeTotal, " ")
	if !ok || s.UpgradeSlots <= 0 {
		return figure{}, false
	}
	slots := CopySlotsOne
	if s.UpgradeSlots > 1 {
		slots = fmt.Sprintf(CopySlotsMany, s.UpgradeSlots)
	}
	return figure{label: CopyUpgrades, value: value, col: colorGain, sub: unit + metaJoin + slots}, true
}

// figures draws the figures side by side under the left column, the faction crest and word
// under them.
func (r *renderer) figures(s Sheet) error {
	label, err := r.faces.text(styleILvlLab)
	if err != nil {
		return err
	}
	big, err := r.faces.text(styleILvl)
	if err != nil {
		return err
	}
	small, err := r.faces.text(styleRange)
	if err != nil {
		return err
	}
	list := figureList(s)
	bottom := float64(figuresY)
	for i, f := range list {
		x := float64(pad + figureW*i)
		y := float64(figuresY)
		label.draw(r.img, colorMuted, d(x), d(y), f.label)
		y += styleILvlLab.lineHeight
		big.draw(r.img, f.col, d(x), d(y), f.value)
		y += styleILvl.lineHeight
		if f.sub != "" {
			small.draw(r.img, colorText, d(x), d(y), f.sub)
			y += styleRange.lineHeight
		}
		bottom = max(bottom, y)
	}
	if len(list) > 0 {
		bottom += 8
	}
	return r.faction(s.Faction, pad, bottom)
}

// faction is the faction crest and its word on one line, as every Alliance or Horde label on
// the site shows it.
func (r *renderer) faction(faction string, x, y float64) error {
	const markW = 30
	mark, err := FactionCrest(faction)
	if err != nil {
		return err
	}
	brand.PlaceImage(r.img, image.Pt(int(d(x)), int(d(y))), int(d(markW)), int(d(markW)), mark, nil)
	word, col := "Alliance", colorAlliance
	if faction == "horde" {
		word, col = "Horde", colorHorde
	}
	t, err := r.faces.text(styleFaction)
	if err != nil {
		return err
	}
	t.draw(r.img, col, d(x+markW+8), d(y+(markW-styleFaction.lineHeight)/2), word)
	return nil
}
