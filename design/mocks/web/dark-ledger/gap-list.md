# Dark ledger: gap list (reference vs current live)

Reference: `reference-tiers-2576.png` (owner's Nano Banana image of /tiers, 2749 x 1472 px, read here
scaled to 2576 CSS px wide). Current: `baseline-tiers-2576.png`, the fixture build at commit 1e46b5967,
/tiers?faction=horde signed in as a Horde Fury Warrior, 2576 x 1380. Every `gap-*.png` beside this
file is a crop pair, reference left and current right, same CSS scale (zoomed 2x or 3x where noted).
Colours below are averaged samples from those regions.

The one-line summary: the reference is the same layout and the same data, rebuilt in a darker
**material** (umber leather chrome instead of cream paper) and **ornament** (gilt corner brackets,
filled metal tier plates, bevelled enamel and gilt buttons, a painted landscape behind the header).
Type, icons, class colours and copy are already the same.

## 1. Chrome: top bar and side nav (`gap-topbar.png`, `gap-sidebar.png`, `gap-torn-corner.png`)

| | Reference | Current |
|---|---|---|
| Chrome surface | dark umber leather, sampled `#251c13` (nav) and `#332317` (bar, lit toward the top), fine grain, faint mottling | cream paper `#eae1cb` |
| Text | cream `#f2e6cf`-ish, nav labels in the same sans | dark ink |
| Icons | bronze/brass tinted, softly embossed | flat dark ink |
| Section heads (LOGS, GUILDS) | small caps, tracked, muted bronze, hairline rule to the right | same structure, ink on paper (already right apart from colour) |
| Torn edge | ONE continuous deckle: along the bar's bottom and down the nav's right side. The edge has a lighter fibrous rim (a raised grey-umber core showing through, ~1-2 px) and a tight dark shadow onto the canvas. The bar's torn bottom laps over the top of the nav. | two separate tears in cream, the white paper core visible, the bar edge a separate band |
| Canvas | `#16110c`, near flat, very slight vignette | `#140d08` with a lit wash near the top; close |
| Nav width | ~295 px | ~255 px |
| Bar height | ~68 px to the torn edge | ~56 px |
| Nav item pitch | ~50 px | ~42 px |
| Active item | oxblood ribbon with gold top and bottom edge lines, swallowtail end reaching past the torn edge onto the canvas | oxblood ribbon with dashed stitch lines; already reaches past the edge. Swap stitches for gold edge lines, deepen to a satin red-orange highlight |

Verified on a 4x zoom of the nav's full height (`sidebar-edge` crop in the working notes): the
reference has **no** tooled inner border line and **no** brass pins on the nav. Do not add them.

Components: `components/shell/SideNav.astro`, `components/shell/TopBar.astro`, `styles/nav.css`,
`styles/shell.css`, `styles/book.css`, tear art `public/art/book/tear-h.svg` / `tear-v.svg` /
`tear-c.svg`, paper tile `public/art/book/paper.webp` (needs a leather counterpart). Tokens in
`design/tokens/tokens.json` (chrome surface, chrome ink, chrome icon, edge rim, edge shadow).

## 2. Boost (`gap-boost-box.png`, `gap-topbar-right.png`)

- **Nav boost card: missing entirely today.** Reference: a small parchment card (`#d1bd9c`, darker
  than our cream, aged) at the bottom of the nav, double ruled border with small corner ticks; a
  hex-badge icon and "Boost" in ink; a recessed progress track with a gold fill; "0 boosts · 3 more
  for level I"; an oxblood enamel bevelled button "Boost {guild}" (here "Boost Culture"). This is the
  only parchment surface left in the reference's chrome, which makes it read as a note pinned to the
  leather. Nothing in `components/shell/` renders it; the data and wording live in
  `components/shell/topbar/BoostPanel.svelte`, which a nav card should reuse rather than restate.
- **Top bar Boost:** reference is a gold-rimmed oxblood enamel pill (bevelled, chamfered ends) with
  a small round red seal at the left, cream label. Current is a flat dark tag shape with a thin gold
  circle and gold label. `components/shell/TopBarTools.svelte`.
- Mail and bell icons: bronze/gold filled, not dark outline. Character chip: cream name, muted
  "Fury · 60", gold caret. Same layout as ours.

## 3. Page header and landscape (`gap-header-art.png`)

- Reference: a painted golden-hour landscape (pines, mountains, a castle on a hill, a dirt road
  winding down, a campfire with a tent and a bench) sits behind the header's right ~70%, from just
  under the torn bar edge down to the hero card. It is masked to fade out to the left (fully gone
  under the title) and down into the canvas, with a soft dark vignette at its top under the tear.
- Current: no art; a flat dark band with a lit wash and a small diamond rule ornament under the tabs.
- **Existing art cannot stand in.** `public/art/hero-2400.webp` is a dusk in-game screenshot (blue
  sky, cobbled road, lantern), the wrong light, palette and painterly style; `band-2400.webp` is
  blue cloud. Neither crops to read as the reference. The landscape will have to be cut from the
  reference itself (owner's own AI art): the usable band is about 2030 x 215 source px, i.e. 1x at
  ~1900 CSS px. That is enough at 1x on a 2576 screen but soft at 2x; say so to the owner.
- Title, subline and tab row: same type and positions as ours, shifted ~140 px left because the
  reference's content column is wider (see 7). Tabs: gold underline under the active tab, same as
  ours. "All classes" select: bevelled dark plate with a gold rim, ours is flatter.

## 4. Faction toggle (`gap-faction.png`)

- Reference: one bevelled two-segment control, a dark recessed tray with a thin bronze rim; the
  pressed segment is a raised warm-umber plate with a lighter top edge. Crests: the Alliance shield
  and the Horde sigil as metal emblems, no circles.
- Current: two flat items with ring crests and a red underline under the pressed one.
- Note: the reference shows **Alliance** pressed on a Horde page (the hero says Horde). That is an
  error in the image; ours is right to press Horde. `components/ui/segmented.css`,
  `components/ui/FactionLabel.*`.

## 5. Hero card (`gap-hero-card.png`, `gap-hero-corner.png`, `gap-hero-buttons.png`)

| | Reference | Current |
|---|---|---|
| Fill | warm leather `#422c19`, lighter and redder than ours, subtle grain | `#2c1d14` |
| Frame | outer bevelled bronze rim, then a double rule inset ~10 px | single gold hairline with notched corners and a small centre ornament on top |
| Corners | ornate gilt filigree brackets (scrolling acanthus) in all four corners, ~45 x 45 px, sitting over the double rule | none |
| Height | ~140 px | ~115 px |
| Crest | larger (~90 px) with a bronze ring | ~75 px |
| Tier badge "S" | small chamfered metal plate with a bevel | square double-line outline |
| Primary "Best in slot" | oxblood enamel, chamfered corners, gold-bronze bevelled rim, inner highlight, cream label | flat red rectangle, cream label |
| Secondary "Guide" | gold-bronze bevelled plate, warm gradient, cream label | dark fill with a gold hairline, yellow label |
| Centre ornament on top edge | none | small ornament; drop it |

Components: `components/tiers/SpecHero.astro`, `components/ui/panel.css`, `components/ui/Button.svelte`
(the button change belongs in the shared button, so every page gets it).

## 6. Table toolbar and Copy CSV (`gap-toolbar.png`, `gap-copy-csv.png`)

- Toolbar strip: reference `#3d2a1b`, a touch warmer; current `#37271c`. Close.
- Copy CSV: reference is the same gold-bronze bevelled plate as "Guide" (chamfered corners, bronze
  rim, warm fill, cream label). Current: dark fill, gold hairline, yellow label. Same shared
  secondary button as 5.
- The table panel's frame in the reference is a soft bevelled bronze edge with rounded corners;
  ours is a gold hairline. `components/ui/panel.css`.

## 7. Tier plates and rows (`gap-tier-plates.png`, `gap-plate-s-a.png`, `gap-own-row.png`, `gap-bars.png`)

| | Reference | Current |
|---|---|---|
| S plate | the whole tier column cell is a **filled antique-gold metal plate** (`#9e702e` average, brushed, worn) spanning both S rows, with an embossed raised square boss carrying the S, four small points (N/E/S/W) on the boss | dark cell, outlined gold square with an S, a gold left rule |
| A plate | filled **silvered/pewter** plate (`#766553`), chamfered-corner boss with an A | dark cell, outlined silver square |
| B plate | filled **dark bronze** (`#50351f`), bevelled frame around the whole column, chamfered boss | dark cell, outlined bronze square |
| C plate | **dark umber** (`#3b2e25`), bevelled, chamfered boss | dark cell, outlined grey square |
| Plate letters | the same display serif, embossed (light top, dark bottom) | flat |
| Row pitch | ~59 px | ~50 px |
| Row fills | alternating `#251a12` / `#2e1f17` with a leather grain, thin dark separators with a faint light line under them | `#2b1c13` / `#2f2016`, flatter; close |
| Own row | oxblood `#3f1d14` with a red left edge; matches ours (`#3c1b12`) | already right |
| Bars | in a recessed dark track `#180e0a` with an inset shadow and a thin rim, rounded; the fill has a light top highlight and a lighter end cap | flat fill on a `#100904` track, end cap present; add the inset rim and highlight |
| Right columns | DPS, Change, vs #1: same values, same colours | same |

Components: `components/ui/tier-plate.css`, `components/tiers/TierRankRow.astro`,
`components/tiers/TierPage.astro`, `components/ui/rank-list.css`, `components/ui/row.css`,
`components/ui/Meter.svelte` (bar track).

## 8. Layout width

- Reference content column runs from ~440 to ~2432 CSS px at 2576 (about 1990 px wide, ~145 px
  from the nav's edge and ~145 px from the right edge). Current: ~580 to ~2242 (about 1660 px,
  centred, ~325 px gutter on the left and ~335 px on the right). At 2576 the reference fills the
  screen; ours is capped. This is a max-width token, not a tiers rule.

## 9. Unchanged (already matches)

Fonts (display serif for titles and plate letters, the sans for everything else), class colours on
names and bars, crest art, change arrows and colours, the numbers, the source line, the tab set, the
own-row oxblood. The reference's character is named "Go Hogs"; ours uses the fixture "Thandrel".

## Ornament plan (to decide at build time)

| Ornament | Proposed source | Why |
|---|---|---|
| Hero corner filigree brackets | cut from the reference, 1x (~48 px source each); or redraw as SVG if the cut is too soft at 2x | painted filigree is hard to match by hand |
| Tier plates S/A/B/C (fill + boss) | CSS gradients and SVG boss; metal fills from tokens | they stretch to any row count, which a raster cannot |
| Leather grain for chrome and panels | new tile next to `paper.webp` / `panel.webp`, cut from a flat patch of the reference nav | same pipeline as the current textures |
| Landscape band | cut from the reference (see 3) | no existing art fits |
| Buttons, faction tray, bar track | CSS (bevel via layered inset shadows, chamfer via clip-path) | must scale and theme |
| Nav brass pins, tooled inner line | **not in the reference; do not add** | |
