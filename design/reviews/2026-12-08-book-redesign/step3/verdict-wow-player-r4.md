# wow-player verdict, lane A2 (BiS spec page), round 4, 2026-12-08

Re-reviewed commit f39d5bcf4 captures: the Level 50 to 59 list at the bottom of bis-fury-1440.png, bis-fire-1440.png and bis-holy-1440.png.

## Verdict: SHIP (no MUST open; the SHOULDs below carry over to the lane report)

## r3 MUST: closed
Every row in the Level 50 to 59 lists now draws its item icon with its quality border: on Fury (Girdle of Beastial Fury, Knight's Plate Leggings, Battlechaser's Greaves, Blackstone Ring, Frozen and Molten Heart of the Mountain, Shadowblade, Doomforged Straightedge, Precisely Calibrated Boomstick), on Fire (Netherflame Cuffs, Ban'thok Sash, Brainlash, Fire Ruby, Pyric Caduceus and the rest) and on Holy (Caretaker's Cape, Gilded Cord, Eye of Adaegus, Uther's Strength, Glowing Brightwood Staff). The cause was the capture's lazy images, as the lane said; the fix is in the capture helper, and the page is unchanged. The rows read like the client: icon, slot label, quality-coloured name, source line.

Spot checks in these lists, all fine: PvP rank 6 Knight for Knight's Plate Leggings (within the default limit), Embrace of the Wind Serpent from Avatar of Hakkar, Cairnstone Sliver and Thunderbrew's Boot Flask as quest rewards with a level floor in line with the three-below rule, Truesilver Conduit crafted by Enchanting.

## SHOULD (carry over, none blocks)
1. Empty filter state: the doll's "93.9 DPS" stays while every slot is empty; "Dungeons only: ..." shows under "Nothing to list from these sources." when the filter is not Dungeons.
2. Error state: "The BiS list did not load." above a fully drawn page; say it is the last list or draw nothing.
3. Item effect lines (Smolderweb's Eye, Ironfoe) have no "Use:", "Equip:" or "Chance on hit:" prefix.
4. "Only option" under the Ironfoe enchant; say "No other enchant".
5. Sentinel's Plate Legguards (237825) and Sentinel's Silk Leggings: vendor without the Silverwing Sentinels name or standing (loot export lacks the rep gate for the 2378xx ids).
6. Smolderweb's Eye +1.5 DPS over the Frozen Heart should read as a tie; "1.00 = 1.479 DPS" should name the stat; "Crit rating" versus "Critical Strike Rating".
7. Crafted rows give "skill 300" with no recipe source; the World drop row repeats its chip; Fury Visor and Razorsteel Shoulders both from "Voodoo Feathers"; 20 to 29 "Silverwing Sentinels (honored)" picks at launch.
8. Accuracy follow-ups: hunter band 20 "Specials, 9% cap" against a level 23 target (hard-coded label, data-driven figure), and no two-hander priced against a dual-wield Fury.
