-- addon/tests/hands_spec.lua
-- The hands a dual-wield class fights with (Hands) and the two-hander verdict that follows
-- (Progress.weaponVerdict). The real case: a level 60 Horde Fury warrior on us/pvp/go-hogs,
-- talents 30303213002/050530045122100231/0 (Dual Wield Specialization 5/5, Furious Precision
-- 3/3), Axe of the Deep Woods in the main hand and Frostbite in the off hand, was offered High
-- Warlord's Greatsword: the off hand's own DPS counts nothing in the score, so the greatsword's
-- whole DPS beat the pair.
local Data = require("Data")
local Gear = require("Gear")
local Hands = require("Hands")
local Progress = require("Progress")

--- Talents.readRanks' shape ({ [tab] = { ["tier:column"] = rank } }) from an export's talent
--- string, each tree's digits in Data.lua's talent order.
local function ranksOf(classSlug, code)
	local ranks = {}
	local tabIndex = 0
	for tree in (code .. "/"):gmatch("([^/]*)/") do
		tabIndex = tabIndex + 1
		local byCell = {}
		local talents = Data.classes[classSlug].tabs[tabIndex].talents
		for position = 1, #tree do
			local talent = talents[position]
			byCell[talent.tier .. ":" .. talent.column] = tonumber(tree:sub(position, position))
		end
		ranks[tabIndex] = byCell
	end
	return ranks
end

local OWNER_TALENTS = "30303213002/050530045122100231/0"
-- An Arms build for a two-hander: Two-Handed Weapon Specialization 3/3, no Fury hand talents.
local ARMS_TALENTS = "30303213032215201/05050003/0"

local AXE_OF_THE_DEEP_WOODS = {
	itemId = 811, equipLoc = "INVTYPE_WEAPONMAINHAND", stats = { weapon_dps = 41.48 },
}
local FROSTBITE = { itemId = 19103, equipLoc = "INVTYPE_WEAPON", stats = { weapon_dps = 42.59, strength = 15 } }
local GREATSWORD = { itemId = 234542, equipLocation = "INVTYPE_2HWEAPON", stats = { weapon_dps = 80.26 } }

--- Data.lua's talents and weights with Arms' and Fury's measured level 60 figures (hand_terms_spec's),
--- one entry per spec with `hands` at spec level: the nightly's shape, never the real file's figures.
local REFS = {
	twoHand = { weapon_dps = 59.43 },
	mainHand = { weapon_dps = 45.71, crit = 14, hit = 10 },
	offHand = { weapon_dps = 45.59 },
}
local MEASURED = {}
for key, value in pairs(Data) do
	MEASURED[key] = value
end
MEASURED.dpsPerPoint = {
	["warrior-arms"] = { reference = "attack_power", dps = 0.1291, healing = false, weaponDps = 2.3425,
		hands = { twoHand = 2.3425, mainHand = 1.8242, offHand = 0.3564, gap = 41.9619, refs = REFS } },
	["warrior-fury"] = { reference = "attack_power", dps = 0.1471, healing = false, weaponDps = 1.4135,
		hands = { twoHand = 1.5201, mainHand = 1.4135, offHand = 0.7051, gap = -72.3123, refs = REFS } },
}

local function at60(spec)
	return Gear.currentWeights(MEASURED, spec, nil, nil, 60)
end

local function fury60()
	return at60("warrior-fury")
end

describe("Hands", function()
	it("reads dual wield from the owner's Fury talents", function()
		assert.are.equal("dual", Hands.resolve(Data, "warrior", { ranks = ranksOf("warrior", OWNER_TALENTS) }))
	end)

	it("reads a two-hander from Two-Handed Weapon Specialization", function()
		local ranks = ranksOf("warrior", ARMS_TALENTS)
		assert.are.equal(3, ranks[1]["4:2"])
		assert.are.equal("two", Hands.resolve(Data, "warrior", { ranks = ranks }))
	end)

	it("names hand talents that are in Forever's warrior trees", function()
		local names = {}
		for _, tab in ipairs(Data.classes.warrior.tabs) do
			for _, talent in ipairs(tab.talents) do
				names[talent.name] = true
			end
		end
		for _, list in pairs(require("Rules").HAND_TALENTS.WARRIOR) do
			for _, name in ipairs(list) do
				assert.is_true(names[name] == true, name)
			end
		end
	end)

	it("falls back to the BiS: a one-hand weapon in the off hand is dual, a two-hander is two", function()
		local oneHand = function()
			return "INVTYPE_WEAPON"
		end
		assert.are.equal("dual", Hands.resolve(Data, "hunter",
			{ bisSpec = "hunter-survival", level = 60, faction = "horde", equipLocOf = oneHand }))
		assert.are.equal("two", Hands.resolve(Data, "hunter",
			{ bisSpec = "hunter-beast-mastery", level = 60, faction = "horde", equipLocOf = oneHand }))
	end)

	it("says nothing for a shield in the off hand or a class that never dual wields", function()
		local shield = function()
			return "INVTYPE_SHIELD"
		end
		assert.is_nil(Hands.resolve(Data, "warrior",
			{ ranks = {}, bisSpec = "warrior-protection", level = 60, faction = "horde", equipLocOf = shield }))
		assert.is_nil(Hands.resolve(Data, "shaman",
			{ bisSpec = "shaman-enhancement", level = 60, faction = "horde" }))
	end)

	it("adds the hands to a copy of the weapon term", function()
		local current = fury60()
		local withHands = Hands.withHands(current, "dual")
		assert.are.equal("dual", withHands.weapon.hands)
		assert.are.equal(current.weapon.weight, withHands.weapon.weight)
		assert.is_nil(current.weapon.hands)
	end)
end)

describe("a two-hander against a worn pair", function()
	local function verdict(hands)
		local current = Hands.withHands(fury60(), hands)
		return Progress.weaponVerdict("main_hand", GREATSWORD, AXE_OF_THE_DEEP_WOODS, FROSTBITE,
			current.weights, current.dpsPerPoint, current.weapon)
	end

	it("is held out of the owner's hands: their talents are for dual wield", function()
		local answer = verdict(Hands.resolve(Data, "warrior", { ranks = ranksOf("warrior", OWNER_TALENTS) }))
		assert.are.equal("hands", answer.state)
		assert.is_nil(answer.delta)
	end)

	it("is never a bag upgrade over the owner's pair", function()
		local current = Hands.withHands(fury60(), "dual")
		local equipped = { main_hand = AXE_OF_THE_DEEP_WOODS, off_hand = FROSTBITE }
		local gain, answer = Progress.slotGain("main_hand", GREATSWORD, equipped, current.weights,
			current.dpsPerPoint, current.weapon)
		assert.is_nil(gain)
		assert.are.equal("hands", answer.state)
	end)

	--- The greatsword's gain over `equipped` in the hands `hands`, in DPS (Progress.slotGain), at
	--- `spec`'s figures (Fury's by default).
	local function gain(hands, equipped, spec)
		local current = Hands.withHands(at60(spec or "warrior-fury"), hands)
		return (Progress.slotGain("main_hand", GREATSWORD, equipped, current.weights, current.dpsPerPoint,
			current.weapon))
	end

	it("still wins for a build that favours a two-hander", function()
		local hands = Hands.resolve(Data, "warrior", { ranks = ranksOf("warrior", ARMS_TALENTS) })
		assert.are.equal("two", hands)
		assert.is_true(gain(hands, { main_hand = AXE_OF_THE_DEEP_WOODS, off_hand = FROSTBITE }, "warrior-arms")
			>= Progress.MIN_GAIN)
	end)

	it("is still scored when the off hand holds no weapon", function()
		assert.is_true(gain("dual", { main_hand = AXE_OF_THE_DEEP_WOODS }) >= Progress.MIN_GAIN)
	end)

end)

describe("the tooltip's line for a two-hander a pair holds out", function()
	it("reads Not for dual wield, grey", function()
		local ItemTooltip = require("ItemTooltip")
		local line = ItemTooltip.verdictLine({ slot = "main_hand", state = "hands" }, "dps")
		assert.are.same({ text = require("Locale").tooltipDualWield, color = "muted" }, line)
		assert.are.equal("Not for dual wield", line.text)
	end)
end)
