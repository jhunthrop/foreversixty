-- addon/tools/render/scenarios/02-gear.lua
-- Board 02-gear: Window, Gear tab.
local V = require("velisandre")

return {
	title = "Window, Gear tab",
	shots = {
		{
			name = "gear",
			setup = V.setup(),
			run = function(ns, state)
				return { frames = { V.openHub(ns, state, "gear") } }
			end,
		},
	},
}
