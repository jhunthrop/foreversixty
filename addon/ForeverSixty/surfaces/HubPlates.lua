-- addon/ForeverSixty/surfaces/HubPlates.lua
-- The plates of the Forever Sixty window (the dark ledger, board 01): every section of a tab sits on its
-- own plate of panel leather over the canvas, as the site's Plate sits on its page. A tab's drawing marks
-- where each section starts (HubPlates.mark: the section's first region and its y on the column); after
-- the draw the hub lays the plates out from the marks that are showing (HubPlates.layout): one plate per
-- section, the plates of a column Theme.SIZES.plateGap apart, the last one reaching the body's bottom so
-- both columns end level. A plain plate is the panel grain in the pewter plate rim; the tab's one lead
-- plate is the hero leather in the ornate rim with the four gilt corners and the candle glow at its top.
--
-- A plate reaches Theme.SIZES.platePad plus the border outside its column's text on every side (the
-- first plate of a column platePadFirst above it), so a tab spaces its sections by
-- Theme.SIZES.plateSectionGap and its columns by the hub's gutter (Hub.columnX).
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local Theme = ns.Theme or require("Theme")
local Ledger = ns.Ledger or require("Ledger")

local HubPlates = {}

--- The look a tab gives its lead section (HubPlates.mark): the ornate plate.
HubPlates.LEAD = { lead = true }

--- Every column that has marks, with its marks keyed by region: { [region] = { y, lead } }.
HubPlates.columns = {}
--- Each tab body's columns, in the order the tab registered them: { [content] = { column, ... } }.
HubPlates.bodies = {}

--- `column` (a frame on the tab body `content`, `top` px below the body's top) gets plates. The column.
function HubPlates.register(column, content, top)
	local columns = HubPlates.bodies[content] or {}
	columns[#columns + 1] = { frame = column, top = top }
	HubPlates.bodies[content] = columns
	HubPlates.columns[column] = HubPlates.columns[column] or { regions = {}, plates = {} }
	return column
end

--- A section of `column` starts at `y` (px down from the column's top) with `region` (shown while the
--- section draws). `look` (optional): HubPlates.LEAD for the tab's lead plate. A region marked again moves
--- its section.
function HubPlates.mark(column, region, y, look)
	local marks = HubPlates.columns[column]
	if marks == nil then
		return y
	end
	marks.regions[region] = { y = y, lead = look ~= nil and look.lead == true }
	return y
end

local function isShown(region)
	if type(region.IsShown) ~= "function" then
		return true
	end
	return region:IsShown()
end

--- The showing marks of a column, top to bottom.
function HubPlates.sections(column)
	local marks = HubPlates.columns[column]
	local sections = {}
	if marks == nil then
		return sections
	end
	for region, mark in pairs(marks.regions) do
		if isShown(region) then
			sections[#sections + 1] = mark
		end
	end
	table.sort(sections, function(a, b)
		return a.y < b.y
	end)
	return sections
end

--- The plates for `sections` on a column whose body ends `bottom` px below its top: each { top, bottom,
--- lead } in column px. A column with no section showing gets one plate from its top. Pure.
function HubPlates.rects(sections, bottom)
	local S = Theme.SIZES
	local edge = S.platePad + S.border
	local rects = {}
	if #sections == 0 then
		sections = { { y = 0 } }
	end
	for index, section in ipairs(sections) do
		local first = index == 1
		local top = section.y - (first and S.platePadFirst or S.platePad) - S.border
		local nextSection = sections[index + 1]
		local last = nextSection == nil and bottom or nextSection.y - edge - S.plateGap
		rects[index] = { top = top, bottom = last, lead = section.lead == true }
	end
	return rects
end

--- One plate's regions on `column`, made the first time: the fill (the grain, tinted per look), the plain
--- rim, the ornate rim, the four gilt corners and the glow.
local function plate(column, marks, index)
	local made = marks.plates[index]
	if made ~= nil then
		return made
	end
	made = { fill = Ledger.grain(column, "BACKGROUND", -6, "panel") }
	made.rim = Ledger.rim(column, made.fill, "BORDER", "rimPlate")
	made.ornate = Ledger.rim(column, made.fill, "BORDER", "rimOrnate")
	made.corners = Ledger.corners(column, made.fill, "ARTWORK", -1)
	made.glow = Ledger.glow(column, "BACKGROUND", 1, Ledger.SIZES.glow)
	made.glow:ClearAllPoints()
	made.glow:SetPoint("TOPLEFT", made.fill, "TOPLEFT", 0, 0)
	made.glow:SetPoint("TOPRIGHT", made.fill, "TOPRIGHT", 0, 0)
	marks.plates[index] = made
	return made
end

--- Show a plate in its look: the hero leather, ornate rim, corners and glow for the lead; else the panel
--- leather in the plain rim.
local function showPlate(made, lead, width, height)
	Ledger.fitGrain(made.fill, width, height)
	made.fill:SetVertexColor(Theme.rgb(Theme.HEX[lead and "hero" or "panel"]))
	made.fill:Show()
	Ledger.showSlice(made.rim, not lead)
	Ledger.showSlice(made.ornate, lead)
	Theme.setShown(made.corners, lead)
	Theme.setShown({ made.glow }, lead)
end

local function hidePlate(made)
	made.fill:Hide()
	Ledger.showSlice(made.rim, false)
	Ledger.showSlice(made.ornate, false)
	Theme.setShown(made.corners, false)
	made.glow:Hide()
end

--- Lay `column`'s plates out for a body that ends `bottom` px below the column's top; hide the rest.
--- The plates drawn, top to bottom.
function HubPlates.layoutColumn(column, bottom)
	local S = Theme.SIZES
	local marks = HubPlates.columns[column]
	local rects = HubPlates.rects(HubPlates.sections(column), bottom)
	local edge = S.platePad + S.border
	local width = column:GetWidth() or 0
	for index, rect in ipairs(rects) do
		local made = plate(column, marks, index)
		made.fill:ClearAllPoints()
		made.fill:SetPoint("TOPLEFT", column, "TOPLEFT", -edge, -rect.top)
		made.fill:SetPoint("BOTTOMRIGHT", column, "TOPRIGHT", edge, -rect.bottom)
		showPlate(made, rect.lead, width + edge * 2, rect.bottom - rect.top)
	end
	for index = #rects + 1, #marks.plates do
		hidePlate(marks.plates[index])
	end
	return rects
end

--- Hide every plate of `column`.
function HubPlates.hideColumn(column)
	local marks = HubPlates.columns[column]
	for _, made in ipairs(marks ~= nil and marks.plates or {}) do
		hidePlate(made)
	end
end

--- Lay out the plates of the columns on the tab body `content` (`height` px tall) for which
--- `showing(column)` is true, and hide the others' (a tab's empty state shows only its line's plate):
--- each column's last plate ends Theme.SIZES.hubMargin above the body's bottom. The columns laid out.
function HubPlates.layout(content, height, showing)
	local laid = {}
	for _, column in ipairs(HubPlates.bodies[content] or {}) do
		if showing == nil or showing(column.frame) then
			HubPlates.layoutColumn(column.frame, height - column.top - Theme.SIZES.hubMargin)
			laid[#laid + 1] = column
		else
			HubPlates.hideColumn(column.frame)
		end
	end
	return laid
end

ns.HubPlates = HubPlates
return HubPlates
