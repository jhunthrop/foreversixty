# ai-slop-reviewer: dark ledger, logs-guilds lane, 2026-12-09

Verdict: **PASS WITH FIXES**

First impression: reads as made by a player. Real encounter names (Onyxia, Warden Kelthas), class-coloured meters, role gap tables ("2 short"), buff coverage ("Moonkin Aura 1 / 0"), the level seals and the raid-night grid belong to this product. Nothing reads as templated.

## Visual tells
- 15 (AI art): cave header on guild pages and Find a guild. **Owner-waived**, not a blocker.
- 3 (dark plus one accent): leather base carries oxblood, bronze, gilt and the class colours by role. No fail. Gilt stays on rims, rules and meter fills.
- 1, 2, 12: none seen. Buttons are enamel and bronze with no halo; no gradient text; no blur.
- 8 (stamped cards): not a fail. The lane uses one card family, but the gilt double frame marks only the primary block (Upload a log, Forever Score, Level plans, Featured guild). Find a guild 1440: the 2x2 card grid sits beside a tall filter column and leaves a void under the cards. SHOULD only.
- 13: report-loading (1440 and 360) shows skeleton rows and "..." selects. It is the loading frame, and the loaded report pages resolve. Not a fail; it must never persist on a failed load (reports-failed has its own state, fine).
- 17: pills are all real state ("Unlocked", "4 to go", "Featured", "Sample report"). Pass.
- 16: Analytics 612 / 1,184 / 7 are the point of that page. Pass.

## Copy tells
- 7 (grey explainer under heading), SHOULD cut:
  - Rankings 1440: three-line intro "Logged boss kills on Forever, ranked by DPS and HPS... your kills join the board". Keep "Updated 13 Dec" and the tier link.
  - Find a guild 1440: "Guilds that need your class on nights you can raid."
  - Support 1440: "Each level keeps everything before it" beside "Guild levels".
  - Analytics 1440: "Signed-in viewers' classes; a class shows from 3 viewers" beside "Who looked".
  - Ratings 1440: subhead "Forever Score: your whole record, 0 to 2,100. Performance Rating: one fight, 0 to 100."
- 23/21 (explains the obvious), SHOULD cut: Ratings 1440 "Weights, by role" gives a sentence per row ("Uptime of the buffs and debuffs your class keeps up for the raid", "Flask, food, oil or stone at the pull, potions in the fight"). The Forever Score parts repeat it ("Your best boss parses against your spec"). The "How a fight is judged" block is four paragraphs of method.
- 22 (qualifiers): Ratings 1440 "Sample · Forever Score" and "of 2,100 · Epic"; Overview 360 repeats "vs 30 Dec 2026" on every row (the 1440 header already says it once). Keep the column header only.
- Pitch repeated: "The companion uploads your combat log as you play" appears on Rankings and Ratings. Logs says it shorter ("Log live while you raid."). Use that.
- Support 1440 footer "Everything for finding and running a guild stays free..." is five lines of reassurance. Cut to one: "Boosts renew monthly until you stop them."
- Em dashes, slogans, "Unlock/Elevate" lines: none seen.

## Authentic, keep
Role gap table with Ping / Move to In actions; "Needs a word" rows with the concrete reason ("no flask or elixir · no food"); Slipping attendance chips with legend; Support supporters list in class colours; "6 boosts · 4 more for level III" and "$3.50 a month per boost"; Rankings by spec with class-coloured meters and percentile colour; Find a guild raid-night strip; sample report row "Excavation Site: Wetlands · 6 bosses · 104 fights"; 1024 rail now icon-only with no spill.

## MUST
None. No visual tell 1, 2, 5, 8, 12, 13 or 15 (outside the owner waiver) is present.

## SHOULD
1. Cut the grey explainers and method prose listed above (Rankings intro, Ratings weights and judging, Support footer).
2. Drop "Sample ·", "· Epic" and the per-row "vs 30 Dec 2026".
3. Find a guild 1440: rebalance the void under the card grid (filter rail sticky, or cards two-up under it).
