-- addon/tests/hand_terms_spec.lua
-- Each hand type priced by its own measured terms (dps-per-point's `hands`, Gear.weaponTerm's
-- byHand). The figures are the sim's band-60 measurements on 1.60.1.71346 (2026-12-10). The real
-- cases, each simmed on the band's own character:
--   - Arms: High Warlord's Greatsword 378.4 DPS, Axe of the Deep Woods and Frostbite 253.3 (+125.1).
--     One main-hand term measured on a two-hander said +96.0.
--   - Fury: the same greatsword 323.9, the same pair 337.3 (-13.4). The off hand's own DPS, worth
--     0.70 DPS per point, counted as nothing, so the greatsword read +60.8.
local Data = require("Data")
local Gear = require("Gear")
local Progress = require("Progress")

local REFS = {
	twoHand = { weapon_dps = 59.43 },
	mainHand = { weapon_dps = 45.71, crit = 14, hit = 10 },
	offHand = { weapon_dps = 45.59 },
}

--- Data.lua's weights with the measured level 60 figures and hands of Arms and Fury, one entry per
--- spec (the nightly's shape: `hands` at spec level, no band keys).
local function measuredData()
	local data = {}
	for key, value in pairs(Data) do
		data[key] = value
	end
	data.dpsPerPoint = {
		["warrior-arms"] = { reference = "attack_power", dps = 0.1291, healing = false, weaponDps = 2.3425,
			hands = { twoHand = 2.3425, mainHand = 1.8242, offHand = 0.3564, gap = 41.9619, refs = REFS } },
		["warrior-fury"] = { reference = "attack_power", dps = 0.1471, healing = false, weaponDps = 1.4135,
			hands = { twoHand = 1.5201, mainHand = 1.4135, offHand = 0.7051, gap = -72.3123, refs = REFS } },
	}
	return data
end

local AXE_OF_THE_DEEP_WOODS = {
	itemId = 811, equipLoc = "INVTYPE_WEAPONMAINHAND", stats = { weapon_dps = 41.48 },
}
local FROSTBITE = { itemId = 19103, equipLoc = "INVTYPE_WEAPON", stats = { weapon_dps = 42.59, strength = 15 } }
local GREATSWORD = { itemId = 234542, equipLocation = "INVTYPE_2HWEAPON",
	stats = { weapon_dps = 80.26, strength = 27, stamina = 61, crit = 14 } }
local PAIR = { main_hand = AXE_OF_THE_DEEP_WOODS, off_hand = FROSTBITE }

--- The greatsword's gain in DPS over `equipped` for `spec` at 60 (Progress.slotGain).
local function greatswordGain(spec, equipped)
	local current = Gear.currentWeights(measuredData(), spec, nil, nil, 60)
	return (Progress.slotGain("main_hand", GREATSWORD, equipped, current.weights, current.dpsPerPoint,
		current.weapon))
end

describe("a weapon priced by its own hand type", function()
	it("prices the Arms greatsword over the pair near the sim's +125.1", function()
		local gain = greatswordGain("warrior-arms", PAIR)
		assert.is_true(math.abs(gain - 125.1) < 0.15 * 125.1, "gain " .. gain)
	end)

	it("puts Fury's pair ahead of the greatsword, as the sim does", function()
		assert.is_true(greatswordGain("warrior-fury", PAIR) < 0)
	end)

	it("counts an off-hand weapon's own DPS at the measured off-hand term", function()
		local current = Gear.currentWeights(measuredData(), "warrior-fury", nil, nil, 60)
		local faster = { itemId = 1, equipLocation = "INVTYPE_WEAPON", stats = { weapon_dps = 52.59, strength = 15 } }
		local gain = Progress.slotGain("off_hand", faster, PAIR, current.weights, current.dpsPerPoint, current.weapon)
		assert.is_true(math.abs(gain - 10 * 0.7051) < 1e-6, "gain " .. tostring(gain))
	end)

	it("prices a two-hander against a two-hander at the two-hand term", function()
		local current = Gear.currentWeights(measuredData(), "warrior-arms", nil, nil, 60)
		local worn = { main_hand = { itemId = 12592, equipLoc = "INVTYPE_2HWEAPON", stats = { weapon_dps = 59.43 } } }
		local better = { itemId = 2, equipLocation = "INVTYPE_2HWEAPON", stats = { weapon_dps = 69.43 } }
		local gain = Progress.slotGain("main_hand", better, worn, current.weights, current.dpsPerPoint, current.weapon)
		assert.is_true(math.abs(gain - 10 * 2.3425) < 1e-6, "gain " .. tostring(gain))
	end)

	it("keeps the single weapon term where a spec has no hands", function()
		local data = { weights = { ["rogue-combat"] = { agility = 1 } }, dpsPerPoint = {
			["rogue-combat"] = { reference = "attack_power", dps = 0.12, healing = false, weaponDps = 2.1 } } }
		local current = Gear.currentWeights(data, "rogue-combat", nil, nil, 60)
		assert.is_nil(current.weapon.byHand)
		-- One weapon DPS in points: 2.1 DPS over 0.12 DPS a point.
		assert.is_true(math.abs(current.weapon.weight - 2.1 / 0.12) < 1e-9)
	end)
end)
