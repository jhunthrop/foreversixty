# wow-player verdict: guides-sim lane (dark ledger)

Seen rendered: guides, guides-spec 1440 and sim-result 1440/360 and planner 1440 in full. Other widths only skimmed from the file list. Verdict: **FIX**

Guide reading panel and planner: these read well. The gilt rule heads, the gold lead-ins ("Pet.", "Aspect.", "Mana.") and the Opener / Priority / Cooldowns lists with rank text are what I'd want to read mid-pull. The stat table with "Weight" and "DPS per point" plus "1 point of agility = 0.65 DPS at level 60" is the right convention.

## MUST
1. Sim-result 1440 and 360, gear list: enchant lines use two formats. "Strength +8" (Lionheart Helm) and "Crusader" sit next to "+5 Agility" (Howler's Furs). The client writes "+8 Strength". Use one format, the client's, on every row.
2. Sim-result 360, Timeline: the cast icons are in a column on the left but the cast labels ("Sprint", "Battle Shout", "Heroic Strike", "Slam") sit inside the chart area. Marks and rows don't line up, so I can't tell which tick belongs to which spell. Also, the "Time" axis row has no numbers at any width, so "Pull" is the only landmark. Add second ticks (0:00, 1:00 and so on) at 1440 and 360.
3. Sim-result 1440, top banner: "Bloodthirst was never pressed in this run. Check the talents in Open in the sim." is garbled ("in Open in"). Fix the wording.

## SHOULD
4. Sim-result: the "Sprint" cast appears on a Fury Warrior (Sprint is a rogue ability). I assume it's the fixture, but make sure the fixture isn't real data.
5. Guides-spec 1440, build card: the spec heads wrap to "Beast / Mastery" in tiny type. There is a dead gap under the trees before "Load this build". The talent counts (5 / 13 / 33) are small and easy to miss.
6. Guides-spec 1440, Overview and Stat priority: the right-hand column ends well above the left, leaving a large empty block under Weaknesses and under the stat prose. Balance the columns.
7. Sim-result 1440, "Level 60 raid BiS 1,041.9 · 90.3% under" has no explanation. Say "your gear is 90.3% below BiS DPS" or drop it. Fixture or not, a player will read it as broken.
8. Planner 1440: the guide-order grid of ability icons has tiny rank digits (1, 2, 3) in the corner that are hard to read. Add a hover tooltip, or print the talent name.
9. Dark panels with gilt text on the dark background are fine at 1440, but the grey "Updated 8 Dec" and the sub-lines under abilities ("When Hunter's Mark is not on the target") are low contrast. Lighten them one step.

## Data
Nothing to flag from what I could read. Hit cap 9% specials / 28% white swings is Classic-correct for dual wield.

## Fix round (re-captured)

1. Enchant format: fixed. Stat-first names ("Strength +8") are rewritten to the client's "+8 Strength" for every row (lib/sim/enchant-names, with tests).
2. Timeline ticks: fixed. There are second ticks at every width, 5 s apart on a short fight. At 360 the lane names sit on their own row above each lane by design (B1), so no label covers the plot.
3. Banner wording: fixed. It now reads "Bloodthirst was never pressed in this run. Check that the talents take it."

## Re-gate: SHIP

All three MUSTs are resolved on the fresh sim-result 1440 and 360 captures. The enchant rows all read "+N Stat". Ticks line up with their lanes. The axis shows Pull and 0:05, which is thin but fair for a 5 s fixture fight. The banner reads cleanly. Nothing new rises to a MUST.
