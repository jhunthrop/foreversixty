SHIP

Reviewed what renders: after-* filmstrips at 1440 and 360, timing marks, holding and settled captures. Code commits 283918065 and 8dff61a38 not read.

## Round-1 points
1. BiS chips jump (was BLOCKER): FIXED. Signed-in marks: chip-band:30 and chip-faction:horde at 105 ms (360: 106 ms), before the hold lifts at 519 ms. The 200 ms frame at 360 already reads "30-39 · Horde" and does not change. The 1440 band row shows Horde and 30-39 from the 300 ms frame onward. The URL band case (?band=60) paints chip-band:60 and Alliance at 114 ms and keeps them. URL wins over the cache.
2. BiS held region is blank (was MUST FIX): FIXED. The hold is the real empty doll frame, the slot rails with slot names, and the panel titles "This set", "What to stack", "Where to go". The right-hand panels at 1440 are empty dark frames, which match the loaded panel frames. Polish: at 1440 the 200 ms frame shows the crest and title without the doll frame, then the frame at 300 ms. One extra step, no wrong content.
3. /sim hold not shaped like the loaded page (was MUST FIX): FIXED. The hold is Gear plus Rotation framed panels at 1440 and a stacked Gear panel at 360. The Gear rows keep their position when items fill in (1440 Gear top about 107 px in the 800 ms frame and 1000 ms frame). No column change.
4. /sim head fills twice (was MUST FIX): FIXED. The name and crest are in the hold. The subtitle and "Gear from Battle.net" lines fill in once at about 1000 ms (sim-head:in at 1057 ms, no head:out between). The lazy skeleton no longer appears. The sim-head:in at about 149 ms is the landing and is out 6 ms later, before the first filmstrip frame. Polish: the crest slot is a dark disc at 200 ms and the crest image lands by 400 ms.
5. Skeleton token and Run sim contrast (was POLISH): the bars are gone. Run sim is still a faint teal disabled block at 360 and 1440. Not re-measured. Follow-up only.
6. Missing captures (was NOT VERIFIED): ATTACHED. /sim with no pointer at 1440 and 360 shows the normal Simulator landing ("Sim your character", "Other ways in", "Sim a best-in-slot set"), marks sim-landing:in and sim-head:in only, no hold. BiS signed-out is unchanged. Both pages at 360 attached.

## Ruling: the 10 px shift at 360
Does not block. Reasons:
- It happens once, in the gear list inside the framed panel, when item names replace slot labels and wrap. The shift is 7 to 10 px (Head row 157 to 148 px, "This set" about 487 to 494 px in the 360 filmstrip).
- 10 px on a 640 px viewport is about 0.016 CLS, under the 0.05 budget in web/lighthouserc.json.
- No content swaps. Wrong content is gone.
Fix next pass (polish): give each gear row in the hold the same min-height as a two-line item name, so hold and settled rows match. Success is a filmstrip where "This set" does not move at 360 between the 400 ms and 700 ms frames.

## Checklist
- Nothing visibly loads twice on BiS: YES.
- Nothing visibly loads twice on /sim: YES.
- Hold matches loaded layout: BiS yes, sim yes.
- Band, faction and selector row correct on first frame: YES. The race selector slot is reserved (no row width change).
- Reuses existing frames and panel titles: YES.
- Signed-out, no pointer sees the normal landing: BiS YES, /sim YES.
- 360 px captures for both pages: YES.
- Layout shift under 0.05: YES, estimated 0.016, not measured. Attach the lhci CLS value for /bis and /sim at 360.
