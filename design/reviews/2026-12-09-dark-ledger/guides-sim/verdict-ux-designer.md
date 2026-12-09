# ux-designer verdict: guides-sim lane (25df33b6a)

Verdict: FIX

Reviewed: guides, guides-class, guides-spec, sim, sim-result, sim-gear, planner, changelog at the widths supplied. Surfaces are right: reading panels are flat with no grain under text, the paperdoll and talent trees keep their art inside ledger frames, selection is gold, oxblood is only the nav ribbon. The failures are in the charts and on the phone.

## MUST

1. sim-result 1440/1024/2576, Timeline. The spec asks for charts with axes, grid and series at 4.5:1. There is no time axis (only "Pull"), no 0 to 100 scale on Rage, no grid, and the Rage line and the second rate line are about 2:1 on the panel. Add time ticks (0:00 to fight end), Rage ticks 0 and 100, a dotted grid at 4.5:1, and a series stroke at 4.5:1 or better. Do not invent a curve.
2. sim-result 360, Timeline. The chart is squeezed to about 290 px with a solid black notice block covering it, and cast labels are about 10 px. Make the chart scroll horizontally at a 520 px minimum width, or stack the notice above the plot. Cast labels 12 px minimum.
3. guides-spec 360, Rotation, Cooldowns and Opener. Three rows (Immolation Trap, Rapid Fire, Aspect of the Beast) render a black empty square where the icon belongs. They are present at 1440. Hold the capture until icons decode, or reserve the icon box with the real asset. A missing-icon flash is a defect.
4. sim-result 360, the Rage, Buffs and debuffs and Rotation disclosures sit bare on the page background with no panel. Put them in a ledger panel like every other block (no page paints its own surface).

## SHOULD

5. guides-spec 1440/360. Stat priority appears twice: in the Build strip and again as a table in "Stat priority". Rotation repeats the same way. Density is approved, but the second copy should add something (DPS per point is the only new column). Drop the repeated bars in the section and keep the table.
6. sim-result 1440, DPS spread. The range track is about 6 px and low contrast. Make it 10 px with the shaded span at 4.5:1 against the panel and a visible mean tick.
7. sim 1440, "Sim a best-in-slot set". Stat lines and the Guide and BiS links are about 10 px. Raise to 12 px, and at 360 make the links 44 px targets.
8. planner 1440/1024, Arms guide order. Rank digits on the icons are about 8 px. Raise to 10 px with a text shadow. The Guide builds list uses a quarter of the panel width and leaves the rest empty: set it as two columns at 1024 and above.
9. guides-spec 1024. The contents rail is absent and the Jump to select is the only route. This matches the stated decision, but the select should be sticky under the header at this width, as the page is 12,754 px tall.
10. changelog 1440, Coming up table. The column headers (Date, Content, Sources) are about 9 px. Raise to 11 px.

## Checked and fine

No em dashes seen. Class colours fixed. Prose measure about 70ch. The phone Build strip reaches Load this build without scrolling past a second screen. Gilt weight bars read at 4.5:1 or better.

Not reviewed in depth: sim-gear and guides-class at 360, beyond a glance.

## Fix round (re-captured)

1. Timeline axis and grid: fixed. Time ticks every 15 s, or every 5 s on a short fight. Dotted grid at 4.99:1 (muted at 75%). The Rage line is the gilt step line (about 8:1), with its cap line and "peak N of 100". No curve was invented.
2. Phone timeline: fixed. The plot keeps the full width beside the lanes, its ground is the panel's own (`--plate-ground`), and labels are 12 px.
3. Empty icons at 360: a capture artefact. The capture now scrolls the page and waits for every image to decode before the shot.
4. Bare phone disclosures: fixed. They use the new primitive ui/FoldPanel, which puts the folded line on a plate and drops the plate once open.

## Re-gate: SHIP

All four MUSTs are resolved on the fresh captures. The 1440 timeline shows time ticks, a dotted grid, a gilt Rage step line and "peak 31 of 100". The 360 plot runs full width and its notice sits clear of it. The Hunter icons render at 360. Rage, Buffs and debuffs and Rotation (at the page's end) sit on plates. Nothing new rises to a MUST.
