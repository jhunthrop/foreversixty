-- addon/tests/copy_box_spec.lua
-- The copy box (raid first, Task 0.8): the clock every surface tells a time with, the whole of copy
-- mode's model (the export or a /fs link page, the copy claim, the site's ack, the sim's lines), and
-- the one way to open the box (/fs copy, /fs link, the Me tab's links). Pure, but for the opening cases,
-- which stub the hub.
local CopyBox = require("CopyBox")
local L = require("Locale")

--- 4 Nov 2026 14:02:00 UTC as seconds since the epoch.
local NOV4_1402 = CopyBox.civilSeconds(2026, 11, 4, 14, 2, 0)

describe("CopyBox, the clock", function()
	it("counts seconds from the epoch for a UTC date, and back", function()
		assert.are.equal(0, CopyBox.civilSeconds(1970, 1, 1, 0, 0, 0))
		assert.are.equal(951782400, CopyBox.civilSeconds(2000, 2, 29, 0, 0, 0))
		assert.are.equal(1793800920, NOV4_1402)
		assert.are.same({ year = 2026, month = 11, day = 4, hour = 14, min = 2, sec = 0 },
			CopyBox.utcFields(NOV4_1402))
		assert.are.same({ year = 2000, month = 2, day = 29, hour = 0, min = 0, sec = 0 }, CopyBox.utcFields(951782400))
	end)

	it("reads an RFC 3339 time, with Z, an offset or fractional seconds", function()
		assert.are.equal(NOV4_1402 + 60, CopyBox.parseUtc("2026-11-04T14:03:00Z"))
		assert.are.equal(NOV4_1402 + 60, CopyBox.parseUtc("2026-11-04T14:03:00.250Z"))
		assert.are.equal(NOV4_1402 + 60, CopyBox.parseUtc("2026-11-04T15:03:00+01:00"))
		assert.are.equal(NOV4_1402 + 60, CopyBox.parseUtc("2026-11-04T09:03:00-05:00"))
		assert.is_nil(CopyBox.parseUtc("2026-11-04 14:03"))
		assert.is_nil(CopyBox.parseUtc(nil))
	end)

	it("reads the outbox's local wall time through the clock", function()
		assert.are.equal(NOV4_1402, CopyBox.parseLocal("2026-11-04 14:02", CopyBox.utcClock(0)))
		assert.are.equal(NOV4_1402, CopyBox.parseLocal("2026-11-04 15:02", CopyBox.utcClock(3600)))
		assert.is_nil(CopyBox.parseLocal("4 Nov 14:02", CopyBox.utcClock(0)))
	end)

	it("says when: the time today, yesterday and the time, else the date and the time", function()
		local clock = CopyBox.utcClock(0, NOV4_1402 + 3600)
		assert.are.equal("14:02", CopyBox.when(NOV4_1402, clock))
		assert.are.equal(string.format(L.dialogYesterday, "14:02"), CopyBox.when(NOV4_1402 - 86400, clock))
		assert.are.equal(string.format(L.dialogOnDate, "2 Nov", "14:02"), CopyBox.when(NOV4_1402 - 2 * 86400, clock))
		-- Local midnight, not UTC's: 23:30 UTC on the 4th is 00:30 on the 5th at UTC+1,
		-- the same local day as 11:00 on the 5th.
		local late = CopyBox.utcClock(3600, CopyBox.civilSeconds(2026, 11, 5, 10, 0, 0))
		assert.are.equal("00:30", CopyBox.when(CopyBox.civilSeconds(2026, 11, 4, 23, 30, 0), late))
	end)
end)

describe("CopyBox, copy mode's model", function()
	local CODE = "FS1:1.60.1.70291:warrior:human:0/0/0:head=12640"
	local ACK = { type = "ack", export_seen_at = "2026-11-04T14:03:00Z" }

	local function model(overrides)
		local input = { code = CODE, clock = CopyBox.utcClock(0, NOV4_1402 + 3600) }
		for key, value in pairs(overrides or {}) do
			input[key] = value
		end
		return CopyBox.copyModel(input)
	end

	-- L3.7 item 30: the API now sends `failed` on a sim_result.
	it("says a sim failed, in place of the request's state, when the newest result carries failed", function()
		local failed = model({ ack = ACK, simFailed = true })
		assert.are.equal(L.dialogSimFailed, failed.sim)
		assert.are.equal("Sim could not run", L.dialogSimFailed)
		assert.are.equal(L.dialogSimQueued ~= nil and model({ ack = ACK }).sim, model({ ack = ACK }).sim)
		assert.are_not.equal(L.dialogSimFailed, model({ ack = ACK, simFailed = false }).sim)
		-- Nothing about it beside a /fs link page.
		assert.is_nil(model({ simFailed = true, link = { url = "x.gg/c", name = "Bob" } }).sim)
	end)

	it("shows the whole export selected under the lead line, and no button (fix 2, 4)", function()
		local copy = model()
		assert.are.equal(CODE, copy.text)
		assert.is_true(copy.selected)
		assert.is_nil(copy.button)
		assert.are.same({ text = L.dialogSelectedLead, hexKey = "body" }, copy.lead)
		assert.are.equal("Selected. Press Ctrl+C.", L.dialogSelectedLead)
	end)

	it("claims a copy only after a real Ctrl+C, in the gain green, and keeps saying so", function()
		local copy = model({ copiedAt = NOV4_1402 })
		assert.are.same({ text = string.format(L.dialogYouCopied, "14:02"), hexKey = "success" }, copy.lead)
		assert.are.equal("You copied 14:02. Now paste it on " .. L.siteName .. ".", copy.lead.text)
		assert.is_true(CopyBox.copyKey("C", true, true, true))
		assert.is_false(CopyBox.copyKey("C", false, true, true))
		assert.is_false(CopyBox.copyKey("C", true, false, true))
		assert.is_false(CopyBox.copyKey("C", true, true, false))
		assert.is_false(CopyBox.copyKey("V", true, true, true))
	end)

	-- L4.4 ruling 2: /fs link puts a character's site page in the box instead of the export.
	it("holds a /fs link page under its own leads, with nothing about the export", function()
		local link = { url = "foreversixty.gg/character/us/pvp/bow-jackzon",
			name = "Bow Jackzon" }
		local copy = model({ link = link, ack = ACK, savedAt = "2026-11-04 14:02", simInUse = true,
			nextStep = "Next talent" })
		assert.are.equal(link.url, copy.text)
		assert.is_true(copy.selected)
		assert.are.same({ text = string.format(L.dialogLinkLead, "Bow Jackzon"), hexKey = "body" }, copy.lead)
		assert.are.equal("Bow Jackzon's page on " .. L.siteName .. ". Press Ctrl+C, then paste it in your browser.",
			copy.lead.text)
		assert.is_nil(copy.seen)
		assert.is_nil(copy.sim)
		assert.is_nil(copy.simNext)
		assert.is_nil(copy.companion)
		local copied = model({ link = link, copiedAt = NOV4_1402 })
		assert.are.same({ text = "You copied Bow Jackzon's page. Paste it in your browser.", hexKey = "success" },
			copied.lead)
	end)

	-- Fix round 2, item 6: a site address is read, so it is not muted; the export is a code.
	it("draws a /fs link page in the tooltip text colour and the export muted", function()
		local link = { url = "foreversixty.gg/character/us/pvp/bow-jackzon", name = "Bow Jackzon" }
		assert.are.equal("tooltipText", model({ link = link }).textHex)
		assert.are.equal("tooltipText", model({ link = link, copiedAt = NOV4_1402 }).textHex)
		assert.are.equal(CopyBox.CODE_TEXT, model({ code = "FS1:abc" }).textHex)
		assert.are.equal("muted", model({ code = "FS1:abc" }).textHex)
	end)

	it("says why there is nothing to copy", function()
		local copy = model({ code = false, reason = "No export" })
		assert.are.equal("", copy.text)
		assert.is_false(copy.selected)
		assert.are.same({ text = "No export", hexKey = "muted" }, copy.lead)
	end)

	it("says the site saw this export when the ack is at or after the save", function()
		-- A.2: an age on the chat's clock, never a time of day (the ack is 14:03; now is 15:02).
		assert.are.equal("Site has your save from 59 min ago", model({ ack = ACK, savedAt = "2026-11-04 14:02" }).seen)
		assert.are.equal(string.format(L.dialogSeen, "59 min ago"), model({ ack = ACK }).seen)
		-- The same age whatever the player's offset from UTC: it is a difference of two instants.
		assert.are.equal("Site has your save from 59 min ago",
			model({ ack = ACK, savedAt = "2026-11-04 15:02", clock = CopyBox.utcClock(3600, NOV4_1402 + 3600) }).seen)
	end)

	it("words an age: just now, minutes, hours and minutes, days (A.2)", function()
		local seen = CopyBox.parseUtc(ACK.export_seen_at)
		local function ago(seconds)
			return CopyBox.ago(seen, CopyBox.utcClock(0, seen + seconds))
		end
		assert.are.equal("just now", ago(0))
		assert.are.equal("just now", ago(59))
		assert.are.equal("just now", ago(-30))
		assert.are.equal("1 min ago", ago(60))
		assert.are.equal("35 min ago", ago(35 * 60))
		assert.are.equal("1 h ago", ago(3600))
		assert.are.equal("1 h 35 min ago", ago(3600 + 35 * 60 + 20))
		assert.are.equal("23 h 59 min ago", ago(86399))
		assert.are.equal("1 day ago", ago(86400))
		assert.are.equal("3 days ago", ago(3 * 86400 + 5000))
		assert.are.equal("Site has your save from 1 h 35 min ago",
			model({ ack = ACK, clock = CopyBox.utcClock(0, seen + 3600 + 35 * 60) }).seen)
		assert.are.equal("Site has your save from just now",
			model({ ack = ACK, clock = CopyBox.utcClock(0, seen + 10) }).seen)
	end)

	it("says nothing has been sent when no ack ever came, and nothing about a /fs link page (A.2)", function()
		assert.are.equal("Not sent to the site yet \194\183 log out to send", model().seen)
		assert.are.equal(L.dialogNotSent, model().seen)
		assert.is_nil(model({ link = { url = "foreversixty.gg/x", name = "Bob" } }).seen)
	end)

	it("waits for the site after a real copy until an ack at or after it arrives (fix 3, 5)", function()
		local copied = model({ ack = ACK, savedAt = "2026-11-04 14:02", copiedAt = NOV4_1402 + 120 })
		assert.are.equal(L.dialogWaitingSite, copied.seen)
		assert.are.equal("Waiting for the site to see this copy. It answers at your next login.", copied.seen)
		local seenAfter = model({ ack = ACK, savedAt = "2026-11-04 14:02", copiedAt = NOV4_1402 + 30 })
		assert.are.equal(string.format(L.dialogSeen, "59 min ago"), seenAfter.seen)
		-- No ack, no companion: nothing to wait for; it was not sent, the companion lines say why.
		assert.are.equal(L.dialogNotSent, model({ copiedAt = NOV4_1402 }).seen)
	end)

	it("says the site's copy is older in one line (fix 5, 11)", function()
		assert.are.equal("Site has your save from 59 min ago. Yours is newer: log out to send it.",
			model({ ack = ACK, savedAt = "2026-11-04 14:05" }).seen)
	end)

	it("says only that the sim is done while its weights are in use and the message is undated (fix 7, 1)", function()
		-- Today's weights message carries no time and no request says "done": no copy is named
		-- and a lingering "queued" never reads as a new sim (fix round 7 ruling).
		local queued = { export_seen_at = ACK.export_seen_at, sim_request_state = "queued" }
		local done = model({ ack = queued, simInUse = true, nextStep = "Take Deflection (1 of 2)" })
		assert.are.equal("Sim done · your sim weights are in use", done.sim)
		assert.are.equal("Take Deflection (1 of 2)", done.simNext)
		assert.are.equal(L.dialogSimDone, model({ ack = ACK, simInUse = true }).sim)
		assert.are.equal(L.dialogSimDone, model({ simInUse = true }).sim)
		assert.is_nil(model({ simInUse = true, nextStep = "" }).simNext)
		-- The request's own lines only while no sim weights are in use.
		assert.are.equal("Sim queued for the 14:03 copy.", model({ ack = queued, simInUse = false }).sim)
		assert.is_nil(model({ ack = queued }).simNext)
	end)

	it("names the copy, and a newer request, once the weights message is dated (fix 7, 1; lights up with L6.11)",
		function()
			local today = model({ ack = ACK, simInUse = true, simGeneratedAt = "2026-11-04T14:03:00Z" })
			assert.are.equal("Sim done from the 14:03 copy · your sim weights are in use", today.sim)
			local yesterday = model({ simInUse = true, simGeneratedAt = "2026-11-03T20:00:00Z" })
			assert.are.equal("Sim done from yesterday's 20:00 copy · your sim weights are in use", yesterday.sim)
			local older = model({ simInUse = true, simGeneratedAt = "2026-10-09T20:00:00Z" })
			assert.are.equal("Sim done from the 9 Oct 20:00 copy · your sim weights are in use", older.sim)
			local newer = { export_seen_at = ACK.export_seen_at, sim_request_state = "queued",
				requested_at = "2026-11-04T14:30:00Z" }
			assert.are.equal("Sim done from the 14:03 copy · a new sim is queued",
				model({ ack = newer, simInUse = true, simGeneratedAt = "2026-11-04T14:03:00Z" }).sim)
			local stale = { export_seen_at = ACK.export_seen_at, sim_request_state = "queued",
				requested_at = "2026-11-04T13:00:00Z" }
			assert.are.equal("Sim done from the 14:03 copy · your sim weights are in use",
				model({ ack = stale, simInUse = true, simGeneratedAt = "2026-11-04T14:03:00Z" }).sim)
		end)

	it("says the site has an older character when the save is newer than the ack", function()
		assert.are.equal(string.format(L.dialogSiteOlder, "59 min ago"),
			model({ ack = ACK, savedAt = "2026-11-04 14:05" }).seen)
		local older = { export_seen_at = "2026-11-03T20:00:00Z" }
		assert.are.equal(string.format(L.dialogSiteOlder, "19 h 2 min ago"),
			model({ ack = older, savedAt = "2026-11-04 14:00" }).seen)
	end)

	it("says nothing about the site with no ack or an unreadable one", function()
		assert.are.equal(L.dialogNotSent, model().seen)
		assert.is_nil(model({ ack = { export_seen_at = "yesterday" } }).seen)
	end)

	it("explains the companion only when no ack was ever seen, with the site's host", function()
		assert.are.same({ L.dialogNoCompanion, L.dialogCompanionWhat, string.format(L.dialogPasteAtSite, L.siteName) },
			model().companion)
		assert.is_nil(model({ ack = ACK }).companion)
	end)

	it("words the sim request state, with the time it was queued", function()
		local queued = { export_seen_at = ACK.export_seen_at, sim_request_state = "queued" }
		-- Fix 4, 4: the sim belongs to the copy the site saw (the ack's export time), worded by day.
		assert.are.equal("Sim queued for the 14:03 copy.", model({ ack = queued }).sim)
		local yesterday = { export_seen_at = "2026-11-03T20:00:00Z", sim_request_state = "queued" }
		assert.are.equal("Sim queued for yesterday's 20:00 copy.", model({ ack = yesterday }).sim)
		local older = { export_seen_at = "2026-10-09T20:00:00Z", sim_request_state = "queued" }
		assert.are.equal("Sim queued for the 9 Oct 20:00 copy.", model({ ack = older }).sim)
		assert.are.equal(L.dialogSimQueued, model({ ack = { sim_request_state = "queued" } }).sim)
		for _, state in ipairs({ "duplicate", "invalid" }) do
			assert.are.equal(L.dialogSimState[state],
				model({ ack = { export_seen_at = ACK.export_seen_at, sim_request_state = state } }).sim)
		end
		assert.are.equal(L.dialogSimFailed, model({ ack = { sim_request_state = "needs_premium" } }).sim)
		assert.are.equal(L.dialogSimFailed, model({ ack = { sim_request_state = "exploded" } }).sim)
		assert.is_nil(model({ ack = ACK }).sim)
	end)

	it("sizes the export box in whole lines from the measured text, capped by the room (fix 2, 1 and 9)", function()
		-- A 14 px first line and a 13 px advance: 5 lines of text measure 14 + 4 * 13 = 66.
		local lines = CopyBox.boxLines(66, 14, 13, 200)
		assert.are.same({ total = 5, visible = 5, height = 66, scroll = false }, lines)
		-- Room for 3 whole lines (14 + 2 * 13 = 40 <= 50 < 53): never a fourth partial one.
		assert.are.same({ total = 5, visible = 3, height = 40, scroll = true }, CopyBox.boxLines(66, 14, 13, 50))
		-- A measure a pixel off still counts whole lines.
		assert.are.equal(5, CopyBox.boxLines(67.4, 14, 13, 200).total)
		assert.are.same({ total = 1, visible = 1, height = 14, scroll = false }, CopyBox.boxLines(nil, 14, 13, 200))
		assert.are.equal(1, CopyBox.boxLines(66, 14, 13, 5).visible)
	end)

	it("reads the outbox's save time only when the outbox is this character's", function()
		local db = { outbox = { export = { character = "Bob-Ashbringer", saved_at = "2026-11-04 14:02" },
			sim_request = { character = "Bob-Ashbringer", requested_at = "2026-11-04 13:40" } } }
		assert.are.equal("2026-11-04 14:02", CopyBox.savedAtFor(db, "Bob-Ashbringer"))

		assert.is_nil(CopyBox.savedAtFor(db, "Alice-Ashbringer"))

		assert.is_nil(CopyBox.savedAtFor({}, "Bob-Ashbringer"))
		assert.is_nil(CopyBox.savedAtFor(nil, "Bob-Ashbringer"))
	end)
end)


describe("CopyBox, opening", function()
	local helper = require("spec_helper")
	local mock = require("wow_mock")
	local Hub, opened

	before_each(function()
		mock.install({ class = { name = "Warrior", token = "WARRIOR" } })
		Hub = helper.load("Hub")
		CopyBox = helper.load("CopyBox")
		opened = {}
		Hub.open = function(id, options)
			opened[#opened + 1] = { id = id, options = options }
			return id
		end
	end)

	after_each(function()
		Hub.disabled = nil
		mock.uninstall()
	end)

	it("/fs copy opens CopyBox: the window with the export selected", function()
		local Options = helper.load("Options")
		assert.are.same({}, Options.handle("copy"))
		assert.are.same({ { id = "me", options = { focus = "copy" } } }, opened)
	end)

	it("/fs link opens the link box on a character's site page", function()
		local Options = helper.load("Options")
		assert.are.same({}, Options.handle("link Smoke Gouda"))
		assert.are.equal(1, #opened)
		assert.are.equal("copy", opened[1].options.focus)
		assert.are.same({ url = "foreversixty.gg/character/us/normal/smoke-gouda", name = "Smoke Gouda" },
			opened[1].options.link)
	end)

	it("opens a link under its own two leads, and refuses a link while the window is off", function()
		assert.is_true(CopyBox.openLink("foreversixty.gg/log/1", "Bob", { lead = "Lead", copied = "Copied" }))
		assert.are.same({ url = "foreversixty.gg/log/1", name = "Bob", lead = "Lead", copied = "Copied" },
			opened[1].options.link)
		Hub.disabled = true
		assert.is_false(CopyBox.openLink("foreversixty.gg/log/1", "Bob"))
		assert.are.equal(1, #opened)
	end)
end)

-- The box on the Me tab (raid first, Task A2): CopyBox.open draws it in the tab's right column, only a real
-- Ctrl+C in the focused, wholly selected box claims a copy, and Escape gives the column back. Driven through
-- the client mock because the claim lives in a key handler on the real box.
describe("CopyBoxFrame, the box on the Me tab", function()
	local helper = require("spec_helper")
	local mock = require("wow_mock")
	local DATA = {
		build = "1.60.1.70291",
		classes = { warrior = { tabs = {
			{ name = "Arms", talents = {} }, { name = "Fury", talents = {} }, { name = "Protection", talents = {} },
		} } },
		weights = {},
	}
	local state, Frame, Hub, MeFrame, savedTime, savedControl, control

	before_each(function()
		state = mock.install({
			class = { name = "Warrior", token = "WARRIOR" }, race = { name = "Human", token = "Human" },
			realm = "Ashbringer", region = 1, playerName = "Bob",
			talents = { { name = "Arms", talents = {} }, { name = "Fury", talents = {} },
				{ name = "Protection", talents = {} } },
		})
		require("Theme").reset()
		_G.ForeverSixtyDB = {}
		_G.ForeverSixtyInbox = nil
		savedTime, savedControl = _G.time, _G.IsControlKeyDown
		_G.time = function()
			return 1793800920
		end
		control = false
		_G.IsControlKeyDown = function()
			return control
		end
		helper.load("Prefs")
		helper.load("Widgets")
		helper.load("Export")
		helper.load("Chip")
		CopyBox = helper.load("CopyBox")
		Frame = helper.load("CopyBoxFrame")
		helper.load("MeTab")
		-- MeFrame registers a hub tab, so loading it builds a fresh hub (spec_helper.HUB_TABS).
		MeFrame = helper.load("MeFrame")
		Hub = require("Hub")
		MeFrame.data, Hub.data = DATA, DATA
		assert.is_true(CopyBox.open())
		mock.runTimers(state)
	end)

	after_each(function()
		_G.time, _G.IsControlKeyDown = savedTime, savedControl
		mock.uninstall()
	end)

	local function box()
		return Frame.parts.box
	end

	local function press(key)
		box():GetScript("OnKeyDown")(box(), key)
	end

	local function claimed()
		local before = L.dialogYouCopied:match("^(.-)%%s")
		return Frame.parts.lead:GetText():sub(1, #before) == before
	end

	it("opens the Me tab with the export selected in a focused box and no claim", function()
		assert.are.equal("me", Hub.active)
		assert.is_true(MeFrame.copying)
		assert.is_true(box():HasFocus())
		assert.is_true(Frame.selected)
		assert.are.equal(L.dialogSelectedLead, Frame.parts.lead:GetText())
		assert.are.equal(L.meCopyEscBack, Hub.footer.escape:GetText())
	end)

	it("holds the export byte for byte in the box Ctrl+C copies from", function()
		local export = require("Export").string(DATA)
		assert.are.equal(export, box():GetText())
		assert.is_nil(box():GetText():find(Frame.BREAK, 1, true))
	end)

	it("claims the copy on Ctrl+C in the focused, selected box, and keeps the box selected", function()
		control = true
		local height = Frame.parts.field.height
		press("C")
		assert.is_true(claimed())
		assert.is_truthy(Frame.parts.lead:GetText():find(L.siteName, 1, true))
		mock.runTimers(state)
		assert.is_true(box():HasFocus())
		assert.is_true(Frame.selected)
		assert.are.equal(height, Frame.parts.field.height)
		press("C")
		assert.is_true(claimed())
	end)

	it("claims nothing for a plain C, an unfocused box, or a click that placed the cursor", function()
		press("C")
		assert.is_false(claimed())
		box():ClearFocus()
		control = true
		press("C")
		assert.is_false(claimed())
		box():SetFocus()
		box():GetScript("OnMouseDown")(box())
		press("C")
		assert.is_false(claimed())
		assert.is_nil(Frame.copiedAt)
	end)

	it("selects it all again on a click in the box, claiming nothing", function()
		box():GetScript("OnMouseDown")(box())
		box():GetScript("OnMouseUp")(box())
		assert.is_false(claimed())
		assert.is_true(Frame.selected)
	end)

	it("puts the export's summary and the site's line under the box", function()
		local parts = Frame.parts
		assert.are.equal(CopyBox.exportSummary(Frame.exportCode), parts.summary:GetText())
		assert.is_true(mock.lastCall(parts.field, "SetPoint")[5] > mock.lastCall(parts.lead, "SetPoint")[5])
		assert.is_true(mock.lastCall(parts.lead, "SetPoint")[5] > mock.lastCall(parts.summary, "SetPoint")[5])
		assert.are.equal("Not sent to the site yet \194\183 log out to send", parts.seen:GetText())
	end)

	it("gives the column back on Escape, and drops the claim", function()
		control = true
		press("C")
		box():GetScript("OnEscapePressed")(box())
		assert.is_nil(MeFrame.copying)
		assert.is_nil(Frame.copiedAt)
		assert.is_false(Frame.parts.field:IsShown())
		assert.is_true(Hub.isShown())
		assert.are.equal("me", Hub.active)
		-- A second Escape closes the window.
		Hub.escape()
		assert.is_false(Hub.isShown())
	end)

	it("holds a /fs link page selected in the box, and the export again after it closes", function()
		local url = "foreversixty.gg/character/us/normal/smoke-gouda"
		assert.is_true(CopyBox.openLink(url, "Smoke Gouda"))
		mock.runTimers(state)
		assert.are.equal(url, box():GetText())
		assert.is_true(box():HasFocus())
		assert.are.equal(string.format(L.dialogLinkLead, "Smoke Gouda"), Frame.parts.lead:GetText())
		assert.is_false(Frame.parts.summary:IsShown())
		control = true
		press("C")
		assert.are.equal(string.format(L.dialogLinkCopied, "Smoke Gouda"), Frame.parts.lead:GetText())
		Hub.close()
		assert.is_true(CopyBox.open())
		assert.are.equal(require("Export").string(DATA), box():GetText())
		assert.are.same({}, state.clientWrites)
	end)

	it("scrolls the export with the wheel past its two lines, with the thumb shown", function()
		local parts = Frame.parts
		parts.display.GetStringHeight = function()
			return 40 * 14
		end
		Frame.draw(true, 0)
		assert.is_true(parts.lines.scroll)
		assert.is_true(parts.bar.thumb:IsShown())
		parts.clip:GetScript("OnMouseWheel")(parts.clip, -1)
		assert.are.equal(1, Frame.offset)
	end)

	it("shows a no-export reason in place of the box", function()
		local reason = "This character's export cannot be built on this client right now, so there is nothing to copy."
		require("Export").string = function()
			return nil, reason
		end
		Hub.close()
		CopyBox.open()
		assert.is_false(Frame.parts.field:IsShown())
		assert.are.equal(reason, Frame.parts.lead:GetText())
	end)

	it("says the sim failed when the inbox's newest sim result did", function()
		_G.ForeverSixtyInbox = { format = 2, messages = { { type = "sim_result", failed = true } } }
		Hub.close()
		CopyBox.open()
		assert.are.equal(L.dialogSimFailed, Frame.parts.sim:GetText())
	end)
end)
