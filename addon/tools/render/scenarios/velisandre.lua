-- addon/tools/render/scenarios/velisandre.lua
-- The boards' one evening (design/mocks/addon/dark-ledger): Velisandre, a level 60 Night Elf Hunter and an
-- officer of Thornwake Company, with Beast Mastery's raid talents. Molten Core was Tuesday 15 December; Onyxia's
-- Lair is Wednesday 16 December at 20:00, 3 h 12 min from now. Every scenario builds its client from here,
-- in the message shapes the companion writes (the specs' own) and with real item ids from the data build.
local V = {}

V.NAME = "Velisandre"
V.REALM = "Forever"
V.GUILD = "Thornwake Company"
--- Onyxia's start, and now: 3 h 12 min before it (the harness runs with TZ=UTC, so 20:00 reads 20:00).
V.ONYXIA = "2026-12-16T20:00:00Z"
V.MOLTEN_CORE = "2026-12-20T19:30:00Z"
V.MOLTEN_CORE_2 = "2026-12-22T19:30:00Z"
V.CLOCK = os.time({ year = 2026, month = 12, day = 16, hour = 16, min = 48, sec = 0 })

--- The items the boards name, by id (world.mjs's data build).
V.ITEMS = {
	helm = 252605, pendant = 22340, pauldrons = 271955, cape = 13340, chest = 252483, bracers = 13211,
	glaive = 250619, bow = 17069, eaglehorn = 13023, gloves = 867, girdle = 22232, legs = 22748, greaves = 13967, band = 19325,
	signet = 272408, breadth = 13965, heart = 22321, amulet = 16309, devilsaur = 15063, justice = 11815,
}

--- What she wears, by inventory slot id.
V.EQUIPPED = {
	[1] = V.ITEMS.helm, [2] = V.ITEMS.pendant, [3] = V.ITEMS.pauldrons, [15] = V.ITEMS.cape, [5] = V.ITEMS.chest,
	[9] = V.ITEMS.bracers, [10] = V.ITEMS.devilsaur, [6] = V.ITEMS.girdle, [7] = V.ITEMS.legs, [8] = V.ITEMS.greaves,
	[11] = V.ITEMS.band, [12] = V.ITEMS.signet, [13] = V.ITEMS.breadth, [14] = V.ITEMS.heart, [16] = V.ITEMS.glaive,
	[18] = V.ITEMS.eaglehorn,
}

local function boss(name, percentile, loss, seconds, deaths, missed, followed)
	return { name = name, percentile = percentile, biggest_loss = loss, loss_seconds = seconds, deaths = deaths or 0,
		consumables_missed = missed or {}, followed = followed }
end

V.LAST_RAID = { type = "last_raid", report_id = "r_8f2a1c", date = "2026-12-15", raid = "Molten Core",
	bosses_total = 10, bosses = {
		boss("Lucifron", 71, "downtime", 18, 0, { "flask" }, 0.82),
		boss("Magmadar", 64, "downtime", 24, 0, { "flask" }, 0.78),
		boss("Gehennas", 83, "low output", 0, 0, {}, 0.91),
		boss("Garr", 58, "downtime", 31, 0, {}, 0.74),
		boss("Baron Geddon", 77, "dead early", 42, 1, {}, 0.88),
		boss("Shazzrah", 88, "downtime", 4, 0, {}, 0.93),
		boss("Sulfuron Harbinger", 69, "downtime", 15, 0, {}, 0.80),
		boss("Golemagg", 92, "standing in fire", 0, 0, {}, 0.95),
	} }

V.SIM = { type = "sim_result", dps = 950.6, error = 0.5, generated_at = "2026-12-14T20:55:00Z",
	slots = { { slot = "ranged", item_id = V.ITEMS.bow, delta = 21.1 }, { slot = "waist", item_id = V.ITEMS.girdle, delta = 3.4 },
		{ slot = "finger1", item_id = V.ITEMS.signet, delta = 3.2 }, { slot = "main_hand", item_id = V.ITEMS.glaive, delta = 2.7 },
		{ slot = "back", item_id = V.ITEMS.cape, delta = 2.6 }, { slot = "feet", item_id = V.ITEMS.greaves, delta = 2.4 },
		{ slot = "neck", item_id = V.ITEMS.pendant, delta = 1.9 }, { slot = "hands", item_id = V.ITEMS.gloves, delta = 1.6 } } }

V.SCORE = { type = "own_score", score = 1184, tier = "rare", as_of = "2026-12-16", fights = 22, gear = 410,
	experience = 380, parses = 228, attendance = 120, discipline = 46 }

function V.signup(answer, extra)
	local message = { type = "raid_signup", raid_id = 42, raid = "Onyxia's Lair", title = "Onyxia",
		starts_at = V.ONYXIA, answer = answer or "none" }
	for key, value in pairs(extra or {}) do
		message[key] = value
	end
	return message
end

V.JOB = { type = "raid_assignment", raid_id = 42, raid = "Onyxia's Lair", title = "Onyxia", starts_at = V.ONYXIA,
	encounter = "Onyxia", slot = "whelps", label = "Phase 2 ranged, west side",
	purpose = "Fire on the whelps from the west wall when she lifts off.", partners = { "Mirelle" } }

--- The raid's sign-ups as the site counts them, with the members the officer roster reads.
V.MEMBERS = {
	{ name = "Brannoc", class = "warrior", answer = "in", role = "tank" },
	{ name = "Ysolde", class = "priest", answer = "in", role = "healer" },
	{ name = "Torvald", class = "warrior", answer = "in", role = "tank" },
	{ name = "Kethra", class = "rogue", answer = "in", role = "melee" },
	{ name = "Mirelle", class = "mage", answer = "in", role = "ranged" },
	{ name = "Nessaly", class = "mage", answer = "in", role = "ranged" },
	{ name = "Velisandre", class = "hunter", answer = "in", role = "ranged" },
	{ name = "Tamsin", class = "paladin", answer = "in", role = "healer" },
	{ name = "Holbrand", class = "paladin", answer = "in", role = "healer" },
	{ name = "Orwen", class = "priest", answer = "in", role = "healer" },
	{ name = "Saffa", class = "druid", answer = "in", role = "melee" },
	{ name = "Dravik", class = "warlock", answer = "late", role = "ranged" },
	{ name = "Ilvar", class = "hunter", answer = "bench", role = "ranged" },
	{ name = "Quenna", class = "shaman", answer = "bench", role = "healer" },
	{ name = "Garrow", class = "hunter", answer = "out", role = "ranged" },
}

V.ROSTER_MESSAGE = { type = "raid_roster", raid_id = 42, raid = "Onyxia's Lair", title = "Onyxia",
	starts_at = V.ONYXIA, size = 40, signups = { ["in"] = 11, late = 1, bench = 2, out = 1, none = 16 },
	roles = { { role = "tank", coming = 2, wanted = 4 }, { role = "healer", coming = 4, wanted = 10 },
		{ role = "melee", coming = 2, wanted = 12 }, { role = "ranged", coming = 3, late = 1, wanted = 14 } },
	jobs = { held = 1, total = 2 }, members = V.MEMBERS,
	assignments = { { label = "Faerie Fire", count = 1, holders = {} } } }

--- The guild's roster as GetGuildRosterInfo gives it: name, rank index, level, online, class token.
V.GUILD_ROSTER = {
	{ "Brannoc", 1, "WARRIOR", true }, { "Ysolde", 3, "PRIEST", true }, { "Torvald", 3, "WARRIOR", true },
	{ "Kethra", 3, "ROGUE", true }, { "Mirelle", 3, "MAGE", true }, { "Nessaly", 3, "MAGE", false },
	{ "Velisandre", 1, "HUNTER", true }, { "Tamsin", 3, "PALADIN", true }, { "Holbrand", 3, "PALADIN", true },
	{ "Orwen", 3, "PRIEST", false }, { "Saffa", 3, "DRUID", true }, { "Dravik", 3, "WARLOCK", true },
	{ "Ilvar", 3, "HUNTER", true }, { "Quenna", 3, "SHAMAN", false }, { "Garrow", 3, "HUNTER", true },
	{ "Pell", 3, "WARLOCK", false },
}

--- The ratings pack's records for the roster (Forever Score, tier, attendance).
function V.records()
	local scores = { Brannoc = { 1612, "epic", 1.0 }, Ysolde = { 1490, "rare", 0.96 }, Torvald = { 1421, "rare", 0.94 },
		Kethra = { 1377, "rare", 0.92 }, Mirelle = { 1302, "rare", 0.90 }, Nessaly = { 1268, "rare", 0.88 },
		Velisandre = { 1184, "rare", 0.88 }, Tamsin = { 1142, "rare", 0.86 }, Holbrand = { 1105, "rare", 0.76 },
		Orwen = { 1050, "rare", 0.82 }, Saffa = { 998, "uncommon", 0.70 }, Dravik = { 1254, "rare", 0.84 },
		Ilvar = { 1033, "rare", 0.80 }, Quenna = { 861, "uncommon", 0.52 }, Garrow = { 1188, "rare", 0.90 },
		Pell = { 920, "uncommon", 0.61 } }
	local records = {}
	for name, entry in pairs(scores) do
		records[name .. "-" .. V.REALM] = { score = entry[1], tier = entry[2], attendance = entry[3], fights = 20 }
	end
	local own = records[V.NAME .. "-" .. V.REALM]
	own.fights = V.SCORE.fights
	own.components = { gear = V.SCORE.gear, experience = V.SCORE.experience, parses = V.SCORE.parses,
		attendance = V.SCORE.attendance, discipline = V.SCORE.discipline }
	return records
end

--- The ratings pack (ForeverSixtyData) for the evening.
function V.ratings()
	return { format = 2, generated = "2026-12-16", characters = V.records(),
		guilds = { [V.GUILD] = { raider_ranks = { 1, 3 }, rank = 3, raid_nights = 3 } } }
end

--- The inbox the companion wrote, every message the boards draw from.
function V.inbox(extra)
	local messages = { V.SCORE, V.LAST_RAID, V.SIM, V.signup("in", { answered_at = "2026-12-15T19:04:00Z", role = "dps" }),
		V.JOB, V.ROSTER_MESSAGE, V.signup("none", { raid_id = 43, raid = "Molten Core", title = "Molten Core",
			starts_at = V.MOLTEN_CORE }), V.signup("none", { raid_id = 44, raid = "Molten Core", title = "Molten Core",
			starts_at = V.MOLTEN_CORE_2 }), { type = "guild", pending_approvals = 3, claim_state = "claimed" },
		{ type = "loot_values", raid = "Molten Core", items = {} } }
	for _, message in ipairs(extra or {}) do
		messages[#messages + 1] = message
	end
	return { format = 2, generated_at = "2026-12-16T16:34:00Z", messages = messages }
end

--- The client globals the guild needs (IsInGuild, the roster, the officer note right).
function V.guildGlobals(officer)
	return {
		IsInGuild = function()
			return true
		end,
		CanEditOfficerNote = function()
			return officer ~= false
		end,
		GetNumGuildMembers = function()
			return #V.GUILD_ROSTER
		end,
		GetGuildRosterInfo = function(index)
			local entry = V.GUILD_ROSTER[index]
			if entry == nil then
				return nil
			end
			return entry[1] .. "-" .. V.REALM, entry[2] == 1 and "Officer" or "Raider", entry[2], 60, "", "", "", "",
				entry[4], 0, entry[3]
		end,
		GuildRoster = function() end,
		C_GuildInfo = { GuildRoster = function() end },
		UnitFullName = function()
			return V.NAME, V.REALM
		end,
		GetNormalizedRealmName = function()
			return V.REALM
		end,
	}
end

--- A scenario's client: Velisandre in her guild, the evening's inbox and ratings, `extra` merged into the
--- mock state (a key of `extra.globals` wins over the guild's).
--- `value` itself, nil when it is false (the shot leaves that file out), else `default()`.
local function unlessFalse(value, default)
	if value == false then
		return nil
	end
	return value or default()
end

function V.setup(extra)
	extra = extra or {}
	local globals = V.guildGlobals(extra.officer)
	-- A Night Elf is Alliance: the faction picks the BiS list (Gear) and the Alliance crest.
	globals.UnitFactionGroup = function()
		return "Alliance", "Alliance"
	end
	for name, value in pairs(extra.globals or {}) do
		globals[name] = value
	end
	local equipped = {}
	for slot, item in pairs(V.EQUIPPED) do
		equipped[slot] = item
	end
	for slot, item in pairs(extra.equipped or {}) do
		equipped[slot] = item
	end
	return {
		clock = V.CLOCK,
		state = { class = { name = "Hunter", token = "HUNTER" }, race = { name = "Night Elf", token = "NightElf" },
			level = extra.level or 60, playerName = V.NAME, realm = V.REALM, region = 1,
			guild = { name = V.GUILD, rankName = "Officer", rankIndex = 1, realm = V.REALM },
			equipped = equipped, traits = extra.traits, talents = extra.talents, globals = globals },
		db = extra.db or {},
		inbox = unlessFalse(extra.inbox, V.inbox),
		data = unlessFalse(extra.ratings, V.ratings),
	}
end

--- The spec whose points Velisandre spends, and the guide's order they come from.
V.SPEC = "hunter-beast-mastery"
V.CLASS = "hunter"

--- The client's talent window holding the first `spent` points of `order` (Data.lua's { tab, tier,
--- column } points; all of them when nil), in the mock's GetTalentInfo shape, from `classSlug`'s tree.
local function talentWindow(data, classSlug, order, spent)
	local ranks = {}
	for index, point in ipairs(order) do
		if spent ~= nil and index > spent then
			break
		end
		local key = point[1] .. ":" .. point[2] .. ":" .. point[3]
		ranks[key] = (ranks[key] or 0) + 1
	end
	local window = {}
	for tab, tree in ipairs(data.classes[classSlug].tabs) do
		local talents = {}
		for index, talent in ipairs(tree.talents) do
			talents[index] = { name = talent.name, tier = talent.tier, column = talent.column, maxRank = talent.maxRank,
				rank = ranks[tab .. ":" .. talent.tier .. ":" .. talent.column] or 0 }
		end
		window[tab] = { name = tree.name, talents = talents }
	end
	return window
end

--- Velisandre's own talents: the first `spent` points of the Beast Mastery raid guide (every point when
--- nil) in the client's talent window, so the addon reads her spec from them (Context.currentSpec).
--- The name is the boards' history; the addon follows no build. Answers the spec, or nil without its guide.
function V.followBeastMastery(ns, state, spent)
	local data = ns.Options.data
	local guide = type(data) == "table" and type(data.defaultBuilds) == "table" and data.defaultBuilds[V.SPEC]
		or nil
	local order = guide ~= nil and guide.raid ~= nil and guide.raid.order or nil
	if order == nil or state == nil then
		return nil
	end
	state.talents = talentWindow(data, V.CLASS, order, spent)
	return V.SPEC
end

--- The window's frame once open on `tab`. With `state`, Velisandre's talents hold the raid guide's points
--- first (V.followBeastMastery, every point spent); without, she has spent none.
function V.openHub(ns, state, tab, options)
	if state ~= nil then
		V.followBeastMastery(ns, state)
	end
	local Hub = ns.Hub
	Hub.open(tab, options)
	return Hub.frame
end

return V
