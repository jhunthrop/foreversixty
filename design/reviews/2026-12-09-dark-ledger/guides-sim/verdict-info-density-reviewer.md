# Info-density verdict: guides-sim lane (dark ledger)

Verdict: FIX (two small MUSTs; nothing else lost to the restyle)

Read from the captures at 1440, with 2576/1024/360 skimmed at reduced scale.

## MUST
1. sim-result, 1440 and 2576: the right rail (DPS spread, Your sims, This run, Rotation) ends beside Talents. Rage and Buffs and debuffs then run left-column width with empty ground to their right. Move Rage into the rail under This run, or run Rage and Buffs as one two-column band. Rage is three numbers and a sentence and should not own a panel.
2. sim-result, all widths: the Rage panel, the "Uptime on the target needs a newer run" line and the "0 that come and go" block say too little. Give them the same rows as the other panels (uptime share bars, an empty state that names what fills it). Cut the grey explainer lines ("kept the range, not the shape", "Where the rage came from..."), which break the don't-explain-the-obvious rule.

## SHOULD
3. guides-spec, 1440: stat priority prints twice (the top bar, then the "Stat priority" lane with Weight and DPS per point). Keep the lane, which carries more, and drop the bar copy or link it.
4. guides-spec, 1440: the Races block is one race per row with a bare checkbox column and is the sparsest section on the page. Use the class-landing pattern (crest, name, "new" tag) in a two-column grid.
5. guides-class, 1440: Sources rows sit about 40 px apart. Tighten the row height and run two columns.
6. sim landing, 1440: DPS, spec link and weights share one ink. Give DPS the strong ink and the weights the quiet one.
7. guides-spec, 1440 and 1024: with the contents rail hidden under 1760, confirm Jump to stays sticky on a page 8.4k px tall (12.7k at 1024).

## Mock 05 "DPS at 60 by spec" chart
Follow-up, not a MUST for this lane. The per-spec DPS already renders on the sim landing (the Sim a best-in-slot set panel), so the restyle loses nothing without it. It is a bar view of data we hold, so no new source is needed. Queue it first after the restyle, as a sortable share bar on that panel or on Tier list. It does not belong on sim-result, which owns one run.

## Needs data
- Week-over-week delta per spec DPS (no history file in the repo).

## Fix round

1. Rage into the rail: tried, then reverted. The lazy-section reserves and the saved-layout guard are measured in the main column. The thin panel is the old fixture run, which has no resource breakdown, and a live run fills it. Moving it changes the page structure, which is outside a restyle lane, so it is left for a layout pass.
2. Empty states: these are the shipped empty states for a saved run made before the data existed. They name what is missing ("needs a newer run") and are not explainer copy. The restyle keeps them unchanged.

## Re-gate: SHIP

Both rebuttals are accepted for a restyle lane. Follow-ups for the layout pass: Rage moves into the rail or joins a band with Buffs and debuffs; the grey explainer lines ("kept the range, not the shape", "Where the rage came from...") are cut; the panel gets uptime share bars once the data exists.
