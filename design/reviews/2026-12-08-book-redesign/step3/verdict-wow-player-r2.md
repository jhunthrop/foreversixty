# wow-player verdict, lane A2 (BiS spec page), round 2, 2026-12-08

Re-reviewed the re-taken captures (commit b5ba3a1bd): bis-fury-1440.png, bis-holy-1440.png, bis-fury-readout-main_hand and -trinket1 hover.

## Verdict: NO SHIP (1 MUST, 8 SHOULD open (item 6 closed))

## Round 1 MUSTs
1. Zero-delta alternatives: fixed. Ironfoe's well no longer lists Grand Marshal two-handers, "No close alternative" is gone, and the doll line reads the pick against another item ("+22.4 DPS vs Mask of the Unforgiven"). Closed. One leftover: under the enchant the well prints "Crusader / Only option". With the item alternatives gone, "Only option" reads as a claim about the item. Say "No other enchant" or drop it (SHOULD 1).
2. Source line: only half fixed, see the new MUST. The well now carries the full line but crushes it into a few characters.
3. Sentinel's Plate Legguards: accepted as a follow-up, not a defect of this page. Evidence checked: items/warrior.json id 237825 has reputation null, and loot.json lists 237825 only under vendor:14753 (Illiyana Moonblaze); the Exalted list rep:silverwing-sentinels:exalted holds 22672, not 237825. Printing Exalted would be a guess. Open as SHOULD 2 (loot export misses the rep gate of the 2378xx ids; until then, the row should at least say the vendor is the Silverwing Sentinels quartermaster so a player does not walk in at neutral).
4. Holy well no longer covers the weapon slots (bis-holy-1440.png: main hand, off hand and ranged are visible and focusable). Closed, but the way it was done opens the new MUST.

## MUST
1. The Alternatives panel is no longer readable. It was made to fit by shrinking and cutting, and the player pays for it:
   - Names are cut with an ellipsis: "Mask of the Unfo...", "Lieutenant Com..." (bis-fury-1440.png), "Frozen Heart of the Mo..." (trinket1 hover). The client never cuts an item name in a tooltip.
   - The source is cut to a stub or gone: "Ca...", "Ques..." (trinket1 hover); "Jandice Barov · S..." (holy). The spec's well needs name, DPS gain and source; at the default Fury head slot the source is not on screen at all. "Lieutenant Com..." hides the exact title that round 1 MUST 2 asked for. Hover-only text does not count for a keyboard player or a phone.
   - Holy now shows one alternative. Round 1 had Staff of Metanoia -4.4, Argent Crusader -4.4 and Redemption -6.0, all real priced runners-up (not zero ties), and two are now dropped just to make room. The spec says up to three.
   Fix: give the well the room it needs. Either let the tooltip scroll inside the well and keep the Alternatives block full width below it, with the name on its own line and the source under it (as in round 1, which read well), or shrink the tooltip's own gaps first. Never cut a name; cut rows only when no height is left, and then say "and 2 more" with the first row complete.

## SHOULD (open)
1. "Only option" under the enchant (Ironfoe hover) is ambiguous; see above.
2. Sentinel's Plate Legguards and Sentinel's Silk Leggings show a vendor without the Silverwing Sentinels name or a standing (loot-export follow-up; confirm in the client tables).
3. Item effect lines still carry no client prefix: "Remove 1 Disarm effect from target ally." (Smolderweb's Eye) and Ironfoe's text print bare, in green. The client always prints "Use:", "Equip:" or "Chance on hit:".
4. "+1.5 DPS vs Frozen Heart of the Mountain" for Smolderweb's Eye is inside the sim error and Frozen Heart's Use is not modeled; present it as a tie.
5. The footer does not name the unit stat ("1.00 = 1.479 DPS"; say "1 Hit Rating"); "Crit rating" in the panel versus "Critical Strike Rating" in the tooltip.
6. Haste line: closed (bis-fury-1440.png has no Haste line, as the band has haste_on_items false).
7. Crafted rows give "skill 300" with no recipe source; the World drop row repeats its chip.
8. Fury Visor and Razorsteel Shoulders both come from "Quest: Voodoo Feathers"; check whether it is a single choice. 20-29 rings "Silverwing Sentinels (honored)" are hard at launch.
9. 50-59 leveling lists: confirm the empty icon frames from round 1 are gone (the new captures still show them in the full-page shots).

Everything else I checked in round 1 stays correct: Lionheart Helm lines, Hit to cap, weights, dungeons-only line, Theramore Expeditionary Force, race margin, zone ranges, no em dashes, no nightly numbers in prose.
