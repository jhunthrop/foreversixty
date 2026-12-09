# P3 round 2 verdict, lane A2 (BiS spec page): ux-designer

Re-review of the re-taken captures in design/reviews/2026-12-08-book-redesign/step3/ (commit b5ba3a1bd) against spec 4.3, 3.0, 3.4, 5.

## Verdict: NO SHIP

The round 1 defects are closed. Four new MUSTs come from the state captures; each is a small fix.

## Round 1 MUSTs
1. Well overflow: CLOSED. bis-fury-readout-ranged-1440-hover.png: tooltip, one-row Alternatives and the link all sit inside the frame, with clear space above the bottom slots. head, finger1, trinket1 and main_hand were re-captured and fit.
2. Sign convention: CLOSED. Pick reads "+0.8 DPS vs Ancient Bone Bow", the alternative reads from its side, "No close alternative" is gone, and main_hand reads "Only option".
3. Item level: CLOSED. I accept item-data provenance (items/<class>.json item_level).
4. Select style: CLOSED. bis-fury-1440-sources-hover.png: "All sources" is the same trough as the race select.
5. Acceptance set: PARTLY CLOSED. See R2 MUST 1 to 3 and SHOULD 1 to 3.

## R2 MUST
1. **Empty state is a bare well with no explanation.**
   - Shot: bis-hunter-1440-empty.png (Marksmanship, 20-29, "Sources (1)").
   - Shipped: a 400 x 500 well holding only "Open in the sim ›". Nine of the slots are dim, and the off hand slot in the centre bottom is lit. "Where to go" is gone and "Install the addon ›" floats alone.
   - Spec: the well is never empty (density MUST 1). Spec 3.0 requires an empty state with copy and a way out.
   - Fix:
     - Select the lit slot by default so the well shows its tooltip.
     - When nothing is selectable, show this verbatim: "Nothing in these sources for this band." with a button "Show all sources".
     - Replace the vanished "Where to go" with its plate and "Nothing to list from these sources."
     - Add both strings to spec section 5.
2. **Phone "gear isn't imported" note is absent.**
   - Shot: bis-fury-390-signed-in.png (Horde Orc, gear not imported).
   - Shipped: a bare gold "Open in the sim ›" under the list.
   - Spec: 4.3 Phone and section 5 give "{Name}'s gear isn't imported." in a framed note with "Open in the sim ›". The mock shows it (f-lit-bis-390.png).
   - Fix: render the framed note (`.ui-framed`, 16 px gap under the list) with that copy.
3. **Faction crest is missing from the phone summary line.**
   - Shots: bis-fury-390-signed-in.png ("60 · Horde · Raid-ready") and bis-fury-360-viewport.png ("60 · Alliance · Raid-ready").
   - Rule: the owner's 2026-12-08 rule is that every faction label carries its ringed crest, via the shared `FactionLabel`. The mock shows the crest.
   - Fix: use `FactionLabel` at 18 px in the summary line.
4. **Error capture does not show the error state.**
   - Shot: bis-fury-1440-error.png is pixel-identical to the loaded page.
   - Spec: error copy is "The BiS list did not load." with "Try again".
   - Fix: either capture the state where no band loads and shows that copy and button, or amend spec 4.3 to say a failed full-data call degrades silently. Prefer a one-line notice above "Where to go" when the leveling or loot data failed.

## R2 SHOULD
1. **Loading plate is an empty brown block.** bis-fury-1440-loading.png: "What to stack" shows a 340 px blank pad while "Where to go" is already rendered. Spec 3.0 says skeleton at final size. Draw four skeleton bars and a three-figure row. Hold both plates until the data is in.
2. **Phone tapped readout lands off-screen.** bis-fury-390-tapped.png: the tapped row is at y 360 and the tooltip starts at y 670 of 844, so most of it is below the fold. Insert the readout directly under the tapped row's pair, or scroll it into view on tap.
3. **Alternatives names truncate at about 110 px** ("Mask of the Unfo...", "Lieutenant Com...") in a 235 px panel, and the source is hover-only. Spec says icon, name, gain and source. Allow the name two lines before dropping the source, or show the source on a second muted 12/16 line when room exists.
4. **Round 1 SHOULD 2, still open.** At 1440 "White swings, 28% cap" still wraps to two lines and "capped" and "17% to go" sit on different baselines. At 390 the three figures still split 2+1 (bis-fury-390-scrolled-600.png). Fix: `align-items: end` at 1440, and stack three ruled rows below 480 px.
5. **Round 1 SHOULD 4 and 6, still open.** The ornamental rule still starts at the paper edge, not the doll edge. The phone doll title still omits "BiS".
6. **Round 1 SHOULD 7, still open.** The "Install the addon ›" line is not in spec section 5. Add it to the spec or remove it.
7. **Hover captures are full-page and detached.** The header floats over a dark band in the *-hover.png shots. Retake them from viewport shots so a reviewer sees the sticky bar in place.

## Checklist
- Well fits its content at head, finger1, trinket1, main_hand and ranged: done.
- Readout sign convention and ties: done.
- Select trough parity: done.
- Control focus ring (bis-fury-1440-sources-hover.png shows `#ffec71` on Alliance): done.
- Loading at the doll's aspect: partly (SHOULD 1).
- Empty state with copy and recovery: not done (MUST 1).
- Phone framed note: not done (MUST 2).
- Faction crest: not done (MUST 3).
- Error state shown: not done (MUST 4).
- Phone tap selection exists and is legible: done, with SHOULD 2.
