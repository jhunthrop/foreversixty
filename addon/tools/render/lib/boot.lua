-- addon/tools/render/lib/boot.lua
-- Starts the stand-in client for one scenario: the specs' client mock (addon/tests/wow_mock.lua) with the
-- game knowledge of lib/world.lua, the text measure of lib/measure.lua and the client furniture a frame
-- needs to be drawn (a sized UIParent, the client's font objects and BackdropTemplate), then loads the
-- addon's TOC the way the client does (addonName, ns; no require) and plays the login's events.
local mock = require("wow_mock")
local World = require("world")
local Measure = require("measure")

local Boot = {}

--- The addon folder the harness loads: ForeverSixty/ under addon/, or FS_ADDON_DIR (a copy of another
--- revision, say) when set.
Boot.ADDON = (os.getenv("FS_ADDON_DIR") or "ForeverSixty") .. "/"

--- The UI's size in units, as UIParent is at a 1440p screen with the UI scale at 1.
Boot.SCREEN = { width = 1600, height = 1000 }
--- The client's own font objects and templates the addon may ask for.
Boot.FONTS = { "GameFontNormal", "GameFontNormalSmall", "GameFontHighlight", "GameFontNormalLarge",
	"GameFontHighlightSmall", "GameTooltipText", "GameTooltipHeaderText" }
Boot.TEMPLATES = { "BackdropTemplate", "GameTooltipTemplate" }

--- The TOC's Lua files, in load order.
function Boot.tocFiles()
	local files = {}
	for line in io.lines(Boot.ADDON .. "ForeverSixty.toc") do
		local trimmed = line:match("^%s*(.-)%s*$")
		if trimmed ~= "" and trimmed:sub(1, 1) ~= "#" and trimmed:match("%.lua$") then
			files[#files + 1] = (trimmed:gsub("\\", "/"))
		end
	end
	return files
end

--- Every region a frame makes gets the text measure; a texture keeps the sublevel the client takes as
--- CreateTexture's fourth argument (the mock drops it).
local function adopt(frame)
	if type(frame) ~= "table" or rawget(frame, "foreverRenderAdopted") then
		return frame
	end
	local makeString, makeTexture = frame.CreateFontString, frame.CreateTexture
	if type(makeString) == "function" then
		frame.CreateFontString = function(self, name, layer, inherits)
			return Measure.install(makeString(self, name, layer, inherits))
		end
	end
	if type(makeTexture) == "function" then
		frame.CreateTexture = function(self, name, layer, inherits, sublevel)
			local texture = makeTexture(self, name, layer)
			texture.sublevel = sublevel
			return texture
		end
	end
	if frame.kind == "FontString" or frame.kind == "EditBox" then
		Measure.install(frame)
	end
	-- A scanning tooltip reads no lines here: the mock's recording no-op would answer nil.
	if frame.kind == "GameTooltip" then
		frame.NumLines = function()
			return 0
		end
	end
	frame.foreverRenderAdopted = true
	return frame
end

--- The mock installed for `scenario.state` (wow_mock's install state; `clock` the scenario's time), the
--- client's globals merged in (the scenario's own win). The state.
function Boot.install(scenario)
	local state = scenario.state or {}
	local Rules
	local function statKeys()
		Rules = Rules or package.loaded.Rules or (Boot.ns and Boot.ns.Rules)
		return Rules and Rules.STAT_KEYS or {}
	end
	local globals = World.globals(scenario.clock or os.time(), statKeys)
	for name, value in pairs(state.globals or {}) do
		globals[name] = value
	end
	state.globals = globals
	state.fonts = state.fonts or Boot.FONTS
	state.templates = state.templates or Boot.TEMPLATES
	state.stringWidth = function(text, region)
		local face, size = Measure.fontOf(region)
		return Measure.width(text, face, size)
	end
	if type(state.equipped) == "table" then
		for slot, item in pairs(state.equipped) do
			state.equipped[slot] = type(item) == "number" and World.link(item) or item
		end
	end
	state = mock.install(state)
	local create = _G.CreateFrame
	_G.CreateFrame = function(...)
		return adopt(create(...))
	end
	for _, name in ipairs({ "UIParent", "Minimap", "GameTooltip" }) do
		adopt(_G[name])
	end
	_G.UIParent:SetSize(scenario.width or Boot.SCREEN.width, scenario.height or Boot.SCREEN.height)
	_G.UIParent.foreverRenderRoot = true
	_G.Minimap:SetSize(140, 140)
	_G.Minimap:SetPoint("TOPRIGHT", _G.UIParent, "TOPRIGHT", -20, -20)
	_G.ForeverSixtyDB = scenario.db or {}
	_G.ForeverSixtyInbox = scenario.inbox
	_G.ForeverSixtyData = scenario.data
	return state
end

--- Loads the TOC as the client does; raises on the first file that fails.
function Boot.load()
	local ns = {}
	Boot.ns = ns
	local savedRequire = _G.require
	_G.require = nil
	for _, name in ipairs(Boot.tocFiles()) do
		local chunk = assert(loadfile(Boot.ADDON .. name))
		local ok, failure = pcall(chunk, "ForeverSixty", ns)
		if not ok then
			_G.require = savedRequire
			error("loading " .. name .. ": " .. tostring(failure), 0)
		end
	end
	_G.require = savedRequire
	return ns
end

--- Every frame registered for `event` runs its OnEvent with the arguments; an error is reported, not raised.
function Boot.fire(state, event, ...)
	for _, frame in ipairs(state.frames) do
		local handler = type(frame.scripts) == "table" and frame.scripts.OnEvent or nil
		if frame.events ~= nil and frame.events[event] and handler ~= nil then
			local ok, failure = pcall(handler, frame, event, ...)
			if not ok then
				io.stderr:write("render: ", event, ": ", tostring(failure), "\n")
			end
		end
	end
end

--- The login: the addon loaded, the player in the world, the timers it queued run (three rounds at most,
--- so a repeating timer cannot spin).
function Boot.login(state)
	Boot.fire(state, "ADDON_LOADED", "ForeverSixty")
	Boot.fire(state, "PLAYER_LOGIN")
	mock.enterWorld(state)
	Boot.fire(state, "PLAYER_ENTERING_WORLD", true, false)
	Boot.settle(state)
end

--- Runs the queued timers, three rounds at most.
function Boot.settle(state)
	for _ = 1, 3 do
		local ok, ran = pcall(mock.runTimers, state)
		if not ok then
			io.stderr:write("render: timer: ", tostring(ran), "\n")
			break
		end
		if ran == 0 then
			break
		end
	end
	mock.renderFrame(state)
end

Boot.mock = mock
return Boot
