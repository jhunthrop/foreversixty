# wow-player verdict: logs-guilds lane, dark ledger

Verdict: FIX

Seen: logs, reports, report summary/deaths/timeline, rankings (landing, board), ratings, directory, LFG, guild overview, roster, raids, progression, readiness, loot, planner, public view, plus 360 on overview and summary. Not opened in detail: damage done, analytics, support, settings, recruit, applications, empty/failed states.

## MUST
1. Find a guild, 1440: cards read "Onyxia's Lair 6/10" and "Onyxia's Lair 3/10". Onyxia is one boss; the guild's own Progression tab says "1 of 1 boss down". Fix: render N/1, or the real boss count of the tier.
2. Find a guild, 1440: the Top guilds panel shows "Rankings did not load." with Try again in the captured state. A player sees a broken box on the front page of the directory. Fix: load it, or hide the panel when empty.
3. Guild Readiness, 1440: names break mid-word in the Raider column: "Hollowmen / d", "Glimmerfro / st". Fix: widen the column or truncate with an ellipsis; never break inside a name.
4. Report Timeline, 1440: Warden Kelthas, Elyra Duskvale, Thalgrit and Sunwick carry the round LX brand crest where a class crest belongs, so you cannot tell their class. The title reads "Sanguine Depths, fixture night" and the chip reads "Not credited". Fix: class crest or a neutral unknown-class crest, and no test wording on a page a player can open.
5. Report Summary, 1440: Players table clips names: "Hollis Glimme...", "Bram Applega...", "Fenwick Silver...". Names are what you scan for. Fix: give the name column the width the bar column is using, or shorten the bar.

## SHOULD
- Rankings landing and board: "Updated 13 Dec" is after the other dates on the page (8 Dec newest). Show the real stamp.
- Rankings landing: Leaders by spec lists Holy Priest 888 HPS, the same figure as the top DPS (888, 876, 864...). Looks copied; vary or source it.
- Ratings, Experience row: "25 a dungeon cleared, 40 a raid boss killed, alts included" does not read. Write "25 dungeons cleared, 40 raid bosses killed".
- Guild Raids: first row says "Wed 6 Jan", the rest "Wed 30 Dec 2026". Pick one date format.
- Report Summary Buffs: "Improved Stormstrike" is a talent name; the buff on the target is "Stormstrike". Check the label.
- Directory 1440: filters sit right of two columns of cards, the grid leaves a hole under the last row, and Open a guild / Run a guild / Top guilds sit under it. Filters belong above or left, as on Looking for guild.
- Overview, 1440: the three alert lines ("3 waiting for approval", "2 applications", "2 drops to award") float as bare yellow text over a gap. Give them chips or a bar with counts.
- Report Timeline: each player shows "1 cast", and the lanes are nearly empty. Fine for a sample, but the page looks unfinished next to Summary.
- Readiness and Roster: left nav shows the guild sub-menu cut at 900 px (known capture artifact, ignore if so).
- Guild public view: large empty space under Roster. Show the recruiting needs (roles, classes) there.

## Checked, no problem
Class colours (shaman blue, paladin pink, druid orange, rogue yellow), parse colour ladder (100 gold, 99 pink, 95 orange, 75 purple, 50 blue, 25 green), faction crest on every Alliance/Horde label in Find a guild and LFG, enhancement shaman shown with no second weapon, Onyxia drops (Vis'kag, T2 helms, Sapphiron Drape), no em dashes seen.

## Fix round

1. guild-directory-1440: boss progress FIXED ("Molten Core 6/10", "3/10"); Top guilds populated FIXED; three lower panels now one height (1097-1417) FIXED. Featured card width OPEN: it is one column wide, alone in its row, leaving a ~360px empty hole to its right (Ember Covenant sits at left, nothing beside it) and a gap under the filter panel; make Featured span both columns or sit beside a second card. Minor: Top guilds wraps "Ember Covenant" and "first kill" into narrow lines.
2. guild-readiness-1440: raider names no longer break mid-word. FIXED.
3. report-summary-1440: Players names not clipped, ability tables have right padding off the plate edge, wraps are on word boundaries ("Thunder / Clap"). FIXED.
4. report-timelines-1440: LX crest on Warden Kelthas, Elyra Duskvale, Thalgrit and the "fixture night" title are fixture data (no class, fixture-only route). Accepted as fixture artifact, not a defect.

Verdict: SHIP WITH FIXES (Featured card dead space on Find a guild).

## Featured follow-up

Featured cards now lead the results grid as ordinary-width cards (FeaturedRow deleted): no lone row with dead space beside it, and no squeezed card at 1024. Recaptured at 2576, 1440, 1024 and 360.
