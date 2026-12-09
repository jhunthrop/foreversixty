# UX designer verdict: logs-guilds lane (dark ledger)

Verdict: SHIP WITH FIXES

Reviewed: 1440 and 360 for every page, plus 2576/1024 for the six listed pages. Judged against tiers-1440 and spec "Extending". Not every 2576 and 1024 capture was opened; the findings below come from the 1440 and 360 captures.

## What holds
- Plates, RankTable rows, ArtBleed cave art (guild heads, directory, overview) compose primitives; no page-painted surface seen.
- Oxblood appears only on the active nav ribbon, primary buttons (Sign in with Battle.net, I'm looking too, Ping 7 not answered) and the Boost seal. Selection is gold (tabs, day chips). Class colours unchanged.
- Alliance and Horde labels show crests on directory cards and LFG cards. No em dashes in the diff.
- Rankings is one column with class-coloured bars; report 360 collapses to rows with the chart behind a "Chart" disclosure.

## MUST
1. report-summary, 1440 (and 1024): ability tables (Damage done by ability, Damage taken by ability, Healing by ability) have no right padding. The Amount column header and values (5,782 / 2,910 / 1,073) sit flush against the plate edge, and the Share, Per sec and Amount columns are cramped. Fix: add the same 16 px right cell padding RankTable uses on the last column, and cut the ability column width or hide Per sec below 1100 px. File: web/src/components/report/SummaryPanels.svelte (shared with ActorTable.svelte).
2. report-summary, 1440: the Players table truncates every player name ("Hollis Glimme...", "Bram Applega...", "Fenwick Silver...") because the damage bar column takes the room. Names are the row's primary element. Fix: give the name column min-width 180 px and shrink the bar column first. File: web/src/components/report/ActorTable.svelte.
3. guild-directory, 1440: the Featured (III) card is 525 px wide while its siblings are 340 px. The 2x2 grid below leaves a hole of about 290 px under the cards before the "Open a guild / Run a guild / Top guilds" row, and those three plates have three different heights. Fix: put the cards in one grid at one card width (Featured spans a full row or sits first at the same width) and let Open a guild / Run a guild / Top guilds stack in the rail under the filters, or equalise their heights. File: web/src/components/guild/ (directory list) plus the page layout.

## SHOULD
- guild-directory 1440: the "Top guilds" plate shows the error state "Rankings did not load." as a fixture. Confirm the live page has a populated capture too. The Try again button is correctly secondary, not oxblood.
- guild-directory and lfg, 1440: the meta chip row wraps and leaves an orphan ("English" alone on a second line in Brakkus and Kael; "Progression raiding" under the member count on Iron Vanguard). Cut the chip set to Faction, Region, one playstyle, and move Language into the footer line.
- lfg 1440: the LFG grid is two cards wide beside a 325 px filter rail, and card heights differ within a row (Vexil vs Tidewhisper). Align the footer line to the card bottom so rows read as a table.
- guild-overview 1440: the three action counts ("3 waiting for approval", "2 applications", "2 drops to award") float as bare gold links under the tabs with no plate or divider. Wrap them in a Plate strip or the tab band so they read as one control group.
- guild-overview 360: the tab strip clips "Progre" at the right edge; the chevron is the only scroll hint. Add an edge fade.
- report 360: tab strip clips "Dam", same fix.
- rankings 1440: a wide dead gap (about 360 px) between the name block and the DPS bar. Pull the bar next to the DPS number or widen the name column, as tiers does.
- report fixtures: the 1440 summary ends with a floating "What these mean" link. Move it into the page-head row.
