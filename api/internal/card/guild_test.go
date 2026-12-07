package card

import (
	"flag"
	"image"
	"image/color"
	"os"
	"path/filepath"
	"testing"
)

// updateGolden rewrites the guild preview golden: go test ./internal/card -run Golden -update-golden
var updateGolden = flag.Bool("update-golden", false, "rewrite the guild preview golden PNG")

// goldenTolerance is the largest mean channel difference (0-255) the golden allows: room for a
// scaler or font rasteriser change, none for a moved or missing line.
const goldenTolerance = 1.5

func guildSample() GuildInput {
	return GuildInput{Name: "Censored", Where: "US Normal", Progression: "4/10 bosses down, First tier",
		Recruiting: "Recruiting Holy Priest, Fury Warrior", Level: 2}
}

func TestRenderGuildIs1200x630(t *testing.T) {
	out, err := RenderGuild(guildSample())
	if err != nil {
		t.Fatal(err)
	}
	if w, h := decode(t, out); w != Width || h != Height {
		t.Fatalf("size %dx%d, want %dx%d", w, h, Width, Height)
	}
}

func TestRenderGuildMatchesGolden(t *testing.T) {
	out, err := RenderGuild(guildSample())
	if err != nil {
		t.Fatal(err)
	}
	path := filepath.Join("testdata", "guild-preview.png")
	if *updateGolden {
		if err := os.MkdirAll("testdata", 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, out, 0o644); err != nil {
			t.Fatal(err)
		}
	}
	want, err := os.ReadFile(path)
	if err != nil {
		t.Fatalf("%v: run with -update-golden", err)
	}
	if d := meanDiff(decodeImage(t, out), decodeImage(t, want)); d > goldenTolerance {
		t.Fatalf("mean difference %.2f from the golden, over %.2f", d, goldenTolerance)
	}
}

// The name is drawn: another name changes the pixels of the title line and nothing at the top.
func TestRenderGuildDrawsTheName(t *testing.T) {
	a, err := RenderGuild(guildSample())
	if err != nil {
		t.Fatal(err)
	}
	other := guildSample()
	other.Name = "Wipe Club"
	b, err := RenderGuild(other)
	if err != nil {
		t.Fatal(err)
	}
	ia, ib := decodeImage(t, a), decodeImage(t, b)
	title := image.Rect(marginX+guildMarkPx, 300, Width-marginX, 420)
	if meanDiffIn(ia, ib, title) == 0 {
		t.Fatal("a different name drew the same title line")
	}
	if meanDiffIn(ia, ib, image.Rect(0, 0, Width, 160)) != 0 {
		t.Fatal("the name changed the top of the card")
	}
}

func TestRenderGuildWithoutBadgeOrLinesStillDraws(t *testing.T) {
	if _, err := RenderGuild(GuildInput{}); err != nil {
		t.Fatal(err)
	}
}

func meanDiff(a, b image.Image) float64 { return meanDiffIn(a, b, a.Bounds()) }

func meanDiffIn(a, b image.Image, r image.Rectangle) float64 {
	var sum, n float64
	for y := r.Min.Y; y < r.Max.Y; y++ {
		for x := r.Min.X; x < r.Max.X; x++ {
			ca := color.NRGBAModel.Convert(a.At(x, y)).(color.NRGBA)
			cb := color.NRGBAModel.Convert(b.At(x, y)).(color.NRGBA)
			sum += absDiff(ca.R, cb.R) + absDiff(ca.G, cb.G) + absDiff(ca.B, cb.B)
			n += 3
		}
	}
	return sum / n
}

func absDiff(a, b uint8) float64 {
	if a > b {
		return float64(a - b)
	}
	return float64(b - a)
}
