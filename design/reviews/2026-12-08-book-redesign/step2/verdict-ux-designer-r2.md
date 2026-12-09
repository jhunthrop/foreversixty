# UX designer verdict: step 2, the tier list (P3), round 2

Scope: rendered captures in this folder (tiers-360, tiers-360x640-own-row, horde-390, tanks-1440, tanks-360, healers-1440, tiers-1440-first-screen, tiers-1920-first-screen, tiers-1024) against spec 3 and 4.2 and the round-1 verdict.

## Round-1 MUSTs

1. Phone Change labels: CLOSED in substance. The band line now shows on the phone ("20 damage specs - Since build 1.60.1.71037, 18 Nov - places, then DPS", two lines, tiers-360, horde-390). It names the order. The head is still "DPS" only (SHOULD 1).
2. Phone row height: CLOSED. "Beast Mastery Hunter" and "Marksmanship Hunter" wrap to two lines and every row measures 56 px in tiers-360 and horde-390.
3. Tanks and Healers Change column: CLOSED for Healers (column dropped, healers-1440 has HPS and vs #1 only). Tanks still shows it (SHOULD 2); the hero-above-wrong-role issue is closed because it is now a pointer card.
4. Hero height and name wrap on Tanks: CLOSED. "Fury Warrior" is one line at 1440, card is 115 px on Damage and Tanks (225 to 340), tabs and table keep one y, the link sits right.

## MUST

None.

## SHOULD

1. Phone: head says "DPS" only; the sub-line "▲2 -4.3%" is unlabelled. Add a second head caption "Change · vs #1" (12/16 muted). Desktop: give the "Change" head a title and aria-label ("Places moved, then DPS, since build {build}") that opens on focus and tap.
2. Tanks (tanks-1440, tanks-360): "+6", "+1", "-" carry no unit and no colour. For tanks plus is worse; render it in the Taken / s unit, "+6 taken" style, with the colour cue inverted, or drop the column until specced. On the phone the stray "-" after Threat (tanks-360) reads as a value; omit it when nothing moved.
3. Damage Change cell inconsistency (tiers-1440-first-screen, tiers-1024): rows with a rank move sometimes carry a DPS delta ("▼1 -77.4") and sometimes none (Fury "▲2", Arms "▲2"), and the delta is never coloured. Show "±0.0" or the real delta on every row, set the no-move dash in --color-muted, and keep an 8 px gap between arrow and number.
4. 1920 hero: the neighbour block shows "#3 Marksmanship Hunter 1,015.6 -37.5 DPS" with no caption and two unlabelled figures. Add "Next to you" 12/16 muted above it and the "DPS" caption style over the figures.
5. The "{n} DPS to {tier letter}" boundary line for a lower-tier spec is still not shown. Attach an Arms capture at 1440 and 360.
6. Hover, focus-visible and active captures for a row, Copy CSV, the Class select and a Change cell are still missing (spec 3.0). Attach at 1440.
7. Tanks hero on a phone is 150 px of pointer card (tanks-360) and pushes the table below the first screen. Collapse it to the 44 px stuck-bar style used on Damage.
8. Healers signed out: the "Sign in to mark your spec" link is fine and tabs hold y 170. Keep it.

## Checklist

- Hierarchy: hero primary, table secondary. Pass at 1440, 1920, 1024, 360.
- First-read order: title, tabs, hero, own row. Pass.
- Phone row 56 px: pass.
- Change column fits 1024 to 1920: pass. Dropped on Healers: pass. Labelled on phone: partial (SHOULD 1).
- Tabs keep one layout: pass.
- Prose quotes no nightly numbers (band line carries the build id, which renders from data): pass.
- States beyond default and own row: not shown (SHOULD 6).

SHIP
