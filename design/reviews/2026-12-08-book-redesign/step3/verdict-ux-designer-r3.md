# P3 round 3 verdict, lane A2 (BiS spec page): ux-designer

Re-review of the regenerated captures in design/reviews/2026-12-08-book-redesign/step3/ (commit 8c970f3f5) against spec 4.3, 3.0, 5 and my r2 verdict.

## Verdict: SHIP

No MUST is open. The SHOULDs below carry to the polish pass and must not be dropped silently.

## r2 MUSTs
1. Empty state: CLOSED. bis-hunter-1440-empty.png: the well reads "Nothing in these sources for this band." with "Show all sources ›". "Where to go" keeps its plate and reads "Nothing to list from these sources." with the dungeons-only line.
2. Phone note: CLOSED. bis-fury-390-signed-in.png: framed note "Grumbles's gear isn't imported." with "Open in the sim ›", 16 px under the list.
3. Faction crest: CLOSED. The phone summary line reads "60 · [Horde crest] Horde · Raid-ready" through `FactionLabel`.
4. Error state: CLOSED. bis-fury-1440-error.png: "The BiS list did not load." with "Try again" sits under the control bar, and the page keeps its first band below it.

## Ruling: Alternatives panel moved under the frame
Accepted as a deviation, with conditions. Spec 4.3 put alternatives in the well.
- Why accept: three whole rows with full source lines do not fit under a long tooltip, and it removes the r2 truncation ("Mask of the Unfo..."). The panel reads cleanly: whole names, one muted source line each (for example "The Unforgiven · Stratholme (58-60)"), right-aligned gain.
- The head tooltip's own line "+22.4 DPS vs Mask of the Unforgiven" still gives the top alternative inside the well, so the key answer stays where the eye is.
- Condition 1 (SHOULD 1): the panel sits at y 1000 to 1140 at 1440, below the fold at 1440 x 900 and 1024 x 768. On hover the swap happens out of view.
- Condition 2 (SHOULD 2): no layout shift when the panel appears or disappears. "Only option" slots such as main_hand have none. The captured page height is identical across hovers (5197), which suggests the space is reserved, but I could not confirm it from stills.
- Update spec 4.3 to say: "Alternatives sit directly under the frame on desktop; the phone uses the item's own tooltip."

## SHOULD
1. **Alternatives panel is below the fold at 1440 x 900.** Pull the doll up (gutter only, no extra padding above the frame), or add a "Next best" line inside the well under the tooltip when the panel would be out of view. Attach a 1440 x 900 viewport hover shot showing where the panel lands.
2. **Layout shift check.** Add a hover capture with the panel and without it (main_hand) at the same scroll, and confirm "Where to go" and the section below do not move.
3. **Empty state has two equal gold links.** "Show all sources ›" and "Open in the sim ›" carry the same weight and sit 40 px apart. Make "Show all sources" the one primary (button, `--color-text` on a raised fill) and "Open in the sim" a muted link below.
4. **Hit to cap, still open from r1 and r2.** "White swings, 28% cap" still wraps at 1440, so "capped" and "17% to go" do not share a baseline. Fix: `align-items: end`. Below 480 px stack as three ruled rows.
5. **Ornamental rule, still open.** It starts at the paper edge (x about 260), left of the doll's edge at x 298. Spec 3.2 wants the content column edges.
6. **Phone doll title, still open.** It reads "Fury Warrior" while desktop reads "Fury Warrior BiS". Use one string.
7. **"Install the addon ›" copy.** It is still not in spec section 5. Add it or remove it.
8. **Error line weight.** The "The BiS list did not load." text is 14 px red on dark with a full page of data below it. Say in the spec that this is the degraded state (the first band loaded, the full data did not), or move the notice above "Where to go" where the missing data sits.
9. **Capture hygiene.** The *-hover.png shots are still full-page with a detached header. Retake them from viewport shots.

## Checklist
- Control bar: spec tabs, bands, faction underline, gear, trough selects: done.
- Doll title and meta agree with the controls (desktop): done.
- Well never empty, with recovery copy: done.
- Readout coherence (sign, ties, only option): done.
- Alternatives: whole names and sources, one sign convention: done (placement deviation accepted above).
- What to stack and hit to cap: done (SHOULD 4).
- Where to go table, empty state: done.
- Phone: summary line with crest, two-column 44 px rows, tap readout, framed note: done.
- States captured: loading, empty, error, tapped, signed in: done.
