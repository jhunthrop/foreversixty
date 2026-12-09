# Info-density verdict, logs-guilds lane (dark ledger)

Verdict: DENSE WITH ADDITIONS

Reviewed from captures: logs, report summary/deaths, rankings landing/board, guild overview/roster, find a guild. Other captures and the code were not opened, so "data already loaded" is judged from what the captures show.

## MUST
1. Find a guild, 1440 and 1024: the results column ends near y1050 while the filter rail runs to ~y1320, leaving a ~270px void under the cards. Open a guild, Run a guild and Top guilds sit in a loose row below. Move Top guilds into the rail under the filters or fill the void. Top guilds is also in its error state ("Rankings did not load") in the capture; re-capture with data before sign-off.
2. Rankings board, 1440: a 3-row table under a 3-line intro paragraph. Cut the paragraph (explanation copy; the page is self-evident) so the header is the title, Tier list link and Updated stamp. The same paragraph is on the landing.

No other panel visibly dropped data in the recomposition. Overview, Roster and Deaths are at log-site density.

## SHOULD (ranked)
1. Rankings landing, 1440/2576: encounter headers say "212 kills >" only and "Leaders by spec" rows have no Report link (the board has one). Add Report on each row, and Damage/Healing tabs plus Copy CSV.
2. Rankings landing and board: DPS bars are the same length for every row. Scale them to the leader and show the gap to #1 beside the DPS.
3. Report summary Players, 1440/360: Healing and HPS are "-" for 4 of 5 rows. Collapse empty columns. At 360 fold Taken, Taken/s, Active and Deaths into a row detail.
4. Report summary Players: add Copy CSV (Deaths already has it).
5. Logs landing, 1440: thin below the fold, one sample row and an empty Your reports card. Put top DPS and kill time in the recent-report rows so the list carries figures.
6. Find a guild cards: a Featured card alone full-width then 2-up leaves half-empty rows. Show the open specs per class, not just "Hunter".
7. Roster, 360: confirm that Last 5, To BiS, Parse and Nights fold into a row detail and don't scroll sideways (360 capture not opened).

## Needs data
- Per-raider rating history over 3+ raids (overview Up/Down sparkline): not seen in the captures.
- Per-fight percentile in the report Players table, tied to the rankings boards (unverified on the report API).
- Guild directory: applications count or recruiting-since per card (not in the cards).
