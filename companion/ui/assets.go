// companion/ui/assets.go
// Package ui is the companion's window: a page, its script, its words
// (copy_gen.js, generated, and copy.js), its helpers (format.js), its
// stylesheet over the generated tokens.css, and the site's ledger art and
// typefaces, embedded in the binary and served over loopback to a native
// webview. The art (art/, tools/art/build_art.py) and the fonts
// (fonts/README.md) are the site's own files, copied byte for byte.
package ui

import (
	"embed"
	"mime"
)

// Assets is index.html and what it loads.
//
//go:embed index.html install.html install.js app.js copy_gen.js copy.js format.js icons.js styles.css tokens.css art fonts/*.woff2
var Assets embed.FS

// Go's built-in table of extensions has no .woff2, and on Windows the
// registry is consulted too and may not either; without a type the
// server would sniff the font as application/octet-stream and the
// webview would refuse to preload it. The tears and the ornate frame are
// SVG, which a webview draws only when it is served as image/svg+xml, and
// the leather and the seal are WebP, so their types are pinned too rather
// than left to the Windows registry.
func init() {
	_ = mime.AddExtensionType(".woff2", "font/woff2")
	_ = mime.AddExtensionType(".svg", "image/svg+xml")
	_ = mime.AddExtensionType(".webp", "image/webp")
}
