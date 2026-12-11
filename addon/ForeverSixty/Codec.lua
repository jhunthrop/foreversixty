-- addon/ForeverSixty/Codec.lua
-- The two string formats, both directions, pure: this file touches no WoW API
-- and no addon state, so busted runs it as ordinary Lua.
--
--   FS1  (addon -> site)  the character export; the site's own
--                         web/src/lib/planner/fs1.ts is the reference
--                         implementation and the shared fixture vectors are
--                         generated from it, so the two cannot drift.
--   FSB1 (site -> addon)  the build code; Follow and Gear read it. See
--                         Codec.decodeFSB1 (added in its own task).
--
-- Every refusal names its reason, from ns.L. "That code is FS2, this addon
-- reads FS1" tells someone what to do; "invalid code" does not.
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local L = ns.L or require("Locale")

-- WoW runs Lua 5.1, where the unpacker is the global `unpack`; the specs
-- run on 5.4, where it is `table.unpack` and the global is gone. Bind
-- whichever exists, once, so the refusal path works in both. `.luacheckrc`
-- targets lua51 for this file, so `table.unpack` reads as an undefined
-- field (W143) there; this line, and only this line, is exempt from that
-- one check because the fallback `or unpack` is what actually runs on the
-- client, never `table.unpack`.
local unpack = table.unpack or unpack -- luacheck: ignore 143

local Codec = {}

--- The site's SLOTS order (web/src/lib/planner/types.ts). Gear encodes in
--- this order regardless of the order a caller supplies, so one build has
--- exactly one string.
Codec.SLOTS = {
	"head", "neck", "shoulder", "back", "chest", "wrist", "hands", "waist",
	"legs", "feet", "finger1", "finger2", "trinket1", "trinket2",
	"main_hand", "off_hand", "ranged",
}

local SLOT_SET = {}
for _, slot in ipairs(Codec.SLOTS) do
	SLOT_SET[slot] = true
end

Codec.FS1_PREFIX = "FS1"
Codec.FSB1_PREFIX = "FSB1"
--- Matches the site's MAX_CODE_LENGTH: a full bank is several thousand
--- characters, and this is checked before any splitting so a hostile string
--- does no real work.
Codec.MAX_CODE_LENGTH = 16384

local TREES = 3
local DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz"

local function toBase36(value)
	if value < 0 then
		value = 0
	elseif value > 35 then
		value = 35
	end
	return DIGITS:sub(value + 1, value + 1)
end

local function fromBase36(char)
	local index = DIGITS:find(char, 1, true)
	if index == nil then
		local upper = DIGITS:find(char:lower(), 1, true)
		index = upper
	end
	return index and index - 1 or nil
end

--- Split on one literal separator, keeping empty fields. Lua has no split.
--- Bounded at MAX_CODE_LENGTH iterations: a string cannot contain more parts
--- than it has characters, so this can never fire for input a caller has
--- already checked against MAX_CODE_LENGTH (decodeFS1 and decodeFSB1 both
--- do). It exists because split is a public `_`-prefixed helper that other
--- callers may consume directly with unchecked, player-supplied text; if the
--- cap is ever hit, returning what was parsed so far is fine since the
--- grammar checks downstream will refuse the result.
local function split(text, separator)
	local parts, position = {}, 1
	for _ = 1, Codec.MAX_CODE_LENGTH do
		local start, stop = text:find(separator, position, true)
		if start == nil then
			parts[#parts + 1] = text:sub(position)
			return parts
		end
		parts[#parts + 1] = text:sub(position, start - 1)
		position = stop + 1
	end
	parts[#parts + 1] = text:sub(position)
	return parts
end

local function isDigits(text)
	return text ~= "" and text:match("^%d+$") ~= nil
end

--- The canonical integer grammar, `^(?:0|-?[1-9]\d*)$`: zero or a sign-optional
--- run of digits with no leading zero, so "0" and "-15" are readable but
--- "-0", "+3", "007" and "--3" are refused. This is for FSB1 stat values
--- only -- a stat value can be negative once itemization enters it (43
--- items in data/builds carry a negative stat, e.g. parry: -15), so a
--- digits-only check makes those items unencodable. FS1 gear entries keep
--- isDigits: the shipped site decoder (fs1.ts:186) uses /^\d+$/ there, which
--- accepts "007" and refuses "-15", and an item id is never negative, so
--- FS1 must not switch to this grammar even though it is the more correct
--- one in the abstract.
local function isCanonicalInteger(text)
	if text == "0" then
		return true
	end
	return text:match("^%-?[1-9]%d*$") ~= nil
end

local function urlEncode(text)
	return (text:gsub("[^%w%-%._~]", function(char)
		return string.format("%%%02X", char:byte())
	end))
end

local function urlDecode(text)
	-- A malformed escape reads as itself rather than erroring: a set name a
	-- third-party addon wrote without encoding is an honest string the player
	-- typed, not something to refuse the whole code over. This is the same
	-- call the site's decodeName makes.
	return (text:gsub("%%(%x%x)", function(hex)
		return string.char(tonumber(hex, 16))
	end))
end

-- ---------------------------------------------------------------- encode --

local function encodeTree(ranks)
	local digits = {}
	for index = 1, #ranks do
		digits[index] = toBase36(math.floor(ranks[index] + 0.5))
	end
	local text = table.concat(digits):gsub("0+$", "")
	return text == "" and "0" or text
end

local function encodeTrees(treeRanks)
	local fields = {}
	for index = 1, TREES do
		fields[index] = encodeTree(treeRanks[index] or {})
	end
	return table.concat(fields, "/")
end

local function encodeItemParts(itemId, enchant, suffix)
	if suffix then
		return string.format("%d:%d:%d", itemId, enchant or 0, suffix)
	elseif enchant then
		return string.format("%d:%d", itemId, enchant)
	end
	return tostring(itemId)
end

local function encodeGearSlots(slots)
	local bySlot = {}
	for _, entry in ipairs(slots or {}) do
		bySlot[entry.slot] = entry
	end
	local parts = {}
	for _, slot in ipairs(Codec.SLOTS) do
		local entry = bySlot[slot]
		if entry then
			parts[#parts + 1] = slot .. "=" .. encodeItemParts(entry.itemId, entry.enchant, entry.suffix)
		end
	end
	return table.concat(parts, ",")
end

local function encodeItems(items)
	local parts = {}
	for index, item in ipairs(items or {}) do
		parts[index] = encodeItemParts(item.itemId, item.enchant, item.suffix)
	end
	return table.concat(parts, ",")
end

--- The raid-prep sections (RaidPrep.lua, owner decision D14), each written when its field is
--- present, even empty: present means the client was read, absent means it could not be.
---   school=<fire>:<nature>:<frost>:<shadow>:<arcane>
---   supplies=<item_id>:<count>,...
---   locks=<item_id>,...
---   quests=<quest_id>:<0|1>,...
---   owned=<item_id>:<0|1>,...
--- No name starts with a letter the font strings read as an escape (see "who" below).
local function encodePrep(build, sections)
	if build.resistances then
		sections[#sections + 1] = "school=" .. table.concat(build.resistances, ":")
	end
	if build.supplies then
		local parts = {}
		for index, stack in ipairs(build.supplies) do
			parts[index] = string.format("%d:%d", stack.itemId, stack.count)
		end
		sections[#sections + 1] = "supplies=" .. table.concat(parts, ",")
	end
	if build.keyring then
		sections[#sections + 1] = "locks=" .. table.concat(build.keyring, ",")
	end
	if build.quests then
		local parts = {}
		for index, quest in ipairs(build.quests) do
			parts[index] = string.format("%d:%d", quest.questId, quest.done and 1 or 0)
		end
		sections[#sections + 1] = "quests=" .. table.concat(parts, ",")
	end
	if build.owned then
		local parts = {}
		for index, item in ipairs(build.owned) do
			parts[index] = string.format("%d:%d", item.itemId, item.held and 1 or 0)
		end
		sections[#sections + 1] = "owned=" .. table.concat(parts, ",")
	end
end

--- The drops= section (RaidDrops.lua): each boss corpse the character's loot window read in a
--- raid, `;`-joined, oldest first:
---   <time>:<instance_id>:<encounter_id>:<method>:<source>:<item>,<item>,...
--- <time> is the wall clock in seconds, <encounter_id> 0 when no kill was seen, <method> the loot
--- method's name ("" unknown), <source> the corpse GUID ("" where the client has none), and each
--- <item> `<item_id>x<count>`, then `@` and the url-encoded winners `+`-joined when the loot chat
--- named any. "drops" starts with no escape letter (see "who" below).
function Codec.encodeDropCorpse(corpse)
	local items = {}
	for index, item in ipairs(corpse.items or {}) do
		local winners = {}
		for position, name in ipairs(item.winners or {}) do
			winners[position] = urlEncode(name)
		end
		items[index] = string.format("%dx%d", item.itemId, item.count)
			.. (#winners > 0 and ("@" .. table.concat(winners, "+")) or "")
	end
	return table.concat({ tostring(math.floor(corpse.at or 0)), tostring(corpse.instanceId or 0),
		tostring(corpse.encounterId or 0), corpse.method or "", corpse.source or "", table.concat(items, ",") }, ":")
end

local function encodeDrops(build, sections)
	if build.drops == nil or #build.drops == 0 then
		return
	end
	local corpses = {}
	for index, corpse in ipairs(build.drops) do
		corpses[index] = Codec.encodeDropCorpse(corpse)
	end
	sections[#sections + 1] = "drops=" .. table.concat(corpses, ";")
end

--- FS1 version 2: the version-1 head, then the sections in the contract's
--- fixed order, each omitted when empty.
function Codec.encodeFS1(build)
	local head = table.concat({
		Codec.FS1_PREFIX,
		build.dataBuild,
		build.classSlug,
		build.raceSlug,
		encodeTrees(build.treeRanks or {}),
		encodeGearSlots(build.gearSlots),
	}, ":")

	local sections = {}
	-- First, ahead of every other section: the character's own level is as basic a fact
	-- as the head's class/race/talents, and every other section (bags, bank, sets,
	-- loadouts, professions, guild, who) reads naturally after it. "level" does not start
	-- with n, c, r, H, T, A or K, so it is safe next to the font-string escape names the
	-- section-name comment on Codec.encodeFS1 already calls out for "who".
	if build.level then
		sections[#sections + 1] = "level=" .. tostring(build.level)
	end
	if build.bags and #build.bags > 0 then
		sections[#sections + 1] = "bags=" .. encodeItems(build.bags)
	end
	if build.bank and #build.bank > 0 then
		sections[#sections + 1] = "bank=" .. encodeItems(build.bank)
	end
	if build.sets and #build.sets > 0 then
		local entries = {}
		for index, set in ipairs(build.sets) do
			entries[index] = urlEncode(set.name) .. "=" .. encodeGearSlots(set.gear)
		end
		sections[#sections + 1] = "sets=" .. table.concat(entries, ";")
	end
	if build.loadouts and #build.loadouts > 0 then
		local entries = {}
		for index, loadout in ipairs(build.loadouts) do
			entries[index] = urlEncode(loadout.name) .. "=" .. encodeTrees(loadout.treeRanks)
		end
		sections[#sections + 1] = "loadouts=" .. table.concat(entries, ";")
	end
	if build.professions and #build.professions > 0 then
		sections[#sections + 1] = "professions=" .. table.concat(build.professions, ",")
	end
	encodePrep(build, sections)
	encodeDrops(build, sections)
	if build.guild and build.guild.name then
		sections[#sections + 1] = "guild=" .. urlEncode(build.guild.name) .. ":" .. tostring(build.guild.rankIndex)
		-- The guild's rank names, rank 0 first, each url-encoded and comma joined: their own section, so a
		-- reader that does not know it forgives it (a third field in guild= would make today's readers
		-- refuse the code or drop the guild).
		local ranks = build.guild.rankNames
		if type(ranks) == "table" and #ranks > 0 then
			local encoded = {}
			for index, rank in ipairs(ranks) do
				encoded[index] = urlEncode(rank)
			end
			sections[#sections + 1] = "guildranks=" .. table.concat(encoded, ",")
		end
	end
	-- "who", not "name": the client's font strings treat `|n` as a line break (as `|c`,
	-- `|r`, `|H`, `|T`, `|A` and `|K` open other escapes), so a section starting with any of
	-- those letters splits the string on screen and in the clipboard.
	if build.character and build.character.name then
		sections[#sections + 1] = "who=" .. urlEncode(build.character.name) .. ":" .. urlEncode(build.character.realm or "")
	end

	if #sections == 0 then
		return head
	end
	return head .. "|" .. table.concat(sections, "|")
end

-- ---------------------------------------------------------------- decode --

--- Every refusal below is built through this instead of a bare
--- string.format. WoW's chat frame renders `|c`, `|r` and `|H…|h` as colour
--- and hyperlink markup, and a refusal echoes fragments straight out of the
--- pasted code -- the one genuinely untrusted input in this addon -- so a
--- crafted code could otherwise make the reader's own chat frame render
--- fake markup when the refusal is printed (Options.run) or repasted
--- elsewhere. Doubling `|` is the client's own escape for a literal pipe.
---
--- This is the single choke point: it escapes each argument *before* it is
--- interpolated, never the finished message afterward, so nothing
--- downstream can double the pipes and turn `||` back into a literal `|`
--- for the player. A trusted argument (a locale constant, our own data
--- build) never contains `|`, so escaping it too is a harmless no-op --
--- there is no need to sort untrusted fragments from trusted ones here.
-- Returns the formatted message alone (not `nil, message`): every call site
-- already writes `return nil, refuse(...)`, and a function that itself
-- returns two values there would hand the `return` three, shifting `message`
-- into a value nobody reads.
local function refuse(template, ...)
	local escaped = {}
	for index = 1, select("#", ...) do
		escaped[index] = (tostring(select(index, ...)):gsub("|", "||"))
	end
	return string.format(template, unpack(escaped))
end

local function parseTrees(field)
	local treeStrings = split(field, "/")
	if #treeStrings ~= TREES then
		return nil, string.format(L.codecTrees, #treeStrings, TREES)
	end
	local treeRanks = {}
	for index, tree in ipairs(treeStrings) do
		local ranks = {}
		for position = 1, #tree do
			local digit = tree:sub(position, position)
			local rank = fromBase36(digit)
			if rank == nil then
				return nil, refuse(L.codecRank, digit)
			end
			ranks[position] = rank
		end
		treeRanks[index] = ranks
	end
	return treeRanks
end

--- `item_id[:enchant[:suffix]]`, digits only in every part.
local function parseItemParts(value, message, entry)
	local parts = split(value, ":")
	if #parts > 3 then
		return nil, refuse(message, entry)
	end
	for _, part in ipairs(parts) do
		if not isDigits(part) then
			return nil, refuse(message, entry)
		end
	end
	return {
		itemId = tonumber(parts[1]),
		enchant = parts[2] and tonumber(parts[2]) or nil,
		suffix = parts[3] and tonumber(parts[3]) or nil,
	}
end

local function parseGearList(field)
	local slots = {}
	if field == "" then
		return slots
	end
	for _, entry in ipairs(split(field, ",")) do
		local pieces = split(entry, "=")
		if #pieces ~= 2 then
			return nil, refuse(L.codecGearEntry, entry)
		end
		local slot, value = pieces[1], pieces[2]
		if not SLOT_SET[slot] then
			return nil, refuse(L.codecSlot, slot)
		end
		local item, message = parseItemParts(value, L.codecGearEntry, entry)
		if item == nil then
			return nil, message
		end
		item.slot = slot
		slots[#slots + 1] = item
	end
	return slots
end

local function parseItemList(field)
	local items = {}
	if field == "" then
		return items
	end
	for _, entry in ipairs(split(field, ",")) do
		local item, message = parseItemParts(entry, L.codecItemEntry, entry)
		if item == nil then
			return nil, message
		end
		items[#items + 1] = item
	end
	return items
end

--- `<name>=<payload>;…`, the name url-encoded so it may carry ; = and |.
local function parseNamed(field)
	local entries = {}
	if field == "" then
		return entries
	end
	for _, entry in ipairs(split(field, ";")) do
		local at = entry:find("=", 1, true)
		if at == nil then
			entries[#entries + 1] = { name = urlDecode(entry), payload = "" }
		else
			entries[#entries + 1] = {
				name = urlDecode(entry:sub(1, at - 1)),
				payload = entry:sub(at + 1),
			}
		end
	end
	return entries
end

--- The raid-prep sections, read leniently: a malformed entry is dropped and a malformed
--- school= section is left out, never refusing the code. They are the client's own reading,
--- not something a player types, and an older reader ignores them altogether.
--- `<id>:<0|1>,...` as { { [idKey] = id, [flagKey] = bool } }, a malformed entry dropped.
local function flagList(field, idKey, flagKey)
	local out = {}
	for _, entry in ipairs(field == "" and {} or split(field, ",")) do
		local id, flag = entry:match("^(%d+):([01])$")
		if id then
			out[#out + 1] = { [idKey] = tonumber(id), [flagKey] = flag == "1" }
		end
	end
	return out
end

--- One drops= item, `<item_id>x<count>[@<winner>+<winner>]`, else nil.
local function dropItem(entry)
	local id, count, rest = entry:match("^(%d+)x(%d+)(.*)$")
	if id == nil or (rest ~= "" and rest:sub(1, 1) ~= "@") then
		return nil
	end
	local winners = {}
	for _, name in ipairs(rest == "" and {} or split(rest:sub(2), "+")) do
		if name ~= "" then
			winners[#winners + 1] = urlDecode(name)
		end
	end
	return { itemId = tonumber(id), count = tonumber(count), winners = winners }
end

--- One drops= corpse, else nil (a malformed one is dropped).
local function dropCorpse(entry)
	local at, instanceId, encounterId, method, source, list =
		entry:match("^(%d+):(%d+):(%d+):(%l*):([%w%-]*):(.*)$")
	if at == nil then
		return nil
	end
	local items = {}
	for _, text in ipairs(list == "" and {} or split(list, ",")) do
		items[#items + 1] = dropItem(text)
	end
	return { at = tonumber(at), instanceId = tonumber(instanceId), encounterId = tonumber(encounterId),
		method = method, source = source, items = items }
end

local PREP_DECODERS = {
	school = function(field, build)
		local totals = {}
		for _, part in ipairs(split(field, ":")) do
			if not isDigits(part) then
				return
			end
			totals[#totals + 1] = tonumber(part)
		end
		if #totals == 5 then
			build.resistances = totals
		end
	end,
	supplies = function(field, build)
		build.supplies = {}
		for _, entry in ipairs(field == "" and {} or split(field, ",")) do
			local id, count = entry:match("^(%d+):(%d+)$")
			if id then
				build.supplies[#build.supplies + 1] = { itemId = tonumber(id), count = tonumber(count) }
			end
		end
	end,
	locks = function(field, build)
		build.keyring = {}
		for _, entry in ipairs(field == "" and {} or split(field, ",")) do
			if isDigits(entry) then
				build.keyring[#build.keyring + 1] = tonumber(entry)
			end
		end
	end,
	quests = function(field, build)
		build.quests = flagList(field, "questId", "done")
	end,
	owned = function(field, build)
		build.owned = flagList(field, "itemId", "held")
	end,
	drops = function(field, build)
		build.drops = {}
		for _, entry in ipairs(field == "" and {} or split(field, ";")) do
			build.drops[#build.drops + 1] = dropCorpse(entry)
		end
	end,
}

function Codec.decodeFS1(code)
	if #code > Codec.MAX_CODE_LENGTH then
		return nil, L.codecTooLong
	end
	local trimmed = code:match("^%s*(.-)%s*$")
	local pipes = split(trimmed, "|")
	local head = table.remove(pipes, 1)

	local parts = split(head, ":")
	if parts[1] ~= Codec.FS1_PREFIX then
		-- Never echoes the paste (L3.4 fix 19): a player pasted something else.
		return nil, L.codecWrongPrefix
	end
	if #parts < 6 then
		return nil, L.codecShort
	end

	local treeRanks, message = parseTrees(parts[5])
	if treeRanks == nil then
		return nil, message
	end
	-- Everything from field 6 on is the gear list: an item id never contains a
	-- colon, but rejoining is what keeps the field count from mattering.
	local gearField = table.concat(parts, ":", 6)
	local gearSlots
	gearSlots, message = parseGearList(gearField)
	if gearSlots == nil then
		return nil, message
	end

	local build = {
		dataBuild = parts[2],
		classSlug = parts[3],
		raceSlug = parts[4],
		treeRanks = treeRanks,
		gearSlots = gearSlots,
		bags = {},
		bank = {},
		sets = {},
		loadouts = {},
		professions = {},
		ignored = {},
	}

	for _, section in ipairs(pipes) do
		local at = section:find("=", 1, true)
		local name = at and section:sub(1, at - 1) or section
		local field = at and section:sub(at + 1) or ""
		if name == "level" then
			-- Digits only, 1..60: a malformed *known* section refuses the whole code
			-- (only an unrecognised section name is forgiven), the same rule the guild
			-- rank field follows -- and the same wording the site's decoder uses
			-- (fs1.ts), so a player sees one message regardless of which side refused.
			if not isDigits(field) then
				return nil, refuse(L.codecLevel, field)
			end
			local level = tonumber(field)
			if level < 1 or level > 60 then
				return nil, refuse(L.codecLevel, field)
			end
			build.level = level
		elseif name == "bags" or name == "bank" then
			local items
			items, message = parseItemList(field)
			if items == nil then
				return nil, message
			end
			build[name] = items
		elseif name == "sets" then
			for _, entry in ipairs(parseNamed(field)) do
				local gear
				gear, message = parseGearList(entry.payload)
				if gear == nil then
					return nil, message
				end
				build.sets[#build.sets + 1] = { name = entry.name, gear = gear }
			end
		elseif name == "loadouts" then
			for _, entry in ipairs(parseNamed(field)) do
				local ranks
				ranks, message = parseTrees(entry.payload)
				if ranks == nil then
					return nil, message
				end
				build.loadouts[#build.loadouts + 1] = { name = entry.name, treeRanks = ranks }
			end
		elseif name == "professions" then
			for _, slug in ipairs(split(field, ",")) do
				if slug ~= "" then
					build.professions[#build.professions + 1] = slug
				end
			end
		elseif name == "guild" then
			local colonAt = field:find(":", 1, true)
			local namePart = colonAt and field:sub(1, colonAt - 1) or field
			local rankText = colonAt and field:sub(colonAt + 1) or ""
			if not isDigits(rankText) then
				return nil, refuse(L.codecGuildRank, rankText)
			end
			build.guild = { name = urlDecode(namePart), rankIndex = tonumber(rankText) }
		elseif name == "guildranks" and build.guild ~= nil then
			-- Written right after guild=, so it names the ranks of the guild just read.
			local ranks = {}
			for index, rank in ipairs(split(field, ",")) do
				ranks[index] = urlDecode(rank)
			end
			build.guild.rankNames = ranks
		elseif name == "who" or name == "name" then
			-- `<name>:<realm>`, both url-encoded, split on the first colon. "name" is the
			-- spelling one addon build wrote before `|n` turned out to be a line break.
			local colonAt = field:find(":", 1, true)
			local namePart = colonAt and field:sub(1, colonAt - 1) or field
			local realmPart = colonAt and field:sub(colonAt + 1) or ""
			build.character = { name = urlDecode(namePart), realm = urlDecode(realmPart) }
		elseif PREP_DECODERS[name] then
			PREP_DECODERS[name](field, build)
		elseif name ~= "" then
			-- A site a version ahead of the addon is a thing that will happen;
			-- refusing its whole string would make the addon useless that day.
			build.ignored[#build.ignored + 1] = name
		end
	end

	return build
end

-- Shared with the FSB1 half of this module, added in its own task.
Codec._split = split
Codec._isDigits = isDigits
Codec._isCanonicalInteger = isCanonicalInteger
Codec._fromBase36 = fromBase36
Codec._toBase36 = toBase36
Codec._SLOT_SET = SLOT_SET

-- ------------------------------------------------------------------ FSB1 --
--
-- FSB1:<data-build>:<class-slug>:<order>:<gear>
--
--   <order>  one triple per point spent -- tab, tier, column -- each a single
--            base-36 character, all 1-based, concatenated with no separator.
--            A 1-based tab means a leading "0" is a malformed code rather
--            than a silently wrong tree.
--   <gear>   entries joined by "," ; each entry is
--            <slot>=<item_id>[:<stat>=<value>[;<stat>=<value>]…]
--            The stat names are the engine's own vocabulary (parity contract
--            10.8), the same names Data.lua's weights table is keyed by, so a
--            planned item and a weight meet without a translation table.

local function encodeStats(stats)
	local names = {}
	for name in pairs(stats or {}) do
		names[#names + 1] = name
	end
	-- By name, not by some vocabulary's display order: "sort by name" is a
	-- rule both this file and [web]'s TypeScript decoder can implement
	-- identically with no table shared between them, and decode never reads
	-- the order back out -- only encode needs one build to make one string.
	table.sort(names)
	local parts = {}
	for index, name in ipairs(names) do
		parts[index] = string.format("%s=%d", name, math.floor(stats[name] + 0.5))
	end
	return table.concat(parts, ";")
end

function Codec.encodeFSB1(build)
	local order = {}
	for index, point in ipairs(build.order or {}) do
		order[index] = toBase36(point.tab) .. toBase36(point.tier) .. toBase36(point.column)
	end
	local gear = {}
	for index, entry in ipairs(build.gear or {}) do
		local stats = encodeStats(entry.stats)
		gear[index] = entry.slot .. "=" .. tostring(entry.itemId)
		if stats ~= "" then
			gear[index] = gear[index] .. ":" .. stats
		end
	end
	return table.concat({
		Codec.FSB1_PREFIX,
		build.dataBuild,
		build.classSlug,
		table.concat(order),
		table.concat(gear, ","),
	}, ":")
end

local function parseOrder(field)
	local order = {}
	if field == "" then
		return order
	end
	if #field % 3 ~= 0 then
		return nil, L.codecOrderLength
	end
	for position = 1, #field, 3 do
		local triple = field:sub(position, position + 2)
		local tab = fromBase36(triple:sub(1, 1))
		local tier = fromBase36(triple:sub(2, 2))
		local column = fromBase36(triple:sub(3, 3))
		-- 1-based everywhere: a zero here is a code written against a
		-- different convention, and decoding it would put points on the
		-- wrong tree without a word.
		if tab == nil or tier == nil or column == nil or tab < 1 or tier < 1 or column < 1 then
			return nil, refuse(L.codecOrderCell, triple)
		end
		order[#order + 1] = { tab = tab, tier = tier, column = column }
	end
	return order
end

local function parseStats(field)
	local stats = {}
	if field == "" then
		return stats
	end
	for _, pair in ipairs(split(field, ";")) do
		local at = pair:find("=", 1, true)
		if at == nil then
			return nil, refuse(L.codecStatPair, pair)
		end
		local name, value = pair:sub(1, at - 1), pair:sub(at + 1)
		-- Canonical integer, not isDigits: a stat value is real data that
		-- can be negative (parry: -15 on Fletcher's Gloves), so digits-only
		-- would make every negative-stat item unencodable.
		if name == "" or not isCanonicalInteger(value) then
			return nil, refuse(L.codecStatPair, pair)
		end
		stats[name] = tonumber(value)
	end
	return stats
end

local function parseFSB1Gear(field)
	local gear = {}
	if field == "" then
		return gear
	end
	for _, entry in ipairs(split(field, ",")) do
		local at = entry:find("=", 1, true)
		if at == nil then
			return nil, refuse(L.codecGearEntry, entry)
		end
		local slot = entry:sub(1, at - 1)
		if not SLOT_SET[slot] then
			return nil, refuse(L.codecSlot, slot)
		end
		local rest = split(entry:sub(at + 1), ":")
		if not isDigits(rest[1]) then
			return nil, refuse(L.codecGearEntry, entry)
		end
		local stats, message = parseStats(table.concat(rest, ":", 2))
		if stats == nil then
			return nil, message
		end
		gear[#gear + 1] = { slot = slot, itemId = tonumber(rest[1]), stats = stats }
	end
	return gear
end

function Codec.decodeFSB1(code)
	if #code > Codec.MAX_CODE_LENGTH then
		return nil, L.codecTooLong
	end
	local parts = split(code:match("^%s*(.-)%s*$"), ":")
	if parts[1] ~= Codec.FSB1_PREFIX then
		return nil, L.codecWrongPrefix
	end
	if #parts < 5 then
		return nil, L.codecShort
	end
	-- Positional fields, each refused by name: an empty data build or class
	-- would otherwise carry through as an FSB1 build that loadBuild and
	-- decodeFSB1's own callers cannot use (compareBuilds against "" is not
	-- meaningful, and data.classes[""] is never a real class), failing far
	-- from the field that was actually wrong. FS1 accepts an empty field in
	-- either position (the shipped site decoder does too, so this is
	-- parity, not a gap) -- this check is FSB1-only.
	if parts[2] == "" then
		return nil, refuse(L.codecEmptyField, L.codecFieldDataBuild)
	end
	if parts[3] == "" then
		return nil, refuse(L.codecEmptyField, L.codecFieldClass)
	end
	local order, message = parseOrder(parts[4])
	if order == nil then
		return nil, message
	end
	local gear
	gear, message = parseFSB1Gear(table.concat(parts, ":", 5))
	if gear == nil then
		return nil, message
	end
	return {
		dataBuild = parts[2],
		classSlug = parts[3],
		order = order,
		gear = gear,
	}
end

--- Compare two dotted build strings numerically, field by field.
--- Returns -1, 0 or 1. A non-numeric field compares as 0, so a build string
--- from a client that changes its shape never makes the addon refuse a code
--- it could read.
local function compareBuilds(left, right)
	local a, b = split(left, "."), split(right, ".")
	for index = 1, math.max(#a, #b) do
		local x = tonumber(a[index]) or 0
		local y = tonumber(b[index]) or 0
		if x ~= y then
			return x < y and -1 or 1
		end
	end
	return 0
end
Codec.compareBuilds = compareBuilds

--- An order reconstructed from a final tree, lowest tier first, left to
--- right: the fallback for an FS1 code only. The site's FSB1 codes carry the
--- site's own `orderFromRanks` order (main tree first, each talent the moment
--- its row opens), which needs the prerequisite links this table does not
--- ship. The order is approximated because nothing in the game records the
--- order a build was actually spent in.
local function approximateOrder(tabs, treeRanks)
	local order = {}
	for tabIndex, tab in ipairs(tabs) do
		local wanted = {}
		local ranks = treeRanks[tabIndex] or {}
		for position, talent in ipairs(tab.talents) do
			local rank = math.min(ranks[position] or 0, talent.maxRank)
			if rank > 0 then
				wanted[#wanted + 1] = { talent = talent, rank = rank }
			end
		end
		table.sort(wanted, function(left, right)
			if left.talent.tier ~= right.talent.tier then
				return left.talent.tier < right.talent.tier
			end
			return left.talent.column < right.talent.column
		end)
		for _, entry in ipairs(wanted) do
			for _ = 1, entry.rank do
				order[#order + 1] = {
					tab = tabIndex,
					tier = entry.talent.tier,
					column = entry.talent.column,
				}
			end
		end
	end
	return order
end

--- A class slug as a player reads it: the client's own name from `names` (keyed by the
--- class token, LOCALIZED_CLASS_NAMES_MALE's shape) when given, else the slug in title case.
local function className(slug, names)
	local named = type(names) == "table" and names[slug:upper()] or nil
	if type(named) == "string" then
		return named
	end
	return (slug:gsub("^%l", string.upper):gsub("%-(%l)", function(letter)
		return " " .. letter:upper()
	end))
end

--- Load a build from either format.
---
--- FSB1 is the site's own addon code and is taken as it stands. FS1 is the
--- character export, which the site's Top Gear also hands out as "Copy to
--- addon": it carries a final tree and no stats, so the order is
--- approximated and `statsUnknown` is set, which is what stops Gear from
--- scoring a planned item at zero and calling that a downgrade.
---
--- `player` ({ classSlug, classNames }, optional) is the character logged in: a code for
--- another class is refused by name (L3.4 fix 18). Without it no class is checked, so a
--- saved build restores as it always did.
function Codec.loadBuild(code, data, player)
	-- Length-checked first, before any trimming or splitting: `code` is
	-- the one genuinely untrusted input in the system (Follow.load is
	-- called from Options.readInbox on a saved-variables file the addon
	-- does not own), so a hostile string must be refused before it is
	-- touched at all, not merely before decodeFS1/decodeFSB1 parse it.
	if #code > Codec.MAX_CODE_LENGTH then
		return nil, L.codecTooLong
	end
	-- Trimmed once, here, before the prefix is sniffed: a pasted code
	-- commonly carries leading or trailing whitespace from the chat edit
	-- box it was copied out of, and reading the prefix off the untrimmed
	-- string would route a perfectly valid FSB1 code into the FS1 branch.
	-- decodeFSB1 and decodeFS1 both trim again internally, but trimming an
	-- already-trimmed string is a no-op, not a second trim.
	code = code:match("^%s*(.-)%s*$")
	-- A plain pattern match reads element one without allocating the
	-- table `split` would build for it.
	local prefix = code:match("^([^:]*)")
	local build, message
	if prefix == Codec.FSB1_PREFIX then
		build, message = Codec.decodeFSB1(code)
		if build == nil then
			return nil, message
		end
		build.format = Codec.FSB1_PREFIX
		build.statsUnknown = false
	else
		local exported
		exported, message = Codec.decodeFS1(code)
		if exported == nil then
			return nil, message
		end
		local class = data.classes[exported.classSlug]
		if class == nil then
			return nil, refuse(L.codecUnknownClass, exported.classSlug)
		end
		local gear = {}
		for index, entry in ipairs(exported.gearSlots) do
			gear[index] = { slot = entry.slot, itemId = entry.itemId, stats = {} }
		end
		build = {
			dataBuild = exported.dataBuild,
			classSlug = exported.classSlug,
			order = approximateOrder(class.tabs, exported.treeRanks),
			gear = gear,
			format = Codec.FS1_PREFIX,
			statsUnknown = true,
		}
	end

	if data.classes[build.classSlug] == nil then
		return nil, refuse(L.codecUnknownClass, build.classSlug)
	end
	if type(player) == "table" and type(player.classSlug) == "string" and player.classSlug ~= build.classSlug then
		local mine = className(player.classSlug, player.classNames)
		return nil, string.format(L.codecWrongClass, className(build.classSlug, player.classNames), mine, mine)
	end
	if compareBuilds(build.dataBuild, data.build) > 0 then
		-- Plain words, no build ids (L3.4 ruling): the build dialog shows this as it stands.
		return nil, L.codecNewerBuild
	end
	return build
end

-- -------------------------------------------------------------- inbox --
--
-- Wave C's typed inbox messages (docs/superpowers/specs/2026-09-28-addon-
-- character-aware-design.md §3, §4): upgrade, weights, guild. The
-- companion writes them into ForeverSixtyInbox.messages beside the
-- existing .builds (companion/internal/addon/addon.go's Message), each
-- one carrying an optional `character` exactly like a build does.
--
--- The words a realm's name spells a ruleset with, as the site reads them
--- (web/src/lib/characters.ts RULESET_WORDS): the ruleset itself on Forever, PvE/PvP on the beta.
Codec.RULESET_WORDS = {
	normal = "normal", pve = "normal", pvp = "pvp", rp = "rp", roleplay = "rp",
	hardcore = "hardcore", hc = "hardcore",
}

--- The first ruleset word among `words`, each word alone or run together with the next
--- (a run-together realm's "PvP" opens into "Pv" and "P"). nil for none.
local function rulesetIn(words, pairsToo)
	for index, word in ipairs(words) do
		local ruleset = Codec.RULESET_WORDS[word]
		if ruleset == nil and pairsToo and words[index + 1] ~= nil then
			ruleset = Codec.RULESET_WORDS[word .. words[index + 1]]
		end
		if ruleset ~= nil then
			return ruleset
		end
	end
	return nil
end

--- The ruleset segment of a site path for a realm's name, as the site's rulesetFromRealm reads
--- it: the first of its words (split at anything not a letter or a digit, lower-cased) that
--- names a ruleset. A realm as a sender spells it, its words run together ("ClassicBetaPvP"),
--- is opened at its capitals and digits first. "normal" where no word names one. Pure.
function Codec.rulesetFromRealm(realm)
	realm = type(realm) == "string" and realm or ""
	local words = {}
	for word in realm:lower():gmatch("[%a%d]+") do
		words[#words + 1] = word
	end
	local ruleset = rulesetIn(words, false)
	if ruleset ~= nil then
		return ruleset
	end
	local opened = realm:gsub("(%l)(%u)", "%1 %2"):gsub("(%a)(%d)", "%1 %2"):gsub("(%d)(%a)", "%1 %2")
	words = {}
	for word in opened:lower():gmatch("[%a%d]+") do
		words[#words + 1] = word
	end
	return rulesetIn(words, true) or "normal"
end

--- Fold one "/"-separated key segment to a form both the addon's own key format and the site's
--- agree on: lower-cased, with runs of whitespace turned into a single hyphen (how the site
--- slugifies a display name).
local function normaliseSegment(segment)
	return (segment or ""):lower():gsub("%s+", "-")
end

--- The ruleset a key's middle segment stands for: the segment itself when it is already one of
--- the site's rulesets ("pvp" in "us/pvp/bow-jackzon"), else the ruleset the realm name's words
--- spell ("Classic Beta PvP" is "pvp"; an unrelated realm is "normal").
local function rulesetOfSegment(segment)
	local folded = segment:lower()
	if folded == "normal" or folded == "pvp" or folded == "rp" or folded == "hardcore" then
		return folded
	end
	return Codec.rulesetFromRealm(segment)
end

--- Whether `a` and `b` name the same character. Either may be the addon's own key
--- (region/realm display name/Display Name, Export.characterKey) or the site's
--- (region/ruleset/name-slug, e.g. "us/pvp/bow-jackzon": companion/internal/addon/addon.go's
--- Build.Character). The region matches when either is empty (a key saved before the client said
--- its region) or both fold equal; the name when both fold equal; the middle segment when both
--- fold equal or both stand for the same ruleset, so "us/Classic Beta PvP/Bow Jackzon" is
--- "us/pvp/bow-jackzon" while "US/Ashbringer/Bow Jackzon" (a "normal" realm) is not. The one
--- matcher: Context.sameCharacter and Codec.inboxMessages both read it. Pure.
function Codec.sameCharacter(a, b)
	if type(a) ~= "string" or type(b) ~= "string" then
		return false
	end
	local aRegion, aMid, aName = a:match("^([^/]*)/([^/]*)/(.*)$")
	local bRegion, bMid, bName = b:match("^([^/]*)/([^/]*)/(.*)$")
	if aRegion == nil or bRegion == nil then
		return false
	end
	local sameRegion = aRegion == "" or bRegion == "" or normaliseSegment(aRegion) == normaliseSegment(bRegion)
	local sameMiddle = normaliseSegment(aMid) == normaliseSegment(bMid)
		or rulesetOfSegment(aMid) == rulesetOfSegment(bMid)
	return sameRegion and sameMiddle and normaliseSegment(aName) == normaliseSegment(bName)
end

--- Whether two keys that name the same character (Codec.sameCharacter) also agree on the realm, where
--- both carry one by name: "us/Classic Beta PvP/Bow Jackzon" and "us/Classic Beta PvE/Bow Jackzon"
--- are two realms of one ruleset, while a key that carries only a ruleset ("us/pvp/bow-jackzon", what
--- the companion writes today) has no realm name to compare and agrees with any realm of that
--- ruleset. Realm names compare folded, spaces and punctuation dropped ("ClassicBetaPvP"). Pure.
function Codec.sameRealmLabel(a, b)
	if type(a) ~= "string" or type(b) ~= "string" then
		return false
	end
	local aMid = a:match("^[^/]*/([^/]*)/")
	local bMid = b:match("^[^/]*/([^/]*)/")
	if aMid == nil or bMid == nil then
		return false
	end
	local function isRuleset(segment)
		local folded = segment:lower()
		return folded == "normal" or folded == "pvp" or folded == "rp" or folded == "hardcore"
	end
	if isRuleset(aMid) or isRuleset(bMid) then
		return true
	end
	local function folded(segment)
		return (segment:lower():gsub("[^%w]", ""))
	end
	return folded(aMid) == folded(bMid)
end

--- The message kinds this addon build understands. A message whose
--- `type` is not one of these -- a future kind the site started sending
--- before this addon was updated -- is silently dropped by
--- Codec.inboxMessages, the same forward-compatibility rule Follow.inbox
--- already applies to a build the addon does not recognise.
--- `last_raid` (contract 3) is read by the chip's last-night line and the character-panel
--- tab's last-raid region; `build` and `ack` by the build dialog (its "from the site" rows and
--- its "Seen by the site" line); `sim_result` by the panel tab's sim region (its DPS, L4.3).
--- `loot_values` (L5.3) by the loot council helper: the player's own row and /fs loot, "(site)".
--- `raid_roster` (hub L9) by the Guild tab's Sign-ups and the Officer tab's roster and
--- readiness, through Codec.raidRosters.
Codec.MESSAGE_TYPES = { upgrade = true, weights = true, guild = true, last_raid = true, build = true, ack = true,
	loot_values = true,
	sim_result = true,
	raid_roster = true }

--- Messages of `kind` from `inbox.messages`, addressed to `key` or to no
--- one in particular, in the order the companion wrote them. Pure: never
--- reads or writes ForeverSixtyInbox itself, mirroring Follow.inbox's
--- own contract for builds. An unknown `kind` (a typo, not a message
--- from the wire) and a malformed or missing `inbox.messages` both
--- answer an empty list rather than erroring, since a spec that fires
--- this before the addon has ever synced must see "nothing waiting",
--- not a crash.
function Codec.inboxMessages(inbox, key, kind)
	local usable = {}
	if not Codec.MESSAGE_TYPES[kind] or type(inbox) ~= "table" or type(inbox.messages) ~= "table" then
		return usable
	end
	for _, message in ipairs(inbox.messages) do
		if type(message) == "table" and message.type == kind then
			local addressed = message.character
			if addressed == nil or Codec.sameCharacter(addressed, key) then
				usable[#usable + 1] = message
			end
		end
	end
	return usable
end

local function nonEmpty(value)
	return type(value) == "string" and value ~= "" and value or nil
end

--- A last_raid message's raid (contract 3, 2026-11-13): its name to print and its zone key (the
--- client's instance name, the key RaidPrep.BOSSES and MeTab.RAID_BOSSES use), each nil when the
--- message lacks it (an older companion, a report with no zone). Pure.
function Codec.lastRaidZone(message)
	if type(message) ~= "table" or message.type ~= "last_raid" then
		return nil, nil
	end
	return nonEmpty(message.zone), nonEmpty(message.zone_key)
end

--- The four answer counts and the not-signed count a raid_roster's `signups` must carry; Maybe is
--- read when the site sends it (0 from a site before it).
local ROSTER_COUNTS = { "in", "late", "bench", "out", "none" }
local ROSTER_COUNTS_OPTIONAL = { "maybe" }

local function isCount(value)
	return type(value) == "number" and value >= 0 and value == math.floor(value)
end

--- A raid_roster message as the tabs read it, or nil when it is not one this build can show:
--- { raidId, raid, title, startsAt, size, signups = { in, late, bench, maybe, out, none },
---   coming (in + late), roles = { { role, coming (Going only), late, wanted } }, jobs = { held, total },
---   members, assignments }. members and assignments are nil unless the site sent them (an
--- officer's inbox). A role or member entry that is not well formed is left out. Pure.
function Codec.readRaidRoster(message)
	if type(message) ~= "table" or message.type ~= "raid_roster" or not isCount(message.raid_id)
		or type(message.raid) ~= "string" or type(message.starts_at) ~= "string"
		or type(message.signups) ~= "table" then
		return nil
	end
	local signups = {}
	for _, key in ipairs(ROSTER_COUNTS) do
		if not isCount(message.signups[key]) then
			return nil
		end
		signups[key] = message.signups[key]
	end
	for _, key in ipairs(ROSTER_COUNTS_OPTIONAL) do
		signups[key] = isCount(message.signups[key]) and message.signups[key] or 0
	end
	local roles = {}
	for _, role in ipairs(type(message.roles) == "table" and message.roles or {}) do
		if type(role) == "table" and type(role.role) == "string" and isCount(role.coming)
			and (role.wanted == nil or isCount(role.wanted)) then
			roles[#roles + 1] = { role = role.role, coming = role.coming, wanted = role.wanted,
				late = isCount(role.late) and role.late or 0 }
		end
	end
	local jobs = message.jobs
	local out = {
		raidId = message.raid_id, raid = message.raid, title = message.title or "", startsAt = message.starts_at,
		size = isCount(message.size) and message.size or nil, signups = signups,
		coming = signups["in"] + signups.late, roles = roles,
		jobs = type(jobs) == "table" and isCount(jobs.held) and isCount(jobs.total)
			and { held = jobs.held, total = jobs.total } or nil,
	}
	if type(message.members) == "table" then
		out.members = {}
		for _, member in ipairs(message.members) do
			if type(member) == "table" and type(member.name) == "string" and type(member.answer) == "string" then
				out.members[#out.members + 1] = { name = member.name, class = member.class, answer = member.answer,
					role = member.role }
			end
		end
	end
	if type(message.assignments) == "table" then
		out.assignments = {}
		for _, job in ipairs(message.assignments) do
			if type(job) == "table" and type(job.label) == "string" and isCount(job.count) then
				local holders = {}
				for _, name in ipairs(type(job.holders) == "table" and job.holders or {}) do
					if type(name) == "string" then
						holders[#holders + 1] = name
					end
				end
				out.assignments[#out.assignments + 1] = { encounter = job.encounter, label = job.label,
					count = job.count, holders = holders }
			end
		end
	end
	return out
end

--- Every raid_roster for `key` (Codec.inboxMessages' addressing rule), read by
--- Codec.readRaidRoster and soonest first; a message it cannot read is left out. Pure.
function Codec.raidRosters(inbox, key)
	local out = {}
	for _, message in ipairs(Codec.inboxMessages(inbox, key, "raid_roster")) do
		local roster = Codec.readRaidRoster(message)
		if roster ~= nil then
			out[#out + 1] = roster
		end
	end
	table.sort(out, function(left, right)
		if left.startsAt ~= right.startsAt then
			return left.startsAt < right.startsAt
		end
		return left.raidId < right.raidId
	end)
	return out
end

--- `messages`, newest first. Codec.inboxMessages answers in the order the
--- companion wrote them into ForeverSixtyInbox.messages -- the order the
--- site appended them, oldest first, since nothing on the wire ever
--- reorders or timestamps one (companion/internal/addon.Message carries
--- no per-message time). With no timestamp to sort by, append order is
--- the only signal "newest" can mean, so reversing it is the whole rule.
--- A new table; `messages` is only read.
function Codec.newestFirst(messages)
	local reversed = {}
	for index = #messages, 1, -1 do
		reversed[#reversed + 1] = messages[index]
	end
	return reversed
end

ns.Codec = Codec
return Codec
