-- addon/tests/me_tab_spec.lua
-- The Me tab of the Forever Sixty window (design/specs/2026-11-13-addon-hub.md 4.1 and 8): the Forever Score
-- with its five parts on one scale and the web's words, the last raid boss by boss with its summary, Right now
-- from each other tab's own lead (a link to that tab), the sim with its biggest gains and Sim again, and the
-- footer's freshness; the empty states when the ratings pack or the companion is missing; the raid night that
-- waits on Me until it is seen; the drawn tab in the hub with its header figures.
local helper = require("spec_helper")
local mock = require("wow_mock")

local RECORD = { score = 1184, tier = "rare", as_of = "2026-12-09", fights = 22,
	components = { gear = 410, experience = 380, parses = 228, attendance = 120, discipline = 46 } }

local function boss(name, percentile, loss, seconds, deaths, missed)
	return { name = name, percentile = percentile, biggest_loss = loss, loss_seconds = seconds, deaths = deaths or 0,
		consumables_missed = missed or {} }
end

local LAST_RAID = { type = "last_raid", report_id = "r_8f2a1c", date = "2026-12-08", bosses = {
	boss("Lucifron", 71, "downtime", 18, 0, { "flask" }),
	boss("Magmadar", 64, "downtime", 24, 1, { "flask" }),
	boss("Gehennas", 83, "Hunter's Mark late", 6),
	boss("Garr", 58, "downtime", 31),
	boss("Baron Geddon", 77, "Aimed Shot late", 9),
	boss("Shazzrah", 88, "Serpent Sting off", 4),
	boss("Sulfuron Harbinger", 69, "downtime", 15),
	boss("Golemagg", 92, "downtime", 5),
} }

local SIM = { type = "sim_result", dps = 941.2, error = 3.1, generated_at = "2026-12-07T20:55:00Z",
	slots = { { slot = "hands", item_id = 867, delta = 11.2 }, { slot = "feet", item_id = 16675, delta = 7.9 },
		{ slot = "trinket1", item_id = 11815, delta = 9.0 }, { slot = "neck", item_id = 18404, delta = 2.5 },
		{ slot = "waist", item_id = 1, delta = -1 } } }

local CURRENT = { available = true, generated = "2026-12-09", stale = false }
--- A key the input leaves out (a nil in a table literal would not override the default).
local NONE = {}

describe("the Me tab", function()
	local MeTab, L, Score

	local function full(extra)
		local input = {
			level = 60, record = RECORD, pack = CURRENT, packDays = 1, lastRaid = LAST_RAID, raidName = "Molten Core",
			companion = true, syncedAgo = "14 min ago", sim = SIM, upgrades = {}, spec = "hunter-beast-mastery",
			leads = {}, urgentOrder = { "guild", "officer", "builds", "gear", "me" },
		}
		for key, value in pairs(extra or {}) do
			if value == NONE then
				input[key] = nil
			else
				input[key] = value
			end
		end
		return input
	end

	before_each(function()
		mock.install({ class = { name = "Hunter", token = "HUNTER" }, level = 60, playerName = "Bob" })
		helper.load("Theme")
		L = helper.load("Locale")
		Score = helper.load("Score")
		MeTab = helper.load("MeTab")
	end)

	after_each(function()
		mock.uninstall()
	end)

	describe("the model with full data", function()
		it("shows the score in its tier, the points to the next tier, the date and fights, and every part", function()
			local score = MeTab.model(full()).score
			assert.are.equal(1184, score.total)
			assert.are.equal("Rare", score.tierLabel)
			assert.are.equal(Score.tierHex("rare"), score.tierHex)
			assert.are.equal("316 to Epic (1500)", score.toNext)
			assert.are.same({ "as of 9 Dec", "22 fights" }, score.note)
			assert.is_false(score.noteWarn)
			assert.are.equal(5, #score.parts)
			assert.are.equal("Gear", score.parts[1].label)
			assert.are.equal(500, score.parts[1].max)
			-- Every part's bar is the accent (the build gate): the tier colour stays on the score itself.
			assert.is_nil(score.parts[1].hex)
			assert.are.equal("Preparation", score.parts[5].label)
			assert.are.equal("2 flasks missed", score.parts[5].reason)
			assert.is_nil(score.parts[1].reason)
		end)

		it("says Top tier at the top", function()
			local record = { score = 2100, tier = "legendary", components = {} }
			assert.are.equal(L.meTopTier, MeTab.model(full({ record = record })).score.toNext)
		end)

		it("lays the last raid out boss by boss with its note, summary and report", function()
			local raid = MeTab.model(full()).lastRaid
			assert.are.equal("Molten Core · Tue 8 Dec · 8 of 10 bosses", raid.note)
			assert.are.equal(8, #raid.rows)
			assert.are.same({ name = "Lucifron", parse = 71, parseHex = require("Theme").parseHex(71),
				loss = "Downtime 18 s", died = 0, consumables = "No flask", missed = true }, raid.rows[1])
			assert.are.equal("Hunter's Mark late 6 s", raid.rows[3].loss)
			assert.are.equal("All up", raid.rows[3].consumables)
			assert.are.equal(74, raid.summary.median)
			assert.are.equal("1 death · best Golemagg 92 · worst Garr 58", raid.summary.rest)
			assert.are.equal("foreversixty.gg/reports/r_8f2a1c", raid.url)
		end)

		it("names the raid from the last raid's own zone and counts its bosses by the zone key", function()
			local message = { type = "last_raid", date = "2026-12-08", zone = "Onyxia's Lair",
				zone_key = "Onyxia's Lair", bosses = { { name = "Onyxia", percentile = 99 } } }
			local raid = MeTab.lastRaid({ lastRaid = message, raidName = "Molten Core", companion = true })
			assert.are.equal("Onyxia's Lair · Tue 8 Dec · 1 of 1 bosses", raid.note)
			message.zone_key = nil
			assert.are.equal("Onyxia's Lair · Tue 8 Dec · 1 of 1 bosses",
				MeTab.lastRaid({ lastRaid = message, companion = true }).note)
			message.zone = "Ony night"
			assert.are.equal("Ony night · Tue 8 Dec · 1 bosses", MeTab.lastRaid({ lastRaid = message, companion = true }).note)
		end)

		it("counts bosses without a raid name it knows, and shows a loss-free boss plainly", function()
			local message = { date = "2026-12-08", bosses = { { name = "Onyxia", percentile = 99 } } }
			local raid = MeTab.lastRaid({ lastRaid = message, companion = true })
			assert.are.equal("Tue 8 Dec · 1 bosses", raid.note)
			assert.is_nil(raid.rows[1].loss)
			assert.are.equal("0 deaths · best Onyxia 99", raid.summary.rest)
			assert.is_nil(raid.url)
		end)

		it("shows the sim's DPS, error, date and its three biggest gains, largest first", function()
			local sim = MeTab.model(full()).sim
			assert.are.equal("941.2 DPS", sim.dps)
			assert.are.equal("± 3.1", sim.error)
			assert.are.equal("Simmed Mon 7 Dec", sim.date)
			assert.are.same({ { itemId = 867, gain = 11.2, slot = "hands" }, { itemId = 11815, gain = 9.0, slot = "trinket1" },
				{ itemId = 16675, gain = 7.9, slot = "feet" } }, sim.gains)
			assert.are.equal(L.meSimAgain, sim.button)
			assert.is_false(sim.queued)
		end)

		it("prices the gains from the inbox's upgrades when the run had no per-slot figures", function()
			local upgrades = { { item_id = 5, delta = 4.2, unit = "dps", slot = "chest" },
				{ item_id = 6, delta = 9, unit = "score", slot = "legs" }, { item_id = 7, delta = 1.5, slot = "feet" } }
			local sim = MeTab.model(full({ sim = { dps = 900, error = 0, slots = {} }, upgrades = upgrades })).sim
			assert.are.same({ { itemId = 5, gain = 4.2, slot = "chest" }, { itemId = 7, gain = 1.5, slot = "feet" } },
				sim.gains)
		end)

		it("says Queued while a sim request waits, and has no button without a spec", function()
			assert.are.equal(L.meSimQueued, MeTab.model(full({ queued = true })).sim.button)
			assert.is_nil(MeTab.model(full({ spec = NONE })).sim.button)
		end)

		it("says the companion's sync age in the footer", function()
			assert.are.equal("Companion synced 14 min ago", MeTab.model(full()).footer)
		end)
	end)

	describe("Right now", function()
		local function entry(tab, label, lead, waiting)
			return { tab = tab, label = label, lead = lead, waiting = waiting or {} }
		end

		it("puts the tabs with something waiting first in the hub's order, then the others, four at most", function()
			local rows = MeTab.rightNow({
				entry("builds", "Builds", { line = "Beast Mastery raid build", sub = "51 of 51 on plan", icon = "spec" }),
				entry("gear", "Gear", { line = "Gloves of Holy Might +11.2 DPS", sub = "Hands · in your bags", itemId = 867 },
					{ { key = "bag", line = "Equip Gloves of Holy Might +11.2" } }),
				entry("rotation", "Rotation", { line = "Garr: 74% followed", sub = "Your weakest boss on Tuesday" }),
				entry("guild", "Guild", nil, { { key = "tonight", line = "Onyxia's Lair 20:00 · Sign up" } }),
				entry("officer", "Officer", nil, {}),
			}, { "guild", "officer", "builds", "gear", "me" })
			assert.are.equal(4, #rows)
			assert.are.same({ "guild", "gear", "rotation", "builds" }, { rows[1].tab, rows[2].tab, rows[3].tab, rows[4].tab })
			-- A tab without a lead shows its first waiting line; a lead is the tab's own two lines.
			assert.are.equal("Onyxia's Lair 20:00 · Sign up", rows[1].line)
			assert.is_nil(rows[1].sub)
			assert.is_true(rows[1].urgent)
			assert.are.equal(867, rows[2].itemId)
			assert.are.equal("Hands · in your bags", rows[2].sub)
			assert.is_false(rows[4].urgent)
			assert.are.equal("Builds", rows[4].label)
		end)

		it("leaves out a tab with neither a lead nor anything waiting", function()
			assert.are.same({}, MeTab.rightNow({ entry("officer", "Officer") }, {}))
		end)
	end)

	describe("the empty states (spec 8)", function()
		it("says where the ratings pack comes from when it is not installed, and the footer says so", function()
			local model = MeTab.model(full({ record = NONE, pack = { available = false, absent = true } }))
			assert.are.same({ line = L.meNoPack }, model.score)
			assert.are.equal("No ratings pack · companion synced 14 min ago", model.footer)
			assert.is_not_nil(model.lastRaid)
		end)

		it("keeps the figures of a stale pack, the date and the footer in the warning colour", function()
			local Theme = require("Theme")
			local stale = { available = true, generated = "2026-12-02", stale = true }
			local model = MeTab.model(full({ pack = stale, packDays = 8 }))
			assert.are.equal(1184, model.score.total)
			assert.is_true(model.score.noteWarn)
			assert.are.equal(Theme.inlineColor("warning", "Ratings 8 days old") .. " · companion synced 14 min ago",
				model.footer)
		end)

		it("without the companion: the raid says how to get one, the sim is left out, the footer says so", function()
			local model = MeTab.model(full({ companion = false, lastRaid = NONE, sim = NONE, syncedAgo = NONE }))
			assert.are.same({ empty = L.meNoRaid, link = "foreversixty.gg/app" }, model.lastRaid)
			assert.is_nil(model.sim)
			assert.are.equal("No companion", model.footer)
			assert.are.equal(1184, model.score.total)
		end)

		it("with the companion and no raid yet, leaves the raid out (nothing to say, nothing to do)", function()
			assert.is_nil(MeTab.model(full({ lastRaid = NONE })).lastRaid)
		end)

		it("says nothing of raids or the companion below level 10", function()
			assert.is_nil(MeTab.model(full({ companion = false, lastRaid = NONE, level = 9 })).lastRaid)
		end)

		it("says No logs yet from level 10, and nothing below it", function()
			assert.are.same({ line = L.meNoLogs }, MeTab.model(full({ record = NONE, level = 10 })).score)
			assert.is_nil(MeTab.model(full({ record = NONE, level = 9 })).score)
		end)
	end)

	describe("with no site activity yet (2026-11-14-me-empty.md)", function()
		local BUILD = { name = "Beast Mastery leveling", matched = 15, allowed = 16,
			next = { name = "Improved Aspect of the Hawk", icon = "Interface\\Icons\\Spell_Nature_RavenForm", level = 26 } }
		local CHEST = { slot = "chest", missing = true, plan = { id = 1, name = "Enchant Chest - Greater Stats" } }
		local BRACER = { slot = "wrist", missing = true, plan = { id = 2, name = "Enchant Bracer - Strength" } }
		local BOOTS = { slot = "feet", missing = false, worn = "+3 Agility",
			plan = { id = 3, name = "Enchant Boots - Agility" } }
		local GEAR = { band = 20, best = 9, scored = 16, enchants = { CHEST, BRACER, BOOTS }, upgrades = {
			{ itemId = 867, gain = "+11.2 DPS", where = "Hands · Stratholme" }, { itemId = 16675, gain = "+7.9 DPS" },
			{ itemId = 11815, gain = "+4.0 DPS" }, { itemId = 18404, gain = "+2.5 DPS" } } }

		local function quiet(own, extra)
			local input = full({ record = NONE, lastRaid = NONE, sim = NONE, companion = false, syncedAgo = NONE })
			input.own = own
			for key, value in pairs(extra or {}) do
				input[key] = value
			end
			return MeTab.model(input)
		end

		local function own(extra)
			local found = { level = 25, maxLevel = 60, xp = 6200, xpMax = 10000, rested = 4000, build = BUILD,
				nextBand = 30, gear = GEAR }
			for key, value in pairs(extra or {}) do
				found[key] = value ~= NONE and value or nil
			end
			return found
		end

		it("is quiet only with no score, no raid with bosses and no sim", function()
			assert.is_true(MeTab.isQuiet({}))
			assert.is_true(MeTab.isQuiet({ lastRaid = { bosses = {} }, sim = { slots = {} }, record = {} }))
			assert.is_false(MeTab.isQuiet({ record = RECORD }))
			assert.is_false(MeTab.isQuiet({ lastRaid = LAST_RAID }))
			assert.is_false(MeTab.isQuiet({ sim = SIM }))
		end)

		it("at 25 with a build: experience and rested, the build on plan, the next point, the next list", function()
			local model = quiet(own())
			assert.is_nil(model.score)
			assert.is_nil(model.lastRaid)
			local rows = model.standing.rows
			assert.are.equal(4, #rows)
			assert.are.same({ key = "xp", label = "Experience", fill = 0.62, value = "62%", note = "Rested 40%" }, rows[1])
			assert.are.same({ key = "build", label = "Build", value = "Beast Mastery leveling", note = "15 of 16 on plan" },
				rows[2])
			assert.are.equal("Improved Aspect of the Hawk", rows[3].value)
			assert.are.equal("Level 26", rows[3].note)
			assert.are.equal(BUILD.next.icon, rows[3].icon)
			assert.are.same({ key = "unlock", label = "New gear list", value = "Level 30", muted = true }, rows[4])
		end)

		it("says Now for a point waiting, in plain text (Right now owns the gold)", function()
			local waiting = { name = BUILD.name, matched = 15, allowed = 16, next = { name = "Spirit Bond", now = true } }
			local row = quiet(own({ build = waiting })).standing.rows[3]
			assert.are.equal("Now", row.note)
			assert.is_nil(row.note:find("|c", 1, true))
		end)

		it("at 5 with no build: experience, no build followed, the first talent point, no gear", function()
			local model = quiet(own({ level = 5, build = NONE, nextBand = 20, gear = NONE, rested = NONE }))
			local rows = model.standing.rows
			assert.are.equal(3, #rows)
			assert.is_nil(rows[1].note)
			assert.are.same({ key = "build", label = "Build", value = "No build followed", muted = true }, rows[2])
			assert.are.equal("First talent", rows[3].label)
			assert.are.equal("Level 10", rows[3].value)
			assert.is_nil(model.gear)
		end)

		it("at 60: no bar, the build and the professions, nothing next, and nothing to chase", function()
			local done = { name = "Beast Mastery raid build", matched = 51, allowed = 51 }
			local model = quiet(own({ level = 60, build = done, nextBand = NONE,
				professions = { { name = "Engineering", rank = 300 }, { name = "Skinning", rank = 285 } },
				gear = { band = 60, best = 16, scored = 16, upgrades = {}, enchants = {} } }))
			assert.are.same({ { key = "build", label = "Build", value = "Beast Mastery raid build", note = "51 of 51 on plan" },
				{ key = "professions", label = "Professions", value = "Engineering 300, Skinning 285" } },
				model.standing.rows)
			assert.are.same({ note = "16 of 16 best in slot", rows = {}, enchants = {}, empty = "Nothing to chase at 60." },
				model.gear)
		end)

		it("shows the gear tally, the three biggest upgrades and the enchants missing", function()
			local gear = quiet(own()).gear
			assert.are.equal("9 of 16 best in slot", gear.note)
			assert.are.equal(3, #gear.rows)
			assert.are.same({ itemId = 867, gain = "+11.2 DPS", where = "Hands · Stratholme" }, gear.rows[1])
			assert.are.same({ CHEST, BRACER }, gear.enchants)
			assert.is_nil(gear.empty)
			assert.is_nil(quiet(own({ gear = { band = 20, best = 0, scored = 0 } })).gear)
		end)

		it("calls the site once: the app without the companion, nothing with it or in Set up",
			function()
				assert.are.same({ line = L.meSiteApp, link = "foreversixty.gg/app" }, quiet(own()).site)
				assert.is_nil(quiet(own({ level = 60 }), { companion = true }).site)
				local setup = quiet(own(), { setup = { rows = {} } })
				assert.is_nil(setup.site)
				assert.is_nil(setup.lastRaid)
			end)

		it("leaves the Builds lead out of Right now (Where you stand says it) unless something waits there", function()
			local calm = { tab = "builds", label = "Builds", lead = { line = "Beast Mastery leveling" }, waiting = {} }
			assert.are.same({}, quiet(own(), { leads = { calm } }).rightNow)
			local waiting = { tab = "builds", label = "Builds", lead = { line = "Beast Mastery leveling" },
				waiting = { { line = "Spend 1 point" } } }
			local rows = quiet(own(), { leads = { waiting } }).rightNow
			assert.are.equal(1, #rows)
			assert.are.equal("Spend 1 point", rows[1].line)
			waiting.waiting[1] = { line = "Spend 1 point: Spirit Bond", short = "Spend 1 point" }
			assert.are.equal("Spend 1 point", quiet(own(), { leads = { waiting } }).rightNow[1].line)
			assert.are.equal("Beast Mastery leveling", MeTab.model(full({ leads = { waiting } })).rightNow[1].line)
			assert.are.equal(1, #MeTab.model(full({ leads = { calm } })).rightNow)
		end)

		it("words an enchant row short: the slot, then the enchant without its lead", function()
			local GearEnchants = require("GearEnchants")
			assert.are.equal("Chest: Greater Stats", GearEnchants.shortWords(CHEST))
			assert.are.equal("Feet: Agility beats +3 Agility", GearEnchants.shortWords(BOOTS))
			assert.are.equal("Wrist: Odd Name", GearEnchants.shortWords({ slot = "wrist", missing = true,
				plan = { name = "Odd Name" } }))
		end)

		it("offers the first sim before any run, and Sim again after one", function()
			local first = MeTab.model(full({ sim = NONE })).sim
			assert.are.equal("Run a sim", first.button)
			assert.are.equal("Not simmed yet", first.date)
			assert.are.equal("Sim again", MeTab.model(full()).sim.button)
		end)

		it("keeps the score and the raid as soon as the site brings one of them", function()
			local input = full({ lastRaid = NONE, sim = NONE })
			input.own = own()
			local model = MeTab.model(input)
			assert.are.equal(1184, model.score.total)
			assert.is_nil(model.standing)
			assert.is_nil(model.gear)
			assert.is_nil(model.site)
		end)
	end)

	describe("what waits on Me", function()
		local DAY = 86400

		it("is the raid night until it is seen, in the chip's words, new again with another report", function()
			local night = Score.dateSeconds("2026-12-08") + 22 * 3600
			local items = MeTab.waitingItems(LAST_RAID, night)
			assert.are.equal(1, #items)
			assert.are.equal("Tuesday: median |cff" .. require("Theme").parseHex(74) .. "74|r, best Golemagg", items[1].line)
			assert.are.equal("r_8f2a1c", items[1].fact)
			assert.are.same({}, MeTab.waitingItems(LAST_RAID, night, function()
				return true
			end))
			assert.are.same({}, MeTab.waitingItems(LAST_RAID, night + 3 * DAY))
			assert.are.same({}, MeTab.waitingItems(nil, night))
		end)
	end)

	it("names the weekday without the client's clock", function()
		local Compat = require("Compat")
		assert.are.equal("Tue 8 Dec", Compat.dayDate("2026-12-08"))
		assert.are.equal("Thu 29 Feb", Compat.dayDate("2024-02-29"))
		assert.are.equal("Thursday", Compat.weekdayName("1970-01-01"))
		assert.is_nil(Compat.dayDate("8 Dec"))
	end)
end)

describe("the Me tab in the window", function()
	local state, Hub, MeFrame, L

	local INBOX = { format = 2, generated_at = "2026-12-09T09:00:00Z", messages = {
		{ type = "own_score", score = 1184, tier = "rare", as_of = "2026-12-09",
			fights = 22, gear = 410, experience = 380, parses = 228, attendance = 120, discipline = 46 },
		LAST_RAID, SIM,
		{ type = "loot_values", raid = "Molten Core", items = {} },
	} }

	local function load(inbox)
		_G.ForeverSixtyInbox = inbox
		helper.load("Theme").reset()
		helper.load("Prefs")
		helper.load("Widgets")
		helper.load("Export")
		helper.load("Follow")
		helper.load("BuildDialog")
		helper.load("Score")
		helper.load("MeTab")
		package.loaded.MeFrame = nil
		MeFrame = require("MeFrame")
		Hub = require("Hub")
		L = require("Locale")
	end

	local function open(inbox)
		load(inbox)
		return Hub.open("me")
	end

	before_each(function()
		state = mock.install({ class = { name = "Hunter", token = "HUNTER" }, level = 60, playerName = "Bob",
			realm = "Ashbringer", region = 1, guild = { name = "Thornwake Company", rankName = "Raider", rankIndex = 3 } })
		state.time = require("Score").dateSeconds("2026-12-09") + 9 * 3600 + 14 * 60
		_G.time = function()
			return state.time
		end
		_G.ForeverSixtyDB = {}
		_G.ForeverSixtyData = nil
	end)

	after_each(function()
		_G.UnitXP, _G.UnitXPMax, _G.GetNumSkillLines, _G.GetSkillLineInfo = nil, nil, nil, nil
		_G.ForeverSixtyDB = nil
		_G.ForeverSixtyInbox = nil
		_G.time = nil
		mock.uninstall()
	end)

	it("opens on Me with the guild in the header and draws the score, the raid and the footer", function()
		assert.are.equal("me", open(INBOX))
		local header = Hub.headerFor(Hub.tab("me"))
		assert.are.equal("Bob", header.title)
		-- The chip says who; the strip carries the tab's own figure (dark ledger board 01).
		assert.are.equal("Level 60 Hunter · Thornwake Company", header.identity)
		assert.are.equal("no spec chosen", header.figures)
		local parts = MeFrame.parts
		assert.are.equal("1184", parts.score.number:GetText())
		assert.is_true(parts.score.number:IsShown())
		assert.are.equal("Lucifron", parts.raid.rows[1].name:GetText())
		assert.are.equal("Molten Core · Tue 8 Dec · 8 of 10 bosses", parts.raid.note:GetText())
		assert.is_true(parts.raid.fullLog:IsShown())
		assert.are.equal(L.meSim, parts.sim.heading:GetText())
		assert.is_true(Hub.footer.enter:IsShown())
	end)

	it("lists the raid night as waiting until Me is opened", function()
		load(INBOX)
		local waiting = Hub.waitingOf(Hub.tab("me"))
		assert.are.equal(1, #waiting)
		assert.are.equal("Tuesday: median |cff" .. require("Theme").parseHex(74) .. "74|r, best Golemagg", waiting[1].line)
		assert.are.equal("me", Hub.landing())
		Hub.open()
		assert.are.same({}, Hub.waitingOf(Hub.tab("me")))
	end)

	it("with nothing from the site: where you stand from the client, one call to the app, no score or sim", function()
		_G.UnitXP = function()
			return 6200
		end
		_G.UnitXPMax = function()
			return 10000
		end
		local lines = { { "Professions", true }, { "Engineering", false, false, 155 }, { "Secondary Skills", true },
			{ "Cooking", false, false, 90 } }
		_G.GetNumSkillLines = function()
			return #lines
		end
		_G.GetSkillLineInfo = function(index)
			local line = lines[index]
			return line[1], line[2], line[3], line[4]
		end
		state.level = 25
		assert.are.equal("me", open(nil))
		local parts = MeFrame.parts
		assert.is_false(parts.score.heading:IsShown())
		assert.is_false(parts.raid.heading:IsShown())
		assert.is_false(parts.raid.app:IsShown())
		assert.is_false(parts.sim.heading:IsShown())
		assert.are.equal(L.meStanding, parts.standing.heading:GetText())
		assert.is_true(parts.standing.heading:IsShown())
		assert.are.equal("Experience", parts.standing.rows[1].label:GetText())
		assert.are.equal("62%", parts.standing.rows[1].value:GetText())
		assert.is_true(parts.standing.rows[1].fill:IsShown())
		assert.are.equal(L.meNoBuild, parts.standing.rows[2].value:GetText())
		assert.are.equal("Engineering 155", parts.standing.rows[3].value:GetText())
		assert.are.equal(L.meSiteApp, parts.site.line:GetText())
		assert.is_true(parts.site.link:IsShown())
	end)

	it("redraws the quiet state without hiding a control that stays (the cursor may rest on it)", function()
		open(nil)
		local link = MeFrame.parts.site.link
		local hides = 0
		local hide = link.Hide
		link.Hide = function(self)
			hides = hides + 1
			return hide(self)
		end
		MeFrame.show()
		assert.are.equal(0, hides)
		assert.is_true(link:IsShown())
	end)

	it("keeps Sim again shown across a redraw (the cursor may rest on it)", function()
		open(INBOX)
		local model = MeFrame.model
		model.sim.button = L.meSimAgain
		MeFrame.draw(model)
		local button = MeFrame.parts.sim.button
		assert.is_true(button:IsShown())
		local hides = 0
		local hide = button.Hide
		button.Hide = function(self)
			hides = hides + 1
			return hide(self)
		end
		MeFrame.draw(model)
		assert.are.equal(0, hides)
		assert.is_true(button:IsShown())
	end)

	it("brings the score and the raid back, and leaves the quiet sections, once the site has them", function()
		open(nil)
		_G.ForeverSixtyInbox = INBOX
		MeFrame.show()
		local parts = MeFrame.parts
		assert.is_true(parts.score.number:IsShown())
		assert.is_false(parts.standing.heading:IsShown())
		assert.is_false(parts.standing.rows[1].label:IsShown())
		assert.is_false(parts.site.line:IsShown())
		assert.is_false(parts.site.link:IsShown())
	end)

	it("leads Right now with another tab's own line, and its link opens that tab", function()
		load(INBOX)
		Hub.register({ id = "gear", label = "Gear", build = function() end, show = function() end,
			lead = function()
				return { line = "Gloves of Holy Might +11.2 DPS", sub = "Hands · in your bags", itemId = 867 }
			end })
		Hub.open("me")
		local row = MeFrame.parts.now.rows[1]
		assert.are.equal("Gloves of Holy Might +11.2 DPS", row.line:GetText())
		assert.is_true(row.link:IsShown())
		row.link:GetScript("OnClick")(row.link)
		assert.are.equal("gear", Hub.active)
	end)
end)
