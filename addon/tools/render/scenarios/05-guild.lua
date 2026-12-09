-- addon/tools/render/scenarios/05-guild.lua
-- Board 05-guild: Window, Guild tab.
local V = require("velisandre")

return {
	title = "Window, Guild tab",
	shots = {
		{
			name = "guild",
			setup = V.setup(),
			run = function(ns, state)
				return { frames = { V.openHub(ns, state, "guild") } }
			end,
		},
	},
}
