# wow-player verdict, lane A2 (BiS spec page), round 3, 2026-12-08

Re-reviewed commit 8c970f3f5 captures: bis-fury-1440.png, bis-holy-1440.png, bis-hunter-1440-empty.png, bis-fury-1440-error.png.

## Verdict: NO SHIP (1 MUST, 7 SHOULD). The well is fixed; one carried-over defect remains.

## Round 2 MUST: closed
The Alternatives panel under the doll is readable. Checked against the data:
- Fury head: "Mask of the Unforgiven / The Unforgiven · Stratholme (58-60)  -22.4 DPS" and "Lieutenant Commander's Plate Helm / PvP rank 10 · Lieutenant Commander · Alliance  -27.2 DPS". These match bis/warrior-fury.json (dps_delta -22.379, -27.164; source strings), and Stratholme 58 to 60 is right.
- Holy: Staff of Metanoia (Jandice Barov, Scholomance 58-60, -4.4 HPS), Argent Crusader (Quest: The Argent Hold, Eastern Plaguelands, requires level 55, -4.4 HPS), Redemption (Cannon Master Willey, Stratholme, -6.0 HPS). Quest min_level 55 matches loot.json quest 5265. All three runners-up are back, no cut names, weapon slots visible.
- The holy well no longer covers the bottom slots. Good.

## MUST
1. Empty icon frames in the leveling lists. In bis-fury-1440.png, Level 50 to 59: Girdle of Beastial Fury, Knight's Plate Leggings, Battlechaser's Greaves, Blackstone Ring, Frozen Heart of the Mountain, Molten Heart of the Mountain, Shadowblade, Doomforged Straightedge and Precisely Calibrated Boomstick show a bare coloured square where the client shows the item icon, while Gloves of Holy Might and Protector's Band in the same list have theirs. This was flagged in round 1 and round 2 and is unchanged. If it is lazy-loading that the full-page capture never triggers, prove it with a capture taken after scrolling to the list and fix the capture; if it is real, fix the icon data. A name where the client shows an icon is a defect, and a player would screenshot it.

## SHOULD
1. Empty state (bis-hunter-1440-empty.png). The doll's title still says "93.9 DPS" while every slot is empty and the well reads "Nothing in these sources for this band." That DPS belongs to the full set; with a filter that empties the doll, show the figure with its filter ("93.9 DPS, all sources") or dim it. Below, "Nothing to list from these sources." is followed by "Dungeons only: 84.7 DPS, 9 slots differ, 9.2 DPS below this set", which contradicts it when "Sources (1)" is not Dungeons. Hide the dungeons-only line when the filter is not all sources, or when it empties the list.
2. Error state (bis-fury-1440-error.png). "The BiS list did not load." with "Try again" sits above a fully drawn doll, tooltip, weights and Where to go. A player reads that as a lie or a stale page. If stale data stays, say so ("Showing the last list we had"); if not, draw nothing under the error.
3. Item effect lines still have no client prefix ("Remove 1 Disarm effect from target ally.", Ironfoe's text; the client prints "Use:", "Equip:" or "Chance on hit:"). Derive it from the trigger or hide the line.
4. "Only option" under the enchant on Ironfoe reads as a claim about the item; say "No other enchant".
5. Sentinel's Plate Legguards (id 237825) and Sentinel's Silk Leggings show "Vendor: Illiyana Moonblaze" with no faction or standing. loot.json does not carry the rep gate for the 2378xx ids (rep:silverwing-sentinels:exalted holds the old 22672), so this is a loot-export follow-up; meanwhile name the Silverwing Sentinels quartermaster.
6. "+1.5 DPS vs Frozen Heart of the Mountain" for Smolderweb's Eye is inside the sim error and the Heart's Use is not modeled; present it as a tie. The footer "1.00 = 1.479 DPS" should name the unit stat ("1 Hit Rating"), and the panel's "Crit rating" disagrees with the tooltip's "Critical Strike Rating".
7. Crafted rows say only "skill 300" with no recipe source; the World drop row repeats its chip; Fury Visor and Razorsteel Shoulders both come from "Quest: Voodoo Feathers" (probably one choice); 20 to 29 "Silverwing Sentinels (honored)" picks are hard for a fresh character at launch.

## For the accuracy reviewer
- bis/hunter-marksmanship.json band 20: target_level 23, hit_to_cap specials 9 (baseline 0), shown as "Specials, 9% cap / 9% to go". The cap labels are hard-coded constants (stack-view.ts) while the figure is data; at level 20 to 29 confirm 9% is Forever's cap against a level 23 mob.
- warrior-fury.json main_hand and ranged runners-up with exactly 0 delta are now dropped; confirm the engine never prices a two-hander against a dual-wield Fury.

Round 1 items that stay correct: Lionheart Helm lines, Hit to cap, weights, dungeons-only line, Theramore Expeditionary Force (faction 2799), race margin "Night Elf · 0.2% under High Order Skyborne", zone ranges, no em dashes, no nightly numbers in prose.
