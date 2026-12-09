# UX designer verdict: step 4, Home (signed in and signed out)

Reviewed on the rendered screenshots in this folder against spec 4.1, 2.6, 3 and plan A3.1/A3.2, with the owner overrides (no slogan, spec card with kept art first, spec crest on the card, spec name beside a spec icon).

What matches: order is correct (card, gap row with top 3, This week, excerpt; signed out band, picker, excerpt). No slogan. Sign in is visible at 360 and 390 without scrolling. The skeleton holds the card at its final height (78 to 268 px at 1440, no shift). No-gear state shows "Thandrel's gear isn't imported." with "Open in the sim" in the gap row at the same card height class. Footer sits 66 px under the last panel at 1440, inside the 120 px limit. Own-row marker, arrow plus number deltas, class colours and quality colours are right.

## MUSTs (blocking)

1. **The kept hero art is not visible.** Signed in card (home-in-1440-top, 1024, 2000, 360) and the signed-out band (home-out-1024, 1440) read as a flat dark pad; the mock shows the painting (mountains, trees, camp) across the right half. Owner decision: "kept hero art behind it". Spec 4.1: "darkened left to right". Fix: `--hero-veil` must fall to roughly 0.25 to 0.35 black at the right edge (it is near-solid across the whole width now), so the silhouette reads on the right 40%, while the left 52% stays dark enough for text (see contrast below). Same for the band at 160/170 px. Attach re-shots at 1440 and 390, card and band.
2. **One spec, one icon on the page.** Fury Warrior is the flame-helm crest in the card and in This week, and the sword crest in the Tier list excerpt and the header chip. Arms Warrior and Marksmanship/Survival Hunter likewise differ between This week and the excerpt. Owner: spec crest on the card; spec name always beside a spec icon; one crest language. Excerpt rows (and the signed-out excerpt) must use the same spec crest as This week and the card. Class crest stays only in the picker.
3. **Tier moves names truncate at 360** ("Affliction ...", "Marksmans...", "Survival Hu..."). Spec 4.1: ellipsis only on the source. Fix: below 380 px drop the DPS figure to a second line under the name or stack arrow and figure; names never ellipsise.
4. **Tier list excerpt rows break at 360.** "best" and the gap sit on a second line under the name, rows grow to about 70 px, and the bar disappears. Fix: keep one 49 px row at 360: rank, crest, name (may wrap to two lines only inside the row), DPS; the gap moves to the right of the DPS or under it at 12/16 muted, bar hidden. Show the 360 and 390 shots of the fix.

## SHOULDs

1. Greenhammer shows a black empty square in the first screen (known, data). Render the slot-glyph placeholder (35% parchment, spec 2.6) in `ItemIcon` when the file 404s so the row never looks broken; also tenet "no missing-icon flash".
2. 1440 and 2000: the excerpt is about 300 px shorter than This week, leaving a hole under it beside the long left column. Raise the excerpt to the top 7 rows or cut New best in slot to 4 rows so the columns end within 60 px of each other.
3. Excerpt truncates "Marksmanship Hunt..." at 1440 and 1024 while the bar column is wide. Narrow the bar (max 120 px) so the name never ellipsises.
4. Gap row: "948.6 →1,004.2 DPS" has no space after the arrow (also at 390 and 360). Use "948.6 → 1,004.2 DPS".
5. At 2000 the three upgrades spread across about 780 px with 300 px gaps between them; cap the upgrade cluster at its 1440 width and keep the button at the right, or centre the group.
6. At 360 the "#1 Feral Druid" stat wraps to its own row above the buttons and pushes the buttons down; fine, but put it beside "Gap to #1" at 360 by shortening the labels or drop it below 380.
7. New best in slot at 360: item names wrap to three lines because the source column takes half the width. Give the source at most 40% and ellipsise it only.
8. Signed-out picker is ordered Warrior, Paladin, Hunter, Rogue, Priest, Shaman, Mage, Warlock, Druid with a lone Druid card in a third row at 1024 and 1440. Pick the order by player share if that is intended and say so; otherwise alphabetical as in the mock. Druid "Feral Bear" versus the mock's "Feral (bear)" is fine, keep the game's name.
9. Nav paper stops at 900 px in the full-page captures (viewport-height artefact of the capture, shell, not this lane). Confirm on a real scroll that the nav is sticky and not cut.

## Warm grade pick: UNGRADED (keep the shipped files)

- The graded candidates are visually the same as the shipped art: mean absolute difference between grade-shipped and grade-graded captures is 0.13/255 at 1440 and 0.16/255 at 390, maximum 4 to 5 levels. The compare images are indistinguishable. A no-op grade is a cost (re-export of web, app art, OG and Discord banner, new cache keys) with no gain.
- Contrast over the left 52% of the art, measured on the source files: hero art p99 luminance 0.118, max 0.214 (mean RGB about 35,32,35); raid art p99 0.023, max 0.093. Cream title and gap figures (about 0.77 luminance) give at least 4.9:1 on the brightest hero pixel before any veil, and well above 7:1 under the veil. Both options pass for text; both are identical.
- The real problem is MUST 1: the art is a dark dusk (mean about 33 of 255) and the veil makes it black. Fix the veil, not the grade. If the owner later wants the painting to sit warmer, the grade must lift shadows visibly (target mean about 45 to 55 with the umber cast); that would be a new candidate, and it goes through this gate again.

## Checklist

- Question answered above the fold at 360, 390, 1280 x 720: yes.
- Order and content per owner decision: yes.
- Art visible behind the card and band: no (MUST 1).
- Spec crest consistency: no (MUST 2).
- No ellipsis outside the source: no at 360 (MUST 3).
- All states (default, no-gear, loading) captured at six widths: yes; error state ("Your character did not load." with "Try again" and the picker beneath) not in the set; attach it at 390 and 1440 with the re-shots.
- No layout shift on resolve: yes in the captures.

HOLD
