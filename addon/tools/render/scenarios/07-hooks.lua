-- addon/tools/render/scenarios/07-hooks.lua
-- Board 07: what the addon draws outside its window. The chip in its states, the minimap button
-- with its tooltip, the item and player tooltips with the addon's lines, and score badges in chat.
-- The marks on the client's own frames (character pane, bags, talent window, quest rewards) and the
-- doors on the guild frame and character pane need those client frames, which the mock does not
-- build; scenarios/NOTES.md lists them.
local V = require("velisandre")
local World = require("world")

--- The bag upgrade the chip and the item tooltip show.
local GLOVES = 867

--- The client's own tooltip lines for Velisandre, before the addon adds its own.
local PLAYER_LINES = { { V.NAME, 0.25, 0.78, 0.92 }, { "<" .. V.GUILD .. ">", 1, 1, 1 },
	{ "Level 60 Night Elf Hunter", 1, 1, 1 } }

--- Guild chat and a whisper as the chat frame would print them once the badge filter ran.
local CHAT = { { "CHAT_MSG_GUILD", "pulling at 8, flasks on", V.NAME, "[Guild] [%s]: ", { 0.25, 1, 0.25 } },
	{ "CHAT_MSG_WHISPER", "bring fire prot", "Brannoc", "[%s] whispers: ", { 1, 0.5, 1 } } }

--- The chip once drawn, after `prepare` (optional) changed the world; `spent` points of the raid build
--- are in the talent window (every point when nil).
local function chipShot(name, label, setup, prepare, spent)
	return {
		name = name,
		label = label,
		setup = setup,
		run = function(ns, state, Boot)
			if ns.Hub.frame ~= nil then
				ns.Hub.frame:Hide()
			end
			V.followBeastMastery(ns, state, spent)
			if prepare ~= nil then
				prepare(ns, state, Boot)
			end
			-- A chip already seen: the first-run pulse ring (an animation the still picture cannot show) stays off.
			ForeverSixtyDB.chipSeenAt = 1
			ns.Chip.refresh()
			ns.Chip.stopPulse()
			return { frames = { ns.Chip.ensure() } }
		end,
	}
end

--- GameTooltip placed alone at the screen's top left, cleared.
local function freshTooltip()
	GameTooltip:SetOwner(UIParent, "ANCHOR_NONE")
	GameTooltip:SetPoint("TOPLEFT", UIParent, "TOPLEFT", 40, -40)
	GameTooltip:ClearLines()
	return GameTooltip
end

local function hideHub(ns)
	if ns.Hub.frame ~= nil then
		ns.Hub.frame:Hide()
	end
end

--- A stand-in chat frame: the lines the badge filter hands back, in the channel colours.
local function chatShot()
	return {
		name = "chat",
		label = "Score badges in chat (ChatBadges.lua), on a stand-in chat frame",
		setup = V.setup(),
		run = function(ns)
			hideHub(ns)
			local frame = CreateFrame("Frame", nil, UIParent)
			frame:SetSize(520, #CHAT * 20 + 16)
			frame:SetPoint("TOPLEFT", UIParent, "TOPLEFT", 40, -40)
			local ground = frame:CreateTexture(nil, "BACKGROUND")
			ground:SetAllPoints(frame)
			ground:SetColorTexture(0, 0, 0, 0.45)
			for index, line in ipairs(CHAT) do
				local event, message, author, prefix, color = line[1], line[2], line[3], line[4], line[5]
				local _, decorated = ns.ChatBadges.filter(nil, event, message, author .. "-" .. V.REALM)
				local text = frame:CreateFontString(nil, "ARTWORK", "ChatFontNormal")
				text:SetPoint("TOPLEFT", frame, "TOPLEFT", 8, -8 - (index - 1) * 20)
				text:SetJustifyH("LEFT")
				text:SetText(string.format(prefix, author) .. (decorated or message))
				text:SetTextColor(color[1], color[2], color[3], 1)
			end
			return { frames = { frame } }
		end,
	}
end

return {
	title = "Outside the window",
	shots = {
		chipShot("chip-going", "Chip: raid day, signed up", V.setup()),
		chipShot("chip-signup", "Chip: raid day, no sign-up", V.setup({ inbox = {
			format = 2, generated_at = "2026-12-16T16:34:00Z",
			messages = { V.SCORE, V.SIM, V.signup("none"), V.ROSTER_MESSAGE } } })),
		chipShot("chip-upgrade", "Chip: an upgrade in the bags", V.setup({ inbox = {
			format = 2, generated_at = "2026-12-16T16:34:00Z", messages = { V.SCORE, V.SIM } } }),
			function(_, state)
				state.bags[0] = { World.link(GLOVES) }
			end),
		chipShot("chip-alt", "Chip: a level 42 alt with a point to spend", V.setup({ level = 42, inbox = false }), nil,
			32),
		chipShot("chip-combat", "Chip: in combat", V.setup(), function(ns)
			ns.Chip.setCombat(true)
		end),
		{
			name = "minimap",
			label = "Minimap button and its tooltip (Minimap.lua)",
			setup = V.setup(),
			run = function(ns)
				hideHub(ns)
				local button = ns.Minimap.ensure()
				button:Show()
				local enter = button:GetScript("OnEnter")
				if enter ~= nil then
					enter(button)
				end
				return { frames = { button } }
			end,
		},
		{
			name = "item-tooltip",
			label = "Item tooltip (ItemTooltip.lua)",
			setup = V.setup(),
			run = function(ns)
				hideHub(ns)
				local link = World.link(GLOVES)
				local tooltip = freshTooltip()
				tooltip:SetHyperlink(link)
				ns.ItemTooltip.onTooltip(tooltip, link)
				tooltip:Show()
				return { frames = {} }
			end,
		},
		{
			name = "player-tooltip",
			label = "Player tooltip (PlayerTooltip.lua)",
			-- A player unit, on the guild's supporter roster: the score lines and the Supporter line's seal.
			setup = V.setup({
				globals = { UnitIsPlayer = function()
					return true
				end },
				inbox = V.inbox({ { type = "support_roster", guild_name = V.GUILD, level = 2,
					supporters = V.NAME } }),
			}),
			run = function(ns)
				hideHub(ns)
				local tooltip = freshTooltip()
				for _, line in ipairs(PLAYER_LINES) do
					tooltip:AddLine(line[1], line[2], line[3], line[4])
				end
				ns.PlayerTooltip.onUnitTooltip(tooltip, "player")
				tooltip:Show()
				return { frames = {} }
			end,
		},
		chatShot(),
	},
}
