-- addon/ForeverSixty/Ledger.lua
-- The dark ledger's materials (design/mocks/addon/dark-ledger, the texture plan on board 10): the grain
-- every leather surface is tinted from, the rims as nine-slices, the button and control atlases as three-
-- and nine-slices, the emblems and the seals. Every texture is media/ledger (web/scripts/gen-addon-ledger.mjs
-- draws them from the mocks' own sheets); this file only knows where each cell sits and how it is cut.
--
-- The slices are plain textures with SetTexCoord, never a frame template or the client's backdrop, so the
-- window draws the same on a client without BackdropTemplate (Theme's rule: one code path, no unknowns).
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local Theme = ns.Theme or require("Theme")

local Ledger = {}

local M = Theme.MEDIA.ledger

--- A vertex multiplier that leaves a texture its own colours.
local UNTINTED = 1

--- The atlases: each texture's size in px and its cells as { x, y, width, height } in px. The generator's
--- ATLASES (gen-addon-ledger.mjs) draws them at exactly these places; the two must agree.
Ledger.ATLAS = {
	buttons = {
		path = M.buttons, size = { 256, 128 }, cap = 12,
		cells = {
			primary = { rest = { 0, 0, 64, 32 }, hover = { 64, 0, 64, 32 }, pressed = { 128, 0, 64, 32 },
				disabled = { 192, 0, 64, 32 } },
			secondary = { rest = { 0, 32, 64, 32 }, hover = { 64, 32, 64, 32 }, pressed = { 128, 32, 64, 32 },
				disabled = { 192, 32, 64, 32 } },
			danger = { rest = { 0, 64, 64, 32 }, hover = { 64, 64, 64, 32 }, pressed = { 128, 64, 64, 32 },
				disabled = { 192, 64, 64, 32 } },
		},
	},
	controls = {
		path = M.controls, size = { 256, 128 },
		cells = {
			close = { rest = { 0, 0, 32, 32 }, hover = { 32, 0, 32, 32 }, pressed = { 64, 0, 32, 32 },
				disabled = { 96, 0, 32, 32 } },
			checkOff = { 128, 0, 32, 32 },
			checkOn = { 160, 0, 32, 32 },
			checkDisabled = { 192, 0, 32, 32 },
			switchOff = { 0, 32, 64, 32 },
			switchOn = { 64, 32, 64, 32 },
			field = { 128, 32, 32, 32 },
			tray = { 160, 32, 32, 32 },
			segment = { 192, 32, 32, 32 },
			focus = { 224, 32, 32, 32 },
			meterTrack = { 0, 64, 64, 16 },
			meterFill = { 64, 64, 64, 16 },
			underline = { 128, 64, 64, 8 },
		},
		--- The corner of a nine-slice cell and the cap of a three-slice one, in px.
		corner = 8, cap = 6,
	},
	emblems = {
		path = M.emblems, size = { 256, 128 },
		cells = {
			s = { 0, 0, 48, 48 }, a = { 48, 0, 48, 48 }, b = { 96, 0, 48, 48 }, c = { 144, 0, 48, 48 },
			d = { 192, 0, 48, 48 },
			socket = { 128, 64, 48, 48 },
		},
		corner = 8,
	},
	seals = {
		path = M.seals, size = { 128, 32 },
		cells = { { 0, 0, 32, 32 }, { 32, 0, 32, 32 }, { 64, 0, 32, 32 } },
	},
	--- The rims: whole nine-slice textures, `corner` px cut, drawn `outset` units outside the rect they rim.
	rimWindow = { path = M.rimWindow, size = { 64, 64 }, cell = { 0, 0, 64, 64 }, corner = 8, outset = 3 },
	rimPlate = { path = M.rimPlate, size = { 32, 32 }, cell = { 0, 0, 32, 32 }, corner = 8, outset = 2 },
	rimOrnate = { path = M.rimOrnate, size = { 64, 64 }, cell = { 0, 0, 64, 64 }, corner = 12, outset = 2 },
}

--- Drawn measures in UI units: the grain's tile, the gilt corner, the glow's height, a nine-slice's drawn
--- corner per atlas, the torn edge's height and how far its top rides up into the title bar.
Ledger.SIZES = {
	grain = 256,
	giltCorner = 18,
	glow = 64,
	--- The torn edge (1024 x 32): its top 8 rows are the title bar's own chrome, so it rides up that far.
	tear = 32,
	tearWidth = 1024,
	tearRise = 8,
	--- A button's caps as drawn (the 12 px cap of a 32 px cell, at 24 high).
	buttonCap = 9,
	controlCorner = 6,
	rimWindowCorner = 8,
	rimPlateCorner = 8,
	rimOrnateCorner = 12,
}

-- Cutting ------------------------------------------------------------------------------------------

--- `cell` ({ x, y, w, h } px) of a `size` ({ w, h }) texture, cut to the part from (`l`, `t`) to (`r`, `b`)
--- px inside the cell: the four texture coordinates.
function Ledger.coords(size, cell, l, t, r, b)
	return (cell[1] + l) / size[1], (cell[1] + r) / size[1], (cell[2] + t) / size[2], (cell[2] + b) / size[2]
end

local function newPart(parent, layer, sublevel, path)
	local texture = Theme.newTexture(parent, layer, sublevel)
	texture:SetTexture(path)
	return texture
end

--- The nine parts of a nine-slice, in order: top left, top, top right, left, centre, right, bottom left,
--- bottom, bottom right, each as (column, row) in thirds.
local NINE = { { 1, 1 }, { 2, 1 }, { 3, 1 }, { 1, 2 }, { 2, 2 }, { 3, 2 }, { 1, 3 }, { 2, 3 }, { 3, 3 } }

--- A nine-slice of `cell` from the texture at `path` (`size` px), `corner` px cut and drawn `drawn` units:
--- { parts, path, size, corner, drawn }. `hollow` leaves the centre out (a rim over a grain fill). Place it
--- with Ledger.placeNine; recut it for another cell (a state) with Ledger.cutNine.
function Ledger.nine(parent, layer, sublevel, path, size, cell, corner, drawn, hollow)
	local slice = { parts = {}, size = size, corner = corner, drawn = drawn, hollow = hollow == true }
	for index = 1, #NINE do
		if not (slice.hollow and index == 5) then
			slice.parts[index] = newPart(parent, layer, sublevel, path)
		end
	end
	return Ledger.cutNine(slice, cell)
end

--- Cut `slice`'s parts from `cell`. The slice.
function Ledger.cutNine(slice, cell)
	local c, w, h = slice.corner, cell[3], cell[4]
	local cuts = { { 0, c }, { c, w - c }, { w - c, w } }
	local rows = { { 0, c }, { c, h - c }, { h - c, h } }
	for index, at in ipairs(NINE) do
		local part = slice.parts[index]
		if part ~= nil then
			local col, row = cuts[at[1]], rows[at[2]]
			part:SetTexCoord(Ledger.coords(slice.size, cell, col[1], row[1], col[2], row[2]))
		end
	end
	slice.cell = cell
	return slice
end

--- Anchor `slice` round `frame`, `outset` units outside it on every side (0 by default). The slice.
function Ledger.placeNine(slice, frame, outset)
	local o, d = outset or 0, slice.drawn
	local p = slice.parts
	local function corner(part, point, x, y)
		part:ClearAllPoints()
		part:SetPoint(point, frame, point, x, y)
		part:SetSize(d, d)
	end
	corner(p[1], "TOPLEFT", -o, o)
	corner(p[3], "TOPRIGHT", o, o)
	corner(p[7], "BOTTOMLEFT", -o, -o)
	corner(p[9], "BOTTOMRIGHT", o, -o)
	p[2]:ClearAllPoints()
	p[2]:SetPoint("TOPLEFT", p[1], "TOPRIGHT")
	p[2]:SetPoint("BOTTOMRIGHT", p[3], "BOTTOMLEFT")
	p[8]:ClearAllPoints()
	p[8]:SetPoint("TOPLEFT", p[7], "TOPRIGHT")
	p[8]:SetPoint("BOTTOMRIGHT", p[9], "BOTTOMLEFT")
	p[4]:ClearAllPoints()
	p[4]:SetPoint("TOPLEFT", p[1], "BOTTOMLEFT")
	p[4]:SetPoint("BOTTOMRIGHT", p[7], "TOPRIGHT")
	p[6]:ClearAllPoints()
	p[6]:SetPoint("TOPLEFT", p[3], "BOTTOMLEFT")
	p[6]:SetPoint("BOTTOMRIGHT", p[9], "TOPRIGHT")
	if p[5] ~= nil then
		p[5]:ClearAllPoints()
		p[5]:SetPoint("TOPLEFT", p[1], "BOTTOMRIGHT")
		p[5]:SetPoint("BOTTOMRIGHT", p[9], "TOPLEFT")
	end
	return slice
end

--- Show or hide every part of a slice. The slice.
function Ledger.showSlice(slice, shown)
	for _, part in pairs(slice.parts) do
		if shown then
			part:Show()
		else
			part:Hide()
		end
	end
	return slice
end

--- Tint every part of a slice (Theme.HEX key), or white for nil. The slice.
function Ledger.tintSlice(slice, hexKey)
	for _, part in pairs(slice.parts) do
		if hexKey == nil then
			part:SetVertexColor(UNTINTED, UNTINTED, UNTINTED, UNTINTED)
		else
			part:SetVertexColor(Theme.rgb(Theme.HEX[hexKey], Theme.HEX_ALPHA[hexKey]))
		end
	end
	return slice
end

--- A three-slice (left cap, stretched middle, right cap) of `cell` from the texture at `path`, `cap` px cut
--- and drawn `drawn` units wide, filling `frame` (the frame's height). Recut it with Ledger.cutThree.
function Ledger.three(frame, layer, sublevel, path, size, cell, cap, drawn)
	local slice = { parts = {}, size = size, cap = cap, drawn = drawn }
	for index = 1, 3 do
		slice.parts[index] = newPart(frame, layer, sublevel, path)
	end
	local left, middle, right = slice.parts[1], slice.parts[2], slice.parts[3]
	left:SetPoint("TOPLEFT", frame, "TOPLEFT", 0, 0)
	left:SetPoint("BOTTOMLEFT", frame, "BOTTOMLEFT", 0, 0)
	left:SetWidth(drawn)
	right:SetPoint("TOPRIGHT", frame, "TOPRIGHT", 0, 0)
	right:SetPoint("BOTTOMRIGHT", frame, "BOTTOMRIGHT", 0, 0)
	right:SetWidth(drawn)
	middle:SetPoint("TOPLEFT", left, "TOPRIGHT", 0, 0)
	middle:SetPoint("BOTTOMRIGHT", right, "BOTTOMLEFT", 0, 0)
	return Ledger.cutThree(slice, cell)
end

--- Cut `slice`'s three parts from `cell`. The slice.
function Ledger.cutThree(slice, cell)
	local c, w, h = slice.cap, cell[3], cell[4]
	local cuts = { { 0, c }, { c, w - c }, { w - c, w } }
	for index, cut in ipairs(cuts) do
		slice.parts[index]:SetTexCoord(Ledger.coords(slice.size, cell, cut[1], 0, cut[2], h))
	end
	slice.cell = cell
	return slice
end

--- A whole cell of an atlas on a texture. The texture.
function Ledger.cell(texture, atlas, cell)
	texture:SetTexture(atlas.path)
	texture:SetTexCoord(Ledger.coords(atlas.size, cell, 0, 0, cell[3], cell[4]))
	return texture
end

-- Surfaces ----------------------------------------------------------------------------------------

--- A leather surface: the grain tiled over `parent` (or anchored by the caller), tinted the Theme.HEX
--- surface `hexKey` (canvas, chrome, panel, hero). Fit it to its size with Ledger.fitGrain.
function Ledger.grain(parent, layer, sublevel, hexKey)
	local texture = Theme.newTexture(parent, layer, sublevel)
	texture:SetTexture(M.grain, "REPEAT", "REPEAT")
	if type(texture.SetHorizTile) == "function" then
		texture:SetHorizTile(true)
		texture:SetVertTile(true)
	end
	texture:SetVertexColor(Theme.rgb(Theme.HEX[hexKey]))
	return texture
end

--- The grain repeats every Ledger.SIZES.grain units over a `width` by `height` surface. The texture.
function Ledger.fitGrain(texture, width, height)
	local size = Ledger.SIZES.grain
	texture:SetTexCoord(0, (width or size) / size, 0, (height or size) / size)
	return texture
end

--- The candle glow: additive, tinted Theme.HEX.glow at its token alpha (or `alpha`), its top at `frame`'s
--- top, `width` x `height` (Ledger.SIZES.glow). The texture.
function Ledger.glow(frame, layer, width, height, alpha)
	local texture = Theme.newTexture(frame, layer, 1)
	texture:SetTexture(M.glow)
	if type(texture.SetBlendMode) == "function" then
		texture:SetBlendMode("ADD")
	end
	texture:SetVertexColor(Theme.rgb(Theme.HEX.glow, alpha or Theme.HEX_ALPHA.glow))
	texture:SetPoint("TOP", frame, "TOP", 0, 0)
	texture:SetSize(width, height or Ledger.SIZES.glow)
	return texture
end

--- The four gilt corners on `frame` (the lead plate), mirrored from the one top-left corner, `inset`
--- units in. The four textures.
Ledger.CORNERS = {
	{ point = "TOPLEFT", coords = { 0, 1, 0, 1 }, x = 1, y = -1 },
	{ point = "TOPRIGHT", coords = { 1, 0, 0, 1 }, x = -1, y = -1 },
	{ point = "BOTTOMLEFT", coords = { 0, 1, 1, 0 }, x = 1, y = 1 },
	{ point = "BOTTOMRIGHT", coords = { 1, 0, 1, 0 }, x = -1, y = 1 },
}
function Ledger.corners(parent, frame, layer, inset)
	local made = {}
	local size, at = Ledger.SIZES.giltCorner, inset or 0
	for index, corner in ipairs(Ledger.CORNERS) do
		local texture = newPart(parent, layer, 2, M.giltCorner)
		texture:SetSize(size, size)
		texture:SetTexCoord(corner.coords[1], corner.coords[2], corner.coords[3], corner.coords[4])
		texture:SetPoint(corner.point, frame, corner.point, corner.x * at, corner.y * at)
		made[index] = texture
	end
	return made
end

--- A rim (Ledger.ATLAS.rimWindow, rimPlate, rimOrnate) round `frame`, hollow, on `parent`. The slice.
function Ledger.rim(parent, frame, layer, kind)
	local rim = Ledger.ATLAS[kind]
	local slice = Ledger.nine(parent, layer, 0, rim.path, rim.size, rim.cell, rim.corner,
		Ledger.SIZES[kind .. "Corner"], true)
	return Ledger.placeNine(slice, frame, rim.outset)
end

--- A boost wax seal's inline markup (|T|t) for `level` (1 to 3; 0, nil or no guild is the level I seal),
--- `size` units square.
function Ledger.sealMarkup(level, size)
	local atlas = Ledger.ATLAS.seals
	local index = (type(level) == "number" and level >= 1 and level <= 3) and math.floor(level) or 1
	local cell = atlas.cells[index]
	return string.format("|T%s:%d:%d:0:0:%d:%d:%d:%d:%d:%d|t", atlas.path, size, size, atlas.size[1], atlas.size[2],
		cell[1], cell[1] + cell[3], cell[2], cell[2] + cell[4])
end

ns.Ledger = Ledger
return Ledger
