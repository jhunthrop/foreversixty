# AI-slop verdict, raid log r5

Verdict: PASS WITH FIXES. No visual tells 1, 2, 5, 8, 12, 13 or 15. Reads as made by someone who raids: real boss names, real first-death lines, real ability icons, uneven density, no pitch copy. The leftover tells are copy and repeated chrome.

## Items

1. Tell 8 (borderline, fix before PASS): the night view stamps one identical framed panel on every boss (13 stacked in wcl-night-1440.png), each repeating the same Pull / Result / Boss / Time / Deaths header row, even for a single-pull boss. Drop the column header after the first panel, or make one-pull bosses a single line row with no frame. Files: web/src/components/report/PullHistory.svelte, NightView.svelte.
2. Tell 22: "Best: pull 1 ›" on a boss with one pull, plus a "Best" pill on that same lone pull (Bandalar, Ancient of Decay, Hippogryph Rider, ...). Qualifier with nothing to compare. Show Best only when a boss has 2+ pulls, and drop the pill when the pull is the only one. File: PullHistory.svelte (lines ~40-53).
3. Tell 22/19: "No parses yet: a parse needs 20 logged kills of a spec on this boss, and the most any spec here has is 8." A full explanatory sentence in the head of every pull view, plus a second echo in the Performance rating panel ("Not rated: Council of Thorns has too few logged kills of each spec (20 needed) and no mechanics table yet."). Say it once, short, in the rating panel only: "Not rated, 8 of 20 kills." File: web/src/lib/report/percentile.ts:85 and rating-card.ts:99; remove the banner line in SummaryTab.svelte.
4. Tell 17/13: "Imported from Warcraft Logs" gold chip in the head of every view, and "Rating tab ›", "Best: pull N ›" repeated link chevrons. Provenance rule says one quiet Updated/source stamp, not a gold chip in the header. Make it plain muted text in the byline. Files: web/src/lib/report/imported.ts, ReportHead.svelte.
5. Tell 7/22: grey sublabels that restate the heading: "across every boss pull" under "Players" (NightView.svelte:78), "Players" label beside the chart select, "Started 8:02:39 pm" panel titled "This pull". Delete "across every boss pull"; the night page already says it.
6. Tell 16: "The night" sidebar leads with Boss pulls 37 / Kills 13 / Wipes 24 as a stat list, and 1440 head shows "15,163 group DPS" large. Fine on the pull view (it is the point), but on the night page the label/value ledger duplicates the pull counts already in the panel titles ("1 kill - 3 wipes"). Keep Fastest kill, In combat, Deaths; drop Boss pulls/Kills/Wipes. File: NightView.svelte.
7. Tell 13 (state): "Performance rating" and "At pull" panels render as filled panels with an empty/negative state ("Not rated"). Collapse an unratable panel to nothing, or to one line under the pull table, instead of a titled panel pretending to be content. File: RatingPanel.svelte, ThisPull.svelte.
8. Tell 21: mobile "Reset" rows with "- 0:07.2 - 0 deaths" and "Pull 2 / No deaths" lines (own-night-390.png, Priestess of the Eclipse) list 9 pulls of which most are resets with zero data; "No deaths" repeated as a body line. Fold resets into the boss header count (already "6 resets") and omit their rows, or show them as a muted one-liner. File: PullHistory.svelte.
9. Tell 11: pull view ability panels (Damage done / Damage taken / Healing) wrap ability names to two or three lines ("Prayer of Mending", "Mass Insect Swarm") in half-width columns while Healing sits orphaned in the left of a half row. Table columns steal width from the name. Lay the three out as one column ratio that fits names, or put Share/Per sec/Amount tighter. Files: SummaryPanels.svelte, AbilityTable.svelte.
10. Tell 14 (minor): one display serif for every panel title ("Players", "Deaths", "Buffs", "Mechanics") at one size and weight; the panels differ only by position. Give the lead panel (Players) a larger title or none. File: web/src/components/report/SummaryPanels.svelte plus the shared panel title style.

## Reads authentic (keep)
- Boss-by-boss night list with first-death lines naming the player, ability and source ("Moonfire (Lady Starsong)").
- Players table with class-coloured names, spec, crest, ilvl, real DPS/HPS/taken columns; "Top 4, bottom 4 of 19" chart default; death markers on the DPS graph.
- Mechanics panel with real spells and "17 players hit"; buffs with uptime bars.
- No hero slogan, no gradients, no glows, no emoji, no fake stats. "What these mean" link at the foot is quiet.
- Copy has no em dashes and no "X is the Y:" blurbs.
