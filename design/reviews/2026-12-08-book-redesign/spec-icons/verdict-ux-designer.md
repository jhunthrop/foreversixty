# Spec crests (plan D1): ux-designer verdict

Reviewed: compare.png, six masters and crests opened at 128 px (priest-discipline, rogue-assassination, warrior-arms), the class crests warrior and priest, tools/art/spec_icons.py, web/src/lib/spec-crest.ts.

## Verdict: HOLD

The recipe is applied correctly and 26 of 28 crests read as the class-crest family. Two crests are one picture, and the bright-icon backdrops break family brightness.

## MUSTs (blocking)

1. Arms Warrior and Assassination Rogue are the same file. Both specs.ts entries (lines 380 and 542) use `ability_rogue_eviscerate`; `cmp` reports web/public/icons/hd/specs/rogue-assassination.webp and warrior-arms.webp byte-identical. The stated purpose (Arms and Fury never share a picture) is met, but a rogue tab and a warrior tab show the same blade-and-stripes art, and the crest sits next to a class crest that says otherwise. The test only pins distinctness within a class, so it passes. Decide: keep (it is the client's own icon; faithful rule) and record it in the review notes and the test as a deliberate cross-class duplicate, or pick the Forever client's Arms icon if the client uses a different one. Either way a ruling is needed before wiring; the tier list shows both specs in one grid.
2. Bright-icon backdrops are not the class-crest backdrop. Class crests (warrior, priest) sit on a dark, saturated, near-black disc. Discipline (and by the sheet Holy Paladin, Holy Priest, Resto Druid) get a pale grey-white disc because the blurred source is mostly white and 0.5 brightness only halves it. The crest loses its dark rim, the art melts into the disc, and at 28 to 40 px the silhouette goes soft. Fix in spec_icons.py: normalise the backdrop by luminance (clamp backdrop mean luma to the class-crest range, measured from the nine shipped crests) rather than a fixed 0.5 multiplier; keep colour, do not retint the icon itself.

## SHOULDs

1. Inner-square edge is visible on dark-backdrop icons (Assassination master: a darker rectangular frame inside the circle where the 80% icon meets the backdrop; the 16 px feather is not enough when icon edge pixels are bright and the backdrop dark). Widen the feather to about 24 px at 256 or match the class crests, which hide it better.
2. Master 256 shows block softness from the 4x upscale on flat-art icons (Discipline, Holy Priest). Acceptable at 64, noticeable only on the 256; do not use masters in the UI.
3. API: `specCrestSrc(cls, spec)` is right for BiS spec tabs and tier list (both have class and spec slug in hand). Add a typed `SpecSlug` (derived from SPECS) so a typo fails at compile time rather than at the 404; the regex check only catches shape. Home lanes need the same call; no change needed.
4. Export SPEC_CREST_PX alongside a width/height recommendation in the consuming component so wiring sets explicit width and height (no layout shift).
5. Legibility at 28 px: Frost Mage, Balance Druid and Discipline are low contrast against the ring; check on the 28 px tier-list row once wired.
