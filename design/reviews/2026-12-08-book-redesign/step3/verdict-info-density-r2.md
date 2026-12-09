# Info-density verdict r2, lane A2 (BiS spec page), step 3

Reviewed: re-taken bis-fury and bis-holy at 1440 (fixes at b5ba3a1bd), against the approved mock design/mocks/web/torn-nav/shots/review/f-lit-bis-1440.png.

## Verdict: SHIP

## Round 1 MUSTs
1. Space under the doll: RELEASED as a MUST, kept as SHOULD 1. The approved mock has the same two-column split (doll left, rails right, itinerary below), so the layout is not a regression and the rule is to judge against the mock. The mock itself leaves that ground, so the fill below is optional.
2. Holy overflow: FIXED. The Alternatives box sits at the tooltip width, one line each, and the bottom slot row is uncovered. Fury head showing two alternatives is accepted (0.000 deltas in a priced band are never-simmed, real ties read "Same").
3. Item level: RESOLVED. It comes from items/<class>.json `item_level` and the wow-player verified Lionheart Helm 61. It stays; my round 1 note is withdrawn.

New in r2 that reads well: "Only option", "Same" and per-row +DPS in the grouped lists; full source line in the well; the Haste line gone when no item carries haste (Fury shows 1.00 = 1.479 DPS only, correct for `haste_on_items: false`).

## Open SHOULD (none block)
1. Data-only fill for the ground under the doll, inside the approved two-column layout: a "Next best by route" strip under the doll from `slots[].by_kind` (best dungeon, quest and world item for the selected slot with `dps_delta`). It follows the readout selection, so it is one more row set on the existing component, not a new panel.
2. Holy now shows 1 of 3 alternatives (the staff tooltip fills the well), and Fury's names truncate ("Mask of the Unfo...", "Lieutenant Com...") while the source is cut. Prefer name over source in the row and put the source in the row title, or anchor the tooltip to the well top so a second row fits. `slots[].alternatives` always holds 3.
3. Alternatives by route (`by_kind`), as round 1 SHOULD 1 (feeds SHOULD 1 above).
4. DPS per race in the race select (`race_sweep.races[].score`, `error`).
5. Drop chance (`chance`) and reputation standing (`standing`, `kind_standings`) in Where to go.
6. The Where to go table and the grouped list repeat the grouping; sort groups by summed `dps_delta` or merge.
7. Biggest-upgrade rank on the doll (`score`, `ranking`); "new at 60" ticks (`new_at_band`).
8. `attack_power` weight row dropped from What to stack (`weights[]`).
9. Phone: next-best `dps_delta` on each doll row; the Items icon column at 360.
10. The 50 to 59 leveling block sits alone with an empty right; flow it to four columns at 1440, fold bands at 390.
11. Copy CSV on the lists (`slots[]`).

## Needs data
Zone and level range for crafted and vendor sources; drop chance for world and quest sources; upgrade value against the equipped item (needs imported gear, sim page).
