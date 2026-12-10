-- addon/tests/addon_tour_spec.lua
-- The addon-tour lane (owner 2026-11-11), folded into the window (design/specs/2026-11-13-addon-hub.md 4.1):
-- Me's Set up asks the spec question with the class's specs, and ticks it with the spec's name once the
-- player's own talents name one. The addon follows no build, so the step links no tab.
local helper = require("spec_helper")
local mock = require("wow_mock")
local L = require("Locale")

local DATA = {
	build = "1.60.1.70291",
	classes = { warrior = { tabs = {
		{ name = "Arms", talents = {
			{ name = "Improved Heroic Strike", tier = 1, column = 1, maxRank = 3 },
			{ name = "Deflection", tier = 1, column = 2, maxRank = 5 },
		} },
		{ name = "Fury", talents = { { name = "Cruelty", tier = 1, column = 3, maxRank = 5 } } },
		{ name = "Protection", talents = { { name = "Shield Specialization", tier = 1, column = 2, maxRank = 5 } } },
	} } },
	weights = { ["warrior-arms"] = { strength = 1 }, ["warrior-fury"] = { strength = 1 } },
	defaultBuilds = {
		["warrior-arms"] = {
			leveling = { name = "Arms leveling", order = { { 1, 1, 1 }, { 1, 1, 1 }, { 1, 1, 2 } } },
			raid = { name = "Arms raid", order = { { 1, 1, 2 }, { 2, 1, 3 } } },
		},
		["warrior-fury"] = {
			leveling = { name = "Fury leveling", order = { { 2, 1, 3 }, { 2, 1, 3 } } },
			raid = { name = "Fury raid", order = { { 2, 1, 3 } } },
		},
	},
}

local UNDECIDED = { { name = "Arms", talents = { { name = "Improved Heroic Strike", tier = 1, column = 1, rank = 1,
	maxRank = 3 } } }, { name = "Fury", talents = { { name = "Cruelty", tier = 1, column = 3, rank = 1, maxRank = 5 } } },
	{ name = "Protection", talents = {} } }

describe("Me's Set up for an undecided warrior (spec 2026-11-13-addon-hub 4.1)", function()
	local Onboarding, Hub

	before_each(function()
		mock.install({ class = { name = "Warrior", token = "WARRIOR" }, level = 13, playerName = "Bob",
			realm = "Ashbringer", region = 1, talents = UNDECIDED })
		helper.load("Theme").reset()
		_G.ForeverSixtyDB = {}
		_G.ForeverSixtyInbox = nil
		helper.load("Prefs")
		helper.load("Widgets")
		helper.load("Export")
		helper.load("Talents")
		helper.load("Chip")
		helper.load("MeFrame").data = DATA
		Hub = require("Hub")
		Hub.data = DATA
		Onboarding = helper.load("Onboarding")
	end)

	after_each(function()
		_G.ForeverSixtyDB = nil
		mock.uninstall()
	end)

	it("asks for the spec with the class's specs from the data, and links no tab", function()
		local first = Onboarding.steps(Onboarding.inputs(DATA)).rows[1]
		assert.is_false(first.done)
		assert.are.equal(L.hubPickSpec, first.line)
		assert.are.equal("Spend your talent points", first.line)
		assert.are.equal("Arms · Fury", first.sub)
		assert.is_nil(first.tab)
	end)

	it("ticks the step with the spec's name once the talents name one", function()
		local Context = require("Context")
		local current = Context.currentSpec
		Context.currentSpec = function()
			return "warrior-arms"
		end
		local first = Onboarding.steps(Onboarding.inputs(DATA)).rows[1]
		Context.currentSpec = current
		assert.is_true(first.done)
		assert.are.equal("Arms", first.sub)
	end)

	it("opens on Me with the question's step and no link beside it", function()
		assert.is_true(Onboarding.open())
		assert.are.equal("me", Hub.active)
		local row = Onboarding.section.rows[1]
		assert.are.equal(L.hubPickSpec, row.line:GetText())
		assert.are.equal("Arms · Fury", row.sub:GetText())
		assert.is_false(row.open:IsShown())
	end)
end)
