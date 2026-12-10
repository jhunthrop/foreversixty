-- addon/ForeverSixty/Progress.lua
-- One function per number (spec section 2.1): every count, delta, verdict
-- and gap the addon shows is computed here, once, and every surface reads
-- the same answer -- so the talent window, the chip and the
-- paper doll can never disagree with each other or with the character.
--
-- Pure over plain tables: a build, Talents.readRanks()'s ranks, the worn
-- items keyed by slot ({ itemId, link, equipLoc, stats }) and the bag items.
-- Only a bag link handed in as a string is read from the client, through Compat.
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local L = ns.L or require("Locale")
local Talents = ns.Talents or require("Talents")
local Export = ns.Export or require("Export")
local Compat = ns.Compat or require("Compat")
local Gear = ns.Gear or require("Gear")
local Style = ns.Style or require("Style")
local Rules = ns.Rules or require("Rules")

local Progress = {}

local function cellKey(point)
	return point.tab .. ":" .. point.tier .. ":" .. point.column
end

--- The first point in the order the player has not spent yet.
--- `ranks` is Talents.readRanks()'s shape: ranks[tab]["<tier>:<column>"].
--- Counting rather than comparing ranks is what makes an overspent talent
--- (three ranks where the build wanted two) read as "already done".
function Progress.nextPoint(build, ranks)
	if build == nil then
		return nil
	end
	local wanted = {}
	for index, point in ipairs(build.order) do
		local key = cellKey(point)
		wanted[key] = (wanted[key] or 0) + 1
		local have = (ranks[point.tab] or {})[Talents.cellKey(point.tier, point.column)] or 0
		if wanted[key] > have then
			return { tab = point.tab, tier = point.tier, column = point.column, index = index }
		end
	end
	return nil
end

--- Every point the character has spent, whatever the plan says.
function Progress.pointsSpent(ranks)
	local spent = 0
	for _, tab in pairs(ranks or {}) do
		for _, rank in pairs(tab) do
			spent = spent + (tonumber(rank) or 0)
		end
	end
	return spent
end

--- The level a point in the order is taken at: talents start at 10, one
--- per level, so point N is level 9 + N.
function Progress.levelForPoint(index)
	if index == nil then
		return nil
	end
	local level = 9 + index
	return { level = level, text = string.format(L.progressTakeAt, level) }
end

--- How far along the plan the character is: `matched` is every point
--- the plan wanted that the character has (a rank over the plan's own
--- counts only up to the plan), `total` the plan's length, `offPlan`
--- the points spent where the plan wanted none, `point` the next one to
--- take. `nextLevel` is the level the character's next point arrives at
--- (Progress.nextPointLevel) when `level` is given; without it (the legacy
--- callers) it is the plan's own "taken at" level, 9 + the point's order
--- index, which is wrong for a character who took cells out of the plan's
--- order (seen in game: "Next at 16" at level 21). `done` is true once a
--- build has no point left (seen in game: a "2 of 51" beside eleven spent
--- points, because the old count stopped at the first unmet point).
function Progress.build(build, ranks, level)
	if build == nil then
		return { matched = 0, total = 0, offPlan = 0, point = nil, nextLevel = nil, done = false }
	end
	ranks = ranks or {}
	local wanted = {}
	for _, point in ipairs(build.order) do
		local key = cellKey(point)
		wanted[key] = {
			tab = point.tab, tier = point.tier, column = point.column,
			want = (wanted[key] and wanted[key].want or 0) + 1,
		}
	end
	local matched = 0
	for _, cell in pairs(wanted) do
		local have = (ranks[cell.tab] or {})[Talents.cellKey(cell.tier, cell.column)] or 0
		matched = matched + math.min(have, cell.want)
	end
	local point = Progress.nextPoint(build, ranks)
	local nextLevel
	if point ~= nil and level ~= nil then
		nextLevel = Progress.nextPointLevel(level, ranks)
	elseif point ~= nil then
		nextLevel = 9 + point.index
	end
	return {
		matched = matched,
		total = #build.order,
		offPlan = math.max(0, Progress.pointsSpent(ranks) - matched),
		point = point,
		nextLevel = nextLevel,
		done = point == nil,
	}
end

--- Add order index `index` to a cell's runs: it extends the last run when it
--- follows that run's last point, else it opens a new one.
local function addToRuns(runs, index)
	local last = runs[#runs]
	if last ~= nil and last[2] == index - 1 then
		last[2] = index
	else
		runs[#runs + 1] = { index, index }
	end
end

--- The plan's points at one cell as its consecutive runs, in order:
--- { { first, last }, ... } of 1-based order indexes (Task L3.2 fix, runs:
--- the hunter's Lethal Attacks, taken at points 8-11 and 36, is
--- { { 8, 11 }, { 36, 36 } }). Empty without a build or for a cell the plan
--- never touches.
function Progress.runsFor(build, tab, tier, column)
	local runs = {}
	if build == nil then
		return runs
	end
	for index, step in ipairs(build.order) do
		if step.tab == tab and step.tier == tier and step.column == column then
			addToRuns(runs, index)
		end
	end
	return runs
end

--- The run (Progress.runsFor's) the character's next rank at the cell falls
--- in, given `have` ranks taken there: the first run whose ranks are not all
--- taken. Nil once every rank in the runs is taken (or overspent), or with no
--- runs. A run is taken whole: 2 of the 4 ranks in { 8, 11 } still name it.
function Progress.nextRun(runs, have)
	local taken = tonumber(have) or 0
	local counted = 0
	for _, run in ipairs(runs or {}) do
		counted = counted + run[2] - run[1] + 1
		if taken < counted then
			return run
		end
	end
	return nil
end

--- Every cell the plan touches, once each, in the order the plan first
--- reaches it: { tab, tier, column, want, have, firstIndex, lastIndex,
--- runs, node, next }. `want` is the points the plan puts there, `have` the
--- character's rank there (0 when none), `firstIndex` and `lastIndex` the
--- 1-based order indexes of the cell's first and last points, `runs` those
--- points as consecutive runs (Progress.runsFor's shape; the badge names the
--- next one, Progress.nextRun), `node`
--- the trait node id `data` carries for it (nil for a data gap), and `next`
--- whether the plan's next point (Progress.nextPoint) is in it. The talent
--- marks draw from this list only. Empty without a build.
function Progress.cells(build, ranks, data)
	local cells = {}
	if build == nil then
		return cells
	end
	ranks = ranks or {}
	local point = Progress.nextPoint(build, ranks)
	local byKey = {}
	for index, step in ipairs(build.order) do
		local key = cellKey(step)
		local cell = byKey[key]
		if cell == nil then
			local talent = Talents.cellOf(data, build.classSlug, step.tab, step.tier, step.column)
			cell = {
				tab = step.tab, tier = step.tier, column = step.column, want = 0, firstIndex = index, runs = {},
				have = (ranks[step.tab] or {})[Talents.cellKey(step.tier, step.column)] or 0,
				node = talent ~= nil and talent.node or nil,
				next = point ~= nil and cellKey(point) == key,
			}
			byKey[key] = cell
			cells[#cells + 1] = cell
		end
		cell.want = cell.want + 1
		cell.lastIndex = index
		addToRuns(cell.runs, index)
	end
	return cells
end

local function hasAnyStat(stats)
	return type(stats) == "table" and next(stats) ~= nil
end

local function inUnit(delta, dpsPerPoint)
	if delta ~= nil and dpsPerPoint ~= nil then
		return delta * dpsPerPoint
	end
	return delta
end

--- The scoring slot of a two-hander in the main hand (Progress.handSlot): its own measured term
--- where a band carries one (Gear.weaponTerm's byHand), else the main hand's.
local TWO_HAND_SLOT = "two_hand"

--- What one point of a weapon's own DPS is worth in `slot` under `weapon`
--- (Gear.weaponTerm's { slot, weight, byHand }: the band's measured terms, in
--- reference-stat points). With `byHand`, each hand type's own: "two_hand" (a
--- two-hander, Progress.handSlot), the main hand of a pair and its off hand.
--- Otherwise its weight on the slot it was measured on (a two-hander's main hand
--- too), 0 on any other (the off hand, a hunter's melee weapon) and with no term
--- (feral druids, casters, healers, tanks).
local function weaponWeight(slot, weapon)
	if type(weapon) ~= "table" then
		return 0
	end
	if type(weapon.byHand) == "table" and type(weapon.byHand[slot]) == "number" then
		return weapon.byHand[slot]
	end
	if slot == TWO_HAND_SLOT then
		slot = "main_hand"
	end
	if weapon.slot ~= slot then
		return 0
	end
	return tonumber(weapon.weight) or 0
end

--- The slot `item` ({ equipLocation } or a worn { equipLoc }) is scored in when it goes in
--- `slot`: "two_hand" for a two-hander in the main hand, else `slot` itself.
function Progress.handSlot(slot, item)
	local location = type(item) == "table" and (item.equipLocation or item.equipLoc) or nil
	if slot == "main_hand" and location == "INVTYPE_2HWEAPON" then
		return TWO_HAND_SLOT
	end
	return slot
end

--- An item's score in `slot` under `weights`: its stat line (Gear.score), plus
--- its own DPS (the `weapon_dps` stat, Rules.STAT_KEYS) at the band's measured
--- weapon term (`weapon`, Gear.currentWeights' own) on the slot it was
--- measured on alone, never through attack power. A shield or a held item has
--- no DPS line, so it adds nothing. The one score the chip and the item
--- tooltip compare items by.
function Progress.itemScore(stats, weights, slot, weapon)
	local total = Gear.score(stats, weights)
	local dps = type(stats) == "table" and stats.weapon_dps or nil
	if type(dps) == "number" and dps > 0 then
		total = total + dps * weaponWeight(slot, weapon)
	end
	return total
end

--- A gain rounded once to the precision it is shown at (one decimal for
--- "dps", whole points for "score"), the same both ways from zero. The chip's
--- bag upgrades and the item tooltip both take their floor (MIN_GAIN) and
--- their word from this value, so the two can never disagree: 0.96 DPS is
--- 1.0 (an upgrade in both), 0.94 is 0.9 (in neither).
function Progress.roundedGain(value, unit)
	if value == nil then
		return nil
	end
	local size = math.abs(value)
	local rounded = unit == "score" and math.floor(size + 0.5) or math.floor(size * 10 + 0.5) / 10
	return value < 0 and -rounded or rounded
end

--- The player's own gap as a row shows it under 10 per second: rounded UP to one decimal (never below
--- 0.1, so it cannot contradict the integer the wire carries, which is never 0 while behind), or the
--- whole number once that rounds to 10 or more. Answers the number and whether it is a decimal; nil
--- for anything that is not a positive number under 10. Pure.
function Progress.shownGap(exact)
	if type(exact) ~= "number" or exact <= 0 or exact >= 10 then
		return nil
	end
	local shown = math.max(0.1, math.ceil(exact * 10 - 1e-9) / 10)
	if shown >= 10 then
		return 10, false
	end
	return shown, true
end

--- A stat's weight in `slot`: its own weight, or for a weapon's DPS
--- (`weapon_dps`) the measured weapon term on its own slot (Progress.itemScore's
--- own rule).
local function weightIn(stat, slot, weights, weapon)
	if stat == "weapon_dps" then
		return weaponWeight(slot, weapon)
	end
	return (weights or {})[stat] or 0
end

--- The stats a breakdown lists whenever they move, even at a weight of nothing.
Progress.ALWAYS_LISTED = { stamina = true, armor = true }

--- What a gain is made of: per stat, `plan`'s amount minus every worn
--- side's (`plan` and each of `worn` are { stats, slot }; the worn stats
--- already carry their enchant, Gear.readEquipped), as { stat, delta,
--- weighted }, sorted by the weighted size, biggest first. A stat the weights
--- do not count is left out, except Progress.ALWAYS_LISTED (Stamina and Armor: the tooltip's
--- Shift breakdown shows what a swap costs in survival, spec 2.3) when it moves. Weighted in
--- score units (reference-stat points).
function Progress.contributions(plan, worn, weights, weapon)
	local stats = {}
	for stat in pairs(plan.stats or {}) do
		stats[stat] = true
	end
	for _, side in ipairs(worn) do
		for stat in pairs(side.stats or {}) do
			stats[stat] = true
		end
	end
	local list = {}
	for stat in pairs(stats) do
		local amount = (plan.stats or {})[stat] or 0
		local delta = amount
		local weighted = amount * weightIn(stat, plan.slot, weights, weapon)
		for _, side in ipairs(worn) do
			local wornAmount = (side.stats or {})[stat] or 0
			delta = delta - wornAmount
			weighted = weighted - wornAmount * weightIn(stat, side.slot, weights, weapon)
		end
		if math.abs(weighted) > 1e-9 or (Progress.ALWAYS_LISTED[stat] and math.abs(delta) > 1e-9) then
			list[#list + 1] = { stat = stat, delta = delta, weighted = weighted }
		end
	end
	table.sort(list, function(left, right)
		if math.abs(left.weighted) ~= math.abs(right.weighted) then
			return math.abs(left.weighted) > math.abs(right.weighted)
		end
		return left.stat < right.stat
	end)
	return list
end

--- One slot's verdict: the planned item against what is worn there.
--- `plan` is a build.gear entry ({ itemId, stats }), `worn` an equipped
--- entry ({ itemId, link, stats }); either may be nil, not both (nil then).
---
--- - the same item id on both sides is "match", whatever the two stat
---   lines say (seen in game: a helm reading "+10 over itself"), unless both
---   sides carry a link and the links differ (a second copy is scored);
--- - a planned item with nothing worn is "empty", short by the plan's
---   whole score, so an empty ring is the biggest gap;
--- - a worn item the plan never named is "noplan";
--- - otherwise "better" when worn minus planned is above zero, else
---   "behind" (also when it cannot be scored).
---
--- `delta` is worn minus planned, nil when the planned side carries no
--- stats (an FS1 code) or there are no weights; it is in DPS when
--- `dpsPerPoint` (DPS per 1.0 of the reference stat) is given, and
--- `unit` says which. `weapon` (Gear.currentWeights' measured weapon term) lets
--- a weapon's own DPS count (Progress.itemScore). `contributions` lists what the
--- gain is made of (Progress.contributions), the planned side minus the worn side.
function Progress.slotVerdict(slot, plan, worn, weights, dpsPerPoint, weapon)
	local plannedItemId = plan ~= nil and plan.itemId or nil
	local equippedItemId = worn ~= nil and worn.itemId or nil
	if plannedItemId == nil and equippedItemId == nil then
		return nil
	end
	-- Both sides carrying a link and the links differing (a random-suffix
	-- copy, a second copy) is two items, scored, never a match.
	local sameLink = plan == nil or worn == nil or plan.link == nil or worn.link == nil or plan.link == worn.link
	local scored = weights ~= nil and plannedItemId ~= nil and hasAnyStat(plan.stats)
	local function score(item)
		return Progress.itemScore(item.stats, weights, Progress.handSlot(slot, item), weapon)
	end
	local state, delta
	if plannedItemId ~= nil and plannedItemId == equippedItemId and sameLink then
		state = "match"
		delta = scored and 0 or nil
	elseif equippedItemId == nil then
		state = "empty"
		delta = scored and -score(plan) or nil
	elseif plannedItemId == nil then
		state = "noplan"
	else
		delta = scored and (score(worn) - score(plan)) or nil
		state = (delta ~= nil and delta > 0) and "better" or "behind"
	end
	local contributions
	if scored and state ~= "match" then
		local sides = {}
		if worn ~= nil then
			sides[1] = { stats = worn.stats, slot = Progress.handSlot(slot, worn) }
		end
		contributions = Progress.contributions({ stats = plan.stats, slot = Progress.handSlot(slot, plan) }, sides,
			weights, weapon)
	end
	return {
		slot = slot,
		contributions = contributions,
		plannedItemId = plannedItemId,
		equippedItemId = equippedItemId,
		delta = inUnit(delta, dpsPerPoint),
		state = state,
		unit = dpsPerPoint ~= nil and "dps" or "score",
	}
end

local TWO_HANDED = "INVTYPE_2HWEAPON"
local ONE_HAND_WEAPONS = { INVTYPE_WEAPON = true, INVTYPE_WEAPONOFFHAND = true }

--- Verdict states that hold an item out of a hand, with no delta: "blocked" the off hand under a
--- worn two-hander, "hands" a two-hander for a player whose hands are a pair (Hands).
Progress.HELD_OUT = { blocked = true, hands = true }

--- Whether a worn off-hand item is a weapon (a pair's second hand), not a shield or a held item.
local function isPairWeapon(wornOff)
	return wornOff ~= nil and ONE_HAND_WEAPONS[wornOff.equipLoc] == true
end

--- Whether the player fights with a pair (`weapon.hands`, Hands' answer from the talents) and
--- the off hand holds a one-hand weapon now: a two-hander is then no upgrade at any score, the
--- talents' own choice, whatever the measured terms say of the swap.
local function handsHoldPair(wornOff, weapon)
	return type(weapon) == "table" and weapon.hands == Rules.HANDS.DUAL and isPairWeapon(wornOff)
end

--- What a two-hander is worth over a pair beyond each side's own score, in reference-stat points:
--- the band's measured gap (the two-hand character's DPS minus the pair's, Gear.weaponTerm's
--- byHand) less what this scoring gives the two-hander it was measured with, plus what it gives
--- the pair. A two-hander against a pair is then the gap plus each side's score against its own
--- reference weapon, with the reference weapons' stats valued as `weights` value everything.
--- 0 with no measured hands.
function Progress.handsGap(weights, weapon)
	local byHand = type(weapon) == "table" and weapon.byHand or nil
	if type(byHand) ~= "table" or type(byHand.refs) ~= "table" then
		return 0
	end
	local refs = byHand.refs
	return byHand.gap - Progress.itemScore(refs.twoHand, weights, TWO_HAND_SLOT, weapon)
		+ Progress.itemScore(refs.mainHand, weights, "main_hand", weapon)
		+ Progress.itemScore(refs.offHand, weights, "off_hand", weapon)
end

--- One hand slot's verdict, with the two hands as one pair: the rule the
--- chip's bag upgrades and the item tooltip share. `hovered` is the candidate
--- ({ itemId, link, equipLocation, stats }), `wornMain` and `wornOff` what the
--- hands hold ({ itemId, link, equipLoc, stats }).
---
--- - the off hand under a worn two-hander is "blocked" (no delta): nothing
---   goes there until the two-hander comes off;
--- - a two-hander for the main hand is "hands" (no delta) when the player fights with a pair
---   (`weapon.hands`, Hands) and the off hand holds a one-hand weapon;
--- - a two-hander for the main hand is scored against both hands together,
---   the net of the whole swap (delta is both worn minus the two-hander);
--- - everything else is Progress.slotVerdict against that hand.
---
--- Each item's own DPS counts in the hand it is scored in, on the hand the
--- weapon term was measured on alone (Progress.itemScore).
function Progress.weaponVerdict(slot, hovered, wornMain, wornOff, weights, dpsPerPoint, weapon)
	if slot == "off_hand" and wornMain ~= nil and wornMain.equipLoc == TWO_HANDED then
		return {
			slot = slot, state = "blocked",
			plannedItemId = hovered ~= nil and hovered.itemId or nil, equippedItemId = wornMain.itemId,
			unit = dpsPerPoint ~= nil and "dps" or "score",
		}
	end
	if slot == "main_hand" and hovered ~= nil and hovered.equipLocation == TWO_HANDED
		and handsHoldPair(wornOff, weapon) then
		return {
			slot = slot, state = "hands",
			plannedItemId = hovered.itemId, equippedItemId = wornMain ~= nil and wornMain.itemId or wornOff.itemId,
			unit = dpsPerPoint ~= nil and "dps" or "score",
		}
	end
	if slot == "main_hand" and hovered ~= nil and hovered.equipLocation == TWO_HANDED and wornOff ~= nil then
		local scored = weights ~= nil and hovered.itemId ~= nil and hasAnyStat(hovered.stats)
		local delta
		if scored then
			local worn = Progress.itemScore(wornOff.stats, weights, "off_hand", weapon)
			if wornMain ~= nil then
				worn = worn + Progress.itemScore(wornMain.stats, weights, "main_hand", weapon)
			end
			-- From a pair to a two-hander: the measured gap between the hand types (Progress.handsGap).
			local gap = isPairWeapon(wornOff) and Progress.handsGap(weights, weapon) or 0
			delta = worn - Progress.itemScore(hovered.stats, weights, TWO_HAND_SLOT, weapon) - gap
		end
		return {
			slot = slot,
			contributions = scored and Progress.contributions({ stats = hovered.stats, slot = TWO_HAND_SLOT }, {
				{ stats = wornOff.stats, slot = "off_hand" },
				wornMain ~= nil and { stats = wornMain.stats, slot = "main_hand" } or nil,
			}, weights, weapon) or nil,
			plannedItemId = hovered.itemId,
			equippedItemId = wornMain ~= nil and wornMain.itemId or wornOff.itemId,
			delta = inUnit(delta, dpsPerPoint),
			state = (delta ~= nil and delta > 0) and "better" or "behind",
			unit = dpsPerPoint ~= nil and "dps" or "score",
		}
	end
	return Progress.slotVerdict(slot, hovered, slot == "main_hand" and wornMain or wornOff, weights, dpsPerPoint,
		weapon)
end

--- Progress.weaponVerdict for the two hands, Progress.slotVerdict for every
--- other slot: the one call the chip and the item tooltip score a candidate
--- in a slot with. `equipped` is Gear.readEquipped()'s table.
function Progress.itemVerdict(slot, hovered, equipped, weights, dpsPerPoint, weapon)
	equipped = equipped or {}
	if slot == "main_hand" or slot == "off_hand" then
		return Progress.weaponVerdict(slot, hovered, equipped.main_hand, equipped.off_hand, weights, dpsPerPoint,
			weapon)
	end
	return Progress.slotVerdict(slot, hovered, equipped[slot], weights, dpsPerPoint, weapon)
end

local WEAPON_SLOTS = { main_hand = true, off_hand = true, ranged = true }

--- Whether a spec fights in melee (Rules.hitType), so its weapons lead the slot list.
local function isMelee(spec)
	-- A style's BiS key ("hunter-survival:weave") orders slots as its spec does.
	return Rules.hitType((Style.split(spec))) == "melee"
end

--- The paper doll's slot order (Export.INVENTORY_SLOTS), with main hand,
--- off hand and ranged moved to the front for a melee spec.
local function slotOrder(spec)
	local order = {}
	if isMelee(spec) then
		for _, entry in ipairs(Export.INVENTORY_SLOTS) do
			if WEAPON_SLOTS[entry.slot] then
				order[#order + 1] = entry.slot
			end
		end
		for _, entry in ipairs(Export.INVENTORY_SLOTS) do
			if not WEAPON_SLOTS[entry.slot] then
				order[#order + 1] = entry.slot
			end
		end
		return order
	end
	for _, entry in ipairs(Export.INVENTORY_SLOTS) do
		order[#order + 1] = entry.slot
	end
	return order
end

--- The slot order every slot list reads (weapons first for a melee spec): the character-panel
--- tab's targets break an equal gain by it (L4.3 ruling 2, spec section 4.5).
Progress.slotOrder = slotOrder

--- The shipped weights for `spec` (the player's own, Context.currentSpec), or nil.
function Progress.weightsFor(data, spec)
	if type(spec) ~= "string" or type(data) ~= "table" or type(data.weights) ~= "table" then
		return nil
	end
	return data.weights[spec]
end

--- The class token a spec slug names ("warrior-arms" -> "WARRIOR"), or nil.
local function classTokenOf(spec)
	local slug = type(spec) == "string" and spec:match("^([^-]+)%-") or nil
	return slug ~= nil and slug:upper() or nil
end

--- A bag item as { link, itemId, equipLocation, itemClass, itemSubClass,
--- stats }: a plain table is taken as it is, a link string is read from the
--- client (the class and subclass ids where it gives them, else its English
--- type names, which Rules.canEquip reads too).
local function describe(item)
	if type(item) == "table" then
		return item
	end
	local id, itemType, itemSubType, equipLocation, _, classId, subClassId = Compat.itemInfoInstant(item)
	return {
		link = item, itemId = tonumber(id), equipLocation = equipLocation,
		itemClass = classId or itemType, itemSubClass = subClassId or itemSubType,
		stats = Gear.statsOf(item),
	}
end

--- The smallest gain, in its own unit (1 DPS or 1 score point), that counts as an upgrade.
Progress.MIN_GAIN = 1

--- Bag items that beat what is worn in a slot they fit, each once, in the
--- slot where it gains the most; sorted by delta, biggest first. A slot
--- with nothing worn counts what is worn as zero. An item whose link is
--- worn is never listed (seen in game: the worn helm offered as an
--- upgrade over itself), nor is an item scored against its own copy, nor
--- one Forever's rules say the character cannot wear in that slot at
--- `level` (Rules.canEquip, not "ok": plate before 40, a libram on a
--- warrior). `level` is the client's when nil. `unit` is "dps" when
--- `dpsPerPoint` is given, else "score". A weapon's own DPS counts at the band's
--- measured weapon term at `level` (Gear.weaponTerm), or `current`'s.
---
--- The hands are one pair: with a two-hander worn (its `equipLoc`
--- INVTYPE_2HWEAPON), nothing goes in the off hand, and a two-hander from
--- the bags is scored against the main hand and the off hand together, the
--- net of the whole swap. A gain under MIN_GAIN in its unit is no upgrade, except
--- for an item that fills an EMPTY slot: that is one at any gain that shows.
function Progress.bagUpgrades(data, spec, bagLinks, equipped, dpsPerPoint, level, current)
	local weights = Progress.weightsFor(data, spec)
	level = level or Compat.playerLevel()
	local weapon = Gear.weaponTerm(Gear.dpsFigure(data, spec, level), dpsPerPoint)
	-- `current` (Gear.currentWeights, as the tooltip reads it): the sim's weights and weapon term
	-- when a weights message is in use (L3.4 fix 6 ruling: one source of weights).
	if type(current) == "table" and type(current.weights) == "table" then
		weights = current.weights
		weapon = current.weapon
	end
	local unit = dpsPerPoint ~= nil and "dps" or "score"
	if weights == nil then
		return {}
	end
	equipped = equipped or {}
	local classToken = classTokenOf(spec)
	local wornLinks = {}
	for _, worn in pairs(equipped) do
		if worn.link ~= nil then
			wornLinks[worn.link] = true
		end
	end
	local found = {}
	for _, raw in ipairs(bagLinks or {}) do
		local item = describe(raw)
		-- Not equippable, or a level or a class the character is not: skipped silently.
		local fits = item.link == nil or Gear.restriction(item.link, classToken, level) == nil
		if fits and (item.link == nil or not wornLinks[item.link]) then
			local candidate = { itemId = item.itemId, equipLocation = item.equipLocation, stats = item.stats }
			local bestSlot, bestDelta, bestState
			for _, slot in ipairs(Gear.SLOTS_BY_EQUIP_LOCATION[item.equipLocation] or {}) do
				local wearable = Rules.canEquip(classToken, level, item.itemClass, item.itemSubClass,
					item.equipLocation, slot) == "ok"
				-- Progress.itemVerdict: the two hands as one pair (nothing in the
				-- off hand under a two-hander; a two-hander net of both).
				local delta, verdict
				if wearable then
					delta, verdict = Progress.slotGain(slot, candidate, equipped, weights, dpsPerPoint, weapon)
				end
				-- A "match" is the item scored against its own copy; Progress.HELD_OUT a
				-- hand the item cannot take (the worn two-hander's, a pair's).
				if delta ~= nil and verdict.state ~= "match" and not Progress.HELD_OUT[verdict.state] then
					if bestDelta == nil or delta > bestDelta then
						bestSlot, bestDelta, bestState = slot, delta, verdict.state
					end
				end
			end
			local gain = bestDelta
			-- The floor reads the gain as shown (Progress.roundedGain), as the tooltip does.
			-- An item that fills an EMPTY slot is an upgrade at any gain that shows (L4.1
			-- fix round 3: "Fills an empty slot, +0.8 DPS" with no chip line and no arrow).
			local shown = Progress.roundedGain(gain, unit)
			local fills = bestState == "empty" and shown ~= nil and shown > 0
			if shown ~= nil and (shown >= Progress.MIN_GAIN or fills) then
				found[#found + 1] = {
					link = item.link, itemId = item.itemId, slot = bestSlot,
					delta = gain,
					unit = unit,
				}
			end
		end
	end
	table.sort(found, function(left, right)
		if left.delta ~= right.delta then
			return left.delta > right.delta
		end
		return left.slot < right.slot
	end)
	return found
end

--- The second hand of a swap that takes a worn two-hander off (L3.7 item 11): a one-hander
--- `hovered` for the main hand and the best one-hand weapon among `bagLinks` for the off hand
--- (`canOffHand(item)`, optional, says the class may wear it there), against the two-hander
--- `wornMain`. { item, delta, state, unit }: the partner as Progress.bagUpgrades describes it,
--- and the pair's verdict in Progress.weaponVerdict's terms (delta is the two-hander minus the
--- pair, so a pair that gains is negative). nil with no weights, no stats to score, or no partner.
function Progress.pairPartner(hovered, wornMain, bagLinks, weights, dpsPerPoint, weapon, canOffHand)
	if weights == nil or type(hovered) ~= "table" or type(wornMain) ~= "table" or wornMain.equipLoc ~= TWO_HANDED
		or not hasAnyStat(hovered.stats) then
		return nil
	end
	local best, bestScore
	-- Only the hovered copy itself is left out (its link, the first match): a second copy of the
	-- same one-hander in the bags can be the partner.
	local skipped = false
	for _, raw in ipairs(bagLinks or {}) do
		local item = describe(raw)
		local oneHand = item.equipLocation == "INVTYPE_WEAPON" or item.equipLocation == "INVTYPE_WEAPONOFFHAND"
		local itself = false
		if not skipped then
			-- By link when both carry one (two copies of an item differ in the link), else by item id.
			local same
			if item.link ~= nil and hovered.link ~= nil then
				same = item.link == hovered.link
			else
				same = item.itemId ~= nil and item.itemId == hovered.itemId
			end
			if same then
				skipped, itself = true, true
			end
		end
		if oneHand and not itself and hasAnyStat(item.stats)
			and (canOffHand == nil or canOffHand(item)) then
			local value = Progress.itemScore(item.stats, weights, "off_hand", weapon)
			if best == nil or value > bestScore then
				best, bestScore = item, value
			end
		end
	end
	if best == nil then
		return nil
	end
	local delta = Progress.itemScore(wornMain.stats, weights, TWO_HAND_SLOT, weapon)
		- Progress.itemScore(hovered.stats, weights, "main_hand", weapon) - bestScore
		+ Progress.handsGap(weights, weapon)
	return {
		item = best,
		delta = inUnit(delta, dpsPerPoint),
		state = delta > 0 and "better" or "behind",
		unit = dpsPerPoint ~= nil and "dps" or "score",
	}
end

--- The band's BiS pick (Gear.pick's decoded table) still to get for each slot,
--- under the pair rule: a pick worn in any slot is left out (a ring or trinket
--- has two), and an item two slots share is offered once, on the first slot in
--- the slot order's. { [slot] = pick }, empty with no spec, band or faction. The
--- empty paper-doll slot's hover (ItemTooltip.emptySlotSection) reads this one rule.
function Progress.slotPicks(data, spec, band, faction, equipped)
	local picks = {}
	if spec == nil or band == nil or faction == nil then
		return picks, {}
	end
	local seen = {}
	for _, worn in pairs(equipped or {}) do
		if type(worn) == "table" and worn.itemId ~= nil then
			seen[worn.itemId] = true
		end
	end
	local order = {}
	for _, slot in ipairs(slotOrder(spec)) do
		local pick = Gear.pick(spec, band, faction, slot, data)
		if pick ~= nil and not seen[pick.item_id] then
			seen[pick.item_id] = true
			picks[slot] = pick
			order[#order + 1] = slot
		end
	end
	return picks, order
end

-- One target per slot (L5.1 fix round 3) ------------------------------------------------------
-- The item tooltip's Next line and the gear gap (Comms.gearGap: the guild row and the hello)
-- read one target per slot and score it one way, so the row can never say "on plan" while the
-- hover names an upgrade. The target is always the band's pick (fix round 4): a build code's gear
-- list is the equipment at export (the companion path), never a plan, so nothing here reads a build.

--- Whether the client cannot show an item at all, by default: it says the item does not exist
--- (Compat.itemExists). The item tooltip hands in its own rule (ItemTooltip.isMissing), which
--- also counts a failed GET_ITEM_INFO_RECEIVED.
function Progress.isMissing(itemId)
	return Compat.itemExists(itemId) == false
end

--- The one target for `slot`: the band's pick (Gear.pick, with its source and alternatives, under
--- `sources`: a Sources state, this character's by default); nil with no spec, band or faction. A
--- build's gear list is never a target (fix round 4).
function Progress.slotTarget(data, spec, band, faction, slot, sources)
	if spec == nil or not band or not faction then
		return nil
	end
	return (Gear.pick(spec, band, faction, slot, data, sources))
end

--- The target to go and get: `pick`, or, when the client cannot show it (`isMissing`), the
--- first of its alternatives it can (with the rest as its own alternatives). nil when it can
--- show none.
function Progress.reachablePick(pick, isMissing)
	if pick == nil or not isMissing(pick.item_id) then
		return pick
	end
	local alternatives = pick.alternatives or {}
	for index, alternative in ipairs(alternatives) do
		if alternative.item_id ~= nil and not isMissing(alternative.item_id) then
			local rest = {}
			for other = index + 1, #alternatives do
				rest[#rest + 1] = alternatives[other]
			end
			return { item_id = alternative.item_id, kind = alternative.kind, source = alternative.source,
				alternatives = rest }
		end
	end
	return nil
end

--- A slot's target as an item in it sees it (the item tooltip's rule): `slots` are the item's
--- own (Gear.slotsFor), `slot` the one it is judged in, `itemId` its id (nil for an empty
--- slot). Answers { pick, isPick, worn, unshowable }:
---
--- - `isPick`: the item is the target of one of its slots, and `pick` that target;
--- - else `pick` is `slot`'s target or the first of its alternatives the client can show
---   (Progress.reachablePick), and `unshowable` says the data names one it can show none of;
--- - `worn`: `pick` is worn in one of `slots`.
--- `sources` as for Progress.slotTarget.
function Progress.targetFor(data, spec, band, faction, slots, slot, itemId, equipped, isMissing, sources)
	isMissing = isMissing or Progress.isMissing
	equipped = equipped or {}
	local pick, isPick, worn, unshowable
	for _, candidate in ipairs(slots) do
		local found = Progress.slotTarget(data, spec, band, faction, candidate, sources)
		if found ~= nil and found.item_id == itemId then
			pick, isPick = found, true
			break
		end
	end
	if pick == nil then
		local named = Progress.slotTarget(data, spec, band, faction, slot, sources)
		pick = Progress.reachablePick(named, isMissing)
		unshowable = named ~= nil and pick == nil
	end
	for _, candidate in ipairs(slots) do
		local held = equipped[candidate]
		if pick ~= nil and held ~= nil and held.itemId == pick.item_id then
			worn = true
		end
	end
	return { pick = pick, isPick = isPick, worn = worn, unshowable = unshowable }
end

--- A target's stats: the client's (`statsOf(itemId)`, Gear.itemStatsOf by default), else a
--- weapon's own DPS from the data (Data.bisDps) until the client's arrive (`standIn(itemId)`,
--- optional, is told: the hover redraws when they do). The client's answer (nil or empty) with
--- neither: unscored. The second answer is true for the data's stand-in: only the weapon's own
--- term, so a gain from it is a lower bound and a surface that prints one withholds it
--- ("stats pending", L3.7 item 6).
function Progress.pickStats(data, statsOf, itemId, standIn)
	local stats = (statsOf or Gear.itemStatsOf)(itemId)
	if hasAnyStat(stats) then
		return stats
	end
	local bisDps = type(data) == "table" and type(data.bisDps) == "table" and data.bisDps or {}
	if type(bisDps[itemId]) == "number" then
		if standIn ~= nil then
			standIn(itemId)
		end
		return { weapon_dps = bisDps[itemId] }, true
	end
	return stats
end

--- The one baseline the guild window's gap, the line's "+N DPS", the Gear page's bag rows and the
--- tooltips share: what is worn in `slot` (net of its enchant, the two hands as a pair), scored
--- with the spec's weights (and weapon term). `hovered` is { itemId, equipLocation, stats }.
--- Answers the gain (candidate minus worn) in `dpsPerPoint`'s unit (score when nil), unrounded,
--- and the verdict; nil with no figure (a hand the worn two-hander holds, no stats).
function Progress.slotGain(slot, hovered, equipped, weights, dpsPerPoint, weapon)
	local verdict = Progress.itemVerdict(slot, hovered, equipped, weights, dpsPerPoint, weapon)
	if verdict == nil or verdict.delta == nil then
		return nil, verdict
	end
	return -verdict.delta, verdict
end

--- `itemId`'s gain (with `stats`) over what is worn in `slot`: Progress.slotGain (the two
--- hands as one pair, net of the worn enchant, a weapon's own DPS at `current`'s weapon term),
--- rounded as the item tooltip shows it (Progress.roundedGain: one decimal in DPS, whole
--- points), and the verdict. `current` is Gear.currentWeights' answer. nil with no weights, no
--- stats or no figure (a hand the worn two-hander holds).
function Progress.pickGain(slot, itemId, stats, equipped, current)
	local weights = type(current) == "table" and current.weights or nil
	if weights == nil or not hasAnyStat(stats) then
		return nil
	end
	local wanted = { itemId = itemId, stats = stats, equipLocation = select(4, Compat.itemInfoInstant(itemId)) }
	local gain, verdict = Progress.slotGain(slot, wanted, equipped, weights, current.dpsPerPoint, current.weapon)
	if gain == nil then
		return nil
	end
	return Progress.roundedGain(gain, current.dpsPerPoint ~= nil and "dps" or "score"), verdict
end

--- Every slot's one target and its gain over what is worn there, as the item tooltip's Next
--- line prints it on the item worn (Progress.targetFor, Progress.pickStats, Progress.pickGain),
--- in slot order: { slot, itemId, gain, verdict, holds }.
---
--- - a worn item that is a target of its slots, or whose slot's target is worn in one of them,
---   holds: gain 0 (the tooltip's "Best until level N");
--- - an empty slot's target is scored as filling it, unless it is worn in another slot;
--- - `gain` is nil where nothing could be scored: a pick the client has not cached and the data
---   prices no DPS for, a hand the worn two-hander holds, no weights;
--- - a gain under the tooltip's floor (Progress.MIN_GAIN) is kept: the gap still counts it.
---
--- A slot with no target is left out. `current` is Gear.currentWeights' answer; `statsOf`
--- (Gear.itemStatsOf), `isMissing` (Progress.isMissing) and `sources` (Progress.slotTarget's) are optional.
function Progress.slotTargets(data, spec, band, faction, equipped, current, statsOf, isMissing, sources)
	equipped = equipped or {}
	local wornIds = {}
	for _, worn in pairs(equipped) do
		if type(worn) == "table" and worn.itemId ~= nil then
			wornIds[worn.itemId] = true
		end
	end
	local scoring = type(current) == "table" and current.weights ~= nil
	local rows = {}
	for _, slot in ipairs(slotOrder(spec)) do
		local worn = equipped[slot]
		local slots = { slot }
		if worn ~= nil then
			-- The worn item's own slots (a ring's two), as the tooltip reads them on its hover.
			slots = {}
			local listed = false
			for _, candidate in ipairs(Gear.slotsFor(worn.equipLoc)) do
				slots[#slots + 1] = candidate
				listed = listed or candidate == slot
			end
			if not listed then
				table.insert(slots, 1, slot)
			end
		end
		local target = Progress.targetFor(data, spec, band, faction, slots, slot,
			worn ~= nil and worn.itemId or nil, equipped, isMissing, sources)
		local pick = target.pick
		if pick ~= nil and worn ~= nil and (target.isPick or target.worn) then
			rows[#rows + 1] = { slot = slot, itemId = pick.item_id, gain = 0, holds = true }
		elseif pick ~= nil and (worn ~= nil or not wornIds[pick.item_id]) then
			local stats, cold
			if scoring then
				stats, cold = Progress.pickStats(data, statsOf, pick.item_id)
			end
			local gain, verdict = Progress.pickGain(slot, pick.item_id, stats, equipped, current)
			-- `cold`: priced from the data's weapon DPS alone, so the gain is a lower bound.
			rows[#rows + 1] = { slot = slot, itemId = pick.item_id, gain = gain, verdict = verdict,
				cold = cold == true or nil }
		end
	end
	return rows
end

--- A character's gear plan in `spec` (L5.2): every slot's one target (Progress.slotTargets, in the
--- band for `level` and `faction`) over `equipped` (Gear.readEquipped's for the player,
--- Gear.equippedFrom's for an inspected member), scored with `current` (Gear.currentWeights').
--- Answers { gap, unit, weakest, rows, cold }: the biggest slot gain rounded half-up to a whole number
--- (a gain between 0 and 0.5 is 1: never "on plan" while behind; 0 when every scored slot is on
--- plan or ahead), its unit ("dps" with a DPS per point, "hps" for a healer's, else "pts"), the slot row it is in
--- (nil at 0), and every row. nil when nothing could be scored: no data or spec, no weights, or
--- every target unscored. The one gap rule Comms.gearGap (the guild row, the hello) and the
--- group panel's rows share. `sources` as for Progress.slotTarget: both pass Sources.ALL, so a gap
--- others read is never narrowed by one player's source choice.
function Progress.gearPlan(data, spec, level, faction, equipped, current, isMissing, sources)
	if type(data) ~= "table" or spec == nil or type(current) ~= "table" or type(current.weights) ~= "table" then
		return nil
	end
	local specBis = type(data.bis) == "table" and data.bis[spec] or nil
	local band = faction and Gear.bandFor(specBis, level) or nil
	local rows = Progress.slotTargets(data, spec, band, faction, equipped or {}, current, nil, isMissing, sources)
	local scored, best, weakest = false, 0, nil
	for _, row in ipairs(rows) do
		if row.gain ~= nil then
			scored = true
			if row.gain > best then
				best, weakest = row.gain, row
			end
		end
	end
	if not scored then
		return nil
	end
	-- A healer's "dps" is healing per second (contract 3): "hps", the unit Comms.gapUnit infers too.
	local unit = current.dpsPerPoint ~= nil and (current.healing == true and "hps" or "dps") or "pts"
	if best <= 0 then
		return { gap = 0, unit = unit, rows = rows, exact = 0 }
	end
	-- `cold`: the biggest gain comes from a weapon priced from Data.bisDps, a lower bound.
	-- `exact`: the biggest gain as shown (one decimal in DPS), for the player's own row.
	return { gap = best < 0.5 and 1 or math.floor(best + 0.5), unit = unit, weakest = weakest, rows = rows,
		cold = weakest.cold, exact = best }
end

--- Talent points the character has to spend at `level`: Classic grants one
--- a level from 10, so it is the points earned less the points in `ranks`
--- (a respec changes the ranks, not the rule), and never below none. Pure:
--- the client's trait reader answered a positive count beside a talent
--- window that said "Unspent Talents 0" (seen in game, L3.1 fix round 1).
function Progress.unspentPoints(level, ranks)
	if type(level) ~= "number" or level < 10 then
		return 0
	end
	return math.max(0, (level - 9) - Progress.pointsSpent(ranks))
end

--- The plan's points the character's level allows (fix round 3, item 1): one a level from 10
--- (level - 9, Progress.unspentPoints' rule), never more than the plan holds; the plan's
--- whole length where the level is not known. The panel's progress line and the talent strip's
--- count read it alike.
function Progress.pointsAllowed(build, level)
	local total = build ~= nil and #build.order or 0
	if type(level) ~= "number" then
		return total
	end
	return math.min(total, math.max(0, level - 9))
end

--- The plan's points the character can reach now: those spent plus those
--- waiting to be spent at `level` (Progress.unspentPoints). The talent marks
--- dim a badge whose order index lies beyond it.
function Progress.reachablePoints(level, ranks)
	return Progress.pointsSpent(ranks) + Progress.unspentPoints(level, ranks)
end

--- The nodes holding a point the plan never put there, in `data`'s tree
--- order: { tab, tier, column, have, node }. A cell the plan touches is
--- never listed, however far over the plan it is (Progress.build counts
--- that in offPlan). The talent marks warn on these nodes' own tooltips.
function Progress.offPlanCells(build, ranks, data)
	local cells = {}
	local class = build ~= nil and data ~= nil and data.classes ~= nil and data.classes[build.classSlug] or nil
	if class == nil then
		return cells
	end
	ranks = ranks or {}
	local planned = {}
	for _, point in ipairs(build.order) do
		planned[cellKey(point)] = true
	end
	for tab, tree in ipairs(class.tabs) do
		for _, talent in ipairs(tree.talents or {}) do
			local point = { tab = tab, tier = talent.tier, column = talent.column }
			local have = (ranks[tab] or {})[Talents.cellKey(talent.tier, talent.column)] or 0
			if have > 0 and not planned[cellKey(point)] then
				cells[#cells + 1] = { tab = tab, tier = talent.tier, column = talent.column, have = have, node = talent.node }
			end
		end
	end
	return cells
end

--- The plan's points per tree: { [tab] = count }, 0 for a tree it skips.
--- Follow.buildName names an unnamed build after it.
function Progress.planSplit(build)
	local split = {}
	for _, point in ipairs(build ~= nil and build.order or {}) do
		split[point.tab] = (split[point.tab] or 0) + 1
	end
	return split
end

--- The level cap: no talent point arrives past it.
Progress.MAX_LEVEL = 60

--- The level the character's next talent point arrives at: `level` itself
--- while a point is unspent, else the later of the next level and the level
--- that grants point number pointsSpent + 1 (10 + pointsSpent). nil at the
--- level cap, where no level follows (no "Next at 61"). The "next at"
--- number; Progress.levelForPoint stays the plan's own "taken at" label.
function Progress.nextPointLevel(level, ranks)
	if type(level) == "number" and level >= Progress.MAX_LEVEL then
		return nil
	end
	if Progress.unspentPoints(level, ranks) > 0 then
		return level
	end
	return math.max((level or 0) + 1, 10 + Progress.pointsSpent(ranks))
end

ns.Progress = Progress
return Progress
