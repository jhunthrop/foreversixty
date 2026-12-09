-- addon/tools/render/scenarios/03-builds.lua
-- Board 03-builds: Window, Builds tab.
local V = require("velisandre")

return {
	title = "Window, Builds tab",
	shots = {
		{
			name = "builds",
			setup = V.setup(),
			run = function(ns, state)
				return { frames = { V.openHub(ns, state, "builds") } }
			end,
		},
	},
}
