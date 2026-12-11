-- addon/tests/no_follower_spec.lua
-- Raid-first (docs/superpowers/plans/2026-12-10-raid-first.md, Task A2): the addon follows no build. No
-- module requires the follower or the build windows, and Codec reads no FSB1 build code.
local ROOT = "ForeverSixty/"
local GONE = { "Follow", "BuildDialog", "BuildsPane", "BuildsWindow" }

local function read(path)
	local file = assert(io.open(path, "r"))
	local text = file:read("a")
	file:close()
	return text
end

--- Every addon file the TOC loads, by path.
local function addonFiles()
	local files = {}
	for line in read(ROOT .. "ForeverSixty.toc"):gmatch("[^\r\n]+") do
		local path = line:match("^([%w\\_]+%.lua)$")
		if path ~= nil then
			files[#files + 1] = ROOT .. path:gsub("\\", "/")
		end
	end
	return files
end

describe("the build follower", function()
	it("no module requires Follow, and Codec has no FSB1", function()
		local found = {}
		for _, path in ipairs(addonFiles()) do
			local text = read(path)
			for _, name in ipairs(GONE) do
				if text:find('require("' .. name .. '")', 1, true) or text:find("ns." .. name .. "%f[^%w_]") then
					found[#found + 1] = path .. ": " .. name
				end
			end
		end
		assert.are.same({}, found)
		local Codec = require("Codec")
		assert.is_nil(Codec.FSB1_PREFIX)
		assert.is_nil(Codec.encodeFSB1)
		assert.is_nil(Codec.decodeFSB1)
		assert.is_nil(Codec.loadBuild)
		assert.is_nil(Codec.MESSAGE_TYPES.build)
		assert.is_nil(read(ROOT .. "Codec.lua"):find("FSB1", 1, true))
	end)
end)
