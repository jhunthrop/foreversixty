FAIL (THIN, 2 MUST)

Pages: /reports/26g4xo3x4nll (WCL import) and /reports/intw7rravd2v (own upload), live-r6 captures at 1440 and 390.

## r5 status
1. Prep (flask, world buffs, enchants): FIXED. The At pull rail lists each player with "No flask, world buffs, Unenchanted: head, shoulder" (wcl-f27-kill-1440, own-f20-kill-1440). Not sortable and no missing-count column, kept as SHOULD 3.
2. At pull rail and gear audit: FIXED (unenchanted slots, Low: item ilvl, Gear link per player, ilvl range in the header). The pull Players table still has no ilvl column (the night Players table has one), SHOULD 2.
3. Night progression: FIXED. Each boss card shows kills, wipes, best wipe %, total wipe time, a boss % sparkline and a Best badge (wcl-night-1440).
4. Pull delta: FIXED for the raid. "Against other pulls" shows this pull, previous pull and best wipe with Raid DPS and a delta (wcl-f27-kill-1440). Per-player delta is still missing, SHOULD 1.
5. Rating empty state: PARTLY FIXED. The Summary rail now shows per-spec "5 of 20 kills" bars. The Rating tab is still one sentence above a blank page (wcl-f27-rating-1440), and on the own report the rail shows only "has parses" with no figures (own-f20-kill-1440). See MUST 1.
6. Resources table: NOT FIXED (SHOULD).
7. Overheal % column and healing-taken view: NOT FIXED (SHOULD). The pull Players table has Healing and HPS only (wcl-f37-healing-1440).
8. Deaths rail overkill/health: NOT FIXED. Rail rows show only the killing blow and amount (SHOULD).
9. Mechanics avoidable split: NOT FIXED (SHOULD).
10. Night Players table at 390: FIXED. It folds to a two-line row (wcl-night-390).
11. Buffs rail grouping and who lacks a buff: NOT FIXED (SHOULD).

## MUST
1. Rating tab is a one-sentence card above about 500px of empty ground (wcl-f27-rating-1440; also the rail in own-f20-kill-1440 and wcl-f27-rating-390). Fix: fill the tab with the per-spec table already used in the rail (spec, kills logged of 20 as a bar, status), plus every player's rank in this pull by dps/hps and their delta against the raid median for their spec. Source: summary roster[] dps/hps and the per-spec kill counts the rail already uses. In the rail on the own report, replace "has parses" with the kill count of 20, as on the WCL report.
2. The night rail "The night" holds three rows (Fastest kill, In combat, Deaths) and a button above about 2000px of empty column (wcl-night-1440; at 390 it sits above the fold doing nothing). Fix: add a Prep summary (players missing flask / unenchanted, from summary combatants raid_buffs and missing_buffs plus the existing gear audit), top 5 deaths by player across the night, and a "Wipes by killer" list from the existing first-death data. Link each to the pull or player. Fold to one row at 390.

## SHOULD
1. Per-player delta against the same player's previous kill or the spec median in the pull Players table (wcl-f27-kill-1440). Source: other fights' summary.json roster dps.
2. ilvl column and sortable missing-prep count on the pull Players table (roster item_level, combatants raid_buffs).
3. Parse column is "–" for 16 of 20 rows on the WCL pull; hide it per report if under half have values, or replace with pull rank.
4. Resources table (summary.resources: mana at zero, rage and energy wasted) with Copy CSV in Damage done.
5. Overheal % column for healers and a healing-taken view (overheal, healing_taken).
6. Deaths rail: health before death and overkill; link rows to the Deaths tab row (deaths[].last, heals).
7. Mechanics rail: per-player hit counts, linking to damage_taken[].abilities (table_found is false on the import).
8. Buffs rail: split raid-wide from self buffs and name who lacks a buff (auras[].appliers, target_guid).

## Needs data
- Absorb done and received per caster (the importer maps SPELL_ABSORBED, summary.json does not carry it).
- Parse percentile on imported pulls (needs 20 kills per spec per boss).
- phases and taunts on imported fights.
- Consumable use over time (only an at-pull snapshot exists).
