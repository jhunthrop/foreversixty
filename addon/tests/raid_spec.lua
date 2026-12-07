-- addon/tests/raid_spec.lua
-- Maybe sign-ups (docs/superpowers/plans/2026-12-06-applications-and-signups.md Task 4): five answers in
-- the site's order, Going, Late, Bench, Maybe, Can't; Maybe rendered as itself, and an answer this build
-- does not know (a later site's) as Bench rather than an error.
local helper = require("spec_helper")
local mock = require("wow_mock")
local L = require("Locale")

describe("Raid answers, Maybe included", function()
	local GuildRaid, Officer, Codec

	before_each(function()
		mock.install({ class = { name = "Hunter", token = "HUNTER" }, playerName = "Velisandre",
			globals = { date = os.date } })
		require("Theme").reset()
		helper.load("Export")
		GuildRaid = helper.load("GuildRaid")
		Officer = helper.load("Officer")
		Codec = require("Codec")
	end)

	after_each(function()
		mock.uninstall()
	end)

	it("offers five answers in the site's order with the site's labels", function()
		assert.are.same({ "in", "late", "bench", "maybe", "out" }, GuildRaid.ANSWERS)
		local labels = {}
		for _, answer in ipairs(GuildRaid.ANSWERS) do
			labels[#labels + 1] = L.guildAnswers[answer]
		end
		assert.are.same({ "Going", "Late", "Bench", "Maybe", "Can't" }, labels)
	end)

	it("shows Maybe as Maybe and an unknown answer as Bench", function()
		assert.are.equal("maybe", GuildRaid.answerOf({ answer = "maybe" }).answer)
		assert.are.equal("bench", GuildRaid.answerOf({ answer = "tentative" }).answer)
		assert.are.equal("none", GuildRaid.answerOf({ answer = "" }).answer)
		assert.are.equal("Maybe", GuildRaid.answerWords(GuildRaid.answerOf({ answer = "maybe" })).word)
		assert.are.equal("maybe", Officer.answerOf({ answer = "maybe" }))
		assert.are.equal("bench", Officer.answerOf({ answer = "tentative" }))
		assert.are.equal("none", Officer.answerOf(nil))
	end)

	it("reads a roster's Maybe count, and 0 from a site that sends none", function()
		local message = { type = "raid_roster", raid_id = 7, raid = "Molten Core", starts_at = "2026-12-10T02:00:00Z",
			signups = { ["in"] = 10, late = 2, bench = 1, maybe = 3, out = 4, none = 5 } }
		local roster = Codec.readRaidRoster(message)
		assert.are.equal(3, roster.signups.maybe)
		assert.are.equal(12, roster.coming)
		message.signups.maybe = nil
		assert.are.equal(0, Codec.readRaidRoster(message).signups.maybe)
		local counts = GuildRaid.signups(Codec.readRaidRoster(message)).counts
		assert.are.equal(#GuildRaid.ANSWERS + 1, #counts)
	end)
end)
