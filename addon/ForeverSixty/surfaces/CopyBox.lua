-- addon/ForeverSixty/surfaces/CopyBox.lua
-- The copy box's rules (raid first, Task A2): what the box holds (the export, or /fs link's page), the
-- lines under it (the copy claim, the site's ack, the sim's state, the companion's explanation), the clock
-- every surface tells a time with, and the one way to open the box: /fs copy, /fs link and the Me tab's
-- links all call CopyBox.open or CopyBox.openLink, which open the Me tab with the box drawn in its right
-- column (CopyBoxFrame).
local _, ns = ...
ns = type(ns) == "table" and ns or {}
local L = ns.L or require("Locale")
local Compat = ns.Compat or require("Compat")
local Codec = ns.Codec or require("Codec")

local CopyBox = {}

--- The colour the export's code is drawn in: it is a code, not prose, so muted.
CopyBox.CODE_TEXT = "muted"

--- The parts that say something, joined by " · " (a nil or empty part is skipped).
function CopyBox.joined(...)
	local kept = {}
	for index = 1, select("#", ...) do
		local part = select(index, ...)
		if part ~= nil and part ~= false and part ~= "" then
			kept[#kept + 1] = part
		end
	end
	return table.concat(kept, L.dialogSeparator)
end

--- The tab the box is drawn on.
CopyBox.TAB = "me"

--- Open the window on the Me tab with the copy box selected for Ctrl+C: the export, or `link`'s page
--- (CopyBox.openLink). False when the window turned itself off earlier and a link was asked for (the caller
--- prints the address).
function CopyBox.open(link)
	-- The window module as it is now, looked up when called (the hub is rebuilt with its tabs).
	local Hub = ns.Hub or require("Hub")
	if Hub.disabled and link ~= nil then
		return false
	end
	return Hub.open(CopyBox.TAB, { focus = "copy", link = link }) == CopyBox.TAB
end

-- Pure rules: the clock ------------------------------------------------------------------

--- Seconds since 1970-01-01 00:00 UTC for a date and time read as UTC (the proleptic
--- Gregorian day count).
function CopyBox.civilSeconds(year, month, day, hour, minute, second)
	local y = month <= 2 and year - 1 or year
	local era = math.floor(y / 400)
	local yearOfEra = y - era * 400
	local shifted = (month + 9) % 12
	local dayOfYear = math.floor((153 * shifted + 2) / 5) + day - 1
	local dayOfEra = yearOfEra * 365 + math.floor(yearOfEra / 4) - math.floor(yearOfEra / 100) + dayOfYear
	local days = era * 146097 + dayOfEra - 719468
	return days * 86400 + (hour or 0) * 3600 + (minute or 0) * 60 + (second or 0)
end

--- The UTC date and time of `seconds`, in the shape date("*t") answers.
function CopyBox.utcFields(seconds)
	local days = math.floor(seconds / 86400)
	local ofDay = seconds - days * 86400
	local z = days + 719468
	local era = math.floor(z / 146097)
	local dayOfEra = z - era * 146097
	local yearOfEra = math.floor((dayOfEra - math.floor(dayOfEra / 1460) + math.floor(dayOfEra / 36524)
		- math.floor(dayOfEra / 146096)) / 365)
	local dayOfYear = dayOfEra - (365 * yearOfEra + math.floor(yearOfEra / 4) - math.floor(yearOfEra / 100))
	local shifted = math.floor((5 * dayOfYear + 2) / 153)
	local day = dayOfYear - math.floor((153 * shifted + 2) / 5) + 1
	local month = shifted < 10 and shifted + 3 or shifted - 9
	local year = yearOfEra + era * 400 + (month <= 2 and 1 or 0)
	return {
		year = year, month = month, day = day,
		hour = math.floor(ofDay / 3600), min = math.floor(ofDay % 3600 / 60), sec = ofDay % 60,
	}
end

--- A clock at a fixed offset from UTC, for specs: { now, fields(seconds), epoch(fields) }.
--- The frame's clock is the client's own (date and time), so daylight saving is the client's.
function CopyBox.utcClock(offset, now)
	offset = offset or 0
	return {
		now = now or 0,
		fields = function(seconds)
			return CopyBox.utcFields(seconds + offset)
		end,
		epoch = function(fields)
			return CopyBox.civilSeconds(fields.year, fields.month, fields.day, fields.hour, fields.min,
				fields.sec or 0) - offset
		end,
	}
end

local function validFields(month, day, hour, minute, second)
	return month >= 1 and month <= 12 and day >= 1 and day <= 31 and hour <= 23 and minute <= 59
		and (second or 0) <= 60
end

--- An RFC 3339 time (the ack's `export_seen_at`: "2026-11-04T14:03:00Z", with an offset
--- or fractional seconds too) as seconds since the epoch, or nil.
function CopyBox.parseUtc(text)
	if type(text) ~= "string" then
		return nil
	end
	local year, month, day, hour, minute, second, zone =
		text:match("^(%d%d%d%d)%-(%d%d)%-(%d%d)[Tt](%d%d):(%d%d):(%d%d)%.?%d*(.*)$")
	if year == nil then
		return nil
	end
	year, month, day = tonumber(year), tonumber(month), tonumber(day)
	hour, minute, second = tonumber(hour), tonumber(minute), tonumber(second)
	if not validFields(month, day, hour, minute, second) then
		return nil
	end
	local offset
	if zone == "Z" or zone == "z" then
		offset = 0
	else
		local sign, zoneHour, zoneMinute = zone:match("^([+-])(%d%d):?(%d%d)$")
		if sign == nil then
			return nil
		end
		offset = (tonumber(zoneHour) * 3600 + tonumber(zoneMinute) * 60) * (sign == "-" and -1 or 1)
	end
	return CopyBox.civilSeconds(year, month, day, hour, minute, second) - offset
end

--- The outbox's local wall time ("2026-11-04 14:02") as seconds since the epoch, through
--- `clock` (its epoch), or nil for anything else.
function CopyBox.parseLocal(text, clock)
	if type(text) ~= "string" then
		return nil
	end
	local year, month, day, hour, minute = text:match("^(%d%d%d%d)%-(%d%d)%-(%d%d) (%d%d):(%d%d)$")
	if year == nil then
		return nil
	end
	year, month, day = tonumber(year), tonumber(month), tonumber(day)
	hour, minute = tonumber(hour), tonumber(minute)
	if not validFields(month, day, hour, minute, 0) then
		return nil
	end
	return clock.epoch({ year = year, month = month, day = day, hour = hour, min = minute, sec = 0 })
end

--- A time of day in the chat's own clock (Compat.clockText), every printed time's one form.
local function hhmm(fields)
	return Compat.clockText(fields.hour, fields.min)
end

--- How long ago `seconds` was, on the clock's own now: "just now" under a minute, "35 min ago",
--- "1 h 35 min ago", "3 h ago", "2 days ago". Never a time of day.
function CopyBox.ago(seconds, clock)
	local diff = math.max(0, (clock.now or 0) - seconds)
	if diff < 60 then
		return L.agoJustNow
	elseif diff < 3600 then
		return string.format(L.agoMinutes, math.floor(diff / 60))
	elseif diff < 86400 then
		local hours, minutes = math.floor(diff / 3600), math.floor(diff % 3600 / 60)
		if minutes == 0 then
			return string.format(L.agoHours, hours)
		end
		return string.format(L.agoHoursMinutes, hours, minutes)
	end
	local days = math.floor(diff / 86400)
	return days == 1 and L.agoDay or string.format(L.agoDays, days)
end

--- Which day `seconds` was, in local time ("today", "yesterday" or "date"), its "14:02", and
--- "2 Nov 14:02" for a date.
local function whenParts(seconds, clock)
	local at, today = clock.fields(seconds), clock.fields(clock.now)
	local dayAt = CopyBox.civilSeconds(at.year, at.month, at.day, 0, 0, 0)
	local dayToday = CopyBox.civilSeconds(today.year, today.month, today.day, 0, 0, 0)
	if dayAt == dayToday then
		return "today", hhmm(at)
	elseif dayToday - dayAt == 86400 then
		return "yesterday", hhmm(at)
	end
	local shortDate = Compat.shortDate(string.format("%04d-%02d-%02d", at.year, at.month, at.day)) or ""
	return "date", hhmm(at), string.format(L.dialogOnDate, shortDate, hhmm(at))
end

--- When `seconds` was, in local time: "14:02" today, "yesterday 14:02", else "2 Nov 14:02".
function CopyBox.when(seconds, clock)
	local kind, time, dated = whenParts(seconds, clock)
	if kind == "today" then
		return time
	elseif kind == "yesterday" then
		return string.format(L.dialogYesterday, time)
	end
	return dated
end

-- Pure rules: copy mode ------------------------------------------------------------------

--- Whether a key press in the export box is a real copy: Ctrl+C while the box has the
--- keyboard and the export selected. Only this prints a copy claim.
function CopyBox.copyKey(key, control, focused, selected)
	return key == "C" and control == true and focused == true and selected == true
end

--- What the export holds in one line: "14 items · 3 professions · your guild and realm are included" (a
--- count of none is left out; "your realm is included" with no guild); the level and class are the
--- window's header, never said again (ai-slop round 2). nil for a code that is not an export.
function CopyBox.exportSummary(code)
	if type(code) ~= "string" then
		return nil
	end
	local ok, build = pcall(Codec.decodeFS1, code)
	if not ok or type(build) ~= "table" then
		return nil
	end
	local items = #(build.gearSlots or {})
	local professions = #(build.professions or {})
	return CopyBox.joined(
		items > 0 and (items == 1 and L.dialogSummaryItemOne or string.format(L.dialogSummaryItems, items)) or nil,
		professions > 0 and (professions == 1 and L.dialogSummaryProfessionOne
			or string.format(L.dialogSummaryProfessions, professions)) or nil,
		build.guild ~= nil and L.dialogSummaryShared or L.dialogSummarySharedRealm
	)
end

--- The ack's line about the export: "Site has your save from 1 h 35 min ago" when the site's copy is at or
--- after this computer's last save (the upload follows the save, so "the same export"
--- reads as not older), "Site has your save from 2 days ago. Yours is newer: log out to send it."
--- when it is older; "Not sent to the site yet · log out to send" with no ack at all (nothing has
--- reached the site); nil for an ack with no readable time.
local function seenLine(ack, savedAt, clock, copiedAt)
	if type(ack) ~= "table" then
		return L.dialogNotSent
	end
	local seen = CopyBox.parseUtc(ack.export_seen_at)
	if copiedAt ~= nil and (seen == nil or seen < copiedAt) then
		-- After a real copy, until the site's ack is at or after it.
		return L.dialogWaitingSite
	end
	if seen == nil then
		return nil
	end
	local saved = CopyBox.parseLocal(savedAt, clock)
	if saved ~= nil and seen < saved then
		return string.format(L.dialogSiteOlder, CopyBox.ago(seen, clock))
	end
	return string.format(L.dialogSeen, CopyBox.ago(seen, clock))
end

--- The ack's sim request state in words: "Sim queued for the 22:30 copy. The result arrives
--- when you next log in." (the export the ack is for), or the other states' words;
--- the generic failure line for a state this addon does not know.
local function simLine(ack, clock)
	local state = ack.sim_request_state
	if state == "queued" then
		local seen = CopyBox.parseUtc(ack.export_seen_at)
		if seen ~= nil then
			local kind, time, dated = whenParts(seen, clock)
			if kind == "yesterday" then
				return string.format(L.dialogSimQueuedYesterday, time)
			end
			return string.format(L.dialogSimQueuedFor, dated or time)
		end
		return L.dialogSimQueued
	end
	if type(state) ~= "string" then
		return nil
	end
	if L.dialogSimState[state] ~= nil then
		return L.dialogSimState[state]
	end
	-- A state an older or newer server sends (a retired one included): the generic line.
	if state ~= "done" and state ~= "failed" then
		return L.dialogSimFailed
	end
	return nil
end

--- "Sim done · your sim weights are in use" while the weights message is undated (today's
--- contract). With its `generated_at`: "Sim done from the 10 Oct 20:00 copy · …", and "· a new
--- sim is queued" when the ack's `requested_at` is later than it.
local function simDoneLine(generatedAt, ack, clock)
	local generated = CopyBox.parseUtc(generatedAt)
	if generated == nil then
		-- Today's weights message carries no time, and a request's "queued" stays as its state
		-- after the sim is done: name no copy and no new sim (fix round 7 ruling).
		return L.dialogSimDone
	end
	local kind, time, dated = whenParts(generated, clock)
	local copy = kind == "yesterday" and string.format(L.dialogCopyYesterday, time)
		or string.format(L.dialogCopyThe, dated or time)
	local requested = type(ack) == "table" and CopyBox.parseUtc(ack.requested_at) or nil
	if requested ~= nil and requested > generated then
		return string.format(L.dialogSimDoneQueued, copy)
	end
	return string.format(L.dialogSimDoneFrom, copy)
end

--- The whole of copy mode: the box's text and whether it is selected, the lead line under
--- the tabs (the copy claim, in the gain green, only after a real Ctrl+C, `copiedAt`), the
--- ack's lines, and the companion's explanation when no ack was ever seen. No button: the
--- box itself is what the player copies from (fix round 2, item 4).
--- `input` = { code, reason, copiedAt, ack, savedAt, clock, simInUse, simGeneratedAt, nextStep,
--- link, simFailed }. With `link` ({ url, name }, /fs link, L4.4) the box holds that character's site
--- page instead of the export, under its own two leads, and nothing about the export follows; a link may
--- bring its own two leads ({ lead, copied }, the Me tab's Full log and app address).
function CopyBox.copyModel(input)
	local clock = input.clock
	local link = type(input.link) == "table" and input.link or nil
	local code = link ~= nil and link.url or input.code or nil
	local lead
	if not code then
		lead = { text = input.reason or "", hexKey = "muted" }
	elseif input.copiedAt ~= nil then
		lead = { text = link ~= nil and (link.copied or string.format(L.dialogLinkCopied, link.name))
			or string.format(L.dialogYouCopied, hhmm(clock.fields(input.copiedAt))), hexKey = "success" }
	else
		lead = { text = link ~= nil and (link.lead or string.format(L.dialogLinkLead, link.name))
			or L.dialogSelectedLead, hexKey = "body" }
	end
	local ack = link == nil and type(input.ack) == "table" and input.ack or nil
	local companion
	if ack == nil and link == nil then
		companion = { L.dialogNoCompanion, L.dialogCompanionWhat, string.format(L.dialogPasteAtSite, L.siteName) }
	end
	-- While the companion's sim weights are in use, the sim's answer: the copy it is from (the
	-- ack's export time; "an earlier copy" while a newer request is queued), and the chip's own
	-- line as the next step (`nextStep`); else the request's state.
	local sim, simNext
	if link == nil and input.simFailed then
		sim = L.dialogSimFailed
	elseif link == nil and input.simInUse then
		sim = simDoneLine(input.simGeneratedAt, ack, clock)
		if type(input.nextStep) == "string" and input.nextStep ~= "" then
			simNext = string.format(L.dialogNextStep, input.nextStep)
		end
	elseif ack ~= nil then
		sim = simLine(ack, clock)
	end
	return {
		text = code or "",
		-- The box's text colour: a site address is read, so it takes the tooltip text colour
		-- (L4.4 fix round 2, item 6); the export is a code, muted.
		textHex = link ~= nil and "tooltipText" or CopyBox.CODE_TEXT,
		selected = code ~= nil and code ~= false,
		lead = lead,
		summary = link == nil and CopyBox.exportSummary(code) or nil,
		seen = link == nil and seenLine(ack, input.savedAt, clock, input.copiedAt) or nil,
		sim = sim,
		simNext = simNext,
		companion = companion,
	}
end

--- The outbox (contract 4, last session's) export's `saved_at`, only when the outbox is
--- this character's (`outboxName`, Export.outboxCharacter).
local function outboxField(db, outboxName, part, field)
	local outbox = type(db) == "table" and db.outbox or nil
	local entry = type(outbox) == "table" and outbox[part] or nil
	if type(entry) ~= "table" or entry.character ~= outboxName or type(entry[field]) ~= "string" then
		return nil
	end
	return entry[field]
end

--- The export box in whole lines: `textHeight` is the export's measured height, `first` one
--- line's height and `advance` each further line's (both measured on the client), `room` the
--- height the box may take. { total, visible, height, scroll }: the lines the text makes, the
--- whole lines that fit (at least one), the box height for them (never a partial line), and
--- whether the rest scrolls.
function CopyBox.boxLines(textHeight, first, advance, room)
	local total = 1
	if type(textHeight) == "number" and textHeight > first then
		total = 1 + math.floor((textHeight - first) / advance + 0.5)
	end
	local fit = 1 + math.floor(((room or first) - first) / advance)
	local visible = math.max(1, math.min(total, fit))
	return { total = total, visible = visible, height = first + (visible - 1) * advance, scroll = total > visible }
end

function CopyBox.savedAtFor(db, outboxName)
	return outboxField(db, outboxName, "export", "saved_at")
end

--- The status line under the copy box (spec 3.3 item 3): the model's lead after a copy or for a link;
--- with the code there and not selected, "Click the box, then press Ctrl+C." muted. Pure.
function CopyBox.copyStatus(model, selected)
	local lead = model.lead
	if model.text ~= "" and lead.hexKey == "body" and not selected and model.summary ~= nil then
		return { text = L.windowClickToSelect, hexKey = "muted" }
	end
	return lead
end

--- The wall clock, seconds since the epoch; nil on a client without one.
function CopyBox.wallNow()
	if type(time) == "function" then
		return time()
	end
	return nil
end

--- The client's own clock: local fields from date("*t"), seconds from time(fields), so
--- daylight saving is the client's and never a fixed offset.
function CopyBox.liveClock()
	return {
		now = CopyBox.wallNow() or 0,
		fields = function(seconds)
			local fields = type(date) == "function" and date("*t", seconds) or nil
			if type(fields) ~= "table" then
				return CopyBox.utcFields(seconds)
			end
			return fields
		end,
		epoch = function(fields)
			local seconds = type(time) == "function" and time(fields) or nil
			if type(seconds) ~= "number" then
				return CopyBox.civilSeconds(fields.year, fields.month, fields.day, fields.hour, fields.min,
					fields.sec or 0)
			end
			return seconds
		end,
	}
end

--- /fs link (L4.4): the copy box holding a character's site page (`url`) instead of the export,
--- selected for Ctrl+C, under "<name>'s page on foreversixty.gg. Press Ctrl+C, then paste it in your
--- browser." Closing the window goes back to the export. False when the window cannot show itself
--- (the caller prints the address instead). `leads` ({ lead, copied }, optional) replace the two lines.
function CopyBox.openLink(url, name, leads)
	leads = leads or {}
	return CopyBox.open({ url = url, name = name, lead = leads.lead, copied = leads.copied })
end

ns.CopyBox = CopyBox
return CopyBox
