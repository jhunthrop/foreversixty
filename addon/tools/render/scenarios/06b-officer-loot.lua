-- addon/tools/render/scenarios/06b-officer-loot.lua
-- Board 06b: the Officer tab on a master loot session after Magmadar. Velisandre is master looter in
-- a five-player raid; three drops are on the list: the leggings already given to Ilvar, Striker's
-- Mark open with four answers (Orwen runs no addon), the gloves still waiting.
local V = require("velisandre")
local World = require("world")

local ITEMS = { leggings = 16847, mark = V.ITEMS.bow, gloves = 18823, blackcrow = 12651, eaglehorn = V.ITEMS.eaglehorn }

--- The raid, raid1 first: { name, class token }.
local RAID = { { V.NAME, "HUNTER" }, { "Ilvar", "HUNTER" }, { "Torvald", "WARRIOR" }, { "Kethra", "ROGUE" },
	{ "Orwen", "PRIEST" } }

--- The loot! answers to Striker's Mark: { sender, DPS gain, worn item }.
local ANSWERS = { { "Ilvar", 26.0, ITEMS.blackcrow }, { V.NAME, 21.1, ITEMS.eaglehorn }, { "Torvald", 0, 0 },
	{ "Kethra", 0, 0 } }

local function memberOf(unit)
	local index = tonumber(tostring(unit):match("^raid(%d+)$"))
	if unit == "player" then
		index = 1
	end
	return index and RAID[index] or nil
end

--- The client's group calls for the raid above, with Velisandre as master looter.
local function raidGlobals()
	local master = 2
	return {
		IsInGroup = function()
			return true
		end,
		IsInRaid = function()
			return true
		end,
		GetNumGroupMembers = function()
			return #RAID
		end,
		UnitName = function(unit)
			local member = memberOf(unit)
			return member and member[1] or nil, nil
		end,
		UnitClass = function(unit)
			local member = memberOf(unit)
			return member and member[2]:sub(1, 1) .. member[2]:sub(2):lower() or nil, member and member[2] or nil
		end,
		UnitIsUnit = function(a, b)
			local left, right = memberOf(a), memberOf(b)
			return left ~= nil and left == right
		end,
		UnitIsConnected = function()
			return true
		end,
		UnitLevel = function()
			return 60
		end,
		IsMasterLooter = function()
			return true
		end,
		Enum = { LootMethod = { MasterLooter = master } },
		C_PartyInfo = {
			GetLootMethod = function()
				return master
			end,
		},
		C_ChatInfo = {
			SendAddonMessage = function()
				return true
			end,
			RegisterAddonMessagePrefix = function()
				return true
			end,
		},
	}
end

--- Opens the session: the three drops asked, the leggings given, the answers in, the Mark selected.
local function openSession(ns)
	local LootCouncil, OfficerLoot = ns.LootCouncil, ns.OfficerLoot
	LootCouncil.encounter = function()
		return "Magmadar"
	end
	LootCouncil.open = true
	local drops = {}
	for _, item in ipairs({ ITEMS.leggings, ITEMS.mark, ITEMS.gloves }) do
		local drop = assert(LootCouncil.ask(item, World.link(item)))
		drop.lootId = string.format("%d-%d", item, #drops + 1)
		drops[#drops + 1] = drop
	end
	drops[1].givenTo, drops[1].givenGain = "Ilvar", "+14.8 DPS"
	for _, answer in ipairs(ANSWERS) do
		LootCouncil.onAnswer({ lootId = drops[2].lootId, value = string.format("%.1f", answer[2]), unit = "dps",
			currentItemId = answer[3], planned = "0" }, answer[1] .. "-" .. V.REALM)
	end
	OfficerLoot.selected = drops[2].lootId
end

return {
	title = "Window, Officer tab, master loot",
	shots = {
		{
			name = "officer-loot",
			setup = V.setup({ officer = true, globals = raidGlobals() }),
			run = function(ns, state)
				openSession(ns)
				return { frames = { V.openHub(ns, state, "officer", { loot = true }) } }
			end,
		},
	},
}
