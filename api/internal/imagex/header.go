package imagex

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"image"
	"image/draw"

	"github.com/HugoSmits86/nativewebp"
	ximage "golang.org/x/image/draw"
)

const (
	// HeaderWidth and HeaderHeight are a guild header's stored size: a 4:1 banner.
	HeaderWidth  = 1600
	HeaderHeight = 400
	// HeaderMinWidth and HeaderMinHeight are the smallest upload taken; below them the banner
	// would be upscaled into something soft.
	HeaderMinWidth  = 800
	HeaderMinHeight = 200
)

// ProcessHeader validates a raw guild header upload and turns it into the stored banner: the
// centred 4:1 crop, resized to HeaderWidth x HeaderHeight, encoded as WebP. Rejections are
// *ValidationError with the plain message the route answers with, as ProcessCrest.
func ProcessHeader(data []byte) (Result, error) {
	if len(data) > MaxBytes {
		return Result{}, reject("That file is %s; the limit is %s.", formatMB(len(data)), formatWholeMB(MaxBytes))
	}
	img, err := decode(data)
	if err != nil {
		return Result{}, reject("That is not a PNG, JPEG, or WebP image.")
	}
	b := img.Bounds()
	w, h := b.Dx(), b.Dy()
	if w < HeaderMinWidth || h < HeaderMinHeight {
		return Result{}, reject("That image is %dx%d; the minimum is %dx%d.", w, h, HeaderMinWidth, HeaderMinHeight)
	}
	if w > MaxDimension || h > MaxDimension {
		return Result{}, reject("That image is %dx%d; the maximum is %dx%d.", w, h, MaxDimension, MaxDimension)
	}
	dst := image.NewNRGBA(image.Rect(0, 0, HeaderWidth, HeaderHeight))
	ximage.CatmullRom.Scale(dst, dst.Bounds(), img, cropToRatio(b, HeaderWidth, HeaderHeight), draw.Over, nil)

	buf := &bytes.Buffer{}
	if err := nativewebp.Encode(buf, dst, nil); err != nil {
		return Result{}, fmt.Errorf("imagex: encode header webp: %w", err)
	}
	sum := sha256.Sum256(buf.Bytes())
	return Result{WebP: buf.Bytes(), SHA256: hex.EncodeToString(sum[:])}, nil
}

// cropToRatio is the largest centred rectangle inside b with the ratio w:h.
func cropToRatio(b image.Rectangle, w, h int) image.Rectangle {
	cw, ch := b.Dx(), b.Dy()
	if cw*h > ch*w {
		cw = ch * w / h
	} else {
		ch = cw * h / w
	}
	x0 := b.Min.X + (b.Dx()-cw)/2
	y0 := b.Min.Y + (b.Dy()-ch)/2
	return image.Rect(x0, y0, x0+cw, y0+ch)
}
