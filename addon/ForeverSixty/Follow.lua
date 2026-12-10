-- addon/ForeverSixty/Follow.lua
-- The next point in a build the player loaded.
--
-- The build carries an order -- one cell per point, in the order the build
-- spends them. The next point is the first entry in that order whose running
-- count exceeds what the player already has in that cell. Counting rather
-- than comparing ranks is what makes an overspent talent (three ranks where
-- the build wanted two) read as "already done" instead of as a gap the
-- addon keeps pointing at.
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local L = ns.L or require("Locale")
local Codec = ns.Codec or require("Codec")
local Talents = ns.Talents or require("Talents")
local Style = ns.Style or require("Style")
local Export = ns.Export or require("Export")
local Compat = ns.Compat or require("Compat")
local Theme = ns.Theme or require("Theme")

local Follow = {}

--- Named build slots (design section 1: "Raid", "Leveling", "PvP"), in
--- display order. A slot id is one of these three strings; DEFAULT_SLOT is
--- where a pre-slot single build (the old ForeverSixtyDB.follows[key] =
--- {code=, name=} shape, or the still-older account-wide
--- ForeverSixtyDB.follow) lands once this version migrates it -- "slot 1"
--- in the order above.
Follow.SLOTS = { "raid", "leveling", "pvp" }
Follow.DEFAULT_SLOT = Follow.SLOTS[1]

--- Bring one character's ForeverSixtyDB.follows[key] entry to the slotted
--- shape ({ slots = { raid = {code=,name=}, ... }, active = <slot> },
--- plus an optional `dismissed` set of inbox ids), in place where the
--- entry is already a table. A pre-slot entry ({code=, name=}) becomes
--- DEFAULT_SLOT; a missing entry becomes an empty one with nothing
--- active yet.
local function slotted(entry)
	if type(entry) ~= "table" then
		return { slots = {}, active = Follow.DEFAULT_SLOT }
	end
	if type(entry.slots) == "table" then
		entry.active = entry.active or Follow.DEFAULT_SLOT
		return entry
	end
	local slots = {}
	if entry.code ~= nil then
		slots[Follow.DEFAULT_SLOT] = { code = entry.code, name = entry.name }
	end
	return { slots = slots, active = Follow.DEFAULT_SLOT }
end

--- Whether a slot's saved record holds a build code.
local function hasCode(saved)
	return type(saved) == "table" and saved.code ~= nil
end

--- The one definition of "a saved build" (L3.8 fix round 1): every slot of `entry` (a
--- slotted entry) holding a code, in Follow.SLOTS order, as an iterator of slot, record.
--- Follow.restore's fallback and hasSavedBuild both walk this, so they can never disagree.
local function savedSlots(entry)
	local index = 0
	return function()
		while index < #Follow.SLOTS do
			index = index + 1
			local slot = Follow.SLOTS[index]
			local saved = entry.slots[slot]
			if hasCode(saved) then
				return slot, saved
			end
		end
		return nil
	end
end

--- The current character's record, slotted, read from (and, on first touch,
--- written back into) ForeverSixtyDB.follows -- so a caller that only
--- reads (Follow.slotsFor) never needs to know about the pre-slot shape.
local function characterRecord()
	ForeverSixtyDB = ForeverSixtyDB or {}
	ForeverSixtyDB.follows = ForeverSixtyDB.follows or {}
	local key = Export.characterKey()
	local entry = slotted(ForeverSixtyDB.follows[key])
	ForeverSixtyDB.follows[key] = entry
	return entry
end

--- The spec group the client has active (Talents.specGroups): each group follows its own builds.
local function activeGroup()
	return Talents.specGroups().active
end

--- A spec group's slotted entry inside a character's record: the first group is the record itself
--- (the shape every save before dual spec has), another lives in record.groups[group], made on
--- first touch.
local function groupEntry(record, group)
	if group == nil or group <= 1 then
		return record
	end
	record.groups = type(record.groups) == "table" and record.groups or {}
	local entry = slotted(record.groups[group])
	record.groups[group] = entry
	return entry
end

--- The active spec group's slotted entry for the current character.
local function currentEntry()
	return groupEntry(characterRecord(), activeGroup())
end

--- Load a build from a code into `slot` (the entry's active slot when
--- `slot` is nil, DEFAULT_SLOT for a character with no entry yet). `name`
--- is what to call it: neither code format carries one (controller ruling
--- 2), so it comes from the companion's inbox entry, or from nowhere for
--- a pasted code.
---
--- Saved per character (ForeverSixtyDB.follows[Export.characterKey()]):
--- the account-wide ForeverSixtyDB.follow this replaced showed the first
--- character's build to every character that logged in after it.
---
--- `player` (optional, Codec.loadBuild's) refuses a code for another class; the build
--- dialog passes it, a restore at login does not.
function Follow.load(code, data, name, slot, player)
	local build, message = Codec.loadBuild(code, data, player)
	if build == nil then
		return nil, message
	end
	build.name = name
	local entry = currentEntry()
	slot = slot or entry.active or Follow.DEFAULT_SLOT
	entry.slots[slot] = { code = code, name = name }
	entry.active = slot
	Follow.build = build
	return build
end

--- Where a pasted build goes (L3.7 item 32): the slot a paste is adopted into, and the slot it
--- leaves alone. A paste never overwrites a build restored in the raid slot: while the active
--- slot is the raid one and holds a build, the paste goes to the leveling slot (and becomes the
--- active one); the second answer is then "raid", the slot `/fs build raid` switches back to.
--- Otherwise the paste replaces the active slot's build, as before (the second answer is nil).
Follow.PASTE_SLOT = "leveling"
function Follow.pasteSlot()
	local entry = currentEntry()
	local active = entry.active or Follow.DEFAULT_SLOT
	if active == Follow.DEFAULT_SLOT and hasCode(entry.slots[active]) then
		return Follow.PASTE_SLOT, active
	end
	return active, nil
end

--- The build saved in `slot` for the current character, decoded and named, without making it the
--- active one or touching Follow.build; nil for an empty slot or a code that no longer decodes.
function Follow.slotBuild(data, slot)
	local saved = currentEntry().slots[slot]
	if not hasCode(saved) then
		return nil
	end
	local build = Codec.loadBuild(saved.code, data)
	if build ~= nil then
		build.name = saved.name
	end
	return build
end

--- The build the player had loaded last session, if it still decodes.
--- A code that no longer decodes (the addon's data moved on) is dropped
--- rather than reported: nothing asked for it this session.
---
--- Migration ("the addon isn't character aware"): the first character to
--- restore after this version adopts the old account-wide
--- ForeverSixtyDB.follow, if this character has no entry of its own yet,
--- and the old key is then deleted -- so exactly one character keeps the
--- build the account already had, and no later character inherits it too.
--- A second migration, in the same pass: a character whose entry is still
--- the pre-slot {code=,name=} shape (this version's own predecessor)
--- adopts it into DEFAULT_SLOT, the shape `slotted` above always produces.
function Follow.restore(data)
	if type(ForeverSixtyDB) ~= "table" then
		return nil
	end
	local key = Export.characterKey()
	local saved = type(ForeverSixtyDB.follows) == "table" and ForeverSixtyDB.follows[key] or nil
	if saved == nil and type(ForeverSixtyDB.follow) == "table" then
		saved = { code = ForeverSixtyDB.follow.code, name = ForeverSixtyDB.follow.name }
		ForeverSixtyDB.follow = nil
	end
	local entry = slotted(saved)
	ForeverSixtyDB.follows = ForeverSixtyDB.follows or {}
	ForeverSixtyDB.follows[key] = entry
	entry = groupEntry(entry, activeGroup())
	local active = entry.slots[entry.active]
	if hasCode(active) then
		local build = Follow.load(active.code, data, active.name, entry.active)
		if build ~= nil then
			Follow.noBuildReason = nil
			return build
		end
	end
	-- L3.8: an empty active slot beside a saved build (v1's slot picker could leave one; v2 has
	-- no picker to switch back), or an active one whose code no longer loads, follows the first
	-- other saved build that loads, in SLOTS order, and makes its slot the active one.
	-- Following nothing here also kept the default out (Follow.ensureDefault yields to any
	-- saved build), so the character had no build at all.
	local tried = false
	for slot, record in savedSlots(entry) do
		tried = true
		if slot ~= entry.active then
			local build = Follow.load(record.code, data, record.name, slot)
			if build ~= nil then
				Follow.noBuildReason = nil
				return build
			end
		end
	end
	-- Every saved code failed to load: /fs diag says so (the default stays out all the same).
	Follow.noBuildReason = tried and L.diagBuildSavedRefused or nil
	return nil
end

--- The level a default build switches from leveling to raid.
Follow.RAID_LEVEL = 60

--- Gear loads after this file; looked up when called, never when this file loads.
local function gearModule()
	return ns.Gear or require("Gear")
end

--- True when the current character (its own key only) has a build saved in any slot
--- (savedSlots). Reads saved variables without writing them.
local function hasSavedBuild()
	local follows = type(ForeverSixtyDB) == "table" and ForeverSixtyDB.follows or nil
	local saved = type(follows) == "table" and follows[Export.characterKey()] or nil
	local record = slotted(saved)
	local group = activeGroup()
	if group > 1 then
		record = slotted(type(record.groups) == "table" and record.groups[group] or nil)
	end
	return savedSlots(record)() ~= nil
end

--- An FSB1 code for a default build's order (contract 1's {tab, tier, column} triples), or
--- nil for a triple that is not three positive whole numbers.
local function defaultCode(data, classSlug, order)
	local points = {}
	for index, triple in ipairs(type(order) == "table" and order or {}) do
		if type(triple) ~= "table" then
			return nil
		end
		for position = 1, 3 do
			local value = triple[position]
			if type(value) ~= "number" or value < 1 or value % 1 ~= 0 then
				return nil
			end
		end
		points[index] = { tab = triple[1], tier = triple[2], column = triple[3] }
	end
	return Codec.encodeFSB1({ dataBuild = data.build, classSlug = classSlug, order = points })
end

--- A spec slug as a player reads it, its class left off: "hunter-beast-mastery" ->
--- "Beast Mastery", "druid-feral-bear" -> "Feral Bear".
function Follow.specName(spec)
	local tree = type(spec) == "string" and (spec:match("^[^-]+%-(.+)$") or spec) or "?"
	return Talents.titleCase(tree)
end

--- The tree an active build is for, as a spec slug: the build's own `spec` (a data default
--- carries one), else the class tree its plan spends the most points in ("hunter-marksmanship"
--- for a Marksmanship plan, whatever is spent so far); nil when neither says. Comms.buildSpec.
function Follow.buildSpec(data, build)
	if type(build) ~= "table" then
		return nil
	end
	if type(build.spec) == "string" and build.spec ~= "" then
		return build.spec
	end
	local class = type(data) == "table" and type(data.classes) == "table" and data.classes[build.classSlug] or nil
	if type(class) ~= "table" or type(class.tabs) ~= "table" then
		return nil
	end
	local spent = {}
	for _, point in ipairs(build.order or {}) do
		if type(point) == "table" and type(point.tab) == "number" then
			spent[point.tab] = (spent[point.tab] or 0) + 1
		end
	end
	local best, bestTab = 0, nil
	for tab, entry in ipairs(class.tabs) do
		if (spent[tab] or 0) > best and type(entry) == "table" and type(entry.name) == "string" then
			best, bestTab = spent[tab], tab
		end
	end
	return bestTab ~= nil and build.classSlug .. "-" .. Export.slugify(class.tabs[bestTab].name) or nil
end

--- Hotfix 2.0.2: the spec every surface displays and scores in. Whenever a build is followed it is
--- the build's (Follow.buildSpec), so a level-6 paladin on the Retribution path card reads
--- Retribution though no talent point is spent; the talents' leading tree (Gear.specOf over the
--- real ranks, a tie or none spent the first tree) is the fallback only with no build. `classSlug`
--- and `ranks` default to the client's. nil with neither a build nor a resolvable class. Other
--- players' specs (Inspect) stay on their talents.
function Follow.currentSpec(data, classSlug, ranks)
	local spec = Follow.buildSpec(data, Follow.build)
	if spec ~= nil then
		return spec
	end
	classSlug = classSlug or Talents.playerClassSlug()
	if classSlug == nil or type(data) ~= "table" or type(data.classes) ~= "table"
		or type(data.classes[classSlug]) ~= "table" then
		return nil
	end
	local ok, talentSpec = pcall(gearModule().specOf, data, classSlug, ranks or Talents.readRanks(data))
	return ok and talentSpec or nil
end

--- Each spec group's spec (Gear.specOf over that group's own ranks), in group order:
--- { group, active, spec }, spec nil for a group whose points name no tree or that has no
--- talents yet. /fs diag prints it.
function Follow.groupSpecs(data, classSlug)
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
function Follow.specGroupsLine(data, classSlug)
	if Talents.specGroups().count < 2 then
		return nil
	end
	local specs = Follow.groupSpecs(data, classSlug or Talents.playerClassSlug())
	local parts = {}
	for index, entry in ipairs(specs) do
		local tab = index == 1 and L.specGroupPrimary or L.specGroupSecondary
		local name = entry.spec ~= nil and Follow.specName(entry.spec) or L.diagSpecGroupUndecided
		parts[index] = string.format(entry.active and L.diagSpecGroupActive or L.diagSpecGroup, tab, name)
	end
	return string.format(L.diagSpecGroups, table.concat(parts, ", "))
end

--- The spec question, when the character's points do not name a tree (Talents.decideTree):
--- "Are you Holy or Retribution?" over the trees that hold points when two or more do, else over
--- every tree of the class; nil when the points decide. `ranks` defaults to the client's. Pure
--- on its arguments. The tour's last page, the panel and the chip's path card all ask it.
function Follow.specQuestion(data, classSlug, ranks)
	local class = type(data) == "table" and type(data.classes) == "table" and data.classes[classSlug] or nil
	if type(class) ~= "table" or type(class.tabs) ~= "table" then
		return nil
	end
	local tab, trees = Talents.decideTree(Talents.tabPoints(ranks or Talents.readRanks(data)))
	if tab ~= nil then
		return nil
	end
	if #trees < 2 then
		trees = {}
		for index = 1, #class.tabs do
			trees[index] = index
		end
	end
	local names = {}
	for index, tree in ipairs(trees) do
		names[index] = type(class.tabs[tree]) == "table" and class.tabs[tree].name or "?"
	end
	local last = table.remove(names)
	local list = #names > 0 and (table.concat(names, L.pathAskComma) .. L.pathAskOr .. last) or last
	return string.format(L.pathAsk, list)
end

--- The character's points by tree, as the question shows them beside itself (spec 6.2, round 2):
--- "2 Holy · 2 Retribution", the trees that hold points in tab order; nil with none. Pure on its
--- arguments; `ranks` defaults to the client's.
function Follow.specSplit(data, classSlug, ranks)
	local class = type(data) == "table" and type(data.classes) == "table" and data.classes[classSlug] or nil
	if type(class) ~= "table" or type(class.tabs) ~= "table" then
		return nil
	end
	local points = Talents.tabPoints(ranks or Talents.readRanks(data))
	local parts = {}
	for tab = 1, #class.tabs do
		if (points[tab] or 0) > 0 and type(class.tabs[tab]) == "table" then
			parts[#parts + 1] = string.format(L.pathSplit, points[tab], class.tabs[tab].name)
		end
	end
	return #parts > 0 and table.concat(parts, L.exportTreeSeparator) or nil
end

--- The kind of default build to follow: `kind` when the player chose one ("leveling" or "raid":
--- a level 42 may follow the raid build), else the level's own, the raid build from RAID_LEVEL. Pure.
function Follow.defaultKind(level, kind)
	if kind == "leveling" or kind == "raid" then
		return kind
	end
	return (level or 0) >= Follow.RAID_LEVEL and "raid" or "leveling"
end

--- The talent the character would take next on `spec`'s default build for its level (the
--- leveling build under RAID_LEVEL, the raid build at it), by name: the first point in that order
--- the character has not taken (Progress.build over the real ranks). The tiles, the panel's Pick
--- rows and the Builds dialog's own rows show it (spec 6.2 and 6.4, round 2). nil without a default
--- or once every point of it is taken; the talent's cell (Talents.cellOf) second.
function Follow.defaultNext(data, spec, ranks, level, kind)
	local builds = type(data) == "table" and type(data.defaultBuilds) == "table" and data.defaultBuilds[spec] or nil
	level = level or Compat.playerLevel()
	kind = Follow.defaultKind(level, kind)
	local default = type(builds) == "table" and builds[kind] or nil
	local classSlug = type(spec) == "string" and spec:match("^([^-]+)") or nil
	if type(default) ~= "table" or type(default.order) ~= "table" or classSlug == nil then
		return nil
	end
	local order = {}
	for index, triple in ipairs(default.order) do
		order[index] = { tab = triple[1], tier = triple[2], column = triple[3] }
	end
	-- Progress requires Follow, so it is reached at call time (progressModule's own way, defined below).
	local Progress = ns.Progress or require("Progress")
	local progress = Progress.build({ classSlug = classSlug, order = order }, ranks or Talents.readRanks(data), level)
	local point = type(progress) == "table" and progress.point or nil
	local cell = point ~= nil and Talents.cellOf(data, classSlug, point.tab, point.tier, point.column) or nil
	if type(cell) ~= "table" then
		return nil
	end
	return cell.name, cell
end

--- The next point in the one shape every surface shows it (the panel's Talents row, the Builds tab's
--- followed row): "Intimidation · Spend 1 now" with the spend in the client gold while points wait,
--- else "Level 43: Intimidation"; the name alone when no level is known. Pure.
function Follow.nextPointLine(name, unspent, atLevel)
	if (unspent or 0) > 0 then
		return name .. L.exportTreeSeparator .. Theme.inlineColor("clientGold", string.format(L.panelSpendNow, unspent))
	end
	if type(atLevel) == "number" then
		return string.format(L.panelTalentAt, atLevel, name)
	end
	return name
end

--- A character with no build saved in any slot follows the data's default for its spec
--- (`data.defaultBuilds[<spec>]`, contract 1): leveling, raid at RAID_LEVEL. The spec is
--- Gear.specOf's, which is the tree with the most points (a tie, or none spent, the first tree;
--- a tree split into cat and bear, the one the points fit). The build is marked
--- `default = true` and named from the data, and nothing is saved: it is worked out again at
--- each login, so a data update replaces it. `character` ({ classSlug, ranks, level, spec, kind })
--- is read from the client for any field it leaves out. `spec`, when given, is the spec the
--- player chose on the chip's "pick a path" card (spec section 5.1) and wins over the points;
--- it must be one of this class's specs with a default. The build, or nil when there is
--- nothing to load (Follow.noBuildReason then says why, for /fs diag). Idempotent: the
--- default already followed for the same spec and kind is kept, never decoded again.
function Follow.ensureDefault(data, character)
	if type(data) ~= "table" or type(data.defaultBuilds) ~= "table" then
		Follow.noBuildReason = L.diagBuildNoDefaults
		return nil
	end
	if hasSavedBuild() then
		-- A saved build is in force, or Follow.restore found none of them loads and said so.
		return nil
	end
	character = character or {}
	local classSlug = character.classSlug or Talents.playerClassSlug()
	if classSlug == nil or type(data.classes) ~= "table" or data.classes[classSlug] == nil then
		Follow.noBuildReason = L.diagBuildNoClass
		return nil
	end
	local level = character.level or Compat.playerLevel()
	local spec = character.spec
	if spec ~= nil and spec:sub(1, #classSlug + 1) ~= classSlug .. "-" then
		Follow.noBuildReason = string.format(L.diagBuildNoSpec, Follow.specName(spec))
		return nil
	end
	if spec == nil then
		spec = gearModule().specOf(data, classSlug, character.ranks or Talents.readRanks(data))
	end
	if spec == nil then
		-- The points do not name a tree (Talents.decideTree): nothing is followed until the
		-- player answers the spec question (Chip.choosePath remembers the answer).
		Follow.noBuildReason = string.format(L.diagBuildUndecided, Follow.specQuestion(data, classSlug,
			character.ranks or Talents.readRanks(data)) or "")
		return nil
	end
	local key, style
	key, spec, style = Follow.styledKey(data, spec)
	local builds = data.defaultBuilds[key] or nil
	local kind = Follow.defaultKind(level, character.kind)
	local default = type(builds) == "table" and builds[kind] or nil
	if type(default) ~= "table" then
		Follow.noBuildReason = string.format(L.diagBuildNoSpec, Follow.specName(spec))
		return nil
	end
	local current = Follow.build
	if current ~= nil and current.default and current.spec == spec and current.style == style
		and current.kind == kind then
		return current
	end
	local code = defaultCode(data, classSlug, default.order)
	local build = code ~= nil and Codec.loadBuild(code, data) or nil
	if build == nil then
		Follow.noBuildReason = string.format(L.diagBuildRefused, Follow.specName(spec))
		return nil
	end
	build.default = true
	build.name = default.name
	build.spec, build.style, build.kind = spec, style, kind
	Follow.build = build
	Follow.noBuildReason = nil
	return build
end

--- The defaults' key a spec or style key reads (Style.dataKey over defaultBuilds), and the spec and
--- style it stands for: "hunter-survival:weave" -> the same key, "hunter-survival", "weave" while the
--- weave is switched on and its builds are published; else the bare spec and no style (the default's
--- builds, as before playstyles). Pure.
function Follow.styledKey(data, key)
	local spec, style = Style.split(key)
	local found = Style.dataKey(data, spec, style, "defaultBuilds")
	if found == spec then
		return spec, spec, nil
	end
	return found, spec, style
end

--- A default build's name without its kind ("Survival raid" -> "Survival"), the style named after
--- it in brackets for a non-default style ("Survival (weave)", spec 4.7): nil for any other build.
function Follow.defaultStem(data, build)
	local stem = build.default and type(build.kind) == "string" and type(build.name) == "string"
		and build.name:match("^(.-) " .. build.kind .. "$") or nil
	if stem == nil or stem == "" or build.style == nil then
		return stem
	end
	local label = Style.label(data, build.spec, build.style)
	if label == nil or stem:lower():find(build.style, 1, true) then
		return stem
	end
	return string.format(L.styleStem, stem, label:lower())
end

--- ForeverSixtyDB, where the style choice is saved (Style.saved, Style.save), made on first use.
function Follow.styleDb()
	ForeverSixtyDB = ForeverSixtyDB or {}
	return ForeverSixtyDB
end

--- Following a spec's default (a build that carries its spec) saves its style while the spec shows
--- another style's builds (Style.shown): the default's too, so going back to melee sticks (spec 4.7).
--- Nothing is saved while every other style is switched off. True when saved.
function Follow.rememberStyle(data, build)
	if type(build) ~= "table" or type(build.spec) ~= "string"
		or #Style.shown(data, build.spec, nil, "defaultBuilds") == 0 then
		return false
	end
	return Style.save(Follow.styleDb(), data, build.spec, build.style or Style.default(data, build.spec))
end

--- The style the addon shows for `spec` (Style.resolve): the followed default's own, else the saved
--- choice, else the detect rule over the ranks, else the default. nil for a spec without styles.
--- `opts` { ranks, level, db } defaults to the client's and ForeverSixtyDB.
function Follow.currentStyle(data, spec, opts)
	if spec == nil or Style.list(data, spec) == nil then
		return nil
	end
	opts = opts or {}
	local build, followed = Follow.build, nil
	if type(build) == "table" and build.spec == spec then
		followed = build.style or Style.default(data, spec)
	end
	local db = opts.db
	if db == nil then
		db = ForeverSixtyDB
	end
	return Style.resolve(data, spec, { followed = followed, saved = Style.saved(db, spec),
		ranks = opts.ranks or Talents.readRanks(data), level = opts.level or Compat.playerLevel() }).style
end

--- The key the player's BiS is read at for `spec`: the shown style's own bands when it has them
--- (Style.dataKey over data.bis), else the spec. The BiS gap and the tooltips' picks read it.
function Follow.bisSpec(data, spec, opts)
	if spec == nil then
		return nil
	end
	return Style.dataKey(data, spec, Follow.currentStyle(data, spec, opts), "bis")
end

--- The player's answer to the spec question (the tour's tiles, the panel's Pick, the chip's
--- card, the Builds dialog's rows; spec section 6.4): follow `spec`'s default for the character's
--- level. With no saved build it is Follow.ensureDefault (default = true, so a data update
--- replaces it). With a saved build in any slot, which ensureDefault leaves alone, the default's
--- own code is loaded into the active slot (Follow.load), named as the player reads it, so the
--- choice survives the next login. The build, or nil with the reason in Follow.noBuildReason.
function Follow.chooseDefault(data, spec, level, kind)
	local classSlug = type(spec) == "string" and spec:match("^([^-]+)") or nil
	if not hasSavedBuild() then
		return Follow.ensureDefault(data, { spec = spec, level = level, classSlug = classSlug, kind = kind })
	end
	local key, style
	key, spec, style = Follow.styledKey(data, spec)
	local builds = type(data) == "table" and type(data.defaultBuilds) == "table" and data.defaultBuilds[key] or nil
	level = level or Compat.playerLevel()
	kind = Follow.defaultKind(level, kind)
	local default = type(builds) == "table" and builds[kind] or nil
	if classSlug == nil or type(default) ~= "table" then
		Follow.noBuildReason = string.format(L.diagBuildNoSpec, Follow.specName(spec))
		return nil
	end
	local code = defaultCode(data, classSlug, default.order)
	local name = Follow.buildName(data, { name = default.name, default = true, kind = kind, spec = spec, style = style })
	local build = code ~= nil and Follow.load(code, data, name) or nil
	if build == nil then
		Follow.noBuildReason = string.format(L.diagBuildRefused, Follow.specName(spec))
		return nil
	end
	build.spec, build.style, build.kind = spec, style, kind
	Follow.noBuildReason = nil
	return build
end

--- The panel's Talents row's short name (2026-11-13): a default build of the level's own kind is
--- named for its spec alone ("Beast Mastery build"), the row's room beside its buttons being short;
--- the other kind still says so ("Beast Mastery raid build" at 42). Every other build, and every
--- other surface, reads Follow.buildName.
function Follow.panelBuildName(data, build, level)
	local stem = Follow.defaultStem(data, build)
	if stem ~= nil and stem ~= "" and build.kind == Follow.defaultKind(level) then
		return string.format(L.followBuildName, stem)
	end
	return Follow.buildName(data, build)
end

--- A slot id's display name ("raid" -> L.slotRaid), the one lookup rule
--- both Follow.slotsFor and the Talents page's slot picker use, so a slot
--- id and its Locale key can never drift into two different rules for
--- turning one into the other.
function Follow.slotName(slot)
	return L["slot" .. slot:sub(1, 1):upper() .. slot:sub(2)] or slot
end

--- Every named slot for the current character: its id, its localized
--- name, whether it holds a build, and whether it is the active one. The
--- Talents page's slot picker draws straight from this.
function Follow.slotsFor()
	local entry = currentEntry()
	local list = {}
	for index, slot in ipairs(Follow.SLOTS) do
		list[index] = {
			id = slot,
			name = Follow.slotName(slot),
			hasBuild = entry.slots[slot] ~= nil,
			active = entry.active == slot,
		}
	end
	return list
end

--- Switch the active slot for the current character and load whatever it
--- holds (nil when the slot is empty -- switching to an empty slot is not
--- a refusal, it is "nothing loaded here yet").
function Follow.setActiveSlot(data, slot)
	local entry = currentEntry()
	entry.active = slot
	local saved = entry.slots[slot]
	if type(saved) ~= "table" or saved.code == nil then
		Follow.build = nil
		return nil
	end
	local build = Codec.loadBuild(saved.code, data)
	if build == nil then
		Follow.build = nil
		return nil
	end
	build.name = saved.name
	Follow.build = build
	return build
end

--- Forget the build in `slot` (the active slot when `slot` is nil). When
--- that empties every slot the character has, the entry itself is
--- dropped -- the shape a single-slot player (everyone before named
--- slots) already expects from Follow.forget().
function Follow.forget(slot)
	local key = Export.characterKey()
	local record, group = characterRecord(), activeGroup()
	local entry = groupEntry(record, group)
	slot = slot or entry.active
	entry.slots[slot] = nil
	if slot == entry.active then
		Follow.build = nil
	end
	if next(entry.slots) == nil then
		if group > 1 then
			-- The other spec group's builds stay; only this group's empty entry goes.
			record.groups[group] = nil
		elseif type(record.groups) ~= "table" or next(record.groups) == nil then
			ForeverSixtyDB.follows[key] = nil
		end
	end
	return nil
end

--- Mark an inbox build as handled, by its companion-assigned id or by its code (the build
--- dialog records both, so a build used once stays used after the older `builds` list,
--- which carries the ids, goes away).
function Follow.dismissInbox(id)
	if id == nil then
		return nil
	end
	local entry = characterRecord()
	entry.dismissed = entry.dismissed or {}
	entry.dismissed[id] = true
	return entry.dismissed
end

--- The inbox ids and codes the current character has used or dismissed (Follow.dismissInbox),
--- as a set. The build dialog's "from the site" rows leave these out.
function Follow.dismissedSet()
	return characterRecord().dismissed or {}
end

--- Whether `a` and `b` name the same character, the addon's own key (region/realm/Display Name)
--- or the site's (region/ruleset/name-slug) in either position: Codec.sameCharacter, the one
--- matcher, which also reads a realm name ("Classic Beta PvP") as the ruleset it spells ("pvp").
function Follow.sameCharacter(a, b)
	return Codec.sameCharacter(a, b)
end

--- Whether a build addressed to `addressed` is offered to the character at `key`: the same character
--- (Follow.sameCharacter) and, where both keys name their realm, the same realm (Codec.sameRealmLabel:
--- a same-named character on another realm of the ruleset is not offered it; X.5). The inbox carries
--- the ruleset only today ("us/pvp/bow-jackzon"), so the realm check holds once a key names a realm.
function Follow.offeredTo(addressed, key)
	return Follow.sameCharacter(addressed, key) and Codec.sameRealmLabel(addressed, key)
end

--- The companion's builds usable by the character at `key`, in the order
--- the companion wrote them. Pure: the inbox is the companion's file and
--- this never writes it. An entry with no `code` is a truncated or
--- hand-edited file, not something the companion produces, and is
--- skipped rather than counted. An entry with no `character` is
--- site-wide and always kept; one addressed to another character
--- (Follow.sameCharacter says no) is dropped rather than offered.
function Follow.inbox(inbox, key)
	local usable = {}
	if type(inbox) ~= "table" or type(inbox.builds) ~= "table" then
		return usable
	end
	for _, build in ipairs(inbox.builds) do
		local addressed = build.character
		if build.code ~= nil and (addressed == nil or Follow.offeredTo(addressed, key)) then
			usable[#usable + 1] = { id = build.id, name = build.name, code = build.code, character = addressed }
		end
	end
	return usable
end

--- Builds an officer pushed to this character (L3.7 item 44), newest first, at most
--- Follow.MAX_PUSHED, one per code: each { code, name, from, at (epoch seconds) }, in ForeverSixtyDB.pushed[key].
--- Nothing is followed from here; the build dialog lists them as builds to choose from.
Follow.MAX_PUSHED = 5

function Follow.pushedBuilds(key)
	local pushed = type(ForeverSixtyDB) == "table" and type(ForeverSixtyDB.pushed) == "table"
		and ForeverSixtyDB.pushed[key] or nil
	return type(pushed) == "table" and pushed or {}
end

--- Queue a pushed build for the current character; the newest first, a repeated code moved up.
function Follow.addPushed(code, name, from)
	if type(code) ~= "string" or code == "" then
		return nil
	end
	ForeverSixtyDB = ForeverSixtyDB or {}
	if type(ForeverSixtyDB.pushed) ~= "table" then
		ForeverSixtyDB.pushed = {}
	end
	local key = Export.characterKey()
	local list = ForeverSixtyDB.pushed[key]
	if type(list) ~= "table" then
		list = {}
		ForeverSixtyDB.pushed[key] = list
	end
	for index = #list, 1, -1 do
		if list[index].code == code then
			table.remove(list, index)
		end
	end
	table.insert(list, 1, { code = code, name = name, from = from, at = type(time) == "function" and time() or nil })
	while #list > Follow.MAX_PUSHED do
		table.remove(list)
	end
	return list[1]
end

--- Every build the site sent the character at `key`, once per code: contract 3's `build`
--- messages first (newest first, Follow.messages), then the older top-level `builds` list
--- the companion still writes beside them (Follow.inbox). Each is { id, name, code }; the id
--- is the `builds` entry's own when the same code is there (so a build dismissed before
--- stays dismissed), else the code itself, since a `build` message carries no id. Pure.
function Follow.inboxBuilds(inbox, key)
	local legacy = Follow.inbox(inbox, key)
	local legacyId = {}
	for _, build in ipairs(legacy) do
		if build.id ~= nil and legacyId[build.code] == nil then
			legacyId[build.code] = build.id
		end
	end
	local builds, seen = {}, {}
	local function add(code, name, from, character)
		if type(code) ~= "string" or code == "" or seen[code] then
			return
		end
		seen[code] = true
		builds[#builds + 1] = { id = legacyId[code] or code, name = name, code = code, from = from,
			character = character }
	end
	-- An officer's push (L3.7 item 44) leads: the newest news, queued for this character by definition.
	for _, pushed in ipairs(Follow.pushedBuilds(key)) do
		add(pushed.code, pushed.name, pushed.from, key)
	end
	for _, message in ipairs(Follow.messages(inbox, key, "build")) do
		add(message.code, message.name, nil, message.character)
	end
	for _, build in ipairs(legacy) do
		add(build.code, build.name, nil, build.character)
	end
	return builds
end

--- Messages of `kind` addressed to `key`, or to no one, newest first --
--- Codec.inboxMessages' own character/kind filter, reordered by
--- Codec.newestFirst (Wave C's messages carry no per-message timestamp,
--- so the companion's own append order is the only signal "newest" can
--- mean). Follow.inbox's own contract for builds, extended to the typed
--- inbox messages Codec.inboxMessages reads beside them. A `build` is also held to the player's
--- realm (Follow.offeredTo).
function Follow.messages(inbox, key, kind)
	local found = Codec.inboxMessages(inbox, key, kind)
	if kind == "build" then
		local offered = {}
		for _, message in ipairs(found) do
			if message.character == nil or Codec.sameRealmLabel(message.character, key) then
				offered[#offered + 1] = message
			end
		end
		found = offered
	end
	return Codec.newestFirst(found)
end

local function cellKey(point)
	return point.tab .. ":" .. point.tier .. ":" .. point.column
end

--- Progress owns these numbers (spec section 2.1); it loads after this
--- file, so it is looked up when called, never when this file loads.
local function progressModule()
	return ns.Progress or require("Progress")
end

--- Follow.buildName's worked-out names, per build table (weak keys: a build nothing holds
--- any more drops out), with the data they were worked out against. The chip asks on every
--- refresh; a build's order and the data's tree names never change under it.
local builtNames = setmetatable({}, { __mode = "k" })

--- What to call a build: its own name, else its two biggest trees in the
--- plan, biggest first ("Arms / Fury build", one tree "Protection build"),
--- else its class ("Warrior build") when the trees cannot be named. Every
--- surface that names a build reads this, so none can disagree.
function Follow.buildName(data, build)
	if type(build.name) == "string" and build.name ~= "" then
		-- The data's own default is "Beast Mastery leveling" / "Arms raid": the player reads "Beast
		-- Mastery level 60 build" (the site planner's word, L.followKindWord), the noun every other
		-- build carries, with its kind.
		local stem = Follow.defaultStem(data, build)
		if stem ~= nil and stem ~= "" then
			-- A default names its kind, so the player always reads which one is followed (2026-11-13).
			return string.format(L.followKindBuildName, stem, L.followKindWord[build.kind] or build.kind)
		end
		return build.name
	end
	local cached = builtNames[build]
	if cached ~= nil and cached.data == data then
		return cached.name
	end
	local split = progressModule().planSplit(build)
	local tabs = {}
	for tab, count in pairs(split) do
		if count > 0 then
			tabs[#tabs + 1] = tab
		end
	end
	table.sort(tabs, function(left, right)
		if split[left] ~= split[right] then
			return split[left] > split[right]
		end
		return left < right
	end)
	local names = {}
	for index = 1, math.min(2, #tabs) do
		local name = Talents.tabName(data, build.classSlug, tabs[index])
		if name == nil then
			names = {}
			break
		end
		names[#names + 1] = name
	end
	local name
	if #names == 0 then
		name = string.format(L.followBuildName, Talents.titleCase(build.classSlug))
	else
		name = string.format(L.followBuildName, table.concat(names, L.followSplitSeparator))
	end
	builtNames[build] = { data = data, name = name }
	return name
end

--- /fs diag's one line for the build in force: "Build: Marksmanship leveling (default for
--- Marksmanship)", "Build: Arms raid (saved)", or "Build: none: <why>" (Follow.noBuildReason,
--- else "not worked out yet").
function Follow.diagLine(data)
	local build = Follow.build
	if build == nil then
		return string.format(L.diagBuildNone, Follow.noBuildReason or L.diagBuildNotYet)
	end
	if build.default then
		return string.format(L.diagBuildDefault, Follow.buildName(data, build), Follow.specName(build.spec))
	end
	return string.format(L.diagBuildSaved, Follow.buildName(data, build))
end

--- The first point in the order the player has not spent yet
--- (Progress.nextPoint).
function Follow.nextPoint(build, ranks)
	return progressModule().nextPoint(build, ranks)
end

--- Every point the character has spent (Progress.pointsSpent).
function Follow.pointsSpent(ranks)
	return progressModule().pointsSpent(ranks)
end

--- How far along the plan the character is (Progress.build).
function Follow.progress(build, ranks)
	return progressModule().build(build, ranks)
end

function Follow.line(data, build, ranks)
	if build == nil then
		return L.followNone
	end
	local point = Follow.nextPoint(build, ranks)
	if point == nil then
		return L.followDone
	end
	local talent = Talents.cellOf(data, build.classSlug, point.tab, point.tier, point.column)
	local tab = Talents.tabName(data, build.classSlug, point.tab) or ""
	-- A cell Data.lua has no talent for is a code from a build whose trees
	-- moved. Naming the cell is more use than naming nothing. Both the
	-- fallback name and the tier below are shown to the player 1-indexed
	-- (Talents.displayTier, round-2 section 10 ruling 4) -- point.tier itself
	-- stays the raw, zero-based Data.lua value everywhere else in this
	-- file (cellKey, nextPoint's own lookups).
	local name = talent and talent.name
		or string.format(L.followUnknownCell, Talents.displayTier(point.tier), point.column)
	return string.format(L.followNext, name, tab, Talents.displayTier(point.tier))
end

--- How many distinct talent cells `a` and `b`'s orders disagree on (either
--- side wants a different number of points there, including zero). Used
--- for the "build arrived" banner's diff summary -- a count, not a full
--- point-by-point comparison, is enough to tell a player "this is a
--- retune" from "this is a different build".
function Follow.orderDiffCount(a, b)
	local function counts(build)
		local result = {}
		for _, point in ipairs(build.order) do
			local key = cellKey(point)
			result[key] = (result[key] or 0) + 1
		end
		return result
	end
	local countsA, countsB = counts(a), counts(b)
	local seen, diff = {}, 0
	for key, count in pairs(countsA) do
		seen[key] = true
		if countsB[key] ~= count then
			diff = diff + 1
		end
	end
	for key in pairs(countsB) do
		if not seen[key] then
			diff = diff + 1
		end
	end
	return diff
end

--- The "build arrived" banner's one-line diff summary for a build waiting
--- in the inbox, against `currentBuild` (the active slot's build, or nil).
--- Decodes `code` to compare it but never loads it -- that stays the
--- player's own "Load it" click.
function Follow.arrivalSummary(data, currentBuild, code)
	local build = Codec.loadBuild(code, data)
	if build == nil then
		return nil
	end
	if currentBuild == nil then
		return L.buildArrivedFirst
	end
	local diff = Follow.orderDiffCount(currentBuild, build)
	if diff == 0 then
		return L.buildArrivedSame
	end
	return string.format(L.buildArrivedDiff, diff)
end

ns.Follow = Follow
return Follow
