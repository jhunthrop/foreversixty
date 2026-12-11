# UX designer verdict, round 5: raid-log report pages

Reviewed: live-r5 screenshots (own-* = intw7rravd2v, wcl-* = 26g4xo3x4nll) at 1440 and 390, against design/specs/2026-12-08-dark-ledger-components.md and docs/tenets.md. Reference surface for the night view: the Warcraft Logs fight list plus the in-game raid frame; for the pull view: the Details! window.

## Verdict: HOLD

The dark-ledger language is correct (gilt headings, leather panels, quality-coloured names, ability icons). Two defects are visible without scrolling or within one scroll and are layout bugs, not taste.

## MUST

1. Ability panels wrap names to 2-3 lines at 1440. wcl-f27-kill-1440.png, "Damage done by ability" (Fire / Nova, Magma / Totem) and "Healing by ability" (Prayer / of / Mending, Flash / of / Light). The name column is squeezed by Share, Per sec and Amount while the panel has spare width; every row is 40-70 px tall instead of 32. Fix: name column `minmax(0,1fr)` with `white-space: nowrap; text-overflow: ellipsis` and a title tooltip, numeric columns `auto`; drop Per sec below 480 px panel width. Files: web/src/components/report/AbilityTable.svelte, AbilityBar.svelte.
2. Masonry hole under the ability panels. wcl-f27-kill-1440.png at y about 1900-2340 (left column empty beside Healing) and wcl-f24-wipe-1440.png at y about 1900-2400. Healing sits in the right column under Damage taken, leaving a 450 x 450 px void. Fix: balance by height, or place Healing left and Damage taken right in a 2-col grid with equal row heights. File: web/src/components/report/SummaryPanels.svelte (grid) and SummaryTab.svelte.
3. 390 night: the answer is at the bottom. wcl-night-390.png: "The night" (37 pulls, 13 kills, 24 wipes, fastest kill, deaths, Copy summary) renders after the Players table, about 6500 px down. The visitor's question ("how did the night go") is not visible above the fold at 390. Fix: on narrow widths render The night as a 4-stat strip (Pulls, Kills, Wipes, In combat) directly under the filter row, Copy summary in the ReportActions row. Files: web/src/components/report/NightView.svelte, ReportActions.svelte.
4. 37-pull scan has no overview and no jump. wcl-night-1440.png: 13 boss cards, 6300 px tall, every pull expanded. No pull ribbon (one pip per pull, kill green / wipe gold, grouped by boss) and no boss index. Reference: Warcraft Logs fight list header ribbon. Fix: a sticky ribbon under the tabs, pip = 12 px square, tap/click scrolls to and highlights the boss card; at 390 it is one horizontally wrapping row. Files: new web/src/components/report/NightRibbon.svelte, mounted in NightView.svelte, data from web/src/lib/report/night.ts.

## SHOULD

5. One-pull boss cards waste space. wcl-night-1440.png, Bandalar through Tracker Stillwind: the card shows "1 kill", a "Best" badge and "Best: pull 1 ›" for the only pull, 130 px each. Fix: hide Best badge and Best link when pulls = 1; render single-pull kills as one 56 px row. File: web/src/components/report/PullHistory.svelte.
6. The night card does not follow the scroll. wcl-night-1440.png and own-night-1440.png: rail card ends at y about 410 and about 540, the rest of the rail is empty for 5000 px. Make it `position: sticky; top: var(--header-h)+16px`. File: NightView.svelte.
7. 390 pull rows lose the progress bar and header. wcl-night-390.png: Result, Boss %, Time, Deaths collapse into a wrapped line ("22.1% 2:00 20 deaths") under a right-aligned Wipe; no column header. Keep the 64 px bar at 390 and put the three numbers in fixed-width cells so they align between rows. File: PullHistory.svelte.
8. "Imported from Warcraft Logs" is plain gold text. wcl-f27-kill-1440.png header and wcl-night-390.png: not underlined, no link affordance, and the same gold as the own-log "Logged by Go Hogs" link (own-night-1440.png), so source and author read alike. ReportHead already receives `href`. Fix: render as a link with the WCL mark at 14 px, tertiary text colour, underline on hover, focus-visible ring; keep on the meta line at 390 (it does, good). Files: web/src/components/report/ReportHead.svelte, web/src/lib/report/imported.ts.
9. Wipe pull: Deaths rail is 27 rows (about 1000 px) and repeats the "Why we wiped" panel. wcl-f24-wipe-1440.png right rail. Cap at 8 rows plus "27 deaths ›" link to the Deaths tab. File: web/src/components/report/SummaryDeaths.svelte.
10. Background seam. wcl-f27-kill-1440.png and own-night-1440.png at y about 640 (display 590-640): the page gradient changes tone behind the panels and cuts across the rail. Extend the header band to its own container or fade it to the base colour. File: web/src/components/layouts (shell) or the report page wrapper in ReportView.svelte.
11. Empty-parse notice is a loose sentence above the panels. wcl-f27-kill-1440.png "No parses yet: a parse needs 20 logged kills..." Move into the Performance rating panel (which already says "Not rated") and delete the paragraph; it states the same fact twice. File: SummaryTab.svelte, RatingPanel.svelte.

## NICE

12. Night view: add Wipe/Kill filter chips (kills only) beside the boss select; scanning 24 wipes for the 13 kills is the common ask. NightView.svelte.
13. wcl-f27-kill-390.png: "Damage over the fight" collapsed to a "Chart" disclosure is right; show its title count ("Top 4 of 19") on the closed row. TimeChart.svelte.
14. Players table, 1440: right-align a thin zebra or hover row tint at 4% so 20 rows track from name to numbers. ActorRow.svelte.

## Passed (keep)

Header band with title, meta line and group DPS at right; class-coloured names with crest; ability icons present, no missing-icon flash visible; kill green / wipe red bars; 390 pull view leads with Players and collapses chart; footer and left nav consistent with the dark-ledger spec.
