-- addon/tools/render/scenarios/04-rotation.lua
-- Board 04-rotation: Window, Rotation tab.
local V = require("velisandre")

return {
	title = "Window, Rotation tab",
	shots = {
		{
			name = "rotation",
			setup = V.setup(),
			run = function(ns, state)
				return { frames = { V.openHub(ns, state, "rotation") } }
			end,
		},
	},
}
