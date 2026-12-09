Verdict: SHIP

Scope: Phase 0 system and shell on /tiers after commit 71ad7a387 (signed in, Fury Warrior, no guild, no unread). Page-specific gaps are SHOULD for A1.1. Re-gate of the earlier SHIP WITH FIXES.

## Earlier MUSTs

1. Hero skeleton at 1920 and 2000: RESOLVED. SpecHero renders filled above the table at every width (tiers-1920, tiers-2000, tiers-1440, tiers-1024). No rail, no empty desk.
2. Bar captions "Role" and "Faction" at 1920 and 2000: RESOLVED. No caption words at any width; same bar layout at 1024, 1440, 1920, 2000.
3. Faction as sibling tabs: RESOLVED. Alliance and Horde sit in a trough at the right of the bar, the checked underline lives inside it, role tabs stay left. Reads as one control separate from the tabs.
4. Drawer ribbon short of the tear (tiers-390-drawer): RESOLVED. The V tail now ends at about x 350, past the tear at about x 335, onto the desk.

## MUST

None.

## First-read order (re-recorded)

- 1440, 1920, 2000, 1024: nav ribbon (Tier list), then Boost, then the page title "Tier list at 60", then the hero. Unchanged from the earlier gate; accepted cost of Boost B (spec 11).
- 390, 360: page title, then the Damage . Alliance row, then the Fury Warrior strip. No Boost in the phone bar, as specced.

## SHOULD

1. Boost outranks the 26 px title on desktop (only dark mass on the pale bar). Accepted per spec; revisit if A1.1 first-read testing still shows it third.
2. Level 0 Boost ring overlaps the ribbon's left end (tiers-1440 top bar). Draw the ring behind the ribbon.
3. Table head is sticky at 1440 and 390 (tiers-1440-scrolled-600, tiers-390-scrolled-600). Phone stuck "Damage . Alliance / Change" row has no 1 px groove rule under it; add `--color-groove` plus `--color-groove-hi`.
4. A1.1: about 50 px of empty desk between hero and table head at 1440 to 2000; the phone hero is a one-line strip. Tighten to the spec gap and give the phone strip the boundary line.
5. Attach a lower-tier spec capture (Arms or Horde) to show the "{n} DPS to {tier letter}" line.
6. Add bottom-of-page captures at 1440 and 390 to show the footer.
7. Desk lamp still reads slightly darker than the mock at the lamp point; check `--desk-lamp` alpha.

## NICE

1. Capture the `.tb-tip` tooltip on a 1024 rail door.
2. Attach hover, focus-visible and active captures for Boost, a door and a tab.
