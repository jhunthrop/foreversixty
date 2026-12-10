-- addon/ForeverSixty/Context.lua
-- Who the player is to every surface that stays: their spec (read from their own talents, never
-- from a followed build), the style and BiS key that spec reads, whether two keys name the same
-- character, and the companion's typed messages. Gear, loot council, the group row, the hello,
-- the tooltips and the hub read these (raid first, ruling 1).
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local L = ns.L or require("Locale")
local Codec = ns.Codec or require("Codec")
local Talents = ns.Talents or require("Talents")
local Style = ns.Style or require("Style")
local Compat = ns.Compat or require("Compat")

local Context = {}

--- The message kind the build follower used; no surface that stays reads it.
local BUILD_KIND = "build"

--- The SavedVariables keys the build follower and Push a build kept (before 2.1.0, raid first).
Context.RETIRED_KEYS = { "follows", "follow", "pushed", "officerPushes" }

--- Gear loads after this file; looked up when called, never when this file loads.
local function gearModule()
	return ns.Gear or require("Gear")
end

--- The chip's saved answer to the spec question (Chip.chosenPath), or nil. The chip is a surface
--- that loads after this file; a client without it (a test that never loads it) has no answer.
local function chosenPathSpec(classSlug)
	local Chip = ns.Chip or package.loaded["Chip"]
	if type(Chip) ~= "table" or type(Chip.chosenPath) ~= "function" then
		return nil
	end
	local ok, path = pcall(Chip.chosenPath)
	if not ok or type(path) ~= "table" or type(path.spec) ~= "string" then
		return nil
	end
	local spec = Style.split(path.spec)
	if classSlug ~= nil and spec:sub(1, #classSlug + 1) ~= classSlug .. "-" then
		return nil
	end
	return spec
end

--- A spec slug as a player reads it, its class left off: "hunter-beast-mastery" ->
--- "Beast Mastery", "druid-feral-bear" -> "Feral Bear".
function Context.specName(spec)
	local tree = type(spec) == "string" and (spec:match("^[^-]+%-(.+)$") or spec) or "?"
	return Talents.titleCase(tree)
end

--- The spec every surface displays and scores in: the tree the player's own talents lead
--- (Gear.specOf over the active spec group's ranks), else the spec the player answered on the
--- chip's spec question, else nil (a tie with no answer: the surfaces ask). `classSlug` and
--- `ranks` default to the client's. Other players' specs (Inspect) stay on their own talents.
function Context.currentSpec(data, classSlug, ranks)
	classSlug = classSlug or Talents.playerClassSlug()
	if classSlug == nil or type(data) ~= "table" or type(data.classes) ~= "table"
		or type(data.classes[classSlug]) ~= "table" then
		return nil
	end
	local ok, talentSpec = pcall(gearModule().specOf, data, classSlug, ranks or Talents.readRanks(data))
	if ok and talentSpec ~= nil then
		return talentSpec
	end
	return chosenPathSpec(classSlug)
end

--- Each spec group's spec (Gear.specOf over that group's own ranks), in group order:
--- { group, active, spec }, spec nil for a group whose points name no tree or that has no
--- talents yet. /fs diag prints it.
function Context.groupSpecs(data, classSlug)
	local groups = Talents.specGroups()
	local out = {}
	for group = 1, groups.count do
		local ok, spec = pcall(gearModule().specOf, data, classSlug, Talents.readRanks(data, group))
		out[group] = { group = group, active = group == groups.active, spec = ok and spec or nil }
	end
	return out
end

--- /fs diag's dual spec line: each talent window tab, the spec its points name and which is
--- active ("Dual spec: Primary Fury (active), Secondary Protection"); nil with one spec.
function Context.specGroupsLine(data, classSlug)
	if Talents.specGroups().count < 2 then
		return nil
	end
	local specs = Context.groupSpecs(data, classSlug or Talents.playerClassSlug())
	local parts = {}
	for index, entry in ipairs(specs) do
		local tab = index == 1 and L.specGroupPrimary or L.specGroupSecondary
		local name = entry.spec ~= nil and Context.specName(entry.spec) or L.diagSpecGroupUndecided
		parts[index] = string.format(entry.active and L.diagSpecGroupActive or L.diagSpecGroup, tab, name)
	end
	return string.format(L.diagSpecGroups, table.concat(parts, ", "))
end

--- The class's tabs, or nil when the data does not carry the class.
local function classTabs(data, classSlug)
	local class = type(data) == "table" and type(data.classes) == "table" and data.classes[classSlug] or nil
	return type(class) == "table" and type(class.tabs) == "table" and class.tabs or nil
end

--- The spec question, when the character's points do not name a tree (Talents.decideTree):
--- "Are you Holy or Retribution?" over the trees that hold points when two or more do, else over
--- every tree of the class; nil when the points decide. `ranks` defaults to the client's. Pure
--- on its arguments.
function Context.specQuestion(data, classSlug, ranks)
	local tabs = classTabs(data, classSlug)
	if tabs == nil then
		return nil
	end
	local tab, trees = Talents.decideTree(Talents.tabPoints(ranks or Talents.readRanks(data)))
	if tab ~= nil then
		return nil
	end
	if #trees < 2 then
		trees = {}
		for index = 1, #tabs do
			trees[index] = index
		end
	end
	local names = {}
	for index, tree in ipairs(trees) do
		names[index] = type(tabs[tree]) == "table" and tabs[tree].name or "?"
	end
	local last = table.remove(names)
	local list = #names > 0 and (table.concat(names, L.pathAskComma) .. L.pathAskOr .. last) or last
	return string.format(L.pathAsk, list)
end

--- The character's points by tree, as the question shows them beside itself: "2 Holy · 2
--- Retribution", the trees that hold points in tab order; nil with none. Pure on its arguments;
--- `ranks` defaults to the client's.
function Context.specSplit(data, classSlug, ranks)
	local tabs = classTabs(data, classSlug)
	if tabs == nil then
		return nil
	end
	local points = Talents.tabPoints(ranks or Talents.readRanks(data))
	local parts = {}
	for tab = 1, #tabs do
		if (points[tab] or 0) > 0 and type(tabs[tab]) == "table" then
			parts[#parts + 1] = string.format(L.pathSplit, points[tab], tabs[tab].name)
		end
	end
	return #parts > 0 and table.concat(parts, L.exportTreeSeparator) or nil
end

--- ForeverSixtyDB, where the style choice is saved (Style.saved, Style.save), made on first use.
function Context.styleDb()
	ForeverSixtyDB = ForeverSixtyDB or {}
	return ForeverSixtyDB
end

--- Saves `style` as the one the addon shows for `spec` (nil: the spec's default), while the spec
--- shows another style's BiS (Style.shown over data.bis): the default too, so going back to
--- melee sticks. Nothing is saved while every other style is switched off. True when saved.
function Context.rememberStyle(data, spec, style)
	if type(spec) ~= "string" or #Style.shown(data, spec, nil, "bis") == 0 then
		return false
	end
	return Style.save(Context.styleDb(), data, spec, style or Style.default(data, spec))
end

--- The style the addon shows for `spec` (Style.resolve): the saved choice, else the detect rule
--- over the ranks, else the default. nil for a spec without styles. `opts` { ranks, level, db }
--- defaults to the client's and ForeverSixtyDB.
function Context.currentStyle(data, spec, opts)
	if spec == nil or Style.list(data, spec) == nil then
		return nil
	end
	opts = opts or {}
	local db = opts.db
	if db == nil then
		db = ForeverSixtyDB
	end
	return Style.resolve(data, spec, { saved = Style.saved(db, spec),
		ranks = opts.ranks or Talents.readRanks(data), level = opts.level or Compat.playerLevel() }).style
end

--- The key the player's BiS is read at for `spec`: the shown style's own bands when it has them
--- (Style.dataKey over data.bis), else the spec. The BiS gap and the tooltips' picks read it.
function Context.bisSpec(data, spec, opts)
	if spec == nil then
		return nil
	end
	return Style.dataKey(data, spec, Context.currentStyle(data, spec, opts), "bis")
end

--- Whether `a` and `b` name the same character, the addon's own key (region/realm/Display Name)
--- or the site's (region/ruleset/name-slug) in either position: Codec.sameCharacter, the one
--- matcher, which also reads a realm name ("Classic Beta PvP") as the ruleset it spells ("pvp").
function Context.sameCharacter(a, b)
	return Codec.sameCharacter(a, b)
end

--- The companion's messages of `kind` addressed to `key`, or to no one, newest first
--- (Codec.inboxMessages' character and kind filter, reordered by Codec.newestFirst: the
--- companion's append order is the only signal "newest" can mean). A `build` message is never
--- returned: builds are not a surface any more.
function Context.messages(inbox, key, kind)
	if kind == BUILD_KIND then
		return {}
	end
	return Codec.newestFirst(Codec.inboxMessages(inbox, key, kind))
end

--- The one-time 2.1.0 cleanup of `db` (ForeverSixtyDB): the retired keys go. Idempotent; at
--- PLAYER_LOGIN, before anything reads the saved variables.
function Context.migrate(db)
	if type(db) ~= "table" then
		return db
	end
	for _, key in ipairs(Context.RETIRED_KEYS) do
		db[key] = nil
	end
	return db
end

ns.Context = Context
return Context
