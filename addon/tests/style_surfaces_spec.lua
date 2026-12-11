-- addon/tests/style_surfaces_spec.lua
-- Playstyles on the addon's surfaces (design/specs/2026-12-07-survival-playstyles.md 4.7), all behind
-- the style's `enabled` flag in Data.lua's specStyles. Off (the shipped data today): the hub footer and
-- the BiS reads are exactly as before and no style is saved. On (a test Data table with the weave style
-- switched on and its data under "hunter-survival:weave"): the spec list never offers the weave as a
-- spec of its own, a saved weave choice puts the one muted marker line in the hub footer, and BiS reads
-- the weave band. The spec itself always comes from the player's own talents (Context.currentSpec).
local helper = require("spec_helper")
local mock = require("wow_mock")
local Data = require("Data")

local SPEC = "hunter-survival"
local WEAVE_KEY = "hunter-survival:weave"

local function copy(source)
	local out = {}
	for key, value in pairs(source) do
		out[key] = value
	end
	return out
end

--- The shipped data with the hunter's raid builds (the nightly's shape: tree point totals, never read
--- from the real Data.lua, which the regen replaces), Survival's styles listed (weave `enabled` as
--- given) and, when enabled, the weave's own raid build and BiS beside the spec's.
local function styledData(enabled)
	local data = copy(Data)
	data.raidBuilds = {
		["hunter-beast-mastery"] = { points = { 31, 20, 0 } },
		["hunter-marksmanship"] = { points = { 0, 31, 20 } },
		[SPEC] = { points = { 0, 20, 31 } },
	}
	data.specStyles = { [SPEC] = {
		{ id = "melee", label = "Melee", default = true, fromLevel = 1, logChecked = true, enabled = true },
		{ id = "weave", label = "Weave", default = false, fromLevel = 60, logChecked = false, enabled = enabled,
			detect = { tab = 2, ownTab = 3, minPoints = 15 } },
	} }
	if enabled then
		data.raidBuilds[WEAVE_KEY] = { points = { 0, 20, 31 } }
		data.bis = copy(Data.bis)
		data.bis[WEAVE_KEY] = Data.bis[SPEC]
	end
	return data
end

describe("playstyles on the addon's surfaces", function()
	local Chip, Context, Hub, ItemTooltip

	local function load(data, level)
		mock.install({ class = { name = "Hunter", token = "HUNTER" }, level = level or 60,
			playerName = "Bob", realm = "Ashbringer", region = 1,
			talents = helper.decidedTalents({ "Beast Mastery", "Marksmanship", "Survival" }, 3) })
		require("Theme").reset()
		_G.ForeverSixtyDB = {}
		_G.ForeverSixtyInbox = nil
		for _, name in ipairs({ "Prefs", "Widgets", "Cards", "Export", "Talents", "Style", "Gear", "Progress" }) do
			helper.load(name)
		end
		Context = helper.load("Context")
		Chip = helper.load("Chip")
		Chip.data = data
		ItemTooltip = helper.load("ItemTooltip")
		Hub = helper.load("Hub")
		Hub.data = data
	end

	--- The hub open on a tab of its own, its footer drawn.
	local function openHub()
		Hub.register({ id = "me", label = "Me", build = function() end })
		Hub.open()
		Hub.setHints(nil, nil)
	end

	after_each(function()
		_G.ForeverSixtyDB = nil
		mock.uninstall()
	end)

	describe("with the weave switched off", function()
		local data

		before_each(function()
			data = styledData(false)
			load(data)
		end)

		it("reads the spec from the player's own talents and saves no style", function()
			assert.are.equal(SPEC, Context.currentSpec(data))
			assert.are.equal("melee", Context.currentStyle(data, SPEC))
			assert.is_false(Context.rememberStyle(data, SPEC, "weave"))
			assert.is_nil(_G.ForeverSixtyDB.style)
		end)

		it("shows no marker in the hub footer", function()
			assert.is_nil(Hub.styleMarker(data, SPEC, "weave"))
			openHub()
			assert.is_false(Hub.footer.marker:IsShown())
		end)

		it("reads the spec's own BiS", function()
			assert.are.equal(SPEC, Context.bisSpec(data, SPEC))
			assert.are.equal(SPEC, ItemTooltip.baseContext(data).bisSpec)
		end)
	end)

	describe("with the weave switched on", function()
		local data

		before_each(function()
			data = styledData(true)
			load(data)
		end)

		it("never lists the weave as a spec of its own", function()
			local slugs = {}
			for _, spec in ipairs(Chip.pathSpecs(data, "hunter")) do
				assert.are_not.equal(WEAVE_KEY, spec.slug)
				slugs[#slugs + 1] = spec.slug
			end
			assert.is_true(#slugs > 0)
		end)

		it("saves the weave and going back to melee", function()
			assert.is_true(Context.rememberStyle(data, SPEC, "weave"))
			assert.are.equal("weave", _G.ForeverSixtyDB.style[SPEC])
			assert.are.equal("weave", Context.currentStyle(data, SPEC))
			assert.is_true(Context.rememberStyle(data, SPEC, nil))
			assert.are.equal("melee", _G.ForeverSixtyDB.style[SPEC])
			assert.are.equal("melee", Context.currentStyle(data, SPEC))
		end)

		it("shows the marker line in the hub footer while the weave is shown", function()
			assert.are.equal("Weave is simmed, not yet checked against logs.", Hub.styleMarker(data, SPEC, "weave"))
			assert.is_nil(Hub.styleMarker(data, SPEC, "melee"))
			Context.rememberStyle(data, SPEC, "weave")
			openHub()
			assert.is_true(Hub.footer.marker:IsShown())
			assert.are.equal("Weave is simmed, not yet checked against logs.", Hub.footer.marker:GetText())
			Context.rememberStyle(data, SPEC, "melee")
			Hub.setHints(nil, nil)
			assert.is_false(Hub.footer.marker:IsShown())
		end)

		it("reads the weave band for the BiS gap and the tooltips", function()
			Context.rememberStyle(data, SPEC, "weave")
			assert.are.equal(WEAVE_KEY, Context.bisSpec(data, SPEC))
			assert.are.equal(WEAVE_KEY, ItemTooltip.baseContext(data).bisSpec)
			Context.rememberStyle(data, SPEC, "melee")
			assert.are.equal(SPEC, Context.bisSpec(data, SPEC))
		end)
	end)
end)
