# wow-player verdict, step 2: tier list (P3)

Question the page answers: where does my spec stand, and what moved since last build. At 1440 and 1920 the own row and hero are on the first screen, so yes. On the 360 phone the own row sits in the first screen too (tiers-360x640-own-row). Icons, tier plates, class-coloured names and the tint all read well. Healers at 360 pushes the list below the fold behind a five-line caveat.

## MUST
1. Tanks tab hero is a DPS hero. tanks-1440: with Tanks selected, the hero still says "Fury Warrior ... DPS 1,053.1 ... Gap to #1 -4.3% 47.6 DPS ... Feral Druid" and the name wraps to "Fury / Warrior". On a tank list a Fury Warrior has no rank, no taken/s, no threat. Show the hero only for a spec on that list, or hide it and keep the "On the Damage list" link.
2. Tanks "Change" has no unit. tanks-1440: "- +6", "- +1", "- 0" under Taken / s, Health and Threat / s. A player cannot tell if +6 is damage taken, threat or health. Name the stat or the unit, or remove the column until it is real.
3. Change cell mixes two numbers with no key. tiers-1440-first-screen: "▲2 0.0" (Fury, Arms), "▼1 -77.4", "- +0.7", "- -43.7" (horde-1440). Header reads only "Change". Add a short key in the band line or a hover tip: arrow and number = ranks moved, then DPS. Also drop the leading "- " dash on no-move rows ("- +0.7", "- -43.7" are double signs and look like typos). Healers show "- 0.0" on every row (healers-360), which reads as broken, not as unchanged.
4. Equal-looking DPS sorted as a strict order. tiers-1440: Assassination 936.1 at #7 and Subtlety 936.1 at #8, with Subtlety up 1 and Assassination down 1. Healers handle this with "=1 / tie with"; do the same here, or show a second decimal.

## SHOULD
- Arms Warrior and Assassination Rogue share an icon (accepted); Combat Rogue and Arms also look alike at 28 px. The spec name beside each makes this fine, keep it.
- horde-1440: Feral Druid "- 0.0" next to Alliance "+0.7" is fine; but a 77 DPS Marksmanship drop in one build deserves a pointer to what changed (build notes link on the band line).
- Healers 360: shorten the five-line caveat or put it under the list; the list should start on screen one.
- 360 rows wrap spec names to two lines ("Fury / Warrior", "Marksmanship / Hunter"); drop the role-level rank column width or shrink the icon to keep one line.
- "Since build 1.60.1.71037, 18 Nov": fine for a veteran, but link the build to patch notes.
- Hero at 1920 lists #1 and #3 with "+47.6 DPS" / "-37.5 DPS": the sign of +47.6 beside Feral reads as "you gain 47.6"; label them "ahead by" / "behind by", or use "above you / below you".

## Data I do not believe (for the accuracy reviewer)
- Feral Druid #1 at 1,100.7 over Fury Warrior in the raid-buffed boss sim, and Frost Mage last at 699.4 (-36.5%); Balance 777 below Shadow Priest 798 in Alliance. Plausible for Forever, but confirm against the sim, not my memory.
- Tank "Health" 9,171 for bear vs 7,649 Prot Warrior: confirm the buff set.
- Warriors showing exactly 0.0 DPS change in both factions while hunters shift 20 to 77: confirm that the previous-build baseline is not copied for warriors.

SHOULD items only matter after the four MUSTs. The DPS and healer lists are good; the tank tab is not.

HOLD
