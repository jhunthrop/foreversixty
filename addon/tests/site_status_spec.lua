-- addon/tests/site_status_spec.lua
-- X.3: /fs diag says what the site has of this character and what the inbox holds; a login keeps its
-- time for the inbox line and says nothing in chat.
-- The 1.60 taint rules: no frame is written, and nothing here runs on OnUpdate.
local helper = require("spec_helper")
local mock = require("wow_mock")

local DATA = {
	build = "1.60.1.70291",
	classes = { warrior = { tabs = {
		{ name = "Arms", talents = {} }, { name = "Fury", talents = {} }, { name = "Protection", talents = {} },
	} } },
	weights = {},
}

local KEY = "us/Ashbringer/Bob"
local GEAR = "FS1:1.60.1.70450:warrior:human:0/0/0:head=250528|level=21"
local NO_GEAR = "FS1:1.60.1.70450:warrior:human:0/0/0:|level=21"
local HEAD = "|Hitem:12640|h"

describe("what the site has and what the inbox holds", function()
	local state, Civil, NOW, L, Options, SiteStatus, savedTime

	--- RFC 3339 UTC for `seconds` ago.
	local function ago(seconds)
		local at = Civil.utcFields(NOW - seconds)
		return string.format("%04d-%02d-%02dT%02d:%02d:%02dZ", at.year, at.month, at.day, at.hour, at.min, at.sec)
	end

	local function ack(seconds, character)
		return { type = "ack", character = character or KEY, export_seen_at = ago(seconds),
			requested_at = ago(seconds), sim_request_state = "done" }
	end

	local function guild(text, character)
		return { type = "guild", character = character, text = text }
	end

	local function inbox(...)
		_G.ForeverSixtyInbox = { format = 2, messages = { ... } }
	end

	local function record(export, extra)
		_G.ForeverSixtyDB = { characters = { [KEY] = {
			name = "Bob", class = "Warrior", realm = "Ashbringer", region = "us", export = export,
			builtAt = "2026-10-19 11:30", gearAt = extra and extra.gearAt,
		} } }
	end

	--- The account saw this Set up at an earlier login (the first open is onboarding_spec's).
	local function fire(event, ...)
		if event == "PLAYER_ENTERING_WORLD" then
			_G.ForeverSixtyDB = _G.ForeverSixtyDB or {}
			_G.ForeverSixtyDB.welcomedAt = _G.ForeverSixtyDB.welcomedAt or 1
			_G.ForeverSixtyDB.tourSeen = require("Onboarding").TOUR_VERSION
		end
		Options.onEvent(Options.frame, event, ...)
	end

	before_each(function()
		state = mock.install({
			class = { name = "Warrior", token = "WARRIOR" }, race = { name = "Human", token = "Human" },
			realm = "Ashbringer", region = 1, playerName = "Bob",
			talents = { { name = "Arms", talents = {} }, { name = "Fury", talents = {} },
				{ name = "Protection", talents = {} } },
			itemStats = { [HEAD] = { __itemId = 12640, __slot = "INVTYPE_HEAD" } },
		})
		savedTime = _G.time
		require("Theme").reset()
		L = helper.load("Locale")
		_G.ForeverSixtyDB, _G.ForeverSixtyInbox = nil, nil
		helper.load("Prefs")
		helper.load("Widgets")
		helper.load("Cards")
		helper.load("Export")
		helper.load("Gear")
		helper.load("ItemTooltip")
		helper.load("Chip")
		helper.load("Minimap")
		helper.load("Comms")
		Civil = helper.load("CopyBox")
		NOW = Civil.civilSeconds(2026, 10, 19, 12, 0, 0)
		_G.time = function(fields)
			if fields ~= nil then
				return Civil.civilSeconds(fields.year, fields.month, fields.day, fields.hour, fields.min,
					fields.sec or 0)
			end
			return NOW
		end
		helper.load("Settings")
		helper.load("RewardMarks")
		helper.load("PanelTab")
		helper.load("GuildTab")
		helper.load("Inspect")
		helper.load("GroupMembers")
		helper.load("ReadyCheck")
		SiteStatus = helper.load("SiteStatus")
		Options = helper.load("Options")
		Options.data = DATA
		Options.register()
		-- Equipment that reads nothing: the export's own refresh leaves the record as it is.
		state.equipped = {}
		state.printed = {}
	end)

	after_each(function()
		_G.time = savedTime
		_G.CHAT_TIMESTAMP_FORMAT = nil
		_G.ForeverSixtyDB, _G.ForeverSixtyInbox = nil, nil
		mock.uninstall()
	end)

	describe("the Site line", function()
		it("says the site has not seen the character when no ack exists", function()
			inbox()
			assert.are.equal(L.diagSiteNever, SiteStatus.siteLine(SiteStatus.facts()))
			assert.are.equal("Site: not seen yet. Is the companion running and signed in?", L.diagSiteNever)
		end)

		it("says when the newest ack was and how many characters the site has", function()
			inbox(ack(2 * 3600), ack(3600, "US/Ashbringer/Alice"), ack(5 * 3600, "US/Ashbringer/Cleo"))
			assert.are.equal("Site: has your save from 2 h ago (3 characters)", SiteStatus.siteLine(SiteStatus.facts()))
		end)

		it("reads the site's ruleset key as this beta character", function()
			_G.ForeverSixtyDB = { characters = { ["us/Classic Beta PvP/Bow Jackzon"] = {
				name = "Bow Jackzon", class = "Warrior", realm = "Classic Beta PvP", region = "us" } } }
			state.realm, state.playerName = "Classic Beta PvP", "Bow Jackzon"
			inbox(ack(2 * 3600, "us/pvp/bow-jackzon"))
			assert.are.equal("Site: has your save from 2 h ago (1 character)", SiteStatus.siteLine(SiteStatus.facts()))
		end)

		it("says one character in the singular", function()
			inbox(ack(2 * 3600))
			assert.are.equal("Site: has your save from 2 h ago (1 character)", SiteStatus.siteLine(SiteStatus.facts()))
		end)

		it("says the day and the days gone once the newest ack is older than 24 hours", function()
			inbox(ack(3 * 86400))
			assert.are.equal("Site: last seen 16 Oct, 3 days ago", SiteStatus.siteLine(SiteStatus.facts()))
			inbox(ack(86400 + 60))
			assert.are.equal("Site: last seen 18 Oct, 1 day ago", SiteStatus.siteLine(SiteStatus.facts()))
		end)

		it("reads the newest ack for this character, not another's", function()
			inbox(ack(10 * 3600), ack(3600, "US/Ashbringer/Alice"))
			assert.are.equal("Site: has your save from 10 h ago (2 characters)", SiteStatus.siteLine(SiteStatus.facts()))
		end)

		-- A.2: an age, never a time of day, so the chat's own clock (12 or 24 hour) cannot disagree with it.
		it("says the age of the newest ack, the same whichever clock the chat shows (A.2)", function()
			inbox(ack(2 * 3600), ack(30 * 60))
			_G.CHAT_TIMESTAMP_FORMAT = nil
			assert.are.equal("Site: has your save from 30 min ago (1 character)", SiteStatus.siteLine(SiteStatus.facts()))
			_G.CHAT_TIMESTAMP_FORMAT = "%I:%M %p "
			assert.are.equal("Site: has your save from 30 min ago (1 character)", SiteStatus.siteLine(SiteStatus.facts()))
			inbox(ack(0))
			assert.are.equal("Site: has your save from just now (1 character)", SiteStatus.siteLine(SiteStatus.facts()))
			inbox(ack(95 * 60))
			assert.are.equal("Site: has your save from 1 h 35 min ago (1 character)", SiteStatus.siteLine(SiteStatus.facts()))
			NOW = Civil.civilSeconds(2026, 10, 19, 18, 25, 0)
			inbox(ack(5 * 60))
			assert.are.equal("Site: has your save from 5 min ago (1 character)", SiteStatus.siteLine(SiteStatus.facts()))
			_G.CHAT_TIMESTAMP_FORMAT = nil
			assert.are.equal("Site: has your save from 5 min ago (1 character)", SiteStatus.siteLine(SiteStatus.facts()))
		end)

		it("prints the Export line's build time and the login time in the same clock (X.5)", function()
			record(GEAR)
			_G.CHAT_TIMESTAMP_FORMAT = "%I:%M %p "
			assert.is_truthy(require("Export").diagLine():find("built 11:30 am,", 1, true))
			_G.CHAT_TIMESTAMP_FORMAT = nil
			assert.is_truthy(require("Export").diagLine():find("built 11:30,", 1, true))
			_G.CHAT_TIMESTAMP_FORMAT = "%I:%M %p "
			inbox()
			fire("PLAYER_ENTERING_WORLD", true, false)
			-- The site's clock drops ":00" on the hour (Compat.clockText, 2026-11-13).
			assert.is_truthy(SiteStatus.inboxLine():find("as of your login at 12 pm.", 1, true))
		end)

		it("reads the ack's receive time and ignores the export's own change time", function()
			record(GEAR, { gearAt = "2026-10-19 11:00" })
			local acked = ack(10 * 60)
			acked.export_changed_at = ago(5 * 3600)
			inbox(acked)
			assert.are.equal(NOW - 600, SiteStatus.facts().seen)
			assert.are.equal("Site: has your save from 10 min ago (1 character)", SiteStatus.siteLine(SiteStatus.facts()))
		end)
	end)

	describe("the Inbox line", function()
		it("is empty with nothing for this character, as of the login, and says /reload does not read it (X.5)", function()
			inbox(ack(3600), guild("Raid at 8", "US/Ashbringer/Alice"))
			-- No login on record yet (a first run, or an old saved variable): no time to name.
			assert.are.equal("Inbox: empty. Messages arrive when you log in, not on /reload.", SiteStatus.inboxLine())
			fire("PLAYER_ENTERING_WORLD", true, false)
			assert.are.equal("Inbox: empty, as of your login at 12:00. Messages arrive when you log in, not on /reload.",
				SiteStatus.inboxLine())
			_G.ForeverSixtyInbox = nil
			assert.are.equal("Inbox: empty, as of your login at 12:00. Messages arrive when you log in, not on /reload.",
				SiteStatus.inboxLine())
			-- A /reload keeps the login's time, and a later login moves it.
			NOW = NOW + 3600
			fire("PLAYER_ENTERING_WORLD", false, true)
			assert.are.equal("Inbox: empty, as of your login at 12:00. Messages arrive when you log in, not on /reload.",
				SiteStatus.inboxLine())
			fire("PLAYER_ENTERING_WORLD", true, false)
			assert.are.equal("Inbox: empty, as of your login at 13:00. Messages arrive when you log in, not on /reload.",
				SiteStatus.inboxLine())
		end)

		it("says the day of a login that was not today, in the chat's clock", function()
			fire("PLAYER_ENTERING_WORLD", true, false)
			NOW = NOW + 86400
			assert.is_truthy(SiteStatus.inboxLine():find("as of your login at yesterday 12:00.", 1, true))
		end)

		it("counts the messages by kind (X.5)", function()
			inbox(ack(3600), guild("Raid at 8", KEY))
			assert.are.equal("Inbox: 1 guild message", SiteStatus.inboxLine())
			inbox(guild("Raid at 8", KEY), guild("Bring flasks"))
			assert.are.equal("Inbox: 2 guild messages", SiteStatus.inboxLine())
			assert.are.equal(string.format(L.diagInboxHolds, "2 guild messages"), SiteStatus.inboxLine())
			-- Kinds that mix are only "messages".
			inbox(guild("Raid at 8", KEY), { type = "last_raid", character = KEY, date = "2026-10-18", bosses = {} })
			assert.are.equal("Inbox: 2 messages", SiteStatus.inboxLine())
			inbox({ type = "last_raid", character = KEY, date = "2026-10-18", bosses = {} })
			assert.are.equal("Inbox: 1 raid recap", SiteStatus.inboxLine())
		end)
	end)

	describe("/fs diag", function()
		local function lines()
			return Options.handle("diag")
		end

		local function at(list, text)
			for index, line in ipairs(list) do
				if line == text then
					return index
				end
			end
		end

		it("puts the Site and Inbox lines right after the Export line", function()
			record(GEAR)
			inbox(ack(3600), guild("Raid at 8", KEY))
			local list = lines()
			local export = at(list, require("Export").diagLine())
			assert.is_truthy(export)
			assert.are.equal("Site: has your save from 1 h ago (1 character)", list[export + 1])
			assert.are.equal("Inbox: 1 guild message", list[export + 2])
		end)

		it("says everything is working only with gear and a site that saw the character within a day", function()
			record(GEAR)
			inbox(ack(3600))
			assert.are.equal(L.diagAllWorking, lines()[1])
		end)

		it("does not say it with no ack", function()
			record(GEAR)
			inbox()
			local list = lines()
			assert.are.equal("Addon running; the site has not seen this character yet.", list[1])
			assert.is_nil(at(list, L.diagAllWorking))
		end)

		it("does not say it when the export has no gear", function()
			record(NO_GEAR)
			inbox(ack(3600))
			assert.are.equal(L.diagNotSeenHeadline, lines()[1])
			_G.ForeverSixtyDB = nil
			assert.are.equal(L.diagNotSeenHeadline, lines()[1])
		end)

		it("does not say it when the newest ack is older than a day", function()
			record(GEAR)
			inbox(ack(25 * 3600))
			local list = lines()
			assert.are.equal(L.diagNotSeenHeadline, list[1])
			assert.is_truthy(at(list, "Site: last seen 18 Oct, 1 day ago"))
		end)
	end)

	describe("the login", function()
		--- A login from the character screen (the event's isInitialLogin), and its timers run.
		local function login()
			fire("PLAYER_ENTERING_WORLD", true, false)
			mock.runTimers(state)
		end

		--- A /reload (isReloadingUi).
		local function reload()
			fire("PLAYER_ENTERING_WORLD", false, true)
			mock.runTimers(state)
		end

		it("says nothing in chat: the site and the companion are the Me tab's footer", function()
			record(GEAR, { gearAt = "2026-10-19 11:00" })
			inbox()
			login()
			assert.are.same({}, state.printed)
			inbox(ack(2 * 3600), guild("Raid at 8", KEY))
			login()
			assert.are.same({}, state.printed)
			inbox(ack(5 * 86400))
			login()
			assert.are.same({}, state.printed)
		end)

		it("keeps the login's time in the saved variable, per character, and a /reload leaves it", function()
			record(GEAR)
			inbox(ack(3600))
			login()
			assert.are.equal(NOW, _G.ForeverSixtyDB.site[KEY].loginAt)
			-- A new Lua state after the /reload: the module's own memory is gone, the saved variable stays.
			SiteStatus.announced = nil
			NOW = NOW + 600
			reload()
			assert.are.equal(NOW - 600, _G.ForeverSixtyDB.site[KEY].loginAt)
		end)

		it("treats a client that passes neither flag as a login the first time, a /reload after", function()
			record(GEAR)
			inbox(ack(3600))
			fire("PLAYER_ENTERING_WORLD")
			assert.are.equal(NOW, _G.ForeverSixtyDB.site[KEY].loginAt)
			NOW = NOW + 600
			fire("PLAYER_ENTERING_WORLD")
			assert.are.equal(NOW - 600, _G.ForeverSixtyDB.site[KEY].loginAt)
		end)

		it("runs no OnUpdate", function()
			record(GEAR)
			inbox(ack(3600))
			login()
			for _, frame in ipairs(state.frames) do
				assert.is_nil(frame:GetScript("OnUpdate"))
			end
		end)
	end)

	describe("the record", function()
		it("stamps when it first carried gear and keeps that while it does", function()
			local Export = require("Export")
			state.date = "2026-10-19 10:00"
			Export.refresh(DATA)
			assert.is_nil(_G.ForeverSixtyDB.characters[KEY].gearAt)
			state.equipped = { [1] = HEAD }
			state.date = "2026-10-19 10:05"
			Export.refresh(DATA)
			assert.are.equal("2026-10-19 10:05", _G.ForeverSixtyDB.characters[KEY].gearAt)
			state.date = "2026-10-19 10:30"
			Export.refresh(DATA)
			assert.are.equal("2026-10-19 10:05", _G.ForeverSixtyDB.characters[KEY].gearAt)
			assert.are.equal("2026-10-19 10:30", _G.ForeverSixtyDB.characters[KEY].builtAt)
		end)
	end)
end)
