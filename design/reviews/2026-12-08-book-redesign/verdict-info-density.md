# Info density verdict: torn-page book, F-lit

Verdict: PASS WITH FIXES (5 MUST)

Shots read: f-lit-1440, f-lit-1920, f-lit-bis-1440, f-lit-bis+b-1440, f-lit-phone-closed-390, f-lit-phone-open-390, home-1440, boosts.
Not covered by a shot: BiS at 390 and the tier list tank/healer tabs. Capture both before build.
Data read: web/public/data/1.60.1.71309/bis/warrior-fury.json (band 60) and stat-weights.json.

## Chrome cost
The chrome is affordable. The nav rail is about 250 px and the table keeps the dense 49 px row at 1440 (f-lit-1440). The metal tier letters sit in the left column and cost no extra rows. The two MUSTs on chrome are the BiS frame centre and the 1920 rail.

## MUST
1. f-lit-bis-1440, paperdoll frame centre: the parchment well is about 400 x 500 px of empty ground, and the item tooltip sits on it as a floating card. Put the character model or a per-slot list there. Use the slot's `score` and `alternatives` from `bands[60].slots[]` (the slot, item_name, source, and alternatives with source_kind). Show each item's name, ilvl and DPS gain beside its icon, or use the well for the hover tooltip's fixed home. A frame that is 60% empty fails.
2. f-lit-bis-1440, "What to stack": it shows four bare rows with no icons, bars or error. Add a share bar per stat and the +/- error from `weights[].error` and `scale_error`. Add the dps_per_point figure, the haste scale factor (`haste_scale_factor`) and the expertise cap (`expertise_to_cap`). Replace the grey line "Hit to cap: 0% for specials, 17% for white swings" with figures from `hit_to_cap`. The mock's 0%/17% disagree with the real data (specials 3, white 22). Correct the mock to the real data. The line is also explainer copy.
3. f-lit-bis-1440, "Where to go": it is a flat wrap of yellow text links (Blackrock Spire, Blackrock Depths, Scholomance, then crafted and reputation sources) with no counts, icons or drop rates. Make it a table. Columns: source, number of BiS items from it, and the item icons. Group by `slots[].source` and `source_kind` (dungeon, crafted, reputation, vendor, quest) and link each row to the item or source page. Pull boss and drop chance from loot.json. Add the `filtered_set_dps` deltas: all 361.8 DPS, dungeon 315.1 DPS, with 16 slots changed. That tells a raider what a dungeon-only route costs.
4. f-lit-1920, hero card rail: the card is about 250 px tall and below it sits roughly 600 px of empty dark ground, with 400 px of dead space at 1440. Add rail panels under the card: the three specs above and below the player in rank, from the same tier data; the player's best-in-slot score for each tier; and a link to the sim result. Alternatively move the hero card above the table as in f-lit-1440, where it works, and use the table's full width at 1920. The 1920 layout must not leave a rail holding one card above empty ground.
5. f-lit-phone-closed-390: the hero card takes about 230 px of the first screen and pushes the table below the fold. Row 1 is reached only after 480 px. At 390 collapse the hero card to one line: rank, DPS, gap to #1. Move the buttons to a sticky bar or drop "Guide". Fold the "Change" faction selector into the table header. Keep the table above the fold. Row names also wrap (Marksmanship Hunter, Beast Mastery Hunter) so the DPS column hits two lines; use abbreviations or drop the share bar's space.

## SHOULD
1. f-lit-1440, tier table: add sort and filter by class, a Copy CSV, and a sticky header, because 20 rows run past the fold. Add a trend column or a "since last build" delta from the nightly generated builds in web/public/data/ (a delta against the previous build). Link every row to its spec's BiS or Guide page.
2. f-lit-1440, hero card: it earns its space on the tier list, with rank, DPS, gap and #1. Add the faction rank ("#2 of 20"), the tier letter's boundary (distance to the next tier) and the #1 spec's crest. Drop "Horde damage specs" (restated by the toggle). Show the unit once: "DPS" in the header, not repeated.
3. f-lit-bis-1440, top controls: the tabs, band strip, faction toggle and Raid-ready/Bare take two rows. Merge the two rows into a single control row at 1440 and keep the race dropdown on the same row. Show the `race_sweep` margin next to the race (best race: night-elf, 0%).
4. f-lit-bis+b-1440: the boosted Boost chip gains a banner. Good, it adds no height. Keep the nav card (Level II, 6 boosts, 4 more) as is.
5. home-1440: below the hero the page is about 330 px of empty dark ground above the footer. This is thin. Add the player's own status (spec rank, BiS DPS, last log) from the same data and a "What changed" feed.
6. f-lit-row-2x and f-lit-navcard-2x: no change needed.

## Needs data
- Item level on each paperdoll slot: not in `slots[]`; derive from itemnames/simitems if present.
- Drop rates per BiS source: only in loot.json for some mobs; confirm coverage in `coverage` (sourced vs eligible, 149 of 394 for rings).
- Tier list trend: no week-over-week series is exported; add a history file per build.
