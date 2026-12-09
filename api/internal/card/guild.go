package card

import (
	"fmt"
	"image"
	"image/color"
	"image/draw"
	"strings"

	"github.com/jhunthrop/foreversixty/api/internal/brand"
	"github.com/jhunthrop/foreversixty/api/internal/sheet"
	"golang.org/x/image/font"
)

// GuildInput is everything a guild's card shows (design/mocks/discord/dark-ledger guild-card):
// the name, the faction, where it plays, its members and loot rule, its raid week and hours, its
// progress, what it recruits, its next raid, and its support level and supporters. Every line is
// worded by the caller (guilds.previewInput) from shared copy; an empty one is left out.
type GuildInput struct {
	Name    string
	Faction string // "alliance", "horde" or ""
	Where   string // "US PvP"
	Members string // "38 members"
	Loot    string // "Loot council"
	// RaidDays are the days the guild raids, Monday first; DayLetters their labels.
	RaidDays   [7]bool
	DayLetters [7]string
	Hours      string // "Mon, Thu, Sat · 7 to 10 pm CST"
	// The three columns: Progress is the raid and its count ("Onyxia's Lair" and "1/1", the count
	// in the kill green), Recruiting the classes wanted (crests) or RecruitingText, NextRaid the
	// next night.
	ProgressLabel, Progress, ProgressCount string
	RecruitingLabel, RecruitingText        string
	Recruiting                             []string
	NextRaidLabel, NextRaid                string
	// The last night: "Last raid", "Onyxia's Lair, Mon 14 Dec", "1 kill" (in the kill green) and
	// the rest ("2 wipes", "38 raiders"); no line when LastWhere is empty.
	LastLabel, LastWhere, LastKills string
	LastRest                        []string
	// Level is the support level (0 draws the level I seal); Supported the line under the seal.
	Level     int
	Supported string
}

// The guild card's measures (the mock's .card, 1200 x 630 at 1x).
const (
	guildPlateInset = 30
	guildPadX       = 60
	guildPadTop     = 48
	guildPadBottom  = 56
	guildCornerPx   = 72
	guildSealPx     = 150
	guildSealRight  = 56
	guildSealTop    = 40
	guildDayW       = 54
	guildDayGap     = 12
	guildDayBarH    = 14
	guildColGap     = 28
	guildCrestPx    = 52
	guildCrestGap   = 8
	guildFactionPx  = 34
	guildMetaGap    = 22
	guildRulePad    = 26
	guildMaxCrests  = 4
	// guildSupportedClear keeps the supporters line this far inside the plate's edge.
	guildSupportedClear = 24
)

// The day bars (the mock's .days i): a dark well, and the gilt bar on a raid day.
var (
	guildDayOff = color.NRGBA{R: 0x14, G: 0x0d, B: 0x09, A: 0xff}
	guildDayOn  = color.NRGBA{R: 0xd8, G: 0xa8, B: 0x50, A: 0xff}
)

// guildFaces is one guild card render's faces.
type guildFaces struct {
	name, meta, day, hours, label, value, small, lastBold font.Face
}

func newGuildFaces() (*guildFaces, error) {
	f := &guildFaces{}
	for _, spec := range []struct {
		dst  *font.Face
		face brand.Face
		px   float64
	}{
		{&f.name, brand.Marcellus400, 76},
		{&f.meta, brand.OpenSans400, 26},
		{&f.day, brand.OpenSans600, 20},
		{&f.hours, brand.OpenSans400, 19},
		{&f.label, brand.OpenSans400, 22},
		{&f.value, brand.OpenSans600, 36},
		{&f.lastBold, brand.OpenSans600, 26},
		{&f.small, brand.OpenSans400, 19},
	} {
		face, err := brand.NewFace(spec.face, spec.px)
		if err != nil {
			return nil, fmt.Errorf("card: %w", err)
		}
		*spec.dst = face
	}
	return f, nil
}

// RenderGuild draws a guild's 1200 x 630 card: the ornate plate on the canvas, the name, the
// meta line, the raid week, the three columns and the wax seal.
func RenderGuild(in GuildInput) ([]byte, error) {
	f, err := newGuildFaces()
	if err != nil {
		return nil, err
	}
	img := image.NewRGBA(image.Rect(0, 0, Width, Height))
	brand.Canvas(img, img.Bounds())
	plate := image.Rect(guildPlateInset, guildPlateInset, Width-guildPlateInset, Height-guildPlateInset)
	if err := brand.Plate(img, plate, 1, guildCornerPx); err != nil {
		return nil, err
	}
	sealLeft := plate.Max.X - guildSealRight - guildSealPx
	if err := drawGuildSeal(img, f, sealLeft, plate.Min.Y+guildSealTop, in); err != nil {
		return nil, err
	}
	x := plate.Min.X + guildPadX
	top := plate.Min.Y + guildPadTop
	nameW := sealLeft - 24 - x
	name := strings.TrimSpace(in.Name)
	if name == "" {
		name = copyGuild
	}
	drawText(img, f.name, inkLedger1, x, top+62, fit(f.name, name, nameW))
	if err := drawGuildMeta(img, f, x, top+112, nameW, in); err != nil {
		return nil, err
	}
	drawGuildWeek(img, f, x, top+152, plate.Max.X-guildPadX, in)
	drawGuildLast(img, f, x, top+244, plate.Max.X-guildPadX, in)
	if err := drawGuildColumns(img, f, x, plate.Max.Y-guildPadBottom, plate.Max.X-guildPadX, in); err != nil {
		return nil, err
	}
	return encode(img)
}

// drawGuildSeal is the wax seal for the guild's level (level 0 draws level I) and the supporters
// line centred under it.
func drawGuildSeal(img *image.RGBA, f *guildFaces, x, y int, in GuildInput) error {
	badge, err := brand.BoostBadge(max(1, min(in.Level, 3)))
	if err != nil {
		return err
	}
	brand.PlaceImage(img, image.Pt(x, y), guildSealPx, guildSealPx, badge, nil)
	if s := strings.TrimSpace(in.Supported); s != "" {
		// Centred under the seal, kept clear of the plate's gilt rules on the right.
		w := measure(f.small, s)
		left := min(x+guildSealPx/2-w/2, Width-guildPlateInset-guildSupportedClear-w)
		drawText(img, f.small, inkLedger2, left, y+guildSealPx+22, s)
	}
	return nil
}

// drawGuildMeta is the line under the name: the faction crest and name, then where it plays,
// its members and its loot rule, each a gap apart, cut at maxW.
func drawGuildMeta(img *image.RGBA, f *guildFaces, x, baseline, maxW int, in GuildInput) error {
	right := x + maxW
	if in.Faction != "" {
		mark, err := sheet.FactionCrest(in.Faction)
		if err != nil {
			return err
		}
		brand.PlaceImage(img, image.Pt(x, baseline-guildFactionPx+6), guildFactionPx, guildFactionPx, mark, nil)
		x += guildFactionPx + 12
		x = drawText(img, f.meta, inkLedger1, x, baseline, factionWord(in.Faction)) + guildMetaGap
	}
	for _, part := range []string{in.Where, in.Members, in.Loot} {
		if part = strings.TrimSpace(part); part == "" || x >= right {
			continue
		}
		x = drawText(img, f.meta, inkLedger2, x, baseline, fit(f.meta, part, right-x)) + guildMetaGap
	}
	return nil
}

// factionWord is the faction's name as the game writes it.
func factionWord(faction string) string {
	if faction == "" {
		return ""
	}
	return strings.ToUpper(faction[:1]) + faction[1:]
}

// drawGuildWeek is the raid week: seven day letters over their bars, gilt on a raid day, and the
// hours after them; nothing when the guild set no schedule.
func drawGuildWeek(img *image.RGBA, f *guildFaces, x, top, right int, in GuildInput) {
	if in.RaidDays == ([7]bool{}) {
		return
	}
	for i, on := range in.RaidDays {
		ink, bar := inkLedger3, guildDayOff
		if on {
			ink, bar = inkLedger1, guildDayOn
		}
		cx := x + i*(guildDayW+guildDayGap)
		letter := in.DayLetters[i]
		drawText(img, f.day, ink, cx+guildDayW/2-measure(f.day, letter)/2, top+20, letter)
		brand.FillMask(img, image.Pt(cx, top+28), brand.RoundRectMask(guildDayW, guildDayBarH, 3), bar)
	}
	if h := strings.TrimSpace(in.Hours); h != "" {
		hx := x + 7*(guildDayW+guildDayGap) + 40
		drawText(img, f.hours, inkLedger1, hx, top+40, fit(f.hours, h, right-hx))
	}
}

// drawGuildColumns is the gilt rule and the three columns under it: Progression, Recruiting and
// Next raid, each a label over its value, the block's foot at bottom.
func drawGuildColumns(img *image.RGBA, f *guildFaces, x, bottom, right int, in GuildInput) error {
	valueY := bottom - 14
	labelY := valueY - 52
	ruleY := labelY - 22 - guildRulePad
	brand.FillRect(img, image.Rect(x, ruleY, right, ruleY+1), brand.ColorLedgerRuleGilt)
	colW := (right - x - 2*guildColGap) / 3
	cols := [3]int{x, x + colW + guildColGap, x + 2*(colW+guildColGap)}

	drawText(img, f.label, inkLedger2, cols[0], labelY, in.ProgressLabel)
	px := drawText(img, f.value, inkLedger1, cols[0], valueY, fit(f.value, in.Progress, colW-90))
	if in.ProgressCount != "" {
		drawText(img, f.value, inkKill, px+12, valueY, in.ProgressCount)
	}

	drawText(img, f.label, inkLedger2, cols[1], labelY, in.RecruitingLabel)
	if err := drawRecruiting(img, f, cols[1], valueY, colW, in); err != nil {
		return err
	}

	drawText(img, f.label, inkLedger2, cols[2], labelY, in.NextRaidLabel)
	drawText(img, f.value, inkLedger1, cols[2], valueY, fit(f.value, in.NextRaid, right-cols[2]))
	return nil
}

// drawRecruiting is the wanted classes' ringed crests, up to guildMaxCrests, else the words.
func drawRecruiting(img draw.Image, f *guildFaces, x, valueY, colW int, in GuildInput) error {
	if len(in.Recruiting) == 0 {
		drawText(img, f.value, inkLedger1, x, valueY, fit(f.value, in.RecruitingText, colW))
		return nil
	}
	top := valueY - guildCrestPx + 10
	for i, slug := range in.Recruiting {
		if i == guildMaxCrests {
			break
		}
		crest, err := sheet.CrestImage(slug)
		if err != nil {
			return err
		}
		brand.PlaceImage(img, image.Pt(x+i*(guildCrestPx+guildCrestGap), top), guildCrestPx, guildCrestPx, crest, nil)
	}
	if more := len(in.Recruiting) - guildMaxCrests; more > 0 {
		cx := x + guildMaxCrests*(guildCrestPx+guildCrestGap)
		drawText(img, f.label, inkLedger2, cx, valueY-6, fmt.Sprintf("+%d", more))
	}
	return nil
}

// drawGuildLast is the last night's line: "Last raid", the zone and day in bold, then the kills in
// the kill green and the rest, joined by the middle dot.
func drawGuildLast(img *image.RGBA, f *guildFaces, x, baseline, right int, in GuildInput) {
	if strings.TrimSpace(in.LastWhere) == "" {
		return
	}
	x = drawText(img, f.meta, inkLedger2, x, baseline, in.LastLabel+" ")
	x = drawText(img, f.lastBold, inkLedger1, x, baseline, fit(f.lastBold, in.LastWhere, right-x))
	parts := append([]string{in.LastKills}, in.LastRest...)
	for i, p := range parts {
		if p == "" || x >= right {
			continue
		}
		x = drawText(img, f.meta, inkLedger3, x, baseline, lineJoin)
		ink := inkLedger2
		if i == 0 {
			ink = inkKill
		}
		x = drawText(img, f.meta, ink, x, baseline, fit(f.meta, p, right-x))
	}
}
