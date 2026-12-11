package card

import (
	"bytes"
	"image"
	"image/png"
	"sync"
	"testing"
)

func decodeImage(t *testing.T, b []byte) image.Image {
	t.Helper()
	img, err := png.Decode(bytes.NewReader(b))
	if err != nil {
		t.Fatalf("not a PNG: %v", err)
	}
	return img
}

func decode(t *testing.T, b []byte) (int, int) {
	t.Helper()
	cfg, err := png.DecodeConfig(bytes.NewReader(b))
	if err != nil {
		t.Fatalf("not a PNG: %v", err)
	}
	return cfg.Width, cfg.Height
}

func TestFallbackIsA1200x630PNG(t *testing.T) {
	got := Fallback()
	if len(got) == 0 {
		t.Fatal("the fallback card is empty")
	}
	if w, h := decode(t, got); w != Width || h != Height {
		t.Fatalf("fallback card is %dx%d", w, h)
	}
	if !bytes.Equal(got, Fallback()) {
		t.Fatal("the fallback card must be the same bytes every time")
	}
}

// TestRenderReportIsSafeForConcurrentUse drives RenderReport from several goroutines at
// once, the way Discord, Slack, Twitter/X and Facebook all fetch a card the
// moment one link is posted and Cloud Run serves them on one instance. Each
// card must be byte-identical to a card rendered on its own: a garbled one
// would be served 200 and cached for a week under a content-hash URL that
// cannot be busted.
func TestRenderReportIsSafeForConcurrentUse(t *testing.T) {
	want, err := RenderReport(reportSample())
	if err != nil {
		t.Fatal(err)
	}

	const goroutines, perGoroutine = 8, 20
	var wg sync.WaitGroup
	start := make(chan struct{})
	for range goroutines {
		wg.Add(1)
		go func() {
			defer wg.Done()
			<-start
			for range perGoroutine {
				got, err := RenderReport(reportSample())
				if err != nil {
					t.Errorf("concurrent render: %v", err)
					return
				}
				if !bytes.Equal(got, want) {
					t.Error("a concurrent render produced different bytes than a lone one")
					return
				}
			}
		}()
	}
	close(start)
	wg.Wait()
}

func reportSample() ReportInput {
	return ReportInput{
		Title: "Thursday Onyxia", Zone: "Onyxia's Lair",
		Bosses:     []Boss{{Name: "Onyxia", Kill: true, DurationMS: 102_000}},
		DurationMS: 2 * 60 * 60 * 1000,
	}
}

func TestRenderReportIsDeterministic(t *testing.T) {
	first, err := RenderReport(reportSample())
	if err != nil {
		t.Fatal(err)
	}
	second, err := RenderReport(reportSample())
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(first, second) {
		t.Fatal("the same report rendered two different cards")
	}
	if w, h := decode(t, first); w != Width || h != Height {
		t.Fatalf("card is %dx%d, want %dx%d", w, h, Width, Height)
	}
}
