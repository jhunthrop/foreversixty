# Info-density verdict, book redesign step 4 (Home, signed in and signed out)

Page job: signed in, "what do I do next for my character?"; signed out, "which spec is mine?". Reviewed against home-in/out at 360 to 2000, no-gear, loading, and the side-by-sides. Sources: web/src/pages/index.astro, components/home/*, lib/home/week-load.ts, lib/tiers/*.

## MUST

1. Blank icon on the gap row's second upgrade. "Greenhammer, Off hand, +9.7 DPS" renders an empty dark square at every width (home-in-1440, -1920, -390). The 'This week' list resolves icons through readItemTooltipModel; the gap upgrade must use the same icon path, and an unresolved icon must fall back to the slot glyph, never an empty box (tenet: real icons everywhere). Source: lib/home/upgrades*.ts and the item icon lookup.
2. Dead ground under the tier excerpt. From 1024 up, the right column ends 240 px (1440) to 305 px (1920/2000) above the left column: one short panel over empty desk, the exact rail pattern the density bar fails. Balance inside the owner structure: let the excerpt take as many rows as the This week column is tall at 1440 and up (top 5 stays the floor, the own row stays appended; lists carry all 20 specs in lib/tiers/tier-load.ts), or trim New best in slot to what the excerpt matches. Column bottoms within about 60 px at 1440, 1920 and 2000.
3. "New best in slot" repeats one item: "Darkmantle Cap" appears twice (Assassination Rogue, Subtlety Rogue), two of five rows spent on the same icon and source. Group by item id and list the specs on the second line ("Assassination, Subtlety Rogue · Head"), then fill the freed row with the next distinct item from week-load (the header already counts 48 across every spec).

## SHOULD

1. Spec card lost the absolute gap. The approved mock shows "-4.3% · 47.6 DPS" and "damage specs"; the build shows only the percent. Both come from the tier list (DPS of #1 minus own DPS). Restore.
2. Source truncation at 1440: "Blackrock Spire: Mother Sm...", "Scholomance: Scholomanc...", though the row has room on its second line. Put the source on the item's second line on narrow columns or give the source a title/tooltip with the full boss and zone; the boss is the useful half and it is the part cut.
3. Phone excerpt rows are 69 px: the gap ("-4.3%") drops to its own line under the name, left aligned. Spec 4.2 says DPS over gap, stacked right. Use the 56 px two-line stack so five rows plus own row fit in one screen.
4. Signed-out picker, 1440: nine cards in four columns leave Druid alone in a third row at 25% width. Use five columns from 1440 (or span the last card), and add each spec's rank and DPS beside its link ("Fury  #2"), data in the same tier lists the excerpt reads. A picker with figures answers "which spec is mine" better than names alone.
5. Signed-out band: the painting is almost invisible at 1440 (mock shows the mountains clearly), so the band reads as a dark box with a heading on the left and 60% empty. Lighten the veil to match the mock.
6. Upgrade rows show "+14.5 DPS" only. Where the data has the source (loot.json via the BiS data), add it as a muted tail on the row or in the tooltip; the gap row is where a raider asks "where does it drop".
7. Tier moves rows could link to that spec's BiS (specViews bisHref is already loaded for the hero); confirm each row and each excerpt row is a link with the crest as target.

## Checked and fine

- No-gear state: honest line plus "Open in the sim", spec card still carries rank, DPS, gap, #1; no invented gear.
- Own row marked in the excerpt; faction switch before paint; item names in quality colours; arrows paired with numbers.
- 390 signed-in stacks without clipping; page ends with under 120 px of empty desk at 390, 1024 and 1440.

## Needs data (not a fail)

- Per-build tier history for a "since last build" column and trend (spec section 13, item 4).
- Item level per slot; drop chance beyond loot.json coverage.
- Per-spec icons for the picker (section 13, item 1).

HOLD
