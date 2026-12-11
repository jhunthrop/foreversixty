-- addon/tests/style_surfaces_spec.lua
-- Playstyles on the addon's surfaces (design/specs/2026-12-07-survival-playstyles.md 4.7), all behind
-- the style's `enabled` flag in Data.lua's specStyles. Off (the shipped data today): the builds window,
-- the build's name, the hub footer and the BiS reads are exactly as before. On (a test Data table with
-- the weave style switched on and its data under "hunter-survival:weave"): the Survival block splits
-- into "Survival, melee" and "Survival, weave", following the weave build saves the style and names it
-- "Survival (weave)", the hub footer carries the one muted marker line, and BiS reads the weave band.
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

--- The shipped data with Survival's styles listed (weave `enabled` as given) and, when enabled, the
--- weave's own builds and BiS beside the spec's. The weave raid build is the melee raid build less its
--- last point: a different plan, so Following can only mark one of the two.
local function styledData(enabled)
	local data = copy(Data)
	data.specStyles = { [SPEC] = {
		{ id = "melee", label = "Melee", default = true, fromLevel = 1, logChecked = true, enabled = true },
		{ id = "weave", label = "Weave", default = false, fromLevel = 60, logChecked = false, enabled = enabled,
			detect = { tab = 2, ownTab = 3, minPoints = 15 } },
	} }
	if enabled then
		local raid = Data.defaultBuilds[SPEC].raid
		local order = {}
		for index = 1, #raid.order - 1 do
			order[index] = raid.order[index]
		end
		data.defaultBuilds = copy(Data.defaultBuilds)
		data.defaultBuilds[WEAVE_KEY] = { raid = { name = "Survival raid", why = "Melee weaving Aimed Shot", order = order } }
		data.bis = copy(Data.bis)
		data.bis[WEAVE_KEY] = Data.bis[SPEC]
	end
	return data
end

local function blockNames(blocks)
	local names = {}
	for _, block in ipairs(blocks) do
		names[#names + 1] = block.name
	end
	return names
end

describe("playstyles on the addon's surfaces", function()
	local Follow, Chip, BuildsPane, Hub, ItemTooltip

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
		Follow = helper.load("Follow")
		Chip = helper.load("Chip")
		Chip.data = data
		Chip.afterChoice = function() end
		ItemTooltip = helper.load("ItemTooltip")
		BuildsPane = helper.load("BuildsPane")
		Hub = helper.load("Hub")
		Hub.data = data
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

		it("lists Survival as one block, as today", function()
			local names = blockNames(BuildsPane.blocks(data, "hunter", 60, nil, {}))
			assert.are.same({ "Beast Mastery", "Marksmanship", "Survival" }, names)
			local shipped = blockNames(BuildsPane.blocks(Data, "hunter", 60, nil, {}))
			assert.are.same(shipped, names)
		end)

		it("names the Survival build as today and saves no style", function()
			local build = Chip.choosePath(SPEC, "raid")
			assert.are.equal(SPEC, build.spec)
			assert.is_nil(build.style)
			assert.are.equal("Survival raid build", Follow.buildName(data, build))
			assert.is_nil(_G.ForeverSixtyDB.style)
		end)

		it("never follows a weave build the data does not switch on", function()
			local build = Chip.choosePath(WEAVE_KEY, "raid")
			assert.is_not_nil(build)
			assert.are.equal(SPEC, build.spec)
			assert.is_nil(build.style)
			assert.is_nil(_G.ForeverSixtyDB.style)
		end)

		it("shows no marker in the hub footer", function()
			Chip.choosePath(SPEC, "raid")
			assert.is_nil(Hub.styleMarker(data, SPEC, "weave"))
			Hub.register({ id = "builds", label = "builds", order = 1, build = function() end })
			Hub.open()
			Hub.setHints(nil, nil)
			assert.is_false(Hub.footer.marker:IsShown())
		end)

		it("reads the spec's own BiS", function()
			Chip.choosePath(SPEC, "raid")
			assert.are.equal(SPEC, require("Context").bisSpec(data, SPEC))
			assert.are.equal(SPEC, ItemTooltip.baseContext(data).bisSpec)
		end)
	end)

	describe("with the weave switched on", function()
		local data

		before_each(function()
			data = styledData(true)
			load(data)
		end)

		it("lists the spec's builds by style, never the weave as a spec of its own", function()
			local blocks = BuildsPane.blocks(data, "hunter", 60, nil, {})
			assert.are.same({ "Beast Mastery", "Marksmanship", "Survival, melee", "Survival, weave" }, blockNames(blocks))
			local weave = blocks[4]
			assert.are.equal(WEAVE_KEY, weave.spec)
			assert.are.equal(WEAVE_KEY, weave.rows[1].spec)
			for _, spec in ipairs(Chip.pathSpecs(data, "hunter", nil, 60)) do
				assert.are_not.equal(WEAVE_KEY, spec.slug)
			end
		end)

		it("hides the weave block below its level", function()
			local names = blockNames(BuildsPane.blocks(data, "hunter", 42, nil, {}))
			assert.are.same({ "Beast Mastery", "Marksmanship", "Survival" }, names)
		end)

		it("follows the weave build, saves the style and names it Survival (weave)", function()
			local build = Chip.choosePath(WEAVE_KEY, "raid")
			assert.are.equal(SPEC, build.spec)
			assert.are.equal("weave", build.style)
			assert.are.equal("weave", _G.ForeverSixtyDB.style[SPEC])
			assert.are.equal("Survival (weave) raid build", Follow.buildName(data, build))
			local blocks = BuildsPane.blocks(data, "hunter", 60, build, {})
			assert.is_true(blocks[4].rows[1].following)
			assert.is_false(blocks[3].rows[#blocks[3].rows].following)
		end)

		it("goes back to melee and saves that too, the name as today", function()
			Chip.choosePath(WEAVE_KEY, "raid")
			local build = Chip.choosePath(SPEC, "raid")
			assert.is_nil(build.style)
			assert.are.equal("melee", _G.ForeverSixtyDB.style[SPEC])
			assert.are.equal("Survival raid build", Follow.buildName(data, build))
		end)

		it("shows the marker line in the hub footer while the weave is followed", function()
			assert.are.equal("Weave is simmed, not yet checked against logs.", Hub.styleMarker(data, SPEC, "weave"))
			assert.is_nil(Hub.styleMarker(data, SPEC, "melee"))
			Hub.register({ id = "builds", label = "builds", order = 1, build = function() end })
			Chip.choosePath(WEAVE_KEY, "raid")
			Hub.open()
			Hub.setHints(nil, nil)
			assert.is_true(Hub.footer.marker:IsShown())
			assert.are.equal("Weave is simmed, not yet checked against logs.", Hub.footer.marker:GetText())
			Chip.choosePath(SPEC, "raid")
			Hub.setHints(nil, nil)
			assert.is_false(Hub.footer.marker:IsShown())
		end)

		it("reads the weave band for the BiS gap and the tooltips", function()
			Chip.choosePath(WEAVE_KEY, "raid")
			assert.are.equal(WEAVE_KEY, require("Context").bisSpec(data, SPEC))
			assert.are.equal(WEAVE_KEY, ItemTooltip.baseContext(data).bisSpec)
			Chip.choosePath(SPEC, "raid")
			assert.are.equal(SPEC, require("Context").bisSpec(data, SPEC))
		end)
	end)
end)
