FIX

Reviewed what renders: before/after filmstrips, settled 1440 captures, holding capture, timing marks.

## Better than before
- BiS signed-in no longer paints the wrong paperdoll (Alliance 60, 722.7 score, Living Green tooltip) and then swaps it. The first 400 ms frame is a held parchment, then the right set (Horde 30-39, 104.0 HPS) appears once. Wrong-content flash is gone.
- Settled BiS and signed-out BiS are byte-identical before and after (same file sizes, same filmstrip). Signed-out BiS is untouched.
- /sim no longer shows the signed-out landing for a signed-in visitor. Name, crest, tabs, selectors and a disabled Run sim button are in the first frames.

## Deviations
1. BLOCKER (BiS, header chips jump). Marks: band:alliance:60 at 93 ms, pending:off and band:horde:30 at 525 ms. The 400 ms frame shows Alliance and 60 selected in the band row; the 800 ms frame shows Horde and 30-39, and the Undead race selector appears at the right of the row. The fix claimed the band and faction are picked before first paint. The chips still render the server default and flip when the hold lifts. Spec: the band, faction and selector row must be correct on the first painted frame, only the gear region held. Shipped: the row visibly changes selection and gains a control. Fix: apply the cached band and faction to the chip row in the head script, and reserve the race selector's slot (or render it disabled) so the row does not gain width.
2. MUST FIX (BiS, held region). The held region is flat empty parchment with no content marks, about 430 ms. Geometry is kept (the rows below it do not shift), but nothing says it is loading. Reuse the existing paperdoll skeleton (the frame, slot rails and the three right-hand cards "This set", "What to stack", "Where to go" as skeleton panels) that the loaded page uses. A blank brown field reads as broken.
3. MUST FIX (/sim, hold is not shaped like the loaded page). The hold body is nine full-width black bars on one column. The loaded page is a two-column Gear paperdoll plus Rotation panel, so at about 1200 ms the body changes from one column of bars to two framed panels. That is a layout jump. The brief called this a gear skeleton. It is a text skeleton. Use the same Gear and Rotation panel skeletons as the lazy skeleton in the island, or at least reserve two columns with the same panel frames.
4. MUST FIX (/sim, header fills twice). Marks: sim-head:in 134, out 416, in 739. The head renders, is replaced, and renders again. The hold header's right side (two bars, at 1440 about x 1104 to 1392) becomes the "Not simulated yet" text and the spec-support link. The subtitle bars become "Undead Holy Paladin ... Level 60". Also sim-lazy-skeleton appears from 740 to 1015, so the visitor sees three states (landing or hold, hold, lazy skeleton) before the content. One skeleton, one fill.
5. POLISH. Sim hold bars are #1e1a16-dark flat bars on parchment. The site skeleton is a lighter pulse with rounded ends. Check it against the existing skeleton token. The Run sim button is correctly disabled but it reads as a faint teal block with low-contrast label ("Run sim" at about 3:1). Check it is within the disabled-state contrast the other disabled buttons use.
6. NOT VERIFIED. I was given no capture of /sim signed out with no pointer, and no 360 px capture of either page. The sim timings file is mode=signedout with sim-landing:in at 134 ms, which suggests the landing still renders first. Attach: /sim with no pointer, no cached account (must show the normal landing, no hold); BiS with no pointer; both pages at 360 px; BiS with a band in the URL (must win over the cached band).

## Checklist
- Nothing visibly loads twice on BiS: NO (chips flip, item 1).
- Nothing visibly loads twice on /sim: NO (items 3 and 4).
- Hold matches loaded layout: BiS geometry yes, content no (item 2). Sim no (item 3).
- BiS held region reserved, no shift below: YES for the body. NO for the chip row (item 1).
- Reuses existing skeleton patterns: NO on BiS (flat field), PARTIAL on sim (bars not panels).
- Signed-out, no pointer sees the normal landing: BiS YES (identical output). Sim NOT VERIFIED.
- Timing: BiS wrong content removed, hold ends at about 525 ms, then the 7.3 MB items file lands at about 919 ms with no visible change (OK). Sim hold lasts about 600 ms, then a skeleton about 275 ms.

Re-review needs: items 1 to 4 fixed, item 6 captures attached.
