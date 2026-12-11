# Info-density verdict r5: FAIL (THIN, 5 MUST)

Pages: /reports/26g4xo3x4nll (WCL import, 37 pulls), live-r5 captures at 1440/390.
Job: the night page reviews the raid's pulls; the pull page explains one pull.

## MUST
1. Consumables and missing buffs are imported and never shown. summary.json `combatants[].raid_buffs` and `missing_buffs` are typed in web/src/lib/report/types.ts and rendered nowhere (grep finds no component use). Add a "Prep" column or "At pull" panel: flask / food / elixir / weapon buff present or missing per player, missing count sortable. Evidence: wcl-f27-kill-1440.png "At pull" rail is one collapsed line ("20 players ilvl 54 to 62").
2. "At pull" rail is a collapsed single row above empty ground. combatants[] carries gear (ID, ItemLevel, Enchants, Gems, BonusIDs), talents and item_level; lib/report/combatant-gear.ts already parses them. Expand it into: gear audit (unenchanted slots, empty gems, ilvl-1 items; e.g. Kenneth-One slot 4 item 271663 ilvl 1), ilvl per player, with a link to the player view GearList. Row-level ilvl on Players table too (summary roster[].item_level; `item_level_source` is never read).
3. Night page: pull rows say "First death ... (killer)" only. Missing per-boss progression: best wipe %, pulls-to-kill, time per attempt trend, total wipe time. The data is in report.json fights[] (kill, duration_ms, boss %). Add best-attempt summary and a sparkline of boss % over pulls on each boss card (e.g. Council of Thorns, 8 pulls: 85.7, 71.5, 66.8, 54.8, 9.6 ...). Evidence: wcl-night-1440.png; rail "The night" holds 7 stats above an empty column.
4. Pull page has no delta against another pull. "15,163 group DPS" has no vs best kill / vs previous pull; Players table has no per-player delta or median column. Source: other fights' summary.json roster dps; lib/report/pull-compare.ts and CompareMode.svelte exist but nothing links from the Summary tab.
5. Performance rating rail says "Not rated" and stops. Empty state should show what exists: the player's rank within this pull and raid median by spec from roster dps/hps (same-fight, no parse needed) plus the "8 of 20 kills" progress per spec as a bar.

## SHOULD
6. Resources (summary.resources: gained, spent, zero_ms, at_max_ms, wasted, power types 0/1/3/-2) appear only in graphs; add a per-player table (mana at zero, rage/energy wasted) in the Damage done/Healing tab, Copy CSV.
7. Healing: overheal and healing_taken exist (ActorRow shows overheal); show Overheal % column on the Players table for healers and a healing-taken by player view in Healing tab.
8. Deaths: rail rows show killing blow only; deaths[].heals, auras_held, auras_lost, last (health) exist; DeathsTab uses them, but the Summary rail should show overkill / health before death and link to the row.
9. Mechanics rail (Hurricane 17 players hit) lacks avoidable vs unavoidable split and per-player hit counts; mechanics.table_found=false on this import, so link to the damage-taken player breakdown (damage_taken[].abilities) instead.
10. Night players table at 390 scrolls horizontally with 11 columns and no sticky name; fold to Damage/Healing/Deaths with a drawer for the rest.
11. Buffs rail uptime bars use no class/ability grouping; show uptime for raid-wide buffs vs self-buffs and list who lacks a buff (auras[].appliers, target_guid).

## Needs data
- Absorbs: the importer maps SPELL_ABSORBED (api/internal/wclimport/convert.go absorbed()), but summary.json has no absorb done/received list; add shield totals per caster.
- Parse percentile for imported pulls (needs 20 logged kills per spec per boss; Council has max 8).
- phases (empty here) and taunts (empty) for imported fights; WCL has no phase source.
- Per-pull consumable usage over time (only the at-pull snapshot exists).
