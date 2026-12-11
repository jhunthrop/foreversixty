-- addon/ForeverSixty/surfaces/SiteStatus.lua
-- What the site has of this character and what the inbox holds (X.3): the two /fs diag lines and
-- the headline's verdict (the companion's freshness is the window's Me tab footer,
-- design/specs/2026-11-13-addon-hub.md 3.4).
-- Reads the companion's inbox (the per-character "ack" and the messages), the character's
-- record in ForeverSixtyDB, and the clock. Writes no frame and runs no OnUpdate.
local _, ns = ...
ns = type(ns) == "table" and ns or {}

local L = ns.L or require("Locale")
local Codec = ns.Codec or require("Codec")
local Context = ns.Context or require("Context")
local Export = ns.Export or require("Export")
local Compat = ns.Compat or require("Compat")
local CopyBox = ns.CopyBox or require("CopyBox")

local SiteStatus = {}

--- The site has seen the character "recently" within a day.
SiteStatus.FRESH_SECONDS = 24 * 3600

local function record()
	local characters = ForeverSixtyDB and ForeverSixtyDB.characters
	local mine = type(characters) == "table" and characters[Export.characterKey()] or nil
	return type(mine) == "table" and mine or nil
end

--- The newest ack for this character (the inbox is append-ordered), or nil.
local function ack()
	local ok, found = pcall(Context.messages, ForeverSixtyInbox, Export.characterKey(), "ack")
	return ok and type(found) == "table" and found[1] or nil
end

--- How many characters the site has acknowledged: the distinct characters among the acks.
local function ackedCharacters()
	local seen, count = {}, 0
	local messages = type(ForeverSixtyInbox) == "table" and ForeverSixtyInbox.messages
	for _, message in ipairs(type(messages) == "table" and messages or {}) do
		if type(message) == "table" and message.type == "ack" then
			local who = type(message.character) == "string" and message.character:lower() or ""
			if not seen[who] then
				seen[who] = true
				count = count + 1
			end
		end
	end
	return count
end

--- The messages (other than acks) addressed to this character or to none, counted by kind:
--- { guild = 1 }.
local function messageCounts()
	local counts = {}
	for kind in pairs(Codec.MESSAGE_TYPES) do
		if kind ~= "ack" then
			local found = #Codec.inboxMessages(ForeverSixtyInbox, Export.characterKey(), kind)
			if found > 0 then
				counts[kind] = found
			end
		end
	end
	return counts
end

--- The messages in words: "1 guild message", "2 guild messages" while one kind waits, "2 messages"
--- where kinds mix (or a kind has no word of its own).
local function messageWords(counts)
	local kinds, total = {}, 0
	for kind, found in pairs(counts) do
		kinds[#kinds + 1] = kind
		total = total + found
	end
	local words = #kinds == 1 and L.diagInboxKinds[kinds[1]] or nil
	if words ~= nil then
		return string.format("%d %s", total, total == 1 and words[1] or words[2])
	end
	return string.format(total == 1 and L.diagInboxMessageOne or L.diagInboxMessages, total)
end

--- What the addon remembers of this character's logins, in ForeverSixtyDB.site[key] so a /reload
--- keeps it: { loginAt (epoch of the last login) }. Nil when nothing is kept and `create` is not set.
function SiteStatus.memory(create)
	if type(ForeverSixtyDB) ~= "table" then
		if not create then
			return nil
		end
		ForeverSixtyDB = {}
	end
	if type(ForeverSixtyDB.site) ~= "table" then
		if not create then
			return nil
		end
		ForeverSixtyDB.site = {}
	end
	local key = Export.characterKey()
	local mine = ForeverSixtyDB.site[key]
	if type(mine) ~= "table" and create then
		mine = {}
		ForeverSixtyDB.site[key] = mine
	end
	return type(mine) == "table" and mine or nil
end

--- Everything the lines need, read once: { seen (epoch of the newest ack or nil: the site's receive
--- time, whatever `export_changed_at` says), age (seconds), characters, gear (the record carries gear),
--- loginAt (epoch of the last login), clock }.
function SiteStatus.facts(clock)
	clock = clock or CopyBox.liveClock()
	local mine = record()
	local newest = ack()
	local seen = newest ~= nil and CopyBox.parseUtc(newest.export_seen_at) or nil
	local facts = {
		clock = clock,
		seen = seen,
		age = seen ~= nil and clock.now - seen or nil,
		characters = ackedCharacters(),
		hasRecord = mine ~= nil,
		gear = mine ~= nil and Export.hasGear(mine.export),
	}
	local remembered = SiteStatus.memory(false)
	if remembered ~= nil then
		facts.loginAt = remembered.loginAt
	end
	return facts
end

--- "12 Oct": the day of `seconds` in the clock's local time.
local function dayOf(seconds, clock)
	local at = clock.fields(seconds)
	return Compat.shortDate(string.format("%04d-%02d-%02d", at.year, at.month, at.day)) or ""
end

--- "Site: ..." for /fs diag.
function SiteStatus.siteLine(facts)
	if facts.seen == nil then
		return L.diagSiteNever
	end
	if facts.age > SiteStatus.FRESH_SECONDS then
		local days = math.floor(facts.age / 86400)
		return string.format(days == 1 and L.diagSiteOldOne or L.diagSiteOld, dayOf(facts.seen, facts.clock), days)
	end
	local stamp = CopyBox.ago(facts.seen, facts.clock)
	if facts.characters == 1 then
		return string.format(L.diagSiteSeenOne, stamp)
	end
	return string.format(L.diagSiteSeen, stamp, facts.characters)
end

--- "Inbox: ..." for /fs diag. The inbox is read at login only, so an empty one says as of when (the
--- client clock at login, in the chat's own format) and that /reload does not read it again.
function SiteStatus.inboxLine(facts)
	local counts = messageCounts()
	if next(counts) == nil then
		facts = facts or SiteStatus.facts()
		if facts.loginAt == nil then
			return L.diagInboxEmptyNoLogin
		end
		return string.format(L.diagInboxEmpty, CopyBox.when(facts.loginAt, facts.clock))
	end
	return string.format(L.diagInboxHolds, messageWords(counts))
end

--- Whether "Everything is working." may be said: the export has gear and the site has seen
--- this character within a day.
function SiteStatus.healthy(facts)
	return facts.gear == true and facts.seen ~= nil and facts.age <= SiteStatus.FRESH_SECONDS
end

--- The /fs diag lines after the Export line, and the headline for the all-clear.
function SiteStatus.diag()
	local facts = SiteStatus.facts()
	return { SiteStatus.siteLine(facts), SiteStatus.inboxLine(facts) }, SiteStatus.healthy(facts)
end

--- PLAYER_ENTERING_WORLD (`initial`: a login from the character screen, `reloading`: a /reload): a login
--- keeps its time for the inbox line ("as of your login at"). A client that passes neither flag counts as a
--- login once, and as a reload after.
function SiteStatus.afterEnteringWorld(initial, reloading)
	local legacy = initial == nil and reloading == nil
	local login = initial == true or (legacy and not SiteStatus.announced)
	SiteStatus.announced = true
	if login then
		SiteStatus.memory(true).loginAt = CopyBox.liveClock().now
	end
end

ns.SiteStatus = SiteStatus
return SiteStatus
