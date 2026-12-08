-- addon/ForeverSixty/Style.lua
-- Playstyles (design/specs/2026-12-07-survival-playstyles.md 3.2, 4.7). A style is a variant of
-- one spec key, never a spec of its own: Gear.specOf still answers "hunter-survival". Every rule
-- is data, Data.lua's specStyles (generated from data/curated/specs.json): the styles, which is
-- the default, from which level each exists, whether it is enabled, and its detect rule. Nothing
-- here names a spec or a style.
--
-- The default style's data keeps the bare spec key; another style's builds, weights, BiS bands
-- and rotation sit beside it as "<spec>:<style>" ("hunter-survival:weave"), present only once
-- that style is enabled and its data published. The saved choice lives in
-- ForeverSixtyDB.style[spec]; callers pass the table in.
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local Talents = ns.Talents or require("Talents")

local Style = {}

--- What separates the spec from the style in a Data.lua key.
Style.SEPARATOR = ":"

--- The Data.lua key of a style's own data.
function Style.key(spec, style)
	return spec .. Style.SEPARATOR .. style
end

--- The spec's styles in data order, or nil for a spec with one style (no control anywhere).
function Style.list(data, spec)
	local all = type(data) == "table" and type(data.specStyles) == "table" and data.specStyles or nil
	local styles = all and all[spec] or nil
	return type(styles) == "table" and #styles > 0 and styles or nil
end

local function find(data, spec, id)
	for _, style in ipairs(Style.list(data, spec) or {}) do
		if style.id == id then
			return style
		end
	end
	return nil
end

--- The spec's default style id, or nil for a spec without styles.
function Style.default(data, spec)
	for _, style in ipairs(Style.list(data, spec) or {}) do
		if style.default then
			return style.id
		end
	end
	return nil
end

--- A data key split back into its spec and style: "hunter-survival:weave" -> "hunter-survival",
--- "weave"; a bare spec key -> the spec, nil.
function Style.split(key)
	if type(key) ~= "string" then
		return key, nil
	end
	local spec, style = key:match("^(.-)" .. Style.SEPARATOR .. "(.+)$")
	if spec == nil then
		return key, nil
	end
	return spec, style
end

--- The style's label as the data names it ("Weave"), or nil.
function Style.label(data, spec, id)
	local style = find(data, spec, id)
	return style ~= nil and style.label or nil
end

--- The style when it is enabled, not the default and not yet checked against logs (the marker's
--- condition, section 4.7), else nil.
function Style.unchecked(data, spec, id)
	local style = find(data, spec, id)
	if style == nil or style.default or style.enabled ~= true or style.logChecked ~= false then
		return nil
	end
	return style
end

--- Whether `id` is one of the spec's styles and switched on.
function Style.enabled(data, spec, id)
	local style = find(data, spec, id)
	return style ~= nil and style.enabled == true
end

--- Whether the style can be shown at `level` (nil level: any).
local function available(style, level)
	return style.enabled == true and (level == nil or level >= (style.fromLevel or 1))
end

--- The key a table of Data.lua is read at for this style: the style's own key when it is a
--- non-default, enabled style and data[tableName] holds data under it; else the spec. A style
--- with no data of its own yet reads the default's, as the site's empty state does.
function Style.dataKey(data, spec, style, tableName)
	if style == nil or style == Style.default(data, spec) or not Style.enabled(data, spec, style) then
		return spec
	end
	local key = Style.key(spec, style)
	local tableData = type(data) == "table" and data[tableName] or nil
	return type(tableData) == "table" and tableData[key] ~= nil and key or spec
end

--- The enabled, non-default styles shown at `level` (nil: any) whose `tableName` data exists
--- under their own key: the styles a surface lists beside the default. Data order.
function Style.shown(data, spec, level, tableName)
	local shown = {}
	for _, style in ipairs(Style.list(data, spec) or {}) do
		if not style.default and available(style, level)
			and Style.dataKey(data, spec, style.id, tableName) ~= spec then
			shown[#shown + 1] = style
		end
	end
	return shown
end

--- Whether the ranks meet a detect rule: `minPoints` or more in `tab`, with `ownTab` leading.
local function matches(detect, ranks)
	local points = Talents.tabPoints(ranks)
	local own = points[detect.ownTab] or 0
	if (points[detect.tab] or 0) < detect.minPoints then
		return false
	end
	for tab, spent in pairs(points) do
		if tab ~= detect.ownTab and spent >= own then
			return false
		end
	end
	return true
end

--- The style the character's ranks say (section 3.2 step 4): the first enabled non-default
--- style available at `level` whose detect rule they meet, else nil.
function Style.detect(data, spec, ranks, level)
	for _, style in ipairs(Style.list(data, spec) or {}) do
		if not style.default and type(style.detect) == "table" and available(style, level) then
			if matches(style.detect, ranks) then
				return style.id
			end
		end
	end
	return nil
end

--- The choice saved for the spec, or nil.
function Style.saved(db, spec)
	local saved = type(db) == "table" and type(db.style) == "table" and db.style or nil
	return saved and saved[spec] or nil
end

--- Saves the choice (the default too, so going back to melee sticks). False, and nothing
--- saved, for a style that is not one of the spec's or is switched off.
function Style.save(db, data, spec, id)
	if not Style.enabled(data, spec, id) then
		return false
	end
	db.style = type(db.style) == "table" and db.style or {}
	db.style[spec] = id
	return true
end

--- The style the addon shows: `{ style, source }`, source "followed" (the followed build's
--- style), "saved", "inferred" or "default". `opts` = { followed, saved, ranks, level }. A
--- spec without styles answers { style = nil, source = nil }.
function Style.resolve(data, spec, opts)
	local fallback = Style.default(data, spec)
	if fallback == nil then
		return { style = nil, source = nil }
	end
	local level = opts.level
	for _, pick in ipairs({ { opts.followed, "followed" }, { opts.saved, "saved" } }) do
		local style = pick[1] and find(data, spec, pick[1]) or nil
		if style ~= nil and available(style, level) then
			return { style = style.id, source = pick[2] }
		end
	end
	local inferred = opts.ranks and Style.detect(data, spec, opts.ranks, level) or nil
	if inferred ~= nil then
		return { style = inferred, source = "inferred" }
	end
	return { style = fallback, source = "default" }
end

ns.Style = Style
return Style
