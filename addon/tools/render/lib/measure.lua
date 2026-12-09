-- addon/tools/render/lib/measure.lua
-- The client's text measure for the stand-in client: GetStringWidth and GetStringHeight from the shipped
-- faces' real advance widths (fonts.json, measure.mjs), so the Lua lays text out as it does in game, near
-- enough (no kerning). A string's colour, link and texture escapes take no room; an inline texture takes
-- its own width.
local json = require("dkjson")

local Measure = {}

local HERE = "tools/render/"
--- The face a font string without a file of its own draws in (the client's body stand-in).
Measure.DEFAULT_FACE = "OpenSans-Regular.ttf"
Measure.DEFAULT_SIZE = 12
--- A line's height per px of type, as the client spaces wrapped lines.
Measure.LINE = 1.2

local faces

local function advances()
	if faces == nil then
		local file = assert(io.open(HERE .. "fonts.json", "r"), "run node tools/render/measure.mjs first")
		faces = assert(json.decode(file:read("a")))
		file:close()
	end
	return faces
end

--- The face file (basename) and size `region` draws in.
function Measure.fontOf(region)
	local file = region.fontFile
	local face = type(file) == "string" and file:match("([^\\/]+)$") or Measure.DEFAULT_FACE
	if advances()[face] == nil then
		face = Measure.DEFAULT_FACE
	end
	return face, region.fontSize or Measure.DEFAULT_SIZE
end

--- `text` with the client's escapes taken out: the visible characters, and the px of inline textures.
function Measure.visible(text, size)
	local extra = 0
	text = text:gsub("|T([^|]*)|t", function(spec)
		local height = tonumber(spec:match("^[^:]*:(%d+)")) or 0
		local width = tonumber(spec:match("^[^:]*:%d+:(%d+)")) or height
		extra = extra + (width > 0 and width or size)
		return ""
	end)
	text = text:gsub("|c%x%x%x%x%x%x%x%x", ""):gsub("|r", ""):gsub("|H[^|]*|h", ""):gsub("|h", ""):gsub("||", "|")
	return text, extra
end

--- The px `text` takes in `face` at `size`, unwrapped.
function Measure.width(text, face, size)
	local table_ = advances()[face]
	local visible, extra = Measure.visible(text, size)
	local total = 0
	for _, code in utf8.codes(visible) do
		total = total + (table_[tostring(code)] or table_["120"])
	end
	return total * size / 100 + extra
end

--- The lines `text` wraps to at `width` (greedy, on spaces), at least one per hard line break.
function Measure.lines(text, face, size, width)
	local count = 0
	for line in (text .. "\n"):gmatch("([^\n]*)\n") do
		if width == nil or width <= 0 then
			count = count + 1
		else
			local current = 0
			local lineCount = 1
			for word in line:gmatch("%S+") do
				local wordWidth = Measure.width(word, face, size)
				local space = current > 0 and Measure.width(" ", face, size) or 0
				if current > 0 and current + space + wordWidth > width then
					lineCount = lineCount + 1
					current = wordWidth
				else
					current = current + space + wordWidth
				end
			end
			count = count + lineCount
		end
	end
	return count
end

--- Gives `region` (a mock font string) the client's GetStringWidth and GetStringHeight.
function Measure.install(region)
	region.GetStringWidth = function(own)
		local text = own.text and tostring(own.text) or ""
		local face, size = Measure.fontOf(own)
		local widest = 0
		for line in (text .. "\n"):gmatch("([^\n]*)\n") do
			widest = math.max(widest, Measure.width(line, face, size))
		end
		return widest
	end
	region.GetStringHeight = function(own)
		local text = own.text and tostring(own.text) or ""
		if text == "" then
			return 0
		end
		local face, size = Measure.fontOf(own)
		local wraps = own.wordWrap ~= false and own.width ~= nil and own.width > 0
		return math.ceil(Measure.lines(text, face, size, wraps and own.width or nil) * size * Measure.LINE)
	end
	region.GetLineHeight = function(own)
		local _, size = Measure.fontOf(own)
		return size
	end
	region.SetWordWrap = function(own, value)
		own.calls[#own.calls + 1] = { method = "SetWordWrap", n = 1, value }
		own.wordWrap = value and true or false
	end
	return region
end

return Measure
