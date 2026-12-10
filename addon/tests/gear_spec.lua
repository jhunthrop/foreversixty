local helper = require("spec_helper")
local mock = require("wow_mock")

local DATA = {
	build = "1.60.1.69893",
	classes = {
		paladin = {
			tabs = {
				{ name = "Holy", talents = { { name = "A", tier = 1, column = 1, maxRank = 5 } } },
				{ name = "Protection", talents = { { name = "B", tier = 1, column = 1, maxRank = 5 } } },
				{ name = "Retribution", talents = { { name = "C", tier = 1, column = 1, maxRank = 5 } } },
			},
		},
	},
	weights = {
		["paladin-holy"] = { spell_power = 1.0, intellect = 0.45 },
		["paladin-protection"] = { attack_power = 1.0, stamina = 3.0 },
		["paladin-retribution"] = { attack_power = 1.0, strength = 2.0 },
	},
}

describe("Gear", function()
	local Gear

	before_each(function()
		Gear = helper.load("Gear")
	end)

	after_each(function()
		mock.uninstall()
	end)

	it("maps GetItemStats keys onto the contract vocabulary", function()
		mock.install({
			itemStats = {
				link = {
					ITEM_MOD_STRENGTH_SHORT = 18,
					ITEM_MOD_CRIT_RATING_SHORT = 1,
					RESISTANCE0_NAME = 400,
					__itemId = 1,
					__slot = "INVTYPE_HEAD",
				},
			},
		})
		assert.are.same({ strength = 18, crit = 1, armor = 400 }, Gear.statsOf("link"))
	end)

	it("leaves a stat key it does not know out rather than guessing", function()
		mock.install({ itemStats = { link = { ITEM_MOD_CR_SPEED_SHORT = 5 } } })
		assert.are.same({}, Gear.statsOf("link"))
	end)

	it("scores an item GetItemStats knows nothing about as no stats at all", function()
		mock.install({ itemStats = {} })
		assert.are.same({}, Gear.statsOf("missing"))
	end)

	it("scores by the sum of weight times stat", function()
		assert.are.equal(23 * 1.0 + 10 * 0.45, Gear.score({ spell_power = 23, intellect = 10 }, DATA.weights["paladin-holy"]))
	end)

	it("scores a stat with no weight as zero rather than refusing the item", function()
		assert.are.equal(0, Gear.score({ dodge = 9 }, DATA.weights["paladin-holy"]))
	end)

	-- Sim audit round 17: every weight is per 1% (Data.lua weights from stat-weights.json, the
	-- companion's sim), while GetItemStats gives rating points, so a hit- and crit-rated item
	-- scored 10x and 14x too high. The Fury hands of 1.60.1.70755 (items/warrior.json) under
	-- stat-weights.json warrior-fury, as GetItemStats reads them.
	describe("rating stats", function()
		local FURY = { attack_power = 1, strength = 1.9, agility = 0.7, hit = 32, crit = 18, expertise = 18 }
		local HANDS = {
			annihilation = { strength = 35, stamina = 15, crit = 14, hit = 10 },
			enforcement = { agility = 20, strength = 28, stamina = 6, hit = 10 },
			batskin = { agility = 10, stamina = 9, hit = 20 },
		}

		it("reads hit and crit rating as percent before the per-1% weight", function()
			assert.is_near(35 * 1.9 + 18 + 32, Gear.score(HANDS.annihilation, FURY), 1e-9)
			assert.is_near(28 * 1.9 + 20 * 0.7 + 32, Gear.score(HANDS.enforcement, FURY), 1e-9)
			-- 10 * 0.7 + 2% hit * 32; it was 647.
			assert.is_near(71, Gear.score(HANDS.batskin, FURY), 1e-9)
		end)

		it("puts Gauntlets of Annihilation first and Primal Batskin Gloves last", function()
			local names = { "batskin", "enforcement", "annihilation" }
			table.sort(names, function(a, b)
				return Gear.score(HANDS[a], FURY) > Gear.score(HANDS[b], FURY)
			end)
			assert.are.same({ "annihilation", "enforcement", "batskin" }, names)
		end)

		it("reads expertise, dodge, parry and block at their own factors and defense one for one", function()
			local tank = { expertise = 18, dodge = 12, parry = 15, block = 5, defense = 2 }
			local stats = { expertise = 20, dodge = 12, parry = 15, block = 5, defense = 3 }
			assert.is_near(36 + 12 + 15 + 5 + 6, Gear.score(stats, tank), 1e-9)
		end)

		it("feeds rating haste to a caster's spell haste as well as melee haste", function()
			mock.install({ itemStats = { link = { ITEM_MOD_HASTE_RATING_SHORT = 10, ITEM_MOD_SPELL_POWER_SHORT = 20 } } })
			-- stat-weights.json mage-fire: spell_haste 6 per 1%; 10 haste rating is 1%.
			local fire = { spell_power = 1, spell_haste = 6 }
			assert.is_near(20 + 6, Gear.score(Gear.statsOf("link"), fire), 1e-9)
			-- A sim's weights naming both: the rating speeds attacks and casts alike.
			assert.is_near(2 + 3, Gear.score({ haste = 10 }, { melee_haste = 2, spell_haste = 3 }), 1e-9)
		end)

		it("pins its rating table to the shared contract fixture", function()
			local text
			for _, root in ipairs({ "../docs/contracts/fixtures/", "docs/contracts/fixtures/" }) do
				local file = io.open(root .. "rating-per-percent.json", "rb")
				if file then
					text = file:read("a")
					file:close()
					break
				end
			end
			assert.is_not_nil(text)
			local Rules = helper.load("Rules")
			local count = 0
			for stat, factor in pairs(Rules.RATING_PER_PERCENT) do
				count = count + 1
				assert.is_truthy(text:find(string.format('"%s": %d[,\n]', stat, factor)), stat)
			end
			local _, inFixture = text:match('"rating_per_percent": (%b{})'):gsub('"[%w_]+": %d+', "")
			assert.are.equal(inFixture, count)
		end)
	end)

	-- 2026-11-15: an on-equip spell's literal percent is no GetItemStats key (the client reads stats from
	-- ItemSparse's columns; Trueaim Gauntlets' 3% hit is a spell), so the tooltip gain, the Gear tab and
	-- the bag arrow priced Trueaim's hit at nothing. Read from the item's own tooltip as the rating that
	-- buys the same percent, never as rating points themselves (that would be 0.3%). The tooltips are
	-- the client's lines for items/<class>.json's percent_stats rows of 1.60.1.70938.
	describe("an on-equip percent (items/<class>.json percent_stats)", function()
		local EquipPercent
		local LINKS = {
			trueaim = "|cff0070dd|Hitem:13255::::::::60:::::::|h[Trueaim Gauntlets]|h|r",
			giantstalker = "|cffa335ee|Hitem:16852::::::::60:::::::|h[Giantstalker's Gloves]|h|r",
			arcanist = "|cffa335ee|Hitem:16795::::::::60:::::::|h[Arcanist Crown]|h|r",
			savant = "|cff0070dd|Hitem:12752::::::::60:::::::|h[Cap of the Scarlet Savant]|h|r",
			bloodfang = "|cffa335ee|Hitem:16905::::::::60:::::::|h[Bloodfang Chestpiece]|h|r",
			slashclaw = "|cff1eff00|Hitem:900001::::::::60:::::::|h[Slashclaw Bracers]|h|r",
		}
		-- GetItemStats as the client answers: the ItemSparse columns only, no percent.
		local STATS = {
			[LINKS.trueaim] = { RESISTANCE0_NAME = 120 },
			[LINKS.giantstalker] = { ITEM_MOD_AGILITY_SHORT = 18, ITEM_MOD_STAMINA_SHORT = 12, RESISTANCE0_NAME = 290 },
			[LINKS.arcanist] = { ITEM_MOD_INTELLECT_SHORT = 27, ITEM_MOD_STAMINA_SHORT = 16, ITEM_MOD_SPIRIT_SHORT = 10 },
			[LINKS.savant] = { ITEM_MOD_INTELLECT_SHORT = 20, ITEM_MOD_STAMINA_SHORT = 17 },
			[LINKS.bloodfang] = { ITEM_MOD_AGILITY_SHORT = 26, ITEM_MOD_STAMINA_SHORT = 17, ITEM_MOD_STRENGTH_SHORT = 12 },
			[LINKS.slashclaw] = { ITEM_MOD_AGILITY_SHORT = 7, ITEM_MOD_HIT_RATING_SHORT = 10 },
		}
		local TIPS = {
			[LINKS.trueaim] = { "Trueaim Gauntlets", "Hands", "120 Armor", "Equip: Improves your chance to hit by 3%." },
			[LINKS.giantstalker] = { "Giantstalker's Gloves", "+18 Agility", "Equip: Improves your chance to hit by 2%." },
			[LINKS.arcanist] = {
				"Arcanist Crown", "+27 Intellect",
				"|cff1eff00Equip: Improves your chance to hit with spells by 1%.|r",
				"Equip: Increases damage and healing done by magical spells and effects by up to 20.",
			},
			[LINKS.savant] = {
				"Cap of the Scarlet Savant", "Equip: Improves your chance to get a critical strike with spells by 2%.",
			},
			[LINKS.bloodfang] = {
				"Bloodfang Chestpiece",
				"Equip: Improves your chance to get a critical strike by 1%.",
				"Equip: Improves your chance to hit by 2%.",
			},
			-- A rating item: the client prints its 10 hit as the same words from its own percent.
			[LINKS.slashclaw] = { "Slashclaw Bracers", "+7 Agility", "Equip: Improves your chance to hit by 1.0%." },
		}

		before_each(function()
			mock.install({
				itemStats = STATS,
				globals = {
					C_TooltipInfo = {
						GetHyperlink = function(link)
							local lines = {}
							for index, text in ipairs(TIPS[link] or {}) do
								lines[index] = { leftText = text }
							end
							return { lines = lines }
						end,
					},
				},
			})
			EquipPercent = helper.load("EquipPercent")
			Gear = helper.load("Gear")
		end)

		after_each(function()
			EquipPercent.cache = {}
		end)

		it("reads Trueaim Gauntlets' 3% hit as 3%, the rating that buys it, not as 3 rating", function()
			assert.are.same({ armor = 120, hit = 30 }, Gear.statsOf(LINKS.trueaim))
			-- Survival's hit weight, per 1%: 3% of it, where 3 rating (0.3%) or none was priced before.
			assert.is_near(3 * 26, Gear.score(Gear.statsOf(LINKS.trueaim), { hit = 26 }), 1e-9)
		end)

		it("reads a melee and a spell hit percent, and a melee and a spell crit percent", function()
			assert.is_near(18 * 0.7 + 2 * 26, Gear.score(Gear.statsOf(LINKS.giantstalker), { agility = 0.7, hit = 26 }), 1e-9)
			assert.are.equal(10, Gear.statsOf(LINKS.arcanist).hit)
			assert.are.equal(28, Gear.statsOf(LINKS.savant).crit)
			local bloodfang = Gear.statsOf(LINKS.bloodfang)
			assert.are.same({ 14, 20 }, { bloodfang.crit, bloodfang.hit })
		end)

		it("never counts a rating item's own percent line twice", function()
			assert.are.same({ agility = 7, hit = 10 }, Gear.statsOf(LINKS.slashclaw))
		end)

		it("prices the percent item above a rating item the old reading put ahead", function()
			-- Hunter hands at a ranged hunter's weights: Trueaim's 3% hit beats Slashclaw's 1% and 7 agility.
			local weights = { agility = 1, hit = 12 }
			local trueaim = Gear.score(Gear.statsOf(LINKS.trueaim), weights)
			local slashclaw = Gear.score(Gear.statsOf(LINKS.slashclaw), weights)
			assert.is_true(trueaim > slashclaw)
			assert.is_near(36, trueaim, 1e-9)
		end)

		it("reads the tooltip once per item and asks again while the client has not sent it", function()
			local reads = 0
			_G.C_TooltipInfo.GetHyperlink = function(link)
				reads = reads + 1
				return { lines = link == LINKS.trueaim and { { leftText = TIPS[LINKS.trueaim][4] } } or {} }
			end
			Gear.statsOf(LINKS.trueaim)
			Gear.statsOf(LINKS.trueaim)
			Gear.statsOf(LINKS.giantstalker)
			Gear.statsOf(LINKS.giantstalker)
			assert.are.equal(3, reads)
		end)
	end)

	it("reads the spec off the tree the points name beyond doubt (Talents.decideTree)", function()
		local ranks = { [1] = { ["1:1"] = 1 }, [2] = { ["1:1"] = 7 }, [3] = { ["1:1"] = 1 } }
		assert.are.equal("paladin-protection", Gear.specOf(DATA, "paladin", ranks))
		-- A lead of three over nine points does not: the player is asked.
		assert.is_nil(Gear.specOf(DATA, "paladin", { [1] = { ["1:1"] = 2 }, [2] = { ["1:1"] = 5 }, [3] = { ["1:1"] = 1 } }))
	end)

	-- L3.7 item 3: the druid's Feral Combat tree is two specs in the data, cat ("druid-feral") and
	-- bear ("druid-feral-bear"); the tab's own slug ("druid-feral-combat") names neither. Raid
	-- first: the raid builds' points per tree tell them apart (data.raidBuilds, Task S6).
	describe("a tree the data splits into two specs (the feral druid)", function()
		local DRUID = {
			classes = {
				druid = { tabs = { { name = "Balance" }, { name = "Feral Combat" }, { name = "Restoration" } } },
				rogue = { tabs = { { name = "Assassination" }, { name = "Combat" }, { name = "Subtlety" } } },
			},
			raidBuilds = {
				["druid-balance"] = { points = { 31, 0, 20 } },
				["druid-feral"] = { points = { 9, 32, 10 } },
				["druid-feral-bear"] = { points = { 0, 41, 10 } },
				["druid-restoration"] = { points = { 11, 0, 40 } },
				["rogue-combat"] = { points = { 15, 31, 5 } },
			},
		}
		local function spread(a, b, c)
			return { [1] = { ["1:1"] = a }, [2] = { ["1:1"] = b }, [3] = { ["1:1"] = c } }
		end

		it("specOf tells bear from cat with raidBuilds only", function()
			assert.are.equal("druid-feral-bear", Gear.specOf(DRUID, "druid", spread(0, 41, 10)))
			assert.are.equal("druid-feral", Gear.specOf(DRUID, "druid", spread(9, 32, 10)))
			assert.are.equal("druid-feral-bear", Gear.specOf(DRUID, "druid", spread(0, 38, 3)))
		end)

		it("answers the cat spec for the Feral Combat tree on a tie", function()
			assert.are.equal("druid-feral", Gear.specOf(DRUID, "druid", { [2] = { ["1:1"] = 2 } }))
		end)

		it("leaves the other trees, and every spec the data names by its tree, as they were", function()
			assert.are.equal("druid-balance", Gear.specOf(DRUID, "druid", { [1] = { ["1:1"] = 4 } }))
			assert.are.equal("druid-restoration", Gear.specOf(DRUID, "druid", { [3] = { ["1:1"] = 4 } }))
			assert.are.equal("rogue-combat", Gear.specOf(DRUID, "rogue", { [2] = { ["1:1"] = 4 } }))
			assert.are.equal("paladin-protection",
				Gear.specOf(DATA, "paladin", { [2] = { ["1:1"] = 5 } }))
		end)

		it("answers the tab's own slug when the data has no spec of that name (no raid builds, no weights)", function()
			local bare = { classes = { druid = { tabs = { { name = "Balance" }, { name = "Feral Combat" } } } } }
			assert.are.equal("druid-feral-combat", Gear.specOf(bare, "druid", { [2] = { ["1:1"] = 2 } }))
		end)
	end)

	it("names no spec on a tie or with no points: the player is asked (spec section 6.2)", function()
		local ranks = { [1] = { ["1:1"] = 3 }, [2] = { ["1:1"] = 3 }, [3] = {} }
		assert.is_nil(Gear.specOf(DATA, "paladin", ranks))
		assert.is_nil(Gear.specOf(DATA, "paladin", {}))
	end)
end)

-- Gear.bandFor: the BiS band for a level, the one rule the tooltip and the chip both read. Picks are
-- level 60 only (raid first): no rounding down to a leveling band. Pure: no client mock.
describe("Gear.bandFor", function()
	local Gear
	local SPEC_BIS = { [60] = "sixty" }

	before_each(function()
		Gear = helper.load("Gear")
	end)

	it("answers band 60 at level 60", function()
		assert.are.same({ 60, "sixty" }, { Gear.bandFor(SPEC_BIS, 60) })
	end)

	it("never rounds a leveler down to a lower band, even when the data still carries one", function()
		local legacy = { [20] = "twenty", [30] = "thirty", [60] = "sixty" }
		assert.is_nil(Gear.bandFor(legacy, 20))
		assert.is_nil(Gear.bandFor(legacy, 45))
		assert.is_nil(Gear.bandFor(legacy, 59))
		assert.are.same({ 60, "sixty" }, { Gear.bandFor(legacy, 60) })
	end)

	it("answers nothing below 60, with no table, with no level, or with no [60] list", function()
		assert.is_nil(Gear.bandFor(SPEC_BIS, 59))
		assert.is_nil(Gear.bandFor(nil, 60))
		assert.is_nil(Gear.bandFor(SPEC_BIS, nil))
		assert.is_nil(Gear.bandFor({ [50] = "fifty" }, 60))
	end)
end)

-- Gear.firstBand: band 60 for a character from level 1 who is below it, the "Picks start at
-- level 60" line the gear surfaces point at.
describe("Gear.firstBand", function()
	local Gear
	local SPEC_BIS = { [60] = "sixty" }

	before_each(function()
		Gear = helper.load("Gear")
	end)

	it("answers 60 for every level from 1 to 59", function()
		for _, level in ipairs({ 1, 6, 19, 20, 45, 59 }) do
			assert.are.equal(60, Gear.firstBand(SPEC_BIS, level))
		end
	end)

	it("answers nothing at 60, or with no table, level or [60] list", function()
		assert.is_nil(Gear.firstBand(SPEC_BIS, 60))
		assert.is_nil(Gear.firstBand(nil, 15))
		assert.is_nil(Gear.firstBand(SPEC_BIS, nil))
		assert.is_nil(Gear.firstBand(SPEC_BIS, "6"))
		assert.is_nil(Gear.firstBand(SPEC_BIS, 0))
		assert.is_nil(Gear.firstBand({}, 15))
		assert.is_nil(Gear.firstBand({ [20] = "twenty" }, 15))
	end)
end)
