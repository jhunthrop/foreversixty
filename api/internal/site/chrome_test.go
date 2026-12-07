package site

import (
	"errors"
	"flag"
	"fmt"
	"html"
	"io/fs"
	"os"
	"regexp"
	"strings"
	"testing"
)

var update = flag.Bool("update", false,
	"rewrite chrome.html and testdata/chrome.html from the built site page (-site)")

// sitePage is any built content page: all of them carry the same chrome. It defaults to
// this checkout's own web build; -site points it at another worktree's build, when the
// site is built on a different branch than the api.
var sitePage = flag.String("site", "../../../web/dist/about.html", "the built site page to read the chrome from")

const snapshotPath = "testdata/chrome.html"

// chromeNote opens chrome.html and its snapshot, saying where the copy comes from and how to
// regenerate it; splitChrome drops it.
const chromeNote = `<!-- The site's own header and footer, copied from a built page of the web site
(web/dist/about.html) so that /b/{id} wears the site's chrome. Generated: do not edit by hand.
Every production site deploy regenerates both chrome.html and testdata/chrome.html from the build
it deployed and commits them when they changed (.github/workflows/web.yml, deploy). To see a
branch's chrome before it lands, from the repository root:
  (cd web && npm run build) && (cd api && go test ./internal/site -run TestChromeSnapshot -update)
or, when the site is built in another worktree, from api/ with
  go test ./internal/site -run TestChromeSnapshot -update -site <that worktree>/web/dist/about.html
then run go test ./internal/site again without -update. Its scripts load by stable path, /_chrome/<name>.js,
which every site build writes (web/scripts/chrome-aliases.mjs), so a site deploy never strands them. -->`

// The top of Base.astro's body: the skip link, then the band the bar floats over
// (.site-top, ui/band.css) and the page frame inside it (.page-column, the one frame
// every page's bar, body and footer share), both closing right after the site
// <header> they hold.
const (
	skipLinkStart = `<a href="#main"`
	siteTopStart  = `<div class="site-top`
	siteTopEnd    = "</header></div></div>"
)

// extractChrome pulls the site's chrome out of a built page. The header half is
// the skip link and the .site-top band around the first <header> in the
// document, so /b/{id} wears the same band under its bar; the footer is the
// last <footer>, because a content page can carry its own (the /about page ends
// with a sources <footer> inside its article).
func extractChrome(page string) (header, footer string, err error) {
	headerStart := strings.Index(page, skipLinkStart)
	bandStart := strings.Index(page, siteTopStart)
	headerEnd := strings.Index(page, siteTopEnd)
	footerStart := strings.LastIndex(page, "<footer")
	footerEnd := strings.LastIndex(page, "</footer>")
	if headerStart < 0 || bandStart < headerStart || headerEnd < bandStart {
		return "", "", fmt.Errorf("site: no skip link and %s...%s band in the page", siteTopStart, siteTopEnd)
	}
	// The side-nav shell (2026-12-06 left-nav plan) has no top bar: the first </header></div></div>
	// closes inside the page body, after <main>. Refuse it rather than write a header half that
	// carries part of a page into every /b/{id}.
	if strings.Contains(page[headerStart:headerEnd], "<main") {
		return "", "", fmt.Errorf("site: the header half reaches into <main>; the site shell changed, update extractChrome")
	}
	if footerStart < 0 || footerEnd < footerStart {
		return "", "", fmt.Errorf("site: no <footer>...</footer> in the page")
	}
	art, err := rootArt(page)
	if err != nil {
		return "", "", err
	}
	header = stableScripts(art + page[headerStart:headerEnd+len(siteTopEnd)])
	return header, stableScripts(page[footerStart : footerEnd+len("</footer>")]), nil
}

// hashedScript is a built script's URL, /_astro/<name>.<8-character Vite hash>.js. The API's
// copy is deployed apart from the site, whose next deploy removes those files, so the copy names
// /_chrome/<name>.js instead: every site build writes that stable module re-exporting its own
// hashed file (web/scripts/chrome-aliases.mjs, the same rule).
var hashedScript = regexp.MustCompile(`/_astro/([^"'\s/]+)\.[A-Za-z0-9_-]{8}\.js`)

func stableScripts(chrome string) string {
	return stableIslands(hashedScript.ReplaceAllString(chrome, "/_chrome/$1.js"))
}

// islandUID is an <astro-island>'s uid, which Astro draws afresh on every build. The snapshot
// numbers them in document order instead (chrome0, chrome1 ...), unique within the page as
// Astro needs, so a build that changed nothing in the chrome regenerates the same file and the
// deploy's regeneration step commits nothing.
var islandUID = regexp.MustCompile(`(<astro-island\s+uid=")[^"]*"`)

func stableIslands(chrome string) string {
	n := 0
	return islandUID.ReplaceAllStringFunc(chrome, func(m string) string {
		out := islandUID.ReplaceAllString(m, fmt.Sprintf(`${1}chrome%d"`, n))
		n++
		return out
	})
}

func TestStableIslandsNumbersTheUIDs(t *testing.T) {
	got := stableIslands(`<astro-island uid="ZC0onP" ssr></astro-island><astro-island uid="Z1x" ssr>`)
	want := `<astro-island uid="chrome0" ssr></astro-island><astro-island uid="chrome1" ssr>`
	if got != want {
		t.Fatalf("got %s\nwant %s", got, want)
	}
}

// TestChromeLoadsScriptsByStablePath: no hashed site script in the served chrome, and the
// header's islands and script do load from /_chrome/.
func TestChromeLoadsScriptsByStablePath(t *testing.T) {
	if m := hashedScript.FindString(string(Header + Footer)); m != "" {
		t.Fatalf("chrome.html names the hashed %s, which the next site deploy removes; regenerate it", m)
	}
	for _, want := range []string{`component-url="/_chrome/`, `renderer-url="/_chrome/`, `<script type="module" src="/_chrome/`} {
		if !strings.Contains(string(Header), want) {
			t.Errorf("chrome.html header has no %s", want)
		}
	}
}

func TestStableScriptsDropsTheHash(t *testing.T) {
	got := stableScripts(`<astro-island component-url="/_astro/CharacterSelector.B1w9MGHd.js" renderer-url="/_astro/client.svelte.CUVksGWg.js"><link href="/_astro/about.Dx1_aB-9.css">`)
	want := `<astro-island component-url="/_chrome/CharacterSelector.js" renderer-url="/_chrome/client.svelte.js"><link href="/_astro/about.Dx1_aB-9.css">`
	if got != want {
		t.Fatalf("got %s\nwant %s", got, want)
	}
}

// rootArtAttr is Base.astro's <html> style: the painted art the band and the ground draw
// (lib/ui/assets.ts ART_CSS_VARS). An API page has its own <html>, so the header half carries the same
// properties as a :root rule.
var rootArtAttr = regexp.MustCompile(`<html[^>]*\sstyle="([^"]*--art-[^"]*)"`)

func rootArt(page string) (string, error) {
	m := rootArtAttr.FindStringSubmatch(page)
	if m == nil {
		return "", fmt.Errorf("site: the page's <html> carries no --art-* style")
	}
	return "<style>:root{" + html.UnescapeString(m[1]) + "}</style>", nil
}

// TestChromeTemplateMatchesTheSnapshot always runs: it proves the markup the
// binary serves is the markup that was recorded from the site.
func TestChromeTemplateMatchesTheSnapshot(t *testing.T) {
	snap, err := os.ReadFile(snapshotPath)
	if err != nil {
		t.Fatal(err)
	}
	wantHeader, wantFooter := splitChrome(string(snap))
	if Header != wantHeader {
		t.Errorf("chrome.html header differs from the snapshot\n got: %s\nwant: %s", Header, wantHeader)
	}
	if Footer != wantFooter {
		t.Errorf("chrome.html footer differs from the snapshot\n got: %s\nwant: %s", Footer, wantFooter)
	}
}

// TestChromeSnapshotMatchesTheBuiltSite runs only where the site has been
// built, so the api suite never depends on the web build. Refresh both files
// with: (cd web && npm run build) && cd api && go test ./internal/site -run TestChromeSnapshot -update
func TestChromeSnapshotMatchesTheBuiltSite(t *testing.T) {
	page, err := os.ReadFile(*sitePage)
	if errors.Is(err, fs.ErrNotExist) {
		t.Skip(*sitePage + " is not built; the checked-in snapshot is the reference")
	}
	if err != nil {
		t.Fatal(err)
	}
	header, footer, err := extractChrome(string(page))
	if err != nil {
		t.Fatal(err)
	}
	if *update {
		body := chromeNote + "\n" + header + "\n" + mainMarker + "\n" + footer + "\n"
		if err := os.WriteFile(snapshotPath, []byte(body), 0o644); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile("chrome.html", []byte(body), 0o644); err != nil {
			t.Fatal(err)
		}
		t.Log("rewrote chrome.html and testdata/chrome.html; rebuild and rerun without -update")
		return
	}
	snap, err := os.ReadFile(snapshotPath)
	if err != nil {
		t.Fatal(err)
	}
	gotHeader, gotFooter := splitChrome(string(snap))
	if string(gotHeader) != header {
		t.Errorf("the site's header drifted from the snapshot; rerun with -update\n site: %s\nsnap: %s", header, gotHeader)
	}
	if string(gotFooter) != footer {
		t.Errorf("the site's footer drifted from the snapshot; rerun with -update\n site: %s\nsnap: %s", footer, gotFooter)
	}
}

func TestSplitChromeDropsTheLeadingNote(t *testing.T) {
	header, footer := splitChrome(chromeNote + "\n<header>h</header>\n" + mainMarker + "\n<footer>f</footer>\n")
	if header != "<header>h</header>" || footer != "<footer>f</footer>" {
		t.Fatalf("header %q footer %q; want the chrome without the note", header, footer)
	}
	if !strings.HasPrefix(chromeHTML, "<!--") || strings.Contains(string(Header), "Regenerate") {
		t.Fatal("chrome.html must open with its regeneration note, and the served header must not carry it")
	}
}

func TestSplitChromePanicsWithoutTheMarker(t *testing.T) {
	defer func() {
		if recover() == nil {
			t.Fatal("a chrome document without the marker must panic")
		}
	}()
	splitChrome("<header></header><footer></footer>")
}
