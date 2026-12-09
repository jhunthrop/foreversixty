# info-density-reviewer: addon, dark ledger

The reskin changes no data and no model, so I checked that nothing the tabs drew before was lost, and that each panel still pulls its weight.

- Strip figures (right of the tabs) now carry each tab's own numbers: "15 of 16 best in slot · 9 enchants missing", "51 of 51 on plan", "Beast Mastery raid build". Nothing was dropped from the old header line; level, class and guild moved to the chip.
- 02 Gear: every section on the board renders (doll, conditions, enchants, upgrades, weights, sources).
- 05 Guild: the Sign-ups plate leaves its lower half empty, because the left column is shorter than the standings. SHOULD: give the space to the roster's role gaps (GuildRaid.signups already computes them; the field is roles[].short).
- 04 Rotation: the right column ends early. Lost across the night has two rows. That is all the data the last_raid message carries.

Needs data: per-boss rotation adherence ("Followed") arrives only when the companion sends rotation figures.

VERDICT: DENSE (with the Guild SHOULD above)
