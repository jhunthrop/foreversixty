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

## Fix round
1. report-summary: FIXED at 1440 and 1024. Ability tables now carry about 15 px right padding on Amount. Player names are whole ("Hollis Glimmerwick", "Fenwick Silverlode"). Players figures are tight, about 10 px between columns, but right-aligned under their headers and legible, so acceptable. At 1024 the table drops Healing-adjacent columns past Taken / s, which is also acceptable.
2. guild-directory: 1440 FIXED. The Featured card is 340 px like its siblings, there is no dead space under the grid, and Open a guild / Run a guild / Top guilds share one height. Polish: Featured sits alone in the first row with an empty 340 px slot beside it, and "Supported by 6 members" on Iron Vanguard touches the frame bottom.
   1024 OPEN (must fix): the Featured card is only about 235 px wide while its siblings are about 485 px. "Ember Covenant" breaks to "Covena / nt", "84 members" and "Semi-hardcore" are clipped, and the Featured pill overflows the card edge. Fix: below 1100 px Featured takes the full column width like its siblings. At 1024 the three lower panels also wrap to 2 + 1, leaving a hole beside Top guilds (polish).
3. rankings and rankings-board 1440: FIXED. The explainer paragraph is gone. The title row is Tier list link plus Updated stamp, and the table is the first content.

Verdict: SHIP WITH FIXES. The single remaining item is the 1024 Featured card width and clipping.

## Featured follow-up

Featured cards now lead the results grid as ordinary-width cards (FeaturedRow deleted): no lone row with dead space beside it, and no squeezed card at 1024. Recaptured at 2576, 1440, 1024 and 360.
