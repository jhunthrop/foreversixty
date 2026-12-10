-- addon/tools/render/scenarios/10-dual-wield.lua
-- Board 10: a two-hander against a dual wielder's pair (Hands). A level 60 Horde Fury warrior with
-- the talents 30303213002/050530045122100231/0 (Dual Wield Specialization 5/5, Furious Precision
-- 3/3) wields Axe of the Deep Woods and Frostbite with High Warlord's Greatsword in the bags; then
-- the same gear under an Arms build with Two-Handed Weapon Specialization 3/3 and no Fury hand talents.
local V = require("velisandre")
local World = require("world")

local AXE_OF_THE_DEEP_WOODS, FROSTBITE, GREATSWORD, RANGED = 811, 19103, 234542, 12653

local FURY_TALENTS = "30303213002/050530045122100231/0"
local ARMS_TALENTS = "30303213032215201/05050003/0"

--- The client's talent window (the mock's GetTalentInfo shape) holding `code`'s ranks, each tree's
--- digits in Data.lua's talent order.
local function talentWindow(data, code)
	local window = {}
	local trees = {}
	for tree in (code .. "/"):gmatch("([^/]*)/") do
		trees[#trees + 1] = tree
	end
	for tab, tree in ipairs(data.classes.warrior.tabs) do
		local talents = {}
		for index, talent in ipairs(tree.talents) do
			talents[index] = { name = talent.name, tier = talent.tier, column = talent.column, maxRank = talent.maxRank,
				rank = tonumber((trees[tab] or ""):sub(index, index)) or 0 }
		end
		window[tab] = { name = tree.name, talents = talents }
	end
	return window
end

local function setup()
	return {
		clock = V.CLOCK,
		state = { class = { name = "Warrior", token = "WARRIOR" }, race = { name = "Orc", token = "Orc" },
			level = 60, playerName = "Hogs", realm = "Stonetalon", region = 1,
			equipped = { [16] = AXE_OF_THE_DEEP_WOODS, [17] = FROSTBITE, [18] = RANGED },
			globals = { UnitFactionGroup = function()
				return "Horde", "Horde"
			end } },
		db = {},
	}
end

--- The warrior's talents set to `code`, the greatsword in the bags and the spec's raid build followed.
local function prepare(ns, state, code, spec)
	if ns.Hub.frame ~= nil then
		ns.Hub.frame:Hide()
	end
	state.talents = talentWindow(ns.Options.data, code)
	state.bags[0] = { World.link(GREATSWORD) }
	ns.Chip.choosePath(spec, "raid")
	ns.Options.refreshWeightsMessage(60)
end

local function tooltipShot(name, label, code, spec)
	return {
		name = name,
		label = label,
		setup = setup(),
		run = function(ns, state)
			prepare(ns, state, code, spec)
			local link = World.link(GREATSWORD)
			GameTooltip:SetOwner(UIParent, "ANCHOR_NONE")
			GameTooltip:SetPoint("TOPLEFT", UIParent, "TOPLEFT", 40, -40)
			GameTooltip:ClearLines()
			GameTooltip:SetHyperlink(link)
			ns.ItemTooltip.onTooltip(GameTooltip, link)
			GameTooltip:Show()
			return { frames = {} }
		end,
	}
end

local function chipShot(name, label, code, spec)
	return {
		name = name,
		label = label,
		setup = setup(),
		run = function(ns, state)
			prepare(ns, state, code, spec)
			ForeverSixtyDB.chipSeenAt = 1
			ns.Chip.refresh()
			ns.Chip.stopPulse()
			return { frames = { ns.Chip.ensure() } }
		end,
	}
end

return {
	title = "A two-hander against a pair",
	shots = {
		tooltipShot("fury-tooltip", "Fury, dual wield talents: High Warlord's Greatsword hovered", FURY_TALENTS,
			"warrior-fury"),
		chipShot("fury-chip", "Fury, dual wield talents: the chip with the greatsword in the bags", FURY_TALENTS,
			"warrior-fury"),
		tooltipShot("arms-tooltip", "Arms, Two-Handed Weapon Specialization: the same greatsword hovered",
			ARMS_TALENTS, "warrior-arms"),
		chipShot("arms-chip", "Arms, Two-Handed Weapon Specialization: the chip", ARMS_TALENTS, "warrior-arms"),
	},
}
