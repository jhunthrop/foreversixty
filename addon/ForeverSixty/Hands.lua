-- addon/ForeverSixty/Hands.lua
-- Which hands the player fights with: "dual" (two one-handers) or "two" (a two-hander), for a
-- class that may dual wield. The talents say it first (Rules.HAND_TALENTS: Fury's Dual Wield
-- Specialization and Furious Precision against Arms' Two-Handed Weapon Specialization); a class
-- or a build with no hand talents takes it from its BiS (a two-hander picked for the main hand,
-- or a one-hand weapon picked for the off hand). The off-hand weapon's own DPS has no measured
-- term (Progress.itemScore counts it at 0), so without this a two-hander's full DPS always beat
-- a pair; with "dual", Progress.weaponVerdict holds a two-hander out of the main hand instead.
-- Only the player's own verdicts carry it: another player's talents are not read here.
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local Compat = ns.Compat or require("Compat")
local Rules = ns.Rules or require("Rules")
local Talents = ns.Talents or require("Talents")
local Gear = ns.Gear or require("Gear")
local Follow = ns.Follow or require("Follow")

local Hands = {}

Hands.DUAL = Rules.HANDS.DUAL
Hands.TWO = Rules.HANDS.TWO

local ONE_HAND_WEAPONS = { INVTYPE_WEAPON = true, INVTYPE_WEAPONOFFHAND = true }

--- The ranks `ranks` (Talents.readRanks' shape) holds in the talents named `names` of
--- `classSlug`'s trees in `data`.
local function ranksIn(data, classSlug, ranks, names)
	local wanted = {}
	for _, name in ipairs(names or {}) do
		wanted[name] = true
	end
	local class = type(data) == "table" and type(data.classes) == "table" and data.classes[classSlug] or nil
	local total = 0
	for tabIndex, tab in ipairs(class ~= nil and class.tabs or {}) do
		local byCell = type(ranks) == "table" and ranks[tabIndex] or nil
		for _, talent in ipairs(tab.talents or {}) do
			if wanted[talent.name] and type(byCell) == "table" then
				total = total + (tonumber(byCell[Talents.cellKey(talent.tier, talent.column)]) or 0)
			end
		end
	end
	return total
end

--- What the talents say: "dual" when more ranks sit in the dual-wield talents than in the
--- two-hander's, "two" the other way, nil on a tie (none in either: a class or build with no
--- hand talents).
function Hands.fromTalents(data, classSlug, ranks)
	local signals = classSlug ~= nil and Rules.HAND_TALENTS[classSlug:upper()] or nil
	if signals == nil then
		return nil
	end
	local dual = ranksIn(data, classSlug, ranks, signals.dual)
	local two = ranksIn(data, classSlug, ranks, signals.two)
	if dual > two then
		return Hands.DUAL
	end
	if two > dual then
		return Hands.TWO
	end
	return nil
end

--- What the BiS says at `level` for `faction`: "two" when its main-hand pick is a two-hander,
--- "dual" when its off-hand pick is a one-hand weapon (`equipLocOf(itemId)`, the client's
--- GetItemInfoInstant by default), nil otherwise (a shield, a held item, no picks).
function Hands.fromBis(data, bisSpec, level, faction, equipLocOf)
	local bySpec = type(data) == "table" and type(data.bis) == "table" and bisSpec ~= nil and data.bis[bisSpec] or nil
	local band = Gear.bandFor(bySpec, level)
	if band == nil or faction == nil then
		return nil
	end
	local main = Gear.pick(bisSpec, band, faction, "main_hand", data)
	if main ~= nil and main.twoHand then
		return Hands.TWO
	end
	local off = Gear.pick(bisSpec, band, faction, "off_hand", data)
	equipLocOf = equipLocOf or function(itemId)
		return select(4, Compat.itemInfoInstant(itemId))
	end
	if off ~= nil and ONE_HAND_WEAPONS[equipLocOf(off.item_id)] then
		return Hands.DUAL
	end
	return nil
end

--- The hands `classSlug` fights with: nil for a class that cannot dual wield (Rules.WEAPONS), else
--- the talents' answer (Hands.fromTalents), else the BiS's (Hands.fromBis). `opts`: { ranks,
--- bisSpec, level, faction, equipLocOf }. Pure over its arguments.
function Hands.resolve(data, classSlug, opts)
	local weapons = classSlug ~= nil and Rules.WEAPONS[classSlug:upper()] or nil
	if weapons == nil or weapons.dualWield ~= true then
		return nil
	end
	opts = opts or {}
	return Hands.fromTalents(data, classSlug, opts.ranks)
		or Hands.fromBis(data, opts.bisSpec, opts.level, opts.faction, opts.equipLocOf)
end

--- The player's hands in `spec` ("warrior-fury": the class is its first word) at `level`, read
--- from the client: the talents, the faction and the BiS the player follows (Follow.bisSpec).
function Hands.ofPlayer(data, spec, level)
	local classSlug = type(spec) == "string" and spec:match("^([^-]+)") or nil
	if classSlug == nil then
		return nil
	end
	return Hands.resolve(data, classSlug, {
		ranks = Talents.readRanks(data), bisSpec = Follow.bisSpec(data, spec, { level = level }),
		level = level, faction = Compat.playerFaction(),
	})
end

--- `current` (Gear.currentWeights' answer) with `hands` on its weapon term, a copy: the one place
--- Progress.weaponVerdict reads it. `current` itself when there are no hands to add.
function Hands.withHands(current, hands)
	if type(current) ~= "table" or hands == nil then
		return current
	end
	local copy = {}
	for key, value in pairs(current) do
		copy[key] = value
	end
	local weapon = {}
	for key, value in pairs(type(current.weapon) == "table" and current.weapon or {}) do
		weapon[key] = value
	end
	weapon.hands = hands
	copy.weapon = weapon
	return copy
end

--- Gear.currentWeights for the player logged in (their inbox and character key) with their own
--- hands on the weapon term: every verdict on the player's own gear reads this.
function Hands.playerWeights(data, spec, inbox, characterKey, level)
	local current = Gear.currentWeights(data, spec, inbox, characterKey, level)
	if current == nil then
		return nil
	end
	return Hands.withHands(current, Hands.ofPlayer(data, spec, level))
end

ns.Hands = Hands
return Hands
