#!/usr/bin/env python3
"""Torn-page nav review mock (owner 2026-12-08).

Turns two captures of the real built /tiers page (signed in as Go Hogs, Fury, guild Culture; see
capture.spec.ts) into one static review page, index.html, with the three nav directions as
overrides on top of the site's own CSS and markup. The phone capture rides inside it as an
iframe srcdoc, so the page stays one file. Assets the page uses are copied from web/dist into
assets/, so the folder works anywhere.

    python3 build.py <capture-dir>        # the states under review only (review.py)
    python3 build.py <capture-dir> --all  # every direction, A to G, for the history (shots.mjs needs it)

capture-dir holds dom-desk.html, dom-phone.html and dom-bis.html.
"""
import html
import json
import math
import random
import re
import shutil
import sys
from pathlib import Path

from doll_warm import write_warm_doll
from f_content import f_css, f_markup
from g_content import g_css
from f_content import faction_rows
from fixes import FIXES_CSS, bis_fixes, follow_character_faction, page_fixes
from home_content import HOME2_CSS, home2_markup
from lit_content import lit_css
from review import (ATTRS as REVIEW_ATTRS, BOOSTS_CSS, UNGILT, boost_assets, prune_css, remove_unused, review_tail,
                    small_seals, strip_dropped_markup)
from real_art import HOME_CSS, home_markup, real_css, write_real_art
from logo_variants import LOGO_SHEET_CSS, logo_css, logo_sheet, write_logo_variants

HERE = Path(__file__).resolve().parent
DIST = HERE.parents[3] / "web" / "dist"
# The owner's v2 boost badges (gilded wax seals, 2026-12-08) replace the built ones, same names and sizes;
# small/ holds the equal-body and tiny sets (small.py).
BOOST_V2 = HERE.parents[2] / "assets" / "brand" / "boost-v2"
BOOST_BUILT = "art/boost/"
HOME_DATA = HERE / "home-data.json"  # home_data.py
ASSET_DIR = "assets"
ASSET_ROOTS = ("_astro", "art", "icons", "data")

EDGE_HEIGHT = 1800  # px of tear generated; taller than any screen the mock shows
EDGE_STEP = 3  # px between tear points
PAPER_OVERHANG = 8  # px the paper runs past the nav column, so the tear sits on the column line
SEED = 1108


# ------------------------------------------------------------------ the torn edge
def octave_noise(rng: random.Random, wavelength: float, amplitude: float) -> list[float]:
    """Cosine-interpolated value noise sampled every EDGE_STEP px."""
    knots = [rng.uniform(-1, 1) for _ in range(int(EDGE_HEIGHT / wavelength) + 3)]
    out = []
    for y in range(0, EDGE_HEIGHT + 1, EDGE_STEP):
        pos = y / wavelength
        i = int(pos)
        t = (1 - math.cos((pos - i) * math.pi)) / 2
        out.append((knots[i] * (1 - t) + knots[i + 1] * t) * amplitude)
    return out


def edge(rng: random.Random, base: float, octaves: list[tuple[float, float]], jitter: float) -> list[float]:
    """Inset from the paper's right edge at each step: low wobble, mid tears, fibrous jitter."""
    layers = [octave_noise(rng, w, a) for w, a in octaves]
    return [base + sum(col) + rng.uniform(-jitter, jitter) for col in zip(*layers)]


def ys() -> list[int]:
    return list(range(0, EDGE_HEIGHT + 1, EDGE_STEP))


def right_polygon(insets: list[float]) -> str:
    points = ["0 0"]
    points += [f"calc(100% - {max(d, 0):.1f}px) {y}px" for d, y in zip(insets, ys())]
    points.append(f"0 {EDGE_HEIGHT}px")
    return "polygon(" + ",".join(points) + ")"


def band_polygon(outer: list[float], inner: list[float]) -> str:
    """The strip between two tear lines (the scorch of direction C)."""
    down = [f"calc(100% - {max(d, 0):.1f}px) {y}px" for d, y in zip(outer, ys())]
    up = [f"calc(100% - {max(d, 0):.1f}px) {y}px" for d, y in reversed(list(zip(inner, ys())))]
    return "polygon(" + ",".join(down + up) + ")"


def tear_shapes() -> dict[str, str]:
    rng = random.Random(SEED)
    sheet = edge(rng, 7.5, [(260, 2.6), (95, 2.2), (31, 1.5), (10, 0.9)], 0.55)
    gap = edge(rng, 1.5, [(17, 0.8), (6, 0.45)], 0.35)
    fringe = [s - max(g, 0.4) for s, g in zip(sheet, gap)]
    depth = edge(rng, 5.5, [(48, 2.4), (13, 1.1)], 0.6)
    scorch = [s + max(d, 2.0) for s, d in zip(sheet, depth)]
    return {
        "SHEET": right_polygon(sheet),
        "FRINGE": right_polygon(fringe),
        "SCORCH": band_polygon(sheet, scorch),
    }


# ------------------------------------------------------------------ direction D: the L page
NAV_W = 248  # shell.css --nav-w
TOP_H = 56  # shell.css --top-h
CORNER_R = 26  # px radius of the inner corner the tear turns
FAR = 3200  # px: the top strip's tear runs past any window width; the viewport clips the rest
D_BASE = 2.0  # px the tear's centre line sits past the column and bar lines


def l_centre_line() -> list[tuple[float, float, float, float]]:
    """(x, y, nx, ny) every EDGE_STEP px: right to left under the bar, round the corner, down the nav.
    (nx, ny) is the normal pointing off the paper, into the content."""
    top, left = TOP_H + D_BASE, NAV_W + D_BASE
    cx, cy = left + CORNER_R, top + CORNER_R
    out = []
    x = float(FAR)
    while x > cx:
        out.append((x, top, 0.0, 1.0))
        x -= EDGE_STEP
    steps = max(int(CORNER_R * math.pi / 2 / EDGE_STEP), 2)
    for k in range(steps + 1):
        a = -math.pi / 2 - (math.pi / 2) * k / steps  # from straight above the centre to straight left
        px, py = cx + CORNER_R * math.cos(a), cy + CORNER_R * math.sin(a)
        out.append((px, py, (cx - px) / CORNER_R, (cy - py) / CORNER_R))
    y = cy + EDGE_STEP
    while y < EDGE_HEIGHT:
        out.append((left, y, 1.0, 0.0))
        y += EDGE_STEP
    return out


def along(rng: random.Random, count: int, base: float, octaves: list[tuple[float, float]], jitter: float) -> list[float]:
    """1D noise over `count` samples EDGE_STEP apart (the edge() recipe on an arc-length axis)."""
    layers = []
    for wavelength, amplitude in octaves:
        knots = [rng.uniform(-1, 1) for _ in range(int(count * EDGE_STEP / wavelength) + 3)]
        col = []
        for i in range(count):
            pos = i * EDGE_STEP / wavelength
            j = int(pos)
            t = (1 - math.cos((pos - j) * math.pi)) / 2
            col.append((knots[j] * (1 - t) + knots[j + 1] * t) * amplitude)
        layers.append(col)
    return [base + sum(c) + rng.uniform(-jitter, jitter) for c in zip(*layers)]


def displaced(line: list[tuple[float, float, float, float]], offsets: list[float]) -> list[str]:
    return [f"{x + nx * d:.1f}px {y + ny * d:.1f}px" for (x, y, nx, ny), d in zip(line, offsets)]


def l_shapes() -> dict[str, str]:
    rng = random.Random(SEED + 1)
    line = l_centre_line()
    sheet = along(rng, len(line), 0.0, [(260, 2.6), (95, 2.2), (31, 1.5), (10, 0.9)], 0.55)
    gap = along(rng, len(line), 1.5, [(17, 0.8), (6, 0.45)], 0.35)
    fringe = [s + max(g, 0.4) for s, g in zip(sheet, gap)]

    def poly(offsets: list[float]) -> str:
        return "polygon(0 0," + f"{FAR}px 0," + ",".join(displaced(line, offsets)) + f",0 {EDGE_HEIGHT}px)"

    # The phone bar: the same tear, straight across under the bar from the right edge to the left.
    strip = [(x, y, nx, ny) for x, y, nx, ny in line if ny == 1.0]
    strip_line = strip + [(x, TOP_H + D_BASE, 0.0, 1.0) for x in range(int(strip[-1][0]) - EDGE_STEP, -EDGE_STEP * 2, -EDGE_STEP)]
    srng = random.Random(SEED + 2)
    s_sheet = along(srng, len(strip_line), 0.0, [(140, 2.2), (45, 1.8), (14, 1.0), (6, 0.6)], 0.5)
    s_gap = along(srng, len(strip_line), 1.5, [(17, 0.8), (6, 0.45)], 0.35)

    def strip_poly(offsets: list[float]) -> str:
        return "polygon(0 0," + f"{FAR}px 0," + ",".join(displaced(strip_line, offsets)) + ")"

    return {
        "L_SHEET": poly(sheet),
        "L_FRINGE": poly(fringe),
        "S_SHEET": strip_poly(s_sheet),
        "S_FRINGE": strip_poly([a + max(b, 0.4) for a, b in zip(s_sheet, s_gap)]),
    }


def bites(rng: random.Random, count: int) -> list[float]:
    """Sparse uneven chunks along a tear: torn-out notches and flaps 2 to 5 px deep, 12 to 45 px
    wide, irregularly spaced, so no stretch of the edge reads as a smooth wave."""
    out = [0.0] * count
    i = rng.randint(3, 20)
    while i < count:
        width = rng.randint(4, 15)
        depth = rng.uniform(2.0, 5.0) * rng.choice((-1, 1, 1))
        peak = rng.uniform(0.2, 0.8)
        for k in range(width):
            t = k / max(width - 1, 1)
            rise = t / peak if t < peak else (1 - t) / (1 - peak)
            if i + k < count:
                out[i + k] += depth * rise ** rng.uniform(0.6, 1.4)
        i += width + rng.randint(6, 40)
    return out


def e_shapes() -> dict[str, str]:
    """E's tear: D's recipe with more mid and fine detail plus bites, on both legs of the L."""
    recipe = [(220, 2.2), (70, 2.0), (23, 1.6), (8, 1.1), (4, 0.6)]
    rng = random.Random(SEED + 11)
    line = l_centre_line()
    sheet = [a + b for a, b in zip(along(rng, len(line), 0.0, recipe, 0.6), bites(rng, len(line)))]
    gap = along(rng, len(line), 1.6, [(15, 0.9), (5, 0.5)], 0.4)

    def poly(offsets: list[float]) -> str:
        return "polygon(0 0," + f"{FAR}px 0," + ",".join(displaced(line, offsets)) + f",0 {EDGE_HEIGHT}px)"

    strip = [(x, y, nx, ny) for x, y, nx, ny in line if ny == 1.0]
    strip_line = strip + [(x, TOP_H + D_BASE, 0.0, 1.0) for x in range(int(strip[-1][0]) - EDGE_STEP, -EDGE_STEP * 2, -EDGE_STEP)]
    srng = random.Random(SEED + 12)
    s_sheet = [a + b for a, b in zip(along(srng, len(strip_line), 0.0, recipe, 0.6), bites(srng, len(strip_line)))]
    s_gap = along(srng, len(strip_line), 1.6, [(15, 0.9), (5, 0.5)], 0.4)

    def strip_poly(offsets: list[float]) -> str:
        return "polygon(0 0," + f"{FAR}px 0," + ",".join(displaced(strip_line, offsets)) + ")"

    # The page side of the same tear (G: the parchment page lies on the leather cover).
    def page_poly(points: list[str], last_x: str) -> str:
        return "polygon(" + ",".join(points) + f",{last_x} {EDGE_HEIGHT}px,{FAR}px {EDGE_HEIGHT}px)"

    return {
        "E_L_PAGE": page_poly(displaced(line, sheet), f"{NAV_W}px"),
        "E_S_PAGE": page_poly(displaced(strip_line, s_sheet), "-40px"),
        "E_L_SHEET": poly(sheet),
        "E_L_FRINGE": poly([a + max(b, 0.4) for a, b in zip(sheet, gap)]),
        "E_S_SHEET": strip_poly(s_sheet),
        "E_S_FRINGE": strip_poly([a + max(b, 0.4) for a, b in zip(s_sheet, s_gap)]),
    }



# ------------------------------------------------------------------ E: the bar's own icons
UI_ICON_DIR = HERE.parents[2] / "assets" / "icons" / "ui"


def owner_icon(name: str) -> str:
    """The owner's traced icon (design/assets/icons/ui/<name>.svg), one filled currentColor path on
    its own square viewBox, sized to the bar's icon box; its art is centred in that square."""
    src = (UI_ICON_DIR / f"{name}.svg").read_text()
    box = re.search(r'viewBox="([^"]+)"', src)
    body = re.search(r"<svg[^>]*>(.*)</svg>", src, flags=re.S)
    if box is None or body is None:
        sys.exit(f"{name}.svg: no viewBox or body")
    return (
        f'<svg class="e-icon" width="{{size}}" height="{{size}}" viewBox="{box.group(1)}" fill="currentColor" '
        f'aria-hidden="true" data-icon="{name}">{body.group(1).strip()}</svg>'
    )


ICON_E_MAIL = owner_icon("envelope")
ICON_E_BELL = owner_icon("bell")


def e_icon(template: str, size: int, uid: str) -> str:
    return template.replace("{size}", str(size)).replace("{uid}", uid)


# ------------------------------------------------------------------ paper grain
def noise_svg(freq: str, octaves: int, rgb: tuple[float, float, float], gain: float, bias: float, size: int) -> str:
    r, g, b = rgb
    svg = (
        f"<svg xmlns='http://www.w3.org/2000/svg' width='{size}' height='{size}'>"
        f"<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='{freq}' numOctaves='{octaves}' "
        f"seed='7' stitchTiles='stitch'/>"
        f"<feColorMatrix values='0 0 0 0 {r} 0 0 0 0 {g} 0 0 0 0 {b} {gain} 0 0 0 {bias}'/></filter>"
        f"<rect width='100%' height='100%' filter='url(%23n)'/></svg>"
    )
    return 'url("data:image/svg+xml;utf8,' + svg.replace('"', "'") + '")'


GRAIN_DARK = noise_svg(".9", 3, (0.32, 0.22, 0.12), 0.4, -0.17, 220)
MOTTLE_DARK = noise_svg(".004 .03", 2, (0.45, 0.33, 0.18), 0.22, -0.09, 640)
GRAIN_LIGHT = noise_svg(".9", 3, (0.95, 0.88, 0.75), 0.35, -0.13, 220)
MOTTLE_LIGHT = noise_svg(".006 .02", 3, (0.0, 0.0, 0.0), 0.7, -0.28, 640)
INK_STROKE = (
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 6' "
    "preserveAspectRatio='none'><path d='M0.5 3.4C14 2.1 31 2.8 49 2.5S83 1.7 99.5 2.4L98.6 4.1C81 4.7 "
    "63 4.0 44 4.5S12 5.1 1.2 4.6Z'/></svg>\")"
)

# ------------------------------------------------------------------ the directions
CSS = """
/* ===== Torn-nav review mock: overrides on the site's own shell (unlayered, so they win). ===== */
.paper { display: none; }
html[data-dir] .paper {
  display: block; position: absolute; top: 0; left: 0; right: -__OVER__px; height: 100%;
  z-index: -1; pointer-events: none; filter: var(--paper-shadow);
}
html[data-dir] .paper > i { position: absolute; inset: 0; display: block; }
html[data-dir] .paper-fringe { clip-path: __FRINGE__; background: var(--paper-fringe); }
html[data-dir] .paper-sheet { clip-path: __SHEET__; background: var(--paper-grain), var(--paper-mottle), var(--paper); }
html[data-dir] .paper-scorch { clip-path: __SCORCH__; background: var(--paper-scorch, transparent); }

html[data-dir] .side { background: none; border-right: 0; overflow: visible; color: var(--ink); box-shadow: none; }
html[data-dir] .side-top { border-bottom: 1px solid var(--ink-rule); }
html[data-dir] .brand, html[data-dir] .brand-name, html[data-dir] .side-close { color: var(--ink); }
html[data-dir] .grp { padding-top: 14px; }
html[data-dir] .grp-h {
  display: flex; align-items: center; gap: 10px; padding: 0 10px 6px;
  font: 600 14px/16px var(--font-body); font-variant-caps: small-caps; letter-spacing: .07em;
  color: var(--ink-muted);
}
html[data-dir] .grp-h::after { content: ''; flex: 1; height: 1px; background: var(--ink-rule); }
html[data-dir] .door { color: var(--ink); isolation: isolate; }
html[data-dir] .door > svg { opacity: 1; }
html[data-dir] .door:hover { background: var(--ink-hover); color: var(--ink); }
html[data-dir] .door:focus-visible { outline-color: var(--ink); }
html[data-dir] .nav-support { background: var(--ink-hover); box-shadow: inset 0 0 0 1px var(--ink-rule); color: var(--ink); }
html[data-dir] .nav-support:hover { background: var(--ink-hover); }
html[data-dir] .nav-support-line { color: var(--ink-muted); }
html[data-dir] .nav-support-meter { background: var(--ink-rule); }
html[data-dir] .nav-support-meter i { background: var(--mark); }

/* The bookmark ribbon (A, B): from the page's spine to a swallowtail past the label. */
html:is([data-dir=a], [data-dir=b], [data-dir=d], [data-dir=e]) .door[aria-current],
html:is([data-dir=a], [data-dir=b], [data-dir=d], [data-dir=e]) .door[aria-current]:hover { background: none; box-shadow: none; color: var(--mark-ink); }
html:is([data-dir=a], [data-dir=b], [data-dir=d], [data-dir=e]) .door[aria-current]::before {
  content: ''; position: absolute; z-index: -1; top: 3px; bottom: 3px; left: -10px; right: 12px;
  background: var(--mark);
  box-shadow: inset 0 -2px 0 rgb(0 0 0 / .2), inset 3px 0 0 rgb(0 0 0 / .22);
  clip-path: polygon(0 0, 100% 0, calc(100% - 11px) 50%, 100% 100%, 0 100%);
}

/* The inked underline (C): one hand stroke under the current door's label. */
html[data-dir=c] .door[aria-current], html[data-dir=c] .door[aria-current]:hover { background: none; box-shadow: none; color: var(--ink); }
html[data-dir=c] .door[aria-current] .door-label { position: relative; overflow: visible; }
html[data-dir=c] .door[aria-current] .door-label::after {
  content: ''; position: absolute; left: -3px; right: -6px; bottom: -6px; height: 5px;
  background: var(--mark); mask: __STROKE__ center / 100% 100% no-repeat;
}

/* A: cream page, the ground goes to deep leather so the page is the one light object. */
html[data-dir=a] {
  --paper: #ebe1cb; --paper-fringe: #f7f1e3; --ink: #24180e; --ink-muted: #5e4a36;
  --ink-rule: rgb(70 48 26 / .22); --ink-hover: rgb(90 60 25 / .08);
  --mark: #7b2219; --mark-ink: #f7eedb;
  --paper-grain: __GRAIN_DARK__; --paper-mottle: __MOTTLE_DARK__;
  --paper-shadow: drop-shadow(1px 0 0 rgb(60 40 20 / .35)) drop-shadow(3px 2px 6px rgb(0 0 0 / .55));
  --color-nav-bar: #08212b;
}
html[data-dir=a] body {
  background:
    linear-gradient(rgb(22 15 10 / .86), rgb(22 15 10 / .86)),
    var(--color-ground) var(--art-ground, none) 0 0 / var(--art-ground-size, auto) repeat;
}

/* B: the same page on today's tan ground, lifted by a brighter sheet and a deeper shadow. */
html[data-dir=b] {
  --paper: #f4eddc; --paper-fringe: #fffaf0; --ink: #24180e; --ink-muted: #5e4a36;
  --ink-rule: rgb(70 48 26 / .2); --ink-hover: rgb(90 60 25 / .07);
  --mark: #7b2219; --mark-ink: #f7eedb;
  --paper-grain: __GRAIN_DARK__; --paper-mottle: __MOTTLE_DARK__;
  --paper-shadow: drop-shadow(1px 0 0 rgb(60 40 20 / .45)) drop-shadow(8px 4px 14px rgb(0 0 0 / .62));
  --color-nav-bar: #08212b;
}

/* C: the nav stays dark, a leather-bound page with a scorched tear; the bar goes near black. */
html[data-dir=c] {
  --paper: #2a1b11; --paper-fringe: #0b0603; --paper-scorch: rgb(8 4 2 / .5);
  --ink: #f3eee2; --ink-muted: #c9b89c; --ink-rule: rgb(243 238 226 / .13); --ink-hover: rgb(255 240 220 / .06);
  --mark: #e8c96a; --mark-ink: #f3eee2;
  --paper-grain: __GRAIN_LIGHT__; --paper-mottle: __MOTTLE_LIGHT__;
  --paper-shadow: drop-shadow(3px 2px 6px rgb(0 0 0 / .6));
  --color-nav-bar: #08090a;
}
html[data-dir=c] .top { border-bottom-color: #000; }

/* D: one L-shaped page across the top bar and the nav, torn on its inner edges only. The ground is
   A's leather; the blue header band is dropped, so the page head sits on the leather. */
html:is([data-dir=d], [data-dir=e]) {
  --paper: #ebe1cb; --paper-fringe: #f7f1e3; --ink: #24180e; --ink-muted: #5e4a36;
  --ink-rule: rgb(70 48 26 / .24); --ink-hover: rgb(90 60 25 / .08);
  --mark: #7b2219; --mark-ink: #f7eedb;
  --paper-grain: __GRAIN_DARK__; --paper-mottle: __MOTTLE_DARK__;
  --paper-shadow: drop-shadow(0 1px 0 rgb(60 40 20 / .35)) drop-shadow(3px 3px 7px rgb(0 0 0 / .55));
  --color-nav-bar: var(--paper);
  --d-leather: linear-gradient(rgb(22 15 10 / .86), rgb(22 15 10 / .86)),
    var(--color-ground) var(--art-ground, none) 0 0 / var(--art-ground-size, auto) repeat;
}
.lpaper { display: none; }
html:is([data-dir=d], [data-dir=e]) .lpaper {
  display: block; position: fixed; inset: 0; z-index: 34; pointer-events: none; filter: var(--paper-shadow);
}
html:is([data-dir=d], [data-dir=e]) .lpaper > i { position: absolute; inset: 0; display: block; }
html:is([data-dir=d], [data-dir=e]) .lpaper-fringe { clip-path: __L_FRINGE__; background: var(--paper-fringe); }
html:is([data-dir=d], [data-dir=e]) .lpaper-sheet { clip-path: __L_SHEET__; background: var(--paper-grain), var(--paper-mottle), var(--paper); }
html:is([data-dir=d], [data-dir=e]) body, html:is([data-dir=d], [data-dir=e]) .ui-cbar { background: var(--d-leather); background-attachment: fixed; }
html:is([data-dir=d], [data-dir=e]) .ui-band:not(.ui-cbar) { background: none; }
html:is([data-dir=d], [data-dir=e]) .ui-band::before { display: none; }
html:is([data-dir=d], [data-dir=e]) .ui-band-end, html:is([data-dir=d], [data-dir=e]) .ui-cbar { border-bottom: 1px solid rgb(243 238 226 / .1); }
html:is([data-dir=d], [data-dir=e]) .side-top { border-bottom: 0; }
@media (min-width: 1024px) {
  html:is([data-dir=d], [data-dir=e]) .side .paper { display: none; }
}
html:is([data-dir=d], [data-dir=e]) .top { background: none; border-bottom: 0; color: var(--ink); }
html:is([data-dir=d], [data-dir=e]) .top-brand span { color: var(--ink); }
html:is([data-dir=d], [data-dir=e]) .top-vr { background: var(--ink-rule); }
html:is([data-dir=d], [data-dir=e]) .tb-btn { color: var(--ink); }
html:is([data-dir=d], [data-dir=e]) .tb-btn:hover, html:is([data-dir=d], [data-dir=e]) .tb-btn[aria-expanded=true] { background: var(--ink-hover); color: var(--ink); }
html:is([data-dir=d], [data-dir=e]) .tb-btn:focus-visible, html:is([data-dir=d], [data-dir=e]) .tb-boost:focus-visible { outline-color: var(--ink); }
html:is([data-dir=d], [data-dir=e]) .tb-pill { background: var(--mark); color: var(--mark-ink); box-shadow: 0 0 0 2px var(--paper); }
/* The search: a field pressed into the paper. */
html:is([data-dir=d], [data-dir=e]) .top .find input {
  background: rgb(90 60 25 / .07); color: var(--ink); border: 1px solid rgb(70 48 26 / .38);
  box-shadow: inset 0 1px 2px rgb(60 40 20 / .28);
}
html:is([data-dir=d], [data-dir=e]) .top .find input::placeholder { color: var(--ink-muted); opacity: 1; }
html:is([data-dir=d], [data-dir=e]) .top .find-box { color: var(--ink-muted); }
html:is([data-dir=d], [data-dir=e]) .top .find kbd { color: var(--ink-muted); border-color: rgb(70 48 26 / .38); background: none; }
/* Boost: a short tag of the bookmark ribbon. */
html:is([data-dir=d], [data-dir=e]) .tb-boost, html:is([data-dir=d], [data-dir=e]) .tb-boost:hover, html:is([data-dir=d], [data-dir=e]) .tb-boost[aria-expanded=true] {
  background: var(--mark); color: var(--mark-ink); border: 0; border-radius: 0; padding-right: 22px; filter: none;
  box-shadow: inset 0 -2px 0 rgb(0 0 0 / .2);
  clip-path: polygon(0 0, 100% 0, calc(100% - 9px) 50%, 100% 100%, 0 100%);
}
/* The account: ink on the paper. */
html:is([data-dir=d], [data-dir=e]) .csel-btn { background: none; color: var(--ink); }
html:is([data-dir=d], [data-dir=e]) .csel-btn:hover { background: var(--ink-hover); }
html:is([data-dir=d], [data-dir=e]) .csel-name, html:is([data-dir=d], [data-dir=e]) .csel-name-bar { color: var(--ink) !important; }
html:is([data-dir=d], [data-dir=e]) .csel-sub, html:is([data-dir=d], [data-dir=e]) .csel-sub-short, html:is([data-dir=d], [data-dir=e]) .csel-chev, html:is([data-dir=d], [data-dir=e]) .csel-btn > svg { color: var(--ink-muted); }
@media (max-width: 1023px) {
  html:is([data-dir=d], [data-dir=e]) .lpaper-fringe { clip-path: __S_FRINGE__; }
  html:is([data-dir=d], [data-dir=e]) .lpaper-sheet { clip-path: __S_SHEET__; }
}

/* E: D plus a warmer leather ground (the site's painted earth darkened toward leather), panels one
   step darker with a tooled rule, one accent family (ribbon red for "you are here", gold for links,
   class colours muted on the DPS bars), a rougher top tear, a wax-red Boost and the bar's own icons. */
html[data-dir=e] {
  --e-mark: #e0533c;            /* you are here on the leather: tab underline, row edge */
  --e-ribbon: #9e2a1e;          /* the nav ribbon and the badges on the paper */
  --e-wax: #5b1610;             /* Boost: deep sealing wax */
  --e-panel: #20160e;
  --e-tool: rgb(222 190 140 / .2);
  --mark: var(--e-ribbon);
  --color-accent: var(--e-mark);
  --color-selected: rgb(224 83 60 / .09);
  --color-selected-mark: var(--e-mark);
  --shadow-selected-underline: inset 0 -3px 0 var(--e-mark);
  --shadow-selected-bar: inset 3px 0 0 var(--e-mark);
  --color-line: rgb(214 186 140 / .16);
  --color-line-soft: rgb(214 186 140 / .09);
  --color-raised: var(--e-panel);
  --color-panel-edge: transparent;
  --d-leather: linear-gradient(rgb(44 27 15 / .76), rgb(44 27 15 / .76)),
    var(--color-ground) var(--art-ground, none) 0 0 / var(--art-ground-size, auto) repeat;
}
html[data-dir=e] .lpaper-fringe { clip-path: __E_L_FRINGE__; }
html[data-dir=e] .lpaper-sheet { clip-path: __E_L_SHEET__; }
@media (max-width: 1023px) {
  html[data-dir=e] .lpaper-fringe { clip-path: __E_S_FRINGE__; }
  html[data-dir=e] .lpaper-sheet { clip-path: __E_S_SHEET__; }
}
html[data-dir=e] .ui-band-end, html[data-dir=e] .ui-cbar { border-bottom-color: var(--color-line); }
html[data-dir=e] .tb-pill { background: var(--e-ribbon); color: #fff; }
/* E's badges sit off the art: 14 px, centred on the 21 px icon box's top-right corner, cut out of
   the paper by a 2 px ring (the site's own position, top 2 / left 20, covers the seal and the handle). */
html[data-dir=e] .top .tb-pill, .mock-icons-sheet .tb-pill {
  top: calc(50% - 10.5px - 7px); left: calc(50% + 10.5px - 7px); right: auto;
  min-width: 14px; height: 14px; padding: 0 3px; border-radius: 7px;
  display: inline-grid; place-items: center; font: 700 10px/14px var(--font-body);
  box-shadow: 0 0 0 2px var(--paper, #ebe1cb);
}
html[data-dir=e] .tb-boost, html[data-dir=e] .tb-boost:hover, html[data-dir=e] .tb-boost[aria-expanded=true] { background: var(--e-wax); }
/* The bar's own icons replace the shared envelope and bell. */
.e-icon { display: none; }
html[data-dir=e] .e-icon { display: block; }
html[data-dir=e] :is([data-testid=topbar-messages], [data-testid=topbar-bell]) > svg:not(.e-icon) { display: none; }
/* Panels of the book: darker leather, small corners, a tooled rule inset 3 px. */
html[data-dir=e] .ui-surface {
  border: 1px solid #0e0804; border-radius: 3px; background: var(--e-panel); box-shadow: 0 1px 0 rgb(255 235 200 / .05);
}
html[data-dir=e] .ui-surface::after {
  content: ''; position: absolute; inset: 3px; z-index: 2; pointer-events: none;
  border: 1px solid var(--e-tool); border-radius: 1px;
}
html[data-dir=e] .ui-rank-row { border-bottom-color: var(--color-line-soft); }
html[data-dir=e] .ui-rank-group { border-top-color: var(--color-line); }
/* The lead panel: the site's frame language (panel.css .ui-framed, FrameCorners) on the spec card. */
.e-only { display: none; }
html[data-dir=e] .e-lead { padding: 24px 40px; }
html[data-dir=e] .e-lead::after { inset: 6px; border-color: rgb(243 238 226 / .34); }
html[data-dir=e] .e-lead .ui-frame-corner.e-only { display: block; width: 44px; height: 44px; opacity: .8; z-index: 3; }
/* DPS bars: each row's class colour, muted into the panel. */
html[data-dir=e] .ui-rr-bar .ui-meter > i { background: color-mix(in srgb, var(--rr-tone) 58%, var(--e-panel)); }
html[data-dir=e] .ui-rr-bar .ui-meter { background: rgb(214 186 140 / .08); }
/* The icon sheet (review only). */
.mock-icons { position: fixed; inset: 0; z-index: 900; display: grid; place-items: center; background: #0d0907; }
.mock-icons[hidden] { display: none; }
.mock-icons-sheet {
  display: grid; grid-template-columns: auto 64px 64px 104px 104px 190px; align-items: center; justify-items: center; gap: 14px 6px;
  padding: 28px 36px; background: #ebe1cb; color: #24180e; font: 600 13px var(--font-body); border-radius: 2px;
}
.mock-icons-sheet span { justify-self: start; padding-right: 14px; }
.mock-icons-sheet .tb-btn { color: #24180e; }
.mock-icons-sheet .tb-pill { background: #9e2a1e; color: #fff; box-shadow: 0 0 0 2px #ebe1cb; }

/* E's blend (owner 2026-12-08, revised): the paper stays clean parchment to its crisp torn edge; the
   softening lives inside the dark view, as a shadow the paper casts 16 to 40 px into it along the
   tear (top and left), with a faint warm light on the leather just past that shadow. E+ and E- scale
   the inner treatment only. */
html[data-dir=e] { --paper-shadow: none; --shade-alpha: .6; --shade-blur: 11px; --glow-alpha: .14; --glow-blur: 44px; }
html[data-dir=e][data-blend=plus] { --shade-alpha: .8; --shade-blur: 15px; --glow-alpha: .22; --glow-blur: 54px; }
html[data-dir=e][data-blend=minus] { --shade-alpha: .4; --shade-blur: 8px; --glow-alpha: .08; --glow-blur: 36px; }
.lglow, .lshade { display: none; }
html[data-dir=e] :is(.lglow, .lshade) {
  display: block; position: fixed; inset: 0; z-index: 33; pointer-events: none;
}
html[data-dir=e] .lglow { filter: blur(var(--glow-blur)); opacity: var(--glow-alpha); }
html[data-dir=e] .lshade { filter: blur(var(--shade-blur)); opacity: var(--shade-alpha); }
html[data-dir=e] :is(.lglow, .lshade) i { position: absolute; inset: 0; display: block; clip-path: __E_L_SHEET__; }
html[data-dir=e] .lglow i { background: #e6c08a; }
html[data-dir=e] .lshade i { background: #080402; transform: translate(2px, 3px); }
@media (max-width: 1023px) {
  html[data-dir=e] :is(.lglow, .lshade) i { clip-path: __E_S_SHEET__; }
}

/* ===== The review switcher (not part of the design). ===== */
.mock-switch {
  position: fixed; right: 16px; bottom: 16px; z-index: 1000; display: flex; flex-direction: column; gap: 6px;
  padding: 10px 12px; border: 1px solid #3d342d; border-radius: 6px; background: #100a06;
  font: 400 12px/16px var(--font-body); color: #e3dfd9; box-shadow: 0 6px 18px rgb(0 0 0 / .5);
}
.mock-switch-row { display: flex; gap: 4px; }
.mock-switch button {
  min-width: 34px; height: 28px; padding: 0 8px; border: 1px solid #3d342d; border-radius: 4px;
  background: #170e09; color: #e3dfd9; font: 600 12px var(--font-body); cursor: pointer;
}
.mock-switch button[aria-pressed=true] { background: #e3dfd9; color: #100a06; border-color: #e3dfd9; }
.mock-switch-note { max-width: 260px; color: #b9b3ac; }
.mock-switch kbd { font: 500 11px var(--font-mono); color: #8b8784; }
.mock-phone { position: fixed; inset: 0; z-index: 900; display: flex; gap: 40px; align-items: center; justify-content: center; background: #0d0907; }
.mock-phone[hidden] { display: none; }
.mock-phone iframe { width: 390px; height: 844px; border: 1px solid #3d342d; border-radius: 10px; background: #100a06; }
.mock-full iframe { width: 100vw; height: 100vh; border: 0; border-radius: 0; }
"""

SWITCHER = """
<div class="mock-phone" hidden data-mock-phone="f-phone"><iframe title="F, phone, 390 wide, menu closed" data-frame="closed" srcdoc="__PHONE_F_CLOSED__"></iframe><iframe title="F, phone, 390 wide, menu open" data-frame="open" srcdoc="__PHONE_F__"></iframe></div>
<div class="mock-phone mock-full" hidden data-mock-phone="f-bis"><iframe title="F on Best in slot" srcdoc="__BIS_F__"></iframe></div>
<div class="mock-phone" hidden data-mock-phone="g-phone"><iframe title="G, phone, 390 wide, menu closed" data-frame="closed" srcdoc="__PHONE_G_CLOSED__"></iframe><iframe title="G, phone, 390 wide, menu open" data-frame="open" srcdoc="__PHONE_G__"></iframe></div>
<div class="mock-phone mock-full" hidden data-mock-phone="g-bis"><iframe title="G on Best in slot" srcdoc="__BIS_G__"></iframe></div>
<div class="mock-phone mock-full" hidden data-mock-phone="f-bis-old-doll"><iframe title="F on Best in slot, today's paperdoll art" srcdoc="__BIS_F_OLD__"></iframe></div>
<div class="mock-phone" hidden data-mock-phone="e-phone"><iframe title="E, phone, 390 wide, menu closed" data-frame="closed" srcdoc="__PHONE_E_CLOSED__"></iframe><iframe title="E, phone, 390 wide, menu open" data-frame="open" srcdoc="__PHONE_E__"></iframe></div>
__ICONS__
<div class="mock-phone" hidden data-mock-phone="d-phone"><iframe title="D, phone, 390 wide, menu closed" data-frame="closed" srcdoc="__PHONE_D_CLOSED__"></iframe><iframe title="D, phone, 390 wide, menu open" data-frame="open" srcdoc="__PHONE_D__"></iframe></div>
<div class="mock-phone" hidden data-mock-phone="a-phone"><iframe title="A, phone, 390 wide, menu open" srcdoc="__PHONE_A__"></iframe></div>
<div class="mock-switch" role="group" aria-label="Directions">
  <div class="mock-switch-row">
    <button type="button" data-set="f">F</button><button type="button" data-set="f2">F2</button><button type="button" data-set="f-phone">F phone</button><button type="button" data-set="f-bis">F on BiS</button><button type="button" data-set="f-bis-old-doll">BiS old doll</button><button type="button" data-set="logo">Logo</button>
  </div>
  <div class="mock-switch-row">
    <button type="button" data-set="f-real-plus">F real+</button><button type="button" data-set="f-drawn">F drawn</button><button type="button" data-set="home">Home hero</button>
    <button type="button" data-set="f-lit">F-lit</button><button type="button" data-set="f-paper">F-paper</button>
  </div>
  <div class="mock-switch-row">
    <button type="button" data-set="g">G</button><button type="button" data-set="g2">G2</button><button type="button" data-set="g-phone">G phone</button><button type="button" data-set="g-bis">G on BiS</button>
  </div>
  <div class="mock-switch-row">
    <button type="button" data-set="e">E</button><button type="button" data-set="d">D</button><button type="button" data-set="a">A</button>
    <button type="button" data-set="b">B</button><button type="button" data-set="c">C</button>
  </div>
  <div class="mock-switch-row">
    <button type="button" data-set="e-plus">E+</button><button type="button" data-set="e-minus">E-</button>
    <button type="button" data-set="e-phone">E phone</button><button type="button" data-set="icons">E icons</button>
    <button type="button" data-set="d-phone">D phone</button><button type="button" data-set="a-phone">A phone</button>
  </div>
  <div class="mock-switch-note" data-note></div>
  <div><kbd>1 2 3 4 5 6 7 8</kbd> F, E, D, A, B, C, F phone, E phone</div>
</div>
<script>
(() => {
  const NOTES = {
    f: 'F (default), bookplate frame, with the owner\\'s art: parchment, deckle fibres, desk and panel leather at about 40% strength, the oxblood seal. E with the content as objects of the book: turned-leather panels with scooped tooled corners, metal drop caps, engraved bars, a bookmark on your row, a hero for your spec.',
    f2: 'F2. F with rounded tooling: the same rolled leather edge, the rule on a rounded corner with a fine stitch inside it, no ornaments.',
    'f-phone': 'F at 390 wide: left, menu closed; right, the menu open as the torn page.',
    'f-bis': 'F on a second page, Best in slot: the same panels and rows, the paperdoll retoned warm (an approximation of the existing art, not new art).',
    g: 'G, the inverted book: a tooled-leather cover as nav and top bar, gilt stamped; the content a parchment page with the deckle on its edge. Class names in their real colours on parchment.',
    g2: 'G2: G with each class name on a small ink chip, so the real class colours keep their contrast.',
    'g-phone': 'G at 390 wide: left, menu closed; right, the menu open.',
    'g-bis': 'G on Best in slot: the paperdoll as a framed dark plate on the page; the game tooltip stays dark.',
    'f-real-plus': 'F real+: the owner\\'s art at full strength (folds kept, full contrast), to show the range.',
    'f-drawn': 'F drawn: the procedural stand-ins (paper grain, leather, tear fringe, recoloured logo) before the real art.',
    'f-lit': 'F-lit (chosen 2026-12-08): a near-black desk under a warm lamp, top-lit panels with a gilt hairline and a tight shadow.',
    'f-paper': 'F-paper: F-lit plus parchment in the content: the table header strip, tier index tabs, the spec nameplate.',
    home: 'Home hero: the hero plate tipped onto the leather on a thin parchment mat, the title over its calm left side.',
    logo: 'The LX logo in four enamels, recoloured from the existing art (ring and lettering untouched): A today, B oxblood, C dark umber, D verdigris. Nav size on the paper, 2x, app icon on the leather, and in place in the F header.',
    'f-bis-old-doll': 'F on Best in slot with today\\'s paperdoll art (teal mist, teal LX seal), for comparison.',
    e: 'E. D with a warmer leather ground, one red and gold accent family, tooled panels, a rougher tear, wax Boost and its own bar icons.',
    'e-phone': 'E at 390 wide: left, the torn bar strip with the menu button; right, the menu open as the torn page.',
    'e-plus': 'E+, the stronger blend: deeper edge toning, wider shadow and more light on the leather.',
    'e-minus': 'E-, the lighter blend: faint edge toning, a tighter shadow, barely any light on the leather.',
    icons: 'E bar icons on paper: 16 and 20 px, then 3x, then in the bar at 3x with their badges.',
    d: 'D. One torn page across the top bar and the nav, page head on the leather.',
    a: 'A. Cream torn page as the nav, dark leather ground, ribbon marks the page.',
    b: 'B. Same page on today\\'s tan ground, brighter sheet, deeper shadow.',
    c: 'C. Dark leather page with a scorched tear, near-black top bar.',
    'd-phone': 'D at 390 wide: left, the torn bar strip with the menu button; right, the menu open as the torn page.',
    'a-phone': 'A at 390 wide: the menu sheet over the dark ground.',
  };
  const KEYS = ['f', 'e', 'd', 'a', 'b', 'c', 'f-phone', 'e-phone'];
  const ALIASES = { phone: 'a-phone' };
  const root = document.documentElement;
  const note = document.querySelector('[data-note]');
  const set = (wanted) => {
    let state = ALIASES[wanted] ?? wanted;
    if (!(state in NOTES)) state = 'f';
    const phone = state.endsWith('-phone');
    const blend = { 'e-plus': 'plus', 'e-minus': 'minus' }[state];
    if (blend) root.dataset.blend = blend; else delete root.dataset.blend;
    const f = ['f', 'f2', 'logo', 'f-real-plus', 'f-drawn', 'home', 'g', 'g2', 'f-lit', 'f-paper'].includes(state);
    const lit = { 'f-lit': '', 'f-paper': 'paper' }[state];
    if (lit !== undefined) root.dataset.lit = lit; else delete root.dataset.lit;
    const art = { 'f-real-plus': 'plus', 'f-drawn': 'drawn' }[state];
    if (art) root.dataset.art = art; else delete root.dataset.art;
    if (state === 'home') root.dataset.home = ''; else delete root.dataset.home;
    const g = { g: '', g2: '2' }[state];
    if (g !== undefined) root.dataset.g = g; else delete root.dataset.g;
    if (f) root.dataset.f = ''; else delete root.dataset.f;
    if (state === 'f2') root.dataset.frame = 'f2'; else delete root.dataset.frame;
    root.dataset.dir = phone ? state.slice(0, 1) : state === 'icons' || blend || f || state.startsWith('f-bis') || state === 'g-bis' ? 'e' : state;
    document.querySelectorAll('[data-mock-phone]').forEach((s) => (s.hidden = s.dataset.mockPhone !== state));
    document.querySelector('[data-mock-icons]').hidden = state !== 'icons';
    document.querySelector('[data-mock-logo]').hidden = state !== 'logo';
    note.textContent = NOTES[state];
    document.querySelectorAll('[data-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === state)));
    history.replaceState(null, '', '#' + state);
  };
  document.querySelectorAll('[data-set]').forEach((b) => b.addEventListener('click', () => set(b.dataset.set)));
  addEventListener('keydown', (e) => {
    const i = ['1', '2', '3', '4', '5', '6', '7', '8'].indexOf(e.key);
    if (i >= 0 && !e.metaKey && !e.ctrlKey) set(KEYS[i]);
  });
  addEventListener('hashchange', () => set(location.hash.slice(1)));
  set(location.hash.slice(1));
})();
</script>
"""

LPAPER = (
    '<div class="lglow" aria-hidden="true"><i></i></div><div class="lshade" aria-hidden="true"><i></i></div>'
    '<div class="lpaper" aria-hidden="true"><i class="lpaper-fringe"></i><i class="lpaper-sheet"></i></div>'
    '<div class="gshade" aria-hidden="true"><i></i></div><div class="gtool" aria-hidden="true"></div>'
)
PAPER = '<div class="paper" aria-hidden="true"><i class="paper-fringe"></i><i class="paper-sheet"></i><i class="paper-scorch"></i></div>'


def icon_sheet() -> str:
    cols = ["16", "20", "48, 16 at 3x", "60, 20 at 3x", "In the bar, 3x"]
    cells = ["<span></span>"] + [f"<b>{c}</b>" for c in cols]
    for label, icon, count in (("Mail", ICON_E_MAIL, "1"), ("Notifications", ICON_E_BELL, "4")):
        uid = label.lower()
        cells.append(f"<span>{label}</span>")
        cells += [e_icon(icon, size, f"{uid}{size}").replace('class="e-icon"', 'class="e-icon-sheet"') for size in (16, 20, 48, 60)]
        bar = (
            f'<div style="transform: scale(3); transform-origin: center; margin: 46px 0"><span class="tb-slot">'
            f'<span class="tb-btn">{e_icon(icon, 21, uid + "bar").replace("class=\"e-icon\"", "")}'
            f'<span class="bar-pill tb-pill">{count}</span></span></span></div>'
        )
        cells.append(bar)
    return (
        '<div class="mock-icons" hidden data-mock-icons><div class="mock-icons-sheet" role="img" '
        'aria-label="E bar icons on paper at 16, 20 and 3x">' + "".join(cells) + "</div></div>"
    )


def build_css() -> str:
    css = (CSS + g_css(ASSET_DIR)).replace("__OVER__", str(PAPER_OVERHANG))
    for key, value in {**tear_shapes(), **l_shapes(), **e_shapes()}.items():
        css = css.replace(f"__{key}__", value)
    for key, value in {
        "GRAIN_DARK": GRAIN_DARK,
        "MOTTLE_DARK": MOTTLE_DARK,
        "GRAIN_LIGHT": GRAIN_LIGHT,
        "MOTTLE_LIGHT": MOTTLE_LIGHT,
        "STROKE": INK_STROKE,
    }.items():
        css = css.replace(f"__{key}__", value)
    return css + f_css() + logo_css(ASSET_DIR) + LOGO_SHEET_CSS + real_css(ASSET_DIR) + HOME_CSS + lit_css()


# ------------------------------------------------------------------ the captured page
ASSET_RE = re.compile(r"""(["'(]|&quot;)/((?:%s)/[^"')\s?#&]+)""" % "|".join(ASSET_ROOTS))


FRAME_CORNERS_SRC = HERE.parents[3] / "web" / "src" / "components" / "ui" / "FrameCorners.svelte"
LEAD_CARD = re.compile(r'(<div data-signed-in-only=""[^>]*>(?:<!--\[-->)?<div class="ui-plate ui-surface)([^"]*)(" data-region="plate">)')


def frame_corners() -> str:
    """The site's own corner ornament (FrameCorners.svelte), mirrored per corner by panel.css."""
    path = re.search(r"const PATH =\s*'([^']+)'", FRAME_CORNERS_SRC.read_text())
    if path is None:
        sys.exit("FrameCorners.svelte: PATH not found")
    return "".join(
        f'<svg class="ui-frame-corner e-only" data-corner="{c}" viewBox="0 0 1761 1761" aria-hidden="true">'
        f'<path fill="currentColor" fill-rule="evenodd" d="{path.group(1)}"/></svg>'
        for c in ("tl", "tr", "br", "bl")
    )


def e_markup(doc: str, tier_page: bool) -> str:
    """E's additions, inert in the other directions: the lead frame and the bar's own icons."""
    doc, n = LEAD_CARD.subn(lambda m: f"{m.group(1)}{m.group(2)} e-lead{m.group(3)}{frame_corners()}", doc)
    if n == 0 and tier_page:
        sys.exit("the spec card was not found in the capture")
    for testid, icon, uid in (("topbar-messages", ICON_E_MAIL, "bar"), ("topbar-bell", ICON_E_BELL, "bar")):
        doc = re.sub(rf'(<button[^>]*data-testid="{testid}"[^>]*>)', lambda m: m.group(1) + e_icon(icon, 21, uid), doc, count=1)
    return doc


def clean(doc: str, used: set[str], tier_page: bool = True) -> str:
    doc = re.sub(r"<script\b[^>]*>.*?</script>", "", doc, flags=re.S)
    doc = re.sub(r'<link rel="(?:modulepreload|preload|icon|apple-touch-icon|canonical)"[^>]*>', "", doc)
    doc = doc.replace("http://localhost:4399", "")

    def asset(m: re.Match) -> str:
        used.add(m.group(2))
        return f"{m.group(1)}{ASSET_DIR}/{m.group(2)}"

    doc = ASSET_RE.sub(asset, doc)
    doc = re.sub(r'(<a\b[^>]*?\bhref=")[/?][^"]*"', r'\1#"', doc)
    doc = re.sub(r'(<aside id="site-nav"[^>]*>)', r"\1" + PAPER, doc, count=1)
    doc = re.sub(r"(<body\b[^>]*>)", r"\1" + LPAPER, doc, count=1)
    doc = e_markup(doc, tier_page)
    if tier_page:
        doc = follow_character_faction(doc)  # the character is a Night Elf: Alliance
    doc = f_markup(doc, used, tier_page)
    title = "Tier list at 60" if tier_page else "Best in slot"
    doc = re.sub(r"<title>.*?</title>", f"<title>Torn nav review: {title}</title>", doc, flags=re.S)
    return doc


def inject(doc: str, css: str, tail: str, extra_html_attrs: str) -> str:
    doc = doc.replace("</head>", f"<style>{css}</style></head>", 1)
    doc = re.sub(r"<html\b", f"<html {extra_html_attrs}", doc, count=1)
    return doc.replace("</body>", tail + "</body>", 1)


def asset_source(rel: str) -> Path:
    if rel.startswith(UNGILT):
        return HERE / "ungilt" / rel.removeprefix(UNGILT)
    if rel.startswith(BOOST_BUILT):
        return BOOST_V2 / rel.removeprefix(BOOST_BUILT)
    return DIST / rel


def copy_assets(used: set[str]) -> None:
    target = HERE / ASSET_DIR
    if target.exists():
        shutil.rmtree(target)
    for rel in sorted(used):
        src = asset_source(rel)
        if not src.is_file():
            sys.exit(f"missing asset in web/dist: {rel} (run npm run build in web first)")
        dst = target / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)


def closed_menu(phone: str) -> str:
    return phone.replace(' data-nav-open=""', "", 1).replace(
        'aria-label="Menu" aria-expanded="true"', 'aria-label="Menu" aria-expanded="false"', 1
    )


def full_tail(css: str, bis: str, phone: str) -> str:
    """Every direction (A to G and the comparisons), for --all."""
    attrs = {"a": 'data-dir="a"', "d": 'data-dir="d"', "e": 'data-dir="e"', "f": 'data-dir="e" data-f=""',
             "g": 'data-dir="e" data-f="" data-g=""'}
    tail = SWITCHER.replace("__ICONS__", icon_sheet() + logo_sheet(ASSET_DIR))
    tail = tail.replace("__BIS_F__", html.escape(inject(bis, css, "", attrs["f"]), quote=True))
    tail = tail.replace("__BIS_G__", html.escape(inject(bis, css, "", attrs["g"]), quote=True))
    tail = tail.replace("__BIS_F_OLD__", html.escape(inject(bis, css, "", attrs["f"] + ' data-doll="old"'), quote=True))
    for direction in ("a", "d", "e", "f", "g"):
        tail = tail.replace(f"__PHONE_{direction.upper()}__", html.escape(inject(phone, css, "", attrs[direction]), quote=True))
    for direction in ("d", "e", "f", "g"):
        closed = inject(closed_menu(phone), css, "", attrs[direction])
        tail = tail.replace(f"__PHONE_{direction.upper()}_CLOSED__", html.escape(closed, quote=True))
    return tail


def kept_tail(css: str, bis: str, phone: str) -> str:
    """The states under review only (review.STATES)."""
    docs = {}
    for variant, attrs in REVIEW_ATTRS.items():
        docs[f"bis-{variant}"] = inject(bis, css, "", attrs)
        docs[f"phone-{variant}-open"] = inject(phone, css, "", attrs)
        docs[f"phone-{variant}-closed"] = inject(closed_menu(phone), css, "", attrs)
    return review_tail(docs)


def main() -> None:
    args = [a for a in sys.argv[1:] if a != "--all"]
    if len(args) != 1:
        sys.exit(__doc__)
    everything = "--all" in sys.argv
    captures = Path(args[0])
    css = build_css() if everything else prune_css(build_css())
    used: set[str] = set()
    desk = clean((captures / "dom-desk.html").read_text(), used)
    phone = clean((captures / "dom-phone.html").read_text(), used)
    bis = clean((captures / "dom-bis.html").read_text(), used, tier_page=False)
    if everything:
        desk = home_markup(desk, ASSET_DIR)
    else:
        data = json.loads(HOME_DATA.read_text())
        desk, phone, bis = (small_seals(strip_dropped_markup(d)) for d in (desk, phone, bis))
        desk = home2_markup(page_fixes(desk, True), faction_rows(desk, data["faction"]), data, used)
        phone = page_fixes(phone, True)
        bis = bis_fixes(page_fixes(bis, False), data, used)
        used |= boost_assets()
        css += BOOSTS_CSS + HOME2_CSS + FIXES_CSS
    tail = (full_tail if everything else kept_tail)(css, bis, phone)
    page = inject(desk, css, tail, 'data-dir="e" data-f=""' if everything else REVIEW_ATTRS["f"])
    (HERE / "index.html").write_text(page)
    copy_assets(used)
    write_real_art(HERE / ASSET_DIR, write_warm_doll(DIST, HERE / ASSET_DIR))
    write_logo_variants(DIST, HERE / ASSET_DIR)
    if not everything:
        remove_unused(HERE / ASSET_DIR)
    print(f"index.html {len(page) // 1024} KB, {len(used)} assets, {'every direction' if everything else 'review states'}")


if __name__ == "__main__":
    main()
