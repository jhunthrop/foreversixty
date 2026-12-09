# Info-density verdict, lane A2 (BiS spec page), step 3

Reviewed: bis-fury, bis-fire, bis-holy at 1440 and 390, the readout hover shots, side-by-side-bis-1440/390.
Page job: what do I wear and where do I get it.

## Verdict: NO SHIP (two MUSTs; the rest is DENSE WITH ADDITIONS)

The well is never empty, the figures carry error, the Hit cap row is data-only, and Where to go has real chips and zone lines. That clears density MUST 1 to 3 of the earlier round. Two things still fail.

## MUST

1. Dead ground under the doll at 1440. The doll ends near y=1000 while the right rail runs to y=1400 (fury) and y=1430 (holy). That leaves about 400 px of empty desk under the doll, and the grouped source lists start below both columns. Fix: move the first grouped source panel (BisSlotLines, "Blackrock Spire ..." and the rest) into the left column under the doll, or make the rail sticky so the rail reads as a rail. Use the left column for the slot-by-slot "BiS and next best" list from `slots[].alternatives[].dps_delta`, which is already loaded. No new data and no new client logic if the column order changes in CSS or the Astro layout only.
2. Defect in the well for Holy (healers, any slot whose alternatives rows wrap). The Alternatives box (Staff of Metanoia / Argent Crusader / Redemption) overflows the 400 x 500 well and covers the bottom slot row (the Holy capture shows the bottom slots clipped behind it). The Fury capture only fits because it has two rows. Fix: clamp the readout to the well height by trimming the tooltip's body (single-line source, 24 px rows, name truncated with ellipsis), or drop the tooltip's "Crafted/drop" footer when three alternatives show. Check Fury with three rows too: `slots[].alternatives` always has 3 rows in the data, yet only 2 render for Fury head Alliance. Confirm the third (Fury Visor, -28.6) is filtered by faction on purpose and not truncated.
3. Item level shows in the readout ("Item Level 61" on Lionheart Helm, "Item Level 54" on the Brightwood Staff) although item level is intentionally omitted (Blocked item 3). Either the number comes from a real items/<class>.json field and the omission note is stale, or it is derived. Source it from the item JSON and cite the field, or remove the line. A derived or guessed figure fails the verified-data rule.

## SHOULD (ranked by raider value)

1. Alternatives by route. `slots[].by_kind` holds the best item per route with `rank`, `source` and `dps_delta` (head: dungeon -22.4, quest -28.6, world -43.3). The readout shows only the global top 3, which on head is two dungeon/PvP items. Show "Best dungeon / Best quest / Best world" rows for the selected slot when the top 3 do not cover a kind. Build-time field read; same row component.
2. Race select carries DPS. `race_sweep.races[]` has score and error for all 5 races. The select's options and the caption "Night Elf · 0.2% under High Order Skyborne" can read "Orc 1,043.4 ±1.1" per option. The caption already reads the margin, so options are the only addition. Also the caption sits as a loose grey line beside the select; make it the select's own option text.
3. Drop chance and standing in Where to go. `chance` (slot field) and `standing`/`kind_standings` exist. The table rows show zone only, and chance appears only in the lower list ("1%"). Put the chance on each item's tooltip row and the reputation standing ("Exalted") in the kind chip's second line. The "Reputation" rows currently carry the name of the faction with no standing, though `standing: exalted` exists.
4. The table and the grouped list below repeat the same grouping (Blackrock Spire, Blackrock Depths, Crafted ... appear in both). Merge: keep the table as the index and have its row link jump to the group, or add the per-item DPS gain to the table's Items cell tooltip and cut the list. At minimum sort the list groups by total `dps_delta` so the biggest upgrade source is first.
5. Which piece is the biggest upgrade. `slots[].score` and `alternatives[].dps_delta` rank the slots (the spec's default slot is the largest). Mark the doll slot with that rank in the doll's slot tooltip, and sort the lower list's rows by gain, not slot order. Existing `ranking` data covers it.
6. `new_at_band` (17 entries at 60) says what changed at this level. A small "New at 60" tick on those doll slots and the matching list rows is a free context figure. Also `kept_alternative` (kept set 1041.7 vs new set 1026.9) can feed a single muted figure if the page shows a published-set note; skip if it explains.
7. Haste and AP. `weights` has six entries; What to stack shows four and puts haste in a line. `attack_power` (0.45) is dropped silently; list it as a fifth row, or the row count differs from the sim page that owns the numbers. Cheap: one more row.
8. Healers: the "This set" panel (Overheal 6%, Mana lasts 2:06, Healing per mana 6.6) is the right rail's first card for Holy; DPS specs have nothing equivalent. For DPS the set's figures live in `set_dps_error`, `verify` and `filtered_set_dps.pre_raid`: show "Pre-raid set: 1,041.9 DPS" next to "Dungeons only" so the two filters read as a pair.
9. Phone. The doll rows (390) show name and slot only; add the `dps_delta` of the next alternative on the right of each row (one 13 px figure), and make the row tap open the same Alternatives sheet. Where to go stays a table, but drop the Items column icons at 360 into a second line under the source, since the 3-icon cell is the first thing to clip.
10. Leveling lists (20 to 59) are long, three columns at 1440 then a fourth block alone at 50 to 59 with a large empty right. Re-flow to four columns at 1440 or place the 50 to 59 block in the open space; at 390 fold the bands into collapsible rows with the current band open (width per `landing-bands`).
11. Copy CSV on the lists. A log-site table gets Copy CSV; `slots[]` rows (slot, item_id, name, source, dps_delta) are all there.

## Needs data

- Item level / required level per item for the readout, if tenet 8 allows showing it (check items/<class>.json).
- Per-slot upgrade value of the equipped item against the BiS pick for a signed-in character (needs the imported gear; not on this page's job).
- Zone and level range for crafted and vendor sources (only dungeon and quest have it now).
- Per-source drop chance for world drops and quest rewards (only mob drops carry `chance`).

Files reviewed: design/reviews/2026-12-08-book-redesign/step3/*.png, data/builds/1.60.1.71309/bis/warrior-fury.json, web/src/lib/bis/page-model.ts, readout.ts, web/src/components/bis/BisSide.svelte.
