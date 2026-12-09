-- addon/tools/render/scenarios/06-officer.lua
-- Board 06-officer: Window, Officer tab, roster.
local V = require("velisandre")

return {
	title = "Window, Officer tab, roster",
	shots = {
		{
			name = "officer",
			setup = V.setup({ officer = true }),
			run = function(ns, state)
				return { frames = { V.openHub(ns, state, "officer") } }
			end,
		},
	},
}
