# The torn-page book: site-wide experience spec

Date: 2026-12-08. Author: ux-designer. Status: the design is chosen by the owner and is not reopened here. This spec writes it down so lanes can build every page from it.

Sources of truth, in order of authority:

1. The token sheet: `design/mocks/web/torn-nav/README.md`, section "F-lit tokens". Every value below is copied from it unless the row says **derived** or **changed**.
2. The mock files that generate the sheet: `lit_content.py` (ribbon stacks SILK and FOLD, row ribbon, F-lit panel), `f_content.py` (bookplate path, fleuron, buttons, tier plates, rows, bars), `fixes.py` (focus, you marker, share bars, hit to cap, Where to go table), `home_content.py`, `build.py` (`e_shapes`, tear recipe, seed 1108). Where this spec says "copy verbatim", the file named is normative.
3. The persona verdicts in `design/reviews/2026-12-08-book-redesign/` (ux-designer, wow-player, ai-slop, info-density). Section 11 lists every MUST and where it is resolved.
4. The screenshots in `design/mocks/web/torn-nav/shots/review/`. A region that differs from them without a line in this spec is a defect.
5. `docs/tenets.md`.

"Changed" means this spec deliberately departs from the sheet. There are four, each with its reason (section 2.4): row hover alpha, own-row tint alpha, count pill size, and a second cue on the own-row edge. Nothing else departs from the sheet.

---

## 0. Decided (do not reopen)

- **F-lit is the design.** The nav and top bar are one torn parchment page. It uses the real parchment tile and the deckle fibres at about 40% strength. The edge softening sits only inside the dark view, never on the paper.
- **The view** is a near-black leather desk with a warm lamp from the top-left. Content sits on top-lit leather panels with the bookplate frame (scooped inner corners, a rolled 9 px edge, one fleuron on the hero card only). Tier letters are metal. Bars are engraved troughs. The player's spec is a hero card. Damage, Tanks and Healers are tabs, split from a crested faction toggle.
- **Factions.** Every faction name everywhere carries its ringed crest, from one shared faction label component. The default faction follows the selected character.
- **Nav active item** is a silk ribbon whose tail drapes over the tear onto the view.
- **The player's own row** is a 3 px oxblood `#9e2a1e` left edge plus a faint warm tint. It is not a ribbon.
- **Logo.** The oxblood LX seal (`design/assets/art/source/lx-seal-v5-source.jpeg`), its flat version (`lx-seal-flat-v5-source.jpeg`) at 24 px and below, and the app icon from `app-icon-v5-source.jpeg`.
- **Top bar.** The owner's traced bell and envelope (`design/assets/icons/ui/bell.svg`, `envelope.svg`). Small corner badges with a paper ring. **Boost button B**: a dark leather ribbon with a gilt border and gilt "Boost", the wax seal pressed over its left end.
- **Phone.** The menu's guild card carries a 40 px "Boost <guild>" secondary button. The hero collapses to one line: rank, DPS, gap.
- **Boost badges** are gilded oxblood wax seals I, II and III (`design/assets/brand/boost-v2`). The tiny set (rimmed) is used at 24 px and below. The equal-body small set is used from 25 px to 47 px. The growing set is used at 48 px and up.
- **Home, signed in:** opens on the player's spec card with the existing dusk road camp painting (`web/public/art/hero-1200.webp`, `hero-2400.webp`) as the card's background art (owner 2026-12-08: the existing hero art stays; the generated plates are dropped). Under it: the BiS gap, then "This week", then a tier-list excerpt (top 5 plus the player's row). No slogan. **Signed out:** a compact band over the same hero art, a class and spec picker, then the tier excerpt.
- **BiS:** the warm paperdoll; "What to stack" with share bars and plus-or-minus error from the data; real hit-to-cap figures; "Where to go" as a table (source, BiS item count, item icons).
- **Colours.** Class colours stay the site's existing values (shaman `#3f8fe0`). Panels bend to hold 4.5:1 for every class colour. Item-quality colours stay on dark ground. The game tooltip stays dark.
- **Rejected, not to be used:** parchment strips inside the content (F-paper); the inverted leather-nav and parchment-content book; photographic full-strength textures.
- **Owner rules that bind every line below:** no glows or pulses; one crest language (circular ringed crests); game icons are never retinted; no em dashes in copy; guide prose does not quote nightly numbers; dense but clean.

---

## 1. Intent

**Why.** The shipped site draws its header and nav in one blue-teal family, so the two bleed together, and the content sits on a flat earth-brown ground with flat dark cards. It looks like one tone with boxes in it. The owner wants a crafted book that is a tool players trust.

**The idea.** The site is an old adventurer's book lying open on a leather desk. Navigation is a torn page. Content is made of the book's materials: tooled leather, gilt, engraved metal, inked parchment. Paper is for where you go (nav, top bar, phone menu). Leather is for what you read and decide on. The two never swap.

**Hierarchy this buys.** The paper is the lightest object on screen, so the eye reads the nav first and the page title second. Inside the dark view, one surface carries the answer (the lit hero card or the lit table panel) and everything else is quieter than it. Ornament is rationed: one fleuron per page, one ribbon per page (the active door), metal only on tier letters.

**References (tenet 12).**

| Surface | Reference players trust | Borrowed |
|---|---|---|
| Nav, top bar | The in-game character panel's tabs and the Details! title bar: a fixed strip that frames the content | A fixed frame with a clear "you are here" mark |
| Tier list | Wowhead tier tables and the Details! damage window | Dense rows, class-coloured names, a bar per row, own row marked |
| BiS | The in-game character panel (paperdoll) and Wowhead's BiS table | Paperdoll slot positions, the real item tooltip, a source table |
| Hero card | The in-game unit frame (portrait, name, standing) | Crest left, name, one standing line, the numbers right |
| Tooltips | The client tooltip | Dark ground `#060914`, unchanged |

---

## 2. Tokens

Tokens live in one place. `design/tokens/tokens.json` is the source; `design/tokens/build.mjs` writes `web/src/styles/tokens.css` ("GENERATED, do not edit"), and the apps and addon read the same file (`apps/shared`, `addon/ForeverSixty` Theme.lua through the addon generator). The rule for this redesign: **existing token names keep their names and take new values, so every consumer changes once, in tokens.json**. New names are added only for things that did not exist. Names that the new design makes meaningless are retired with a grep gate (section 2.5).

### 2.1 Desk (the dark view)

| Token (new) | Value | Notes |
|---|---|---|
| `--color-desk` | `#1a120c` | Base colour, painted first. Replaces `--color-ground` `#67563a`. |
| `--desk-wash` | `rgb(10 6 4 / .8)` | Flat darkening over the tile. |
| `--desk-tile` | `url(/art/book/desk.webp)` | 768 px file, shown 384 px (`--desk-tile-size: 384px`). Mean `#342517`. |
| `--desk-lamp` | `radial-gradient(ellipse 70% 80% at 24% 0%, rgb(255 186 118 / .15), rgb(255 170 100 / .06) 45%, transparent 80%)` | Warm lamp, top-left, no hotspot. |
| `--desk-falloff` | `radial-gradient(ellipse 130% 120% at 35% 20%, transparent 50%, rgb(0 0 0 / .55) 100%)` | Corner falloff. |
| `--desk-paint` | lamp, falloff, `linear-gradient(var(--desk-wash), var(--desk-wash))`, tile, base, in that order top to bottom | The one stack every desk surface paints. |
| `--paper-shade` | `drop-shadow(2px 3px 11px rgb(8 4 2 / .6))` | The sheet's shadow on the desk (colour `#080402`, offset 2 px 3 px, blur 11 px, opacity .6). |
| `--paper-glow` | `drop-shadow(0 0 44px rgb(230 192 138 / .14))` | Warm light past the shade (colour `#e6c08a`, blur 44 px, opacity .14). Static, never animated. |
| `--tear-gutter` | `16px` | Leather gutter under the tear. |

### 2.2 Paper (nav, top bar, phone menu)

| Token (new) | Value | Notes |
|---|---|---|
| `--color-paper` | `#ebe1cb` | Sheet colour under the tile. |
| `--paper-tile` | `url(/art/book/paper.webp)` | 1024 px file, shown 512 px. Mean `#ebe1cb`. |
| `--color-paper-fringe` | `#f7f1e3` | Deckle fringe. |
| `--paper-fibre` | `url(/art/book/fibre.webp)` | Shown 256 x 32 px. |
| `--color-ink` | `#24180e` | Replaces `--color-nav` `#ffffff`. |
| `--color-ink-muted` | `#5e4a36` | 6.44:1 on paper. |
| `--color-ink-rule` | `rgb(70 48 26 / .24)` | |
| `--color-ink-hover` | `rgb(90 60 25 / .08)` | |
| `--color-ink-field` | `rgb(90 60 25 / .07)` | Search fill. Border `rgb(70 48 26 / .38)`, shadow `inset 0 1px 2px rgb(60 40 20 / .28)`. |
| `--color-on-paper-oxblood` | `#7b2219` | Oxblood text on paper (7.75:1). |

### 2.3 Panels (leather pads)

| Token | Value | Replaces |
|---|---|---|
| `--color-raised` (name kept) | `#2b1d13` | `#170e09`. The panel fill; mean of `panel.webp`. |
| `--panel-tile` | `url(/art/book/panel.webp)`, 768 px, shown 384 px (`--panel-tile-size`) | new |
| `--panel-lit` | `linear-gradient(rgb(255 226 184 / .1), transparent 44px)` | new |
| `--color-panel-edge` (name kept) | `rgb(216 178 90 / .42)` (the gilt hairline, drawn as `inset 0 0 0 1px`) | `rgb(130 112 91 / .55)` |
| `--color-panel-ink` | `#050302` (the 1 px border) | new |
| `--shadow-panel` | `inset 0 0 0 1px rgb(216 178 90 / .42), inset 0 2px 0 rgb(255 230 190 / .1), inset 0 -2px 3px rgb(0 0 0 / .4), 0 1px 1px rgb(0 0 0 / .85), 0 4px 7px rgb(0 0 0 / .6), 0 12px 22px rgb(0 0 0 / .5)` | new (hairline, top highlight, rolled bottom, cast shadow) |
| `--radius-plate` (name kept) | `9px` | `10px` |
| `--radius-field` (name kept) | `3px` | `6px`. Buttons, inputs, selects, chips. |
| `--color-groove` | `rgb(0 0 0 / .55)` | new. Replaces `--color-line` `#3d342d`. |
| `--color-groove-hi` | `rgb(255 226 180 / .16)` | new |
| `--color-line-soft` (name kept) | `rgb(0 0 0 / .32)`, always paired with `0 1px 0 rgb(255 226 180 / .045)` (`--color-row-rule-hi`) | `#2c241f` |
| `--color-row-even` | `rgb(255 226 180 / .022)` | new |
| `--color-row-hover` | `rgb(255 226 180 / .025)` | **changed**, sheet says `.06` (2.4) |
| `--color-hover` (name kept) | `#38291d` (panel plus `rgb(255 226 180 / .06)`, opaque, for controls only) | `#241b15` |
| `--color-pressed` (name kept) | `#1f150e` (panel plus `rgb(0 0 0 / .28)`, **derived**) | `#2e241d` |
| `--color-bg` (name kept) | `#110a05` | `#100a06`. Wells, inputs, trough. |
| `--bookplate` | the SVG nine-slice in `f_content.BOOKPLATE_SVG` with `BOOKPLATE_PATH`, inset 6 px, 20 px slices, scooped quarter-circle corners radius 14. Stroke `black` at .6 plus `rgb(255,226,180)` at .12 offset 1 px. | replaces `--color-frame-line`, `FrameCorners.svelte` |
| `--bookplate-gilt` | the same SVG with the black stroke at .6 kept and a third stroke `rgb(216 178 90)` at .6 (**derived**) | new, boost level III |
| `--fleuron` | `f_content.FLEURON` path, 46 x 14 px, `rgb(232 205 150 / .78)` on `rgb(66 49 36)`, centred on the top rule | new, the hero only |

### 2.4 Text, controls, marks

| Token | Value | Replaces |
|---|---|---|
| `--color-text` | `#efe9e0` | `#e3dfd9` |
| `--color-muted`, `--color-muted-card`, `--color-muted-ground` | all `#cfc5b6` | `#8b8784`, `#8b8784`, `#e2dcd3`. One muted ink; the "restore muted on surfaces" rules in `panel.css` and `global.css` are deleted. |
| `--color-label` | `#d0c5b4` | new, hero labels |
| `--color-gap` | `#d8cebf` | new |
| `--color-figure` | `#fffaf0` | new, figures |
| `--color-strong` | `#ffffff` | unchanged |
| `--color-gold` | `#ffec71` | unchanged. Links and the focus ring. |
| `--color-gold-hover` | `#f7b90a` | unchanged |
| `--color-gilt` | `#d8b25a` | new. Tier S, Boost word, hairlines. |
| `--color-primary` | `#9e2a1e`, edge `--color-primary-edge` `#5e1710`, text `#f7eedb`, hover `#b0321f` | replaces `--color-teal` `#0f6064`, `--color-teal-edge` `#408076` |
| `--color-secondary` | `rgb(0 0 0 / .18)`, edge `--color-secondary-edge` `rgb(216 178 90 / .55)`, text `--color-gold`, hover fill `rgb(255 226 180 / .06)` and text `--color-gold-hover` | replaces `--color-blue` `#114f72`, `--color-blue-edge` `#1d6a96` |
| `--color-here` | `#e0533c` | replaces `--color-accent` `#0093b2` and `--color-selected-mark`. The desk's "you are here": tab underline, faction underline, a marked fight. |
| `--color-you-edge` | `#9e2a1e` | new |
| `--color-you-tint` | `rgb(110 24 16 / .25)` | **changed**, sheet says warm `.08`; the warm `.035` read too faint at Phase 0, so the tint is an oxblood wash that moves hue, not lightness (shaman 4.56, warlock 4.98). Replaces `--color-selected` `rgb(0 147 178 / .16)`. |
| `--shadow-selected-bar` | `inset 3px 0 0 #9e2a1e, inset 4px 0 0 rgb(224 83 60 / .7)` | `inset 3px 0 0 #0093b2` (the second line is the added cue, below) |
| `--shadow-selected-underline` | `inset 0 -3px 0 #e0533c` | teal underline |
| `--color-tier-s`, `-a`, `-b`, `-c` | `#d8b25a`, `#c4c8cc`, `#c38b55`, `#9a948c` (C, D and E share `-c`) | new |
| `--color-trough` | `#110a05` | same as `--color-bg` |
| `--shadow-trough` | `inset 0 1px 2px rgb(0 0 0 / .85), 0 1px 0 rgb(255 226 180 / .16)` | new |
| `--color-focus` | `#ffec71` on leather; `--color-focus-ink` `#24180e` on paper | new |
| `--color-foot` | `#1a120c` (the desk; a 1 px `--color-groove` plus `--color-groove-hi` rule on top) | `#170e09` |
| `--color-ribbon` | `#9e2a1e`, label `#fbf3e2` with `0 1px 1px rgb(40 8 4 / .6)` | new |

Retained untouched: `--color-cream`, `--color-cream-2`, all class colours, quality colours and their text variants, `--color-tooltip*`, `--color-alliance`, `--color-horde`, `--color-kill`, `--color-wipe`, `--color-death`, `--color-gain`, `--color-warn`, `--font-*`, every `--text-*` role, `--shadow-overlay`.

**The four changes from the sheet, and why.** The owner rule is that every class colour holds 4.5:1 on panels. Measured with WCAG luminance on `#2b1d13`: shaman `#3f8fe0` 4.83, warlock `#8788ee` 5.27, warrior 6.45, druid 6.32, mage 8.22, paladin 7.23, hunter 9.53, rogue 14.28, priest 16.31. The sheet's overlays push the two bluest classes under the floor:

| Overlay | Sheet alpha | Shaman | Warlock | Value used | Shaman | Warlock |
|---|---|---|---|---|---|---|
| Row hover (`rgb(255 226 180 / a)`) | .06 | 4.14 | 4.52 | **.025** | about 4.55 | above 4.8 |
| Own-row tint | `rgb(216 140 90 / .08)` | 4.24 | 4.63 | **`rgb(110 24 16 / .25)`** | 4.56 | 4.98 |
| Own row plus even-row tone stacked | | 4.02 | | the own row drops the even-row tone | 4.57 | |
| Top-lit gradient at the panel's top edge | .10 at y 0 | 3.69 | 4.03 | rule: no class-coloured text within 32 px of a panel's top (4.53 at 32 px) | | |

The hover therefore reads mainly through the 3 px left edge in the row's class colour (verdict ux MUST 2), with the faint tint behind it. The own-row edge `#9e2a1e` is 2.18:1 against the panel, below the 3:1 floor for a state indicator, so it gains a 1 px `rgb(224 83 60 / .7)` line directly beside it (`--shadow-selected-bar`); `#e0533c` is 4.25:1. The count pill rises from the sheet's 14 px / 10 px type to 16 px high and 12 px type because the type scale has no role under 12 px (`tokens.css`: "Nothing under 12"); everything else about the pill is the sheet's (oxblood `#9e2a1e`, white 700, a 2 px paper ring).

**Class colour on the desk.** The lamp's brightest pixel lifts the desk to about `#362618` (estimate; measure the render), where shaman falls to about 4.3:1. Therefore class-coloured text on the desk is 24 px or larger (the PageHeader title, 26/30, passes as large text). Smaller class-coloured text lives on a panel.

### 2.5 Retired tokens and assets (grep gate)

Retire, and fail the lane's guard test if any file under `web/src`, `apps`, `addon` or `companion/ui` still reads one:

`--color-band`, `--color-nav-bar`, `--color-navy`, `--color-night`, `--color-veil-band`, `--color-veil-night`, `--color-veil-cave`, `--color-teal`, `--color-teal-edge`, `--color-blue`, `--color-blue-edge`, `--color-rule`, `--color-rule-warm`, `--color-frame-line`, `--color-ground` (renamed `--color-desk`), `--art-ground`, `--art-band`, `--art-band-phone`, `--art-hero`, `--art-cave`, `--band-*` in `band.css`. (The hero and cave images themselves stay; only these property names retire. The hero card and raid panels name their art through the new `--hero-art` and `--raid-art`, 3.5 and 3.14.)

Delete from `web/public/art/`: `ground.webp`, `band-1200.webp`, `band-2400.webp`, the old teal `boost/` set, `seal-88.webp`, `seal-128.webp`, `seal-disc-128.webp`, `paperdoll-frame@1x.webp`, `paperdoll-frame@2x.webp` (replaced below), and remove `art-inline.ts`'s inlined phone band and the `art` prop plumbing in `Base.astro` (`artStyle(art, inlineArt(...))`). `Band.svelte`, `PageHeader`'s `art`, `ControlBar`'s band and `band.css` become the leather header (3.3).

### 2.6 Texture assets and how they are served

All textures are 2x tiles shown at half size, already made seamless with folds blurred out and the mean set to the flat token (README "Real art"). Produce them with `design/mocks/web/torn-nav/real_art.py`; commit sources under `design/assets/art/source/` (already there) and outputs under `web/public/art/book/`.

| File | Pixels | Shown | Format | Bytes in the mock | Used by |
|---|---|---|---|---|---|
| `paper.webp` | 1024 x 1024 | 512 | WebP | 5,426 | paper layer |
| `fibre.webp` | 512 x 64 (2x of the shown size) | 256 x 32 | WebP | 24,420 | tear fringe |
| `desk.webp` | 768 x 768 | 384 | WebP | 76,660 | desk layer |
| `panel.webp` | 768 x 768 | 384 | WebP | 29,334 | `.ui-surface` |
| `seal.webp` | 176 x 176 | 88 | WebP | 14,660 | logo in nav and bar, 25 to 88 px |
| `seal-flat.svg` | vector | any | SVG | trace of `lx-seal-flat-v5-source.jpeg` | 24 px and below, favicon |
| `../hero-1200.webp`, `../hero-2400.webp` (existing, kept) | as shipped | card width | WebP | existing files; optional warm grade below | hero card, signed-out band |
| `../cave-800.webp`, `../cave-1600.webp` (existing, kept) | as shipped | plaque width | WebP | existing files; optional warm grade below | guild raid plaque, home raid block |
| `slot-glyphs/*.svg` | vector | 35% parchment in empty slots | SVG | traced from `slot-glyphs-source.jpeg` with `design/assets/icons/ui/trace.py` | paperdoll |
| `paperdoll-frame@1x.webp`, `@2x.webp` | 887 x 1111, 1774 x 2222 | | WebP | 135,128 and 362,886 (warm remap, interim) | paperdoll |

Textures total about 150 KB on the first view (paper, fibre, desk, panel, seal). Budgets and rules:

- **Preload only `paper.webp`.** It is 5 KB and paints the first thing a visitor sees (the nav and bar). Do not preload any other texture. `<link rel="preload" as="image" href="/art/book/paper.webp">` in `Base.astro` beside the font preloads.
- **Colour first, tile second.** Every textured surface paints its flat token colour first (`#1a120c` desk, `#ebe1cb` paper, `#2b1d13` panel). The tiles were made with the same mean as those colours, so when a tile arrives the change is grain only. No tile may ever be the only thing painting a surface, so a failed or slow request shows the flat colour and nothing else.
- **No flash.** `Base.astro` sets `data-tex="pending"` on `<html>`; an inline script `decode()`s `desk.webp` and `panel.webp` and sets `data-tex="ready"`. The tile layers sit at opacity 0 while pending and 1 when ready, with a 200 ms opacity transition. Under `prefers-reduced-motion: reduce` the transition is 0 ms. If the script never runs, CSS `@media (scripting: none)` shows the layers at opacity 1.
- **Hero and raid art** are the existing paintings (`hero-1200/2400.webp`, `cave-800/1600.webp`; owner 2026-12-08: the generated plates could not match the Classic look and are dropped). They are decorative background art, never the LCP element. They load with `loading="lazy"` through `<img>`/`image-set` after first paint, the smaller file on viewports under 640 px and the larger above, budget 60 KB (small) and 150 KB (large), and are decoded before they fade in. The card's own text is the LCP.
- **Warm grade (optional).** The existing art is cool dusk blue. At export it may get a gentle warm colour grade so it sits on the leather: the shadows lifted toward umber, the highlights left alone, no repaint and no change to the drawing. The lane decides by putting the graded and the ungraded image side by side in the Home card (and one raid panel) at 1440 and 390 and taking the persona gate on both; the graded files, if chosen, replace the originals under the same names.
- The asset budget in `web/scripts/asset-budget.mjs` (20 MB total, 25 MB Cloudflare per file) is not at risk; the deleted files in 2.5 offset the additions.

### 2.7 The desk and lamp: a fixed layer, never `background-attachment: fixed`

iOS Safari ignores `background-attachment: fixed` and Android janks on it. The mock used it; production does not.

- `Base.astro` renders `<div class="desk" aria-hidden="true"></div>` as the first child of `<body>`.
- `.desk { position: fixed; inset: 0 0 auto 0; height: 100lvh; z-index: -2; pointer-events: none; background: var(--desk-paint); background-size: 100% 100%, 100% 100%, 100% 100%, var(--desk-tile-size) var(--desk-tile-size), auto; }` (one size per layer in the order of `--desk-paint`). `100lvh` keeps it from resizing when the iOS toolbar collapses. `transform: translateZ(0)` promotes it to its own layer.
- The lamp stays put in the viewport while the page scrolls, exactly as the mock's fixed attachment did. Nothing on the page depends on scroll position for its paint.
- `body` keeps `isolation: isolate` (it is in `band.css` today; move it to `global.css`). Body's own background is `--color-desk` so overscroll bounce and the first frame are the flat colour.
- The 16 px gutter strip (`.tear-gutter`, 3.2) paints `--desk-paint` with `background-size: 100vw 100lvh` and `background-position: 0 calc(-1 * var(--top-h))` so its pixels are the desk's pixels, with no seam.
- Print: `.desk`, `.paper` and every texture are `display: none`; the page prints ink on white (the existing `@media print` block in `shell.css` stays).

### 2.8 The tear: static, built once, never re-drawn

The mock cuts the tear with CSS `clip-path` polygons whose length depends on the viewport. Production must not: a polygon rebuilt at hydration, or one that depends on `100vh` measured in JS, shifts layout.

- A generator `design/mocks/web/torn-nav/emit_tear.py` (new) imports `e_shapes` and its recipe from `build.py` (`recipe = [(220, 2.2), (70, 2.0), (23, 1.6), (8, 1.1), (4, 0.6)]`, tear points every 3 px, centre line 2 px past the 248 px nav and 56 px bar lines, seed 1108, fringe gap median 1.6 px) and writes three SVGs: `tear-v.svg` (vertical edge, 24 px wide, 2048 px tall, first point equals last so it tiles), `tear-h.svg` (horizontal edge, 24 px tall, 2048 px wide, tiles), `tear-c.svg` (the 24 x 24 corner where they meet). They are committed under `web/public/art/book/`. The lane copies them; it does not redraw them.
- Use: `.tear-v` is a `position: fixed` strip at `left: calc(var(--nav-w) + 2px - 12px)`, `top: var(--top-h)`, `width: 24px`, `height: calc(100lvh - var(--top-h))`, `background: url(tear-v.svg) 0 0 / 24px 2048px repeat-y`. `.tear-h` is the same turned: `top: calc(var(--top-h) - 12px)`, `left: var(--nav-w)`, `right: 0`, `height: 24px`, `repeat-x`. Both have fixed pixel sizes from CSS variables only. The SVGs load as CSS backgrounds; no element is rendered or hydrated for them, so hydration cannot touch them.
- The fringe (`#f7f1e3` with `fibre.webp`) and the sheet are baked into the tile art; the shade and glow are `filter: var(--paper-shade) var(--paper-glow)` on the paper wrapper `.paper`, which is `position: fixed`, static and composited once. Acceptance: a Performance trace of a 600 px scroll at 4x CPU slowdown shows no paint in `.paper`.
- Widths: 1280 and up the nav is 248 px; 1024 to 1279 it is the 72 px rail (`--nav-w: 72px`, the tear moves with the variable and keeps its shape); below 1024 the bar is the only horizontal page and the menu is a drawer whose own right edge carries `.tear-v`.
- The tear belongs to a fixed frame, never to scrolling content. A nav taller than a short viewport (a 1280 x 600 window) scrolls its doors inside `.side` (`overflow-y: auto`, already in `shell.css`); the tear and the paper do not scroll with it. The drawer behaves the same on a 640 px tall phone.
- Ribbon crossing: the active door's fold (SILK and FOLD stacks, `lit_content.py`, copied verbatim) is drawn at the centre line `--tear: 250px` (nav-w plus 2). The real edge wanders about 8 px either side; the ribbon is wide enough to cover it. The lane compares to `shots/review/f-lit-nav-ribbon-2x.png` at 2x.

### 2.9 Ribbons (silk bookmark) and tier metals, bars

Copy verbatim from the sheet: ribbon sheen, weave, hems, V tail 10 px deep, the shadow chain, label colour. The nav ribbon runs from 10 px left of the door to 16 px past the tear. Tier plates are 46 px with a 1 px metal border, `rgb(0 0 0 / .3)` fill, inner 2 px dark and 3 px metal line at 45%, radius 2 px, 32 px Marcellus letter. Group heads take a 3 px metal left edge and a 7% metal tint. Bar trough 10 px, radius 2 px, `--color-trough`, `--shadow-trough`; fill the class colour at 66% over `#1a110a` with `inset 0 1px 0 rgb(255 255 255 / .22)`; end cap the class colour at 85% with white.

---

## 3. Components

Build each once in `web/src/components`, in the file named. A lane never writes a page-level override.

### 3.0 State vocabulary (applies to every interactive element)

| State | On leather (desk or panel) | On paper (nav, bar, phone menu) |
|---|---|---|
| Default | as the component says | as the component says |
| Hover (pointer: fine only) | control: fill `rgb(255 226 180 / .06)`, text `--color-gold-hover`. Row: `--color-row-hover` plus a 3 px left edge in the row's class colour. | fill `--color-ink-hover` |
| Focus-visible | `outline: 2px solid #ffec71; outline-offset: 2px`. Table rows draw it inset (`outline-offset: -2px`) on the row, and the inner link has `outline: 0`. | `outline: 2px solid #24180e; outline-offset: 2px` |
| Active (pressed) | fill `--color-pressed`, `inset 0 1px 2px rgb(0 0 0 / .5)`; no movement | fill `rgb(90 60 25 / .14)` (**derived**) |
| Disabled | text `#8f8577` (4.5:1 on panel, **derived**), fill `rgb(0 0 0 / .12)`, edge `rgb(216 178 90 / .2)`, `aria-disabled="true"`, `cursor: not-allowed`, no hover, no focus ring change, still focusable when it explains itself | text `rgb(94 74 54 / .6)`, no hover |
| Loading | the existing `Spinner.svelte` replaces the leading icon, label stays, width is held (no layout shift), `aria-busy="true"`; a table or panel shows `Skeleton.svelte` blocks in `--color-line-soft` over `--color-raised` (the existing shimmer is a sweep, not a glow or pulse, and stops under reduced motion) | spinner in `--color-ink-muted` |
| Empty | `EmptyState.svelte`: a 15/20 line in `--color-muted`, then at most one `secondary` button | same, ink |
| Error | a line in `--color-wipe` `#f0736b` (5.72:1) with the "did not load" copy and a `secondary` "Try again" button; fields get a 1 px `--color-wipe` edge and `aria-invalid` | oxblood `--color-on-paper-oxblood` |

Touch and keyboard parity: every hover reveal also opens on focus and on tap; no information is hover-only (tenet 9). Hit areas are 40 px high minimum, 44 px under `(pointer: coarse)` (existing rule in `shell.css`). Every state above is exercised by an e2e test on every page that carries the component (tenet 9).

### 3.1 Shell: desk, paper, nav, top bar, phone menu

Files: `layouts/Base.astro`, `styles/shell.css`, `styles/nav.css`, `components/shell/SideNav.astro`, `TopBar.astro`, `TopBarTools.svelte`, `NavSheet.svelte`, `NavGuild.svelte`, `topbar/*`.

**Layers, back to front:** `.desk` (z -2) then page content then `.paper` (the L-shaped sheet and the tear strips) then `.side` and `.top` content (transparent backgrounds) then popovers then overlays. Keep the existing z-index order in `shell.css`; insert `.paper` one step below `.side` (40). `.side` and `.top` lose their `background`, `border-right` and `border-bottom`.

**Paper.** `.paper-v` (left 0, top 0, width `var(--nav-w)`, height 100lvh) and `.paper-h` (left 0, top 0, right 0, height `var(--top-h)`) both paint `var(--paper-tile) 0 0 / 512px 512px, #ebe1cb`, and both start at the viewport origin so the tile phase is continuous across the corner. Then the tear strips (2.8).

**Nav (1280+, 248 px).** Brand row 56 px: the oxblood LX seal 36 px (`seal.webp`) and "Forever Sixty" in Marcellus 22 in `--color-ink`. Group heads ("Logs", "Guilds"): 600 14/16 body face, small caps, letter-spacing `.07em`, `--color-ink-muted`, a 1 px `--color-ink-rule` line to the right (`.grp-h::after`). Doors keep the live geometry (`.door` in `shell.css`, 42 px pitch) and the live icons, recoloured to `--color-ink`. Guild card (`NavGuild`/`SupportProgress`): a 6 px radius box on `--color-ink-hover` with `inset 0 0 0 1px var(--color-ink-rule)`, the level seal 24 px (tiny set), "Level II", a meter (`--color-ink-rule` track, `--color-primary` fill), "6 boosts · 4 more for level III", and the 40 px secondary button below.

| Nav element | Default | Hover | Focus-visible | Active (pressed) | Current page | Disabled, loading, empty, error |
|---|---|---|---|---|---|---|
| Door | ink label and icon | `--color-ink-hover` fill | 2 px ink ring, 2 px offset | `rgb(90 60 25 / .14)` | silk ribbon (2.9), label `#fbf3e2`, `aria-current="page"`; the tail crosses the tear 16 px onto the desk | A door never disables. Guild doors are absent signed out (existing behaviour). |
| Guild card, signed in with a guild | as above | `--color-ink-hover` | ring | | | Loading: the card's `Skeleton` at its final 120 px height. No guild: not rendered. Error: not rendered, the bar's Boost panel owns the error. |
| Secondary button in the card | paper variant: 40 px, radius 3 px, `600 15px` body face, text `#7b2219`, edge `1px solid rgb(123 34 25 / .55)`, fill `rgb(255 250 240 / .35)` | fill `rgb(123 34 25 / .08)` | ring ink | | | Disabled: text `rgb(94 74 54 / .6)` |

Rail (1024 to 1279, 72 px): icons only, labels become tooltips (`.tb-tip` pattern: ink `#24180e` ground, `#f7eedb` text, 13/20, radius 3 px). The ribbon still drapes over the tear. The guild card shows only the seal 24 px.

**Top bar (56 px, sticky).** Left to right: brand (phone only), Search, then at the right: Boost, Messages, Notifications, a 1 px `--color-ink-rule` divider, the account control (`CharacterSelector`: ringed crest 36 px, character name 600 15/18 `--color-ink`, "Fury · 60" `--color-ink-muted`, chevron).

- **Search.** Fill `--color-ink-field`, 1 px edge `rgb(70 48 26 / .38)`, `--shadow` as 2.2, height 40, radius 3 (the sheet's value for the search field), placeholder `--color-ink-muted` (5.98:1), the "/" kbd chip in ink-muted with a 1 px `rgb(70 48 26 / .38)` edge. Focus: ink ring.
- **Mail and bell.** The owner's traced `envelope.svg` and `bell.svg`, 21 px, `currentColor` `--color-ink`, through `lib/ui/icons/envelope.ts` and `bell.ts` (already regenerated by `trace.py`). Buttons are 40 x 40 (`tb-btn`), hover `--color-ink-hover`, `aria-expanded` state keeps the hover fill.
- **Count badges.** 16 px high pill (see 2.4), min width 16 px, radius 8 px, fill `#9e2a1e`, white 700 12/16, a 2 px `--color-paper` ring, centred on the icon box's top-right corner (not the site's old `top 2 / left 20`, which covered the seal and the bell's handle). 0 shows nothing; 1 to 99 shows the number; above 99 shows `99+` (`pillText` in `lib/topbar/copy.ts`).
- **Boost button B** (`.tb-boost`). Height 40. A dark leather ribbon `#2b1d13` (with `linear-gradient(rgb(255 228 186 / .08), transparent)` on top) edged in `rgba(216 178 90 / .85)`, the right end cut with a 9 px V (`clip-path: polygon(0 0, 100% 0, calc(100% - 9px) 50%, 100% 100%, 0 100%)`), ribbon top and bottom 6 px inside the button box, starting 20 px from the left. The word "Boost" is gilt `#d8b25a` 600 15/18 with `text-shadow: 0 -1px 0 rgb(0 0 0 / .5)`. The guild's level seal, 40 px (small set, 80 px file), overhangs the left end and the paper's edge. Padding `0 24px 0 0`, gap 6 px. Copy the CSS from `f_content.py`, `data-boost=b`.
  - Level 0 (a guild with no boosts) or no guild: the seal slot shows the existing `.boost-ring` redrawn as a 40 px empty ring, 1 px `#d8b25a`, no numeral. It never shows a seal the guild has not earned.
  - Hover and `aria-expanded`: ribbon face `#3a2819`, word unchanged (no underline).
  - Focus-visible: ink ring 2 px with 2 px offset around the whole button box.
  - Active: face `--color-pressed`.
  - Loading (support not yet read): the ribbon renders at its final size with the word and no seal numeral; `aria-busy`. Error: the button stays; the panel it opens shows "Boosts did not load." and "Try again".
  - Under 1024 the button is hidden from the bar (the existing rule) and the drawer's card carries the action.
- **Phone bar (below 1024, 56 px).** Menu button (40 x 40, 44 under coarse pointer), the seal 32 px and the name as one home link, Search button, one bell, the crest alone. The bar shows the bell only. Its badge counts unread Messages plus unread Notifications (1 plus 3 shows `4`), accessible name "Notifications and messages, 4 unread" (`countedName`). Tapping the bell opens the existing sheet with its two tabs, "Notifications" and "Messages" (`panelTabs`), so the merged count always resolves into the two lists.
- **Phone menu (drawer).** Opens as the torn page from the left, full height `100dvh`, width `min(86vw, 360px)`; its right edge carries `.tear-v` (static). Behind it a scrim `rgb(10 6 4 / .5)` covers the bar and the page (verdict ux SHOULD 7), and the bar behind is `inert`. Close "X" 40 px at the drawer's top right, on paper. The drawer's contents are the nav's, with the guild card pinned at the bottom: "Level II", the meter, "6 boosts · 4 more for level III", and the 40 px secondary button "Boost Culture" (guild name from the data). The card is a ribbon-weight row, not a stand-alone rounded widget (verdict ai-slop SHOULD 6): no extra shadow, `--color-ink-hover` fill, 6 px radius, matching the doors' left edge. Focus trap and Escape as today (`lib/ui/focus-trap.ts`). Reduced motion: it appears without sliding.

### 3.2 The desk header: PageHeader, ControlBar, Band, the gutter

Files: `ui/PageHeader.svelte`, `ui/ControlBar.svelte`/`.astro`, `ui/Band.svelte`, `ui/band.css`, `lib/ui/control-bar.ts`.

- The painted blue band is gone. `PageHeader` draws on the desk: no background. Title in Marcellus 26/30 (21/25 below 768) in cream `#f3eee2`, or the class, spec or faction colour (24 px and larger only, 2.4). One meta line under it in 13/20 `--color-muted`. The page's answer sits at the right (a Figure or action). No eyebrow, no job paragraph (unchanged contract).
- `Band.svelte` is reduced to a full-bleed wrapper with no art; pages that used `art="hero"` use the hero card (3.5). Delete `BandArt`.
- **Gutter.** A 16 px leather gutter (`--tear-gutter`) sits under the tear. Page content starts 16 px below the bar's lower edge. A control bar that opens a page (BiS) starts below the gutter, and a stuck control bar stops below it. `.tear-gutter` is a `position: fixed` strip at `top: var(--top-h)`, `height: 16px`, painting the desk (2.7), so scrolling content disappears behind the paper and gutter and never shows in the gap.
- **ControlBar.** Sticky below the gutter (`top: calc(var(--top-h) + var(--tear-gutter))`). Background `--desk-paint` offset as in 2.7 so it is the desk when stuck, bottom edge a `--color-groove` line with `--color-groove-hi` under it. Row 1 on desktop holds: role tabs (left), the band strip and gear preset (centre), the faction toggle (right). One row at 1440 including the race select (verdict density SHOULD 3). Group captions at 12/16 `--color-muted`: "Level" over the band strip and "Gear" over the preset (verdict wow SHOULD 7).
- **The ornamental rule** under the tabs and toggle: a 1 px `--color-groove` line with its `--color-groove-hi` partner below, a centred 6 px diamond filled `rgb(232 205 150 / .55)` (**derived**; fleuron colour at lower alpha). It aligns to the content column, never wider (verdict ux SHOULD 8): the same left and right edges as the panels at 1440, 1920 and 2000.

### 3.3 Panels and frames

Files: `ui/panel.css`, `ui/Plate.svelte`, `ui/Frame.svelte`, `ui/Section.svelte`, `ui/FrameCorners.svelte` (deleted), `lib/ui/primitives.ts` (`frameClass`, `PLATE_SURFACE`), `lib/support.ts` (`supportFrame`).

`.ui-surface` is the leather pad: 1 px `--color-panel-ink` border, radius 9 px, `background: var(--panel-lit), var(--panel-tile) 0 0 / 384px 384px, var(--color-raised)`, `box-shadow: var(--shadow-panel)`, padding 14 px left and right for plates and section boxes. Three frame levels, one language, each a superset of the last:

| Level | Class | Look | Used for |
|---|---|---|---|
| plain | `.ui-surface` | the pad | everything |
| framed | `.ui-framed` | plain plus the bookplate rule (`--bookplate`, inset 6 px) | featured panels; guild boost level II |
| lead | `.ui-lead` | plain plus the **gilt** bookplate rule (`--bookplate-gilt`) | guild boost level III cards |
| ornate (a modifier, not a level) | `ornate` prop on `Frame`/`Plate` | adds the fleuron (`--fleuron`) centred on the top rule | the page's one hero card |

Rules:
- **One fleuron per page.** `ornate` appears on the page's single hero card. A list of level III guild cards shows the gilt rule and the III seal, no fleuron. On a guild's own page the guild header is that page's hero card and takes the fleuron.
- `FrameCorners.svelte` and its corner flourishes are deleted (`.ui-frame-corner` in `panel.css`); the scooped bookplate corners replace them. Two or three framed panels a page, never more (unchanged).
- `supportFrame(level)` keeps returning `plain`, `plain`, `framed`, `lead` for levels 0 to 3 (`lib/support.test.ts` still passes); only what `framed` and `lead` draw changes.
- **Flat variant** (`data-surface="flat"`, class `ui-surface-flat`): no tile and no top-lit gradient, same border, hairline and shadow. Used for: guide prose (3.13), chart panels (3.12), panels whose first 32 px holds class-coloured text (class cards on the picker, roster heads), and forms with long text.
- No class-coloured text sits within 32 px of the top of a lit panel. A panel head is a 44 px band holding non-class text; the first row starts at 44 px.
- Panels never nest a plate inside a plate. A hero card's BiS gap row is a ruled section of the same card, not a card.

States: a panel is not interactive. A clickable card (class card, guild card) is an `<a>` wrapping a panel: hover fill `rgb(255 226 180 / .06)` over the pad and the title text `--color-gold-hover`; focus ring 2 px `#ffec71`, 2 px offset, following the 9 px radius; active `--color-pressed`; disabled not applicable (render a non-link panel); loading `Skeleton` at final size; empty and error per 3.0.

### 3.4 Tabs, faction toggle, selects

Files: `ui/TabStrip.svelte`/`.astro`, `lib/ui/tabs.ts`, `ui/Segmented.svelte`/`segmented.css`, `ui/Select.svelte`/`.astro`/`select.css`, `ui/SelectSheet.svelte`, `ui/FilterPopover.svelte`.

- **TabStrip (Damage, Tanks, Healers; BiS spec tabs; level bands).** Labels 600 15/20 `--color-muted`, current `--color-text`; the current tab carries a 3 px `--color-here` underline (`--shadow-selected-underline`) and an `aria-selected`/`aria-current`. Hover: text `--color-text`. Focus-visible: 2 px `#ffec71` ring, 2 px offset. Active: `--color-pressed` behind the label. Disabled: `#8f8577`. Loading: a tab whose data is pending still shows its label. On a phone the strip scrolls with the existing 40 px edge fade and chevron; the role tabs never collapse into a menu (verdict wow SHOULD 8): Damage, Tanks and Healers are always three visible tabs at 360.
- **Faction toggle** (`Segmented`, role `radiogroup`, two options). One shared `FactionLabel` (3.5) per option: ringed crest 18 px, 5 px gap, name 15/20. The track is a trough (`--color-trough`, `--shadow-trough`, radius 3 px, 40 px high). The checked option takes the **same 3 px `--color-here` underline as the tabs** (`inset 0 -3px 0 #e0533c`), not a pill (verdict ux SHOULD 1), with text `--color-text`; unchecked text `--color-muted`. Hover on the unchecked: fill `rgb(255 226 180 / .06)`. Focus-visible: ring around the whole radiogroup's focused option. Arrow keys move and select. The default follows the selected character: a Night Elf opens on Alliance, a Tauren on Horde, no character on Alliance. The page never opens on a faction the character is not (verdict wow MUST 3).
- **Select (race, All sources, sort).** A trough, not a gilt-bordered button (verdict ux SHOULD 3): fill `--color-trough`, `--shadow-trough`, no gilt edge, radius 3 px, 40 px high, text `--color-text` 15/20, chevron `--color-muted`, padding 0 12 px. Open list (`listbox`): a plain panel (3.3) 8 px under the trigger with `--shadow-overlay`, options 40 px, hover `rgb(255 226 180 / .06)`, selected option marked by a 3 px `--color-here` left edge and `aria-selected`, focus-visible 2 px inset gold ring. Phone: the existing `SelectSheet.svelte` bottom sheet in the same leather. Disabled, loading (spinner in the chevron slot), error (1 px `--color-wipe` edge plus a line below) per 3.0.
- Only links are gold. Tags such as Dungeon, Quest, Vendor are not links (3.9).

### 3.5 Hero card, faction label, tier letters, bars, rows

**FactionLabel** (new, `components/ui/FactionLabel.svelte`, replaces `FactionMark.astro` and `character/FactionCrest.svelte` call sites; reviewed here as its own design review, tenet 10): the ringed faction crest and the faction name together, always. Props: `faction`, `size` (14 to 28), `name` (default true). Crest ring from `crest.css` (circular, `box-shadow` ring in the faction colour `--color-alliance-bar` or `--color-horde-bar`, 2 px padding, the faction logo inside). Gap 8 px (6 px inside the hero line, 5 px in the toggle). Name colour `--color-text`; Alliance and Horde name colours `--color-alliance` `#6fb1ff` (7.31:1) and `--color-horde` `#ff6b5c` (5.83:1) only where the label is a heading, otherwise `--color-text`. The crest alone never appears for a faction without its name in text or `aria-label`. A guard test greps for faction words rendered without `FactionLabel`.

**Hero card** (`SpecHero`, new in `components/tiers/` from `TierSpecCard.astro`, reused by Home and BiS). The tier-list hero and the home card are one component with two backgrounds. Anatomy at 1440:

| Region | Content | Token |
|---|---|---|
| Crest | the spec's ringed crest 72 px (class ring colour) | `crest.css` |
| Name | "Fury Warrior" Marcellus 400, 28/32 on Home and 24/28 where a PageHeader title sits above it (tier list, BiS), class colour, left 52% of the card only | verdict ux SHOULD 4 |
| Standing line | tier plate 28 px (`.f-cap`, metal) then "#2 of 20 · [FactionLabel] Alliance" 600 14/20 `#efe9e0` | verdict ux SHOULD 6 |
| Stats | three columns: "DPS" (600 15/22, `--color-muted`), "Gap to #1" (700 24/22, `--color-figure`: the primary figure), "#1" (the leader's name in its class colour, 600 15/22). Units once: "DPS" in the label only. | verdict ux SHOULD 11, info-density SHOULD 2 |
| Actions | "Best in slot" (primary button) and "Guide" (secondary button) | 3.7 |
| Boundary | under the stats: "{n} DPS to {tier letter}" when the next tier exists (data: tier thresholds), and the #1 spec's ringed crest 20 px beside its name | info-density SHOULD 2 |

Frame: `ornate` (fleuron) with the bookplate rule. Background on Home: `linear-gradient(90deg, rgb(18 12 8 / .94) 0, rgb(18 12 8 / .86) 52%, rgb(18 12 8 / .62) 100%), var(--hero-art) center 40% / cover no-repeat, #2b1d13` (`--hero-art` is the existing `hero-1200`/`hero-2400` painting, 2.6). On the tier list and BiS: the plain lit pad, no art. No top-lit gradient under the art (the veil replaces it). Class-coloured text stays in the left 52%, where the veil is at least .86; measure the rendered contrast of every text run against the composited art, 4.5:1 minimum.

Phone (below 640): the hero is one line, 40 px high, nothing else: tier plate 22 px, spec name 700 14/20 in the class colour, then "#2 · 1,053.1 DPS · −4.3%" tabular figures, ellipsis only on the figures' trailing text. No fleuron, no buttons, no crest. The line is a link to the spec's BiS. On Home (phone) the card keeps its crest, name, gap and the two buttons stacked (the card is the page's answer there, `home-in-390.png`).

**Tier letters and group heads** (`ui/RankGroup.svelte`, `rank-list.css`): the plate in 2.9; on phone the plate is 36 px with a 22 px letter (verdict ux SHOULD 5).

**Rank rows** (`ui/RankRow.svelte`, `RankList.svelte`, `row.css`, `rank-list.css`): row 49 px at 1440 (the shipped density, verdict density "chrome is affordable"), 56 px on phone. Bottom rule `--color-line-soft` plus `--color-row-rule-hi`; even rows `--color-row-even`. Column heads ("#", "Spec", "DPS", "vs #1") 12/16 600 `--color-muted` (verdict ux SHOULD 9; the mock's 11 px is wrong). Name 600 15/20 in the class colour. Figures `--color-figure`, `font-variant-numeric: tabular-nums`, 600. Gap `--color-gap` 15/20.

| Row state | Spec |
|---|---|
| Default | as above |
| Hover | `--color-row-hover` plus a 3 px left edge in the row's class colour (`--row-class`, set per row); cursor pointer |
| Focus-visible | `outline: 2px solid #ffec71; outline-offset: -2px; border-radius: 2px` on the row, the inner `.ui-rr-link` has `outline: 0` |
| Active | `--color-pressed` |
| The player's own row | `background: var(--color-you-tint); box-shadow: var(--shadow-selected-bar)`; no even-row tone; hover adds only `inset 0 1px 0 rgb(255 226 180 / .12)`; `aria-current="true"` and a visually hidden "You" before the name. Nothing on the desk beside the panel (no ribbon): on phone it never clips at the left edge. |
| A marked or addressed row (report fight, anchor target) | same as own row but the edge is `--color-here` only (3 px, no second line) |
| Disabled | not a state of a row; a row that cannot open is text, not a link |
| Loading | 8 `Skeleton` rows at final height |
| Empty | "Nothing to rank for this faction yet." |
| Error | "The tier list did not load." with "Try again" |

Spec icons: each row shows the spec's own talent-tree icon inside the class's ringed crest, so Arms and Fury, and the three Hunter and the three Rogue specs, are told apart (verdict wow MUST 2). The icon is the client's, never retinted, in the circular ring. Until the per-spec icon files exist the row falls back to the class crest, and that fallback is a blocker for the tier-list step (section 10, step 2).

**Bars** (`ui/Spark.svelte`/`Figure` bar and the tier list's `.ui-rr-bar`): engraved trough per 2.9; the fill's width is the share of the leader; on phone the bar is dropped (the DPS and gap carry the row). A bar is decoration with `aria-hidden`; its number is beside it.

### 3.6 Badges, chips, count pills, boost seals

Files: `ui/Tag.svelte`, `ui/Chips.svelte`/`chips.css`, `SupporterChip.svelte`, `ui/GuildMark.svelte`, `lib/support.ts`, `lib/ui/assets.ts` (`boostBadgeUrl`), `components/support/*`.

- **Tag / kind chip** (Dungeon, Quest, Vendor, Crafted, Raid): not a link. 12/18, 600, text `--color-muted`, fill `rgb(0 0 0 / .25)`, `inset 0 0 0 1px rgb(255 226 180 / .1)`, radius 2 px, padding 0 6 px. (The mock's 11 px is raised to 12.) Never gold.
- **Boost seals.** Source: `design/assets/brand/boost-v2` (`cut.py` then `small.py`). Copy to `web/public/art/boost/`. File rule: a spot uses the file at twice its CSS size.

| Rendered CSS size | Set | File pattern | Used by |
|---|---|---|---|
| 24 (the smallest anywhere) | tiny, 1 CSS px gilt `#d8b25a` rim, numeral 1.4x | `boost-{n}-tiny-{32,40,48}.webp` | dense rows, chips |
| 25 to 47 | small, every seal body one size | `boost-{n}-small-{32,40,48,64,80}.webp` | rows, bar, drawer card, nav card, Boost button (40) |
| 48 and up | growing (I smallest, III largest; II adds ribbons, III adds ribbons and laurel) | `boost-{n}-{96,128,256}.webp` | guild headers, supporter pages, directory cards |

  `supportBadgeSrc(level, size)` in `lib/support.ts` picks the set and file from the size; `SupportBadgeSize` becomes `24 | 32 | 40 | 48 | 56 | 72 | 128` (the old 20 and 26 retire). **No seal is drawn below 24 CSS px.** At 24 the three levels are told apart by the numeral and by shape (ribbons on II, laurel on III is only in the 48 and up set; at 24 the numeral is the cue) and every seal also has an accessible name ("Level II"). A spot that needs a mark smaller than 24 uses text, "II".
- **Count pills** per 3.1.
- **SupporterChip** ("Supported by"): a ribbon-weight row, seal 24, text 13/20.

### 3.7 Buttons

File: `ui/Button.svelte`, `lib/ui/button.ts`, `ui/ActionLink.svelte`, `ui/CopyButton.svelte`.

Height 40, radius 3 px, padding 0 18 px, label 600 15 (the `.label-button` role), sentence case.

| Variant | Default | Hover | Focus-visible | Active | Disabled | Loading | Error |
|---|---|---|---|---|---|---|---|
| Primary (oxblood) | fill `#9e2a1e`, edge `#5e1710`, text `#f7eedb`, `inset 0 1px 0 rgb(255 255 255 / .14), 0 1px 2px rgb(0 0 0 / .5)` (6.49:1) | fill `#b0321f`, text `#fff` | 2 px `#ffec71`, 2 px offset | fill `#7c2017` (**derived**), `inset 0 1px 2px rgb(0 0 0 / .5)` | fill `rgb(158 42 30 / .35)`, text `#cfc5b6` | spinner left of label, width held | the action's error shows beside it, the button returns to default |
| Secondary (gilt) | fill `rgb(0 0 0 / .18)`, 1 px `rgb(216 178 90 / .55)`, text `#ffec71`, `inset 0 1px 0 rgb(255 226 180 / .16)` | fill `rgb(255 226 180 / .06)`, text `#f7b90a` | same ring | fill `--color-pressed` | text `#8f8577`, edge `rgb(216 178 90 / .2)` | same | same |
| Secondary on paper (the drawer card, 3.1) | text `#7b2219`, edge `rgb(123 34 25 / .55)`, fill `rgb(255 250 240 / .35)` | fill `rgb(123 34 25 / .08)` | ink ring | | | | |

One primary per region. The hero card's "Best in slot" is the only primary on the tier list.

### 3.8 Forms and inputs

Files: `ui/Field.svelte`, `FormRow.svelte`, `SettingsRow.svelte`, `Switch.svelte`, `Checklist.svelte`, `CodeField.svelte`, `Disclosure.svelte`, `ConfirmButtons.svelte`.

- **Text input, textarea.** A trough: fill `--color-trough`, `--shadow-trough`, 1 px `--color-panel-ink` border, radius 3 px, height 40, text `--color-text` 15/20 (16.27:1), placeholder `--color-muted` (11.52:1). Label above, 600 13/20 `--color-label`.
  - Hover: border `rgb(216 178 90 / .35)`. Focus-visible: 2 px `#ffec71` ring, 2 px offset. Disabled: text `#8f8577`, fill `rgb(0 0 0 / .12)`. Loading (a field validating): spinner at the right inside the field. Empty: the placeholder. Error: 1 px `--color-wipe` border, `aria-invalid`, one line under in `--color-wipe` 13/20 with its copy.
- **Switch** (`Switch.svelte`): trough track 40 x 22, off knob `#cfc5b6`, on track `#9e2a1e` with gilt knob `#d8b25a` (**derived**). Focus ring as above. Disabled dims both.
- **Checkbox and radio** (inside `Checklist`): 18 px trough square or ring; checked fill `#9e2a1e` with a `#f7eedb` tick; focus ring as above.
- **Code field** (`CodeField`, `Code`): JetBrains Mono 500 on `--color-trough`, "Copy" secondary button beside it; copied state per `CopyButton` ("Copied", clears in about 2 s, per the unified formats).
- Forms sit on flat panels (3.3). The search field on paper is in 3.1.

### 3.9 Tables, wide tables, sticky first column

Files: `ui/StatTable.svelte`, `stat-table.css`, `ui/ColumnHeads.svelte`, `ui/RowGrid.svelte`, `Row.svelte`, `row.css`, `components/rankings/*`, `components/report/*`, `guild/GuildRosterTable.svelte`.

- Head row: 44 px band, labels 12/16 600 `--color-muted`, bottom rule groove. Sticky under the control bar (`top` = bar bottom) on any table taller than a screen (verdict density SHOULD 1).
- Rows per 3.5. Every row's primary cell is a link to the thing it names (spec to its BiS or Guide, player to the character).
- **Wide tables at 360** (rankings, reports, guild rosters): the table scrolls inside its panel (`overflow-x: auto`, `scrollbar-width: thin`), never the page. The first column is sticky (`position: sticky; left: 0`) with an **opaque** fill (`--color-raised`, plus `--color-row-even` on even rows, `#38291d` on hover) so content never shows through, and a right edge shadow `--shadow-sticky-col: 6px 0 8px -4px rgb(0 0 0 / .55)` (**derived**) that appears only once the table is scrolled (a scroll-driven class set by existing `lib/scroll-fade.ts`). The first column is 140 px at most and holds the crest and the name; its text ellipsises only if the name exceeds the width and the full name is the cell's `title`.
- Tags in cells per 3.6; copy CSV, sort and filter per page (section 9).

### 3.10 Tooltips, overlays, popovers, dropdown menus, toasts

- **Item and spell tooltips** (`ItemTooltip.svelte`, `GameTooltip.svelte`, `BisTooltipHost.svelte`, `ItemHover.svelte`): the client's dark tooltip, unchanged: ground `--color-tooltip` `#060914`, edge `#8b8f9c`, inner `#2b3040`, yellow `#ffd100`, radius 4 px, `--shadow-overlay`. Item names use the quality colour (text variants for rare and epic on dark, `--color-rarity-rare-text` 5.2:1, `--color-rarity-epic-text` 4.86:1 on panel). The tooltip never takes leather or paper. Hover, focus and tap open it (tenet 2); Escape closes.
- **Simple tooltips** (`.tb-tip`): on paper, ink `#24180e` ground with `#f7eedb` 13/20 text, radius 3 px. On leather, a plain panel with gilt hairline, 13/20 `--color-text`.
- **Popovers and dropdown menus** (`BarPopover.svelte`, `bar-popover.css`, the account menu, the Boost panel, the bell and mail lists, `FilterPopover`): leather panels (3.3), `--shadow-overlay`, opening 8 px below the bar's tear onto the desk (never drawn on paper). Menu items 40 px, hover `rgb(255 226 180 / .06)` with text `--color-gold-hover`, focus-visible 2 px inset gold ring, active `--color-pressed`, disabled `#8f8577`. Loading: `Skeleton` rows. Empty: "Nothing new" / "No messages" (existing `topbarCopy`). Error: "Notifications did not load." / "Messages did not load." with "Try again".
- **Modals** (`Overlay.svelte`, `ConfirmDialog.svelte`, `Sheet.svelte`, `UiSheet.svelte`): a plain panel, `--shadow-overlay`, 16 px padding, over a scrim `rgb(10 6 4 / .72)` (**derived** from the desk wash). Focus moves in, is trapped (`lib/ui/focus-trap.ts`), and returns on close. The destructive button is primary oxblood, the cancel is secondary. Under `prefers-reduced-transparency` the scrim is `rgb(10 6 4 / .92)`.
- **Toasts.** The site has no toast primitive and this spec does not add one. Transient confirmation stays inline ("Copied" on `CopyButton`, a status line under a form). If a lane needs a toast, it is a new shared component and its own design review (tenet 10). When it exists it is a plain panel, `role="status"`, 40 px high, a 3 px left edge (`--color-kill` success, `--color-wipe` error), no entrance motion.

### 3.11 Talent planner trees

Files: `ui/TalentTree.svelte`, `TalentTrees.svelte`, `TalentButton.svelte`, `talent-tree.css`, `components/planner/*`.

- Each tree is a flat panel (`ui-surface-flat`): the top-lit gradient would wash the 44 px under the header and the icon grid starts at 44 px anyway (verdict ux risk). The tree's header band is 44 px, holding the tree name (Marcellus 18/22 `--color-cream`) and the points spent ("31 points" `--color-muted`).
- Talent icons are the game's, never retinted. Their frames keep the game's semantics: maxed gold `#ffec71`, available green, locked grey desaturated by the existing CSS filter only. Rank counters 12 px 700 white on a `#050302` chip. Connectors `--color-muted` at 60%.
- Hover and focus open the shared item or spell tooltip (3.10). Focus-visible: 2 px `#ffec71` ring, 2 px offset, on the icon. Active: pressed icon gets `--color-pressed` behind it. Disabled (a locked talent): no pointer, `aria-disabled`. Loading: the tree's `Skeleton` at final height. Empty (no spec chosen): "Pick a spec to see its talents." Error: "The talents did not load." and "Try again".
- The planner has no gear panel, weights or band control (the one-job-per-page rule); it links to BiS and the sim.

### 3.12 Charts

Files: `components/chart/*`, `ui/Spark.svelte`, `sim/DpsDistribution.svelte`, `rankings/*`, `report/*`.

Charts draw on a flat panel (3.3, no grain under lines). Every series colour holds 4.5:1 on `#2b1d13`. Measured:

| Series | Colour | On `#2b1d13` | Notes |
|---|---|---|---|
| Class colours | existing nine | 4.83 to 16.31 | all pass |
| Kill, wipe, death | `#7fd48a`, `#f0736b`, `#ff5a5a` | 9.07, 5.72, 5.33 | pass |
| Gain, warn | `#32ae88`, `#d66e28` | 5.86, 4.75 | pass |
| Alliance, Horde text | `#6fb1ff`, `#ff6b5c` | 7.31, 5.83 | use these, not the `-bar` fills (3.39, 3.00) |
| Parse grey | text variant `#8c8c8c` | 4.85 | `#666666` is 2.84, do not use as a series |
| Parse green, orange, pink, gold | `#1eff00`, `#ff8000`, `#e268a8`, `#e5cc80` | 11.93, 6.48, 5.26, 10.31 | pass |
| Parse blue, purple | `#0070ff`, `#a335ee` | 3.70, 3.34 | fail; series use the quality text variants `#3d94f0` (5.20) and `#b866f5` (4.86) |
| School colours | the seven in `tokens.css` | 5.53 to 14.29 | pass |
| Axis, grid | grid `--color-line-soft` with `--color-row-rule-hi`; axis labels `--color-muted` 12/16 | 9.56 | |

The chart tooltip (`ChartTooltip.svelte`) is a plain panel. The crosshair is a 1 px `--color-muted` line. Series are distinguished by more than colour where two share a hue (line dash or end marker). Legend entries are buttons with the 3.0 states. Loading: `Skeleton` at plot size. Empty: "No data for this fight yet." Error: "The chart did not load." with "Try again". A chart never animates on load under reduced motion and has no glow.

### 3.13 Long-form guide prose

Files: `ui/ReadingPanel.svelte`, `ReadingSection.svelte`, `Prose.svelte`, `components/guides/*`.

A flat panel: no tile, no top-lit gradient (`ui-surface-flat`), fill `#2b1d13`. Prose is 16/26 `--color-text` (13.51:1). `--measure-reading` becomes `70ch` (it is 720 px today). Headings Marcellus cream (h2 24/30, h3 18/22). Links `--color-gold` underlined, hover `--color-gold-hover`. Inline code JetBrains Mono on `--color-trough`. Spell and item names in running text are the shared icon-and-quality-colour inline (tenet 2 and 3). Blockquotes get a 3 px `--color-gilt` left edge. Guide prose never quotes nightly numbers: scale factors, DPS and counts render from data at build time. The class colour appears in the title (24 px and larger) and in spell names only when they sit on the flat panel.

### 3.14 Guild surfaces and boosted cards

Files: `components/guild/*`, `GuildShell.svelte`, `GuildLanding*.svelte`, `guild/directory/*`, `guild/recruit/RecruitCard.svelte`, `support/*`.

- **Boost frame mapping** (decided here): level 0 and I are plain; **II is framed** (bookplate rule, seal 32 small set in the card's top left); **III is lead** (gilt bookplate rule, seal 48 growing set, no fleuron in a list). A card is one panel; its frame never doubles. On the guild's own page the header is the hero card (3.5): crest, name, level seal 48 and up, the existing cave painting (`--raid-art`, `cave-800/1600.webp`) behind it under the same veil as Home, with the fleuron.
- Rosters, readiness boards, signups and raid rows use the rank row (3.5) and wide table (3.9) rules. Signup states (Yes, Bench, Maybe, Late, No) keep their existing four-sign-up-choice pattern and colours; each state also has a text label (never colour alone).
- Officer-only controls are secondary buttons; the destructive one asks through `ConfirmDialog`.
- Gate: `guild-officer` persona on every guild screen.

### 3.15 Forced colors, prefers-contrast, reduced motion

| Mode | Behaviour |
|---|---|
| `forced-colors: active` | `.desk`, `.paper`, `.tear-*`, `.tear-gutter` and every texture: `display: none`. Page `Canvas`/`CanvasText`. Panels: `border: 1px solid CanvasText`, no shadow. The nav and bar are separated by a 1 px `CanvasText` line. Current door: `background: Highlight; color: HighlightText`. Own row: `border-left: 3px solid Highlight` plus the hidden "You" text. Focus: `outline: 2px solid Highlight`. Tier letters: `CanvasText` on a `CanvasText` border. Bars: `forced-color-adjust: none` on the fill only so the class colour stays; the trough gets `border: 1px solid CanvasText`. Buttons: `ButtonFace`/`ButtonText` with a 1 px `ButtonText` border; primary is `Highlight`. Icons: `currentColor`. |
| `prefers-contrast: more` | Tile layers off (flat `#1a120c`, `#2b1d13`, `#ebe1cb`). Gilt hairline to `rgb(216 178 90 / .8)`. `--color-muted` becomes `--color-text`. Row rules `rgb(0 0 0 / .6)`. Secondary edge to `#d8b25a`. Focus ring 3 px. Ribbon and ink unchanged (already above 6:1). |
| `prefers-reduced-motion: reduce` | Texture fade 0 ms, row transitions 0 ms, drawer appears without sliding, skeleton shimmer off (existing), no smooth scroll. The design has no other motion. |
| `prefers-reduced-transparency` | Scrim `rgb(10 6 4 / .92)`. |
| `print` | Ink on white, no textures (2.7). |

---

## 4. The one question per page type, and what changes

Every page keeps one job (the one-job-per-page rule) and the question it answers must be visible without scrolling at 360 x 640 and 1280 x 720. Shared changes on every page below are the shell (3.1), the leather header (3.2), panels (3.3) and the state vocabulary (3.0). The table lists only what is specific.

| Page | The question | Visible without scrolling | What changes | Verdict items it carries |
|---|---|---|---|---|
| Home, signed in | "What do I do next for my character?" | spec card with the gap to #1, its two buttons, and the BiS gap row with the top 3 upgrades | 4.1 | ux MUST 4, wow MUST 1, ai-slop MUST 1 and 2, density SHOULD 5 |
| Home, signed out | "Which spec is mine?" | the hero-art band with Sign in, and the class picker's first row | 4.1 | wow MUST 1, ai-slop MUST 1 and 2 |
| Tier list | "Where does my spec rank?" | hero (or one line on phone), then the table with the player's row | 4.2 | wow MUST 2 and 3, ux MUST 3, 5, density MUST 4 and 5 |
| BiS (spec page, landing) | "What do I wear and where do I get it?" | the paperdoll and the readout in its well | 4.3 | density MUST 1 to 3, wow MUST 4 and 5, wow SHOULD 7 |
| Guides | "How do I play it?" | the answer block, then the lanes | 4.4 | ux risk "long-form" |
| Sim | "What does my gear do?" | the character strip and the result figure | 4.5 | ux risk "charts" |
| Planner | "Which talents?" | the trees and the summary bar | 4.6 | ux risk "planner" |
| Rankings | "How do I compare?" | the filter bar and the player's row | 4.7 | ux risk "wide tables" |
| Logs, reports | "What went wrong in the pull?" | the report head, the damage table, own row marked | 4.7 | ux risk "charts, wide tables" |
| Guild pages and directory | "How is my guild doing and what does it need?" | the guild header card, then the week's board | 4.8 | boost frames, guild-officer |
| Settings, account, setup, connect | "Is my account right?" | the form and its state | 4.9 | forms, ux risk |
| Support (boosts, levels) | "What does boosting give my guild?" | the level and the meter | 4.9 | seals |
| Legal, changelog, creators, text pages | "What does it say?" | the text | 4.10 | prose |
| 404 | "Where was I going?" | a line and the next step | 4.10 | none |

### 4.1 Home

Tenet 14 applies: the page leads with the player's character and the next step, never a slogan or a feature list. There is no marketing hero.

**Signed in** (`components/home/HomeSignedIn.svelte`, `HomeCharacter.svelte`, `HomeUpgrades.svelte`, `HomeSpecWeek.svelte`, `HomeFeed.svelte`; the page is `pages/index.astro`). Order, top to bottom, inside the standard page column (gutter 48, `--page-max`):

1. **Spec card** (3.5, `ornate`, art background). Behind the text the existing hero painting (`--hero-art`), darkened left to right; the art is a background, not a hero. It is the same component as the tier list's hero.
2. **BiS gap**, the card's own bottom row (a rule `--color-groove` with `--color-groove-hi` above it, 14 px padding): the count "11" in Marcellus 400 32/32 `--color-figure` with "slots not yet best in slot" (13/20 `--color-label`); "974.8 → 1,053.1 DPS" (current versus full BiS, 600 15/22, the full figure `--color-figure`); the top three upgrades as item rows (`ItemIcon` 40 px with quality border, item name in quality colour text variant, "Head · +22.4 DPS" 13/20 muted); the "Your BiS list" secondary button at the right (below the upgrades on phone). Each upgrade is a link with the item tooltip (tenet 2).
3. **Two equal columns** from 1024 (gap `--gap` 24), stacked below. Left, **This week** (plain panel): title "This week" Marcellus 22/28, then "Since build {build} went live, {date}" 13/20 muted. "Tier moves": five rows, each the spec's crest 28, name in class colour, "▲ #4 → #2" (green `--color-kill` up, `--color-wipe` down; arrow plus numbers, never colour alone) and the DPS figure. "New best in slot": five rows, each item icon, item name (quality text colour), "{spec} · {slot}", and the source at the right, `text-overflow: ellipsis` only on the source. Right, **Tier list excerpt** (plain panel): "Tier list" with `FactionLabel` and "damage, level 60", "All 20 specs ›" in gold, the top 5 rows in the rank-row spec (49 px, bar, DPS, gap), and the player's row appended with the own-row marker when it is outside the top 5 (a 1 px groove with a centred "…" in muted separates it from the top 5).
4. Nothing else. A page must not end with more than 120 px of empty desk above the footer at any width (verdict ai-slop MUST 2, wow MUST 1, density SHOULD 5). If the data is thin (no log yet) the "This week" block still renders its tier moves and new BiS items, which come from the nightly build and always exist.

The BiS gap is computed from the character's imported gear. When the character's gear is not imported, the gap row shows "{Name}'s gear isn't imported." with the secondary button "Open in the sim" (copy from the shipped addon-fallback; no invented example). The mock's example gear is for review only; the shipped page never shows assumed gear.

**Signed out.** (a) A compact band, as tall as the mock's (170 px at 1440, 160 px at 390): the existing hero painting behind a veil, "Pick your spec" in Marcellus 28/32 cream, "Build {build} · sims updated {date}" 13/20 muted, and the primary button "Sign in with Battle.net". The band is a plain panel with the art, not full bleed. No slogan or tagline sits in it. (b) "Best in slot by class": the class and spec picker (`ui/ClassPicker.svelte`): nine class cards in a grid, 4 columns at 1024 and up, 2 at 640 to 1023, 1 at below 640. Each card is a flat panel (3.3, the class name sits in the head), the ringed class crest 56 px, the class name Marcellus 400 20/24 in its class colour, and the specs as links in 13/20 gold underlined (each links to that spec's BiS). Cards are links with the 3.3 states. (c) The tier excerpt, `FactionLabel` defaulting to Alliance. The picker's first row is visible at 1280 x 720 and the Sign in button at 360 x 640.

States: signed-in skeleton (the existing `HomePlaqueSkeleton`) renders the card and the gap row at their final heights (no shift when `/v1/me` resolves; the signed-out page is replaced, not shifted, per the existing `data-session-hide`). Error: "Your character did not load." with "Try again", and the signed-out picker still shows beneath it.

### 4.2 Tier list

Reference: Wowhead's tier table and the Details! damage window. The mock is `f-lit-1440.png`; implement `components/tiers/TierPage.astro`, `TierRankRow.astro`, `TierSpecCard.astro`, `ui/RankList.svelte`.

- **Header.** PageHeader "Tier list at 60" (the level band) and the meta "Best in slot, raid buffs · vs a level 63 boss · 3 min · Updated 8 Dec" (copy from the data: the sim length and the date). The role tabs (Damage, Tanks, Healers) on the left; the `FactionLabel` toggle on the right; the ornamental rule under both.
- **Hero card above the table at every width.** No right rail (verdict density MUST 4: a rail holding one card above 600 px of empty desk fails at 1920). At 1920 and 2000 the content column is centred (`--page-max` from 1760: `clamp(1600px, 100vw - 160px, 1792px)`) and the table takes the column's full width.
- **Table.** 20 rows with the tier plates, own row marked, head row sticky. Column set at 1440: rank, spec (crest with spec icon and name), bar, DPS, vs #1. On phone: rank, spec, DPS over gap, no bar, as in `f-lit-390.png`; names may wrap to two lines and every row is 56 px high, so DPS and gap are always a two-line stack aligned right (verdict ux SHOULD 5). Tier boundary letters S, A, B, C, D from the data.
- **Faction default.** The toggle and the hero's "Alliance" follow the selected character's faction (verdict wow MUST 3).
- **Phone control rows** at 360: row 1 is the three role tabs; row 2 is the faction toggle at full width, two equal 40 px segments; then the hero line (40 px); then the table head. At 360 x 640 the player's row is reached within the first screen (about 365 px down) (verdict density MUST 5).
- **Sort and filter** (density SHOULD 1): a "Class" `Select` in the control bar filters the rows; "Copy CSV" is a secondary button in the table head (existing `CopyButton`). A "since last build" delta column and a trend need a history file that does not exist (section 13).
- States: loading skeleton rows (8), empty "Nothing to rank for this faction yet.", error "The tier list did not load." with "Try again". Tanks and Healers tabs each need their own capture.

### 4.3 BiS (spec page and landing)

Reference: the in-game character panel for the doll, Wowhead's BiS table for the source table. Files: `bis/BisSpecPage.svelte`, `BisSide.svelte`, `BisSources.svelte`, `BisSlotLines.svelte`, `BisItinerary.svelte`, `BisSpecRoute.astro`, `BisLanding*`, `lib/ui/paperdoll*.ts`.

- **Control bar** (one row at 1440): spec tabs (with spec icons, 3.5), level bands, the `FactionLabel` toggle, the gear preset, the race select (trough) with the data's best-race margin beside it ("Night Elf · best, 0%" from `race_sweep`), and "All sources" (trough select). Captions "Level" and "Gear" (3.2). The page title and the doll's title agree word for word with the control values; the doll title reads "Fury Warrior BiS" with the meta "Level 60 · Raid-ready" built from the controls, and "Pre-raid 60" is not a separate string.
- **Paperdoll** (`GuideBisDoll.svelte`/paperdoll): the warm frame, the oxblood LX medallion at the top left (the frame keeps the seal and drops no more ornament than the art has; verdict ai-slop SHOULD 2 asks to cut the filigree, which is the art itself, so the lane uses prompt 8's output when it arrives, section 8). Slot positions, item icons, gilt border and quality borders are unchanged. Empty slots show the traced slot glyph at 35% parchment. The player's equipped slot gains nothing; the doll shows the BiS pick.
- **The well (the frame's centre).** The 400 x 500 px parchment-to-umber well is the **slot readout**, never empty (verdict density MUST 1). It shows the shared item tooltip (`ItemTooltip.svelte`, the client's dark tooltip) for the selected slot, pinned in the well, then "Alternatives": up to three rows from `bands[60].slots[].alternatives`, each with icon, name in quality colour, DPS gain versus the pick, and the source. The default slot is the one with the largest `score` gain; hover and keyboard focus on any slot swap the readout; a tap selects on phone (where the doll is the two-column list in `f-lit-bis-390.png` and the readout is the item's own tooltip). Item level and required level come from the item data (tenet 8); when item level is not in the data it is omitted, not guessed (section 13).
- **What to stack** (`BisSide.svelte`): a plate. Rows: stat name (13/20 `--color-label`), a share bar (8 px, `--color-trough`, `--shadow-trough`, fill `#b8924a` with `inset 0 1px 0 rgb(255 255 255 / .22)`, width = the share of the top stat), the value (600 15/20 `--color-figure`), and "±0.08" (13/20 `--color-muted`, from `weights[].error`; "±<0.01" under 0.01). Then "1.00 = 1.479 DPS" from `dps_per_point` and `scale_error`, then the haste scale factor ("Haste, 1% = {n} DPS", `haste_scale_factor`) and "Expertise {n} to cap" (`expertise_to_cap`) when present. Then **Hit to cap** as three figures from `hit_to_cap`: "Hit on this set" "11%"; "Specials, 9% cap" "capped" or "{n}% to go"; "White swings, 28% cap" "17% to go" (12/16 label, 600 15/20 figure, in a ruled row). The mock's old "0% for specials, 17% for white swings" line is wrong; render only the data. Then the link "All stat weights in the sim ›" (gold).
- **Where to go** (`BisSources.svelte`): a table in a plate. Columns: Source (the only link, gold, then a kind chip: Dungeon, Raid, Crafted, Vendor, Quest, Reputation; chips are muted, 3.6), "BiS" (the count of BiS items from that source, right-aligned, `--color-figure`), "Items" (24 px item icons with quality borders, each with the tooltip). Rows are grouped by `slots[].source` and `source_kind`, sorted by count then name, ruled with `--color-line-soft`. A second muted line in the source cell carries the zone and level range when the data has it (loot.json), and the drop chance in the item's tooltip when sourced; otherwise nothing is shown, never a placeholder. Under the table, one line from `filtered_set_dps`: "Dungeons only: {n} DPS, {k} slots differ, {d} DPS below this set". Source names are the game's own (tenet 7); a source that is not in Forever's data is removed, not shipped (verdict wow MUST 5: the lane verifies every reputation name, including "Theramore Expeditionary Force", against the client tables and drops any that is not a Forever reputation).
- **Item text.** Item tooltips follow the client's wording: stats written as the client writes them ("Critical Strike Rating", "Hit Rating", not "Crit" and "Hit"), "Binds when picked up" versus "Binds when equipped", and "Requires Level 60" are taken from the item's own data, verified per tenet 8 (verdict wow MUST 4: the Lionheart Helm lines in the mock are not verified and must not be copied).
- **Phone.** Order: control rows, the doll as the two-column slot list with a 44 px row per slot, What to stack, Where to go. The "gear isn't imported" note and "Open in the sim" sit under the list as a framed note.
- States: loading skeleton at the doll's final aspect; empty weights "No weights for this spec yet."; error "The BiS list did not load." with "Try again". Capture BiS at 390 (verdict density, not covered).

### 4.4 Guides

Files: `components/guides/*`, `pages/guides/*`. Reference: the Wowhead class guide. Changes: the answer block (`GuideAnswer.astro`) is the hero-weight panel (framed, no fleuron since a page has one: the guide has no hero card, so the answer block is its `ornate` panel); lanes (`GuideBisLane`, `GuideRotationLane`, `GuideStatLane`, `GuideBuildsLane`, `GuideRacesLane`, `GuideExtrasLane`) are plain panels; running prose is the flat reading panel (3.13) at 70ch; the spec bar (`GuideSpecBar.astro`) is the tab strip (3.4). Class colour appears only in the title. Prose does not quote nightly numbers.

### 4.5 Sim and sim tools

Files: `components/sim/*`, `pages/sim/*`. Reference: the Details! window. Changes: result panels are plain panels; the result figure is the page's primary (one `--color-figure` 28 px figure); charts per 3.12; tables per 3.9 with the sticky first column; the buff panel and imbue rows use trough selects and switches (3.4, 3.8); the "server run finished" notice is the PageHeader notice line. The sim owns numbers; it links to BiS and the planner, never restates them.

### 4.6 Planner

Files: `components/planner/*`, `ui/Talent*.svelte`, `planner.css`. Trees per 3.11; the summary bar and share panel on plain panels; import box a trough field with a primary "Import" button; no gear panel, weights or band control (the page's one job is talents).

### 4.7 Rankings, logs, reports

Files: `Rankings.svelte`, `rankings/*`, `MyReports.svelte`, `RecentReports.svelte`, `report/*`, `logs/*`, `ReportRow.svelte`, `Upload.svelte`, `DropZone.svelte`. Tables per 3.9 (sticky first column at 360, own row marked, marked fight in `--color-here`); charts per 3.12; parse colours as text use the variants in 3.12; the drop zone is a trough with a 1 px dashed `rgb(216 178 90 / .55)` edge, hover fill `rgb(255 226 180 / .06)`, drag-over edge `#ffec71`; upload progress is a trough bar. Kill and wipe stay green and red with a text label ("Kill", "Wipe"), never colour alone.

### 4.8 Guild pages and directory

Boosted cards per 3.14. Directory (`guild/directory/*`, "Find a guild", "Looking for guild"): rows are rank rows; each card shows its crest, name, level seal (small set at 32 for II, growing at 48 for III), `FactionLabel`, and the Boost action (secondary). Recruiting cards use `RecruitCard.svelte` with `supportFrame`. The guild header is the hero card with the existing cave art (`--raid-art`). Gate: guild-officer.

### 4.9 Settings, account, setup, connect, support

Files: `Account.svelte`, `account/*`, `setup/*`, `Connect.svelte`, `support/*`, `GuildSettings.svelte`. Forms per 3.8 on flat panels; settings rows (`SettingsRow.svelte`) are ruled rows with a label left, a control right, 56 px; destructive actions through `ConfirmDialog`; the support page shows the level meter (trough, oxblood fill `#9e2a1e` over `--color-trough`) with the growing seals at 48 and up and the thresholds as data; copy keeps "Supported by".

### 4.10 Legal, changelog, creators, 404

Text pages use the flat reading panel (3.13) at 70ch on the desk with the leather header. The changelog's entries are ruled rows with the version in Marcellus 18/22 and the date muted. 404: the PageHeader title "That page is not in the book.", one line "Try the search, or go back to your character." (verbatim), and a primary button "Go home" (signed in: "Back to {Character}"). Nothing else; no illustration.

---

## 5. Copy (verbatim; no em dashes)

| Where | Text |
|---|---|
| Boost button | `Boost` |
| Drawer card | `Level II`, `6 boosts · 4 more for level III` (data), button `Boost Culture` (the guild's name) |
| Level III | `Level III, the top level` (existing) |
| Bell, phone | name `Notifications and messages, 4 unread`; sheet tabs `Notifications`, `Messages` |
| Bell, desktop | `Notifications, 3 unread`; mail `Messages, 1 unread` |
| Search | placeholder `Search characters and guilds` |
| Hero standing line | `#2 of 20 · [crest] Alliance` |
| Hero labels | `DPS`, `Gap to #1`, `#1` |
| Hero buttons | `Best in slot`, `Guide` |
| Hero phone line | `#2 · 1,053.1 DPS · −4.3%` |
| Home gap | `slots not yet best in slot`, `Your BiS list` |
| Home gear unknown | `{Name}'s gear isn't imported.` / `Open in the sim ›` |
| This week | `This week`, `Since build {build} went live, {date}`, `Tier moves`, `New best in slot` |
| Tier excerpt | `Tier list`, `{faction} damage, level 60`, `All 20 specs ›` |
| Signed out band | `Pick your spec`, `Build {build} · sims updated {date}`, `Sign in with Battle.net`, `Best in slot by class` |
| Hero boundary | `{n} DPS to {tier letter}` |
| Tier empty, error | `Nothing to rank for this faction yet.`, `The tier list did not load.` |
| BiS sections | `What to stack`, `Where to go`, `Hit on this set`, `Specials, 9% cap`, `White swings, 28% cap`, `capped`, `{n}% to go`, `All stat weights in the sim ›`, `Dungeons only: {n} DPS, {k} slots differ, {d} DPS below this set` |
| BiS empty, error | `No weights for this spec yet.`, `The BiS list did not load.` |
| Generic error button | `Try again` |
| Table | `Copy CSV` |
| Control captions | `Level`, `Gear` |
| Planner empty, error | `Pick a spec to see its talents.`, `The talents did not load.` |
| Chart empty, error | `No data for this fight yet.`, `The chart did not load.` |
| Popover states | `Nothing new`, `No messages`, `Notifications did not load.`, `Messages did not load.`, `Boosts did not load.` |
| 404 | `That page is not in the book.`, `Try the search, or go back to your character.`, `Go home` |

Numbers in the table are examples of the data-bound format; they render from data at build time and are never typed into prose. No slogan or tagline appears on any surface (owner 2026-12-08; tenet 14 now says the front door is "your character" signed in and "pick your class" signed out, with no slogan).

---

## 6. Responsive behaviour

| Width | Shell | Content |
|---|---|---|
| 1280 and up | 248 px paper nav, 56 px bar | Page column `--page-max` 1344 (gutter 48); from 1760 `clamp(1600px, 100vw - 160px, 1792px)` (gutter 64). Content is centred at 1920 and 2000 and every max-width container centres (wide-screen rule); a 1-up card row keeps its card width. |
| 1024 to 1279 | 72 px icon rail, tooltips | Same column, two-column blocks keep two columns. |
| 640 to 1023 | drawer menu, phone bar | Two-column blocks stack; class picker 2 up. |
| Below 640 | as above | Hero is one line (or Home's stacked card); tier plate 36 px; bars dropped; control rows stack (tabs, then toggle); item lists 2 columns on BiS. |

What never collapses: the three role tabs; the faction toggle (it moves to its own row); the player's own row; the active door's marker; the Boost action (it moves into the drawer card on phone); Hit to cap figures; the item tooltip on tap; the sticky first column of a wide table.

What collapses: the bar's Boost button, mail (merged into the bell's count on phone), the account's second line, the doll's readout well (becomes the slot list plus tooltip), bars in rows.

Spacing: page gutter 48 (64 wide), `--section-gap` 48, `--gap` 24, panel padding 14 px sides. The first element starts 16 px under the tear on desktop and 12 px under the bar on phone.

---

## 7. Performance and polish limits

- Lighthouse budgets in `web/lighthouserc.json` do not relax: performance 0.95 (0.9 on planner, logs, setup, guild and `/sim/{id}`, 0.85 on reports), accessibility 0.95, SEO 0.95, best practices 0.95 (warn), CLS at most 0.05, TBT at most 100 ms (200 on reports and `/sim/{id}`), LCP at most 2400 ms (2500 home, 2200 BiS spec and guild), mobile profile 360 x 640, 4x CPU, 1638 Kbps. Run the lhci shard for every URL the lane touches.
- **No layout shift from the book.** Paper, desk and tear have fixed pixel sizes from CSS variables (2.7, 2.8). Tiles load after first paint under flat colours of the same mean. The tear and its fringe are static assets that hydration never rewrites. The ribbon, the seal and the badges have explicit width and height. The hero and gap row hold their final height in the skeleton.
- **No missing-icon flash.** Crests, seals, spec icons and item icons have explicit dimensions and the existing `ICON_FAIL_SCRIPT` behaviour; a failed icon leaves no empty frame. Boost seal files are the exact sizes in 3.6.
- **No font swap.** Open Sans 400 and 600, Archivo 600 and Marcellus 400 stay preloaded (Base.astro). No new face is added. Marcellus at 28/32 and 32 px tier letters use the existing size-adjusted fallback.
- **JS.** The desk, paper, tear and ribbons are CSS and Astro, zero JavaScript. `FactionLabel`, `SpecHero` and the new rows are Astro components wherever they render at build time. Island budgets in `web/scripts/check-island-size.mjs` (planner, report, sim, sim tools, Rankings, Character, GuildShell, BisTooltipHost, BisSpecPage, listbox: each entry gzip and startup closure) do not rise for this redesign; a lane that cannot fit loads the weight through `import()` and records the measurement. `npm run postbuild` must pass.
- Scroll: no `filter` or `backdrop-filter` on scrolling content; the paper's `filter` is on a fixed, static layer; no per-row shadows blurrier than 7 px on rows. A 600 px scroll at 4x CPU shows no long task from paint.
- No glow, no pulse, no animated gradient anywhere (owner rule). The only transitions are 120 ms row and control fills and the 200 ms texture fade, all removed under reduced motion.

---

## 8. Other surfaces

One product: the same paper, leather, oxblood, gilt and Marcellus. Each surface below adopts the tokens through the shared `design/tokens/tokens.json`. Gate for all: `brand-consistency-reviewer` against the live web page; guild surfaces also `guild-officer`.

| Surface | Changes | Art it needs |
|---|---|---|
| **iOS and Android apps** (`apps/ios`, `apps/android`, `apps/shared`) | Native, not web views. Ground `#1a120c`; cards `#2b1d13` with the gilt hairline and 9 px radius, no tile (a flat surface is fine natively; a 40% grain tile is optional and last); navigation chrome in paper `#ebe1cb` with ink `#24180e`, with a straight (not torn) lower edge and the ribbon as the active tab mark; primary button oxblood, secondary gilt; class colours, quality colours, crests and game icons unchanged; the Boost seals from the v2 set; tier letters metal; the own-row marker per 3.5; text 15/20 minimum (12 for labels). `apps/shared/brand` regenerates from tokens.json. | App icon from `app-icon-v5-source.jpeg` at store sizes (iOS 1024, Android adaptive foreground and a flat dark leather background); the flat seal traced to vector |
| **Companion** (`companion/ui`, Windows and Mac) | Window ground `#1a120c`, a paper title bar with the seal, panels as 3.3 (CSS in `companion/ui`, the same tokens via the shared build), buttons 3.7, status lines with text not colour alone. | App icon v5 in the platform sizes, tray icon from the flat seal (16, 24 px) |
| **Addon** (`addon/ForeverSixty`, Theme.lua; spec `design/specs/2026-11-14-addon-brand.md` is superseded by this skin) | The hub window ground `#1a120c`; the header strip is paper (`#ebe1cb` texture file at 1x) with ink title text and the oxblood seal; section plates `#2b1d13` with a 1 px `#050302` border and gilt hairline (`rgb(216 178 90 / .42)`); tabs underline `#e0533c`; primary oxblood, secondary gilt; own row 3 px `#9e2a1e` edge and `rgb(216 140 90 / .035)` tint; item and spell icons and tooltips stay native. Theme.lua reads the new tokens from the generated Lua table. | Paper and panel tiles as 256 px TGA or BLP for the addon, the seal as a TGA, the crests as today |
| **Discord bot embeds** (`api/internal/discordbot/components_v2.go`, `notify/discord.go`) | The container accent colour (`accent_color`) is oxblood `#9e2a1e` (decimal 10365470) for general posts; success and failure keep their own accents; the server banner is the existing Discord banner (`design/assets/art/discord-banner-*`, optionally with the warm grade of 2.6); the bot's avatar is the oxblood seal (`discord-icon-seal-v4-512.png` is replaced by a v5 export). Text stays terse game words, no em dashes. | The existing banner, bot avatar 512 x 512 (seal v5) |
| **Store listings** (`design/listing`: CurseForge, Wago, App Store, Play Store) | Listing icon is the oxblood seal or the app icon; gallery captures are rebuilt from the new site (BiS, tier list, home, the addon window, the app) via `gen_gallery.mjs`; description copy is unchanged except any "teal" or "blue" wording; feature graphics use the existing `og-art.jpg` painting on leather. | Gallery captures after the web ships; a 1024 x 500 feature graphic from `og-art.jpg`; the listing logo |
| **Favicon** | `favicon.svg` and `favicon.ico` from the flat oxblood seal (24 px and below), `apple-touch-icon.png` (180 px) from the app icon v5; `web/public/seal-400.png` regenerated from the painted seal. The `<link rel="icon">` set in `Base.astro` is unchanged in shape. | Flat seal traced to vector; app icon exports |
| **Social and OG images** (`web/src/pages/og/[...path].png.ts`) | A 1200 x 630 card: the existing `web/public/art/og-art.jpg` as the base (optionally with the warm grade of 2.6) under a parchment title area, the title in Marcellus ink on the parchment area, the spec crest and a data figure (rank, DPS) on tier and BiS cards, the seal in a corner. A new `ogVersion` per data build stays. | The existing `og-art.jpg`; nothing to wait for |

**Art still outstanding from the owner** (everything else in `design/assets/art/source/` is delivered):

1. Paperdoll frame v2 (prompt 8, `paperdoll-frame-v2-source.jpeg`); until it arrives the interim is the warm remap (`doll_warm.py`, `paperdoll-frame@{1x,2x}-glyphs.webp`).

The hero, raid, social and Discord art are not outstanding: the existing images are used (owner 2026-12-08), and the painted set of prompt 14 and the generated plates (`hero-plate-source.jpeg`, `raid-plate-source.jpeg`, `social-plate-source.jpeg`, `discord-banner-v5-source.jpeg`) are not used.

Tracing work the build owns (not the owner): the flat seal to SVG, the slot glyph sheet to per-slot SVGs, the app icon exports, the optional warm grade of the existing hero, cave, OG and Discord art, the five texture exports.

---

## 9. Per-page behaviours that were asked for and are not in the mock

Resolved in the spec, built by the named page step:

| Ask | Verdict | Resolved in |
|---|---|---|
| Sort and filter by class, Copy CSV, sticky header, row links | density SHOULD 1 | 4.2 (a "Class" select, `Copy CSV`, sticky head, links) |
| Faction rank, distance to the next tier, #1 spec's crest | density SHOULD 2 | 3.5 hero card (rank in the standing line, the boundary line, the #1 name in class colour with its crest at 20 px) |
| Merge BiS control rows | density SHOULD 3 | 3.2, 4.3 |
| Keep the boosted nav card | density SHOULD 4 | 3.1 |
| Sticky bar at scroll | ux MUST 5 | 7, 10 (captures) |

---

## 10. Rollout order

Each step lands as one lane, per the batch-landings rule (one integrator pushes). Lanes run only their touched tests and the lhci shard for their pages; shared-layout steps (1 and every step that edits `Base.astro`) run the full web vitest, the full Playwright suite and the lhci shard. Persona gates run on screenshots, never on diffs; none is skipped.

Capture set for every step unless a row says otherwise: widths **360, 390, 1024, 1440, 1920, 2000**; states default, hover (one row, one button, one door), focus-visible (keyboard) on one row, one button and one door, loading, empty, error; plus **scrolled 600 px at 1440 and at 390** on any page with a sticky bar. Side by side with the mock at 1440 and 1920 for pages the mock shows. File them under `design/reviews/2026-12-08-book-redesign/<step>/`.

| Step | Lane | Scope | Extra captures | Gates |
|---|---|---|---|---|
| 0 | Tokens and assets | `design/tokens/tokens.json` and `build.mjs` (new and changed values, section 2), generated `tokens.css`, the retired-token guard (2.5), texture exports and `emit_tear.py` outputs, seal and boost files, `lib/ui/assets.ts`, `lib/support.ts` picker. No visible page change beyond colour. | A token table diff; contrast table run of 3.12 and 2.4 values | ux-designer |
| 1 | Design system | The shell (3.1), desk and paper layers and tear (2.7, 2.8), leather header (3.2), panels and frames (3.3), tabs, toggle, selects (3.4), `FactionLabel`, buttons (3.7), forms (3.8), rows and tables (3.9), tooltips, popovers, modals (3.10), tags and seals (3.6), forced-colors, contrast and motion fallbacks (3.15). Proved on `web/src/pages/design-sheet.astro` (extend it into the acceptance sheet: every component in every state) and on the tier list. | The design sheet at all six widths; phone drawer open and closed; every nav state; Boost button B at level 0, I, II and III; bell badges at 0, 1, 99, 100; forced-colors and prefers-contrast captures; the scrolled bar at 1440 and 390 | ux-designer, wow-player, ai-slop, info-density |
| 2 | Tier list | 4.2, `SpecHero`, per-spec icons (blocker until they exist), faction default | Damage, Tanks, Healers at 360 and 1440; Alliance and Horde; the player's row on phone | ux-designer, wow-player, ai-slop, info-density |
| 3 | BiS | 4.3, the well, the paperdoll, What to stack, Where to go, accuracy checks of every tooltip line and every source | BiS at 390 and 1440 with Fury, a caster and a healer; hover and keyboard on slots; the item readout in all slot kinds | ux-designer, wow-player, ai-slop, info-density |
| 4 | Home | 4.1, the hero art (graded and ungraded side by side, 2.6), the gap, This week, the excerpt, signed out band and picker | signed in, signed out, signed in with no imported gear, the skeleton, at all six widths | ux-designer, wow-player, ai-slop, info-density |
| 5 | Guides | 4.4, the flat prose panel at 70ch | one long guide at 360 and 1440; the lanes | ux-designer, wow-player, ai-slop |
| 6 | Sim and sim tools | 4.5, charts per 3.12 | a finished sim, a running sim, an error; every chart series at 4.5:1 | ux-designer, wow-player, info-density |
| 7 | Planner | 4.6, trees per 3.11 | a full tree, hover tooltips, an import error | ux-designer, wow-player, ai-slop |
| 8 | Rankings, logs, reports | 4.7, wide tables at 360, charts | a report at 360 with the sticky first column scrolled; the own row; a marked fight | ux-designer, wow-player, info-density |
| 9 | Guild pages and directory | 4.8, boost frames I to III side by side, the guild header, rosters, signups | frames for level 0, I, II, III in one directory capture; officer and member views | ux-designer, wow-player, ai-slop, info-density, guild-officer |
| 10 | Account, setup, support, connect | 4.9 | every form state; the support meter at each level | ux-designer, ai-slop, info-density |
| 11 | Legal, changelog, creators, 404 | 4.10 | one of each at 360 and 1440 | ux-designer, ai-slop |
| 12 | Favicon, OG, store listings | section 8 rows | the OG card for tier, BiS and home; the favicon at 16, 24, 32; the store gallery | ux-designer, brand-consistency |
| 13 | Companion | section 8 | the window at its minimum and default size; every tab | ux-designer, brand-consistency |
| 14 | Addon | section 8, Theme.lua, media | the hub window on every tab in game (client screenshots) | ux-designer, wow-player, brand-consistency |
| 15 | Discord bot | section 8 | the general, success, failure and guild-raid embeds in a test server | brand-consistency, guild-officer (guild posts) |
| 16 | iOS and Android | section 8, `apps/shared` regeneration | every tab in dark mode at the two sizes the app captures use (`design/listing/capture-apps.sh`) | ux-designer, wow-player, ai-slop, info-density, brand-consistency, guild-officer (guild screens) |

Steps 2 to 4 may run in parallel lanes after step 1 lands; steps 5 to 11 in parallel after 2 to 4; 12 to 16 after 4. Each lane's report records the persona verdict file names.

---

## 11. Verdict traceability

Every MUST is resolved here or assigned to a named page step.

| # | MUST | Resolution |
|---|---|---|
| ux 1 | Phone has no way to boost | 3.1 (drawer card with the 40 px "Boost <guild>" button); step 1 |
| ux 2 | No interaction states | 3.0 and each component; step 1 |
| ux 3 | Two red ribbons mean different things | 0 (own row is an edge, not a ribbon), 3.5; step 1 and 2 |
| ux 4 | Home contradicts the decisions and tenet 14 | 4.1; step 4 |
| ux 5 | No scrolled capture | 10 (required captures), 12 (acceptance); steps 1 to 4 |
| ux 6 | `background-attachment: fixed` | 2.7 |
| wow 1 | Home leads with a campfire painting and a feature pitch | 4.1; step 4 |
| wow 2 | Spec icons are shared across specs | 3.5 per-spec icon in the ringed crest; blocked on the icon files (section 13); step 2, then 3 and 4 |
| wow 3 | Default faction ignores the character | 0, 3.4, 4.2, 4.3; steps 2 and 3 |
| wow 4 | Lionheart Helm tooltip data and "rating" wording | 4.3 "Item text", accuracy check per tenet 8; step 3 |
| wow 5 | Non-Classic reputation in Where to go | 4.3 Where to go, verification before ship; step 3 |
| ai-slop 1 | Hero slogan and generated watercolour | 4.1 (no slogan; the generated art is dropped and the existing painting is a background behind a veil, decided); step 4 |
| ai-slop 2 | 300 px of empty desk under the hero | 4.1 point 4 (no more than 120 px empty above the footer); step 4 |
| density 1 | BiS frame centre empty | 4.3 the well is the slot readout; step 3 |
| density 2 | What to stack is thin and the hit line is wrong | 4.3 What to stack; step 3 |
| density 3 | Where to go is a flat wrap of links | 4.3 Where to go table; step 3 |
| density 4 | 1920 rail holds one card above empty ground | 4.2 (hero above the table at every width, no rail); step 2 |
| density 5 | Phone hero pushes the table below the fold | 3.5, 4.2 (one line, player's row within the first screen at 360 x 640); step 2 |

All SHOULDs not listed above are resolved in the section named in the "Verdict items" column of 4 or in 3: ux SHOULD 1 to 11 in 3.4, 3.5, 3.1, 3.2, 3.6; wow SHOULD 1 to 8 in 4.3, 3.6, 4.2, 3.2; ai-slop SHOULD 1 to 6 in 3.5, 4.3, 3.3, 3.6, 3.1; density SHOULD 1 to 6 in 4.2, 3.5, 3.2, 3.1, 4.1. One verdict item was declined: ux "pick Boost A". The owner decided B, so B ships; the cost the verdict named (B is the heaviest object in the bar and competes with the nav ribbon) is accepted and the lane reports whether the first-read order on the shots is nav ribbon then page title then Boost.

---

## 12. Acceptance checks

**Contrast floors (measured on the render, not the token).** Normal text 4.5:1, large text (24 px, or 18.66 px bold) and state indicators 3:1, charts' series 4.5:1 (this spec's stricter floor).

| Pair | Ratio | Floor |
|---|---|---|
| `#efe9e0` on `#2b1d13` | 13.51 | 4.5 |
| `#cfc5b6` on `#2b1d13` / on the lit top (`#403124`) | 9.56 / 7.32 | 4.5 |
| `#ffec71` on `#2b1d13` | 13.58 | 4.5 |
| `#d8b25a` on `#2b1d13` | 8.10 | 4.5 |
| `#f7eedb` on `#9e2a1e`; on hover `#b0321f` | 6.49; 5.48 | 4.5 |
| `#24180e` on `#ebe1cb`; muted ink `#5e4a36` | 13.34; 6.44 | 4.5 |
| `#7b2219` on paper | 7.75 | 4.5 |
| white on `#9e2a1e` (count pill) | 7.49 | 4.5 |
| `#fbf3e2` on the ribbon `#9e2a1e` | 6.78 | 4.5 |
| Tier plates S, A, B, C on the panel | 8.10, 9.69, 5.55, 5.43 | 4.5 |
| `#e0533c` underline on the panel | 4.25 | 3 |
| `#9e2a1e` edge on the panel (plus the 1 px `#e0533c` beside it) | 2.18 (4.25 with the second line) | 3 |
| Quality text on the panel: rare `#3d94f0`, epic `#b866f5` | 5.20, 4.86 | 4.5 |
| Item names always on the dark tooltip: rare `#0070dd` 4.13, epic `#a335ee` 4.07 | | tooltip ground, client behaviour |
| Class colours on the panel: warrior 6.45, paladin 7.23, hunter 9.53, rogue 14.28, priest 16.31, shaman 4.83, mage 8.22, warlock 5.27, druid 6.32 | | 4.5 |
| Class colour on a hovered row (alpha .025) and the own row (.035): shaman | about 4.55, 4.57 | 4.5 |

Every class colour is verified in every place it appears as text: row, hero left 52%, class card head (flat), chart label. The lane's report lists the measured ratio for the worst case per class.

**Budgets.** Lighthouse per `web/lighthouserc.json` (section 7); island sizes per `web/scripts/check-island-size.mjs` (entry, startup closure); asset limits per `web/scripts/asset-budget.mjs`; texture total about 150 KB on first view; plates 60 KB (800) and 150 KB (1600); only `paper.webp` is preloaded.

**No CLS from the book.** The Lighthouse CLS median is at most 0.05 on every URL in `lighthouserc.json`; a recorded layout-shift trace of the tier list and BiS at 360 and 1440 shows 0 shifts attributed to `.desk`, `.paper`, `.tear-*`, the hero, the seals or the badges; throttle the texture requests to 5 s and confirm only grain appears late.

**Scrolled sticky captures.** Tier list and BiS at 1440 and 390, scrolled 600 px: content passes under the paper and the gutter without showing in the 16 px gap; the stuck control bar stops below the gutter and is the desk colour with no seam; the lamp does not move; the active ribbon stays.

**Widths.** Every page is captured at 360, 390, 1024, 1440, 1920 and 2000 (the owner works at about 2000). At 1920 and 2000: the header rule and panels share the content column's edges; nothing stretches edge to edge; no panel holds one card above empty ground; 1-up card rows keep card width.

**Guards (tests).** (1) The retired-token grep (2.5). (2) `FactionLabel`: no faction word rendered without a crest. (3) No glow or pulse: no `animation` with `box-shadow` or `opacity` loops outside the existing skeleton shimmer. (4) No em dash in any shipped string (existing slop-copy test). (5) Boost seal never rendered below 24 CSS px. (6) No file reads `background-attachment: fixed`. (7) Every `Frame ornate` count per page is at most 1.

**Ship test.** A lane's page is NOT shippable if any of: a plain table where an icon, quality colour or tooltip was available; a class colour under 4.5:1 as text; a layout shift from a texture; a page ending in empty desk; a second fleuron; a faction name without its crest; a hover-only fact.

---

## 13. Could not settle (needs the owner or data)

1. **Per-spec icons.** The tier list and picker need each spec's own talent-tree icon (verdict wow MUST 2). The asset set in the repo does not have them per spec. Data or art lane must supply `spec -> icon file` before step 2 can ship the icon column.
2. **Tenet 14 wording.** Settled: `docs/tenets.md` now says the front door is "your character" signed in and "pick your class" signed out, with no slogan (owner 2026-12-08).
3. **Gilt level-III rule and the second own-row line.** The gilt bookplate (`--bookplate-gilt`, stroke `rgb(216 178 90 / .6)`) and the 1 px `rgb(224 83 60 / .7)` line beside the oxblood own-row edge are this spec's derivations, made to give level III a distinct frame without a second fleuron and to lift the own-row edge from 2.18:1 to a visible 3:1. The owner may veto either.
4. **Data not yet exported:** item level per slot (BiS readout), a per-build tier history for the "since last build" column, drop chance per source beyond loot.json coverage.
5. **Art outstanding:** the paperdoll frame v2 (prompt 8) only.
