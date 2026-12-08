# Nano Banana prompts: the torn-page book look (2026-12-08)

The world: the site is an old adventurer's book. The nav and top bar are one torn parchment page lying on a dark tooled-leather desk, and the content is made of that world: tooled leather, gilt, engraved metal and inked parchment.

Palette for every prompt:
- parchment #ebe1cb
- ink #24180e
- leather #3a2819, deep #2f2116
- oxblood ribbon #9e2a1e
- gilt #d8b25a

Save each result in `design/assets/art/source/` under the file name given, then tell Claude.

Two prompts (the logo and the paperdoll) are edits: upload the named current image with the prompt, so the layout and slot positions stay the same.

## 1. Parchment page tile (nav + top bar paper)
File `parchment-tile.jpeg`
> Seamless tileable texture, square 2048x2048, top-down, flat even lighting, no vignette. Aged handmade parchment paper, warm cream #ebe1cb, very subtle fibres and laid lines, faint mottling a few shades darker, no stains, no text, no writing, no folds, no burn marks. The texture must wrap invisibly on all four edges. Quiet enough that dark text reads cleanly on it.

## 2. Torn parchment edge (the deckle along the tear)
File `parchment-torn-edge.jpeg`
> A long horizontal strip of the torn edge of cream parchment paper #ebe1cb, photographed top-down on a pure flat black background, 4096x512. The tear is irregular and hand-torn, with fine paper fibres feathering out, slightly thinner translucent paper right at the edge, no burn, no curl, no shadow on the black. Paper fills the top half, black fills the bottom half, edge runs across the full width.

## 3. Tooled leather desk (the main view ground)
File `leather-desk-tile.jpeg`
> Seamless tileable texture, square 2048x2048, top-down, flat even lighting, no vignette. Dark umber full-grain bookbinding leather #2f2116, fine natural pebble grain, very subtle darker creases, a faint warm sheen, no stitching, no tooling, no seams, no text. Must wrap invisibly on all four edges. Dark enough that cream text at 16 px reads on it.

## 4. Panel leather (the lit pads that hold cards and tables)
File `leather-panel-tile.jpeg`
> Seamless tileable texture, square 2048x2048, top-down, flat even lighting. Smooth calfskin bookbinding leather, warm brown #3a2819, finer and tighter grain than a desk hide, almost no creases, no stitching, no tooling, no text. Must wrap invisibly on all four edges.

## 5. Logo: the LX seal in the new enamel (EDIT)
Upload `design/assets/logo/lx-seal-v4-1024.png`.
File `lx-seal-v5-source.jpeg`
> Edit this image. Keep the bronze ring, the engraved runes in the ring, the gilt LX letters and the exact shape, size and position of everything identical. Change only the enamel field behind the letters from teal to deep oxblood red enamel #9e2a1e, with the same subtle marbling and depth as the original. Warm the gilt very slightly toward #d8b25a. Pure white background, no shadow, no added elements.

Optional alternative for the comparison: the same edit with "deep verdigris green-teal, less saturated" in place of oxblood. Decide from the Logo sheet in the mock.

## 6. Flat seal for tiny sizes (favicon, 16 to 32 px)
File `lx-seal-flat-v5-source.jpeg`
> Flat simplified emblem, a circular seal with a thick gilt ring #d8b25a and bold serif LX letters in gilt on a solid oxblood #9e2a1e field, no runes, no texture, no gradients, crisp edges, built to read at 16 pixels. Centred on a pure white background, square 1024x1024.

## 7. App icon (iOS, Android, companion)
File `app-icon-v5-source.jpeg`
> Square 2048x2048 app icon artwork, no rounded corners. The new oxblood LX seal (use the uploaded image) centred at 70% of the width on a dark umber tooled-leather ground #2f2116, with a faint blind-tooled double-rule square border inset from the edges, soft warm light from the top. No text, no glow.
(Upload the finished `lx-seal-v5-source.jpeg` with it.)

## 8. Paperdoll frame, warm (EDIT)
Upload `web/public/art/paperdoll-frame@2x.webp` (1774x2222).
File `paperdoll-frame-v2-source.jpeg`
> Edit this image. Keep every slot box, the frame shape, the knotwork border and all positions and proportions exactly identical. Change the teal misty field in the centre into dark umber leather #2f2116 with a soft warm sepia candlelit haze. Change the cyan and blue accents to aged gilt and bronze. Change the medallion in the top left to match: oxblood enamel #9e2a1e with gilt LX letters and a bronze ring. Make the empty slot outlines warm parchment-toned instead of teal. No new elements, no text.

## 9. Empty-slot glyphs (paperdoll placeholders)
File `slot-glyphs-source.jpeg` (traced into SVG with the UI icon pipeline, like the bell and envelope)
> One sheet, 4 columns by 5 rows, each cell a single flat cream #ebe1cb silhouette glyph on a solid near-black ground, in a clean hand-inked woodcut style with even line weight: head (helm), neck (amulet), shoulders (pauldron), back (cloak), chest (breastplate), shirt, tabard, wrists (bracer), hands (gauntlet), waist (belt), legs (leggings), feet (boots), finger (ring), trinket, main hand (sword), off hand (shield), ranged (bow), relic (totem), ammo (arrows). The 20th cell is empty. No text, no labels, generous spacing between glyphs.

> **Owner 2026-12-08:** the existing hero, raid (cave), OG and Discord art stays; prompts 10, 11, 12 and 14 are dropped (Nano Banana could not match the Classic look).

## 10. Home hero: an illustrated plate
File `hero-plate-source.jpeg`
> Wide 3:1 painted book illustration, 4096x1365, in the style of a hand-tinted ink and watercolour plate from an old adventurer's journal. A lone campfire beside a winding mountain road at dusk, pine forest, a distant fortress silhouette on a ridge, warm amber firelight, umber and sepia shadows, sky in faded ochre and rose, nothing blue or teal. Fine ink linework, visible paper texture. The left third stays calm and dark enough for overlaid text. No people, no text, no border.

## 11. Raid panel art: an illustrated plate
File `raid-plate-source.jpeg`
> 16:9 painted book illustration, 3200x1800, same hand-tinted ink and watercolour journal style as a companion plate. A great cave mouth in a volcanic mountainside glowing with molten orange light, a stone path leading up to it, smoke rising, umber and sepia surroundings, no blue or teal. Fine ink linework, visible paper texture. The bottom third stays calm for overlaid text. No people, no text, no border.

## 12. Social card and Discord banner
File `social-plate-source.jpeg`
> Wide 1200x630 composition: a sheet of torn cream parchment #ebe1cb lying across the left 60% of a dark umber tooled-leather desk #2f2116, the torn edge running diagonally, a red silk bookmark ribbon #9e2a1e hanging off the page, soft warm top light, a small brass compass and a quill resting on the leather at the right. Top-down, photographic still life, no text, empty parchment space for a title.
Then the same prompt at 1920x480 for the Discord banner (`discord-banner-v5-source.jpeg`).

## Not needed
- **Page band art** (`band-*.webp`, the blue mist): in the new design the page header sits on the leather, so this retires.
- **Item icons and faction crests:** they stay the game's own (the faithful-icons rule).
- **Class crests:** already warm and ringed.
- **Ornaments** (the fleuron, the bookplate corners, the tooled rules): these stay SVG so they're crisp at every size.
- **Boost badges:** replaced by prompt 13 (the teal enamel set no longer fits).

## 13. Guild boost badges I, II, III (replace the teal set)
File `boost-badges-v2-source.jpeg` (one sheet, so the three match; cut apart afterwards)
> Three painted game-UI badges side by side on a flat solid dark umber background #2f2116, evenly spaced, same scale, front view, in a hand-painted illustrated style (not photographic): red wax seals stamped on an old book. Badge I: a round oxblood #9e2a1e wax seal with a pressed roman numeral I, slightly irregular poured-wax edge. Badge II: the same seal, larger, numeral II, with two short red silk ribbon tails hanging below. Badge III: the same seal, largest, numeral III, with two ribbon tails and a thin gilt #d8b25a laurel wreath behind the seal. Each badge must read clearly at 20 pixels. No glow, no sparkle, no gems, no crown, no text other than the numerals, no drop shadow on the background.

## 14. Hand-painted hero set (replaces 10, 11 and 12; owner 2026-12-08: "hand drawn like wow does")
Style block, pasted at the start of every prompt in the set:
> Stylized hand-painted fantasy game art, painted by hand with visible confident brushstrokes and no photographic texture. Chunky, exaggerated, slightly oversized shapes: thick tree trunks, broad leaves, chunky rocks with bevelled painted edges, rounded hills. Simple shapes read at a glance. Rich saturated colour with warm golden-hour light, painted rim light on every edge, soft painted ambient occlusion and hand-painted texture detail instead of fine noise. Heroic, inviting, a little whimsical. Original scene; no logos, no text, no UI, no real game locations, no characters from any existing game.

Make the home hero first. Then upload it as the style reference with each of the others ("match the painting style of the uploaded image exactly").

**Home hero** — `hero-painted-source.jpeg`, 4096x1365 (3:1)
> [style block] A winding dirt road climbing through a forest valley at golden hour toward a stone keep with red banners on a cliff, a campfire with a pitched canvas tent and a saddled horse beside the road in the right third, warm amber firelight, giant leaning pines and broad-leaf oaks framing the edges, distant snowy peaks catching orange light, a warm violet and peach sky. The left third is calmer and darker (shaded forest), so text can sit over it. No people.

**Raid panel** — `raid-painted-source.jpeg`, 3200x1800 (16:9)
> [style block] A huge cave mouth carved into a volcanic mountain, glowing molten orange from deep inside, with chunky basalt columns, rivers of lava light, a broad stone stairway leading up, ancient carved stone doorframe with heavy runes, drifting embers and smoke, dark crimson and charcoal rocks with hot orange rim light. The bottom third is calm and darker for text. No people, no creatures.

**Social card** — `social-painted-source.jpeg`, 1200x630
> [style block] A cosy adventurer's camp at dusk on a cliff overlooking a wide painted valley with a river: a campfire, an open leather-bound book and a rolled map on a flat rock, a sword and round shield leaning on a log, warm firelight. The left 55% is calm sky and distant hills for a title. No people.

**Discord banner** — `discord-painted-source.jpeg`, 1920x480
> [style block] A long panoramic painted valley at golden hour: rolling hills, a winding river, a small village with smoking chimneys, a stone bridge, a keep on a far ridge, giant pines in the foreground corners. The centre stays open sky for the server name. No people.
