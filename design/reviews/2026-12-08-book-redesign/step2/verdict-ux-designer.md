# UX designer verdict: step 2, the tier list (P3)

Scope: rendered captures in this folder against spec 3.0, 3.3, 3.4, 3.5, 3.7, 3.9, 4.2, 5 and the owner additions. Signed in as Fury Warrior except healers-1440 and horde-390 (signed out).

## Phase 0 SHOULDs: status

- Own-row tint: CLOSED. The oxblood row with the 3 px edge reads at once at 1440, 1920 and 360 (tiers-1440-first-screen, tiers-360x640-own-row).
- Hero empty middle at 1920/2000: CLOSED by the neighbour rows (tiers-1920-first-screen). See SHOULD 2 for the duplicate.
- Hero-to-table gap: CLOSED. About 35 px at 1440 and 1920 (was 50).
- Class filter and Copy CSV: CLOSED at 1440 (tiers-1440-class-warrior: "2 of 20 damage specs" band line, plates kept). Filter is hidden below 768 as the owner asked.
- Absolute DPS gap: CLOSED (47.6 DPS beside -4.3%).
- Spec icons instead of class crests: CLOSED. Arms and Fury, the three Hunters and the three Rogues are told apart in every capture.
- Own row within the first 640 px phone screen: CLOSED (row at about 450 to 505 px).

## MUST (blocking)

1. Phone: the Change figures have no label. tiers-360x640-own-row and tiers-390-scrolled-600 show a table head of "DPS" only, and the band line "20 damage specs · Since build ..." is not on the phone at all. The stack under the DPS reads "▲2 0.0  −4.3%" and "– +0.7  best" with nothing saying which number is the move and which is vs #1. Fix: show the band line on the phone (one 16 px line above the head, "Since build {build}, {date}", ellipsised), and make the head two stacked captions "DPS" and "Change · vs #1" so the sub-line is labelled.
2. Phone row height breaks the spec. At 360 (tiers-360, row 6) and 390 horde (horde-390, row 6) "Beast Mastery Hunter" wraps to three lines and the row grows to about 80 px; spec 4.2 says names wrap to two lines and every row is 56 px. The Change text on the sub-line takes the width the name needs. Fix: clamp the name to two lines (full name as the title), give the figures column a fixed width, or drop the rank-move number to the arrow only on phone. Re-attach tiers-360 and horde-390 with every row 56 px.
3. Tanks and Healers: the Change column is wrong for the roles. tanks-1440 shows "– +6", "– +1", "– 0" with no unit and no arrow semantics (for tanks plus is worse, shown neutral); healers-1440 shows "– 0.0" on all five rows, a column of five identical zeros. tanks-360 prints "– +6 lowest" on the Health and Threat line with no label. Fix: hide the Change column when no row moved or the role has no previous build to compare; on Tanks show the move in the "Taken / s" unit with the colour cue inverted (lower is good), or hide it for tanks until that is specced. A column that says nothing is chrome.
4. Hero on Tanks wraps its name and changes height (tanks-1440). "Fury Warrior" breaks to two lines because the extra "On the Damage list ›" link takes the width, and the hero is about 165 px against 115 px on Damage, so the table jumps 50 px when the visitor switches tabs. Spec 3.5 puts the name on one line in the left 52%. Fix: move that link under the buttons, keep the card height identical across tabs, and stop the name wrapping at 1440 and 1024. Also show the hero on Tanks and Healers only when the signed-in spec is in that role; a Fury Warrior card above a tank table (tanks-360, tanks-1440) answers a different question.

## SHOULD

1. Change cell format (tiers-1440-first-screen, tiers-1024). "▲2 0.0" runs the rank move and the DPS move together; "– 0.0" and "– +0.7" carry a dash that reads as a minus sign. Use arrow plus rank, 8 px gap, then the signed DPS delta ("±0.0" for none, never a bare "0.0"); set the no-move dash in `--color-muted`. Give the "Change" head a title and aria-label ("Rank and DPS move since build {build}") that also open on focus and tap (tenet 9).
2. The 1920 and 2000 hero repeats the leader twice: the neighbour block says "#1 Feral Druid 1,100.7 +47.6 DPS" and the stats say "Gap to #1 47.6 DPS" and "#1 Feral Druid" (tiers-1920-first-screen). Drop the "#1" stat column at that width, or show neighbours only when one is not #1. The neighbour block has no caption; add "Next to you" 12/16 muted.
3. The neighbour figures are two unlabeled columns (tiers-2000). Label them once in the hero's "DPS" caption style.
4. The "{n} DPS to {tier letter}" boundary line is still not shown for a lower-tier spec; attach an Arms capture at 1440 and 360.
5. Hover, focus-visible and active captures for a row, Copy CSV, the Class select and a Change cell are missing (spec 3.0). Attach at 1440.
6. Healers signed out (healers-1440): the four-line lede at 26 px line height pushes the tabs down 88 px compared with Damage and Tanks. Set it in the 15/20 meta style so the tabs keep one y on every tab.
7. The table panel carries the same weight of frame as the hero; keep the fleuron on the hero only so it stays the one ornate element (spec 3.3).

## Checklist

- Hierarchy: hero primary (Best in slot, -4.3%), table secondary. Pass on Damage at 1440, 1920, 360.
- First-read order: title, tabs, hero, own row. Pass.
- States: default, own row, sticky head pass at 1440 and 390. Hover, focus, active, loading, empty, error not shown: SHOULD 5.
- Responsive: 1024 hero stacks with full-width buttons; phone stuck bar is two rows. Pass.
- Phone row height 56 px: FAIL (MUST 2).
- Change column fits at 1440 to 2000 on Damage: pass. On phone, Tanks, Healers: FAIL (MUST 1, 3).
- Tabs keep one layout: FAIL (MUST 4).

HOLD
