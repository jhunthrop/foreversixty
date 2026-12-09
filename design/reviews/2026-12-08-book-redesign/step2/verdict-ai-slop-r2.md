# Verdict: tier list, step 2 round 2 (P3 ai-slop)

First impression: reads as a WoW player's tool; torn edge, metal tier plates, ringed spec icons, class-coloured names, dense numbers, and a Change column that now says one thing per row.

## Round 1 MUSTs
1. Change cell: CLOSED. One state per cell ("+0.7" held with a move, "▲2" rank only, "▼1 −77.4" both, "–" nothing). Checked the warrior rows against the neighbours: Fury and Arms rise two because MM, SV and BM drop, so "▲2" with no DPS figure is consistent, not suspect. Code (tier-moves.ts moveCell) never prints a dash glued to a sign.
2. Tanks hero and unit: CLOSED for the hero (it is now the spec's own entry on the other list, "On the Damage list ›", no DPS gap on a tank list). Unit on the tank Change figure is carried by the band line ("▲▼ places, then taken / s"); see SHOULD 1.
3. 1920 duplicate #1: CLOSED. #1 appears once, in the gap block; the either-side pair now shows #3 and the signed gap only.

## MUST
None.

## SHOULD
1. Tanks 1440: Change "+6", "+1" is bare; it reads through the band legend only. Rank-held tank rows with a figure change could read "+6 taken / s" on hover (title) at least.
2. Phone (tanks-360, tiers-390-scrolled-600): the Change cell collapses to the rank form and sits unlabelled under the figure, so every tank row shows a lone "–" while desktop shows "+6", "+1". Either keep the figure on the phone or label the cell.
3. Hero "47.6 DPS" after "−4.3%" and the "DPS" caption over 1,053.1: the percent is the gap, the absolute needs only "47.6" (carried).
4. Boost at level 0 is still the hollow gold ring on a dark cap (carried).
5. Copy CSV is brighter than the head band around it; match the quieter secondary buttons (carried).
6. 1920 and 2000: large gap between spec name and bar; empty band under the table on Tanks and Healers at 1440 (carried).
7. Tank hero line "Fury Warrior is 2nd of 20 DPS specs." is a sentence where a rank pill-free "#2 of 20" fact would do; fine, minor.

## Checks
No em dashes in components/tiers or lib/tiers (grep clean). No "is the X:" definitional blurbs. Prose carries no nightly numbers (build, date, ranks and figures all render from data). Healers: Change column correctly absent when nothing moved. No glow, gradient, glass, emoji, pill or icon-card tells.

## Authentic, keep
Class-ring spec icons, S/A/B plates, tabular dotted-underline DPS, "= level with Subtlety Rogue" tie labels, "≈ tie with Holy Paladin" on healers, "best"/"lowest" leader cells, head band "20 damage specs · Since build 1.60.1.71037, 18 Nov", oxblood own-row tint, "Sign in to mark your spec".

SHIP (PASS WITH FIXES: the SHOULDs above, none a visual tell 1, 2, 5, 8, 12, 13 or 15)
