Verdict: HOLD

Persona: info-density. Step 2, the tier list. Captures in this folder, code in web/src/components/tiers and web/src/lib/tiers. Earlier SHOULDs 1, 2, 3, 6 are done (tiers-1920-first-screen.png shows #1 and #3 neighbours with absolute gaps, tiers-1440-class-warrior.png the class filter, Copy CSV and own-row tint). The Change column reads the previous build's files (tier-moves.ts) and is real data.

MUST
1. healers-360.png: a four-line grey explainer ("Ranked on one healer's share of a Molten Core or Onyxia kill ... Shields count for what they soak ...") sits in the page header and pushes the table below the fold at 360. It breaks the owner's don't-explain-the-obvious rule and the no-explanation-copy rule. Remove the line from the header. If the scope matters, put it in a title tooltip on the HPS column head.
2. healers-360.png: every healer row shows "- 0.0" in Change, so the column carries no information on that tab. Hide the Change column (and the "Since build" stamp) when every rank and figure change is zero, and show it again when one is not.

SHOULD
1. tanks-1440.png: the hero shows the viewer's damage spec (Fury Warrior, DPS, gap to #1) on the Tanks tab, wraps the name to two lines and shows a "On the Damage list" link. The panel does not serve the tank list. On a role the viewer's spec is not on, show the top spec and the viewer's best role-matching spec in the role's metric (Taken / s, HPS), or collapse the hero to one line. Below the 3-row table there is about 120 px of empty ground at 1440.
2. tiers-1440.png: the hero has the room at 1440 for the #1 and #3 neighbours (it has the gap in the middle of the strip) but only shows them at 1920. Show them from about 1280.
3. tiers-1440.png, tanks-1440.png: held specs read "- +0.7" and "- +6" (dash then plus). Show only the figure when the rank is held, and keep the arrow when it moved. "▲2 0.0" jams rank move and figure together: separate with a thin gap or a divider so it reads as two numbers.
4. tiers-360x640-own-row.png and tiers-390.png: the phone hero line is one pill with no Best in slot or Guide link (carried from the phase 0 SHOULD 7). Add both as icon links on the pill, and add the "since build" rank move ("▲2") to the hero line at all widths; the data is in tier-moves.ts.
5. tiers-1440-class-warrior.png: with a class filter the table is two rows. Add that class's other tiers (the same class on the other faction, a roster of its specs' guides) only from existing data; at minimum keep the tier plate showing the tier letter for each row, as it does.
6. tiers-1440.png: Change header has no title tooltip naming the compared build and date (movesSince in tier-moves.ts has the text); the DPS cells are underlined as links, so say where they go (Sim) in the hover.

Needs data
- Trend over more than one build (only the previous build's file is compared).
- Per-spec confidence interval beside DPS (error is in the sim output, not in the tier files read here; confirm before asking).

SHIP/HOLD
HOLD
