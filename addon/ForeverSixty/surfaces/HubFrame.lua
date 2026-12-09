-- addon/ForeverSixty/surfaces/HubFrame.lua
-- The Forever Sixty window's chrome in the dark ledger (design/mocks/addon/dark-ledger, board 01): the
-- canvas leather inside the pewter window rim, the title bar as the web's top bar (chrome leather, the LX
-- seal and the wordmark at the left, the character chip and the close at the right, one torn edge over
-- the canvas), the tab strip on the canvas with the tab's figures at its right, and the chrome footer.
-- Frames only: what they show and when is surfaces/Hub.lua's, handed in as `Hub`.
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local L = ns.L or require("Locale")
local Theme = ns.Theme or require("Theme")
local Ledger = ns.Ledger or require("Ledger")
local Widgets = ns.Widgets or require("Widgets")

local HubFrame = {}

--- The small type step (Tokens.type.addon.small) the chip's identity, the figures and the footer use.
local SMALL = Theme.FONT_ROLES.small.size

--- A one-line text region at `size` (Theme.SIZES.dialogText by default) in `hexKey` (body by default).
function HubFrame.line(parent, hexKey, width, size)
	local region = Theme.fontString(parent, "OVERLAY", "normal")
	local path, _, flags = region:GetFont()
	if path ~= nil then
		region:SetFont(path, size or Theme.SIZES.dialogText, flags)
	end
	region:SetTextColor(Theme.rgb(Theme.HEX[hexKey or "body"]))
	region:SetJustifyH("LEFT")
	if width ~= nil then
		region:SetWidth(width)
	end
	if type(region.SetWordWrap) == "function" then
		region:SetWordWrap(false)
	end
	return region
end

--- A hairline in the border colour, one whole pixel thick (Theme.wholePixels).
function HubFrame.rule(parent)
	local texture = Theme.texture(parent, "ARTWORK", "border")
	texture:SetHeight(Theme.wholePixels(texture, Theme.SIZES.border))
	return texture
end

--- An invisible frame over `region`: `lines()` on the tooltip under the cursor while there are any (the
--- Builds tab's figures: the off-plan talents by name, as the panel's).
local function hoverLines(parent, region, lines)
	local over = Theme.createFrame("Frame", nil, parent)
	over:EnableMouse(true)
	over:SetAllPoints(region)
	over:SetScript("OnEnter", function(self)
		local shown = lines()
		if type(shown) == "table" and #shown > 0 then
			Theme.showLines(self, shown, "ANCHOR_RIGHT")
		end
	end)
	over:SetScript("OnLeave", function()
		Theme.hideTooltip()
	end)
	return over
end

--- The window's ground: the canvas grain Widgets.panel laid, fitted to the window, under the pewter window
--- rim, with the candle glow falling from under the strip.
function HubFrame.ground(frame, Hub)
	local glow = Ledger.glow(frame, "BACKGROUND", Hub.width(), Hub.LAYOUT.groundGlow)
	glow:ClearAllPoints()
	glow:SetPoint("TOPLEFT", frame, "TOPLEFT", 0, -Hub.LAYOUT.header)
	glow:SetPoint("TOPRIGHT", frame, "TOPRIGHT", 0, -Hub.LAYOUT.header)
	glow:SetHeight(Hub.LAYOUT.groundGlow)
	frame.foreverSixtyGlow = glow
	HubFrame.fitGround(frame, frame:GetWidth(), frame:GetHeight())
	return frame.foreverSixtyBackground
end

--- The canvas grain repeats at its own scale over a `width` by `height` window.
function HubFrame.fitGround(frame, width, height)
	return Ledger.fitGrain(frame.foreverSixtyBackground, width, height)
end

--- The character chip at the title bar's right (board 01): a soft gilt rule, the ringed class crest, the
--- name over the identity line ("Level 60 Hunter · Thornwake Company").
local function buildChip(bar, close, Hub)
	local G = Hub.LAYOUT
	local chip = {}
	chip.name = Theme.fontString(bar, "OVERLAY", "highlight")
	chip.name:SetTextColor(Theme.rgb(Theme.HEX.ribbonInk))
	chip.name:SetJustifyH("LEFT")
	chip.identity = HubFrame.line(bar, "soft", nil, SMALL)
	chip.crest, chip.ring = Theme.buildCrest(bar, G.crest)
	chip.rule = Theme.texture(bar, "ARTWORK", "rowRule")
	chip.rule:SetSize(Theme.wholePixels(chip.rule, Theme.SIZES.border), G.chipRule)
	chip.close = close
	return chip
end

--- Lay the chip out from the right: the close, the text as wide as its longer line, the crest, the rule.
function HubFrame.placeChip(header, Hub)
	local G, chip = Hub.LAYOUT, header.chip
	local function widthOf(region)
		local width = region:IsShown() and type(region.GetStringWidth) == "function" and region:GetStringWidth() or 0
		return math.ceil(type(width) == "number" and width or 0)
	end
	local text = math.max(widthOf(chip.name), widthOf(chip.identity))
	chip.name:ClearAllPoints()
	chip.name:SetPoint("BOTTOMLEFT", header.close, "LEFT", -G.closeGap - text, 1)
	chip.identity:ClearAllPoints()
	chip.identity:SetPoint("TOPLEFT", chip.name, "BOTTOMLEFT", 0, -1)
	chip.crest:ClearAllPoints()
	chip.crest:SetPoint("RIGHT", header.close, "LEFT", -G.closeGap - text - G.crestGap, 0)
	chip.rule:ClearAllPoints()
	chip.rule:SetPoint("RIGHT", chip.crest, "LEFT", -G.crestGap, 0)
	return text
end

--- The title bar (board 01): chrome grain, the LX seal and the wordmark at the left, the character chip
--- and the close at the right, the torn edge under it. It drags the window.
function HubFrame.header(frame, Hub)
	local G = Hub.LAYOUT
	local bar = Theme.createFrame("Frame", nil, frame)
	bar:SetPoint("TOPLEFT", frame, "TOPLEFT", 0, 0)
	bar:SetPoint("TOPRIGHT", frame, "TOPRIGHT", 0, 0)
	bar:SetHeight(G.titleBar)
	bar:EnableMouse(true)
	bar:RegisterForDrag("LeftButton")
	bar:SetScript("OnDragStart", function()
		frame:StartMoving()
	end)
	bar:SetScript("OnDragStop", function()
		frame:StopMovingOrSizing()
		Hub.savePosition()
	end)
	local header = { bar = bar }
	header.leather = Ledger.grain(bar, "BACKGROUND", 0, "chrome")
	header.leather:SetAllPoints(bar)
	Ledger.fitGrain(header.leather, Hub.width(), G.titleBar)
	header.tear = Theme.newTexture(bar, "BORDER", 0)
	header.tear:SetTexture(Theme.MEDIA.ledger.tear)
	header.tear:SetPoint("TOPLEFT", bar, "BOTTOMLEFT", 0, Ledger.SIZES.tearRise)
	header.tear:SetPoint("TOPRIGHT", bar, "BOTTOMRIGHT", 0, Ledger.SIZES.tearRise)
	header.tear:SetHeight(Ledger.SIZES.tear)
	header.tear:SetTexCoord(0, math.min(1, Hub.width() / Ledger.SIZES.tearWidth), 0, 1)
	header.seal = Theme.newTexture(bar, "ARTWORK", 0)
	header.seal:SetTexture(Theme.MEDIA.seal)
	header.seal:SetSize(G.seal, G.seal)
	header.seal:SetPoint("LEFT", bar, "LEFT", G.sealLeft, 0)
	header.wordmark = Theme.titleFont(HubFrame.line(bar, "body"), G.wordmark)
	header.wordmark:SetText(L.addonName)
	header.wordmark:SetPoint("LEFT", header.seal, "RIGHT", G.wordmarkGap, 0)
	header.close = Widgets.closeButton(bar, function()
		Hub.close()
	end)
	header.close:SetPoint("RIGHT", bar, "RIGHT", -G.closeRight, 0)
	header.chip = buildChip(bar, header.close, Hub)
	header.crest, header.ring = header.chip.crest, header.chip.ring
	header.title, header.identity = header.chip.name, header.chip.identity
	HubFrame.placeChip(header, Hub)
	return header
end

--- The footer (board 01): chrome grain under the tab rule, Escape's hint at the left, what a click or
--- Enter does now at the right, and the playstyle marker between them.
function HubFrame.footer(frame, Hub)
	local G = Hub.LAYOUT
	local footer = {}
	footer.plate = Ledger.grain(frame, "BORDER", 0, "footer")
	footer.plate:SetPoint("BOTTOMLEFT", frame, "BOTTOMLEFT", 0, 0)
	footer.plate:SetPoint("TOPRIGHT", frame, "BOTTOMRIGHT", 0, G.footer)
	Ledger.fitGrain(footer.plate, Hub.width(), G.footer)
	local over = HubFrame.rule(frame)
	over:SetPoint("BOTTOMLEFT", frame, "BOTTOMLEFT", 0, G.footer)
	over:SetPoint("BOTTOMRIGHT", frame, "BOTTOMRIGHT", 0, G.footer)
	footer.escape = HubFrame.line(frame, "muted", nil, SMALL)
	footer.escape:SetPoint("LEFT", frame, "BOTTOMLEFT", G.stripPad, G.footer / 2)
	footer.escape:SetText(L.windowEscClose)
	footer.enter = HubFrame.line(frame, "muted", nil, SMALL)
	footer.enter:SetJustifyH("RIGHT")
	footer.enter:SetPoint("RIGHT", frame, "BOTTOMRIGHT", -G.stripPad, G.footer / 2)
	footer.enter:Hide()
	-- The playstyle marker (2026-12-07 survival playstyles 4.7): one line in the muted ink, centred
	-- between the two hints, shown only while the style the addon shows is not yet checked against logs.
	footer.marker = HubFrame.line(frame, "muted", nil, SMALL)
	footer.marker:SetJustifyH("CENTER")
	footer.marker:SetPoint("CENTER", frame, "BOTTOM", 0, G.footer / 2)
	footer.marker:Hide()
	return footer
end

--- The site glyph on each tab (spec section 3): Me the character, Builds the planner, Gear best in slot,
--- Rotation the sim, Guild the guild door, Officer the two figures.
HubFrame.TAB_GLYPHS = {
	me = "character", builds = "planner", gear = "bis", rotation = "sim", guild = "guild", officer = "manage",
}

--- A tab's button on the strip (Widgets.tab: the site glyph and label, the gilt underline and the glow on
--- the active one), one fixed width from its glyph, its label and the slot of the dot Hub shows while the
--- tab has something waiting, so no state moves the strip.
function HubFrame.tabButton(strip, tab, Hub)
	local G = Hub.LAYOUT
	local button = Widgets.tab(strip.frame, tab.label, function()
		Hub.select(tab.id)
	end, HubFrame.TAB_GLYPHS[tab.id])
	button:SetHeight(G.tab)
	button:SetWidth(Widgets.tabWidth(button) + G.dot + G.dotGap)
	-- The dot after the label while the tab has something waiting (spec 3.3): 6 px, the gilt.
	local dot = Theme.texture(button, "OVERLAY", "gold")
	dot:SetSize(G.dot, G.dot)
	dot:SetPoint("LEFT", button.foreverSixtyLabel, "RIGHT", G.dotGap, 0)
	if type(dot.SetMask) == "function" then
		dot:SetMask(Theme.MEDIA.minimapMask)
	end
	dot:Hide()
	button.foreverSixtyDot = dot
	strip.buttons[tab.id] = button
	return button
end

--- The tab strip on the canvas under the torn edge (board 01): the tabs from the left, the active tab's
--- figures at the right (their hover lines on the tooltip), the tab rule under it. Hub shows the tabs only
--- while two tabs or more do; the figures show either way.
function HubFrame.strip(frame, Hub)
	local G = Hub.LAYOUT
	local strip = { buttons = {}, lead = G.stripPad }
	strip.frame = Theme.createFrame("Frame", nil, frame)
	strip.frame:SetPoint("TOPLEFT", frame, "TOPLEFT", 0, -G.header)
	strip.frame:SetPoint("TOPRIGHT", frame, "TOPRIGHT", 0, -G.header)
	strip.frame:SetHeight(G.strip)
	strip.figures = HubFrame.line(frame, "soft", nil, SMALL)
	strip.figures:SetJustifyH("RIGHT")
	strip.figures:SetPoint("BOTTOMRIGHT", frame, "TOPRIGHT", -G.stripPad, -(G.header + G.strip - G.figuresDrop))
	strip.figuresHover = hoverLines(frame, strip.figures, function()
		return strip.figureLines
	end)
	strip.rule = HubFrame.rule(frame)
	strip.rule:SetPoint("TOPLEFT", frame, "TOPLEFT", 0, -(G.header + G.strip))
	strip.rule:SetPoint("TOPRIGHT", frame, "TOPRIGHT", 0, -(G.header + G.strip))
	return strip
end

ns.HubFrame = HubFrame
return HubFrame
