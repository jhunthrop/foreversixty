-- addon/ForeverSixty/Talents.lua
-- The talent window, read into the shape the export string wants.
--
-- The client is asked only for a rank per talent. The *order* the export
-- encodes comes from Data.lua, never from the client's own index order:
-- nothing guarantees the client indexes a tab's talents the way the site's
-- talents/<class>.json lists them, and a mismatch would decode every rank
-- onto the wrong talent. Data.lua is the order; the client supplies the
-- numbers to fill it.
--
-- Two clients, one shape. The 1.60 Forever client keeps its trees in the
-- modern trait system: there is no GetTalentInfo, and a rank is read with
-- C_Traits.GetNodeInfo(configID, node) using the TraitNode id Data.lua
-- carries per talent. The classic GetTalentInfo window is kept as the
-- fallback for a client that still has it. Either way the result is
-- ranks[tab]["<tier>:<column>"], which is what Gear keys on.
local _, ns = ...
ns = type(ns) == "table" and ns or {}

local Talents = {}

--- Spike check 4. Classic's talent window has three tabs per class.
Talents.TAB_COUNT = 3

local function cellKey(tier, column)
	return tier .. ":" .. column
end

Talents.cellKey = cellKey

--- The player's class as a data.classes key: UnitClass's second return is
--- the locale-neutral token, its first the display name (see Export).
function Talents.playerClassSlug()
	local classToken = select(2, UnitClass("player"))
	return classToken and classToken:lower() or nil
end

--- True when this client exposes the trait system the 1.60 trees live in.
local function hasTraitApi()
	return type(C_Traits) == "table"
		and type(C_Traits.GetNodeInfo) == "function"
		and type(C_ClassTalents) == "table"
		and type(C_ClassTalents.GetActiveConfigID) == "function"
end

--- Dual spec. Forever's talent window has a Primary and a Secondary tab: the client's two spec
--- groups (Blizzard_PlayerSpells/Camelot/ClassTalents), each its own trait config
--- (C_SpecializationInfo.GetCombatConfigIDForSpecGroup), the second unlocked at the class trainer
--- (GetNumSpecGroups() > 1). C_SpecializationInfo.SetActiveSpecGroup switches; the client says so
--- with ACTIVE_TALENT_GROUP_CHANGED(current, previous). A client without spec groups is one group.
local function specInfo()
	return type(C_SpecializationInfo) == "table" and C_SpecializationInfo or nil
end

--- { count, active }: how many spec groups the character has and which one is active.
function Talents.specGroups()
	local info = specInfo()
	local active = info ~= nil and type(info.GetActiveSpecGroup) == "function" and info.GetActiveSpecGroup() or 1
	local count = type(GetNumSpecGroups) == "function" and GetNumSpecGroups() or 1
	return { count = math.max(tonumber(count) or 1, 1), active = tonumber(active) or 1 }
end

--- The trait config a spec group's talents live in (nil: the active group's). The group's own
--- config where the client says it, else the active config for the active group; nil for a
--- group with no config yet (a second spec never set up, a character below the talent level).
function Talents.configFor(group)
	local active = Talents.specGroups().active
	group = group or active
	local info = specInfo()
	if info ~= nil and type(info.GetCombatConfigIDForSpecGroup) == "function" then
		local configID = info.GetCombatConfigIDForSpecGroup(group)
		if configID ~= nil then
			return configID
		end
	end
	if group == active and type(C_ClassTalents) == "table" and type(C_ClassTalents.GetActiveConfigID) == "function" then
		return C_ClassTalents.GetActiveConfigID()
	end
	return nil
end

--- A node's committed rank and its rank with any staged (clicked, not yet
--- applied) changes, from C_Traits.GetNodeInfo's answer. Pure. The
--- committed rank is activeRank (ranksPurchased on a client without it);
--- the staged one is currentRank, else ranksPurchased, else the committed.
--- Which fields this client fills is a spike question: /fs diag verbose
--- prints a sample (Talents.nodeSample).
function Talents.nodeRanks(info)
	if type(info) ~= "table" then
		return 0, 0
	end
	local committed = info.activeRank or info.ranksPurchased or 0
	local staged = info.currentRank or info.ranksPurchased or committed
	return committed, staged
end

--- A node's committed and staged ranks from the trait system. A character
--- below the talent level has no active config yet, and a node the client
--- does not know is unranked: both read as 0, never as an error. The first
--- answer is kept for /fs diag verbose (Talents.nodeSample).
local function traitRank(configID, node)
	if configID == nil or node == nil then
		return 0, 0
	end
	local info = C_Traits.GetNodeInfo(configID, node)
	if Talents.nodeSample == nil and type(info) == "table" then
		Talents.nodeSample = info
	end
	return Talents.nodeRanks(info)
end

local function traitRanks(data, group)
	local class = data and data.classes and data.classes[Talents.playerClassSlug()]
	if class == nil then
		return {}
	end
	local configID = Talents.configFor(group)
	local byTab = {}
	for tabIndex, tab in ipairs(class.tabs) do
		local ranks = {}
		for _, talent in ipairs(tab.talents) do
			ranks[cellKey(talent.tier, talent.column)] = (traitRank(configID, talent.node))
		end
		byTab[tabIndex] = ranks
	end
	return byTab
end

local function classicRanks()
	local byTab = {}
	for tab = 1, GetNumTalentTabs() or 0 do
		local ranks = {}
		for index = 1, GetNumTalents(tab) or 0 do
			local _, _, tier, column, rank = GetTalentInfo(tab, index)
			if tier ~= nil and column ~= nil then
				ranks[cellKey(tier, column)] = rank or 0
			end
		end
		byTab[tab] = ranks
	end
	return byTab
end

--- Every rank the client reports, keyed by tab then "<tier>:<column>".
--- `data` is Data.lua (or a spec's stand-in); the trait path needs its
--- node ids, the classic path ignores it. `group` is a spec group (nil: the
--- active one); a group with no config reads no ranks. A client with neither
--- talent API reports no ranks rather than raising.
function Talents.readRanks(data, group)
	if hasTraitApi() then
		return traitRanks(data, group)
	end
	if group ~= nil and group ~= Talents.specGroups().active then
		return {}
	end
	if type(GetNumTalentTabs) == "function" then
		return classicRanks()
	end
	return {}
end

--- Ranks per tree, in Data.lua's talent order, ready for Codec.encodeFS1.
--- A talent the client reported no cell for is 0, never nil: a nil in the
--- middle of the array would truncate the encoded tree and shift every rank
--- after it.
function Talents.treeRanks(data, classSlug, group)
	local class = data and data.classes and data.classes[classSlug]
	if class == nil then
		return nil
	end
	local fromClient = Talents.readRanks(data, group)
	local trees = {}
	for tabIndex, tab in ipairs(class.tabs) do
		local ranks = fromClient[tabIndex] or {}
		local tree = {}
		for position, talent in ipairs(tab.talents) do
			tree[position] = ranks[cellKey(talent.tier, talent.column)] or 0
		end
		trees[tabIndex] = tree
	end
	return trees
end

--- The points a character has in each tab, from Talents.readRanks' shape
--- (ranks[tab]["<tier>:<column>"]): { [tab] = points }, tabs with none left
--- out. Pure.
function Talents.tabPoints(ranks)
	local points = {}
	for tab, cells in pairs(type(ranks) == "table" and ranks or {}) do
		local total = 0
		for _, rank in pairs(type(cells) == "table" and cells or {}) do
			total = total + (tonumber(rank) or 0)
		end
		if total > 0 then
			points[tab] = total
		end
	end
	return points
end

--- How far ahead of every other tree the leading tree must be before the
--- addon names a character's spec on its own (design/specs/2026-11-08-addon-ux.md
--- section 6, owner 2026-11-11: "a wrong silent guess is worse than one question").
Talents.SURE_LEAD = 5
--- The fewest spent points that can name a tree at all: a level 10 with one
--- point is asked (the owner's words, 2026-11-11).
Talents.SURE_MIN_POINTS = 2

--- The one rule for reading a spec off a character's points (`points`,
--- Talents.tabPoints' shape). The tab the points name beyond doubt: at
--- least SURE_MIN_POINTS spent and every one of them in one tree, or the
--- leading tree holding more than half of all spent points and leading
--- every other tree by at least SURE_LEAD. Anything else, zero or one
--- point included, is nil: the player is asked. The second answer is the
--- tabs that hold points, in tab order, for the question's wording. Pure.
--- Every surface that derives a spec from points (Gear.specOf,
--- Comms.ownSpec, the guild tab's own row, Inspect) reads this and nothing else.
function Talents.decideTree(points)
	local spent, trees = 0, {}
	for tab, total in pairs(type(points) == "table" and points or {}) do
		if type(total) == "number" and total > 0 then
			spent = spent + total
			trees[#trees + 1] = tab
		end
	end
	table.sort(trees)
	if spent < Talents.SURE_MIN_POINTS then
		return nil, trees
	end
	local lead, second = nil, 0
	for _, tab in ipairs(trees) do
		local total = points[tab]
		if lead == nil or total > points[lead] then
			second = lead ~= nil and points[lead] or second
			lead = tab
		elseif total > second then
			second = total
		end
	end
	if second == 0 then
		return lead, trees
	end
	local top = points[lead]
	if top * 2 > spent and top - second >= Talents.SURE_LEAD then
		return lead, trees
	end
	return nil, trees
end

--- The tab name Data.lua carries ("Arms"), for the item tooltip's tree name.
function Talents.tabName(data, classSlug, tab)
	local class = data and data.classes and data.classes[classSlug]
	local entry = class and class.tabs[tab]
	return entry and entry.name or nil
end

--- Hyphen-separated words, each capitalised: "warrior-fury" -> "Warrior
--- Fury", "paladin" -> "Paladin". Kept here because this file loads first
--- in the TOC, so nothing that needs it has a load-order problem reaching it.
function Talents.titleCase(text)
	local words = {}
	for word in (text or ""):gmatch("[^-]+") do
		words[#words + 1] = word:sub(1, 1):upper() .. word:sub(2)
	end
	return table.concat(words, " ")
end


ns.Talents = Talents
return Talents
