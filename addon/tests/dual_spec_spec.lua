-- addon/tests/dual_spec_spec.lua
-- Dual spec. In Forever the talent window's Primary and Secondary tabs are the client's two spec
-- groups (Blizzard_PlayerSpells/Camelot/ClassTalents: C_SpecializationInfo.GetActiveSpecGroup,
-- GetCombatConfigIDForSpecGroup(group) for each group's own trait config, GetNumSpecGroups() > 1
-- once the trainer unlocks the second, SetActiveSpecGroup to switch, ACTIVE_TALENT_GROUP_CHANGED
-- when it lands). The addon reads both groups, follows the active one's build, BiS and weights,
-- re-reads on the switch, and the export's head carries the active group while loadouts= carries
-- both (FS1 v2's named loadouts, which the site already decodes).
local helper = require("spec_helper")
local mock = require("wow_mock")

local Data = require("Data")

--- Trait ranks ({ [node] = rank }) for `spend` ({ [tab] = points }), spent down each tab's
--- talents in the data's order, no talent past its max rank.
local function traitRanks(classSlug, spend)
	local ranks = {}
	for tab, points in pairs(spend) do
		for _, talent in ipairs(Data.classes[classSlug].tabs[tab].talents) do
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

local FURY = traitRanks("warrior", { [1] = 17, [2] = 34 })
local PROT = traitRanks("warrior", { [3] = 31, [1] = 20 })

local state

local function groups(active)
	return { activeGroup = active, groups = { { configID = 7, ranks = FURY }, { configID = 8, ranks = PROT } } }
end

--- Log a level 60 warrior in through Options' own PLAYER_LOGIN with the trait mock `traits`.
local function login(traits, follows)
	state = mock.install({
		class = { name = "Warrior", token = "WARRIOR" },
		race = { name = "Orc", token = "Orc" },
		realm = "Stonetalon",
		region = 1,
		playerName = "Hogs",
		level = 60,
		traits = traits,
	})
	_G.ForeverSixtyDB = {}
	require("Theme").reset()
	helper.load("Prefs")
	helper.load("Widgets")
	local Export = helper.load("Export")
	if follows ~= nil then
		_G.ForeverSixtyDB.follows = { [Export.characterKey()] = follows }
	end
	for _, name in ipairs({ "Talents", "Style", "Gear", "ItemTooltip", "Follow", "TalentGlow", "Chip",
		"TalentMarks", "Minimap", "Comms", "BuildDialog", "Settings" }) do
		helper.load(name)
	end
	local Options = helper.load("Options")
	Options.register()
	Options.onEvent(Options.frame, "PLAYER_LOGIN")
	return Options
end

local function switchTo(Options, group)
	local previous = state.traits.activeGroup
	state.traits.activeGroup = group
	Options.onEvent(Options.frame, "ACTIVE_TALENT_GROUP_CHANGED", group, previous)
end

describe("Talents with dual spec", function()
	local Talents

	after_each(function()
		mock.uninstall()
	end)

	it("knows both groups and which one is active", function()
		mock.install({ class = { name = "Warrior", token = "WARRIOR" }, traits = groups(2) })
		Talents = helper.load("Talents")
		assert.are.same({ count = 2, active = 2 }, Talents.specGroups())
	end)

	it("is one active group on a client without spec groups", function()
		mock.install({ class = { name = "Warrior", token = "WARRIOR" }, traits = { configID = 7, ranks = FURY } })
		Talents = helper.load("Talents")
		assert.are.same({ count = 1, active = 1 }, Talents.specGroups())
	end)

	it("reads the active group's ranks, and either group's on request", function()
		mock.install({ class = { name = "Warrior", token = "WARRIOR" }, traits = groups(2) })
		Talents = helper.load("Talents")
		local Gear = helper.load("Gear")
		assert.are.equal("warrior-protection", Gear.specOf(Data, "warrior", Talents.readRanks(Data)))
		assert.are.equal("warrior-fury", Gear.specOf(Data, "warrior", Talents.readRanks(Data, 1)))
		assert.are.equal("warrior-protection", Gear.specOf(Data, "warrior", Talents.readRanks(Data, 2)))
	end)

	it("names each group's spec for the diag line, the active one marked", function()
		mock.install({ class = { name = "Warrior", token = "WARRIOR" }, traits = groups(1) })
		Talents = helper.load("Talents")
		helper.load("Gear")
		local Context = helper.load("Context")
		local specs = Context.groupSpecs(Data, "warrior")
		assert.are.same({ { group = 1, active = true, spec = "warrior-fury" },
			{ group = 2, active = false, spec = "warrior-protection" } }, specs)
		assert.are.equal("Dual spec: Primary Fury (active), Secondary Protection",
			require("Context").specGroupsLine(Data, "warrior"))
	end)

	it("has no dual spec line with one spec", function()
		mock.install({ class = { name = "Warrior", token = "WARRIOR" }, traits = { configID = 7, ranks = FURY } })
		helper.load("Talents")
		helper.load("Gear")
		assert.is_nil(helper.load("Context").specGroupsLine(Data, "warrior"))
	end)
end)

describe("The export with dual spec", function()
	after_each(function()
		mock.uninstall()
	end)

	local function exported(traits)
		mock.install({ class = { name = "Warrior", token = "WARRIOR" }, race = { name = "Orc", token = "Orc" },
			level = 60, traits = traits })
		_G.ForeverSixtyDB = {}
		helper.load("Talents")
		local Export = helper.load("Export")
		local code = assert(Export.string(Data))
		return helper.load("Codec").decodeFS1(code)
	end

	local function points(trees)
		local out = {}
		for tab, tree in ipairs(trees) do
			local total = 0
			for _, rank in ipairs(tree) do
				total = total + rank
			end
			out[tab] = total
		end
		return out
	end

	it("carries the active group in the head and both groups as loadouts", function()
		local build = exported(groups(2))
		assert.are.same({ 20, 0, 31 }, points(build.treeRanks))
		assert.are.equal(2, #build.loadouts)
		assert.are.equal("Primary", build.loadouts[1].name)
		assert.are.equal("Secondary", build.loadouts[2].name)
		assert.are.same({ 17, 34, 0 }, points(build.loadouts[1].treeRanks))
		assert.are.same({ 20, 0, 31 }, points(build.loadouts[2].treeRanks))
	end)

	it("follows the switch: the head is the group now active", function()
		local build = exported(groups(1))
		assert.are.same({ 17, 34, 0 }, points(build.treeRanks))
	end)

	it("writes no loadouts with one spec", function()
		local build = exported({ configID = 7, ranks = FURY })
		assert.are.same({ 17, 34, 0 }, points(build.treeRanks))
		assert.are.same({}, build.loadouts)
	end)

	it("leaves out a second group the player never set up", function()
		local traits = groups(1)
		traits.groups[2].configID = nil
		local build = exported(traits)
		assert.are.same({}, build.loadouts)
	end)
end)

describe("Switching spec", function()
	after_each(function()
		mock.uninstall()
	end)

	it("follows the new spec's build, weights and BiS, and the old one's again on the way back", function()
		local Options = login(groups(1))
		local Follow = require("Follow")
		assert.are.equal("warrior-fury", Follow.build.spec)
		switchTo(Options, 2)
		assert.are.equal("warrior-protection", Follow.build.spec)
		assert.are.equal("warrior-protection", require("Context").currentSpec(Data))
		assert.are.equal("warrior-protection", require("Context").bisSpec(Data, require("Context").currentSpec(Data)))
		switchTo(Options, 1)
		assert.are.equal("warrior-fury", Follow.build.spec)
	end)

	it("keeps a saved build with its own spec group", function()
		local Codec = require("Codec")
		local fury = Data.defaultBuilds["warrior-fury"].raid
		local points = {}
		for index, triple in ipairs(fury.order) do
			points[index] = { tab = triple[1], tier = triple[2], column = triple[3] }
		end
		local code = Codec.encodeFSB1({ dataBuild = Data.build, classSlug = "warrior", order = points })
		local Options = login(groups(1), { active = "raid", slots = { raid = { code = code, name = "My fury" } } })
		local Follow = require("Follow")
		assert.are.equal("My fury", Follow.build.name)
		switchTo(Options, 2)
		assert.are.equal("warrior-protection", Follow.build.spec)
		assert.is_true(Follow.build.default)
		switchTo(Options, 1)
		assert.are.equal("My fury", Follow.build.name)
	end)

	it("remembers a spec the player picked for the group it was picked in", function()
		local Options = login(groups(1))
		local Chip, Follow = require("Chip"), require("Follow")
		switchTo(Options, 2)
		Chip.choosePath("warrior-arms")
		assert.are.equal("warrior-arms", Follow.build.spec)
		switchTo(Options, 1)
		assert.are.equal("warrior-fury", Follow.build.spec)
		switchTo(Options, 2)
		assert.are.equal("warrior-arms", Follow.build.spec)
	end)

	it("writes the export for the new spec", function()
		local Options = login(groups(1))
		local Export, Codec = require("Export"), require("Codec")
		switchTo(Options, 2)
		local record = _G.ForeverSixtyDB.characters[Export.characterKey()]
		local build = Codec.decodeFS1(record.export)
		local total = 0
		for _, rank in ipairs(build.treeRanks[3]) do
			total = total + rank
		end
		assert.are.equal(31, total)
	end)
end)
