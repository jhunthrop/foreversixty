-- addon/ForeverSixty/Support.lua
-- Guild support in the addon (docs/superpowers/plans/2026-12-06-guild-support.md, task 7), from two
-- inbox messages (contract 3):
--   support_thanks: a new support by this character. Its own client posts one guild-chat line,
--   "{name} is now supporting the guild on Forever Sixty", once per support_id: the ids posted are
--   kept in ForeverSixtyDB.supportThanked, so a message delivered again is never posted twice.
--   support_roster: the guild's supporters' names, for the player tooltip's "Supporter" line.
-- Pure helpers take the inbox and a store; the login hook reads the client.
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local L = ns.L or require("Locale")
local Codec = ns.Codec or require("Codec")

local Support = {}

Support.THANKS_KIND = "support_thanks"
Support.ROSTER_KIND = "support_roster"
Codec.MESSAGE_TYPES[Support.THANKS_KIND] = true
Codec.MESSAGE_TYPES[Support.ROSTER_KIND] = true

--- The thank-you line for a character name. Pure.
function Support.thanksLine(name)
	return string.format(L.supportThanksLine, name)
end

--- The character's support_thanks messages whose support_id is not in `thanked`. Pure.
function Support.pendingThanks(inbox, key, thanked)
	local out = {}
	thanked = type(thanked) == "table" and thanked or {}
	for _, message in ipairs(Codec.inboxMessages(inbox, key, Support.THANKS_KIND)) do
		local id = message.support_id
		if type(id) == "number" and not thanked[tostring(id)] then
			out[#out + 1] = message
		end
	end
	return out
end

--- Posts one guild-chat line per pending thanks through `send` (SendChatMessage's shape) and
--- records each id in `thanked`, the line posted or not, so a failure never repeats it in a loop.
--- Answers how many lines were sent.
function Support.thank(inbox, key, name, thanked, send)
	if type(name) ~= "string" or name == "" or type(send) ~= "function" then
		return 0
	end
	local sent = 0
	for _, message in ipairs(Support.pendingThanks(inbox, key, thanked)) do
		thanked[tostring(message.support_id)] = true
		if pcall(send, Support.thanksLine(name), "GUILD") then
			sent = sent + 1
		end
	end
	return sent
end

--- A name as the roster compares it: lower case, without a realm.
local function plain(name)
	if type(name) ~= "string" then
		return nil
	end
	return (name:match("^([^%-]+)") or name):lower()
end

--- The set of supporter names (plain) the character's support_roster lists. Pure.
function Support.supporters(inbox, key)
	local set = {}
	for _, message in ipairs(Codec.inboxMessages(inbox, key, Support.ROSTER_KIND)) do
		if type(message.supporters) == "string" then
			for name in message.supporters:gmatch("[^,]+") do
				set[plain(name)] = true
			end
		end
	end
	return set
end

--- Whether `name` supports the viewer's guild, by the viewer's own roster message. Pure.
function Support.isSupporter(inbox, key, name)
	local p = plain(name)
	return p ~= nil and Support.supporters(inbox, key)[p] == true
end

--- PLAYER_ENTERING_WORLD: in a guild, post this character's pending thanks.
function Support.afterEnteringWorld()
	if type(IsInGuild) ~= "function" or not IsInGuild() then
		return 0
	end
	local Export = ns.Export or require("Export")
	local Compat = ns.Compat or require("Compat")
	ForeverSixtyDB = ForeverSixtyDB or {}
	if type(ForeverSixtyDB.supportThanked) ~= "table" then
		ForeverSixtyDB.supportThanked = {}
	end
	return Support.thank(_G.ForeverSixtyInbox, Export.characterKey(), Compat.playerName(),
		ForeverSixtyDB.supportThanked, _G.SendChatMessage)
end

ns.Support = Support
return Support
