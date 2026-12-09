-- addon/tools/render/dump.lua
-- Runs one scenario (scenarios/<board>.lua) on the stand-in client and writes what each of its shots
-- would draw as JSON for render.mjs. Run from addon/ with busted's Lua (run.sh does):
--   lua5.4 tools/render/dump.lua tools/render/scenarios/01-me.lua out/01-me.json
-- A scenario returns { title = ..., shots = { { name = ..., label = ..., setup = <Boot.install's table>,
-- run = function(ns, state, Boot) ... return { frames = { frame, ... }, pad = px } end }, ... } }: each shot
-- gets a fresh client, the addon loaded and logged in, then `run` opens what the board shows and names the
-- frames the picture is cut to (a shown GameTooltip is always drawn).
local ADDON = os.getenv("FS_ADDON_DIR") or "ForeverSixty"
package.path = ADDON .. "/?.lua;" .. ADDON .. "/surfaces/?.lua;tests/?.lua;tools/render/lib/?.lua;"
	.. "tools/render/scenarios/?.lua;" .. package.path
local json = require("dkjson")
local Boot = require("boot")
local Snapshot = require("snapshot")

local scenarioPath, outPath = arg[1], arg[2]
assert(scenarioPath and outPath, "usage: lua5.4 tools/render/dump.lua <scenario.lua> <out.json>")
local scenario = dofile(scenarioPath)

local shots = {}
local failed = false
for _, shot in ipairs(scenario.shots) do
	local ok, result = xpcall(function()
		local state = Boot.install(shot.setup or {})
		local ns = Boot.load()
		if shot.beforeLogin ~= nil then
			shot.beforeLogin(ns, state, Boot)
		end
		Boot.login(state)
		local crop = shot.run(ns, state, Boot) or {}
		Boot.settle(state)
		local entries = Snapshot.take(crop.frames)
		-- The frames the picture is cut to, matched by identity before the entries lose it.
		local wanted = {}
		for _, frame in ipairs(crop.frames or {}) do
			if type(frame) == "table" and type(frame.calls) == "table" then
				wanted[frame.calls] = true
			end
		end
		local ids = Snapshot.idsOf(wanted)
		Boot.mock.uninstall()
		return { name = shot.name, label = shot.label, crop = ids, pad = crop.pad or 12, entries = entries,
			printed = state.printed, notes = crop.notes }
	end, debug.traceback)
	if ok then
		shots[#shots + 1] = result
	else
		failed = true
		io.stderr:write("render: ", scenarioPath, " shot ", tostring(shot.name), ": ", tostring(result), "\n")
		pcall(Boot.mock.uninstall)
	end
end

local file = assert(io.open(outPath, "w"))
file:write(json.encode({ title = scenario.title, shots = shots }))
file:close()
if failed then
	os.exit(1)
end
