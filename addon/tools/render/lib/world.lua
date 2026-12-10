-- addon/tools/render/lib/world.lua
-- The stand-in client's knowledge of the game, for the render harness: what the specs' client mock
-- (addon/tests/wow_mock.lua) leaves to each spec. Items and spells come from .cache/world.json
-- (world.mjs, the data build Data.lua was made from), so an item id in a scenario draws its real name,
-- quality colour and icon. Every answer is the shape the Classic Era documentation gives.
local json = require("dkjson")

local World = {}

local HERE = "tools/render/"

--- The client's quality colours, as ITEM_QUALITY_COLORS and item links carry them.
World.QUALITY_HEX = { [0] = "9d9d9d", "ffffff", "1eff00", "0070dd", "a335ee", "ff8000", "e6cc80" }

--- The equip location each data slot is (GetItemInfo's ninth value).
World.EQUIP_LOC = {
	head = "INVTYPE_HEAD", neck = "INVTYPE_NECK", shoulder = "INVTYPE_SHOULDER", back = "INVTYPE_CLOAK",
	chest = "INVTYPE_CHEST", shirt = "INVTYPE_BODY", tabard = "INVTYPE_TABARD", wrist = "INVTYPE_WRIST",
	hands = "INVTYPE_HAND", waist = "INVTYPE_WAIST", legs = "INVTYPE_LEGS", feet = "INVTYPE_FEET",
	finger = "INVTYPE_FINGER", trinket = "INVTYPE_TRINKET", main_hand = "INVTYPE_WEAPONMAINHAND",
	off_hand = "INVTYPE_WEAPONOFFHAND", one_hand = "INVTYPE_WEAPON", two_hand = "INVTYPE_2HWEAPON",
	ranged = "INVTYPE_RANGED", held_in_off_hand = "INVTYPE_HOLDABLE", shield = "INVTYPE_SHIELD",
}

--- The equip location of a hand item by its inventory type: the data's `slot` names every weapon
--- "main_hand", where the client tells a one-hander, a main-hand-only weapon, a two-hander, an
--- off-hand weapon, a shield and a held item apart.
World.INVENTORY_TYPE_LOC = {
	[13] = "INVTYPE_WEAPON", [14] = "INVTYPE_SHIELD", [17] = "INVTYPE_2HWEAPON", [21] = "INVTYPE_WEAPONMAINHAND",
	[22] = "INVTYPE_WEAPONOFFHAND", [23] = "INVTYPE_HOLDABLE",
}

--- A record's equip location (GetItemInfo's ninth value).
function World.equipLoc(record)
	return World.INVENTORY_TYPE_LOC[record.inventoryType] or World.EQUIP_LOC[record.slot] or ""
end

--- The class colours the client's RAID_CLASS_COLORS holds.
World.CLASS_COLORS = {
	WARRIOR = { 0.78, 0.61, 0.43 }, PALADIN = { 0.96, 0.55, 0.73 }, HUNTER = { 0.67, 0.83, 0.45 },
	ROGUE = { 1, 0.96, 0.41 }, PRIEST = { 1, 1, 1 }, SHAMAN = { 0, 0.44, 0.87 }, MAGE = { 0.25, 0.78, 0.92 },
	WARLOCK = { 0.53, 0.53, 0.93 }, DRUID = { 1, 0.49, 0.04 },
}

local cache

--- The items and spells, read once.
function World.data()
	if cache == nil then
		local file = assert(io.open(HERE .. ".cache/world.json", "r"), "run node tools/render/world.mjs first")
		cache = assert(json.decode(file:read("a")))
		file:close()
	end
	return cache
end

--- The item record for an id, a link or an "item:<id>" string, or nil.
function World.item(item)
	local id = tonumber(item) or tonumber(tostring(item):match("item:(%d+)"))
	if id == nil then
		return nil, nil
	end
	return World.data().items[tostring(id)], id
end

--- The client's link for an item id.
function World.link(id)
	local record = World.data().items[tostring(id)]
	if record == nil then
		return "item:" .. id
	end
	return "|cff" .. World.QUALITY_HEX[record.quality or 1] .. "|Hitem:" .. id .. "::::::::60:::::|h[" .. record.name
		.. "]|h|r"
end

--- An icon name as the client's texture path.
local function iconPath(icon)
	return icon and ("Interface\\Icons\\" .. icon) or nil
end

--- GetItemInfo's fourteen answers.
function World.itemInfo(item)
	local record, id = World.item(item)
	if record == nil then
		return nil
	end
	local bind = record.bind == "pickup" and 1 or record.bind == "equip" and 2 or 0
	return record.name, World.link(id), record.quality, record.level, record.minLevel or 0, "Armor",
		record.armorType or "Miscellaneous", 1, World.equipLoc(record), iconPath(record.icon), 0,
		record.classId, record.subclassId, bind
end

--- GetItemStats: the record's stats under the client's ITEM_MOD_* keys (`keys`: Rules.STAT_KEYS).
function World.itemStats(link, keys)
	local record = World.item(link)
	if record == nil then
		return nil
	end
	local byStat = {}
	for clientKey, stat in pairs(keys or {}) do
		if byStat[stat] == nil or #clientKey < #byStat[stat] then
			byStat[stat] = clientKey
		end
	end
	local stats = {}
	for stat, value in pairs(record.stats or {}) do
		if byStat[stat] ~= nil then
			stats[byStat[stat]] = value
		end
	end
	if (record.armor or 0) > 0 then
		stats.RESISTANCE0_NAME = record.armor
	end
	if (record.dps or 0) > 0 then
		stats.ITEM_MOD_DAMAGE_PER_SECOND_SHORT = record.dps
	end
	return stats
end

--- The globals a scenario's client has: the item and spell answers, colours, time and input state.
--- `clock` is the scenario's epoch seconds (time() and GetServerTime()).
function World.globals(clock, statKeys)
	local function itemNamespace()
		return {
			GetItemInfo = World.itemInfo,
			GetItemInfoInstant = function(item)
				local record, id = World.item(item)
				if record == nil then
					return nil
				end
				return id, "Armor", record.armorType, World.equipLoc(record), iconPath(record.icon),
					record.classId, record.subclassId
			end,
			GetItemIconByID = function(item)
				local record = World.item(item)
				return record and iconPath(record.icon) or nil
			end,
			GetItemNameByID = function(item)
				local record = World.item(item)
				return record and record.name or nil
			end,
			GetItemQualityByID = function(item)
				local record = World.item(item)
				return record and record.quality or nil
			end,
			DoesItemExistByID = function(item)
				return World.item(item) ~= nil
			end,
			GetItemStats = function(link)
				return World.itemStats(link, statKeys())
			end,
			RequestLoadItemDataByID = function() end,
		}
	end
	local spellNamespace = {
		GetSpellTexture = function(id)
			local spell = World.data().spells[tostring(id)]
			return spell and iconPath(spell.icon) or nil
		end,
		GetSpellInfo = function(id)
			local spell = World.data().spells[tostring(id)]
			return spell and { name = spell.name, iconID = iconPath(spell.icon), spellID = id } or nil
		end,
		GetSpellSubtext = function()
			return nil
		end,
	}
	local qualityColors = {}
	for quality, hex in pairs(World.QUALITY_HEX) do
		qualityColors[quality] = { r = tonumber(hex:sub(1, 2), 16) / 255, g = tonumber(hex:sub(3, 4), 16) / 255,
			b = tonumber(hex:sub(5, 6), 16) / 255, hex = "ff" .. hex }
	end
	local classColors = {}
	for token, rgb in pairs(World.CLASS_COLORS) do
		classColors[token] = { r = rgb[1], g = rgb[2], b = rgb[3] }
	end
	local items = itemNamespace()
	return {
		C_Item = items,
		GetItemInfo = World.itemInfo,
		GetItemInfoInstant = items.GetItemInfoInstant,
		GetItemIcon = items.GetItemIconByID,
		GetItemStats = items.GetItemStats,
		C_Spell = spellNamespace,
		GetSpellTexture = spellNamespace.GetSpellTexture,
		ITEM_QUALITY_COLORS = qualityColors,
		RAID_CLASS_COLORS = classColors,
		CreateColor = function(r, g, b, a)
			return { r = r, g = g, b = b, a = a or 1, GetRGBA = function(self)
				return self.r, self.g, self.b, self.a
			end }
		end,
		InCombatLockdown = function()
			return false
		end,
		IsShiftKeyDown = function()
			return false
		end,
		GetTime = function()
			return 1000
		end,
		time = function()
			return clock
		end,
		GetServerTime = function()
			return clock
		end,
		date = function(format, at)
			return os.date(format or "%c", at or clock)
		end,
	}
end

return World
