# Scenario gaps

What the boards in `design/mocks/addon/dark-ledger/boards/` show that these scenarios do not draw yet,
and why. Everything else on a board comes from the addon's own Lua over `velisandre.lua`.

## The world

- Velisandre wears Eaglehorn Long Bow; Striker's Mark is the sim's top gain (`V.SIM`), the loot board's
  open drop and the setup board's upgrade line. Spent talents follow the Beast Mastery raid build point
  by point (`V.followBeastMastery`, every point unless a shot says otherwise).
- Weapon damage, speed and DPS lines are not in `.cache/world.json`, so a stand-in item tooltip carries
  the name, binding, armor and level only, then the addon's own lines.
- The Me tab's Set up steps react to the scenario: hovering the bow in 01b ticks step 2, as it does in
  the game, so 01b reads "3 of 3 done" where the board shows the moment before.

## Not drawn

- **Focus rings (09).** No widget has a focus state yet; the sheet draws rest, hover, pressed and
  disabled, which come from the widgets' own OnEnter and OnMouseDown.
- **Marks on the client's frames (07).** Slot and bag marks (SlotMarks, BagAddons), the talent window
  badges and strip (TalentMarks, TalentGlow), quest reward and roll marks (RewardMarks) and the doors on
  the guild frame and character pane (GuildTab, PanelTab) hang on client frames (CharacterFrame, the bag
  frames, PlayerTalentFrame, QuestInfoRewardsFrame, GuildFrame) the mock does not build.
- **The chip in combat (07).** The chip draws nothing once `Chip.setCombat(true)` runs in the mock;
  whether the faded "After combat" face needs a client call the mock lacks is open.
- **The chip's bag upgrade (07).** Gloves of Holy Might in the bags do not make an upgrade for a level 60
  hunter in mail, so that chip shows the resting face.
- **Client art.** The minimap ring and background, the check box tick and the empty off hand slot are
  client textures with no file here; the render paints a dark square and names them. The client's
  Settings window around the canvas (08) and the chat frame (07) are stand-ins.
- **The Friz Quadrata face.** Client font objects without an addon face (tooltips, chat) use Georgia and
  Open Sans as stand-ins.

## Mock shapes the scenarios supply

- `GameTooltip` and scan tooltips answer `NumLines` 0 (`lib/boot.lua`), so Compat's tooltip scan reads
  nothing instead of failing.
- The loot board (06b) supplies the raid's unit calls, master loot and addon message sends itself.
