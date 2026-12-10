-- addon/ForeverSixty/surfaces/SlotMarks.lua
-- The paper-doll and bag marks (spec section 4.4, task L4.1): which slot has a
-- gap, which bag item to put on.
--
-- A 12 px arrow at the top right of a paper-doll slot when a bag item beats what
-- is worn there, and of that bag item; a 12 px gold target corner at the bottom
-- right of a slot whose hover names a next target that is neither worn nor in
-- the bags. One verdict source (ruling 1): the arrows are the chip's own list
-- (Chip.scoredUpgrades, which is Progress.bagUpgrades with the tooltip's weights),
-- and a target is the Next line of the very section the slot's hover shows
-- (ItemTooltip.sectionFor for a worn item, ItemTooltip.emptySlotSection for an
-- empty slot), so the chip, the tooltip and both marks can never disagree.
--
-- Pure model, thin frames: SlotMarks.marks and SlotMarks.targets are plain
-- tables in, plain tables out; SlotMarks.compute reads the client once and is
-- kept, by item link, until SlotMarks.refresh drops it (BAG_UPDATE_DELAYED and
-- PLAYER_EQUIPMENT_CHANGED, through Options). The marks are textures on addon-owned
-- overlay frames parented to the client's buttons (fix round 2): nothing is ever
-- written into a client frame and nothing on the character pane is hooked, so no
-- addon code runs in the pane's own Show or Hide (that tainted the pane on the live
-- client). The overlays are made the first time a mark is needed (never at load) and
-- show and hide with their buttons. Nothing polls. They follow their own switch, "Marks
-- on your bags and character pane" (the `slotMarks` flag), which "Tooltips only" turns off.
--
-- Each mark leads to the tab that owns its detail (design/specs/2026-11-13-addon-hub.md 5): an
-- Alt-click on a marked paper-doll slot, or on a bag item carrying the arrow, opens Gear on that
-- slot, after the client's own click (function hooks only); the hover says so under Shift in the
-- marks' one wording, "Alt-click: open Gear". Never in combat.
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local L = ns.L or require("Locale")
local Theme = ns.Theme or require("Theme")
local Prefs = ns.Prefs or require("Prefs")
local Compat = ns.Compat or require("Compat")
local Talents = ns.Talents or require("Talents")
local Export = ns.Export or require("Export")
local Follow = ns.Follow or require("Follow")
local Context = ns.Context or require("Context")
local Gear = ns.Gear or require("Gear")
local ItemTooltip = ns.ItemTooltip or require("ItemTooltip")
local Chip = ns.Chip or require("Chip")
local Rules = ns.Rules or require("Rules")
local BagAddons = ns.BagAddons or require("BagAddons")

local SlotMarks = {}

--- The generated data table, set by Options.register().
SlotMarks.data = nil

--- What SlotMarks.compute last read ({ arrows, targets, links }), or nil once
--- SlotMarks.refresh dropped it: the next mark drawn reads the client again.
SlotMarks.state = nil

--- Bag addons that draw their own bags: /fs diag names each one loaded and whether the
--- arrow is attached to it (surfaces/BagAddons.lua, or the client hook reaching its buttons).
SlotMarks.BAG_ADDONS = { "Baganator", "Bagnon", "Bagnonium", "AdiBags", "ArkInventory", "BetterBags", "Combuctor",
	"LiteBag" }

--- The paths the bag hook went in through, by name (for /fs diag verbose).
SlotMarks.bagHooks = {}

-- The pure model -------------------------------------------------------------

--- The item id a section's Next line names, or nil.
function SlotMarks.nextOf(lines)
	for _, line in ipairs(lines or {}) do
		if line.kind == "next" and line.itemId ~= nil then
			return line.itemId
		end
	end
	return nil
end

--- The band's own pick for `slot` (Gear.pick at the band `ctx.level` falls in), or nil.
local function bandPick(ctx, slot)
	local data = ctx.data or {}
	local specBis = ctx.spec and type(data.bis) == "table" and data.bis[ctx.spec] or nil
	local band = ctx.faction and Gear.bandFor(specBis, ctx.level) or nil
	return band ~= nil and Gear.pick(ctx.spec, band, ctx.faction, slot, data) or nil
end

--- Each paper-doll slot's next target, { [slot] = itemId }: the item the Next line
--- of the slot's own hover names. `ctx` is ItemTooltip.baseContext's (its `equipped`
--- says what is worn); `sectionOf(link)` answers a worn item's section ({ lines,
--- pending }: the hover's own cache, ItemTooltip.sectionFor). An empty slot's section is
--- ItemTooltip.emptySlotSection (Progress.slotPicks' pair rule). The second answer is
--- the set of item ids any of those sections still waits on (a name or stats the client
--- has not sent): while it is not empty the targets are not final (fix round 1, M1).
function SlotMarks.targets(ctx, sectionOf)
	local targets, waiting = {}, {}
	local equipped = ctx.equipped or {}
	for _, entry in ipairs(Export.INVENTORY_SLOTS) do
		local worn = equipped[entry.slot]
		local lines, pending
		if worn ~= nil and worn.link ~= nil then
			local section = sectionOf(worn.link)
			lines, pending = section.lines, section.pending
		else
			local emptyLines, _, emptyPending = ItemTooltip.emptySlotSection(ctx, entry.slot)
			lines, pending = emptyLines, emptyPending
		end
		targets[entry.slot] = SlotMarks.nextOf(lines)
		for itemId in pairs(pending or {}) do
			waiting[itemId] = true
		end
		-- A worn item the client has not sent yet scores as nothing, so its section can
		-- print a Next line it does not mean: no corner while it is on its way (fix round
		-- 4, the review: a false corner that shows and then disappears), and the targets
		-- wait for it. The section does not mark it pending, so it is waited on here.
		if worn ~= nil and worn.itemId ~= nil and not Compat.isItemCached(worn.itemId) then
			targets[entry.slot] = nil
			waiting[worn.itemId] = true
		end
		-- The slot's band pick on its way: its section holds ("Best until", no corner),
		-- and the targets wait for it. One the client cannot show at all is not waited on.
		local pick = bandPick(ctx, entry.slot)
		if pick ~= nil and pick.item_id ~= nil and not Compat.isItemCached(pick.item_id)
			and not ItemTooltip.isMissing(pick.item_id) then
			waiting[pick.item_id] = true
		end
	end
	return targets, waiting
end

--- The item id in a link: GetItemInfoInstant's FIRST answer alone (its second is the
--- item type, a string: handed whole to tonumber it became the base and raised on the
--- live client, fix round 1, I1), else the link's own "item:<id>".
local function linkItemId(link)
	local id = Compat.itemInfoInstant(link)
	return tonumber(id) or tonumber(tostring(link):match("item:(%d+)"))
end

--- The marks from what the chip and the hovers say: `upgrades` is the chip's list
--- (Progress.bagUpgrades: { link, slot, ... }), `targets` each slot's next target
--- (SlotMarks.targets), `bagLinks` the links in the bags, `canWear(link, slot)` (optional,
--- else every bag item counts) whether the character can put a carried item in that slot
--- now. Answers { arrows = { [slot] = true }, links = { [link] = true }, targets = { [slot]
--- = itemId } }: a slot's arrow where an upgrade goes, a bag item's where it is one, and a
--- target corner where the slot's next target is not carried in a form the character can
--- wear (a plate pick carried at 21 keeps its corner: fix round 1, M3).
function SlotMarks.marks(upgrades, targets, bagLinks, canWear)
	local arrows, links, kept = {}, {}, {}
	for _, upgrade in ipairs(upgrades or {}) do
		if upgrade.slot ~= nil then
			arrows[upgrade.slot] = true
		end
		if upgrade.link ~= nil then
			links[upgrade.link] = true
		end
	end
	local carried = {}
	for _, link in ipairs(bagLinks or {}) do
		local id = linkItemId(link)
		if id ~= nil then
			carried[id] = carried[id] or {}
			table.insert(carried[id], link)
		end
	end
	for slot, itemId in pairs(targets or {}) do
		local wearable = false
		for _, link in ipairs(carried[itemId] or {}) do
			if canWear == nil or canWear(link, slot) then
				wearable = true
			end
		end
		if not wearable then
			kept[slot] = itemId
		end
	end
	return { arrows = arrows, links = links, targets = kept }
end

-- Reading the client ---------------------------------------------------------

--- What the marks read from the client: the hovers' own context (what is worn
--- included), the bag's links, and the chip's list exactly as Chip.inputs asks
--- for it (no build: no list, as the chip offers none).
---
--- The chip's own run (Chip.inputs) is not shared (review N2): the chip refreshes on
--- BAG_UPDATE_DELAYED but, by ruling, not on PLAYER_EQUIPMENT_CHANGED, so its list can be
--- stale exactly when the marks redraw. This run is the chip's own bag scan again, once
--- per event (fix round 2: the paper doll's marks are kept current whether the pane shows
--- or not, since no addon code may run in its Show); a bag update keeps the slot targets.
local function readClient(data)
	data = data or SlotMarks.data or ns.Data
	local base = ItemTooltip.baseContext(data)
	local level = Chip.level()
	local ranks = Talents.readRanks(data)
	local classSlug = Talents.playerClassSlug()
	local spec = classSlug ~= nil and Context.currentSpec(data, classSlug, ranks) or nil
	local bagLinks = Gear.bagLinks()
	local upgrades = {}
	local build = Follow.build
	if build ~= nil then
		upgrades = Chip.scoredUpgrades(data, spec, Gear.dpsFigure(data, spec, level), ForeverSixtyInbox,
			Export.characterKey(), build, ranks, bagLinks, base.equipped, level)
	end
	return { base = base, upgrades = upgrades, bagLinks = bagLinks }
end

--- Whether the character can put the carried `link` in `slot` now (Rules.canEquip), the
--- rule the chip's list and the tooltip's refusal already read.
local function wearableBy(base)
	return function(link, slot)
		if Gear.restriction(link, base.classToken, base.level) ~= nil then
			return false
		end
		local _, itemType, itemSubType, equipLocation, _, classId, subClassId = Compat.itemInfoInstant(link)
		return Rules.canEquip(base.classToken, base.level, classId or itemType, subClassId or itemSubType,
			equipLocation, slot) == "ok"
	end
end

--- Each slot's next target from the hovers' own sections (the tooltip's cache), and the
--- item ids they still wait on.
local function targetsOf(read)
	return SlotMarks.targets(read.base, function(link)
		return ItemTooltip.sectionFor(link, read.base)
	end)
end

--- The marks now, read from the client. Not cached; SlotMarks.current is.
function SlotMarks.compute(data)
	local read = readClient(data)
	return SlotMarks.marks(read.upgrades, (targetsOf(read)), read.bagLinks, wearableBy(read.base))
end

--- The item ids the target corners wait on (a section still pending them): their
--- GET_ITEM_INFO_RECEIVED redraws the marks (SlotMarks.onItemInfo).
SlotMarks.waiting = {}

--- The slots' own next targets ({ targets, waiting }), kept across bag updates until
--- something they read changes (SlotMarks.refresh with any other event); never kept
--- while a section still waits on an item.
SlotMarks.rawTargets = nil

--- The marks, read once and kept by item link until SlotMarks.refresh drops them.
--- The targets (a section per slot) are read only when `withTargets` asks for them
--- (the paper doll): the bags need the arrows alone. Targets read while a section still
--- waited on an item are drawn but never kept: the next draw reads them again (M1).
function SlotMarks.current(withTargets)
	local state = SlotMarks.state
	if state == nil then
		local read = readClient(SlotMarks.data)
		state = SlotMarks.marks(read.upgrades, nil, read.bagLinks)
		state.read, state.targets = read, nil
		SlotMarks.state = state
	end
	if withTargets and state.targets == nil then
		-- The slots' own targets follow what is worn, the level and the spec, never the
		-- bags: a bag update (fix round 2: the marks now redraw on every one, shown or
		-- not) keeps them and only re-reads which of them are carried.
		local raw = SlotMarks.rawTargets
		if raw == nil then
			local targets, waiting = targetsOf(state.read)
			raw = { targets = targets, waiting = waiting }
			SlotMarks.waiting = waiting
			if next(waiting) == nil then
				SlotMarks.rawTargets = raw
			end
		end
		local waiting = raw.waiting
		local kept = SlotMarks.marks(nil, raw.targets, state.read.bagLinks, wearableBy(state.read.base)).targets
		if next(waiting) ~= nil then
			-- Not final: these targets serve this draw only.
			local drawn = {}
			for key, value in pairs(state) do
				drawn[key] = value
			end
			drawn.targets = kept
			return drawn
		end
		state.targets = kept
	end
	return state
end

--- Whether the target corners wait on `itemId`.
function SlotMarks.isWaiting(itemId)
	return SlotMarks.waiting[tonumber(itemId)] == true
end

--- GET_ITEM_INFO_RECEIVED: redraws the marks when they wait on this item, and does
--- nothing at all otherwise.
function SlotMarks.onItemInfo(itemId)
	if not SlotMarks.isWaiting(itemId) then
		return
	end
	SlotMarks.waiting[tonumber(itemId)] = nil
	-- A section read before the item came is in the tooltip's cache when it waited on
	-- nothing the tooltip knew of (a worn item with no stats yet): read it again.
	ItemTooltip.resetCache()
	SlotMarks.refresh()
end

-- The frames -----------------------------------------------------------------

--- Each marked button's textures ({ arrow, target = { across, up } }), weak-keyed:
--- the client's buttons are never written to.
local marksByButton = setmetatable({}, { __mode = "k" })

--- The bag item buttons the hook has reached, and the bag each one shows (weak keys).
local bagButtons = setmetatable({}, { __mode = "k" })

--- A button's marks, for a spec to look at; nil before one was ever drawn on it.
function SlotMarks.marksOn(button)
	return marksByButton[button]
end

--- The OVERLAY layer's top sublevel, on the overlay frame (itself a level above the
--- button), so a mark sits over the client's own quality border and overlays.
local MARK_SUBLEVEL = 7

--- Fix round 2 (the character pane taint): the addon never writes into a client frame.
--- No texture is made on a slot or bag button, no script is set or hooked on the pane,
--- and no key is set in a client frame's table. Each marked button gets one addon-owned
--- frame parented to it and covering it: the marks are textures on that frame, so they
--- show and hide with the button without any addon code running in the pane's own Show
--- or Hide (the overlay has no scripts at all). Made the first time a mark is needed on
--- that button, never in combat (a new frame on a secure button waits for its end).
local overlays = setmetatable({}, { __mode = "k" })

local function overlayFor(button)
	local overlay = overlays[button]
	if overlay == nil then
		if Theme.inCombat() then
			SlotMarks.deferred = true
			return nil
		end
		overlay = CreateFrame("Frame", nil, button)
		Theme.noteFrame("Slot mark", "a bag or paper doll slot first drawn")
		overlay:SetAllPoints(button)
		-- One level above its button, pinned rather than left to the client's default
		-- (reading the button's level is no write into it).
		local level = type(button.GetFrameLevel) == "function" and button:GetFrameLevel() or nil
		if type(level) == "number" then
			overlay:SetFrameLevel(level + 1)
		end
		overlays[button] = overlay
	end
	return overlay
end

local function marksFor(button)
	local marks = marksByButton[button]
	if marks == nil then
		local overlay = overlayFor(button)
		if overlay == nil then
			return nil
		end
		marks = { overlay = overlay }
		marksByButton[button] = marks
	end
	return marks
end

--- The arrow's parts in its 12 x 12 box, { x, y, width, height } from the box's top left
--- (L4.1 fix round 6): an up-pointing head of six 1 px rows, 2 to 12 wide, over a 4 x 6 shaft.
--- The client's bags-greenarrow atlas drew a ~6 px dot on the live client although the client
--- knows it (its art does not fill the frame), so the arrow is the addon's own glyph,
--- guaranteed 12 px and pointing up whatever the client's art.
SlotMarks.ARROW_PARTS = {
	{ 5, 0, 2, 1 }, { 4, 1, 4, 1 }, { 3, 2, 6, 1 }, { 2, 3, 8, 1 }, { 1, 4, 10, 1 }, { 0, 5, 12, 1 },
	{ 4, 6, 4, 6 },
}

--- Whether the arrow is the client's atlas: only with Theme.ARROW_FROM_ATLAS on (off: the
--- live atlas art does not fill 12 px) and a client that knows it (C_Texture.GetAtlasInfo).
local function atlasArrow()
	if not Theme.ARROW_FROM_ATLAS then
		return false
	end
	local textures = Compat.clientGlobal("C_Texture", "table")
	return textures ~= nil and type(textures.GetAtlasInfo) == "function"
		and textures.GetAtlasInfo(Theme.MEDIA.arrowAtlas) ~= nil
end

--- The arrow on `overlay`: an addon frame, 12 x 12 at its top right, holding the glyph's
--- textures ({ fill, outline } each). From the atlas: SetAtlas(name, true), then the explicit
--- 12 x 12 (the order keeps the atlas's own tex coords). Else the addon's own parts, green,
--- each with a 1 px black outline a sublevel behind.
local function buildGlyph(parent)
	local size = Theme.SIZES.mark
	local glyph = CreateFrame("Frame", nil, parent)
	Theme.noteFrame("Slot mark arrow", "a bag or paper doll slot first drawn")
	glyph:SetSize(size, size)
	if atlasArrow() then
		local texture = glyph:CreateTexture(nil, "OVERLAY", nil, MARK_SUBLEVEL)
		-- A texture without SetAtlas draws the addon's parts instead (fix round 7).
		if type(texture.SetAtlas) == "function" then
			texture:SetAtlas(Theme.MEDIA.arrowAtlas, true)
			texture:SetSize(size, size)
			texture:SetPoint("TOPLEFT", glyph, "TOPLEFT", 0, 0)
			return glyph, { { fill = texture } }
		end
		texture:Hide()
	end
	local parts = {}
	for index, part in ipairs(SlotMarks.ARROW_PARTS) do
		local x, y, width, height = part[1], part[2], part[3], part[4]
		local outline = Theme.paintRGB(glyph:CreateTexture(nil, "OVERLAY", nil, MARK_SUBLEVEL - 1), 0, 0, 0, 1)
		outline:SetSize(width + 2, height + 2)
		outline:SetPoint("TOPLEFT", glyph, "TOPLEFT", x - 1, -y + 1)
		local fill = Theme.paint(glyph:CreateTexture(nil, "OVERLAY", nil, MARK_SUBLEVEL), "success")
		fill:SetSize(width, height)
		fill:SetPoint("TOPLEFT", glyph, "TOPLEFT", x, -y)
		parts[index] = { fill = fill, outline = outline }
	end
	return glyph, parts
end

local function buildArrow(overlay)
	local glyph, parts = buildGlyph(overlay)
	glyph:SetPoint("TOPRIGHT", overlay, "TOPRIGHT", 0, 0)
	return glyph, parts
end

--- The arrow at the button's top right, on its overlay: made the first time it shows.
local function setArrow(button, shown)
	local marks = marksByButton[button]
	if not shown then
		if marks ~= nil and marks.arrow ~= nil then
			marks.arrow:Hide()
		end
		return
	end
	marks = marksFor(button)
	if marks == nil then
		return
	end
	if marks.arrow == nil then
		marks.arrow, marks.arrowParts = buildArrow(marks.overlay)
	end
	marks.arrow:Show()
end

--- The target corner at the button's bottom right, on its overlay: two gold legs,
--- `mark` long and `markEdge` thick, along the bottom and up the right edge. Made the
--- first time it shows.
local function setTarget(button, shown)
	local marks = marksByButton[button]
	if not shown then
		if marks ~= nil and marks.target ~= nil then
			for _, leg in ipairs(marks.target) do
				leg:Hide()
			end
		end
		return
	end
	marks = marksFor(button)
	if marks == nil then
		return
	end
	if marks.target == nil then
		local overlay = marks.overlay
		-- Inset 2 px so the bracket clears the client's quality border, with a 1 px black
		-- shadow at 0.6 alpha behind the gold, a pixel down and right (L4.1 fix round 5).
		local inset, mark, edge = Theme.SIZES.markInset, Theme.SIZES.mark, Theme.SIZES.markEdge
		local legs = {}
		for index, spec in ipairs({
			{ "shadow", mark, edge, -inset + 1, inset - 1 }, { "shadow", edge, mark, -inset + 1, inset - 1 },
			{ "gold", mark, edge, -inset, inset }, { "gold", edge, mark, -inset, inset },
		}) do
			local leg = overlay:CreateTexture(nil, "OVERLAY", nil, spec[1] == "gold" and MARK_SUBLEVEL or MARK_SUBLEVEL - 1)
			if spec[1] == "gold" then
				Theme.paint(leg, "gold")
			else
				Theme.paintRGB(leg, 0, 0, 0, Theme.ALPHA.markShadow)
			end
			leg:SetSize(spec[2], spec[3])
			leg:SetPoint("BOTTOMRIGHT", overlay, "BOTTOMRIGHT", spec[4], spec[5])
			legs[index] = leg
		end
		-- target[1] and [2] the gold legs (across, up); [3] and [4] their shadows.
		marks.target = { legs[3], legs[4], legs[1], legs[2] }
	end
	for _, leg in ipairs(marks.target) do
		leg:Show()
	end
end

local function visible(frame)
	return type(frame) == "table" and type(frame.IsVisible) == "function" and frame:IsVisible() == true
end

local function enabled()
	return not SlotMarks.disabled and Prefs.flag("slotMarks") ~= false
end

--- A failure here must never become a Lua error on every bag update: the marks
--- turn themselves off until /reload (one error must not spam every bag update),
--- hide what they drew and say so once in /fs diag (fix round 1, M4).
local function guarded(action, ...)
	if SlotMarks.disabled then
		return
	end
	local ok, err = pcall(action, ...)
	if not ok then
		SlotMarks.disabled = true
		pcall(SlotMarks.hideAll)
		Theme.note(string.format(L.diagSlotMarksFailed, tostring(err)))
	end
end

--- Every paper-doll slot's two marks, from SlotMarks.current. With the switch off
--- (or the marks turned off) every mark already drawn is hidden and none is made.
local function drawPaperDoll()
	local on = enabled()
	local state = on and SlotMarks.current(true) or nil
	for slot, buttonName in pairs(ItemTooltip.SLOT_BUTTONS) do
		local button = Compat.clientGlobal(buttonName, "table")
		if button ~= nil then
			setArrow(button, on and state.arrows[slot] == true)
			-- A slot carrying the arrow leads its hover with the bag fact, so it carries no
			-- corner: the corner would name a target its hover no longer shows (L4.1 fix round 5).
			setTarget(button, on and state.targets[slot] ~= nil and state.arrows[slot] ~= true)
		end
	end
end

function SlotMarks.drawPaperDoll()
	guarded(drawPaperDoll)
end

--- One bag item button's arrow: shown when the item in `bag`, `slot` is on the chip's list.
local function markBagButton(button, bag, slot)
	if type(bag) ~= "number" or type(slot) ~= "number" then
		return
	end
	bagButtons[button] = bag
	local on = enabled()
	local link = on and Export.containerLink(bag, slot) or nil
	setArrow(button, link ~= nil and SlotMarks.current().links[link] == true)
end

function SlotMarks.markBagButton(button, bag, slot)
	guarded(markBagButton, button, bag, slot)
end

--- A method's answer on `object`, or nil where it has none or it fails.
local function ask(object, method)
	local fn = type(object) == "table" and object[method] or nil
	if type(fn) ~= "function" then
		return nil
	end
	local ok, value = pcall(fn, object)
	return ok and value or nil
end

--- The client's own container frames' names start "ContainerFrame".
local function isClientFrame(frame)
	local name = ask(frame, "GetName")
	return type(name) == "string" and name:find("^ContainerFrame") ~= nil
end

--- An item button reached through the mixin's update path: its bag (GetBagID, else
--- its frame's id) and slot (its own id). A button outside the client's container
--- frames (a bag addon's) counts as reached once its bag and slot read.
function SlotMarks.onItemButton(button)
	local parent = ask(button, "GetParent")
	local bag = ask(button, "GetBagID") or ask(parent, "GetID")
	local slot = ask(button, "GetID")
	SlotMarks.bagsOpened = true
	if type(bag) == "number" and type(slot) == "number" and not isClientFrame(parent) then
		SlotMarks.reachedAddonButton = true
	end
	SlotMarks.markBagButton(button, bag, slot)
end

--- The item buttons of one of the client's container frames: its Items list where
--- it keeps one, else its "<name>Item<n>" globals up to its size.
local function frameButtons(frame)
	if type(frame.Items) == "table" then
		return frame.Items
	end
	local buttons, name = {}, ask(frame, "GetName")
	if type(name) ~= "string" then
		return buttons
	end
	for index = 1, tonumber(frame.size) or 0 do
		local button = Compat.clientGlobal(name .. "Item" .. index, "table")
		if button ~= nil then
			buttons[#buttons + 1] = button
		end
	end
	return buttons
end

--- One of the client's container frames was drawn (ContainerFrame_Update, or its own
--- UpdateItems): every item button in it, the bag read from the button or the frame.
function SlotMarks.onContainerFrame(frame)
	if type(frame) ~= "table" then
		return
	end
	SlotMarks.bagsOpened = true
	local frameBag = ask(frame, "GetID")
	for _, button in ipairs(frameButtons(frame)) do
		SlotMarks.markBagButton(button, ask(button, "GetBagID") or frameBag, ask(button, "GetID"))
	end
end

--- Combat ended: draws the marks a combat lockdown held back (a new overlay on a
--- client button waits for it), and does nothing when none was.
function SlotMarks.onCombatEnd()
	if not SlotMarks.deferred then
		return
	end
	SlotMarks.deferred = nil
	SlotMarks.refresh()
end

--- The chip's list entry that puts the arrow on paper-doll `slot` (its biggest gain), or nil
--- with the marks off or no bag item for the slot. The slot hovers lead with it
--- (ItemTooltip.bagUpgradeFor, L4.1 fix round 5): the same list the arrow is drawn from.
function SlotMarks.bagUpgradeFor(slot)
	if not enabled() then
		return nil
	end
	for _, upgrade in ipairs(SlotMarks.current().read.upgrades or {}) do
		if upgrade.slot == slot then
			return upgrade
		end
	end
	return nil
end
ItemTooltip.bagUpgradeFor = SlotMarks.bagUpgradeFor

--- Whether the marks are drawing: the switch on and the marks not turned off.
function SlotMarks.shown()
	return enabled()
end

--- Hides every mark already drawn (the switch went off, or the marks failed).
function SlotMarks.hideAll()
	for button in pairs(marksByButton) do
		setArrow(button, false)
		setTarget(button, false)
	end
end

--- Drops what was read (an item moved, or something was put on or taken off) and
--- redraws the marks: the paper doll's always (fix round 2: no addon code may run in
--- the pane's own Show, so its marks are kept current on the events and simply show
--- with it), and every bag item button the hook reached that still shows. A bag
--- update (`event` BAG_UPDATE_DELAYED) keeps the slots' own targets, which follow what
--- is worn and not the bags; any other event drops them too.
function SlotMarks.refresh(data, event)
	if data ~= nil then
		SlotMarks.data = data
	end
	SlotMarks.state = nil
	if event ~= "BAG_UPDATE_DELAYED" then
		SlotMarks.rawTargets = nil
	end
	if not enabled() then
		SlotMarks.hideAll()
		BagAddons.refresh()
		return
	end
	SlotMarks.drawPaperDoll()
	for button, bag in pairs(bagButtons) do
		if visible(button) then
			-- A pooled button (the combined bags') may show another bag now: its own answer first.
			SlotMarks.markBagButton(button, ask(button, "GetBagID") or bag, ask(button, "GetID"))
		end
	end
	SlotMarks.refreshBagAddons()
end

-- The hooks ------------------------------------------------------------------

--- Hooks the client's bag item buttons once, every path this client has (ruling 3),
--- each guarded: the classic ContainerFrame_Update; the modern item button mixin's
--- update path (ContainerFrameItemButtonMixin.UpdateNewItem), which also reaches a
--- bag addon's buttons made from the mixin after this runs; and each existing client
--- container frame's own UpdateItems. Answers the paths taken.
function SlotMarks.hookBags()
	if #SlotMarks.bagHooks > 0 then
		return SlotMarks.bagHooks
	end
	local hook = Compat.clientGlobal("hooksecurefunc", "function")
	if hook == nil then
		return SlotMarks.bagHooks
	end
	if Compat.clientGlobal("ContainerFrame_Update", "function") ~= nil then
		hook("ContainerFrame_Update", SlotMarks.onContainerFrame)
		SlotMarks.bagHooks[#SlotMarks.bagHooks + 1] = "ContainerFrame_Update"
	end
	local mixin = Compat.clientGlobal("ContainerFrameItemButtonMixin", "table")
	if mixin ~= nil and type(mixin.UpdateNewItem) == "function" then
		hook(mixin, "UpdateNewItem", SlotMarks.onItemButton)
		SlotMarks.bagHooks[#SlotMarks.bagHooks + 1] = "ContainerFrameItemButtonMixin.UpdateNewItem"
	end
	local frames = 0
	local count = tonumber(Compat.clientGlobal("NUM_CONTAINER_FRAMES", "number")) or 13
	local names = { "ContainerFrameCombinedBags" }
	for index = 1, count do
		names[#names + 1] = "ContainerFrame" .. index
	end
	for _, name in ipairs(names) do
		local frame = Compat.clientGlobal(name, "table")
		if frame ~= nil and type(frame.UpdateItems) == "function" then
			hook(frame, "UpdateItems", SlotMarks.onContainerFrame)
			frames = frames + 1
		end
	end
	if frames > 0 then
		SlotMarks.bagHooks[#SlotMarks.bagHooks + 1] = "UpdateItems"
	end
	return SlotMarks.bagHooks
end

-- Alt-click on a marked slot (design/specs/2026-11-13-addon-hub.md 3.7, 5) -------------------------

--- What opens the Gear tab on a slot (the tab sets it); nil until the tab loads.
SlotMarks.onAltClick = nil

--- The paper-doll slot a client slot button is (the global ItemTooltip.SLOT_BUTTONS names), or nil.
function SlotMarks.slotOfButton(button)
	for slot, buttonName in pairs(ItemTooltip.SLOT_BUTTONS) do
		if button ~= nil and Compat.clientGlobal(buttonName, "table") == button then
			return slot
		end
	end
	return nil
end

--- Whether an Alt-click on `slot` opens the Gear tab: the slot carries a mark (an arrow or a target
--- corner) in `state` (SlotMarks.current's). Pure.
function SlotMarks.opensGear(slot, state)
	if slot == nil or type(state) ~= "table" then
		return false
	end
	return (state.arrows or {})[slot] == true or (state.targets or {})[slot] ~= nil
end

--- The client's modified click on a paper-doll slot, after its own: with Alt held on a marked slot,
--- the Gear tab opens on that cell. An unmarked slot keeps the client's own Alt-click; never in combat.
function SlotMarks.onModifiedSlotClick(button)
	if SlotMarks.onAltClick == nil or not enabled() or Theme.inCombat() then
		return false
	end
	local altDown = Compat.clientGlobal("IsAltKeyDown", "function")
	if altDown == nil or not altDown() then
		return false
	end
	local slot = SlotMarks.slotOfButton(button)
	if not SlotMarks.opensGear(slot, SlotMarks.current(true)) then
		return false
	end
	SlotMarks.onAltClick(slot)
	return true
end

-- The slot's hover says it under Shift (ItemTooltip.withAltClick).
ItemTooltip.altClickOpensGear = function(slot)
	return SlotMarks.onAltClick ~= nil and enabled() and SlotMarks.opensGear(slot, SlotMarks.current(true))
end

--- The paper-doll slot whose arrow bag item `link` carries (the chip's list: Progress.bagUpgrades), or nil
--- for an item without the arrow. Pure over `upgrades`.
function SlotMarks.bagSlotOf(link, upgrades)
	if link == nil then
		return nil
	end
	for _, upgrade in ipairs(upgrades or {}) do
		if upgrade.link == link then
			return upgrade.slot
		end
	end
	return nil
end

--- The slot an Alt-click on bag item `link` opens Gear on now, or nil: the marks on, the tab loaded,
--- the item carrying the arrow.
local function bagAltSlot(link)
	if SlotMarks.onAltClick == nil or not enabled() then
		return nil
	end
	return SlotMarks.bagSlotOf(link, SlotMarks.current().read.upgrades)
end

--- The client's modified click on an item (every bag item button, the client's and the bag addons' alike,
--- hands its link to HandleModifiedItemClick), after its own: with Alt held on a bag item carrying the
--- arrow, the Gear tab opens on that item's slot. Any other item keeps the client's own click; never in
--- combat.
function SlotMarks.onModifiedItemClick(link)
	if SlotMarks.onAltClick == nil or Theme.inCombat() then
		return false
	end
	local altDown = Compat.clientGlobal("IsAltKeyDown", "function")
	if altDown == nil or not altDown() then
		return false
	end
	local slot = bagAltSlot(link)
	if slot == nil then
		return false
	end
	SlotMarks.onAltClick(slot)
	return true
end

-- A bag item's hover says it under Shift while its own button shows the arrow (ItemTooltip.withAltClick),
-- read from that button's bag and slot as the arrow is: the hover of the same item anywhere else (a chat
-- link) promises nothing.
ItemTooltip.bagAltClickOpensGear = function(_, owner)
	local bag = bagButtons[owner]
	if bag == nil then
		return false
	end
	local slot = ask(owner, "GetID")
	if type(slot) ~= "number" then
		return false
	end
	return bagAltSlot(Export.containerLink(ask(owner, "GetBagID") or bag, slot)) ~= nil
end

--- Hooks the paper doll's modified click and the client's item click once, each after the client's own (function
--- hooks, never the pane). True when the paper doll's was taken.
function SlotMarks.hookAltClick()
	local hook = Compat.clientGlobal("hooksecurefunc", "function")
	if hook == nil then
		return false
	end
	if Compat.clientGlobal("HandleModifiedItemClick", "function") ~= nil then
		hook("HandleModifiedItemClick", function(link)
			guarded(SlotMarks.onModifiedItemClick, link)
		end)
	end
	if Compat.clientGlobal("PaperDollItemSlotButton_OnModifiedClick", "function") == nil then
		return false
	end
	hook("PaperDollItemSlotButton_OnModifiedClick", function(button)
		guarded(SlotMarks.onModifiedSlotClick, button)
	end)
	return true
end

--- Hooks the bags (function hooks through hooksecurefunc only). Nothing on the
--- character pane is hooked (fix round 2): its marks are drawn on the events
--- (SlotMarks.refresh) onto addon overlays that show with the pane; the paper doll's
--- modified click is a function hook (SlotMarks.hookAltClick). Idempotent.
function SlotMarks.register()
	if SlotMarks.registered then
		return
	end
	SlotMarks.registered = true
	local hooks = SlotMarks.hookBags()
	SlotMarks.attachBagAddons()
	if #hooks > 0 then
		Theme.noteVerbose(string.format(L.diagBagHooks, table.concat(hooks, ", ")))
	else
		Theme.noteVerbose(L.diagNoBagHook)
	end
	SlotMarks.hookBagOpen()
	SlotMarks.hookAltClick()
end

--- The client's own ways to open the bags (the B key, the bag bar, open-all): a bag
--- addon that draws its own bags answers these too, so they say the bags were opened
--- even when no client bag frame ever draws. Hooked after the original, guarded.
SlotMarks.BAG_OPENERS = { "ToggleBackpack", "OpenBackpack", "OpenAllBags", "ToggleAllBags", "ToggleBag", "OpenBag" }

function SlotMarks.hookBagOpen()
	local hook = Compat.clientGlobal("hooksecurefunc", "function")
	if hook == nil then
		return
	end
	for _, name in ipairs(SlotMarks.BAG_OPENERS) do
		if Compat.clientGlobal(name, "function") ~= nil then
			hook(name, function()
				SlotMarks.bagsOpened = true
			end)
		end
	end
end

-- The bag addons ---------------------------------------------------------------

--- The bag addons' buttons the arrow is on, and how each reads its item's link (weak keys):
--- a marks refresh redraws each that still shows from its own reader.
local linkButtons = setmetatable({}, { __mode = "k" })

--- Whether the carried `link` is on the chip's list: the arrow's own rule for any bag's button.
--- False with the marks off or the link unknown; never raises (a bag addon calls it).
function SlotMarks.isBagUpgrade(link)
	if type(link) ~= "string" or not enabled() then
		return false
	end
	local ok, state = pcall(SlotMarks.current)
	return ok and type(state) == "table" and state.links[link] == true
end

local function markLinkButton(button, readLink)
	if type(button) ~= "table" then
		return
	end
	linkButtons[button] = readLink
	SlotMarks.bagsOpened = true
	SlotMarks.reachedAddonButton = true
	local ok, link = pcall(readLink, button)
	setArrow(button, ok and SlotMarks.isBagUpgrade(link))
end

--- A bag addon drew `button`: the arrow on it when readLink(button) is on the chip's list.
function SlotMarks.markLinkButton(button, readLink)
	guarded(markLinkButton, button, readLink)
end

--- What the bag addons' adapters (surfaces/BagAddons.lua) draw the arrow with.
SlotMarks.marker = {
	isUpgrade = SlotMarks.isBagUpgrade,
	buildGlyph = function(parent) return buildGlyph(parent) end,
	mark = SlotMarks.markLinkButton,
}

--- Redraws the arrow on every bag addon button it was drawn on that still shows.
function SlotMarks.refreshBagAddons()
	for button, readLink in pairs(linkButtons) do
		if visible(button) then
			SlotMarks.markLinkButton(button, readLink)
		end
	end
	BagAddons.refresh()
end

--- Attaches the arrow to every bag addon loaded now; names each in /fs diag verbose.
function SlotMarks.attachBagAddons()
	local names, errors = BagAddons.attachAll(SlotMarks.marker)
	for _, name in ipairs(names) do
		SlotMarks.bagHooks[#SlotMarks.bagHooks + 1] = name
	end
	for _, failure in ipairs(errors) do
		Theme.note(string.format(L.diagSlotMarksFailed, failure[1] .. ": " .. tostring(failure[2])))
	end
end

--- ADDON_LOADED: a bag addon loading after this addon gets the arrow too.
function SlotMarks.onAddonLoaded(name)
	local attached, err = BagAddons.onAddonLoaded(name, SlotMarks.marker)
	if attached then
		SlotMarks.bagHooks[#SlotMarks.bagHooks + 1] = name
	elseif err ~= nil then
		Theme.note(string.format(L.diagSlotMarksFailed, name .. ": " .. tostring(err)))
	end
end

--- /fs diag's line for the bag addons that draw their own bags (fix round 1, M4; 2.0.44):
--- each one loaded, named, with "the arrow shows" once the arrow is attached to it (its own
--- API, or the client hook reached its buttons); else "not checked yet (open your bags)" until
--- the bags were opened, then "off in <addon>'s bags". Nil with no such addon loaded.
function SlotMarks.diagLine()
	local lines = {}
	for _, name in ipairs(SlotMarks.BAG_ADDONS) do
		if Compat.isAddOnLoaded(name) then
			if BagAddons.isAttached(name) or SlotMarks.reachedAddonButton then
				lines[#lines + 1] = string.format(L.diagBagAddonOn, name)
			elseif not SlotMarks.bagsOpened then
				lines[#lines + 1] = L.diagBagAddonUnchecked
			else
				lines[#lines + 1] = string.format(L.diagBagAddon, name)
			end
		end
	end
	return #lines > 0 and table.concat(lines, "; ") or nil
end

ns.SlotMarks = SlotMarks
return SlotMarks
