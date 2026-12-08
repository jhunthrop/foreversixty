# Torn-page nav review (owner 2026-12-08)

The review build, which build.py writes by default, is F-lit, the chosen design (owner 2026-12-08), with the persona verdicts of design/reviews/2026-12-08-book-redesign built in. Open index.html; keys or the buttons at the bottom right:

| Key | View | Hash |
|---|---|---|
| 1 | F-lit, the tier list | #f-lit |
| 2 | F-lit on BiS | #f-lit-bis |
| 3 | F-lit phone (menu open on the Boost card) | #f-lit-phone |
| 4 | Home (signed in) | #home-in |
| 5 | Home (signed out) | #home-out |
| 6 | Boosts (seal sheet, ungilt row underneath) | #boosts |
| 7 | Boost B (modifier on every view; Boost A is the default) | #&lt;view&gt;+boost-b |
| 8 | Row ribbon (modifier: the silk ribbon as the "you" marker) | #&lt;view&gt;+you-ribbon |

- "You" marker: the default is a 3 px oxblood `#9e2a1e` left edge on the player's row with a faint warm tint `rgb(216 140 90 / .08)`, nothing on the desk. Key 8 brings back the silk ribbon out from under the panel edge. The nav's active door keeps its silk ribbon on every view.
- Home (signed in): the spec hero card on the painted plate (design/assets/art hero plate, darkened left to right behind the text): crest, Fury Warrior, tier and rank, DPS, gap to #1, Best in slot and Guide. Its bottom row is the BiS gap: slots not yet BiS, current to BiS DPS, the top 3 upgrades as item icons with their DPS gain. Below: This week (tier moves and new BiS items since the build went live) and the tier-list top 5 with the player's row. No slogan.
- Home (signed out): the plate as a compact band (Pick your spec, the build and sim date, Sign in with Battle.net), the class and spec picker (ringed crests, specs link to BiS), the same tier excerpt.
- Data: `python3 home_data.py` writes home-data.json from data/builds/1.60.1.71309 (band 60 / raid / alliance / night elf). This week is real: tier moves and new BiS items diffed against commit 0cbbcb628, where the build went live on 7 Dec. The BiS gap is EXAMPLE GEAR: the mock has no character gear, so the player is assumed to wear the dungeon-only route (`filtered_set_dps.dungeon`, 974.8 DPS, 11 slots differ); the figures for that route are real. The page itself does not say so.
- Fixes from the verdicts (fixes.py): the phone menu's guild card has a 40 px "Boost Culture" secondary button; focus rings (below) with one focused row, the Guide button and a nav door in shots/review/f-lit-focus-1440.png; the phone tier hero is one line (tier, spec, rank · DPS · gap); BiS hit to cap uses the data (11% on the set, specials capped at 9%, 17% to go for white swings at 28%); Where to go is a table (source and kind, BiS item count, item icons) with the dungeon-only figure under it; BiS opens on the character's faction (Night Elf, so Alliance) and the tier list does too; What to stack rows carry a share bar against the top stat and the ± error.
- `node review-shots.mjs` writes shots/review: every view at 1440 and 390, tier list and BiS scrolled 600 px at both widths (the sticky bar against the tear), the row ribbon, focus, phone closed and open, Boosts, Boost B, 1920, and 2x crops.
- The boost badges are the owner's gilded v2 wax seals (design/assets/brand/boost-v2): at 32 px and below every seal body is one size; at 24 px and below a simplified master (numeral 1.4x, a 1 px gilt rim); both cut by boost-v2/small.py.
- `python3 build.py <captures> --all` rebuilds every earlier direction (A to G, G2, plain F, F-paper, the old Home hero, the logo sheet, F drawn, F real+) for the history; the notes below describe those.

## History (--all build)

Open index.html. It opens on F. Keys 1 to 8 (or the buttons at the bottom right) switch the
state: 1 F, 2 E, 3 D, 4 A, 5 B, 6 C, 7 F phone, 8 E phone. Links: #f, #f-phone, #f-bis, #e, #d,
#a, #b, #c, #e-phone, plus #e-plus, #e-minus, #icons, #d-phone and #a-phone on their buttons.

- F (default): E's frame unchanged, with the main content made of the book's world (f_content.py). Panels are top-lit leather with a fine grain, a rolled leather edge with a 9 px radius, a tooled inner rule with scooped quarter-circle corners (an SVG border image, crisp at 2x) and a real shadow onto the desk. Tier letters are metal drop caps (gilt S, silver A, bronze B, iron C and below) on a band with a faint metal tint and a heavier rule between tiers. Bars are engraved troughs with the class colour, a top highlight and an end cap. Rows have faint ink rules, a quiet alternate tone and a lifted hover, and your spec's row carries a red-leather bookmark. Your spec is the hero: ringed crest, rank and tier, DPS, gap to #1 in % and DPS, who is #1, and Best in slot and Guide as buttons, in the bookplate frame with one small fleuron centred on its top rule (the only ornament). The role tabs and the faction toggle (with ringed faction crests) split under an ornamental rule. F on BiS shows the same panels and rows on a second page. The error-range whisker is left out: the tier list does not render an error range.
- Real art (real_art.py, from design/assets/art/source): F, F2, F phone and F on BiS use the owner's parchment tile for the nav and top bar, fibres cut from the torn-edge strip (recoloured to the paper's fringe tone) on the existing tear path, the desk and panel leather tiles, the oxblood seal cut to a circle in the nav corner and phone bar, and the slot glyphs at 35% parchment in the paperdoll's empty slots. Every tile is made seamless (blended with its half-offset copy), its folds removed (minus a heavy blur), its mean set to the flat token and its grain at 40% strength. F real+ shows the tiles at full strength with folds kept. F drawn keeps the procedural stand-ins. Home hero shows the hero plate on a thin parchment mat with the title over its calm left side (the mock has no home page, so it stands in for one). The flat seal (24 px and under) is cut but nothing in the mock is that small.
- Faction labels (owner rule): every Alliance or Horde name carries its ringed faction crest, from one shared piece (faction_label in f_content.py): the toggles on both pages, the hero line and the phone bar's summary line.
- Space under the tear: a 16 px leather gutter sits under the torn edge. A page that opens on its control bar (BiS) starts below it, a stuck control bar stops below it, and a fixed leather strip keeps scrolling content out of the gap. The ornamental rule sits 14 px below the last control row with its diamond centred on it.
- F on BiS: the paperdoll art retoned warm without new art (doll_warm.py). Only teal and cyan pixels are remapped by their own luminance: the mist field and empty-slot silhouettes to umber leather and sepia; the LX medallion takes the chosen logo enamel. The gilt border, item icons, quality borders and the game tooltip are unchanged. BiS old doll shows today's art for comparison.
- Logo: the LX seal in four enamels, recoloured from the existing art (logo_variants.py, enamel pixels only, ring and lettering untouched). A is today's teal, B oxblood (the ribbon red), C dark umber with the gilt LX, D verdigris. Each is shown at nav size on the paper, at 2x, as a 180 px app icon on the leather, and in place in the F header at 1440. The owner picked B: F, F2, F phone and F on BiS use the oxblood seal in the nav corner and on the paperdoll medallion (BiS old doll keeps today's teal).
- F2: F with rounded tooling. The same rolled leather edge, the inner rule on a matching rounded corner and a fine dotted stitch 4 px inside it, no ornaments.
- E: D with the site's painted earth darkened to a warm leather, panels one step darker with a tooled inset rule and small corners, the spec card in the site's corner-ornament frame, faint ink rules between rows, ribbon red for "you are here" (nav ribbon, tab underline, selected row), gold for links, DPS bars in each class colour muted, a rougher top tear, a deep wax-red Boost and its own mail and bell icons. The paper meets the leather softly: the paper stays clean to its crisp torn edge, and the dark view takes the softening: a shadow the paper casts 16 to 40 px into it along the tear, and a faint warm light on the leather just past it.
- E+ and E- (buttons, no keys; #e-plus, #e-minus): the same E with a stronger and a lighter blend.
- D: one cream L-shaped page across the top bar and the nav, torn on its inner edges with a soft corner, the bar's tools in ink, the page head on dark leather (the blue band dropped).
- A: cream torn book page as the side nav with dark ink and a bookmark ribbon, top bar dark, content ground deepened to dark leather.
- B: the same cream page on today's tan parchment ground, lifted by a brighter sheet and a deeper shadow.
- C: the nav stays dark as a leather page with a scorched torn edge and an inked underline, the top bar goes near black.
- E phone and D phone: at 390 wide, the torn bar strip with the menu button, and the menu open as the torn page. A phone shows A's menu sheet.


## F-lit tokens (the single source for the spec and the site build)

Values are CSS as the mock ships them; files named are in this folder. Textures are 2x tiles shown at half size.

**Desk (the dark view)**
- Base `#1a120c`; desk leather tile `real/desk.webp` (768 px, shown 384 px, mean `#342517`, strength 0.4, folds blurred out at 40 px), under a flat `rgb(10 6 4 / .8)` darkening.
- Lamp: `radial-gradient(ellipse 70% 80% at 24% 0%, rgb(255 186 118 / .15), rgb(255 170 100 / .06) 45%, transparent 80%)`, from the view's top-left, no hotspot.
- Corner falloff: `radial-gradient(ellipse 130% 120% at 35% 20%, transparent 50%, rgb(0 0 0 / .55) 100%)`.
- Layer order top to bottom: lamp, falloff, darkening, tile, base; `background-attachment: fixed` on body and the control bar.
- Paper shade on the desk along the tear: the sheet shape in `#080402` offset 2 px, 3 px, blur 11 px, opacity .6; warm glow past it `#e6c08a`, blur 44 px, opacity .14.

**Paper (nav, top bar, phone menu)**
- Sheet `#ebe1cb` under `real/paper.webp` (1024 px, shown 512 px, mean `#ebe1cb`, strength 0.4, folds blurred at 60 px).
- Torn edge: fringe `#f7f1e3` with `real/fibre.webp` (shown 256 x 32 px), 1.6 px median gap past the sheet; tear points every 3 px, centre line 2 px past the 248 px nav and 56 px bar lines, seed 1108 (`e_shapes` in build.py).
- Ink `#24180e`; muted ink `#5e4a36`; ink rule `rgb(70 48 26 / .24)`; hover `rgb(90 60 25 / .08)`.
- Nav group heads: 600 14/16 body, small caps, letter-spacing .07em, muted ink, a 1 px ink rule to the right.
- Search field: `rgb(90 60 25 / .07)` fill, 1 px `rgb(70 48 26 / .38)` border, `inset 0 1px 2px rgb(60 40 20 / .28)`.
- Count pills: oxblood `#9e2a1e`, white 700 10/14, 14 px high, radius 7 px, a 2 px paper-coloured ring.

**Panels**
- Fill: `real/panel.webp` (768 px, shown 384 px, mean `#2b1d13`, strength 0.4) over `#2b1d13`; top-lit `linear-gradient(rgb(255 226 184 / .1), transparent 44px)`. The fill stays at the tile's mean below the top 44 px: that is the lightest value the shaman colour `#3f8fe0` holds 4.5:1 on.
- Edge: 1 px `#050302` border, radius 9 px; gilt hairline `inset 0 0 0 1px rgb(216 178 90 / .42)`; top highlight `inset 0 2px 0 rgb(255 230 190 / .1)`; rolled bottom `inset 0 -2px 3px rgb(0 0 0 / .4)`.
- Cast shadow: `0 1px 1px rgb(0 0 0 / .85), 0 4px 7px rgb(0 0 0 / .6), 0 12px 22px rgb(0 0 0 / .5)`.
- Bookplate rule: an SVG nine-slice inset 6 px, 20 px slices, scooped quarter-circle corners (f_content.BOOKPLATE_SVG). The hero has one fleuron, `rgb(232 205 150 / .78)` on `rgb(66 49 36)`.
- Grooves: `rgb(0 0 0 / .55)` with highlight `rgb(255 226 180 / .16)`; row rules `rgb(0 0 0 / .32)` plus `0 1px 0 rgb(255 226 180 / .045)`; even rows `rgb(255 226 180 / .022)`; hover `rgb(255 226 180 / .06)`.
- Padding: plates and section boxes 14 px left and right; the hero 22 px 40 px, crest 72 px, name 400 28/32 title font.

**Text on panels**
- Body `#efe9e0`; muted `#cfc5b6`; hero labels `#d0c5b4`; gaps `#d8cebf`; figures `#fffaf0`; strong `#fff`; links `--color-gold` `#ffec71`, hover `#f7b90a`.
- Class colours exactly as the site's tokens: warrior `#c69b6d`, paladin `#f48cba`, hunter `#aad372`, rogue `#fff468`, priest `#fff`, shaman `#3f8fe0`, mage `#3fc7eb`, warlock `#8788ee`, druid `#ff7c0a`. Never lightened in the mock.

**Ribbons (silk bookmark)**
- Oxblood `#9e2a1e`. Sheen `linear-gradient(rgb(0 0 0 / .12), transparent 20%, rgb(255 214 196 / .15) 42%, rgb(255 214 196 / .04) 60%, rgb(0 0 0 / .14))`; weave lines `rgb(255 240 230 / .035)` and `rgb(0 0 0 / .035)` on a 3 px repeat.
- Hems: 5 px `rgb(0 0 0 / .2)` bands on both long edges, a dashed thread `rgb(58 12 6 / .75)` 3 px on 2 px off at 3 px in, a light fold `rgb(255 216 200 / .14)` at 5 px.
- V tail cut 10 px deep. Shadow `drop-shadow(0 1.5px 1px rgb(30 10 4 / .45)) drop-shadow(0 3px 4px rgb(30 10 4 / .25))`. Label `#fbf3e2` with `0 1px 1px rgb(40 8 4 / .6)` (6.7:1 rendered).
- Nav: the ribbon runs from 10 px left of the door to 16 px past the tear. At the tear: a lit crown `rgb(255 226 206 / .22)` 4 to 8 px past it, a crease `rgb(24 6 2 / .6)` at 11 px, and the tail at `rgb(24 6 2 / .24)`.
- Player's row (key 8 only): a 34 x 40 SVG piece, band 28 px, 30 px of it on the desk left of the panel; the end under the panel shades to `#140803` at .7; drop shadow 2 px down, 1.5 px blur, .75. The row inside keeps `rgb(158 42 30 / .12)`.

**Tiers, bars, buttons**
- Tier metals: S `#d8b25a`, A `#c4c8cc`, B `#c38b55`, C to E `#9a948c`. Tier plates are 46 px with a 1 px metal border, `rgb(0 0 0 / .3)` fill, an inner 2 px dark and 3 px metal line at 45%, radius 2 px, 32 px title font. Group heads take a 3 px metal left edge and a 7% metal tint.
- Bar trough: 10 px, radius 2 px, `#110a05`, `inset 0 1px 2px rgb(0 0 0 / .85), 0 1px 0` highlight. Fill: the class colour at 66% over `#1a110a`, `inset 0 1px 0 rgb(255 255 255 / .22)`, end cap the class colour at 85% with white.
- "You are here" on the desk (tab underline, faction toggle underline): `#e0533c`, 3 px.
- Player's row: `--you-edge` `#9e2a1e` as an inset 3 px left edge, `--you-tint` `rgb(216 140 90 / .08)` fill.
- Focus: `outline: 2px solid #ffec71; outline-offset: 2px` on leather; on paper (nav, top bar, phone menu) the outline is ink `#24180e`. Table rows draw the ring inset (offset -2 px) on the row.
- Buttons: 40 px high, radius 3 px, 600 15 px. Primary: `#9e2a1e` fill, `#5e1710` border, `#f7eedb` text, hover `#b0321f`. Secondary: `rgb(0 0 0 / .18)` fill, 1 px `rgb(216 178 90 / .55)` border, gold text.

**Seals and badges**
- LX seal `real/seal.webp` (176 px, shown 88 px) on the paper.
- Boost A: 40 px high, padding 0 12 px 0 5 px, radius 4 px, ink rule `inset 0 0 0 1px rgb(36 24 14 / .35)`, word `#7b2219` 600 15/18, seal 30 px from the small set (64 px file).
- Boost B: a gilt `#d8b25a` edged ribbon over `#2b1d13` leather, word `#d8b25a`, seal 40 px (small set, 80 px file).
- Boost seal sizes: up to 24 px, the tiny set with a 1 CSS px gilt `#d8b25a` rim; 25 to 32 px, the small set (one body size); 48 px and up, the growing set (I smallest, III largest).

## E's bar icons

E changes the site's badge position: the unread badges shrink to 14 px and centre on the icon box's
top-right corner with a 2 px paper ring, instead of the site's top 2 px / left 20 px, which covered
the wax seal and the bell's handle.

Drawn on the custom set's 24 px grid as solid even-odd silhouettes (web/src/lib/ui/ui-icons.ts):
a sealed letter (wax seal on the flap) and a hand bell. At 16 and 20 px, at 3x, and in the bar
at 3x with their badges:

![E bar icons](shots/e-icons-3x.png)

The page is the real built /tiers (Horde), signed in as Go Hogs, Fury, guild Culture. Rebuild:
capture with capture.spec.ts against a static web/dist, then `python3 build.py <capture dir>` and
`node shots.mjs` for shots/.

## G, the inverted book (g_content.py)

G tests the reverse arrangement. The nav and top bar are one tooled-leather cover, using the tamed desk leather, with gilt-stamped labels and icons, the oxblood ribbon and the seal, and a blind-tooled double rule along the nav's inner edge. The content is a parchment page lying on that cover: the deckle is on the page's edge and a soft shadow falls on the cover side. Text is ink #24180e. Panels are a slightly darker parchment with a ruled ink border and ink bookplate corners. The paperdoll is a dark plate on a parchment mat, and the game tooltip stays dark. G shows class names in their real colours. G2 puts each class name on an ink chip. To reshoot, run `node gshots.mjs` after build.py.

Contrast, measured with WCAG luminance against the rendered row colours (parchment row (228, 218, 197), alternate row (220, 212, 190); dark tooltip (6, 9, 20)):

| Class | Colour | G: on parchment row | G: on the darker alternate row | G2: on the ink chip | Ink mix needed for 4.5:1 on parchment |
|---|---|---|---|---|---|
| Warrior | #c69b6d | 1.82 | 1.71 | 6.86 | 52% |
| Paladin | #f48cba | 1.63 | 1.53 | 7.68 | 55% |
| Hunter | #aad372 | 1.23 | 1.16 | 10.12 | 62% |
| Rogue | #fff468 | 1.22 | 1.29 | 15.17 | 69% |
| Priest | #ffffff | 1.39 | 1.48 | 17.33 | 72% |
| Shaman | #3f8fe0 | 2.43 | 2.28 | 5.13 | 41% |
| Mage | #3fc7eb | 1.43 | 1.34 | 8.73 | 57% |
| Warlock | #8788ee | 2.23 | 2.09 | 5.60 | 45% |
| Druid | #ff7c0a | 1.86 | 1.75 | 6.72 | 51% |

| Quality | Colour | On parchment row | On the dark tooltip | On the ink chip |
|---|---|---|---|---|
| Poor | #9d9d9d | 1.95 | 7.33 | 6.39 |
| Common | #ffffff | 1.39 | 19.87 | 17.33 |
| Uncommon | #1eff00 | 1.01 | 14.53 | 12.67 |
| Rare | #0070dd | 3.47 | 4.13 | 3.60 |
| Epic | #a335ee | 3.52 | 4.07 | 3.55 |
| Legendary | #ff8000 | 1.81 | 7.89 | 6.88 |
| Rare (text) | #3d94f0 | 2.26 | 6.33 | 5.52 |
| Epic (text) | #b866f5 | 2.42 | 5.92 | 5.16 |

Body ink #24180e on the parchment row: 12.49; muted #5e4a36: 5.66 on the alternate row; gilt #d8b25a on the cover (#34251a): 7.32.

Every WoW class colour fails on parchment: the best is shaman at 2.43, and rogue, hunter and priest sit near 1.2 to 1.5. Darkening the colours enough to pass takes 41 to 72% ink, which turns rogue, hunter and priest into similar olive browns and loses the colour code players read at a glance. The ink chips (G2) keep the true colours at 5.1 to 17.3. Item quality colours also fail on parchment (uncommon green at 1.01), so in G they live only on dark ground: item borders, the paperdoll plate and the tooltip.
