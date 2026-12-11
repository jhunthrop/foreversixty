-- addon/tests/band_tooltip_spec.lua
-- The worn item's band lines over the shipped data (owner's report 2026-11-13, a level 42 hunter).
-- Raid first, the one band is level 60: hovering what is worn at 60 always names the level 60 pick
-- for the slot, says whether it is worn ("Best at level 60", gold), beaten ("Better than the level
-- 60 pick: <pick>") or matched ("As good as the level 60 pick: <pick>"); below 60 it says where the
-- picks start ("Picks start at level 60") and names the level 60 pick ("At level 60: <pick>").
-- Swept over every armour slot for the hunter, both factions. The data contract is a floor: the
-- sweep reads whatever the nightly picked, it never pins an item.
local ItemTooltip = require("ItemTooltip")
local Gear = require("Gear")
local L = require("Locale")
local Data = require("Data")

local KEY = "us/Doomhowl/Frickin"
local CLASS = "HUNTER"
local SPECS = { "hunter-beast-mastery", "hunter-marksmanship", "hunter-survival" }
local FACTIONS = { "alliance", "horde" }
--- Each armour slot's equip location (weapons are the hands' own pair logic, covered elsewhere).
local LOCATION = {
	head = "INVTYPE_HEAD", neck = "INVTYPE_NECK", shoulder = "INVTYPE_SHOULDER", back = "INVTYPE_CLOAK",
	chest = "INVTYPE_CHEST", wrist = "INVTYPE_WRIST", hands = "INVTYPE_HAND", waist = "INVTYPE_WAIST",
	legs = "INVTYPE_LEGS", feet = "INVTYPE_FEET", finger1 = "INVTYPE_FINGER", finger2 = "INVTYPE_FINGER",
	trinket1 = "INVTYPE_TRINKET", trinket2 = "INVTYPE_TRINKET",
}
--- Levels under the one band: the first, the old band edges, the owner's own and the one just under 60.
local LEVELS_BELOW = { 1, 20, 42, 59 }
local DUMMY = 1

local function pickId(spec, band, faction, slot)
	local pick = Gear.pick(spec, band, faction, slot, Data)
	return pick ~= nil and pick.item_id or nil
end

--- A hover of `item` worn in `slot` by a hunter of `spec` at `level`: the client answers every
--- pick's name from the data and its stats from `stats` (by id; `fallback` for any other id).
local function ctx(spec, level, faction, slot, item, stats, fallback)
	return {
		data = Data, classToken = CLASS, level = level, spec = spec, faction = faction,
		current = Gear.currentWeights(Data, spec, nil, KEY, level),
		equipped = { [slot] = { itemId = item.itemId, link = item.link, stats = item.stats } },
		nameOf = function(id) return Data.bisNames[id] end,
		statsOf = function(id) return stats[id] or fallback end,
		isCached = function() return true end,
		qualityHex = function() return nil end,
		item = item,
	}
end

local function texts(lines)
	local out = {}
	for _, line in ipairs(ItemTooltip.visibleLines(lines, false)) do
		out[#out + 1] = line.text
	end
	return out
end

local function kinds(lines, role)
	local out = {}
	for _, line in ipairs(lines) do
		if line.role == role then
			out[#out + 1] = line.kind
		end
	end
	return out
end

local function worn(slot, itemId, stats)
	return { itemId = itemId, link = "item:" .. itemId .. ":worn", equipLocation = LOCATION[slot], itemClass = 4,
		itemSubClass = 2, stats = stats }
end

describe("the band word and the lines built from it", function()
	it("reads a band as its ten levels, the top band as the level", function()
		assert.are.equal("40 to 49", ItemTooltip.bandWord(40, 50))
		assert.are.equal("20 to 29", ItemTooltip.bandWord(20, 30))
		-- A spec whose nightly skipped a band: the span runs to the next band it has.
		assert.are.equal("30 to 49", ItemTooltip.bandWord(30, 50))
		assert.are.equal("level 60", ItemTooltip.bandWord(60, nil))
	end)

	it("says Best for the band in the player's words, Best at level 60 at the cap", function()
		assert.are.equal("Best for 40 to 49", ItemTooltip.bestText(40, 50))
		assert.are.equal("Best at level 60", ItemTooltip.bestText(60, nil))
	end)

	it("says the worn item beats the band's pick, or is as good, by the pick's gain", function()
		assert.are.equal("Better than the 40 to 49 pick: Stalker's Leather Belt",
			ItemTooltip.holdText(40, 50, "Stalker's Leather Belt", -0.3))
		assert.are.equal("As good as the 40 to 49 pick: Stalker's Leather Belt",
			ItemTooltip.holdText(40, 50, "Stalker's Leather Belt", 0))
		assert.are.equal("As good as the 40 to 49 pick: Stalker's Leather Belt",
			ItemTooltip.holdText(40, 50, "Stalker's Leather Belt", 0.6))
		-- Unscored (the client gave no stats for the pick): nothing is claimed either way.
		assert.are.equal("As good as the level 60 pick: Ranger's Belt",
			ItemTooltip.holdText(60, nil, "Ranger's Belt", nil))
	end)

	it("keeps every new line free of dashes and sim words", function()
		for _, key in ipairs({ "tooltipBandSpan", "tooltipBandCap", "tooltipBestFor", "tooltipBestAtCap",
			"tooltipBeatsPick", "tooltipMatchesPick" }) do
			local text = L[key]
			assert.is_string(text, key)
			assert.is_nil(text:find("\226\128\147", 1, true), key)
			assert.is_nil(text:find("\226\128\148", 1, true), key)
			assert.is_nil(text:lower():find("sim", 1, true), key)
		end
		assert.is_nil(L.tooltipYourBis)
		assert.is_nil(L.tooltipYourBisUntil)
	end)
end)

describe("the owner's Beast Mastery hunter, Brigade Girdle of the Bandit on", function()
	local SPEC = "hunter-beast-mastery"
	local BANDIT = { itemId = 9931,
		link = "|cff1eff00|Hitem:9931:0:0:0:0:0:1203::42:::::|h[Brigade Girdle of the Bandit]|h|r",
		equipLocation = "INVTYPE_WAIST", itemClass = 4, itemSubClass = 3,
		stats = { agility = 4, stamina = 9, attack_power = 11 } }

	--- The level 60 waist pick for `faction`, its name, and stats the worn belt beats.
	local function waistPick(faction)
		local id = pickId(SPEC, 60, faction, "waist")
		assert.is_number(id, faction)
		return id, Data.bisNames[id], { [id] = { agility = 1 } }
	end

	it("names the level 60 pick the worn belt beats, never No upgrade", function()
		for _, faction in ipairs(FACTIONS) do
			local _, name, stats = waistPick(faction)
			local lines = ItemTooltip.section(ctx(SPEC, 60, faction, "waist", BANDIT, stats))
			assert.are.same({ ItemTooltip.holdText(60, nil, name, -1) }, texts(lines), faction)
			assert.are.equal("Better than the level 60 pick: " .. name, texts(lines)[1])
			assert.are.equal("hold", lines[1].kind)
			assert.are.equal("tooltipBody", lines[1].color)
			-- Shift: the pick's own figure first, the attribution last.
			local shift = kinds(lines, "shift")
			assert.are.equal("figure", shift[1])
			assert.are.equal("attribution", shift[#shift])
			-- The figure is the pick's, said so: "Pick: −0.3 DPS" never reads as the worn belt losing.
			local prefix = string.format(L.tooltipPickFigure, L.tooltipMinus)
			assert.are.equal(prefix, lines[2].text:sub(1, #prefix))
		end
	end)

	it("shortens the pick's name before the band word when the line is too wide", function()
		local _, _, stats = waistPick("alliance")
		local lines = ItemTooltip.section(ctx(SPEC, 60, "alliance", "waist", BANDIT, stats))
		local fitted = ItemTooltip.fitNamed(lines[1], function(text) return #text end, 40)
		assert.is_truthy(fitted:find("^Better than the level 60 pick: "))
		assert.is_truthy(fitted:find(L.tooltipNamePending, 1, true))
	end)

	it("says Best at level 60 in gold once the pick is worn, and nothing after it", function()
		local id, _, stats = waistPick("alliance")
		local lines = ItemTooltip.section(ctx(SPEC, 60, "alliance", "waist", worn("waist", id, stats[id]), stats))
		assert.are.same({ "Best at level 60" }, texts(lines))
		assert.are.equal("clientGold", lines[1].color)
	end)

	it("leads with the pick as the next upgrade when it beats the worn belt", function()
		local id, name = waistPick("alliance")
		local lines = ItemTooltip.section(ctx(SPEC, 60, "alliance", "waist", BANDIT, { [id] = { agility = 40 } }))
		assert.is_truthy(texts(lines)[1]:find(L.tooltipNextLabel, 1, true))
		assert.is_truthy(texts(lines)[1]:find(name, 1, true))
	end)

	-- The owner's report was at level 42: below 60 there is no pick to hold against, only where the
	-- picks start and the level 60 pick.
	it("says where the picks start at level 42, then the level 60 pick, never a lower band's", function()
		for _, faction in ipairs(FACTIONS) do
			local _, name, stats = waistPick(faction)
			local lines = ItemTooltip.section(ctx(SPEC, 42, faction, "waist", BANDIT, stats))
			assert.are.same({ string.format(L.tooltipUntilFirstBand, 60), string.format(L.tooltipAtBandName, 60, name) },
				texts(lines), faction)
		end
	end)
end)

describe("every hunter slot at level 60, both factions", function()
	local function sweep(check)
		local count = 0
		for _, spec in ipairs(SPECS) do
			for _, faction in ipairs(FACTIONS) do
				local band = Gear.bandFor(Data.bis[spec], 60)
				assert.are.equal(60, band, spec)
				for slot in pairs(LOCATION) do
					local id = pickId(spec, band, faction, slot)
					if id ~= nil then
						count = count + 1
						check(spec, faction, slot, id, spec .. " " .. faction .. " " .. slot)
					end
				end
			end
		end
		assert.is_true(count > 50, tostring(count))
	end

	it("says Best at level 60, gold, on the worn pick", function()
		sweep(function(spec, faction, slot, id, label)
			local lines = ItemTooltip.section(ctx(spec, 60, faction, slot, worn(slot, id, { agility = 10 }), {},
				{ agility = 10 }))
			assert.are.same({ ItemTooltip.bestText(60, nil) }, texts(lines), label)
			assert.are.equal("clientGold", lines[1].color, label)
		end)
	end)

	it("names the level 60 pick a better worn item beats", function()
		sweep(function(spec, faction, slot, id, label)
			local lines = ItemTooltip.section(ctx(spec, 60, faction, slot, worn(slot, DUMMY, { agility = 100 }), {},
				{ agility = 1 }))
			assert.are.same({ ItemTooltip.holdText(60, nil, Data.bisNames[id], -1) }, texts(lines), label)
			assert.are.equal("tooltipBody", lines[1].color, label)
		end)
	end)

	it("leads with the level 60 pick as the next upgrade over a worn item it beats", function()
		sweep(function(spec, faction, slot, id, label)
			local lines = ItemTooltip.section(ctx(spec, 60, faction, slot, worn(slot, DUMMY, {}), {},
				{ agility = 100 }))
			local shown = texts(lines)
			assert.is_truthy(shown[1]:find(L.tooltipNextLabel, 1, true), label .. ": " .. tostring(shown[1]))
			assert.is_truthy(shown[1]:find(Data.bisNames[id], 1, true), label)
		end)
	end)
end)

describe("every hunter slot below level 60, both factions", function()
	it("says where the picks start, then the slot's level 60 pick, whatever is worn", function()
		for _, spec in ipairs(SPECS) do
			for _, faction in ipairs(FACTIONS) do
				for _, level in ipairs(LEVELS_BELOW) do
					assert.is_nil(Gear.bandFor(Data.bis[spec], level), spec .. " " .. level)
					for slot in pairs(LOCATION) do
						local id = pickId(spec, 60, faction, slot)
						if id ~= nil then
							local label = spec .. " " .. faction .. " " .. level .. " " .. slot
							local lines = ItemTooltip.section(ctx(spec, level, faction, slot,
								worn(slot, DUMMY, { agility = 1 }), {}, { agility = 100 }))
							assert.are.same({ string.format(L.tooltipUntilFirstBand, 60),
								string.format(L.tooltipAtBandName, 60, Data.bisNames[id]) }, texts(lines), label)
						end
					end
				end
			end
		end
	end)
end)
