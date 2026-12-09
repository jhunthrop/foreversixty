-- addon/tools/render/scenarios/09-states.lua
-- Board 09: every control state the addon's own widgets draw, built from Widgets.lua on a bare sheet,
-- then the window's empty states (no companion inbox, no Data addon). Hover and pressed are the
-- widgets' own OnEnter and OnMouseDown scripts run by hand; focus has no API of its own yet, so it is
-- not drawn (scenarios/NOTES.md). A widget the skin does not offer is skipped and named in the notes.
local V = require("velisandre")

local SHEET = { width = 860, height = 420, x = 40, y = -40 }
local COLUMN, ROW = 150, 56
local LOOKS = { "rest", "hover", "pressed", "disabled" }

--- Runs `script` on `frame` as the client would, when the frame has one.
local function fire(frame, script, ...)
	local handler = type(frame.GetScript) == "function" and frame:GetScript(script) or nil
	if handler ~= nil then
		handler(frame, ...)
	end
end

--- Puts `frame` in `look`: the cursor over it, the button held, or disabled.
local function setLook(Widgets, frame, look)
	if look == "hover" or look == "pressed" then
		fire(frame, "OnEnter")
	end
	if look == "pressed" then
		fire(frame, "OnMouseDown", "LeftButton")
	end
	if look == "disabled" then
		Widgets.setEnabled(frame, false)
	end
end

--- A row label in the sheet's corner ink.
local function caption(sheet, text, x, y)
	local label = sheet:CreateFontString(nil, "OVERLAY", "GameFontNormalSmall")
	label:SetPoint("TOPLEFT", sheet, "TOPLEFT", x, y + 16)
	label:SetText(text)
	label:SetTextColor(0.62, 0.56, 0.48, 1)
	return label
end

--- Every builder in turn; a failure is noted and the rest still draw.
local function build(ns, sheet)
	local Widgets, notes = ns.Widgets, {}
	local function try(what, action)
		local ok, failure = pcall(action)
		if not ok then
			notes[#notes + 1] = what .. ": " .. tostring(failure)
		end
	end
	for row, style in ipairs({ "primary", "secondary", "danger" }) do
		for column, look in ipairs(LOOKS) do
			try(style .. " " .. look, function()
				local x, y = 20 + (column - 1) * COLUMN, -30 - (row - 1) * ROW
				local button = Widgets.button(sheet, row == 1 and "Send to guild" or "Follow", function() end, style)
				button:SetWidth(130)
				button:SetPoint("TOPLEFT", sheet, "TOPLEFT", x, y)
				caption(sheet, style .. ", " .. look, x, y)
				setLook(Widgets, button, look)
			end)
		end
	end
	local y = -30 - 3 * ROW
	try("close buttons", function()
		for column, look in ipairs({ "rest", "hover", "pressed" }) do
			local close = Widgets.closeButton(sheet, function() end)
			close:ClearAllPoints()
			close:SetPoint("TOPLEFT", sheet, "TOPLEFT", 20 + (column - 1) * 70, y)
			caption(sheet, look, 20 + (column - 1) * 70, y)
			setLook(Widgets, close, look)
		end
	end)
	try("tabs", function()
		local x = 240
		for index, name in ipairs({ "Me", "Builds", "Rotation", "Gear" }) do
			local tab = Widgets.tab(sheet, name, function() end)
			tab:SetPoint("TOPLEFT", sheet, "TOPLEFT", x, y)
			Widgets.setTabActive(tab, index == 1)
			if index == 2 then
				fire(tab, "OnEnter")
			end
			x = x + Widgets.tabWidth(tab) + 4
		end
		caption(sheet, "tabs: on, hover, rest, rest", 240, y)
	end)
	y = y - ROW
	try("segmented", function()
		local tray = Widgets.tray(sheet, 330, 30)
		tray:SetPoint("TOPLEFT", sheet, "TOPLEFT", 20, y)
		caption(sheet, "segmented: on, hover, pressed, rest", 20, y)
		for index, name in ipairs({ "Going", "Late", "Bench", "Maybe" }) do
			local option = Widgets.button(tray, name, function() end, "segment")
			option:SetWidth(78)
			option:SetPoint("TOPLEFT", tray, "TOPLEFT", 4 + (index - 1) * 81, -3)
			Widgets.setSelected(option, index == 1)
			setLook(Widgets, option, ({ "rest", "hover", "pressed", "rest" })[index])
		end
	end)
	try("fields", function()
		for index, text in ipairs({ "", "FS1:70938:hunter" }) do
			local box = Widgets.editBox(sheet, 200, 26, false, true)
			Widgets.field(box):SetPoint("TOPLEFT", sheet, "TOPLEFT", 380 + (index - 1) * 220, y - 20)
			Widgets.setText(box, text)
			caption(sheet, index == 1 and "field, empty" or "field, filled", 380 + (index - 1) * 220, y)
		end
	end)
	y = y - ROW
	try("toggles", function()
		-- { label, checked, hint (a switch row; none: a check box), disabled }
		local toggles = { { "Switch off", false, "off" }, { "Switch on", true, "on" }, { "Check off", false },
			{ "Check on", true }, { "Check disabled", true, nil, true } }
		for index, entry in ipairs(toggles) do
			local toggle = Widgets.toggle(sheet, entry[1], entry[2], function() end, entry[3], entry[3] and 240 or nil)
			-- A toggle is a frame, or (the ledger skin) a table holding one in `frame`.
			local frame = type(toggle.SetPoint) == "function" and toggle or toggle.frame
			local column = index <= 2 and (index - 1) * 260 or 520 + (index - 3) * 110
			frame:SetPoint("TOPLEFT", sheet, "TOPLEFT", 20 + column, y)
			if entry[4] then
				Widgets.setEnabled(frame, false)
			end
		end
	end)
	return notes
end

--- The sheet the controls sit on: a plain dark ground, so only the widgets carry the skin.
local function sheetOn(parent)
	local sheet = CreateFrame("Frame", nil, parent)
	sheet:SetSize(SHEET.width, SHEET.height)
	sheet:SetPoint("TOPLEFT", parent, "TOPLEFT", SHEET.x, SHEET.y)
	local ground = sheet:CreateTexture(nil, "BACKGROUND")
	ground:SetAllPoints(sheet)
	ground:SetColorTexture(0.09, 0.07, 0.05, 1)
	return sheet
end

return {
	title = "Every state",
	shots = {
		{
			name = "controls",
			label = "Buttons, close, tabs, segmented, fields, toggles",
			setup = V.setup(),
			run = function(ns)
				-- The first login opens the window on Set up (Onboarding); this shot shows the sheet alone.
				if ns.Hub.frame ~= nil then
					ns.Hub.frame:Hide()
				end
				local sheet = sheetOn(UIParent)
				local notes = build(ns, sheet)
				for _, note in ipairs(notes) do
					io.stderr:write("render: 09-states: ", note, "\n")
				end
				return { frames = { sheet }, notes = notes }
			end,
		},
		{
			name = "empty",
			label = "Me with no companion and no Data addon",
			setup = V.setup({ inbox = false, ratings = false }),
			run = function(ns)
				return { frames = { V.openHub(ns, nil, "me") } }
			end,
		},
	},
}
