-- addon/tools/render/lib/snapshot.lua
-- What the stand-in client would draw now, as plain data for render.mjs: every frame and region under
-- UIParent with its anchors, size, layer, visibility and paint, read back from the calls the mock
-- recorded on it, in order (the mock records a texture's SetTexture or a string's SetTextColor without
-- keeping it). Anchors are kept as the Lua set them; render.mjs resolves them as the client does.
local Snapshot = {}

--- A colour argument list (r, g, b, a) as an array, alpha 1 when not given.
local function rgba(r, g, b, a)
	if type(r) == "table" then
		return { r.r or 1, r.g or 1, r.b or 1, r.a or 1 }
	end
	return { r or 1, g or 1, b or 1, a or 1 }
end

--- The id of every object, by its call log (a watched client frame and its proxy share it).
local function idOf(ids, object)
	if type(object) ~= "table" or type(object.calls) ~= "table" then
		return nil
	end
	return ids[object.calls]
end

--- SetPoint's arguments as { point, relative object or nil, relativePoint, x, y }.
local function pointArgs(call)
	local point, second, third, fourth, fifth = call[1], call[2], call[3], call[4], call[5]
	if type(second) == "number" or (second == nil and call.n <= 3 and type(third) == "number") then
		return { point, nil, point, second or 0, third or 0 }
	end
	if type(third) == "string" then
		return { point, second, third, fourth or 0, fifth or 0 }
	end
	return { point, second, point, third or 0, fourth or 0 }
end

local SHOWN = { Show = true, Hide = false }

--- Replays `object`'s call log into the state it leaves.
local function replay(object)
	local out = { points = {}, shown = true }
	for _, call in ipairs(object.calls) do
		local method = call.method
		if method == "SetPoint" then
			out.points[#out.points + 1] = pointArgs(call)
		elseif method == "ClearAllPoints" then
			out.points = {}
		elseif method == "SetAllPoints" then
			local target = call[1]
			out.points = { { "TOPLEFT", target, "TOPLEFT", 0, 0 }, { "BOTTOMRIGHT", target, "BOTTOMRIGHT", 0, 0 } }
		elseif SHOWN[method] ~= nil then
			out.shown = SHOWN[method]
		elseif method == "SetShown" then
			out.shown = call[1] and true or false
		elseif method == "SetTexture" then
			if type(call[1]) == "number" and type(call[2]) == "number" then
				out.color, out.path = rgba(call[1], call[2], call[3], call[4]), nil
			else
				out.path, out.color = call[1], nil
				out.htile = call[2] == "REPEAT" or out.htile
				out.vtile = call[3] == "REPEAT" or out.vtile
			end
			out.gradient = nil
		elseif method == "SetColorTexture" then
			out.color, out.path, out.gradient = rgba(call[1], call[2], call[3], call[4]), nil, nil
		elseif method == "SetAtlas" then
			out.atlas, out.path = call[1], nil
		elseif method == "SetTexCoord" then
			out.coords = { table.unpack(call, 1, call.n) }
		elseif method == "SetVertexColor" then
			out.vertex = rgba(call[1], call[2], call[3], call[4])
		elseif method == "SetGradient" then
			out.gradient = { orientation = call[1], from = rgba(call[2]), to = rgba(call[3]) }
		elseif method == "SetGradientAlpha" then
			out.gradient = { orientation = call[1], from = rgba(call[2], call[3], call[4], call[5]),
				to = rgba(call[6], call[7], call[8], call[9]) }
		elseif method == "SetBlendMode" then
			out.blend = call[1]
		elseif method == "SetHorizTile" then
			out.htile = call[1] and true or false
		elseif method == "SetVertTile" then
			out.vtile = call[1] and true or false
		elseif method == "SetDesaturated" then
			out.desaturated = call[1] and true or false
		elseif method == "SetMask" or method == "AddMaskTexture" then
			out.mask = type(call[1]) == "string" and call[1] or "mask"
		elseif method == "SetAlpha" then
			out.alpha = call[1]
		elseif method == "SetClipsChildren" then
			out.clips = call[1] == true
		elseif method == "SetScale" then
			out.scale = call[1]
		elseif method == "SetDrawLayer" then
			out.layer, out.sublevel = call[1], call[2]
		elseif method == "SetFrameStrata" then
			out.strata = call[1]
		elseif method == "SetTextColor" then
			out.textColor = rgba(call[1], call[2], call[3], call[4])
		elseif method == "SetJustifyH" then
			out.justifyH = call[1]
		elseif method == "SetJustifyV" then
			out.justifyV = call[1]
		elseif method == "SetShadowOffset" then
			out.shadowOffset = { call[1] or 0, call[2] or 0 }
		elseif method == "SetShadowColor" then
			out.shadowColor = rgba(call[1], call[2], call[3], call[4])
		elseif method == "SetSpacing" then
			out.spacing = call[1]
		elseif method == "SetFormattedText" then
			out.formatted = string.format(table.unpack(call, 1, call.n))
		elseif method == "SetMultiLine" then
			out.multiLine = call[1] and true or false
		elseif method == "SetTextInsets" then
			out.insets = { call[1], call[2], call[3], call[4] }
		elseif method == "SetBackdrop" then
			out.backdrop = call[1]
		elseif method == "SetBackdropColor" then
			out.backdropColor = rgba(call[1], call[2], call[3], call[4])
		elseif method == "SetBackdropBorderColor" then
			out.backdropBorderColor = rgba(call[1], call[2], call[3], call[4])
		elseif method == "SetNormalTexture" or method == "SetPushedTexture" or method == "SetHighlightTexture"
			or method == "SetDisabledTexture" then
			out.buttonTextures = out.buttonTextures or {}
			out.buttonTextures[method:match("^Set(%a+)Texture$"):lower()] = call[1]
		elseif method == "SetText" then
			out.formatted = nil
		end
	end
	return out
end

--- A texture or colour argument a button's state texture was set with, as data.
local function buttonTexture(value, ids)
	if type(value) == "string" then
		return { path = value }
	end
	return { region = idOf(ids, value) }
end

--- The GameTooltip's lines since it was last cleared or given an owner, and its owner and anchor.
local function tooltipOf(object, ids)
	local tip = { lines = {} }
	for _, call in ipairs(object.calls) do
		local method = call.method
		if method == "SetOwner" then
			tip.owner, tip.anchor, tip.lines = idOf(ids, call[1]), call[2], {}
			tip.offset = { call[3] or 0, call[4] or 0 }
		elseif method == "ClearLines" then
			tip.lines = {}
		elseif method == "SetText" then
			tip.lines = { { left = tostring(call[1] or ""), color = rgba(call[2] or 1, call[3] or 0.82, call[4] or 0) } }
		elseif method == "AddLine" then
			tip.lines[#tip.lines + 1] = { left = tostring(call[1] or ""), color = rgba(call[2] or 1, call[3] or 0.82,
				call[4] or 0), wrap = call[5] == true }
		elseif method == "AddDoubleLine" then
			tip.lines[#tip.lines + 1] = { left = tostring(call[1] or ""), right = tostring(call[2] or ""),
				color = rgba(call[3] or 1, call[4] or 0.82, call[5] or 0), rightColor = rgba(call[6] or 1, call[7] or 0.82,
					call[8] or 0) }
		elseif method == "SetHyperlink" or method == "SetItemByID" or method == "SetInventoryItem"
			or method == "SetBagItem" then
			tip.hyperlink, tip.lines = call[1], {}
		end
	end
	return tip
end

--- Collects `object` and everything under it into `list`, giving each an id first.
local function collect(object, list, ids, seen)
	if type(object) ~= "table" or type(object.calls) ~= "table" or seen[object.calls] then
		return
	end
	seen[object.calls] = true
	list[#list + 1] = object
	ids[object.calls] = #list
	for _, region in ipairs(object.regions or {}) do
		collect(region, list, ids, seen)
	end
	for _, child in ipairs(object.children or {}) do
		collect(child, list, ids, seen)
	end
end

--- One object as data, or nil when it is nothing drawn.
local function describe(object, ids)
	local state = replay(object)
	local entry = {
		id = ids[object.calls], kind = object.kind, name = object.name, parent = idOf(ids, object.parent),
		shown = state.shown, width = object.width, height = object.height, layer = state.layer or object.layer,
		sublevel = state.sublevel or object.sublevel, alpha = state.alpha, clips = state.clips, scale = state.scale, strata = state.strata,
		level = type(object.GetFrameLevel) == "function" and object:GetFrameLevel() or nil,
		enabled = object.enabled, root = object.foreverRenderRoot,
	}
	entry.points = {}
	for _, point in ipairs(state.points) do
		local relative = point[2]
		if type(relative) == "string" then
			relative = _G[relative]
		end
		entry.points[#entry.points + 1] = { point[1], relative ~= nil and idOf(ids, relative) or false, point[3],
			point[4], point[5] }
	end
	if object.kind == "Texture" then
		entry.texture = { path = state.path, color = state.color, coords = state.coords, vertex = state.vertex,
			gradient = state.gradient, blend = state.blend, htile = state.htile, vtile = state.vtile,
			desaturated = state.desaturated, mask = state.mask, atlas = state.atlas }
	end
	if object.kind == "FontString" or object.kind == "EditBox" or (object.kind == "Button" and object.text) then
		local face = object.fontFile and object.fontFile:match("([^\\/]+)$") or nil
		entry.text = { text = state.formatted or (object.text ~= nil and tostring(object.text) or ""), face = face,
			size = object.fontSize, flags = object.fontFlags, color = state.textColor, justifyH = state.justifyH,
			justifyV = state.justifyV, wrap = object.wordWrap, shadowOffset = state.shadowOffset,
			shadowColor = state.shadowColor, inherits = object.inherits or object.font, spacing = state.spacing,
			insets = state.insets, multiLine = state.multiLine }
	end
	if state.backdrop ~= nil then
		entry.backdrop = { spec = state.backdrop, color = state.backdropColor, border = state.backdropBorderColor }
	end
	if state.buttonTextures ~= nil then
		entry.buttonTextures = {}
		for key, value in pairs(state.buttonTextures) do
			entry.buttonTextures[key] = buttonTexture(value, ids)
		end
	end
	if object.kind == "GameTooltip" then
		entry.tooltip = tooltipOf(object, ids)
	end
	return entry
end

--- Everything under UIParent (and the tooltip), as a list of entries.
--- `extra`: frames walked too when they hang outside UIParent (a canvas the client's Settings would
--- hold, a hidden scan frame); a frame already walked is skipped.
function Snapshot.take(extra)
	local list, ids, seen = {}, {}, {}
	collect(_G.UIParent, list, ids, seen)
	collect(_G.GameTooltip, list, ids, seen)
	for _, frame in ipairs(extra or {}) do
		collect(frame, list, ids, seen)
	end
	Snapshot.lastIds = ids
	local out = {}
	for index, object in ipairs(list) do
		out[index] = describe(object, ids)
	end
	return out
end

--- The ids the last take gave the objects whose call logs are keys of `wanted`, in id order.
function Snapshot.idsOf(wanted)
	local found = {}
	for calls, id in pairs(Snapshot.lastIds or {}) do
		if wanted[calls] then
			found[#found + 1] = id
		end
	end
	table.sort(found)
	return found
end

return Snapshot
