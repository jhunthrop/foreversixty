package brand

import (
	"bytes"
	"embed"
	"fmt"
	"image"
	"image/draw"
	"image/jpeg"
	"image/png"
	"math"
	"regexp"
	"strconv"
	"strings"
	"sync"

	xdraw "golang.org/x/image/draw"
	"golang.org/x/image/vector"
	"golang.org/x/image/webp"
)

// SiteOrigin is the live site. A surface the reader opens outside the site (an email, a Discord
// post) loads the site's hosted art from here, whatever environment sent it.
const SiteOrigin = "https://foreversixty.gg"

// BookSealPath is the book's oxblood seal as a 400 px PNG (web/public/art/book/seal-400.png): the
// email header, the Discord footer icon and the webhook avatar, since neither draws SVG.
const BookSealPath = "/art/book/seal-400.png"

// The site's art, copied byte for byte by make sheet-assets (brand_test.go compares the hashes).
const (
	sealFile    = "art/seal-book-400.png"
	groundFile  = "art/ground.webp"
	bandFile    = "art/band-1200.webp"
	linkFile    = "art/og-art.jpg"
	navSealFile = "art/seal-flat.svg"
	caveFile    = "art/cave-1600.webp"
	leatherFile = "art/leather.webp"
	tearFile    = "art/tear-h.svg"
)

// boostFiles are the painted support badges (the wax seals, boost-v2), levels I to III, at 128 px.
var boostFiles = [3]string{"art/boost-1-128.webp", "art/boost-2-128.webp", "art/boost-3-128.webp"}

// cornerFiles are the gilt corner (design/mocks/_ledger/ledger-corner.svg, the top left one)
// rasterised by design/mocks/discord/dark-ledger/export_assets.py, keyed by side in device px.
var cornerFiles = map[int]string{88: "art/ledger-corner-88.png", 144: "art/ledger-corner-144.png"}

// ArtSources maps each embedded file copied from the site to the site file, from the repo root.
var ArtSources = map[string]string{
	sealFile:      "web/public/art/book/seal-400.png",
	groundFile:    "web/public/art/ground.webp",
	bandFile:      "web/public/art/band-1200.webp",
	linkFile:      "web/public/art/og-art.jpg",
	navSealFile:   "web/public/art/book/seal-flat.svg",
	caveFile:      "web/public/art/cave-1600.webp",
	leatherFile:   "web/public/art/book/leather.webp",
	tearFile:      "web/public/art/book/tear-h.svg",
	boostFiles[0]: "web/public/art/boost/boost-1-large-128.webp",
	boostFiles[1]: "web/public/art/boost/boost-2-large-128.webp",
	boostFiles[2]: "web/public/art/boost/boost-3-large-128.webp",
}

//go:embed art
var artFS embed.FS

// ArtFile is an embedded art file's bytes, for the hash test.
func ArtFile(name string) ([]byte, error) { return artFS.ReadFile(name) }

func decodeArt(name string) (image.Image, error) {
	raw, err := artFS.ReadFile(name)
	if err != nil {
		return nil, fmt.Errorf("brand: read %s: %w", name, err)
	}
	var img image.Image
	switch {
	case strings.HasSuffix(name, ".webp"):
		img, err = webp.Decode(bytes.NewReader(raw))
	case strings.HasSuffix(name, ".jpg"):
		img, err = jpeg.Decode(bytes.NewReader(raw))
	default:
		img, err = png.Decode(bytes.NewReader(raw))
	}
	if err != nil {
		return nil, fmt.Errorf("brand: decode %s: %w", name, err)
	}
	return img, nil
}

// The decoded art, each decoded once and only ever read.
var (
	sealImage    = sync.OnceValues(func() (image.Image, error) { return decodeArt(sealFile) })
	linkImage    = sync.OnceValues(func() (image.Image, error) { return decodeArt(linkFile) })
	caveImage    = sync.OnceValues(func() (image.Image, error) { return decodeArt(caveFile) })
	leatherImage = sync.OnceValues(func() (image.Image, error) { return decodeArt(leatherFile) })
)

// CaveArt is the cave mouth and its lava glow, 1600 x 845: the site's guild header art when a
// guild has no header image of its own (web/src/lib/ui/assets.ts CAVE_ART).
func CaveArt() (image.Image, error) { return caveImage() }

// BoostBadge is the wax seal for support level 1 to 3, at 128 px.
func BoostBadge(level int) (image.Image, error) {
	if level < 1 || level > len(boostFiles) {
		return nil, fmt.Errorf("brand: no boost badge for level %d", level)
	}
	return decodeArt(boostFiles[level-1])
}

// NavSealSVG is the site's flat oxblood seal (web/public/art/book/seal-flat.svg, the favicon;
// web/src/lib/ui/seal.ts), as SVG source, for an HTML page that inlines it.
func NavSealSVG() ([]byte, error) { return artFS.ReadFile(navSealFile) }

// GroundTileWebP is the site's painted earth tile (body background, tiled at GroundTilePx) and
// BandWebP its 1200 px blue band, as WebP bytes, for an HTML page that inlines them.
func GroundTileWebP() ([]byte, error) { return artFS.ReadFile(groundFile) }

// BandWebP: see GroundTileWebP.
func BandWebP() ([]byte, error) { return artFS.ReadFile(bandFile) }

// GroundTilePx is the ground tile's drawn size, the site's --art-ground-size
// (web/src/lib/ui/assets.ts GROUND_TILE_PX).
const GroundTilePx = 1600

// Seal is the book's oxblood LX seal at 400 px, with real transparency.
func Seal() (image.Image, error) { return sealImage() }

// LinkArt is the link preview's art, 1200 x 630: the owner's valley road under its glow, cropped
// by tools/art/build_art.py.
func LinkArt() (image.Image, error) { return linkImage() }

// cornerImage is the top-left gilt corner side px on a side: the rasterised size when there is
// one, else the nearest larger one scaled down.
func cornerImage(side int) (*image.NRGBA, error) {
	best := 0
	for px := range cornerFiles {
		if px >= side && (best == 0 || px < best) {
			best = px
		}
	}
	if best == 0 {
		return nil, fmt.Errorf("brand: no gilt corner for %d px", side)
	}
	src, err := decodeArt(cornerFiles[best])
	if err != nil {
		return nil, err
	}
	out := image.NewNRGBA(image.Rect(0, 0, side, side))
	if best == side {
		draw.Draw(out, out.Bounds(), src, src.Bounds().Min, draw.Src)
		return out, nil
	}
	xdraw.CatmullRom.Scale(out, out.Bounds(), src, src.Bounds(), xdraw.Src, nil)
	return out, nil
}

// tearPaths is the tear strip's two shapes (web/public/art/book/tear-h.svg, 2048 x 24): the
// fibrous rim, then the leather sheet over it, each as closed polygons.
var tearPaths = sync.OnceValues(func() ([2][][][2]float32, error) {
	var out [2][][][2]float32
	raw, err := artFS.ReadFile(tearFile)
	if err != nil {
		return out, fmt.Errorf("brand: read %s: %w", tearFile, err)
	}
	m := regexp.MustCompile(` d="([^"]+)"`).FindAllSubmatch(raw, -1)
	if len(m) != len(out) {
		return out, fmt.Errorf("brand: %s has %d paths, want %d", tearFile, len(m), len(out))
	}
	for i := range out {
		if out[i], err = parsePolygons(string(m[i][1])); err != nil {
			return out, err
		}
	}
	return out, nil
})

type tearKey struct{ w, h int }

var (
	tearMu    sync.Mutex
	tearCache = map[tearKey][2]*image.Alpha{}
)

// tearMasks are the rim's and the sheet's coverage in one strip at scale s.
func tearMasks(s float64) (rim, sheet *image.Alpha, err error) {
	w, h := int(math.Round(tearWidthCSS*s)), int(math.Round(tearStripCSS*s))
	tearMu.Lock()
	defer tearMu.Unlock()
	if m, ok := tearCache[tearKey{w, h}]; ok {
		return m[0], m[1], nil
	}
	paths, err := tearPaths()
	if err != nil {
		return nil, nil, err
	}
	var masks [2]*image.Alpha
	for i, polys := range paths {
		masks[i] = rasterize(polys, w, h, float32(s))
	}
	tearCache[tearKey{w, h}] = masks
	return masks[0], masks[1], nil
}

// rasterize is the coverage of polygons scaled by k into a w x h mask.
func rasterize(polys [][][2]float32, w, h int, k float32) *image.Alpha {
	z := vector.NewRasterizer(w, h)
	for _, poly := range polys {
		z.MoveTo(poly[0][0]*k, poly[0][1]*k)
		for _, p := range poly[1:] {
			z.LineTo(p[0]*k, p[1]*k)
		}
		z.ClosePath()
	}
	m := image.NewAlpha(image.Rect(0, 0, w, h))
	z.Draw(m, m.Bounds(), image.Opaque, image.Point{})
	return m
}

var pathToken = regexp.MustCompile(`[MLZ]|-?\d+(?:\.\d+)?`)

// parsePolygons reads an SVG path drawn with straight segments only (M, L, Z).
func parsePolygons(d string) ([][][2]float32, error) {
	var out [][][2]float32
	var cur [][2]float32
	tokens := pathToken.FindAllString(d, -1)
	for i := 0; i < len(tokens); i++ {
		switch tokens[i] {
		case "Z":
			if len(cur) > 0 {
				out = append(out, cur)
			}
			cur = nil
		case "M", "L":
			if i+2 >= len(tokens) {
				return nil, fmt.Errorf("brand: path ends inside a %s", tokens[i])
			}
			x, errX := strconv.ParseFloat(tokens[i+1], 32)
			y, errY := strconv.ParseFloat(tokens[i+2], 32)
			if errX != nil || errY != nil {
				return nil, fmt.Errorf("brand: path: bad point %s,%s", tokens[i+1], tokens[i+2])
			}
			cur = append(cur, [2]float32{float32(x), float32(y)})
			i += 2
		default:
			return nil, fmt.Errorf("brand: path: unexpected %q", tokens[i])
		}
	}
	if len(cur) > 0 {
		out = append(out, cur)
	}
	return out, nil
}

// RoleIconPx is the Discord role icon's size: Discord shows role icons at 16 to 20 px and
// recommends 64 px art.
const RoleIconPx = 64

// SupporterRoleIcon is the Supporter role's icon in a guild's Discord server, as PNG bytes: the
// red wax seal of a level II boost (dark ledger d5), aspect-fit on transparent at RoleIconPx.
func SupporterRoleIcon() ([]byte, error) {
	seal, err := BoostBadge(2)
	if err != nil {
		return nil, err
	}
	out := image.NewNRGBA(image.Rect(0, 0, RoleIconPx, RoleIconPx))
	b := seal.Bounds()
	scale := math.Min(float64(RoleIconPx)/float64(b.Dx()), float64(RoleIconPx)/float64(b.Dy()))
	w, h := int(math.Round(float64(b.Dx())*scale)), int(math.Round(float64(b.Dy())*scale))
	x0, y0 := (RoleIconPx-w)/2, (RoleIconPx-h)/2
	xdraw.CatmullRom.Scale(out, image.Rect(x0, y0, x0+w, y0+h), seal, b, xdraw.Over, nil)
	var buf bytes.Buffer
	if err := png.Encode(&buf, out); err != nil {
		return nil, fmt.Errorf("brand: supporter role icon: %w", err)
	}
	return buf.Bytes(), nil
}
