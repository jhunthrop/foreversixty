-- addon/ForeverSixty/Widgets.lua
-- The addon's own small widget set, built on Theme.
--
-- Two rules hold this file together. Every client-facing decision is
-- Theme's, so nothing here names a template, a font or a UI global. And
-- every widget works with no template at all: a panel is a background
-- texture plus four edge textures, a button is a panel with a label, a
-- tab is a button that recolours, a list is a fixed set of recycled rows
-- over a pure offset. The templates, where the client has them, are a
-- nicer skin over exactly the same behaviour -- never a second code path
-- the specs would have to cover twice.
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local Theme = ns.Theme or require("Theme")
local Ledger = ns.Ledger or require("Ledger")

local Widgets = {}

--- A window or panel of our own (the dark ledger): the canvas leather (the grain tinted canvas) with the
--- pewter window rim outside it. `foreverSixtyBackground` is the grain (Ledger.fitGrain it to a new size),
--- `foreverSixtyRim` the rim's slice.
function Widgets.panel(parent, width, height, name)
	local frame = CreateFrame("Frame", name, parent)
	Theme.noteFrame(name or "Panel", "a window or panel built")
	frame:SetSize(width, height)
	local background = Ledger.grain(frame, "BACKGROUND", -8, "canvas")
	background:SetAllPoints(frame)
	Ledger.fitGrain(background, width, height)
	frame.foreverSixtyBackground = background
	frame.foreverSixtyRim = Ledger.rim(frame, frame, "BORDER", "rimWindow")
	return frame
end

function Widgets.label(parent, text, hexKey, fontKey)
	local region = Theme.fontString(parent, "OVERLAY", fontKey or "normal")
	region:SetTextColor(Theme.rgb(Theme.HEX[hexKey or "body"]))
	region:SetJustifyH("LEFT")
	region:SetText(text or "")
	return region
end

--- A door on the client's own frames (the guild frame's and the character pane's "Forever Sixty", board 07):
--- the ledger's secondary bronze button with the LX seal before its label, `width` x `height`. `name`
--- (optional) names the frame for a /run probe.
function Widgets.edgedButton(parent, text, onClick, name, width, height)
	local S = Theme.SIZES
	local button = Widgets.button(parent, text, onClick, "secondary", name)
	button:SetSize(width or S.buttonWidth, height or S.buttonHeight)
	local seal = Theme.newTexture(button, "ARTWORK", 2)
	seal:SetTexture(Theme.MEDIA.seal)
	seal:SetSize(S.doorSeal, S.doorSeal)
	local label = button.foreverSixtyLabel
	label:ClearAllPoints()
	label:SetPoint("CENTER", button, "CENTER", (S.doorSeal + S.gap) / 2, 0)
	seal:SetPoint("RIGHT", label, "LEFT", -S.gap, 0)
	button.foreverSixtySeal = seal
	return button
end

--- A label the player can click, with no border or background of its own
--- -- a "+N more" or "Show fewer" affordance sitting inside a card,
--- muted at rest and gilt under the cursor like the ledger's quiet link. Sizes
--- itself to the text's own width (GetStringWidth), so the caller only
--- ever positions it, never sizes it. `restKey` (a Theme.HEX key, muted by default) is its colour at
--- rest: the panel's gold "Change" is the same link at rest in the client's gold.
function Widgets.textButton(parent, text, onClick, restKey)
	restKey = restKey or "muted"
	local button = Theme.createFrame("Button", nil, parent)
	local label = Widgets.label(button, "", restKey, "small")
	label:SetPoint("LEFT", button, "LEFT", 0, 0)
	button.foreverSixtyLabel = label
	button:SetHeight(Theme.SIZES.rowHeight)
	button.SetText = function(self, value)
		self.foreverSixtyLabel:SetText(value or "")
		local width = type(label.GetStringWidth) == "function" and label:GetStringWidth() or 0
		self:SetWidth(math.max(width, 1))
	end
	button.GetText = function(self)
		return self.foreverSixtyLabel:GetText()
	end
	button:SetScript("OnEnter", function()
		label:SetTextColor(Theme.rgb(Theme.HEX.linkHover))
	end)
	button:SetScript("OnLeave", function()
		label:SetTextColor(Theme.rgb(Theme.HEX[restKey]))
	end)
	button:SetScript("OnClick", function(self, ...)
		if self:IsEnabled() then
			onClick(self, ...)
		end
	end)
	button:SetText(text)
	return button
end

--- How many frame levels the close X sits above its parent: over a sibling title band (one level
--- up, mouse-enabled for the drag) and the band's own children (two up), so the X is never under
--- the drag handle it shares its corner with. Seen in game 2026-11-12: the panel's X did nothing,
--- the band took the click.
Widgets.CLOSE_BUTTON_RAISE = 5

--- The close X where WoW puts it (board 09): the ledger's small square of secondary bronze, one cell a state
--- (Ledger.ATLAS.controls close), the close glyph on it in the button ink. Always above its parent's other
--- children (Widgets.CLOSE_BUTTON_RAISE).
function Widgets.closeButton(parent, onClick)
	local states = Theme.CONTROL_STATES.close
	local atlas = Ledger.ATLAS.controls
	local button = Theme.createFrame("Button", nil, parent)
	button:SetSize(Theme.SIZES.closeButton, Theme.SIZES.closeButton)
	if type(parent.GetFrameLevel) == "function" and type(button.SetFrameLevel) == "function" then
		button:SetFrameLevel((parent:GetFrameLevel() or 0) + Widgets.CLOSE_BUTTON_RAISE)
	end
	local face = Theme.newTexture(button, "BACKGROUND", 0)
	face:SetAllPoints(button)
	Ledger.cell(face, atlas, atlas.cells.close.rest)
	button.foreverSixtyGround = face
	local glyph = Theme.glyph(button, "ARTWORK", "close", Theme.SIZES.closeGlyph, states.label)
	glyph:SetPoint("CENTER", button, "CENTER", 0, 0)
	button.foreverSixtyGlyph = glyph
	local function look(state)
		Ledger.cell(face, atlas, atlas.cells.close[state])
		Theme.tint(glyph, state == "hover" and states.hoverLabel or states.label)
	end
	button:SetScript("OnEnter", function()
		look("hover")
	end)
	button:SetScript("OnLeave", function()
		look("rest")
	end)
	Theme.pressable(button, glyph, function()
		look("pressed")
	end, function(_, over)
		look(over and "hover" or "rest")
	end)
	button:SetScript("OnClick", function(self)
		onClick(self)
	end)
	return button
end

--- Enable or disable `widget`. A ledger button draws its own disabled cell (Widgets.repaintButton); any
--- other control fades to Theme.ALPHA.disabled.
function Widgets.setEnabled(widget, enabled)
	if enabled then
		widget:Enable()
	else
		widget:Disable()
	end
	if widget.foreverSixtyFace ~= nil and widget.foreverSixtyStyle ~= nil then
		widget:SetAlpha(1)
		Widgets.repaintButton(widget)
	else
		widget:SetAlpha(enabled and 1 or Theme.ALPHA.disabled)
	end
	return enabled
end

--- A tab on the ledger's tab strip (board 01, the web's TabStrip): the site glyph `glyphName` (optional)
--- and the label in the secondary ink; under the cursor the body ink; the active tab the body ink over the
--- gilt underline (Ledger.ATLAS.controls underline) with the candle glow behind it. The label keeps one
--- weight in every state, so a tab never changes width.
function Widgets.tab(parent, text, onClick, glyphName)
	local S, states = Theme.SIZES, Theme.CONTROL_STATES.tab
	local tab = Theme.createFrame("Button", nil, parent)
	tab:SetSize(S.tabWidth, S.tabHeight)
	local ground = Theme.texture(tab, "BACKGROUND", states.hover)
	ground:SetAllPoints(tab)
	ground:Hide()
	tab.foreverSixtyGround = ground
	local glow = Ledger.glow(tab, "BORDER", S.tabWidth, S.tabHeight, Theme.HEX_ALPHA[states.glow])
	glow:ClearAllPoints()
	glow:SetPoint("BOTTOMLEFT", tab, "BOTTOMLEFT", 0, 0)
	glow:SetPoint("TOPRIGHT", tab, "TOPRIGHT", 0, 0)
	glow:SetTexCoord(0, 1, 1, 0)
	glow:Hide()
	tab.foreverSixtyGlow = glow
	local label = Widgets.label(tab, text, states.label, "highlight")
	tab.foreverSixtyLabel = label
	if glyphName ~= nil then
		local glyph = Theme.glyph(tab, "ARTWORK", glyphName, S.tabGlyph, states.glyph)
		glyph:SetPoint("LEFT", tab, "LEFT", S.tabPad, 0)
		label:SetPoint("LEFT", glyph, "RIGHT", S.tabGlyphGap, 0)
		tab.foreverSixtyGlyph = glyph
	else
		label:SetPoint("CENTER", tab, "CENTER", 0, 0)
	end
	local underline = Theme.newTexture(tab, "OVERLAY", 0)
	Ledger.cell(underline, Ledger.ATLAS.controls, Ledger.ATLAS.controls.cells.underline)
	underline:SetPoint("BOTTOMLEFT", tab, "BOTTOMLEFT", 0, 0)
	underline:SetPoint("BOTTOMRIGHT", tab, "BOTTOMRIGHT", 0, 0)
	underline:SetHeight(S.tabUnderline)
	underline:Hide()
	tab.foreverSixtyUnderline = underline
	tab:SetScript("OnEnter", function(self)
		if not self.foreverSixtyActive then
			Widgets.paintTab(self, states.hoverLabel, states.hover)
		end
	end)
	Theme.pressable(tab, label, function()
		Theme.paint(ground, states.pressed)
		ground:Show()
	end, function(self)
		Widgets.setTabActive(self, self.foreverSixtyActive == true)
	end)
	tab:SetScript("OnLeave", function(self)
		Widgets.setTabActive(self, self.foreverSixtyActive == true)
	end)
	tab:SetScript("OnClick", function(self)
		onClick(self)
	end)
	return tab
end

--- A tab's label (and its glyph, in the glyph ink at rest) in `labelKey`, its ground in `groundKey`
--- (hidden when nil).
function Widgets.paintTab(tab, labelKey, groundKey)
	local states = Theme.CONTROL_STATES.tab
	tab.foreverSixtyLabel:SetTextColor(Theme.rgb(Theme.HEX[labelKey], Theme.HEX_ALPHA[labelKey]))
	if tab.foreverSixtyGlyph ~= nil then
		Theme.tint(tab.foreverSixtyGlyph, labelKey == states.label and states.glyph or labelKey)
	end
	if groundKey ~= nil then
		Theme.paint(tab.foreverSixtyGround, groundKey)
		tab.foreverSixtyGround:Show()
	else
		tab.foreverSixtyGround:Hide()
	end
end

--- The tab's natural width: its glyph, the gap, its label and the padding either side.
function Widgets.tabWidth(tab)
	local S = Theme.SIZES
	local label = type(tab.foreverSixtyLabel.GetStringWidth) == "function" and tab.foreverSixtyLabel:GetStringWidth() or 0
	local glyph = tab.foreverSixtyGlyph ~= nil and S.tabGlyph + S.tabGlyphGap or 0
	return math.ceil(S.tabPad * 2 + glyph + (label or 0))
end

function Widgets.setTabActive(tab, active)
	local states = Theme.CONTROL_STATES.tab
	if active then
		Widgets.paintTab(tab, states.activeLabel, nil)
	else
		Widgets.paintTab(tab, states.label, nil)
	end
	Theme.setShown({ tab.foreverSixtyUnderline, tab.foreverSixtyGlow }, active == true)
	tab.foreverSixtyActive = active
	return active
end

--- A read-only box is one the player copies out of: typing in it puts the
--- value straight back, so a stray keystroke cannot corrupt the export
--- string sitting selected under the cursor.
---
--- The box lives inside a field: a dark inset panel of exactly the size
--- asked for, which clips it. A multi-line edit box grows with its text
--- whatever height it is given, and the first in-game screenshot showed a
--- long export spilling over the labels above and the button below. The
--- field is what a caller positions, shows and hides (Widgets.field).
function Widgets.editBox(parent, width, height, readOnly, singleLine)
	local inset = Theme.SIZES.gap
	local field = Widgets.field9(parent, width, height)
	if type(field.SetClipsChildren) == "function" then
		field:SetClipsChildren(true)
	end
	local box = Theme.createFrame("EditBox", nil, field)
	box:SetPoint("TOPLEFT", field, "TOPLEFT", inset, -inset)
	box:SetSize(width - inset * 2, height - inset * 2)
	box:SetMultiLine(not singleLine)
	-- An edit box is created with auto-focus on and takes the keyboard the
	-- moment it exists. Turning auto-focus off does not give that focus
	-- back, so it is released here: found in game, where opening the window
	-- (which creates this box) left every keybind dead.
	box:SetAutoFocus(false)
	box:ClearFocus()
	box:SetTextColor(Theme.rgb(Theme.HEX.body))
	box.foreverSixtyField = field
	Theme.applyFont(box, "small")
	if readOnly then
		box:SetScript("OnTextChanged", function(self, userInput)
			if userInput and self:GetText() ~= (self.foreverSixtyValue or "") then
				self:SetText(self.foreverSixtyValue or "")
			end
		end)
	end
	Widgets.releaseFocusWhenDone(box)
	return box
end

--- The ledger's inset field (Ledger.ATLAS.controls field, a nine-slice), `width` x `height`, with a 1 px
--- outline in the field's own edge ink (`foreverSixtyBorder`) a caller paints gold for focus.
function Widgets.field9(parent, width, height)
	local atlas = Ledger.ATLAS.controls
	local field = CreateFrame("Frame", nil, parent)
	field:SetSize(width, height)
	local well = Ledger.nine(field, "BACKGROUND", 0, atlas.path, atlas.size, atlas.cells.field, atlas.corner,
		Ledger.SIZES.controlCorner)
	field.foreverSixtyWell = Ledger.placeNine(well, field, 0)
	field.foreverSixtyBorder = Theme.outline(field, Theme.SIZES.border, "border")
	return field
end

--- The panel an edit box sits in: the thing to anchor, show and hide.
function Widgets.field(box)
	return box.foreverSixtyField
end

--- How long after Ctrl+C the box keeps focus: the client copies the
--- selection on the key press, so focus can go a moment later.
Widgets.COPY_FOCUS_RELEASE_SECONDS = 0.2

--- An edit box that holds keyboard focus swallows every keybind: found in
--- game, where opening the window left movement and action bars dead until
--- Escape. A box may hold focus only while the player is copying out of it,
--- so it gives focus back when it is hidden (the tab changed or the window
--- closed), on Escape, on Enter, and shortly after Ctrl+C.
function Widgets.releaseFocusWhenDone(box)
	local function release(self)
		self:ClearFocus()
	end
	box:SetScript("OnHide", release)
	box:SetScript("OnEscapePressed", release)
	box:SetScript("OnEnterPressed", release)
	box:SetScript("OnKeyDown", function(self, key)
		local copying = key == "C" and type(IsControlKeyDown) == "function" and IsControlKeyDown()
		if not copying then
			return
		end
		if type(C_Timer) == "table" and type(C_Timer.After) == "function" then
			C_Timer.After(Widgets.COPY_FOCUS_RELEASE_SECONDS, function()
				release(self)
			end)
		end
	end)
	return box
end

--- Put text in a box without touching keyboard focus. Drawing a tab uses
--- this; only an explicit copy uses selectText.
function Widgets.setText(box, text)
	box.foreverSixtyValue = text
	box:SetText(text)
	-- SetText leaves the cursor at the end, and a single-line box scrolls to
	-- its cursor, so a code longer than the box showed only its tail (found
	-- in game: the Export page's box looked empty of anything recognisable).
	-- The start is the part a player recognises -- "FS1:" -- so show that.
	if type(box.SetCursorPosition) == "function" then
		box:SetCursorPosition(0)
	end
	return text
end

--- Select the text and take focus so Ctrl+C copies it. Only ever called
--- from a click the player made.
function Widgets.selectText(box, text)
	Widgets.setText(box, text)
	box:HighlightText()
	box:SetFocus()
	return text
end

--- Show the game's own item tooltip for whatever `provider` names now.
--- The provider is a closure rather than an id so a recycled list row can
--- change what it is showing without rebinding its scripts.
function Widgets.attachTooltip(frame, provider)
	frame:SetScript("OnEnter", function(self)
		local itemId, link = provider()
		if itemId ~= nil or link ~= nil then
			Theme.showItemTooltip(self, itemId, link)
		end
	end)
	frame:SetScript("OnLeave", function()
		Theme.hideTooltip()
	end)
	return frame
end

--- A page taller than its holder scrolls with the mouse wheel. The
--- holder clips; the content frame inside it moves. Widgets.scrollable
--- returns the content frame to lay out on and a function to call once the
--- content's height is known. No scroll template: the same flat approach
--- as Widgets.list, so the specs cover it.
--- A thin scrollbar at the right edge of `region`, drawn on `parent`
--- and shown only while there is more than fits, so a list or page that
--- fits looks as it always did. `Update(shown, position)` takes the
--- fraction that fits (1 means everything) and how far down the view
--- is (0 to 1). `width` (default Theme.SIZES.scrollbar) and `trackKey` (a Theme.HEX key,
--- default "border") are for a list that needs a wider thumb on a lighter track (the guild
--- tab, L5.1 fix round 1, item 7).
function Widgets.scrollbar(parent, region, inset, width, trackKey, thumbWidth)
	local S = Theme.SIZES
	inset = inset or -S.gap * 2
	width = width or S.scrollbar
	local track = Theme.texture(parent, "ARTWORK", trackKey or "border")
	track:SetWidth(width)
	track:SetPoint("TOPLEFT", region, "TOPRIGHT", inset, 0)
	track:SetPoint("BOTTOMLEFT", region, "BOTTOMRIGHT", inset, 0)
	local thumb = Theme.texture(parent, "OVERLAY", "muted")
	thumb:SetWidth(thumbWidth or width)
	thumb:SetPoint("TOP", track, "TOP", 0, 0)
	local bar = { track = track, thumb = thumb, region = region }
	function bar:Update(shown, position)
		if shown >= 1 then
			self.track:Hide()
			self.thumb:Hide()
			return false
		end
		self.track:Show()
		self.thumb:Show()
		local height = self.region:GetHeight() or 0
		local thumbHeight = math.max(S.scrollbarThumb, height * shown)
		self.thumb:SetHeight(thumbHeight)
		self.thumb:ClearAllPoints()
		self.thumb:SetPoint("TOP", self.track, "TOP", 0, -(height - thumbHeight) * (position or 0))
		return true
	end
	bar:Update(1, 0)
	return bar
end

function Widgets.scrollable(holder)
	local content = CreateFrame("Frame", nil, holder)
	Theme.noteFrame("Scroll content", "a list built")
	content:SetPoint("TOPLEFT", holder, "TOPLEFT", 0, 0)
	content:SetSize(holder:GetWidth(), holder:GetHeight())
	if type(holder.SetClipsChildren) == "function" then
		holder:SetClipsChildren(true)
	end
	local scroll = { holder = holder, content = content, offset = 0, contentHeight = holder:GetHeight() }
	scroll.bar = Widgets.scrollbar(holder, holder)
	function scroll:Range()
		return math.max(0, self.contentHeight - self.holder:GetHeight())
	end
	function scroll:ScrollTo(offset)
		self.offset = math.max(0, math.min(offset, self:Range()))
		self.content:ClearAllPoints()
		self.content:SetPoint("TOPLEFT", self.holder, "TOPLEFT", 0, self.offset)
		local range = self:Range()
		self.bar:Update(self.contentHeight > 0 and self.holder:GetHeight() / self.contentHeight or 1,
			range > 0 and self.offset / range or 0)
		return self.offset
	end
	function scroll:SetContentHeight(height)
		self.contentHeight = height
		self.content:SetHeight(math.max(height, self.holder:GetHeight()))
		return self:ScrollTo(self.offset)
	end
	holder:EnableMouseWheel(true)
	holder:SetScript("OnMouseWheel", function(_, delta)
		scroll:ScrollTo(scroll.offset - delta * Widgets.SCROLL_STEP)
	end)
	-- A holder the client resizes (an anchored canvas) keeps the range true to what shows.
	holder:SetScript("OnSizeChanged", function()
		scroll:SetContentHeight(scroll.contentHeight)
	end)
	return scroll
end

--- Pixels one notch of the wheel moves a scrollable page.
Widgets.SCROLL_STEP = 40

--- The width a switch row `rowWidth` wide wraps its hint at: the row less the switch and a gap either side
--- of it. Pure.
function Widgets.toggleHintWidth(rowWidth)
	local S = Theme.SIZES
	return rowWidth - S.switchWidth - S.gap * 2
end

--- A switch row's height from its measured label and hint (fix round 2, item 3): the gap,
--- the label, the gap, the hint, the one-line rows' bottom pad (Theme.SIZES.settingsRowPad),
--- never under Theme.SIZES.settingsRow; that row where either height is unknown. Pure.
function Widgets.toggleRowHeight(labelHeight, hintHeight)
	local S = Theme.SIZES
	if type(labelHeight) ~= "number" or type(hintHeight) ~= "number" then
		return S.settingsRow
	end
	return math.max(S.settingsRow, S.gap + labelHeight + S.gap + hintHeight + S.settingsRowPad)
end

--- A font string's height as the client measured it, or nil.
local function stringHeight(region)
	if type(region.GetStringHeight) ~= "function" then
		return nil
	end
	local height = region:GetStringHeight()
	return type(height) == "number" and height or nil
end

--- A switch or a check box on the ledger's control atlas (Theme.CONTROL_STATES.toggle).
--- With a `hint`, a Settings row `rowWidth` wide (board 08): the label in body, the muted hint wrapped under
--- it (Widgets.toggleHintWidth), the switch (switchOn / switchOff) at the row's right; the row as tall as its label and
--- hint measure (Widgets.toggleRowHeight) and the whole row the target. Without one, a check box (checkOn /
--- checkOff) left of a small label (Gear's Sources, board 02). The label brightens under the cursor and
--- drops a pixel while held. `onChange` gets the new value.
function Widgets.toggle(parent, text, checked, onChange, hint, rowWidth)
	local S = Theme.SIZES
	local states = Theme.CONTROL_STATES.toggle
	local atlas = Ledger.ATLAS.controls
	local frame = Theme.createFrame("Button", nil, parent)
	local face = Theme.newTexture(frame, "ARTWORK", 0)
	local label = Widgets.label(frame, text, states.label, hint ~= nil and "normal" or "small")
	local toggle = { frame = frame, face = face, label = label, switch = hint ~= nil }
	if hint ~= nil then
		local width = rowWidth or S.buttonWidth
		frame:SetSize(width, S.settingsRow)
		face:SetSize(S.switchWidth, S.switchHeight)
		face:SetPoint("TOPRIGHT", frame, "TOPRIGHT", 0, -S.gap)
		label:SetPoint("TOPLEFT", frame, "TOPLEFT", 0, -S.gap)
		local hintLabel = Widgets.label(frame, hint, states.hint, "normal")
		hintLabel:SetPoint("TOPLEFT", label, "BOTTOMLEFT", 0, -S.gap)
		hintLabel:SetWidth(Widgets.toggleHintWidth(width))
		frame:SetHeight(Widgets.toggleRowHeight(stringHeight(label), stringHeight(hintLabel)))
		toggle.hint = hintLabel
	else
		frame:SetSize(S.buttonWidth, S.rowHeight)
		face:SetSize(S.checkSize, S.checkSize)
		face:SetPoint("LEFT", frame, "LEFT", 0, 0)
		label:SetPoint("LEFT", face, "RIGHT", S.gap, 0)
	end
	local cells = toggle.switch and { on = "switchOn", off = "switchOff" } or { on = "checkOn", off = "checkOff" }
	local function paint(over)
		Ledger.cell(face, atlas, atlas.cells[toggle.checked and cells.on or cells.off])
		label:SetTextColor(Theme.rgb(Theme.HEX[over and states.hoverLabel or states.label]))
	end
	function toggle:SetChecked(value)
		self.checked = value and true or false
		paint(self.over)
		return self.checked
	end
	frame:SetScript("OnEnter", function()
		toggle.over = true
		paint(true)
	end)
	frame:SetScript("OnLeave", function()
		toggle.over = false
		paint(false)
	end)
	Theme.pressable(frame, label, function() end, function(_, over)
		toggle.over = over
		paint(over)
	end)
	frame:SetScript("OnClick", function()
		onChange(toggle:SetChecked(not toggle.checked))
	end)
	toggle:SetChecked(checked)
	return toggle
end

-- Client frames, only ever read (L4.3, shared with the guild tab L5.1) ----------------------
--
-- The 1.60 client taints a frame of its own on any HookScript, CreateTexture or field write
-- (L4.1, L4.3), so the surfaces that sit beside a client frame (the character panel tab, the
-- guild tab) only ask it questions: whether it shows, whether it has been laid out, how tall it
-- is. Each answer goes through pcall: a client frame may refuse a question (a secret value).

--- Whether `frame` answers true to `method` (IsShown, IsVisible); false for anything that is
--- not a frame or cannot answer. Asked, never written.
function Widgets.ask(frame, method)
	if type(frame) ~= "table" or type(frame[method]) ~= "function" then
		return false
	end
	local ok, answer = pcall(frame[method], frame)
	return ok and answer == true
end

--- Whether a frame shows (its own flag).
function Widgets.isShown(frame)
	return Widgets.ask(frame, "IsShown")
end

--- Whether the client has laid `frame` out (L4.3 fix round 2): GetLeft answers a number. A
--- frame that is hidden up its chain or anchored to nothing answers nil, and a frame anchored
--- to it has no position either.
function Widgets.hasRect(frame)
	if type(frame) ~= "table" or type(frame.GetLeft) ~= "function" then
		return false
	end
	local ok, left = pcall(frame.GetLeft, frame)
	return ok and type(left) == "number"
end

--- A client frame something of ours may anchor to: it shows and it has a rect.
function Widgets.placed(frame)
	return Widgets.isShown(frame) and Widgets.hasRect(frame)
end

--- The client global `name` when it is a table, through a guarded lookup; nil otherwise.
function Widgets.clientFrame(name)
	local ok, frame = pcall(function()
		return _G[name]
	end)
	return ok and type(frame) == "table" and frame or nil
end

--- A frame's edge (`method`: "GetRight", "GetTop"), read, or nil where the client cannot say.
function Widgets.frameEdge(frame, method)
	if type(frame) ~= "table" or type(frame[method]) ~= "function" then
		return nil
	end
	local ok, edge = pcall(frame[method], frame)
	return ok and type(edge) == "number" and edge or nil
end

--- The highest of the client globals `<prefix>1..most` that shows with a rect, or nil.
function Widgets.lastPlaced(prefix, most)
	local found
	for index = 1, most do
		local frame = Widgets.clientFrame(prefix .. index)
		if frame ~= nil and Widgets.placed(frame) then
			found = frame
		end
	end
	return found
end

--- Runs `action` for a surface (`owner`: a table with `disabled`, `flyout`, `button`) so a
--- failure never becomes a Lua error on every event: the surface turns itself off until
--- /reload, hides what it drew and says so once in /fs diag (`failedNote`, "%s" the error).
function Widgets.guarded(owner, failedNote, action, ...)
	if owner.disabled then
		return nil
	end
	local ok, result = pcall(action, ...)
	if not ok then
		owner.disabled = true
		for _, key in ipairs({ "flyout", "button" }) do
			local frame = owner[key]
			if frame ~= nil then
				pcall(frame.Hide, frame)
			end
		end
		Theme.note(string.format(failedNote, tostring(result)))
		return nil
	end
	return result
end

--- An edged button's hover hint (L4.3 fix round 3, item 3): `lines()` shown on the
--- client's tooltip at the button's right after its own brighten, hidden after its own
--- leave. On the addon's own button only.
function Widgets.withHint(button, lines)
	local enter, leave = button:GetScript("OnEnter"), button:GetScript("OnLeave")
	button:SetScript("OnEnter", function(self)
		if enter ~= nil then
			enter(self)
		end
		Theme.showLines(self, lines(), "ANCHOR_RIGHT")
	end)
	button:SetScript("OnLeave", function(self)
		if leave ~= nil then
			leave(self)
		end
		Theme.hideTooltip()
	end)
	return button
end

-- Buttons (the dark ledger's enamel and bronze, board 09) ---------------------------------------------
--
-- One button for every surface, in one of five styles (Theme.CONTROL_STATES.button):
--   primary    the oxblood enamel, the frame's one primary action
--   secondary  the bronze, every other action (the default)
--   danger     the blackened iron with the ember label
--   segment    an option of a segmented control (Widgets.tray): bare at rest, the raised cell when chosen
--   tab        a small tab (Gear's Level, Raid-ready): the gilt underline when chosen
-- A primary, secondary or danger button is a three-slice of media/ledger/buttons (rest, hover, pressed and
-- disabled cells); a selected secondary takes the primary's enamel (Widgets.setSelected), so a chosen
-- action reads as the one primary on its frame.

local SLICED = { primary = true, secondary = true, danger = true }

--- The button's look for the cursor: "rest", "hover", "pressed" or "disabled".
local function buttonLook(button, over, held)
	if type(button.IsEnabled) == "function" and not button:IsEnabled() then
		return "disabled"
	end
	return held and "pressed" or over and "hover" or "rest"
end

--- The kind a sliced button draws: a selected secondary is the primary.
local function slicedKind(button)
	local style = button.foreverSixtyStyle
	if style == "secondary" and button.foreverSixtySelected then
		return "primary"
	end
	return style
end

--- Paint `button` for `look` (buttonLook) in its style.
local function paintButton(button, look)
	local states = Theme.CONTROL_STATES.button
	local style = button.foreverSixtyStyle
	local label = button.foreverSixtyLabel
	if SLICED[style] then
		local kind = slicedKind(button)
		Ledger.cutThree(button.foreverSixtyFace, Ledger.ATLAS.buttons.cells[kind][look])
		local ink = look == "disabled" and states.disabledLabel or look == "hover" and states.hoverLabel
			or states.label[kind]
		label:SetTextColor(Theme.rgb(Theme.HEX[ink]))
		return
	end
	local selected = button.foreverSixtySelected == true
	Ledger.showSlice(button.foreverSixtyFace, selected)
	Theme.setShown({ button.foreverSixtyHover }, not selected and (look == "hover" or look == "pressed"))
	local ink = look == "disabled" and states.disabledLabel
		or (selected or look == "hover") and states[style].onLabel or states[style].label
	label:SetTextColor(Theme.rgb(Theme.HEX[ink]))
end

--- The face a style draws on: a three-slice for the sliced kinds, the raised segment nine-slice or the
--- gilt underline for the others (hidden until chosen).
local function buttonFace(button, style)
	local S = Ledger.SIZES
	if SLICED[style] then
		local atlas = Ledger.ATLAS.buttons
		return Ledger.three(button, "BACKGROUND", 0, atlas.path, atlas.size, atlas.cells[style].rest, atlas.cap,
			S.buttonCap)
	end
	local atlas = Ledger.ATLAS.controls
	if style == "segment" then
		local face = Ledger.nine(button, "BACKGROUND", 1, atlas.path, atlas.size, atlas.cells.segment, atlas.corner,
			S.controlCorner)
		return Ledger.placeNine(face, button, 0)
	end
	local underline = Theme.newTexture(button, "ARTWORK", 0)
	Ledger.cell(underline, atlas, atlas.cells.underline)
	underline:SetPoint("BOTTOMLEFT", button, "BOTTOMLEFT", 0, 0)
	underline:SetPoint("BOTTOMRIGHT", button, "BOTTOMRIGHT", 0, 0)
	underline:SetHeight(Theme.SIZES.tabUnderline)
	return { parts = { underline } }
end

--- A ledger button (`style` one of Theme.CONTROL_STATES.button's styles, secondary by default),
--- Theme.SIZES.clientButtonHeight tall, the label centred and dropping a pixel while held. The click runs
--- only while the button is enabled. `name` (optional) names the frame for a /run probe.
function Widgets.button(parent, text, onClick, style, name)
	style = style or "secondary"
	if Theme.CONTROL_STATES.button.label[style] == nil and Theme.CONTROL_STATES.button[style] == nil then
		error("Widgets.button: unknown style " .. tostring(style))
	end
	local button = Theme.createFrame("Button", name, parent)
	button:SetHeight(Theme.SIZES.clientButtonHeight)
	button.foreverSixtyStyle = style
	button.foreverSixtyFace = buttonFace(button, style)
	if not SLICED[style] then
		local hover = Theme.texture(button, "BACKGROUND", Theme.CONTROL_STATES.button[style].hover)
		hover:SetAllPoints(button)
		hover:Hide()
		button.foreverSixtyHover = hover
	end
	local label = Widgets.label(button, text or "", "body", "highlight")
	label:SetJustifyH("CENTER")
	label:SetPoint("CENTER", button, "CENTER", 0, 0)
	button.foreverSixtyLabel = label
	button.SetText = function(self, value)
		self.foreverSixtyLabel:SetText(value or "")
	end
	button.GetText = function(self)
		return self.foreverSixtyLabel:GetText()
	end
	button:SetScript("OnEnter", function(self)
		self.foreverSixtyOver = true
		paintButton(self, buttonLook(self, true, false))
	end)
	button:SetScript("OnLeave", function(self)
		self.foreverSixtyOver = false
		paintButton(self, buttonLook(self, false, false))
	end)
	Theme.pressable(button, label, function(self)
		paintButton(self, buttonLook(self, true, true))
	end, function(self, over)
		self.foreverSixtyOver = over
		paintButton(self, buttonLook(self, over, false))
	end)
	button:SetScript("OnClick", function(self, ...)
		if self:IsEnabled() then
			onClick(self, ...)
		end
	end)
	Widgets.setSelected(button, false)
	return button
end

--- The addon's everyday button: a secondary ledger button (Widgets.button).
function Widgets.clientButton(parent, text, onClick, style)
	return Widgets.button(parent, text, onClick, style or "secondary")
end

--- A button's chosen look: the raised option (segment), the gilt underline (tab) or the enamel (a
--- secondary turned primary). Returns `selected`.
function Widgets.setSelected(button, selected)
	button.foreverSixtySelected = selected == true
	if button.foreverSixtyFace ~= nil then
		paintButton(button, buttonLook(button, button.foreverSixtyOver == true, false))
	end
	return button.foreverSixtySelected
end

--- A button repainted after its enabled state changed (Widgets.setEnabled calls it).
function Widgets.repaintButton(button)
	if button.foreverSixtyFace ~= nil then
		paintButton(button, buttonLook(button, button.foreverSixtyOver == true, false))
	end
	return button
end

--- The tray a segmented control's options sit in (board 05's answers): the inset nine-slice, `width` x
--- `height`. Lay segment buttons (Widgets.button style "segment") inside it, Theme.SIZES.trayPad in.
function Widgets.tray(parent, width, height)
	local atlas = Ledger.ATLAS.controls
	local tray = CreateFrame("Frame", nil, parent)
	tray:SetSize(width, height)
	local well = Ledger.nine(tray, "BACKGROUND", 0, atlas.path, atlas.size, atlas.cells.tray, atlas.corner,
		Ledger.SIZES.controlCorner)
	tray.foreverSixtyWell = Ledger.placeNine(well, tray, 0)
	return tray
end

--- A button's label made whole for `text`: on its own button's centre, shown, in its style's ink, and
--- any held press forgotten (Theme.pressable). A pooled button (the panel's) runs it on every draw,
--- so a role it had before (a press held across a redraw, a hidden label) can never carry over.
function Widgets.resetButtonLabel(button, text)
	local label = button.foreverSixtyLabel
	button.foreverSixtyResting = nil
	label:ClearAllPoints()
	label:SetPoint("CENTER", button, "CENTER", 0, 0)
	label:SetText(text or "")
	label:Show()
	Widgets.repaintButton(button)
	return button
end

--- A client button sized to its label: `padding` (14 by default) past the text, never under `least`
--- (36 by default).
function Widgets.fitButton(button, least, padding)
	local label = button.foreverSixtyLabel
	local width = label ~= nil and label:GetStringWidth() or nil
	button:SetWidth(math.max(least or 36, math.ceil(type(width) == "number" and width or 30) + (padding or 14)))
	return button
end

ns.Widgets = Widgets
return Widgets
