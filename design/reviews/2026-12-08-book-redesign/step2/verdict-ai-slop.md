# Verdict: tier list, step 2 (P3 ai-slop)

First impression: still reads as a WoW player's tool (torn edge, metal S/A/B plates, ringed spec icons, class-coloured names, dense numbers). The new Change column and hero are where it slips: the data looks unverified and the hero repeats itself.

## MUST
1. Change column renders unreadable, suspicious values (tiers-1440-first-screen, tiers-1920, tiers-1440-scrolled-600). "▲2 0.0" on Fury Warrior and Arms Warrior reads as a rank jump of two with zero DPS change, which cannot both be true. Zero and flat rows print "– +0.7", "– 0.0", "– +2.0", i.e. a dash glued to a sign, which looks like a template placeholder. Show one thing per state: rank arrow plus signed DPS only when the rank moved, signed DPS alone when it did not, a blank or "=" for no change. Verify the warrior rows against the previous build data.
2. Tanks tab (tanks-1440, tanks-360): Change column prints bare "– +6", "– +1", "– 0" with no unit, so it explains nothing, and the hero is Fury Warrior (a DPS spec, DPS and gap in DPS) on a tank list, wrapping the name to two lines with the faction squeezed under it. Hero on Tanks and Healers must use that role's own metric or the own spec's role entry, and Change needs the metric's unit.
3. 1920 hero (tiers-1920-first-screen) says the same thing twice: "#1 Feral Druid +47.6 DPS" in the new either-side block, then "Gap to #1 -4.3% 47.6 DPS / #1 Feral Druid" again to its right. Padding to fill width. Drop the duplicate #1 block and keep the either-side pair only, or the gap block only.

## SHOULD
1. Phone (tiers-360x640-own-row, tiers-390-scrolled-600, horde-390): Change values have no column header, only "DPS" is labelled, so "▲2 0.0" and "– +0.7" float unexplained under the number. Add a "Change" head or stack it under a labelled column.
2. 1920 and 2000: about 800px of dead space between spec name and the bar; bars stay 160px wide. Let the bar grow or pull the numbers toward the name.
3. 1440 and 1920 hero: the small "DPS" caption and "47.6 DPS" after the percent are the qualifier pattern from the earlier verdict (SHOULD 5). The gap is the percent; the absolute needs only "47.6".
4. Boost at level 0 is still the hollow gold ring on a dark cap (carried from phase 0 SHOULD 1).
5. Class select ("All classes") and the Copy CSV button are plain and fine, but the Copy CSV button is bright gold-outlined next to a dim head band; make it quieter or match the other secondary buttons.
6. Empty band below the table at 1440 tanks (about 110px of void above the footer) and between hero and table on every desktop shot.

## Resolved from earlier verdict
Own-row tint is now clearly oxblood (SHOULD 2 done). Hero filled at all widths. Controls self-label. No glow, gradient, glass, emoji, pill, icon-card or stat-tile tells. Red and green arrows are small and tied to real signed values, acceptable once MUST 1 is fixed.

## Authentic, keep
Spec icons in class rings, tier plates, tabular dotted-underline DPS, terse head band "20 damage specs · Since build 1.60.1.71037, 18 Nov", Alliance/Horde trough with crests, "Sign in to mark your spec" instead of an empty own row.

HOLD
