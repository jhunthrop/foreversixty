-- addon/tools/render/scenarios/08-settings.lua
-- Board 08: the addon's canvas in the client's Settings. The client sizes and shows the canvas; here it
-- is placed at the size the Settings window gives an addon page and shown, so its OnShow builds it.
local V = require("velisandre")

--- The room the client's Settings window gives an addon canvas.
local CANVAS = { width = 680, height = 640 }

return {
	title = "Settings",
	shots = {
		{
			name = "settings",
			setup = V.setup(),
			run = function(ns)
				-- The first login opens the window on Set up (Onboarding); the Settings board shows the canvas alone.
				if ns.Hub.frame ~= nil then
					ns.Hub.frame:Hide()
				end
				local panel = assert(ns.SettingsPage.panel, "the Settings canvas was not registered at login")
				panel:SetSize(CANVAS.width, CANVAS.height)
				panel:SetPoint("TOPLEFT", UIParent, "TOPLEFT", 40, -40)
				panel:Show()
				local onShow = panel:GetScript("OnShow")
				if onShow ~= nil then
					onShow(panel)
				end
				return { frames = { panel } }
			end,
		},
	},
}
