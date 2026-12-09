-- addon/tools/render/scenarios/01b-me-setup.lua
-- Board 01b: the first open of a tour version. No companion yet (no inbox), the spec picked from the
-- Builds tab, and the worn bow hovered: the client's item tooltip with the addon's lines added.
local V = require("velisandre")
local World = require("world")

return {
	title = "Window, Me tab on the first open",
	shots = {
		{
			name = "me-setup",
			setup = V.setup({ inbox = false }),
			run = function(ns, state)
				V.followBeastMastery(ns, state)
				ns.Onboarding.open()
				local frame = ns.Hub.frame
				local link = World.link(V.ITEMS.eaglehorn)
				GameTooltip:SetOwner(frame, "ANCHOR_NONE")
				GameTooltip:SetPoint("TOPRIGHT", frame, "BOTTOMRIGHT", -24, 330)
				GameTooltip:SetHyperlink(link)
				ns.ItemTooltip.onTooltip(GameTooltip, link)
				GameTooltip:Show()
				return { frames = { frame } }
			end,
		},
	},
}
