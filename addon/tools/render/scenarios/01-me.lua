-- addon/tools/render/scenarios/01-me.lua
-- Board 01: the window on Me (Forever Score, Last raid, Right now, Your sim).
local V = require("velisandre")

return {
	title = "Window, Me tab",
	shots = {
		{
			name = "me",
			setup = V.setup(),
			run = function(ns, state)
				return { frames = { V.openHub(ns, state, "me") } }
			end,
		},
	},
}
