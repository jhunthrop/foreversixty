-- addon/ForeverSixty/surfaces/CopyBoxFrame.lua
-- The copy box on the Me tab (raid first, Task A2): drawn in the tab's right column in place of its own
-- sections while CopyBox.open has it open, with the tab's own text kit. The heading and its explanation, the
-- read-only box holding the export or a link's page (selected for Ctrl+C), the status line under it, then
-- the export's facts. Escape goes back to the Me tab. Only a real Ctrl+C in the focused, wholly selected
-- box claims a copy (CopyBox.copyKey).
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local L = ns.L or require("Locale")
local Theme = ns.Theme or require("Theme")
local Widgets = ns.Widgets or require("Widgets")
local Export = ns.Export or require("Export")
local Context = ns.Context or require("Context")
local HubDraw = ns.HubDraw or require("HubDraw")
local CopyBox = ns.CopyBox or require("CopyBox")

local CopyBoxFrame = {}

-- The box --------------------------------------------------------------------

--- Whole lines of the export the box shows before the rest scrolls.
CopyBoxFrame.LINES = 2
--- Pixel gaps: under the box before the status line, and between the facts under it.
CopyBoxFrame.LAYOUT = { statusGap = 6, factGap = 2 }
--- A zero-width space after every "," ":" "|" "=" of the display, where the client cannot wrap a run of
--- characters itself (never in the box Ctrl+C copies from).
CopyBoxFrame.BREAK = "\226\128\139"

--- The export with a break point after every "," ":" "|" "=", for the display only.
function CopyBoxFrame.breakable(text)
	return (text:gsub("([,:|=])", "%1" .. CopyBoxFrame.BREAK))
end

--- Run `action` on `script` after whatever the frame already runs there (Widgets' own focus release).
local function chain(frame, script, action)
	local previous = frame:GetScript(script)
	frame:SetScript(script, function(...)
		if previous ~= nil then
			previous(...)
		end
		action(...)
	end)
end

local function setMaxLines(region, lines)
	if type(region.SetMaxLines) == "function" then
		region:SetMaxLines(lines)
	end
end

local function paintEdges(edges, hexKey)
	for _, edge in ipairs(edges or {}) do
		Theme.paint(edge, hexKey)
	end
end

local function stack(region, content, y, height)
	region:ClearAllPoints()
	region:SetPoint("TOPLEFT", content, "TOPLEFT", 0, -y)
	region:Show()
	return y + height
end

--- One line's height and each further line's advance in the kit's text, measured once on the client
--- ("Ag", then "Ag" twice), so the box is sized in whole lines and never shows a next line's glyph tops.
local function lineMetrics(parts)
	if parts.lineFirst == nil then
		local probe = parts.kit.text(parts.content, "body")
		local function measured(value)
			probe:SetText(value)
			local height = type(probe.GetStringHeight) == "function" and probe:GetStringHeight() or nil
			return type(height) == "number" and height > 0 and height or nil
		end
		local one, two = measured("Ag"), measured("Ag" .. string.char(10) .. "Ag")
		probe:Hide()
		local first = one or HubDraw.LAYOUT.line
		parts.lineFirst = first
		parts.lineAdvance = (two ~= nil and two > first) and (two - first) or first
	end
	return parts.lineFirst, parts.lineAdvance
end

--- The read-only box in a field: the field (the border), a clip of whole lines inside it, the box in the clip.
local function boxInField(parent, width)
	local S = Theme.SIZES
	local box = Widgets.editBox(parent, width, S.dialogLine, true, false)
	local field = Widgets.field(box)
	local clip = Theme.createFrame("Frame", nil, field)
	clip:SetPoint("TOPLEFT", field, "TOPLEFT", S.gap * 2, -S.gap)
	clip:SetWidth(width - S.gap * 4)
	if type(clip.SetClipsChildren) == "function" then
		clip:SetClipsChildren(true)
	end
	box:SetParent(clip)
	box:ClearAllPoints()
	box:SetPoint("TOPLEFT", clip, "TOPLEFT", 0, 0)
	box:SetWidth(width - S.gap * 4)
	return box, field, clip
end

--- Show or hide the selection ground behind the code, as the box's selection stands.
local function paintSelection()
	local parts = CopyBoxFrame.parts
	if parts == nil then
		return
	end
	Theme.setShown({ parts.selection }, CopyBoxFrame.selected == true and CopyBoxFrame.exportCode ~= nil)
end

--- The box's keys and mouse: Escape steps back (Hub.escape), Enter selects the code again, and only a
--- real Ctrl+C in the focused, wholly selected box claims a copy. Its own key handler, not chained: Widgets'
--- release after Ctrl+C would drop the keyboard and the selection, so a second Ctrl+C copies again.
local function wireBox(parts)
	local box, field = parts.box, parts.field
	box:SetScript("OnEscapePressed", function()
		local Hub = ns.Hub or require("Hub")
		Hub.escape()
	end)
	box:SetScript("OnEnterPressed", function()
		CopyBoxFrame.copy()
	end)
	box:SetScript("OnKeyDown", function(self, key)
		local control = type(IsControlKeyDown) == "function" and IsControlKeyDown() == true
		local focused = type(self.HasFocus) == "function" and self:HasFocus() == true
		if control and key == "A" then
			CopyBoxFrame.selected = true
		elseif CopyBox.copyKey(key, control, focused, CopyBoxFrame.selected == true) then
			CopyBoxFrame.copiedAt = CopyBox.wallNow()
			if CopyBoxFrame.redraw ~= nil then
				CopyBoxFrame.redraw()
			end
		end
	end)
	chain(box, "OnMouseDown", function()
		-- The press places the cursor: the code is no longer all selected...
		CopyBoxFrame.selected = false
		paintSelection()
		CopyBoxFrame.paintStatus()
	end)
	chain(box, "OnMouseUp", function()
		-- ...and the click ends selecting it all again, for Ctrl+C.
		CopyBoxFrame.copy()
	end)
	chain(box, "OnEditFocusGained", function()
		paintEdges(field.foreverSixtyBorder, "gold")
	end)
	chain(box, "OnEditFocusLost", function()
		CopyBoxFrame.selected = false
		paintSelection()
		CopyBoxFrame.paintStatus()
		paintEdges(field.foreverSixtyBorder, "border")
	end)
	parts.clip:EnableMouseWheel(true)
	parts.clip:SetScript("OnMouseWheel", function(_, delta)
		CopyBoxFrame.scroll(-delta)
	end)
end

--- The box's regions, once, on `content` (the Me tab's right column), `width` wide. `kit` is the tab's
--- own { text(parent, hexKey, width), fit(region, raw, width), textHeight(region) }, so the section reads
--- as the tab's: the heading and its explanation, the box (CopyBoxFrame.LINES whole lines, the rest scrolls),
--- the status line under it, then the export's facts. The parts.
function CopyBoxFrame.build(content, width, kit)
	local S = Theme.SIZES
	local parts = { content = content, width = width, kit = kit }
	parts.section = HubDraw.buildSection(content, width, { text = kit.text }, L.windowToSite, L.windowToSiteWhat)
	parts.lead = kit.text(content, "body", width)
	setMaxLines(parts.lead, 2)
	parts.box, parts.field, parts.clip = boxInField(content, width)
	-- The box holds the exact code and takes Ctrl+C, unseen; what the player reads is the display over it,
	-- which wraps a run of characters with no spaces (an edit box wraps only at spaces).
	parts.box:SetAlpha(0)
	if type(parts.box.SetHighlightColor) == "function" then
		parts.box:SetHighlightColor(Theme.rgb(Theme.HEX.shadow, 0))
	end
	parts.over = Theme.createFrame("Frame", nil, parts.clip)
	parts.over:SetAllPoints(parts.clip)
	if type(parts.box.GetFrameLevel) == "function" and type(parts.over.SetFrameLevel) == "function" then
		parts.over:SetFrameLevel((parts.box:GetFrameLevel() or 0) + 2)
	end
	parts.display = kit.text(parts.over, "muted", width - S.gap * 4 - S.scrollbar - S.gap * 1.5)
	parts.display:SetPoint("TOPLEFT", parts.clip, "TOPLEFT", 0, 0)
	if type(parts.display.SetWordWrap) == "function" then
		parts.display:SetWordWrap(true)
	end
	parts.wrapsRuns = type(parts.display.SetNonSpaceWrap) == "function"
	if parts.wrapsRuns then
		parts.display:SetNonSpaceWrap(true)
	end
	parts.selection = Theme.texture(parts.over, "BACKGROUND", "hover")
	parts.selection:SetAllPoints(parts.display)
	parts.selection:Hide()
	parts.bar = Widgets.scrollbar(parts.field, parts.field, -(S.scrollbar + S.gap / 2))
	parts.facts = {}
	for index, key in ipairs({ "summary", "seen", "sim", "simNext", "companion1", "companion2", "companion3" }) do
		parts.facts[index] = { key = key, region = kit.text(content, "muted", width) }
	end
	setMaxLines(parts.facts[1].region, 2)
	setMaxLines(parts.facts[2].region, 2)
	parts.summary, parts.seen, parts.sim, parts.simNext =
		parts.facts[1].region, parts.facts[2].region, parts.facts[3].region, parts.facts[4].region
	wireBox(parts)
	CopyBoxFrame.parts = parts
	CopyBoxFrame.hide()
	return parts
end

--- Every region of the box off the column (Me drawing its own sections), the keyboard given back.
function CopyBoxFrame.hide()
	local parts = CopyBoxFrame.parts
	if parts == nil then
		return
	end
	parts.box:ClearFocus()
	parts.section.heading:Hide()
	parts.section.note:Hide()
	if parts.section.what ~= nil then
		parts.section.what:Hide()
	end
	parts.field:Hide()
	parts.lead:Hide()
	for _, fact in ipairs(parts.facts) do
		fact.region:Hide()
	end
end

--- The copy box leaving the screen (Escape, another tab, the window hiding): the keyboard given back,
--- a copy claim and a link ended.
function CopyBoxFrame.release()
	CopyBoxFrame.hide()
	CopyBoxFrame.copiedAt, CopyBoxFrame.link, CopyBoxFrame.selected = nil, nil, false
end

--- Scroll the code by `lines` whole lines inside its field, and move the thumb. The offset.
function CopyBoxFrame.scroll(lines)
	local parts = CopyBoxFrame.parts
	if parts == nil or parts.lines == nil then
		return 0
	end
	local _, advance = lineMetrics(parts)
	local range = math.max(0, parts.lines.total - parts.lines.visible)
	CopyBoxFrame.offset = math.max(0, math.min(range, (CopyBoxFrame.offset or 0) + lines))
	parts.display:ClearAllPoints()
	parts.display:SetPoint("TOPLEFT", parts.clip, "TOPLEFT", 0, CopyBoxFrame.offset * advance)
	parts.bar:Update(parts.lines.visible / parts.lines.total, range > 0 and CopyBoxFrame.offset / range or 0)
	return CopyBoxFrame.offset
end

--- Whether the item tooltip and the chip score by the companion's sim weights now, and the weights' time.
local function simWeightsInUse()
	local tooltip = ns.ItemTooltip or package.loaded["ItemTooltip"]
	local current = type(tooltip) == "table" and tooltip.current or nil
	if type(current) == "table" and current.tag == "sim" then
		return true, current.generatedAt
	end
	return false
end

--- Whether the newest sim result for this character says it failed (the API sends `failed`).
local function simFailed()
	local ok, found = pcall(Context.messages, ForeverSixtyInbox, Export.characterKey(), "sim_result")
	local newest = ok and type(found) == "table" and found[1] or nil
	return type(newest) == "table" and newest.failed ~= nil and newest.failed ~= false
end

--- The chip's line now while something waits (the most urgent thing), or nil.
local function chipLine()
	local Chip = ns.Chip or package.loaded["Chip"]
	local current = type(Chip) == "table" and Chip.current or nil
	local text = type(current) == "table" and current.opens ~= nil and current.line or nil
	return type(text) == "string" and text ~= "" and text or nil
end

local function outboxName()
	local ok, name = pcall(Export.outboxCharacter)
	return ok and name or nil
end

--- The model for now (CopyBox.copyModel): the character's export (guarded: a client answer the export
--- cannot encode must never leave the box half drawn), or the open link's page.
function CopyBoxFrame.currentModel()
	if CopyBoxFrame.link ~= nil then
		local model = CopyBox.copyModel({ link = CopyBoxFrame.link, copiedAt = CopyBoxFrame.copiedAt,
			clock = CopyBox.liveClock() })
		CopyBoxFrame.exportCode = model.text
		return model
	end
	local ran, code, reason = pcall(Export.string, CopyBoxFrame.data or ns.Data)
	if not ran then
		code, reason = nil, nil
	end
	CopyBoxFrame.exportCode = code
	local simInUse, simGeneratedAt = simWeightsInUse()
	return CopyBox.copyModel({
		code = code, reason = reason, copiedAt = CopyBoxFrame.copiedAt,
		ack = Context.messages(ForeverSixtyInbox, Export.characterKey(), "ack")[1],
		savedAt = CopyBox.savedAtFor(ForeverSixtyDB, outboxName()), clock = CopyBox.liveClock(),
		simInUse = simInUse, simGeneratedAt = simGeneratedAt, nextStep = chipLine(), simFailed = simFailed(),
	})
end

--- The box and its field at `y`, holding `model`'s code; `select` true selects it with the keyboard.
--- The y under the field, or `y` when there is nothing to copy.
local function drawBox(parts, model, select, y)
	local first, advance = lineMetrics(parts)
	if model.text == "" then
		parts.field:Hide()
		Widgets.setText(parts.box, "")
		CopyBoxFrame.selected = false
		return y
	end
	parts.display:SetText(parts.wrapsRuns and model.text or CopyBoxFrame.breakable(model.text))
	parts.display:SetTextColor(Theme.rgb(Theme.HEX[model.textHex]))
	parts.lines = CopyBox.boxLines(parts.kit.textHeight(parts.display), first, advance,
		first + (CopyBoxFrame.LINES - 1) * advance)
	local S, height = Theme.SIZES, parts.lines.height
	parts.clip:SetHeight(height)
	parts.box:SetHeight(first + (parts.lines.total - 1) * advance)
	parts.field:SetHeight(height + S.gap * 2)
	y = stack(parts.field, parts.content, y, height + S.gap * 2) + CopyBoxFrame.LAYOUT.statusGap
	if select == true and model.selected then
		CopyBoxFrame.offset = 0
		Widgets.selectText(parts.box, model.text)
		CopyBoxFrame.selected = true
	elseif parts.box.foreverSixtyValue ~= model.text then
		CopyBoxFrame.offset = 0
		Widgets.setText(parts.box, model.text)
		CopyBoxFrame.selected = false
	end
	CopyBoxFrame.scroll(0)
	return y
end

--- Draw the box at `y` on its column: the heading and its explanation, the box, the status line (the room
--- of its taller state, so a click never moves the facts), then the export's facts. `select` true selects
--- the code and gives the box the keyboard. The y under it.
function CopyBoxFrame.draw(select, y)
	local parts = CopyBoxFrame.parts
	if parts == nil then
		return y or 0
	end
	local kit, content, width = parts.kit, parts.content, parts.width
	local model = CopyBoxFrame.currentModel()
	y = HubDraw.drawSection(parts.section, content, width, y or 0, nil, kit.fit, kit.textHeight)
	y = drawBox(parts, model, select, y)
	paintSelection()
	CopyBoxFrame.modelNow = model
	local tallest = 0
	for _, selected in ipairs({ true, false }) do
		parts.lead:SetText(CopyBox.copyStatus(model, selected).text)
		tallest = math.max(tallest, kit.textHeight(parts.lead))
	end
	CopyBoxFrame.paintStatus()
	y = stack(parts.lead, content, y, tallest)
	local values = { model.summary, model.seen, model.sim, model.simNext }
	for index = 1, 3 do
		values[4 + index] = model.companion ~= nil and model.companion[index] or nil
	end
	for index, fact in ipairs(parts.facts) do
		if values[index] ~= nil then
			fact.region:SetText(values[index])
			y = stack(fact.region, content, y + CopyBoxFrame.LAYOUT.factGap, kit.textHeight(fact.region))
		else
			fact.region:Hide()
		end
	end
	return y
end

--- The status line for the selection now (CopyBox.copyStatus over the last model).
function CopyBoxFrame.paintStatus()
	local parts, model = CopyBoxFrame.parts, CopyBoxFrame.modelNow
	if parts == nil or model == nil then
		return nil
	end
	local lead = CopyBox.copyStatus(model, CopyBoxFrame.selected == true)
	parts.lead:SetText(lead.text)
	parts.lead:SetTextColor(Theme.rgb(Theme.HEX[lead.hexKey]))
	return lead
end

--- Select the code again for Ctrl+C, with the keyboard (a click in the box, Enter, the deferred
--- refocus). It claims nothing itself. The code, or nil with nothing to copy.
function CopyBoxFrame.copy()
	local parts = CopyBoxFrame.parts
	if CopyBoxFrame.exportCode == nil or parts == nil then
		return nil
	end
	Widgets.selectText(parts.box, CopyBoxFrame.exportCode)
	CopyBoxFrame.selected = true
	paintSelection()
	CopyBoxFrame.paintStatus()
	return CopyBoxFrame.exportCode
end

ns.CopyBoxFrame = CopyBoxFrame
return CopyBoxFrame
