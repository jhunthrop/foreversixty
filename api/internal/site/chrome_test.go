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

// Base.astro's body is the left-nav shell around the page's own content: the skip link, the
// side nav, then the page column (.shell-page) with the phone bar, the band and the one page
// frame (.page-column, data-page-body) whose slot holds the page; after the slot the frame
// closes, the footer ends the column, and the shell's inline scripts follow. Base.astro brackets
// the slot with two inert comments, so the cut is at the page's content whatever the shell
// around it renders.
const (
	skipLinkStart = `<a href="#main"`
	contentStart  = "<!--fs:page-content-->"
	contentEnd    = "<!--/fs:page-content-->"
	bodyEnd       = "</body>"
)

// extractChrome pulls the site's chrome out of a built page. The header half is everything the
// shell renders from the skip link up to the page's content (it ends inside the open page
// frame); the footer half is everything from the end of the content to </body> (the frame's
// and the column's closing tags, the footer, the shell's scripts). Each half keeps its marker,
// so the API page brackets its content as the site's pages do (the e2e support
// shared-build-page.ts swaps a fresh build's chrome in by them). Either half carrying a <main>
// is refused: the page's own content never belongs in the chrome, so a shell change that moves
// the markers fails here instead of copying part of a page into every /b/{id}.
func extractChrome(page string) (header, footer string, err error) {
	if strings.Count(page, contentStart) != 1 || strings.Count(page, contentEnd) != 1 {
		return "", "", fmt.Errorf("site: the page must carry %s and %s once each (web/src/layouts/Base.astro)", contentStart, contentEnd)
	}
	headerStart := strings.Index(page, skipLinkStart)
	open := strings.Index(page, contentStart)
	closing := strings.Index(page, contentEnd)
	end := strings.LastIndex(page, bodyEnd)
	if headerStart < 0 || open < headerStart || closing < open || end < closing {
		return "", "", fmt.Errorf("site: want the skip link, %s, %s and %s in that order", contentStart, contentEnd, bodyEnd)
	}
	headerHalf := page[headerStart : open+len(contentStart)]
	footerHalf := page[closing:end]
	if strings.Contains(headerHalf, "<main") || strings.Contains(footerHalf, "<main") {
		return "", "", fmt.Errorf("site: the chrome reaches into <main>; the site shell changed, update extractChrome")
	}
	if !strings.Contains(footerHalf, "<footer") {
		return "", "", fmt.Errorf("site: no site <footer> after the page's content")
	}
	art, err := rootArt(page)
	if err != nil {
		return "", "", err
	}
	return stableScripts(art + strings.TrimSpace(headerHalf)), stableScripts(strings.TrimSpace(footerHalf)), nil
}

// TestExtractChromeCutsAtThePageContent: the halves are the shell either side of the slot, and a
// page whose markers no longer bracket the content (a <main> outside them) is refused.
func TestExtractChromeCutsAtThePageContent(t *testing.T) {
	const art = `<html style="--art-band:url(/a.webp)"><body>`
	shell := func(content string) string {
		return art + `<a href="#main">Skip</a><nav>n</nav><div class="page-column" data-page-body>` +
			content + `</div><footer>f</footer><script>s()</script></body></html>`
	}
	header, footer, err := extractChrome(shell(contentStart + `<main id="main">page</main>` + contentEnd))
	if err != nil {
		t.Fatal(err)
	}
	wantHeader := `<style>:root{--art-band:url(/a.webp)}</style><a href="#main">Skip</a><nav>n</nav><div class="page-column" data-page-body>` + contentStart
	if header != wantHeader || footer != contentEnd+`</div><footer>f</footer><script>s()</script>` {
		t.Fatalf("header %q\nfooter %q", header, footer)
	}
	for name, page := range map[string]string{
		"no markers":     shell(`<main id="main">page</main>`),
		"main outside":   shell(`<main id="main">` + contentStart + `page` + contentEnd + `</main>`),
		"markers twice":  shell(contentStart + contentEnd + contentStart + contentEnd),
		"footer in page": art + `<a href="#main">Skip</a>` + contentStart + `<footer>f</footer>` + contentEnd + `</body>`,
	} {
		if _, _, err := extractChrome(page); err == nil {
			t.Errorf("%s: extractChrome must refuse it", name)
		}
	}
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
