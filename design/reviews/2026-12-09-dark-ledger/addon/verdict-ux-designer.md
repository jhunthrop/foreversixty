# ux-designer: addon, dark ledger (boards 01 to 09)

Reviewed the harness renders in this folder against design/mocks/addon/dark-ledger/0*.html, region by region.

## Fixed in this round (were MUST)
- 02 Gear: the doll read "No list for this band yet" and lost Conditions, Upgrades and Sources. Cause: the harness had no faction (UnitFactionGroup). Scenario fixed; the board now matches the mock.
- 02 Gear: a tall tab pushed the footer off the bottom of the screen (Hub.place kept the top edge at any cost). Hub.place now stops where the footer meets the screen's bottom edge; hub_spec covers it.
- 07 Chip: a gold 2 px ring sat round every chip. The first-run pulse ring was left visible on a client without animations. Chip.lua hides it.
- 07 Player tooltip: no score and no Supporter line (the harness had no player unit). Scenario fixed; the seal leads Supporter.

## Deviations left (polish)
- 08 Settings is one column; the mock has two. The Settings canvas is the client's, so its width varies.
- Rims are square nine-slices, not the plan's 8-cell strips. The title bar uses one tear texture, not two.
- 07: the "in combat" chip is hidden (the default hide-in-combat setting). The minimap button has no client art in the harness.
- 09: the tab-state row in the harness sheet sits tight. The tabs are laid out by the scenario, not by the addon.

## Checklist
- Header chip, torn rim, strip with figures, footer hints: yes on 01 to 06b.
- One lead plate per tab, ornate rim and gilt corners: yes.
- Own row oxblood with its edge: Guild standings, Officer roster, Builds followed row: yes.
- Shared answers Going, Late, Bench, Maybe, Can't as segments: yes (05, 09).

VERDICT: SHIP WITH FIXES (the polish items above; none block).
