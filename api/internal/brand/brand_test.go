package brand

import (
	"bytes"
	"crypto/sha256"
	"flag"
	"image"
	"image/png"
	"os"
	"path/filepath"
	"testing"
)

// preview writes testdata-free previews of the paint to the given directory, for review:
// go test ./internal/brand -run Preview -preview /tmp/out
var preview = flag.String("preview", "", "write paint previews into this directory")

func TestArtIsTheSitesBytes(t *testing.T) {
	root := filepath.Join("..", "..", "..")
	for embedded, site := range ArtSources {
		a, err := ArtFile(embedded)
		if err != nil {
			t.Fatal(err)
		}
		b, err := os.ReadFile(filepath.Join(root, site))
		if err != nil {
			t.Fatal(err)
		}
		if sha256.Sum256(a) != sha256.Sum256(b) {
			t.Errorf("%s differs from %s: run make sheet-assets", embedded, site)
		}
	}
}

func TestEveryFaceParses(t *testing.T) {
	for f := OpenSans400; f <= Marcellus400; f++ {
		face, err := NewFace(f, 16)
		if err != nil {
			t.Fatal(err)
		}
		if _, ok := face.GlyphAdvance('Ä'); !ok {
			t.Errorf("face %d has no Latin-1 letters", f)
		}
	}
	if _, err := Font(Marcellus400 + 1); err == nil {
		t.Error("an unknown face parsed")
	}
}

func TestArtDecodes(t *testing.T) {
	for _, get := range []func() (image.Image, error){Seal, leatherImage, CaveArt} {
		img, err := get()
		if err != nil {
			t.Fatal(err)
		}
		if img.Bounds().Empty() {
			t.Fatal("empty art")
		}
	}
}

// The gilt corner comes at each rasterised size, and between them scaled from the larger.
func TestGiltCornerSizes(t *testing.T) {
	for _, side := range []int{88, 144, 100} {
		img, err := cornerImage(side)
		if err != nil {
			t.Fatal(err)
		}
		if img.Bounds().Dx() != side || img.Bounds().Dy() != side {
			t.Fatalf("%d px corner is %v", side, img.Bounds())
		}
	}
	if _, err := cornerImage(400); err == nil {
		t.Fatal("a corner larger than any raster was drawn")
	}
}

// The tear's two shapes parse, and the leather sheet covers the strip's top edge.
func TestTearMasks(t *testing.T) {
	rim, sheet, err := tearMasks(2)
	if err != nil {
		t.Fatal(err)
	}
	if rim.Bounds() != sheet.Bounds() || rim.Bounds().Dx() != 4096 || rim.Bounds().Dy() != 48 {
		t.Fatalf("strip %v %v", rim.Bounds(), sheet.Bounds())
	}
	if sheet.AlphaAt(100, 0).A != 255 || sheet.AlphaAt(100, 47).A != 0 {
		t.Fatal("the sheet does not run from the strip's top to a ragged foot")
	}
}

func TestParsePolygonsRejectsCurves(t *testing.T) {
	if _, err := parsePolygons("M0,0 C1,1 2,2 3,3Z"); err == nil {
		t.Fatal("a curve parsed")
	}
}

func TestRGB(t *testing.T) {
	if got := RGB(ColorLedgerMetalGilt); got != 0xd8b25a {
		t.Fatalf("gilt %06x", got)
	}
}

func TestPreviewLedger(t *testing.T) {
	if *preview == "" {
		t.Skip("no -preview directory")
	}
	img := image.NewRGBA(image.Rect(0, 0, 1200, 800))
	Canvas(img, img.Bounds())
	if err := Chrome(img, image.Rect(0, 0, 1200, 140), 2); err != nil {
		t.Fatal(err)
	}
	if err := Plate(img, image.Rect(40, 200, 1160, 760), 2, 44); err != nil {
		t.Fatal(err)
	}
	f, err := os.Create(filepath.Join(*preview, "brand-ledger.png"))
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	if err := png.Encode(f, img); err != nil {
		t.Fatal(err)
	}
}

func TestSupporterRoleIconIsTheSealAt64(t *testing.T) {
	raw, err := SupporterRoleIcon()
	if err != nil {
		t.Fatal(err)
	}
	img, err := png.Decode(bytes.NewReader(raw))
	if err != nil {
		t.Fatal(err)
	}
	if b := img.Bounds(); b.Dx() != RoleIconPx || b.Dy() != RoleIconPx {
		t.Fatalf("role icon is %v, want %d square", b, RoleIconPx)
	}
	if _, _, _, a := img.At(0, 0).RGBA(); a != 0 {
		t.Errorf("corner alpha %d, want transparent", a)
	}
	r, g, _, a := img.At(RoleIconPx/2, RoleIconPx/2).RGBA()
	if a == 0 || r <= g {
		t.Errorf("centre is not red wax: r %d g %d a %d", r, g, a)
	}
	if len(raw) > 256<<10 {
		t.Errorf("role icon is %d bytes, Discord caps it at 256 KiB", len(raw))
	}
}
