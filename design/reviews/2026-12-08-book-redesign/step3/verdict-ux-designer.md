# P3 verdict, lane A2 (BiS spec page): ux-designer

Reviewed on screenshots in design/reviews/2026-12-08-book-redesign/step3/ against spec 4.3, 3.2, 3.3, 3.4, 5 and the approved f-lit-bis mock. Fury, signed out. Fire and Holy were skimmed at thumbnail scale only. The 1920 and 2000 captures were not inspected region by region.

## Verdict: NO SHIP

The page matches the mock's structure and the plate, doll, table and hit-to-cap work is good. Two defects are visible in the slot readout (the page's one new idea), and the acceptance set is incomplete.

## Judgement on the four deliberate choices
1. Race and All sources on a second row: accepted. Four segmented groups fill row 1 at 1440 (side-by-side-bis-1440). Update spec 3.2 and 4.3 to say "two rows at 1440". See SHOULD 1 for the stuck-height cost.
2. "Night Elf · 0.2% under High Order Skyborne": accepted. It is more useful than "best, 0%". Update the spec copy.
3. Item level omitted: the claim is wrong in what ships. See MUST 3.
4. "Level 60 · Raid-ready": accepted. It agrees with the controls.

## MUST
1. **Tall readouts overflow the well and collide with the bottom slot row.**
   - Shot: bis-fury-readout-ranged-1440-hover.png (Bloodseeker).
   - Spec: the 400 x 500 well holds the tooltip, "Alternatives" and nothing outside it.
   - Shipped: the tooltip's top edge rides over the frame's inner ornament. "Open in the sim ›" sits on top of the main hand and ranged slot icons (about 4 px gap, overlapping the glow).
   - Fix: budget the well as tooltip (max about 300 px) + alternatives (3 rows) + link.
     - Cap the tooltip's source lines at 2 plus "and N more".
     - Move "Open in the sim ›" out of the well, to the doll footer strip or the title bar.
     - Re-capture head, ranged, main_hand and trinket1; no readout may touch the frame.
2. **Readout data contradicts itself.**
   - Shot A: bis-fury-readout-tab-1440-focus.png (Might of the Timbermaw). The tooltip says "No close alternative" while the panel lists three alternatives at "0.0 DPS".
   - Shot B: bis-fury-readout-ranged-1440-hover.png. The pick reads "−0.8 DPS vs Ancient Bone Bow", which says the BiS pick is worse. The alternatives list the same Ancient Bone Bow at "−0.8 DPS", which says it is worse than the pick.
   - Fix:
     - Use one sign convention: gain is pick minus alternative on both lines.
     - Drop "No close alternative" whenever the alternatives list is non-empty.
     - Collapse exact ties to "same" instead of "0.0 DPS".
     - Verify the Bloodseeker pick against `bands[60].slots[].alternatives` (the data may be right and the label wrong).
3. **Item level renders in the tooltip.**
   - Shot: every hover shot shows "Item Level 61", "58" or "63".
   - Spec: tenet 8 and spec 4.3 say item level is omitted when the data lacks it, and the lane says it is omitted.
   - Fix: confirm the value comes from item data. If it does, update the lane note and spec. If it is derived or guessed, remove it.
4. **Two selects, two styles in one row.**
   - Shot: bis-fury-viewport at 1440. "All sources" has a cream/gold edge and brighter fill. The race select is a borderless trough.
   - Spec: 3.4 says selects are troughs, with no gilt edge, radius 3 px, 40 px high.
   - Fix: restyle "All sources" with the same `Select` trough tokens as the race select.
5. **Acceptance set is incomplete.**
   - Missing:
     - Phone tap-selected readout (spec: "a tap selects on phone"). It is the spec's key phone behaviour and is not shown anywhere.
     - Signed-in 390 with the framed "{Name}'s gear isn't imported." note. All captures are signed out, so it is unverified.
     - The loading skeleton at the doll's aspect.
     - The empty state "No weights for this spec yet."
     - The error state "The BiS list did not load." with "Try again".
     - Hover and focus on the Alliance/Horde toggle, a tab and a select.
     - A 360 control summary (the 360 capture is the full page only; I saw only its leveling section).
   - Capture hygiene: the full-page shots are shell artefacts. The nav paper ends mid-page (bis-fury-1440.png, y about 440) and a dark band sits above the top bar (ranged hover). Attach viewport shots for each state.

## SHOULD
1. **Stuck control bar is too tall.** bis-fury-1440-scrolled-600.png: two stuck rows take about 200 px of a 900 px viewport (22%). Stick row 1 only and let the race and sources row scroll away, or tighten row 2 to 32 px.
2. **Hit to cap does not hold as a ruled row of three.**
   - At 1440, "White swings, 28% cap" wraps to two lines, so "capped" and "17% to go" sit on different baselines.
   - At 390 and 360 the row becomes 2+1 (bis-fury-390-scrolled-600.png).
   - Fix: `align-items: end` with a shared baseline at 1440. Below 480 px stack as three ruled label/figure rows.
3. **Alternatives panel is wider than the tooltip** (about 320 px against 235 px) and uses 12 px rows with 2-line names, such as "Lieutenant Commander's Plate Helm". Match the tooltip's width (one 280 px column), truncate to one line with a tooltip, and use 13/20.
4. **Ornamental rule is wider than the content column.** At 1440 it starts at x 260 (the paper edge). The doll's left edge is x 298 and the right plate edge is x 1392. Spec 3.2 says same edges as the panels.
5. **Slot focus ring reads white, not `#ffec71`** (bis-fury-readout-tab-1440-focus.png, boots). Confirm the token, 2 px with a 2 px offset.
6. **Phone doll title reads "Fury Warrior"; desktop reads "Fury Warrior BiS".** Spec says the doll title agrees word for word. Use one string at both sizes.
7. **Extra copy and orphan.**
   - "Install the addon ›" under Where to go is not in spec section 5. Add it to the spec or remove it.
   - "Dungeons only ... below this set" orphans "set" at 1440. Add `text-wrap: balance`.
8. **Empty left column.** bis-fury-1440.png shows about 250 px of dark space under the doll while Where to go continues. This is the mock's shape, so it is not a blocker. Consider moving the "Dungeons only" line and link under the doll.

## Spec checklist (rendered)
- Control bar order, captions "Level" and "Gear", icons, faction underline: done.
- Page and doll title agree with the controls (desktop): done.
- Doll frame, LX seal, quality borders: done.
- Well never empty, default slot Head, hover swaps: done.
- Well fits its content: NOT done (MUST 1).
- Readout data coherent: NOT done (MUST 2, 3).
- What to stack: bars, values, ±, "1.00 = 1.479 DPS", haste, hit-to-cap, gold link: done (SHOULD 2).
- Where to go: source link, muted kind chip, zone and level line, right-aligned BiS count, 24 px icons: done.
- Reputation names verified: not checkable on screenshots, and I was not able to confirm them.
- Phone order (control summary, two-column list at 44 px rows, What to stack, Where to go): done.
- Phone tap readout, states, signed-in note: not shown (MUST 5).
