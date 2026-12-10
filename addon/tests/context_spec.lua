-- addon/tests/context_spec.lua
-- Context: who the player is to every surface that stays (raid first, ruling 1). The spec comes
-- from the player's own talents, then the chip's saved answer, never from a followed build; a
-- tie with no answer is nil, so the surfaces ask. Build messages are not a surface any more.
local helper = require("spec_helper")
local mock = require("wow_mock")

local Data = require("Data")

local DATA = {
	build = "1.60.1.69893",
	classes = { paladin = { tabs = {
		{ name = "Holy", talents = { { name = "Divine Strength", tier = 1, column = 1, maxRank = 5 } } },
		{ name = "Protection", talents = { { name = "Improved Devotion Aura", tier = 1, column = 1, maxRank = 5 } } },
		{ name = "Retribution", talents = { { name = "Benediction", tier = 1, column = 2, maxRank = 5 } } },
	} } },
	weights = {},
	dpsPerPoint = {},
	bis = {},
}

local function paladin(level, retRank)
	mock.install({
		class = { name = "Paladin", token = "PALADIN" },
		level = level,
		talents = {
			{ name = "Holy", talents = { { name = "Divine Strength", tier = 1, column = 1, rank = 0, maxRank = 5 } } },
			{ name = "Protection", talents = { { name = "Improved Devotion Aura", tier = 1, column = 1, rank = 0,
				maxRank = 5 } } },
			{ name = "Retribution", talents = { { name = "Benediction", tier = 1, column = 2, rank = retRank,
				maxRank = 5 } } },
		},
	})
	_G.ForeverSixtyDB = {}
	helper.load("Compat")
	helper.load("Export")
	helper.load("Talents")
	helper.load("Style")
	local Context = helper.load("Context")
	helper.load("Gear")
	return Context
end

describe("Context", function()
	after_each(function()
		mock.uninstall()
		package.loaded.Chip = nil
		local Follow = package.loaded.Follow
		if type(Follow) == "table" then
			Follow.build = nil
		end
	end)

	it("currentSpec reads own talents, not a followed build", function()
		local Context = paladin(20, 5)
		local Follow = helper.load("Follow")
		Follow.build = { classSlug = "paladin", spec = "paladin-holy", order = {}, default = true }
		assert.are.equal("paladin-retribution", Context.currentSpec(DATA))
		assert.are.equal("paladin-protection", Context.currentSpec(DATA, "paladin", { [2] = { ["1:1"] = 3 } }))
	end)

	it("currentSpec is nil on a tie with no chosen path", function()
		local Context = paladin(6, 0)
		assert.is_nil(Context.currentSpec(DATA))
		package.loaded.Chip = { chosenPath = function() return nil end }
		assert.is_nil(Context.currentSpec(DATA))
	end)

	it("currentSpec takes the chip's answer on a tie, its style key read as the spec", function()
		local Context = paladin(6, 0)
		package.loaded.Chip = { chosenPath = function() return { spec = "paladin-retribution" } end }
		assert.are.equal("paladin-retribution", Context.currentSpec(DATA))
		package.loaded.Chip = { chosenPath = function() return { spec = "hunter-survival:weave" } end }
		assert.is_nil(Context.currentSpec(DATA))
	end)

	it("dual spec: currentSpec follows the active talent group", function()
		local fury = { [1] = 17, [2] = 34 }
		local prot = { [3] = 31, [1] = 20 }
		local function traitRanks(spend)
			local ranks = {}
			for tab, points in pairs(spend) do
				for _, talent in ipairs(Data.classes.warrior.tabs[tab].talents) do
					if points <= 0 then
						break
					end
					local rank = math.min(points, talent.maxRank)
					ranks[talent.node] = rank
					points = points - rank
				end
			end
			return ranks
		end
		local state = mock.install({ class = { name = "Warrior", token = "WARRIOR" }, level = 60, traits = {
			activeGroup = 1, groups = { { configID = 7, ranks = traitRanks(fury) },
				{ configID = 8, ranks = traitRanks(prot) } } } })
		_G.ForeverSixtyDB = {}
		helper.load("Talents")
		helper.load("Style")
		local Context = helper.load("Context")
		helper.load("Gear")
		assert.are.equal("warrior-fury", Context.currentSpec(Data))
		state.traits.activeGroup = 2
		assert.are.equal("warrior-protection", Context.currentSpec(Data))
		assert.are.equal("warrior-protection", Context.bisSpec(Data, Context.currentSpec(Data)))
		assert.are.same({ { group = 1, active = false, spec = "warrior-fury" },
			{ group = 2, active = true, spec = "warrior-protection" } }, Context.groupSpecs(Data, "warrior"))
		assert.are.equal("Dual spec: Primary Fury, Secondary Protection (active)",
			Context.specGroupsLine(Data, "warrior"))
	end)

	it("messages never returns build messages", function()
		local Context = paladin(60, 5)
		local key = "us/pvp/bow-jackzon"
		local inbox = { version = 1, messages = {
			{ type = "build", character = key, code = "FSB1:x", name = "A build" },
			{ type = "weights", character = key, spec = "paladin-retribution" },
		} }
		assert.are.same({}, Context.messages(inbox, key, "build"))
		assert.are.equal(1, #Context.messages(inbox, key, "weights"))
	end)

	it("names a spec without its class", function()
		local Context = paladin(60, 5)
		assert.are.equal("Beast Mastery", Context.specName("hunter-beast-mastery"))
		assert.are.equal("Feral Bear", Context.specName("druid-feral-bear"))
	end)
end)
