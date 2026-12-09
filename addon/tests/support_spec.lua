-- addon/tests/support_spec.lua
-- Guild support (docs/superpowers/plans/2026-12-06-guild-support.md, task 7): the supporter's own
-- client posts one guild-chat thank-you line per new support, never twice for the same
-- support_id, and the player tooltip shows "Supporter" for a name the guild's roster lists.
require("spec_helper")
local L = require("Locale")
local Support = require("Support")
local PlayerTooltip = require("PlayerTooltip")

local KEY = "us/pvp/bow-jackzon"

local function inbox()
	return {
		format = 2,
		messages = {
			{ type = "support_thanks", character = KEY, support_id = 7, guild_name = "Caffeine", boosts = 3 },
			{ type = "support_thanks", character = "us/pvp/someone-else", support_id = 8, guild_name = "Caffeine", boosts = 1 },
			{ type = "support_roster", character = KEY, guild_name = "Caffeine", level = 1, supporters = "Bow Jackzon,Smoke" },
		},
	}
end

describe("Support", function()
	it("posts the thank-you line once even when the message comes twice", function()
		local sent, thanked = {}, {}
		local send = function(text, channel)
			sent[#sent + 1] = { text = text, channel = channel }
		end
		assert.are.equal(1, Support.thank(inbox(), KEY, "Bow Jackzon", thanked, send))
		assert.are.equal(0, Support.thank(inbox(), KEY, "Bow Jackzon", thanked, send))
		assert.are.equal(1, #sent)
		assert.are.equal("Bow Jackzon is now supporting the guild on Forever Sixty", sent[1].text)
		assert.are.equal("GUILD", sent[1].channel)
		assert.is_true(thanked["7"])
	end)

	it("posts nothing without a name or a sender", function()
		assert.are.equal(0, Support.thank(inbox(), KEY, nil, {}, function() end))
		assert.are.equal(0, Support.thank(inbox(), KEY, "Bow Jackzon", {}, nil))
	end)

	it("says Supporter only for a listed name", function()
		assert.is_true(Support.isSupporter(inbox(), KEY, "Smoke"))
		assert.is_true(Support.isSupporter(inbox(), KEY, "Smoke-ClassicBetaPvP"))
		assert.is_true(Support.isSupporter(inbox(), KEY, "bow jackzon"))
		assert.is_false(Support.isSupporter(inbox(), KEY, "Facep Alm"))
		assert.is_false(Support.isSupporter(nil, KEY, "Smoke"))
		local entry = PlayerTooltip.supporterLine(true)
		-- The level I wax seal leads the word, as every Boost mark does.
		local Ledger = require("Ledger")
		local Theme = require("Theme")
		assert.are.equal(Ledger.sealMarkup(nil, Theme.SIZES.tooltipSeal) .. " " .. L.supporterLine, entry.text)
		assert.is_nil(PlayerTooltip.supporterLine(false))
	end)
end)
