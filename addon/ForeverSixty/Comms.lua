-- addon/ForeverSixty/Comms.lua
-- The FS1 addon-message protocol (contract 2, docs/contracts/addon-v2.md): what players'
-- addons say to each other over the client's own addon-message channels. No network call:
-- every message travels as one client addon message on GUILD, RAID or PARTY.
--
-- encode and decode are pure and are the only part busted tests (tests/comms_spec.lua);
-- send, the rate limits and the receive path are verified in the real client. Every client
-- call goes through Theme, which degrades rather than raises on a client without it.
--
-- No message ever acts on the recipient's behalf: `push` is only handed to whoever listens
-- (after the sender's standing is checked), `snapshot?` is answered with the fields a
-- `hello` carries, and nothing is applied automatically.
local addonName, ns = ...
ns = type(ns) == "table" and ns or {}
local L = ns.L or require("Locale")
local Compat = ns.Compat or require("Compat")
local Export = ns.Export or require("Export")
local Talents = ns.Talents or require("Talents")
local Theme = ns.Theme or require("Theme")
local Follow = ns.Follow or require("Follow")
local Context = ns.Context or require("Context")
local Gear = ns.Gear or require("Gear")
local Progress = ns.Progress or require("Progress")
local Sources = ns.Sources or require("Sources")
local Score = ns.Score or require("Score")
local Prefs = ns.Prefs or require("Prefs")
local RaidPrep = ns.RaidPrep or require("RaidPrep")
local Hands = ns.Hands or require("Hands")

local Comms = {}

Comms.PREFIX, Comms.VERSION = "FS1", 1
--- The client's own limit on one addon message, in bytes.
Comms.MAX_BYTES = 255
--- Sender -> the latest hello or snapshot! fields, named, plus `time` (GetTime() seconds).
--- Read by the guild tab and the group panel; pruned after an hour.
Comms.seen = {}
--- Malformed, foreign-version and refused messages, for /fs diag.
Comms.dropped = 0
--- Errors raised while answering or handing on another player's message (a listener, or
--- building a snapshot! reply), caught so they never surface as Lua errors; for /fs diag.
Comms.failed = 0
--- The data the hello fields are read against; Options sets it at register.
Comms.data = ns.Data

--- Every kind version 1 knows, with the names of its fields in wire order.
Comms.FIELDS = {
	["hello"] = { "level", "spec", "gearGap", "buildName", "scoreDate" },
	["share"] = { "buildCode" },
	["push"] = { "buildCode", "buildName" },
	["loot?"] = { "itemId", "lootId" },
	["loot!"] = { "lootId", "value", "unit", "currentItemId", "planned" },
	["snapshot?"] = {},
	["snapshot!"] = { "level", "spec", "gearGap", "buildName", "scoreDate" },
}

--- Fields a kind may carry after its own, added inside version 1 (a reader that does not know
--- them keeps them, decode's rule). snapshot! v2: the readiness an officer reads (spec
--- 2026-11-13-addon-hub section 9): the addon's version, the raids the player is attuned to,
--- the encounter items held and the consumables carried by kind. A v1 snapshot! has none.
--- hello: the addon's version (added 2026-11-15), so a guildmate on an older one hears an update is out.
Comms.OPTIONAL = {
	["hello"] = { "addonVersion" },
	["snapshot!"] = { "addonVersion", "attuned", "encounterItems", "supplies" },
}

--- The order the supplies field lists kinds in: the raid's three supplies, then the
--- protection potions (Data.consumables' kinds).
Comms.SUPPLY_KINDS = { "flask", "elixir", "food", "fire_protection", "frost_protection",
	"nature_protection", "shadow_protection", "arcane_protection" }

--- The attunements a snapshot! reports, by the site's zone key: done when any of the quests is
--- flagged complete or any of the items is held (RaidPrep's own lists).
Comms.ATTUNEMENTS = {
	{ zone = "raid:onyxias-lair", quests = RaidPrep.ATTUNEMENT_QUESTS, items = RaidPrep.ATTUNEMENT_ITEMS },
}

--- "-" in a readiness field: this client could not read it (no API), never "none".
Comms.UNKNOWN = "-"

--- The channels each kind may go out on. snapshot? and snapshot! go on GUILD for the guild
--- tab and on RAID or PARTY for the group panel; a raid leader's push goes on the group.
Comms.CHANNELS = {
	["hello"] = { GUILD = true },
	["share"] = { GUILD = true },
	["push"] = { GUILD = true, RAID = true, PARTY = true },
	["loot?"] = { RAID = true, PARTY = true },
	["loot!"] = { RAID = true, PARTY = true },
	["snapshot?"] = { GUILD = true, RAID = true, PARTY = true },
	["snapshot!"] = { GUILD = true, RAID = true, PARTY = true },
}

--- Seconds between two sends of a kind on one channel. hello's limit is also the least time
--- between two hellos taken from one sender. snapshot! is sent automatically in answer to
--- anyone's snapshot?, so it is held to a pace too, or a question could make it flood.
--- push's is a receive-side limit only: one chat line per sender per code in that many seconds (an
--- officer pushing several builds in a row is not held to it on the way out).
Comms.LIMITS = { ["hello"] = 60, ["snapshot!"] = 10, ["push"] = 60 }
--- How long a loot? stays open for a loot! reply.
Comms.LOOT_WINDOW = 30
--- How long a sender stays in Comms.seen after their last hello or snapshot!.
Comms.SEEN_FOR = 3600

-- Field checks ----------------------------------------------------------------------------

local function digits(value)
	return value:match("^%d+$") ~= nil
end

local function nonEmpty(value)
	return value ~= ""
end

local function anything()
	return true
end

local function buildCode(value)
	return value:sub(1, 5) == "FSB1:" and #value > 5
end

local function scoreDate(value)
	if value == "-" then
		return true
	end
	local month, day = value:match("^%d%d%d%d%-(%d%d)%-(%d%d)$")
	month, day = tonumber(month), tonumber(day)
	return month ~= nil and month >= 1 and month <= 12 and day >= 1 and day <= 31
end

local function number(value)
	return value:match("^%-?%d+%.?%d*$") ~= nil
end

local function lootUnit(value)
	return value == "dps" or value == "score"
end

local function flag(value)
	return value == "0" or value == "1"
end

local PROFILE = { digits, nonEmpty, digits, anything, scoreDate }

--- What each field of each kind must look like for the message to be read at all, so a
--- listener never meets a level of "twenty" or a unit it cannot show.
local CHECKS = {
	["hello"] = PROFILE,
	["share"] = { buildCode },
	["push"] = { buildCode, anything },
	["loot?"] = { digits, nonEmpty },
	["loot!"] = { nonEmpty, number, lootUnit, digits, flag },
	["snapshot?"] = {},
	["snapshot!"] = PROFILE,
}

-- Encode and decode -----------------------------------------------------------------------

local ESCAPES = { ["%"] = "%25", ["|"] = "%7C", ["\n"] = "%0A" }
local UNESCAPES = { ["25"] = "%", ["7C"] = "|", ["7c"] = "|", ["0A"] = "\n", ["0a"] = "\n" }

local function escape(value)
	return (value:gsub("[%%|\n]", ESCAPES))
end

local function unescape(value)
	return (value:gsub("%%(%x%x)", UNESCAPES))
end

--- One field as wire text: whole numbers without a decimal point (Lua 5.4 writes 14.0 as
--- "14.0"), other numbers as Lua writes them, true/false as 1/0, anything else as a string.
local function fieldText(value)
	if type(value) == "number" then
		if value == math.floor(value) and math.abs(value) < 2 ^ 53 then
			return string.format("%d", value)
		end
		return tostring(value)
	end
	if type(value) == "boolean" then
		return value and "1" or "0"
	end
	return tostring(value)
end

--- "1|hello|20|warrior-arms|14|Arms leveling|2026-11-04" from a kind and its fields in wire
--- order. Each field is percent-encoded ("|" as %7C, newline as %0A, "%" as %25). Nil and a
--- reason for an unknown kind, a missing field, a field carrying a carriage return or a NUL
--- (which decode refuses), or a payload over the client's 255 bytes: a message is never split.
function Comms.encode(kind, fields)
	local names = Comms.FIELDS[kind]
	if names == nil then
		return nil, "unknown kind"
	end
	fields = fields or {}
	local parts = { tostring(Comms.VERSION), kind }
	local optional = Comms.OPTIONAL[kind] or {}
	for index = 1, #names + #optional do
		local name = names[index] or optional[index - #names]
		if fields[index] == nil then
			if index <= #names then
				return nil, "missing field " .. name
			end
			break
		end
		local value = fieldText(fields[index])
		if value:find("[%z\r]") then
			return nil, "control character in " .. name
		end
		parts[#parts + 1] = escape(value)
	end
	local text = table.concat(parts, "|")
	if #text > Comms.MAX_BYTES then
		return nil, "too long"
	end
	return text
end

local function drop()
	Comms.dropped = Comms.dropped + 1
	return nil
end

--- { version, kind, fields = { ... } } from wire text: fields are plain strings in wire
--- order, unescaped. Nil, counted in Comms.dropped, for another version, an unknown kind,
--- too few fields, a field its kind cannot carry, or anything that is not one client
--- message. Fields after the kind's own are kept: a writer may add fields inside a version.
function Comms.decode(text)
	if type(text) ~= "string" or #text > Comms.MAX_BYTES or text:find("[%z\r\n]") then
		return drop()
	end
	local parts = {}
	for part in (text .. "|"):gmatch("([^|]*)|") do
		parts[#parts + 1] = part
	end
	if #parts < 2 or not digits(parts[1]) or tonumber(parts[1]) ~= Comms.VERSION then
		return drop()
	end
	local kind = parts[2]
	local checks = CHECKS[kind]
	if checks == nil then
		return drop()
	end
	local fields = {}
	for index = 3, #parts do
		fields[#fields + 1] = unescape(parts[index])
	end
	if #fields < #checks then
		return drop()
	end
	for index, check in ipairs(checks) do
		if not check(fields[index]) then
			return drop()
		end
	end
	return { version = Comms.VERSION, kind = kind, fields = fields }
end

--- The decoded fields with their contract names beside the positions, so a listener may
--- read fields.level or fields[1].
function Comms.named(kind, fields)
	local out = {}
	for index, value in ipairs(fields) do
		out[index] = value
	end
	local names = Comms.FIELDS[kind] or {}
	for index, name in ipairs(names) do
		out[name] = fields[index]
	end
	for index, name in ipairs(Comms.OPTIONAL[kind] or {}) do
		out[name] = fields[#names + index]
	end
	return out
end

-- Readiness (snapshot! v2) ---------------------------------------------------------------

--- "flask:2,food:20" from { flask = 2, food = 20 }, kinds in SUPPLY_KINDS' order, none at 0;
--- "-" for nil (this client could not read its bags).
function Comms.encodeSupplies(counts)
	if counts == nil then
		return Comms.UNKNOWN
	end
	local parts = {}
	for _, kind in ipairs(Comms.SUPPLY_KINDS) do
		local count = tonumber(counts[kind])
		if count ~= nil and count > 0 then
			parts[#parts + 1] = kind .. ":" .. string.format("%d", count)
		end
	end
	return table.concat(parts, ",")
end

--- { flask = 2, food = 20 } from a supplies field; nil for "-" or anything malformed. A kind
--- this build does not know is kept, so a later writer's kind is not lost.
function Comms.decodeSupplies(text)
	if type(text) ~= "string" or text == Comms.UNKNOWN then
		return nil
	end
	local counts = {}
	for part in text:gmatch("[^,]+") do
		local kind, count = part:match("^([%w_]+):(%d+)$")
		if kind == nil then
			return nil
		end
		counts[kind] = tonumber(count)
	end
	return counts
end

--- A comma list as a set; nil for "-" (not read).
local function listSet(text, asNumbers)
	if type(text) ~= "string" or text == Comms.UNKNOWN then
		return nil
	end
	local set = {}
	for part in text:gmatch("[^,]+") do
		set[asNumbers and tonumber(part) or part] = true
	end
	return set
end

--- A set's keys, sorted, comma joined.
local function setText(set)
	if set == nil then
		return Comms.UNKNOWN
	end
	local keys = {}
	for key in pairs(set) do
		keys[#keys + 1] = key
	end
	table.sort(keys, function(left, right)
		return tostring(left) < tostring(right)
	end)
	for index, key in ipairs(keys) do
		keys[index] = tostring(key)
	end
	return table.concat(keys, ",")
end

--- A snapshot!'s readiness from its named fields: { addonVersion, attuned = set of zone keys,
--- encounterItems = set of item ids, supplies = { kind = count } }, each nil when the sender
--- could not read it; nil for a v1 snapshot! (no addonVersion). Pure.
function Comms.readiness(named)
	local version = type(named) == "table" and named.addonVersion or nil
	if type(version) ~= "string" or version == "" then
		return nil
	end
	return {
		addonVersion = version ~= Comms.UNKNOWN and version or nil,
		attuned = listSet(named.attuned, false),
		encounterItems = listSet(named.encounterItems, true),
		supplies = Comms.decodeSupplies(named.supplies),
	}
end

--- Counts by kind of the consumable stacks that the catalogue (Data.consumables) names: the one
--- counter the Guild tab's prep reads too (RaidPrep.kindCounts). Pure.
Comms.supplyCounts = RaidPrep.kindCounts

--- The zone keys of Comms.ATTUNEMENTS the player has: any quest done (RaidPrep.quests'
--- { { questId, done } }) or any item held (RaidPrep.held's { { itemId, held } }). nil when
--- neither could be read. Pure.
function Comms.attunedZones(quests, held)
	if quests == nil and held == nil then
		return nil
	end
	local done, have = {}, {}
	for _, quest in ipairs(quests or {}) do
		done[quest.questId] = quest.done
	end
	for _, item in ipairs(held or {}) do
		have[item.itemId] = item.held
	end
	local zones = {}
	for _, attunement in ipairs(Comms.ATTUNEMENTS) do
		for _, id in ipairs(attunement.quests) do
			zones[attunement.zone] = zones[attunement.zone] or done[id] == true
		end
		for _, id in ipairs(attunement.items) do
			zones[attunement.zone] = zones[attunement.zone] or have[id] == true
		end
		if not zones[attunement.zone] then
			zones[attunement.zone] = nil
		end
	end
	return zones
end

--- Every item an encounter asks a player to carry (Data.encounterNeeds[*].item), sorted.
function Comms.encounterItems(data)
	local ids, seen = {}, {}
	for _, needs in pairs(type(data) == "table" and data.encounterNeeds or {}) do
		local id = type(needs) == "table" and needs.item or nil
		if type(id) == "number" and not seen[id] then
			seen[id] = true
			ids[#ids + 1] = id
		end
	end
	table.sort(ids)
	return ids
end

--- The addon's own version from its TOC, else "-".
function Comms.addonVersion()
	local read = (C_AddOns and C_AddOns.GetAddOnMetadata) or GetAddOnMetadata
	if type(read) ~= "function" then
		return Comms.UNKNOWN
	end
	local ok, version = pcall(read, addonName or "ForeverSixty", "Version")
	return ok and type(version) == "string" and version ~= "" and version or Comms.UNKNOWN
end

--- The snapshot! v2 fields, read now: version, attuned zones, encounter items held, supplies.
function Comms.readinessFields()
	local data = Comms.data or ns.Data
	local container = { size = Export.containerSize, link = Export.containerLink }
	local bags = Export.CARRIED_BAGS
	local attunementItems = {}
	for _, attunement in ipairs(Comms.ATTUNEMENTS) do
		for _, id in ipairs(attunement.items) do
			attunementItems[#attunementItems + 1] = id
		end
	end
	local held = RaidPrep.held(Comms.encounterItems(data), bags, container)
	local items
	if held ~= nil then
		items = {}
		for _, item in ipairs(held) do
			items[item.itemId] = item.held or nil
		end
	end
	local catalogue = type(data) == "table" and data.consumables or nil
	return {
		Comms.addonVersion(),
		setText(Comms.attunedZones(RaidPrep.quests(), RaidPrep.held(attunementItems, bags, container))),
		setText(items),
		Comms.encodeSupplies(Comms.supplyCounts(RaidPrep.supplies(bags, container), catalogue)),
	}
end

-- Sending ---------------------------------------------------------------------------------

local lastSent = {}
local lastHelloFrom = {}
local lastPushFrom = {}
local openLoot = {}
local handlers = {}

--- Forget every timer, listener and sender. Specs only.
function Comms.reset()
	lastSent, lastHelloFrom, lastPushFrom, openLoot, handlers = {}, {}, {}, {}, {}
	Comms.seen, Comms.dropped, Comms.failed, Comms.failureNoted, Comms.updateNoticed = {}, 0, 0, nil, false
end

--- Seconds left before `kind` may go out on `channel` again, or nil when it may go now.
local function waitFor(kind, channel, now)
	-- push's limit is the receiver's (onEvent): sending several builds in a row is the officer's right.
	local limit = kind ~= "push" and Comms.LIMITS[kind] or nil
	local last = lastSent[kind .. "@" .. channel]
	if limit ~= nil and last ~= nil and now - last < limit then
		return math.ceil(limit - (now - last))
	end
	return nil
end

local function lootOpen(lootId, now)
	local at = openLoot[lootId]
	return at ~= nil and now - at <= Comms.LOOT_WINDOW
end

--- Send one message on "GUILD", "RAID" or "PARTY". True when the client took it; otherwise
--- false and a sentence a player can read: the rate limit, a channel the kind does not go
--- on, a hello or snapshot! while "Share my build with my guild" is off, not in a guild, too
--- long, a loot! with no open loot? to answer, or a client that cannot send addon messages.
function Comms.send(kind, fields, channel)
	local allowed = Comms.CHANNELS[kind]
	if allowed == nil then
		return false, L.commsUnknownKind
	end
	-- "Share my build with my guild" off: no hello and no snapshot answer, on any channel.
	if (kind == "hello" or kind == "snapshot!") and not Comms.sharing() then
		return false, L.commsSharingOff
	end
	if not allowed[channel] then
		return false, string.format(L.commsWrongChannel, tostring(channel))
	end
	if channel == "GUILD" and Theme.inGuild() == false then
		return false, L.commsNoGuild
	end
	local now = Theme.now()
	local wait = waitFor(kind, channel, now)
	if wait ~= nil then
		return false, string.format(L.commsWait, wait)
	end
	fields = fields or {}
	if kind == "loot!" and not lootOpen(fieldText(fields[1]), now) then
		return false, L.commsNoLootRequest
	end
	local text = Comms.encode(kind, fields)
	if text == nil then
		return false, L.commsTooLong
	end
	if not Theme.sendAddonMessage(Comms.PREFIX, text, channel) then
		return false, L.commsNoApi
	end
	lastSent[kind .. "@" .. channel] = now
	if kind == "loot?" then
		openLoot[fieldText(fields[2])] = now
	end
	return true
end

--- Listen for a kind: handler(fields, sender, channel), with fields as Comms.named gives them.
function Comms.on(kind, handler)
	handlers[kind] = handlers[kind] or {}
	table.insert(handlers[kind], handler)
end

--- One UTF-8 character off the end: a lead byte goes with its continuation bytes.
local function shorten(name)
	return (name:gsub("[%z\1-\127\192-\255][\128-\191]*$", ""))
end

--- The player's hello (and snapshot!) fields: level, spec, gear gap, build name, score date.
--- The spec is Comms.ownSpec's (the one the guild tab's own row shows) and the gear gap
--- Comms.gearGap's in it, so a guildmate reads the number the player's own row does. Contract 2
--- makes the gap an integer, so with nothing to score (no weights, no slot's target the client
--- could price) it goes as 0 (L5.1 fix round 2: a v1 receiver drops a hello whose gap is not
--- digits). The score date is the Forever Score record's as_of, or "-" with none.
function Comms.helloFields()
	local data = Comms.data or ns.Data
	local build = Follow.build
	local classSlug = Talents.playerClassSlug()
	local ranks = data ~= nil and Talents.readRanks(data) or {}
	local spec = data ~= nil and Comms.ownSpec(data, build, classSlug, ranks) or nil
	local gap = Comms.gearGap(data, spec) or 0
	local record = Score.forCharacter(Compat.playerName() or "")
	local asOf = record ~= nil and type(record.as_of) == "string" and record.as_of or "-"
	local fields = { Compat.playerLevel() or 0, spec or "-", gap, build ~= nil and build.name or "", asOf }
	-- A build name that would take the message past 255 bytes is shortened, never split.
	while Comms.encode("hello", fields) == nil and fields[4] ~= "" do
		fields[4] = shorten(fields[4])
	end
	return fields
end

--- The tree an active build is for, as a spec slug: the build's own `spec` (a data default
--- carries one), else the class tree its plan spends the most points in ("hunter-marksmanship"
--- for a Marksmanship plan, whatever is spent so far); nil when neither says.
function Comms.buildSpec(data, build)
	return Follow.buildSpec(data, build)
end

--- The player's spec as the guild sees it: the active build's (Comms.buildSpec), else the
--- talents' leading tree (Gear.specOf, the chip's); nil without either. The hello names it,
--- the gear gap is measured in it, and the guild tab's own row shows it (L5.1 fix round 2: the
--- unit word comes from the spec the row shows).
function Comms.ownSpec(data, build, classSlug, ranks)
	local spec = Comms.buildSpec(data, build)
	if spec ~= nil then
		return spec
	end
	if classSlug == nil or type(data) ~= "table" or type(data.classes) ~= "table"
		or type(data.classes[classSlug]) ~= "table" then
		return nil
	end
	local ok, talentSpec = pcall(Gear.specOf, data, classSlug, ranks or {})
	return ok and talentSpec or nil
end

--- The player's gear gap in `spec` (L5.1 fix round 3: it follows the tooltip's targets). Every
--- slot's one target is Progress.slotTargets': the band's pick (fix round 4: a build's gear list
--- is the equipment at export, never a target, so a default build, a saved build or no build at
--- all are measured alike), priced and scored exactly as the item tooltip's Next line prints it
--- (the client's stats, else Data.bisDps for a weapon; Gear.currentWeights at the character's
--- level with its weapon term; Progress.roundedGain).
--- Answers the biggest slot gain rounded half-up to a whole number for the wire, except that a
--- gain between 0 and 0.5 is 1 (never "on plan" while behind), and its unit: "dps" with a DPS
--- per point ("hps" for a healer's), else "pts"; 0 when every scored slot is on plan or ahead. nil when no
--- slot could be
--- scored: no data or spec, no weights for `spec`, or every target unscored (a pick the client
--- has not cached). `equipped` (Gear.readEquipped's), `level` (the client's) and `faction`
--- (Compat.playerFaction's) may be given. (L3.7 item 43: the two parameters nothing read, `build`
--- and `ranks`, are gone; the spec carries the tree and the targets read no build.)
function Comms.gearGap(data, spec, equipped, level, faction)
	local plan = Comms.ownPlan(data, spec, equipped, level, faction)
	if plan == nil then
		return nil
	end
	return plan.gap, plan.unit
end

--- The player's own gear plan in `spec` (Progress.gearPlan: the gap, its unit, the weakest slot),
--- read on this client: the equipment worn (Gear.readEquipped, enchants netted), the weights the
--- companion's sim sent this character else the shipped ones (Gear.currentWeights) at the
--- character's level, the faction's band. Comms.gearGap's figure, and the group panel's own row
--- (L5.2), which also names the weakest slot. nil when nothing can be scored.
function Comms.ownPlan(data, spec, equipped, level, faction)
	if type(data) ~= "table" or spec == nil then
		return nil
	end
	level = level or Compat.playerLevel()
	local current = Hands.playerWeights(data, spec, ForeverSixtyInbox, Export.characterKey(), level)
	if type(current) ~= "table" or type(current.weights) ~= "table" then
		return nil
	end
	-- The item tooltip reads the same targets (Progress.targetFor) in the talents' spec (Gear.specOf,
	-- as Chip.scoredUpgrades does); the gap is in Comms.ownSpec's, the build's own, the spec the
	-- guild row shows and the hello names. The two agree whenever the talents lead in the build's tree.
	local tooltip = ns.ItemTooltip
	-- The BiS is the shown style's own bands where it has them (Context.bisSpec); the weights stay the spec's.
	local bisSpec = Context.bisSpec(data, spec, { level = level })
	local plan = Progress.gearPlan(data, bisSpec, level, faction or Compat.playerFaction(),
		equipped or Gear.readEquipped(), current, tooltip ~= nil and tooltip.isMissing or nil, Sources.ALL)
	if plan ~= nil then
		plan.current = current
	end
	return plan
end

--- The unit a guildmate's gear gap is in (L3.7 item 45: no protocol bump, the hello sends the
--- integer alone): inferred from the sender's spec role in the data's spec table
--- (Data.dpsPerPoint): a healer spec (`healing`) reads "hps" (contract 3: a healer's "dps" is
--- healing per second, as Progress.gearPlan says it for the sender), every other spec the data
--- knows "dps"; a spec with no row, or none ("-"), reads "pts". `level` is no longer read.
function Comms.gapUnit(data, spec, level) -- luacheck: ignore 212/level
	local row = type(data) == "table" and type(data.dpsPerPoint) == "table" and spec ~= nil and spec ~= "-"
		and data.dpsPerPoint[spec] or nil
	if type(row) ~= "table" then
		return "pts"
	end
	return row.healing == true and "hps" or "dps"
end

--- Whether "Share my build with my guild" is on: off, no hello goes and no snapshot
--- request is answered.
function Comms.sharing()
	return Prefs.flag("broadcast") ~= false
end

--- The hello as sent: the hello fields, then the addon's version (Comms.OPTIONAL). A build name
--- that would take the message past 255 bytes is shortened, never split.
function Comms.helloMessageFields()
	local fields = Comms.helloFields()
	fields[#fields + 1] = Comms.addonVersion()
	while Comms.encode("hello", fields) == nil and fields[4] ~= "" do
		fields[4] = shorten(fields[4])
	end
	return fields
end

--- Say hello on GUILD: at login and when the talents change, at most once a minute.
--- True when sent, else false and why (the switch first: off sends nothing).
function Comms.hello()
	if not Comms.sharing() then
		return false, L.commsSharingOff
	end
	return Comms.send("hello", Comms.helloMessageFields(), "GUILD")
end

-- The update notice ------------------------------------------------------------------------

--- A version's numbers ("2.0.56" -> { 2, 0, 56 }), or nil for anything else ("-", "2.0.56-beta"). Pure.
local function versionParts(version)
	if type(version) ~= "string" or not version:match("^%d+[%.%d]*$") or version:find("%.%.") then
		return nil
	end
	local parts = {}
	for part in version:gmatch("%d+") do
		parts[#parts + 1] = tonumber(part)
	end
	return parts
end

--- Whether `theirs` is a later version than `mine`, part by part ("2.0.10" after "2.0.9"); false
--- when either is not a plain version. Pure.
function Comms.isNewerVersion(theirs, mine)
	local a, b = versionParts(theirs), versionParts(mine)
	if a == nil or b == nil then
		return false
	end
	for index = 1, math.max(#a, #b) do
		local left, right = a[index] or 0, b[index] or 0
		if left ~= right then
			return left > right
		end
	end
	return false
end

--- Set once the update line has been said: one line per session, whoever else is newer later.
Comms.updateNoticed = false

--- One quiet chat line the first time a guildmate's hello or snapshot! carries a later version
--- than this addon's own (`mine`, Comms.addonVersion by default). True when it was said.
function Comms.noticeNewerVersion(theirs, mine)
	mine = mine or Comms.addonVersion()
	if Comms.updateNoticed or not Comms.isNewerVersion(theirs, mine) then
		return false
	end
	Comms.updateNoticed = true
	Theme.say(string.format(L.commsUpdateAvailable, theirs, mine))
	return true
end

-- Receiving -------------------------------------------------------------------------------

--- "Name-Realm" as name and realm; a sender with no realm is all name.
local function senderParts(sender)
	local name, realm = sender:match("^(.-)%-([^%-]+)$")
	if name == nil or name == "" then
		return sender, nil
	end
	return name, realm
end

local function isSelf(sender)
	local name, realm = senderParts(sender)
	local short, ownRealm = Theme.playerNameRealm()
	if realm ~= nil and ownRealm ~= nil and realm ~= ownRealm then
		return false
	end
	return name == short or name == Compat.playerName()
end

--- The name a unit API takes for a sender: the bare name on the player's own realm.
local function unitOf(sender)
	local name, realm = senderParts(sender)
	local _, ownRealm = Theme.playerNameRealm()
	if realm == nil or realm == ownRealm then
		return name
	end
	return sender
end

--- Whether a push from `sender` may be heard: an officer of this player's guild (a rank that passes
--- the hub's one officer gate, Hub.officerRank) or the group's leader, as this client sees them.
function Comms.mayPush(sender)
	local unit = unitOf(sender)
	-- The hub loads after this file: reached at call time.
	local Hub = ns.Hub or require("Hub")
	if Hub.officerRank(Theme.guildRankOf(sender, unit)) then
		return true
	end
	return Theme.isGroupLeader(unit)
end

--- Forget senders not heard from for an hour.
function Comms.prune(now)
	now = now or Theme.now()
	for sender, entry in pairs(Comms.seen) do
		if now - entry.time > Comms.SEEN_FOR then
			Comms.seen[sender] = nil
		end
	end
end

--- A hello keeps the readiness the sender's last snapshot! gave (with its own time); a
--- snapshot! v2 replaces it.
local function remember(sender, named, channel, now, kind)
	local before = Comms.seen[sender]
	local readiness = kind == "snapshot!" and Comms.readiness(named) or nil
	Comms.seen[sender] = {
		level = tonumber(named.level), spec = named.spec, gearGap = tonumber(named.gearGap),
		buildName = named.buildName, scoreDate = named.scoreDate, channel = channel, time = now,
		readiness = readiness or (before ~= nil and before.readiness or nil),
		readinessTime = readiness ~= nil and now or (before ~= nil and before.readinessTime or nil),
	}
	Comms.prune(now)
end

--- Run `action` so that an error in it is counted, and the first one written to /fs diag,
--- instead of becoming a Lua error caused by someone else's message.
local function protect(action, ...)
	local ok, err = pcall(action, ...)
	if not ok then
		Comms.failed = Comms.failed + 1
		if not Comms.failureNoted then
			Comms.failureNoted = true
			Theme.note(string.format(L.diagCommsFailed, tostring(err)))
		end
	end
	return ok
end

--- The snapshot! fields: the hello's, then the readiness (Comms.readinessFields). A build name
--- that would take the message past 255 bytes is shortened, never split.
function Comms.snapshotFields()
	local fields = Comms.helloFields()
	for _, value in ipairs(Comms.readinessFields()) do
		fields[#fields + 1] = value
	end
	while Comms.encode("snapshot!", fields) == nil and fields[4] ~= "" do
		fields[4] = shorten(fields[4])
	end
	return fields
end

local function answerSnapshot(channel)
	if not Comms.sharing() then
		return
	end
	Comms.send("snapshot!", Comms.snapshotFields(), channel)
end

--- CHAT_MSG_ADDON. Anything not FS1, unreadable, from this player, or refused by its kind's
--- rule is ignored (a refusal counted in Comms.dropped); the rest goes to its listeners.
--- True when the message was taken.
function Comms.onEvent(prefix, text, channel, sender)
	if prefix ~= Comms.PREFIX or type(sender) ~= "string" or sender == "" then
		return false
	end
	local message = Comms.decode(text)
	if message == nil or isSelf(sender) then
		return false
	end
	local kind, now = message.kind, Theme.now()
	local named = Comms.named(kind, message.fields)
	if kind == "hello" then
		local last = lastHelloFrom[sender]
		if last ~= nil and now - last < Comms.LIMITS.hello then
			drop()
			return false
		end
		lastHelloFrom[sender] = now
		remember(sender, named, channel, now, kind)
		protect(Comms.noticeNewerVersion, named.addonVersion)
	elseif kind == "snapshot!" then
		remember(sender, named, channel, now, kind)
		protect(Comms.noticeNewerVersion, named.addonVersion)
	elseif kind == "snapshot?" then
		-- The limit is checked first, so a refused reply never reads talents, gear or score.
		if Comms.CHANNELS["snapshot!"][channel] and waitFor("snapshot!", channel, now) == nil then
			protect(answerSnapshot, channel)
		end
	elseif kind == "push" then
		if not Comms.mayPush(sender) then
			drop()
			return false
		end
		-- One chat line per sender per code: the same push again inside the limit is not heard.
		local pushKey = sender .. "|" .. tostring(named.buildCode)
		local lastPush = lastPushFrom[pushKey]
		if lastPush ~= nil and now - lastPush < Comms.LIMITS.push then
			drop()
			return false
		end
		lastPushFrom[pushKey] = now
	elseif kind == "loot?" then
		openLoot[named.lootId] = now
	elseif kind == "loot!" then
		if not lootOpen(named.lootId, now) then
			drop()
			return false
		end
	end
	for _, handler in ipairs(handlers[kind] or {}) do
		protect(handler, named, sender, channel)
	end
	return true
end

--- /fs seen: one line per sender, the most recent first.
function Comms.seenLines()
	local now = Theme.now()
	Comms.prune(now)
	local senders = {}
	for sender in pairs(Comms.seen) do
		senders[#senders + 1] = sender
	end
	if #senders == 0 then
		return { L.commsSeenNone }
	end
	table.sort(senders, function(left, right)
		return Comms.seen[left].time > Comms.seen[right].time
	end)
	local lines = {}
	for _, sender in ipairs(senders) do
		local entry = Comms.seen[sender]
		local asOf = Compat.shortDate(entry.scoreDate)
		local specName = Talents.titleCase(entry.spec)
		lines[#lines + 1] = string.format(L.commsSeenLine, sender, entry.level or 0, specName,
			entry.gearGap or 0,
			(entry.buildName ~= nil and entry.buildName ~= "") and entry.buildName or L.commsSeenNoBuild,
			asOf ~= nil and string.format(L.scoreAsOf, asOf) or L.commsSeenNoScore,
			math.floor((now - entry.time) / 60))
	end
	return lines
end

--- A realm with its spaces and hyphens gone, the form addon-message senders carry.
local function compactRealm(realm)
	return ((realm or ""):gsub("[%s%-]", ""))
end

--- The Comms.seen entry for a player: a sender on the same realm whose name is the player's
--- full name, or their first name alone (a client with last names may send either), heard
--- within Comms.SEEN_FOR of `now`. `realm` nil is this client's own (`ownRealm`). Pure.
function Comms.liveEntry(seen, fullName, firstName, realm, ownRealm, now)
	local wanted = compactRealm(realm or ownRealm)
	for sender, entry in pairs(seen or {}) do
		local name, senderRealm = sender:match("^(.-)%-([^%-]+)$")
		if name == nil or name == "" then
			name, senderRealm = sender, nil
		end
		local sameRealm = compactRealm(senderRealm or ownRealm) == wanted
		local sameName = name == fullName or (firstName ~= nil and name == firstName)
		if sameRealm and sameName and type(entry) == "table" and type(entry.time) == "number"
			and now - entry.time <= Comms.SEEN_FOR then
			return entry
		end
	end
	return nil
end

ns.Comms = Comms
return Comms
