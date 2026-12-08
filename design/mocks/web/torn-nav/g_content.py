"""Direction G (owner 2026-12-08): the inverted book. Is the mock upside down?

The nav and top bar are one tooled-leather cover (the real desk leather, tamed), gilt-stamped labels
and icons, a blind-tooled double rule along its inner edge; the content is a parchment page lying on
it, the torn deckle on the page's edge and a soft shadow on the cover side. Text is ink; panels are a
slightly darker parchment with a ruled ink border and ink bookplate corners; the paperdoll is a dark
plate framed on the page. Class colours are shown truthfully on parchment (G) and on ink chips (G2).
G is F plus `data-g` on <html> ("2" for G2); every rule is scoped to `html[data-g]`.
"""
from f_content import BOOKPLATE_PATH

INK = "#24180e"
PAGE = "#ebe1cb"  # the page parchment (the tile's mean)
PANEL = "#e1d4b6"  # panels: a slightly darker parchment
GILT = "#d8b25a"
NAV_W, TOP_H = 248, 56  # shell.css

INK_PLATE_SVG = (
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64' fill='none'>"
    f"<path d='{BOOKPLATE_PATH}' stroke='white' stroke-opacity='.45' transform='translate(0 1)'/>"
    f"<path d='{BOOKPLATE_PATH}' stroke='%2324180e' stroke-opacity='.55'/></svg>"
)


def g_css(asset_dir: str) -> str:
    u = f"{asset_dir}/real"
    plate = 'url("data:image/svg+xml;utf8,' + INK_PLATE_SVG + '")'
    return (
        G_CSS.replace("html[data-g] ", "html[data-f][data-g]:not([data-art]) ")
        .replace("html[data-g] {", "html[data-f][data-g]:not([data-art]) {")
        .replace("__U__", u)
        .replace("__PLATE__", plate)
        .replace("__INK__", INK)
        .replace("__PAGE__", PAGE)
        .replace("__PANEL__", PANEL)
        .replace("__GILT__", GILT)
        .replace("__NAVW__", str(NAV_W))
        .replace("__TOPH__", str(TOP_H))
    )


G_CSS = """
/* ---------------------------------------------------------------- G: the cover */
html[data-g] {
  --paper: #3a2a1c; --paper-fringe: #f4ecd9;
  --ink: __GILT__; --ink-muted: #b9995a; --ink-rule: rgb(216 178 90 / .28); --ink-hover: rgb(216 178 90 / .08);
  --d-leather: url("__U__/paper.webp") 0 0 / 512px 512px, __PAGE__;
  /* The page's ink. */
  --color-text: #3a2a1b; --color-strong: __INK__; --color-muted: #5e4a36; --color-muted-card: #5e4a36;
  --color-muted-ground: #4f3c29; --color-cream: __INK__; --color-line: rgb(36 24 14 / .24); --color-line-soft: rgb(36 24 14 / .13);
  --color-gold: #7a5212; --color-gold-hover: #573a0b; --color-panel-edge: rgb(36 24 14 / .4);
  --f-panel: __PANEL__; --f-panel-lit: rgb(255 255 255 / .2); --f-groove: rgb(36 24 14 / .32); --f-hi: rgb(255 255 255 / .45);
  --f-rule-row: rgb(36 24 14 / .12);
}
html[data-g] .lpaper { filter: none; }
html[data-g] .lpaper-sheet { background: url("__U__/desk.webp") 0 0 / 384px 384px, #34251a; }
html[data-g] .lpaper-fringe { background: url("__U__/fibre.webp") 0 0 / 256px 32px; }
html[data-g] :is(.lglow, .lshade) { display: none; }
.gshade, .gtool { display: none; }
/* The page lies on the cover: a soft shadow on the cover side of the deckle. */
html[data-g] .gshade { display: block; position: fixed; inset: 0; z-index: 34; pointer-events: none; clip-path: __E_L_SHEET__; }
html[data-g] .gshade i { position: absolute; inset: 0; display: block; background: rgb(0 0 0 / .7); clip-path: __E_L_PAGE__; filter: blur(7px); }
/* Blind-tooled double rule along the cover's inner edge (dark groove, light lip, twice). */
html[data-g] .gtool { display: block; position: fixed; z-index: 34; pointer-events: none; left: 0; top: 0;
  width: calc(__NAVW__px - 12px); height: 100vh; clip-path: __E_L_SHEET__;
  background:
    linear-gradient(rgb(0 0 0 / .55), rgb(0 0 0 / .55)) right 0 top calc(__TOPH__px + 8px) / 1px 100% no-repeat,
    linear-gradient(rgb(255 220 160 / .1), rgb(255 220 160 / .1)) right -1px top calc(__TOPH__px + 8px) / 1px 100% no-repeat,
    linear-gradient(rgb(0 0 0 / .55), rgb(0 0 0 / .55)) right 4px top calc(__TOPH__px + 12px) / 1px 100% no-repeat,
    linear-gradient(rgb(255 220 160 / .1), rgb(255 220 160 / .1)) right 3px top calc(__TOPH__px + 12px) / 1px 100% no-repeat;
}
/* Gilt stamping: slightly debossed. */
html[data-g] :is(.door, .top-brand span, .side-label, .side-top, .tb-btn, .csel-name, .csel-sub, .top .find input) {
  text-shadow: 0 -1px 0 rgb(0 0 0 / .55), 0 1px 0 rgb(255 220 160 / .1);
}
html[data-g] .door { color: var(--ink); }
html[data-g] .door :is(svg, img) { color: __GILT__; filter: drop-shadow(0 -1px 0 rgb(0 0 0 / .5)); }
html[data-g] .top .find input { background: rgb(0 0 0 / .2); border-color: rgb(216 178 90 / .35); color: #f0e2c0; }
html[data-g] .top .find input::placeholder { color: #b9995a; }
html[data-g] .top .find kbd { color: #b9995a; border-color: rgb(216 178 90 / .35); }
html[data-g] .tb-pill { box-shadow: 0 0 0 2px #2c1f15; }

/* ---------------------------------------------------------------- G: the page */
html[data-g] body, html[data-g] .ui-cbar { color: var(--color-text); }
html[data-g] #main :is(h1, h2):not(.f-hero-name, .pdf-title-text) { color: __INK__; }
html[data-g] #main .ui-seg-item { color: #5e4a36; }
html[data-g] #main .ui-seg-item:is([aria-checked=true], [aria-current]) { color: __INK__; }
html[data-g] #main .ui-seg-item > span { color: inherit; }
html[data-g] .ui-rr-rank, html[data-g] .ui-rank-row[aria-current=true] .ui-rr-rank { color: __INK__; }
html[data-g] .ui-rr-gap, html[data-g] .ui-rr-gap * { color: #5e4a36; }
html[data-g] .ui-surface {
  background: linear-gradient(rgb(255 255 255 / .18), transparent 140px), url("__U__/paper.webp") 0 0 / 512px 512px, __PANEL__;
  border-color: rgb(36 24 14 / .55);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .5), 0 1px 0 rgb(36 24 14 / .15), 0 2px 6px rgb(36 24 14 / .18);
}
html[data-g] .ui-surface::after { border-image: __PLATE__ 20 / 20px stretch; }
html[data-g] .f-fleuron { color: rgb(36 24 14 / .7); background: #e5d9bd; }
html[data-g] .f-hero-standing, html[data-g] .f-hero-stats dd { color: __INK__; }
html[data-g] .f-hero-stats dt { color: #5e4a36; }
html[data-g] .ui-rank-row:nth-child(even) { background: rgb(36 24 14 / .035); }
html[data-g] .ui-rank-row:hover { background: rgb(36 24 14 / .07); }
html[data-g] .ui-rank-row[aria-current=true] { background: rgb(158 42 30 / .08); }
html[data-g] .ui-rr-bar .ui-meter { background: rgb(36 24 14 / .12); box-shadow: inset 0 1px 1px rgb(36 24 14 / .25); }
html[data-g] [data-group] { --metal: #6b5a44; }
html[data-g] [data-group=S] { --metal: #8a6514; }
html[data-g] [data-group=A] { --metal: #4f555b; }
html[data-g] [data-group=B] { --metal: #7a4a1e; }
html[data-g] .ui-rank-group { background: rgb(36 24 14 / .03); }
html[data-g] [data-param=faction] { background: rgb(36 24 14 / .07); border-color: rgb(36 24 14 / .3); box-shadow: inset 0 1px 2px rgb(36 24 14 / .2); }
html[data-g] [data-param=faction] .ui-seg-item[aria-checked=true] { background: #f3ead6; color: __INK__; box-shadow: 0 1px 2px rgb(36 24 14 / .35); }
html[data-g] [data-param=faction] .ui-seg-item { color: #5e4a36; }
html[data-g] .ui-cbar::before { background: __PAGE__; border-color: rgb(36 24 14 / .5); }
html[data-g] .ui-cbar::after {
  background:
    linear-gradient(rgb(36 24 14 / .3), rgb(36 24 14 / .3)) left center / calc(50% - 12px) 1px no-repeat,
    linear-gradient(rgb(36 24 14 / .3), rgb(36 24 14 / .3)) right center / calc(50% - 12px) 1px no-repeat;
}
html[data-g] :is(.ui-filter-pop-button, .bg-blue, .f-btn:not(.f-btn-primary)) {
  background: rgb(255 255 255 / .35); border-color: rgb(36 24 14 / .45); color: __INK__; box-shadow: 0 1px 0 rgb(255 255 255 / .5);
}
html[data-g] .ui-band-end, html[data-g] .ui-cbar { border-bottom-color: rgb(36 24 14 / .2); }

/* The paperdoll: the dark art as a framed plate on the page; the game tooltip stays dark. */
html[data-g] .pdf-frame { outline: 6px solid #e8dcc0; outline-offset: 0; box-shadow: 0 0 0 7px rgb(36 24 14 / .35), 0 10px 24px rgb(36 24 14 / .35); }
html[data-g] :is(.pdf-frame, .bis-tip) {
  --color-text: #e3dfd9; --color-strong: #ffffff; --color-muted: #8b8784; --color-muted-card: #8b8784; --color-muted-ground: #e2dcd3;
  --color-cream: #f3eee2; --color-line: #3d342d; --color-line-soft: #2c241f; --color-gold: #ffec71; --color-gold-hover: #f7b90a;
}

@media (max-width: 1023px) {
  html[data-g] .gshade { clip-path: __E_S_SHEET__; }
  html[data-g] .gshade i { clip-path: __E_S_PAGE__; }
  html[data-g] .gtool { display: none; }
}

/* ---------------------------------------------------------------- G2: class names on ink chips */
html[data-g="2"] .ui-rr-link, html[data-g="2"] .f-hero-name { background: __INK__; padding: 1px 7px 2px; border-radius: 3px; }
html[data-g="2"] .f-hero-name { display: inline-block; padding: 2px 10px 4px; }
"""
