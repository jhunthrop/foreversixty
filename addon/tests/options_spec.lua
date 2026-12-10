local helper = require("spec_helper")
local mock = require("wow_mock")

local DATA = {
	build = "1.60.1.69893",
	classes = { paladin = { tabs = {
		{ name = "Holy", talents = { { name = "A", tier = 1, column = 1, maxRank = 5 } } },
		{ name = "Protection", talents = {} },
		{ name = "Retribution", talents = {} },
	} } },
	weights = { ["paladin-holy"] = { spell_power = 1.0 } },
}

describe("Options", function()
	local Options
	local state

	before_each(function()
		state = mock.install({
			class = { name = "Paladin", token = "PALADIN" },
			race = { name = "Human", token = "Human" },
			realm = "Ashbringer",
			region = 1,
			-- Matches the "US/Ashbringer/Bob" the inbox examples below address
			-- a message to, so readInbox's character filter is exercised against
			-- a real, matching key rather than trivially against the default.
			playerName = "Bob",
			talents = {
				{ name = "Holy", talents = { { name = "A", tier = 1, column = 1, rank = 5, maxRank = 5 } } },
				{ name = "Protection", talents = {} },
				{ name = "Retribution", talents = {} },
			},
		})
		-- Theme is reset rather than reloaded: Options and the surfaces
		-- all reach it through package.loaded, and a reload would hand them
		-- a different ns.Diagnostics than the one this spec asserts on.
		require("Theme").reset()
		helper.load("Prefs")
		helper.load("Widgets")
		helper.load("Export")
		helper.load("Gear")
		helper.load("ItemTooltip")
		helper.load("Chip")
		helper.load("Minimap")
		helper.load("Comms")
		helper.load("Settings")
		helper.load("RewardMarks")
		helper.load("PanelTab")
		helper.load("GuildTab")
		helper.load("Inspect")
		helper.load("GroupMembers")
		helper.load("ReadyCheck")
		Options = helper.load("Options")
		Options.data = DATA
	end)

	after_each(function()
		mock.uninstall()
	end)

	-- Spec 2026-11-13-addon-hub 10: a bare /fs toggles the window (it lands on the urgent tab) and /fs copy
	-- opens the copy box (CopyBox.open), printing nothing.
	it("toggles the window on a bare /fs, and opens the copy box on /fs copy", function()
		local opened = {}
		require("CopyBox").open = function()
			opened[#opened + 1] = "copy"
		end
		require("Hub").toggle = function(id)
			opened[#opened + 1] = "toggle " .. tostring(id)
		end
		assert.are.same({}, Options.handle(""))
		assert.are.same({}, Options.handle("copy"))
		assert.are.same({ "toggle nil", "copy" }, opened)
	end)

	it("opens a tab by its name, or says in one line why it cannot open now", function()
		local Hub, Locale = require("Hub"), require("Locale")
		local opened = {}
		Hub.open = function(id)
			opened[#opened + 1] = id
			return id
		end
		Hub.register({ id = "gear", label = "Gear", build = function() end })
		Hub.register({ id = "officer", label = "Officer", build = function() end })
		assert.are.same({}, Options.handle("gear"))
		assert.are.same({ "gear" }, opened)
		-- The mock's player is in no guild and the officer gate answers nothing: both say why.
		assert.are.same({ Locale.offOnly }, Options.handle("officer"))
		-- A tab its lane has not built yet (Hub's own placeholder).
		assert.are.same({ Locale.hubTabSoon }, Options.handle("guild"))
		-- No such tab: the player's commands.
		assert.are.same(Options.helpLines(), Options.handle("rotation"))
		assert.are.same({ "gear" }, opened)
		_G.UnitLevel = function()
			return 5
		end
		assert.are.same({ string.format(Locale.hubGearLevel, 10) }, Options.handle("gear"))
	end)

	it("closes the window when combat starts", function()
		local Hub = require("Hub")
		local closed = 0
		Hub.close = function()
			closed = closed + 1
		end
		Options.onEvent(nil, "PLAYER_REGEN_DISABLED")
		assert.are.equal(1, closed)
		Options.onEvent(nil, "PLAYER_REGEN_ENABLED")
		assert.are.equal(1, closed)
	end)

	-- L4.4 ruling 2: the player tooltip cannot be clicked, so /fs link copies the site page.
	describe("/fs link", function()
		local opened

		before_each(function()
			opened = {}
			require("CopyBox").openLink = function(url, name)
				opened[#opened + 1] = { url = url, name = name }
				return true
			end
		end)

		after_each(function()
			_G.UnitExists, _G.UnitIsPlayer, _G.ForeverSixtyData = nil, nil, nil
		end)

		it("opens the copy box on the named character's site page, printing nothing", function()
			assert.are.same({}, Options.handle("link Smoke Gouda-Ashbringer"))
			assert.are.same({ url = "foreversixty.gg/character/us/normal/smoke-gouda", name = "Smoke Gouda" }, opened[1])
		end)

		it("reads a bare name, and a name with this realm in any spelling, on this realm", function()
			Options.handle("link Alice")
			Options.handle("link Alice-Ashbringer")
			Options.handle("link Alice-ashbringer")
			assert.are.equal("foreversixty.gg/character/us/normal/alice", opened[1].url)
			assert.are.same({ opened[1].url, opened[1].url }, { opened[2].url, opened[3].url })
			assert.are.same({ "Alice", "Alice", "Alice" }, { opened[1].name, opened[2].name, opened[3].name })
		end)

		it("keeps a hyphenated name whole when what follows the last hyphen is no realm it knows", function()
			Options.handle("link Jean-Luc")
			assert.are.same({ url = "foreversixty.gg/character/us/normal/jean-luc", name = "Jean-Luc" }, opened[1])
			Options.handle("link Jean-Luc-Ashbringer")
			assert.are.same({ url = "foreversixty.gg/character/us/normal/jean-luc", name = "Jean-Luc" }, opened[2])
		end)

		it("reads the ruleset from this realm's words and the region from the client", function()
			_G.GetRealmName = function() return "Classic Beta PvP" end
			_G.GetCurrentRegion = function() return 3 end
			Options.handle("link Bow Jackzon-ClassicBetaPvP")
			assert.are.equal("foreversixty.gg/character/eu/pvp/bow-jackzon", opened[1].url)
		end)

		it("takes the record's own profile where the data addon has one", function()
			_G.ForeverSixtyData = { format = 2, generated = "2026-11-04", guilds = {}, characters = {
				["Alice-Ashbringer"] = { score = 900, tier = "uncommon", fights = 3, profile = "/character/us/normal/alice" },
			} }
			Options.handle("link Alice")
			assert.are.equal("foreversixty.gg/character/us/normal/alice", opened[1].url)
		end)

		it("means the target, else the player under the mouse, else this character", function()
			local exists = { target = true, mouseover = true }
			local players = { target = true, mouseover = true }
			_G.UnitExists = function(unit) return exists[unit] == true end
			_G.UnitIsPlayer = function(unit) return players[unit] == true end
			_G.UnitName = function(unit)
				return ({ target = "Tara", mouseover = "Moe", player = "Bob" })[unit], nil
			end
			Options.handle("link")
			players.target = false
			Options.handle("link")
			exists.mouseover = false
			Options.handle("link ")
			assert.are.same({ "Tara", "Moe", "Bob" }, { opened[1].name, opened[2].name, opened[3].name })
			assert.are.equal("foreversixty.gg/character/us/normal/bob", opened[3].url)
		end)

		it("prints the address where the dialog cannot show itself", function()
			require("CopyBox").openLink = function()
				return false
			end
			assert.are.same({ "foreversixty.gg/character/us/normal/bob" }, Options.handle("link"))
		end)
	end)

	it("opens Me's Set up again on /fs tour, and never on /fs help", function()
		local Onboarding = require("Onboarding")
		local opened = 0
		Onboarding.open = function()
			opened = opened + 1
			return true
		end
		assert.are.same({}, Options.handle("tour"))
		Options.handle("help")
		Options.handle("help all")
		assert.are.equal(1, opened)
		assert.are.equal("/fs tour: the Set up steps on Me again", require("Locale").settingsCommands[5])
	end)

	-- Spec 2026-11-13-addon-hub 10: /fs welcome, /fs panel, /fs job, /fs jobs, /fs group and /fs floor are
	-- gone; like the old window's tab subcommands they print the command list. Raid first: so are
	-- /fs build, /fs builds and /fs inbox.
	it("has dropped the old routes and the window's tab subcommands", function()
		for _, command in ipairs({ "export", "follow", "settings", "welcome", "panel",
			"job", "jobs", "group", "floor 1200", "build raid", "build", "builds", "inbox" }) do
			assert.are.same(Options.helpLines(), Options.handle(command), command)
		end
	end)

	it("lists the player's commands, a few words each, on /fs help: the Settings page's list", function()
		local lines = Options.handle("help")
		local Locale, Theme = require("Locale"), require("Theme")
		-- A.2: the player's list alone; the testers' two lines wait behind "/fs help all".
		assert.are.same(Locale.settingsCommands, lines)
		local all = Options.handle("help all")
		assert.are.same(Locale.settingsCommands, { table.unpack(all, 1, #all - 2) })
		assert.are.same({ Theme.inlineColor("muted", Locale.helpTesters[1]), Theme.inlineColor("muted",
			Locale.helpTesters[2]) }, { table.unpack(all, #all - 1) })
	end)

	it("lists /fs and /fs copy first on /fs help (L3.4 fix 6)", function()
		local lines = Options.handle("help")
		assert.is_truthy(lines[1]:find("^/fs: "))
		assert.is_truthy(lines[2]:find("^/fs copy: "))
	end)

	-- L3.7 item 21: a click staged in the talent window redraws an open panel too, once per frame.
	it("redraws the character panel once for a burst of staged talent clicks", function()
		local PanelTab = require("PanelTab")
		local real = PanelTab.refresh
		local calls = 0
		PanelTab.refresh = function()
			calls = calls + 1
		end
		for _ = 1, 3 do
			Options.onEvent(nil, "TRAIT_NODE_CHANGED")
		end
		Options.onEvent(nil, "TRAIT_TREE_CURRENCY_INFO_UPDATED")
		assert.are.equal(0, calls)
		mock.runTimers(state)
		assert.are.equal(1, calls)
		Options.onEvent(nil, "TRAIT_NODE_CHANGED")
		mock.runTimers(state)
		PanelTab.refresh = real
		assert.are.equal(2, calls)
	end)

	-- L3.7 item 1: the chosen path belongs to the character that made it.
	describe("the per-character path (L3.7)", function()
		local Export, Chip, Prefs, real

		local function becomes(key)
			Export.characterKey = function()
				return key
			end
		end

		before_each(function()
			Export, Chip, Prefs = require("Export"), require("Chip"), require("Prefs")
			real = Export.characterKey
		end)

		after_each(function()
			Export.characterKey = real
		end)

		--- The saved pick for `key`, written the way an old choice left it.
		local function chose(key, slug)
			Prefs.chipCharacter(key, nil, true).pathChosen = slug
		end

		it("keeps one character's chosen path away from another's", function()
			chose("us/Ashbringer/Main", "paladin-holy")
			becomes("us/Ashbringer/Main")
			assert.are.same({ spec = "paladin-holy" }, Chip.chosenPath())
			becomes("us/Ashbringer/Alt")
			assert.is_nil(Chip.chosenPath())
			chose("us/Ashbringer/Alt", "paladin-retribution")
			assert.are.same({ spec = "paladin-retribution" }, Chip.chosenPath())
			becomes("us/Ashbringer/Main")
			assert.are.same({ spec = "paladin-holy" }, Chip.chosenPath())
		end)

		it("moves the old shared path slot into its character's entry, once", function()
			Prefs.set("chip", "pathChosen", "paladin-holy")
			Prefs.set("chip", "pathFor", "us/Ashbringer/Main")
			becomes("us/Ashbringer/Alt")
			assert.is_nil(Chip.chosenPath())
			becomes("us/Ashbringer/Main")
			assert.are.same({ spec = "paladin-holy" }, Chip.chosenPath())
			assert.are.equal("", Prefs.get("chip", "pathFor"))
		end)
	end)

	it("colours text with the client's own gold escape codes", function()
		local Theme = require("Theme")
		assert.are.equal("|cff" .. Theme.HEX.gold .. "hello|r", Options.colorGold("hello"))
	end)

	it("prints /fs help in chat", function()
		Options.register()
		SlashCmdList["FOREVERSIXTY"]("help")
		-- The player lines only (A.2); "/fs help all" adds the testers' two.
		assert.are.equal(#require("Locale").settingsCommands, #state.printed)
		state.printed = {}
		SlashCmdList["FOREVERSIXTY"]("help all")
		assert.are.equal(#require("Locale").settingsCommands + 2, #state.printed)
	end)

	-- `companion/internal/addon/addon.go` owns the inbox; the addon only reads it.
	it("reads the inbox at login and never writes it", function()
		_G.ForeverSixtyInbox = {
			generated_at = "2026-09-20T00:00:00Z",
			messages = { { type = "weights", spec = "paladin-holy", weights = { { stat = "spell_power", weight = 1 } } } },
		}
		local before = _G.ForeverSixtyInbox
		Options.readInbox()
		assert.are.equal(before, _G.ForeverSixtyInbox)
		assert.are.equal(1, #_G.ForeverSixtyInbox.messages)
		assert.are.equal("sim", require("ItemTooltip").current.tag)
	end)

	-- L3.3: Options stores Gear.currentWeights' answer on ItemTooltip.current; a
	-- message for this character and spec is the sim (its weights and caps), else
	-- the shipped weights (DATA's paladin-holy).
	local SIM = { { stat = "spell_power", weight = 1 } }

	it("hands the newest weights message for the character's own spec to the tooltip at login", function()
		_G.ForeverSixtyInbox = {
			generated_at = "2026-09-20T00:00:00Z",
			messages = {
				-- DATA's own fixture (5/5 in Holy) resolves to "paladin-holy" --
				-- Gear.specOf's slug, the same one a real weights message's
				-- `spec` carries (api/internal/addon/messages.go's specSlugFor).
				{ type = "weights", spec = "paladin-holy", weights = SIM, caps = { "hit" } },
				{ type = "weights", spec = "paladin-holy", weights = SIM, caps = { "spirit" } },
			},
		}
		Options.readInbox()
		-- require("Context").messages reverses the companion's append order, so the
		-- second entry written is the newest -- and both are Holy here,
		-- so ties within the same spec still resolve to the newest.
		local current = require("ItemTooltip").current
		assert.are.equal("spirit", current.caps[1])
		assert.are.equal("sim", current.tag)
	end)

	-- Lane night-addon's own find (docs/tenets.md's standard, review item
	-- 4's "a message for a spec the player is not in"): a weights message
	-- queued for a spec the character sim'd but is not playing right now
	-- must never supply that spec's caps on this character's tooltip.
	it("ignores a weights message queued for a spec the character is not playing", function()
		_G.ForeverSixtyInbox = {
			generated_at = "2026-09-20T00:00:00Z",
			messages = {
				-- Written after the Holy one below, so "newest" alone would
				-- have picked this one under the old, spec-blind rule.
				{ type = "weights", spec = "paladin-protection", weights = SIM, caps = { "expertise" } },
			},
		}
		Options.readInbox()
		local current = require("ItemTooltip").current
		assert.are.equal("default", current.tag)
		assert.are.same({}, current.caps)
	end)

	it("picks the Holy message over a newer Protection one queued for the same character", function()
		_G.ForeverSixtyInbox = {
			generated_at = "2026-09-20T00:00:00Z",
			messages = {
				{ type = "weights", spec = "paladin-holy", weights = SIM, caps = { "hit" } },
				{ type = "weights", spec = "paladin-protection", weights = SIM, caps = { "expertise" } },
			},
		}
		Options.readInbox()
		assert.are.equal("paladin-holy", require("ItemTooltip").current.spec)
		assert.are.equal("hit", require("ItemTooltip").current.caps[1])
	end)

	it("re-reads the weights message for the new spec once talents change mid-session", function()
		_G.ForeverSixtyInbox = {
			generated_at = "2026-09-20T00:00:00Z",
			messages = {
				{ type = "weights", spec = "paladin-holy", weights = SIM, caps = { "hit" } },
				{ type = "weights", spec = "paladin-protection", weights = SIM, caps = { "expertise" } },
			},
		}
		Options.register()
		Options.readInbox()
		assert.are.equal("paladin-holy", require("ItemTooltip").current.spec)
		-- Respec to Protection: 5/5 there now outweighs Holy's own 5.
		state.talents = {
			{ name = "Holy", talents = { { name = "A", tier = 1, column = 1, rank = 0, maxRank = 5 } } },
			{ name = "Protection", talents = { { name = "B", tier = 1, column = 1, rank = 5, maxRank = 5 } } },
			{ name = "Retribution", talents = {} },
		}
		Options.onEvent(Options.frame, "PLAYER_TALENT_UPDATE")
		assert.are.equal("paladin-protection", require("ItemTooltip").current.spec)
	end)

	it("uses the shipped weights rather than erroring with no weights message queued", function()
		_G.ForeverSixtyInbox = { generated_at = "2026-09-20T00:00:00Z" }
		Options.readInbox()
		assert.are.equal("default", require("ItemTooltip").current.tag)
	end)

	-- L3.6 ruling 1: the tooltip's figure is the band's at the character's level,
	-- and a level-up into the next band reads that band's (the event's own level:
	-- the client may not have caught up yet).
	it("reads the band's DPS per point at the character's level, and the new band on a level-up", function()
		Options.data = { build = DATA.build, classes = DATA.classes, weights = DATA.weights,
			dpsPerPoint = { ["paladin-holy"] = { reference = "healing_power", dps = 0.3, healing = true, weaponDps = 0,
				[20] = { reference = "healing_power", dps = 0.1, weaponDps = 0 },
				[30] = { reference = "healing_power", dps = 0.2, weaponDps = 0 } } } }
		state.level = 29
		_G.ForeverSixtyInbox = { generated_at = "2026-09-20T00:00:00Z" }
		Options.readInbox()
		assert.are.equal(0.1, require("ItemTooltip").current.dpsPerPoint)
		assert.is_true(require("ItemTooltip").current.healing)
		require("Chip").refresh = function() end
		Options.onEvent(Options.frame, "PLAYER_LEVEL_UP", 30)
		assert.are.equal(0.2, require("ItemTooltip").current.dpsPerPoint)
	end)

	it("drops a weights message addressed to another character", function()
		_G.ForeverSixtyInbox = {
			generated_at = "2026-09-20T00:00:00Z",
			messages = { { type = "weights", character = "US/Ashbringer/Alice", spec = "paladin-holy", weights = SIM,
				caps = { "hit" } } },
		}
		Options.readInbox()
		assert.are.equal("default", require("ItemTooltip").current.tag)
		assert.are.same({}, require("ItemTooltip").current.caps)
	end)

	it("register installs the slash commands", function()
		Options.register()
		assert.are.equal("/fs", SLASH_FOREVERSIXTY1)
		assert.are.equal("/foreversixty", SLASH_FOREVERSIXTY2)
		assert.are.equal(Options.run, SlashCmdList["FOREVERSIXTY"])
	end)

	it("binds the slash commands by itself when the game loads it through the TOC", function()
		-- Nothing else in the addon calls register(): the file has to do it
		-- on load, and only under the client's (addonName, ns) calling
		-- convention, never under require.
		_G.SlashCmdList = {}
		local chunk = assert(loadfile("ForeverSixty/Options.lua"))
		local ns = {}
		local loaded = chunk("ForeverSixty", ns)
		assert.are.equal(loaded, ns.Options)
		assert.are.equal(loaded.run, SlashCmdList["FOREVERSIXTY"])
		assert.are.equal("/fs", SLASH_FOREVERSIXTY1)
	end)

	it("prints the command list through the chat prefix on an unknown /fs command", function()
		Options.register()
		SlashCmdList["FOREVERSIXTY"]("nonsense")

		local Locale = require("Locale")
		local Theme = require("Theme")
		local expected = {}
		for index, line in ipairs(Locale.settingsCommands) do
			expected[index] = Theme.chatLine(line)
		end
		assert.are.same(expected, state.printed)
		assert.are.equal("|cffd8b25aForever Sixty|r: " .. Locale.settingsCommands[1], state.printed[1])
	end)

	-- Spec 2026-11-13-addon-hub 10: the one key binding toggles the window as /fs does; the minimap button and
	-- the compartment entry are the chip's twins.
	it("makes the chip the minimap button's launcher and the key binding toggle the window", function()
		local Hub = require("Hub")
		local calls = {}
		Hub.toggle = function(id)
			calls[#calls + 1] = "window " .. tostring(id)
		end
		Options.register()
		_G.FOREVERSIXTY_TOGGLE_WINDOW()
		assert.are.same({ "window nil" }, calls)
		assert.are.equal(require("Locale").bindingToggle, _G.BINDING_NAME_FOREVERSIXTY_TOGGLE)
		assert.is_nil(_G.FOREVERSIXTY_TOGGLE_HUB)
		-- Spec 2026-11-13-addon-hub 6: the minimap button and the compartment are the chip's twins.
		assert.are.equal(require("Chip"), require("Minimap").launcher)
		-- Right-click is the Settings page's (L3.5), or the commands where it cannot open.
		assert.are.equal(Options.openSettings, require("Chip").openSettings)
		-- The window falls back to the command list when it cannot show itself.
		assert.are.equal(Options.showHint, Hub.fallback)
		Options.showHint()
		local Locale = require("Locale")
		assert.are.equal(#Locale.settingsCommands, #state.printed)
		assert.are.equal(require("Theme").chatLine(Locale.settingsCommands[1]), state.printed[1])
	end)

	it("opens the Settings page on the launcher's right-click, or prints the commands where it cannot", function()
		Options.register()
		local Locale = require("Locale")
		-- The mock has no Settings API, so the page never registered: the commands print.
		assert.is_false(Options.openSettings())
		assert.are.equal(#Locale.settingsCommands, #state.printed)
		require("Settings").open = function()
			return true
		end
		assert.is_true(Options.openSettings())
		assert.are.equal(#Locale.settingsCommands, #state.printed)
	end)

	it("redraws after a Settings switch, and says hello when sharing is turned on", function()
		Options.register()
		local hellos, redraws = 0, 0
		Options.sayHello = function()
			hellos = hellos + 1
		end
		Options.refreshSurfaces = function()
			redraws = redraws + 1
		end
		local SettingsPage = require("Settings")
		SettingsPage.afterChange("broadcast", false)
		SettingsPage.afterChange("broadcast", true)
		SettingsPage.afterChange("tooltip", true)
		assert.are.equal(1, hellos)
		assert.are.equal(3, redraws)
	end)

	it("refreshes the chip through refreshSurfaces", function()
		local calls = {}
		require("Chip").refresh = function(data)
			calls[#calls + 1] = { "chip", data }
		end
		Options.refreshSurfaces(DATA)
		assert.are.same({ { "chip", DATA } }, calls)
	end)

	-- Fix round 2 (the coordinator's N-keybind question): the binding opens the window through
	-- the client's own code (TogglePlayerSpellsFrame, then the frame's Show), never through the
	-- chip.
	describe("the talent window opened by the client itself (the N keybind)", function()
		local window

		--- What the binding does: the window shows (its talents tab with it), and the client
		--- runs the window's OnShow scripts, ours among them. No addon code is called first.
		local function pressN()
			window:Show()
			window.TalentsFrame:Show()
		end

		local function closeWindow()
			window:Hide()
		end

		before_each(function()
			Options.register()
			local Chip = require("Chip")
			Chip.refresh(DATA)
			assert.is_true(Chip.current.visible)
			-- The window's addon loads after login: the frame and its talents child appear,
			-- hidden, and ADDON_LOADED fires.
			window = CreateFrame("Frame", "PlayerSpellsFrame", UIParent)
			window.TalentsFrame = CreateFrame("Frame", nil, window)
			window:Hide()
			Options.onEvent(Options.frame, "ADDON_LOADED", "Blizzard_PlayerSpells")
		end)

		-- Spec 2026-11-13-addon-hub 6: the chip is the launcher; it stays up beside the open window.
		it("keeps the chip up with the talent window open", function()
			local Chip = require("Chip")
			pressN()
			assert.is_true(Chip.current.visible)
			assert.is_true(Chip.frame:IsShown())
			closeWindow()
			assert.is_true(Chip.frame:IsShown())
		end)
	end)

	it("redraws the chip on every event the plan names, and tells it about combat", function()
		local Chip = require("Chip")
		local calls = {}
		Chip.refresh = function()
			calls[#calls + 1] = Chip.combat == true
		end
		for _, event in ipairs({ "PLAYER_LEVEL_UP", "TRAIT_CONFIG_UPDATED", "BAG_UPDATE_DELAYED",
			"ZONE_CHANGED_NEW_AREA" }) do
			Options.onEvent(Options.frame, event)
		end
		assert.are.equal(4, #calls)
		Options.onEvent(Options.frame, "PLAYER_REGEN_DISABLED")
		assert.is_true(calls[5])
		Options.onEvent(Options.frame, "PLAYER_REGEN_ENABLED")
		assert.is_false(calls[6])
		for _, event in ipairs(Options.EVENTS) do
			if event == "READY_CHECK" or event == "BAG_UPDATE_DELAYED" or event == "ZONE_CHANGED_NEW_AREA" then
				calls.found = (calls.found or 0) + 1
			end
		end
		assert.are.equal(3, calls.found)
	end)

	it("never raises on an addon message, and counts what Comms raised for /fs diag", function()
		local Comms = require("Comms")
		Comms.failed = 0
		Comms.onEvent = function()
			error("a malformed message")
		end
		assert.has_no.errors(function()
			Options.onEvent(Options.frame, "CHAT_MSG_ADDON", "FS1", "1|hello", "GUILD", "Someone-Realm")
		end)
		assert.are.equal(1, Comms.failed)
	end)

	it("answers a command in chat", function()
		Options.register()
		SlashCmdList["FOREVERSIXTY"]("hello")
		assert.are.equal(1, #state.printed)
	end)

	it("says everything is working on /fs diag when nothing is broken", function()
		require("Theme").reset()
		-- X.3: only with gear in the export and a site that saw this character within a day.
		local key = require("Export").characterKey()
		local now = type(_G.time) == "function" and _G.time() or os.time()
		_G.ForeverSixtyDB = { characters = { [key] = { export = "FS1:1.60.1.70450:warrior:human:0/0/0:head=1" } } }
		_G.ForeverSixtyInbox = { messages = { { type = "ack", character = key,
			export_seen_at = os.date("!%Y-%m-%dT%H:%M:%SZ", now - 600) } } }
		-- The first line is the verdict; a once-only info line about the
		-- data addon may follow it depending on which case ran first.
		assert.are.equal(require("Locale").diagAllWorking, Options.handle("diag")[1])
	end)

	it("lists what this client turned out not to have on /fs diag", function()
		local Theme = require("Theme")
		Theme.reset()
		Theme.note("a client refusal")
		local lines = Options.handle("diag")
		assert.are.equal(require("Locale").diagHeading, lines[1])
		assert.are.equal("Not working:", lines[1])
		assert.are.equal("a client refusal", lines[2])
	end)

	it("writes nothing at logout while the auto-save pref is off", function()
		require("Prefs").setFlag("autoSave", false)
		Options.register()
		Options.onEvent(Options.frame, "PLAYER_LOGOUT")
		assert.is_nil(_G.ForeverSixtyDB and _G.ForeverSixtyDB.characters)
		assert.is_nil(_G.ForeverSixtyDB and _G.ForeverSixtyDB.outbox)
	end)

	it("writes the outbox beside the export at logout", function()
		local savedTime = _G.time
		_G.time = function()
			return 0
		end
		Options.register()
		Options.onEvent(Options.frame, "PLAYER_LOGOUT")
		_G.time = savedTime
		local outbox = _G.ForeverSixtyDB.outbox
		assert.are.equal(1, outbox.format)
		local key = require("Export").characterKey()
		assert.are.equal(_G.ForeverSixtyDB.characters[key].export, outbox.export.code)
		assert.are.equal("FS1:", outbox.export.code:sub(1, 4))
	end)

	-- L4.1 ruling 3: the marks refresh on both events; the equipment event stays
	-- cheap (the tooltip cache and the marks, never a full chip refresh).
	it("refreshes the slot marks on a bag or equipment change, the chip only on the bags", function()
		local SlotMarks, Chip = require("SlotMarks"), require("Chip")
		local marks, chips = 0, 0
		SlotMarks.refresh = function()
			marks = marks + 1
		end
		Chip.refresh = function()
			chips = chips + 1
		end
		Options.onEvent(Options.frame, "PLAYER_EQUIPMENT_CHANGED", 5, false)
		assert.are.equal(1, marks)
		assert.are.equal(0, chips)
		Options.onEvent(Options.frame, "BAG_UPDATE_DELAYED")
		assert.are.equal(2, marks)
		assert.are.equal(1, chips)
	end)

	it("registers the slot marks' hooks at load", function()
		local SlotMarks = require("SlotMarks")
		local registered = 0
		SlotMarks.register = function()
			registered = registered + 1
		end
		Options.register()
		assert.are.equal(1, registered)
		assert.are.equal(Options.data, SlotMarks.data)
	end)

	it("prints the slot marks' bag-addon line on /fs diag", function()
		local SlotMarks = require("SlotMarks")
		require("Theme").reset()
		SlotMarks.diagLine = function()
			return "the bag line"
		end
		local found = false
		for _, line in ipairs(Options.handle("diag")) do
			found = found or line == "the bag line"
		end
		assert.is_true(found)
	end)

	-- L4.1 fix round 1, M1: an item the marks wait on redraws them when it arrives.
	it("hands every item-info event to the slot marks, which act only on an id they wait on", function()
		local SlotMarks = require("SlotMarks")
		local seen = {}
		SlotMarks.onItemInfo = function(itemId)
			seen[#seen + 1] = itemId
		end
		Options.onEvent(Options.frame, "GET_ITEM_INFO_RECEIVED", 400, true)
		assert.are.same({ 400 }, seen)
	end)

	-- L4.1 fix round 3 (re-review minors): the event reaches SlotMarks.refresh (a bag update
	-- keeps the slots' own targets), and the end of combat draws what combat held back.
	it("hands the event to SlotMarks.refresh, and the end of combat to SlotMarks.onCombatEnd", function()
		local SlotMarks, Chip = require("SlotMarks"), require("Chip")
		Chip.refresh = function() end
		local events, ended = {}, 0
		SlotMarks.refresh = function(_, event)
			events[#events + 1] = event or "none"
		end
		SlotMarks.onCombatEnd = function()
			ended = ended + 1
		end
		Options.onEvent(Options.frame, "BAG_UPDATE_DELAYED")
		Options.onEvent(Options.frame, "ZONE_CHANGED_NEW_AREA")
		assert.are.same({ "BAG_UPDATE_DELAYED", "ZONE_CHANGED_NEW_AREA" }, events)
		Options.onEvent(Options.frame, "PLAYER_REGEN_DISABLED")
		assert.are.equal(0, ended)
		Options.onEvent(Options.frame, "PLAYER_REGEN_ENABLED")
		assert.are.equal(1, ended)
	end)
	-- L4.2: the quest and roll events reach the reward marks alone (no other surface
	-- redraws on them); every surface refresh and every item-info event reach them too.
	it("hands the quest and roll events to the reward marks alone", function()
		local RewardMarks, Chip, SlotMarks = require("RewardMarks"), require("Chip"), require("SlotMarks")
		local seen, others = {}, 0
		RewardMarks.onEvent = function(event, rollId)
			seen[#seen + 1] = event .. ":" .. tostring(rollId)
		end
		Chip.refresh = function()
			others = others + 1
		end
		SlotMarks.refresh = Chip.refresh
		for _, event in ipairs({ "QUEST_COMPLETE", "QUEST_ITEM_UPDATE", "QUEST_FINISHED", "START_LOOT_ROLL" }) do
			Options.onEvent(Options.frame, event, 3)
		end
		assert.are.same({ "QUEST_COMPLETE:3", "QUEST_ITEM_UPDATE:3", "QUEST_FINISHED:3", "START_LOOT_ROLL:3" }, seen)
		assert.are.equal(0, others)
	end)

	it("registers the quest and roll events, and the reward marks' quest-log hook, at load", function()
		local RewardMarks = require("RewardMarks")
		local registered = 0
		RewardMarks.register = function()
			registered = registered + 1
		end
		Options.register()
		assert.are.equal(1, registered)
		assert.are.equal(Options.data, RewardMarks.data)
		for _, event in ipairs({ "QUEST_COMPLETE", "QUEST_FINISHED", "START_LOOT_ROLL", "QUEST_ITEM_UPDATE" }) do
			assert.is_true(Options.frame.events[event] == true, event)
		end
	end)

	it("refreshes the reward marks with every surface, and hands them every item-info event", function()
		local RewardMarks = require("RewardMarks")
		local refreshed, info = 0, {}
		RewardMarks.refresh = function()
			refreshed = refreshed + 1
		end
		RewardMarks.onItemInfo = function(itemId)
			info[#info + 1] = itemId
		end
		Options.refreshSurfaces(DATA)
		assert.are.equal(1, refreshed)
		Options.onEvent(Options.frame, "GET_ITEM_INFO_RECEIVED", 201, true)
		assert.are.same({ 201 }, info)
	end)

	-- L4.3 ruling 1: the character-panel tab refreshes on the chip's events (every surface
	-- refresh, the equipment change, the inbox's load).
	it("refreshes the panel tab with every surface, on an equipment change and on the inbox's load", function()
		local PanelTab, Chip, SlotMarks = require("PanelTab"), require("Chip"), require("SlotMarks")
		Chip.refresh = function() end
		SlotMarks.refresh = function() end
		local events = {}
		PanelTab.refresh = function(_, event)
			events[#events + 1] = event or "none"
		end
		Options.onEvent(Options.frame, "BAG_UPDATE_DELAYED")
		Options.onEvent(Options.frame, "PLAYER_EQUIPMENT_CHANGED", 5, false)
		Options.onEvent(Options.frame, "TRAIT_CONFIG_UPDATED")
		Options.readInbox()
		assert.are.same({ "BAG_UPDATE_DELAYED", "PLAYER_EQUIPMENT_CHANGED", "TRAIT_CONFIG_UPDATED", "none" }, events)
	end)

	it("prints the panel tab's line on /fs diag", function()
		local PanelTab = require("PanelTab")
		require("Theme").reset()
		PanelTab.diagLine = function()
			return "the panel line"
		end
		local found = false
		for _, line in ipairs(Options.handle("diag")) do
			found = found or line == "the panel line"
		end
		assert.is_true(found)
	end)

	it("hands the panel tab the data at load", function()
		Options.register()
		assert.are.equal(Options.data, require("PanelTab").data)
	end)

	-- L5.1: the guild tab redraws on the roster it asked for (and nothing else does), its
	-- button is made when the guild frame loads, and /fs diag prints its line.
	it("routes GUILD_ROSTER_UPDATE to the guild tab alone", function()
		local GuildTab, Chip = require("GuildTab"), require("Chip")
		local roster, chip = 0, 0
		GuildTab.onRosterUpdate = function()
			roster = roster + 1
		end
		Chip.refresh = function()
			chip = chip + 1
		end
		local listed = false
		for _, event in ipairs(Options.EVENTS) do
			listed = listed or event == "GUILD_ROSTER_UPDATE"
		end
		assert.is_true(listed)
		Options.onEvent(Options.frame, "GUILD_ROSTER_UPDATE")
		assert.are.equal(1, roster)
		assert.are.equal(0, chip)
	end)

	it("routes PLAYER_GUILD_UPDATE to the guild tab alone", function()
		local GuildTab, Chip = require("GuildTab"), require("Chip")
		local guild, chip = 0, 0
		GuildTab.onGuildUpdate = function()
			guild = guild + 1
		end
		Chip.refresh = function()
			chip = chip + 1
		end
		local listed = false
		for _, event in ipairs(Options.EVENTS) do
			listed = listed or event == "PLAYER_GUILD_UPDATE"
		end
		assert.is_true(listed)
		Options.onEvent(Options.frame, "PLAYER_GUILD_UPDATE", "player")
		assert.are.equal(1, guild)
		assert.are.equal(0, chip)
	end)

	it("refreshes the guild tab with every surface and when an addon (the guild frame) loads", function()
		local GuildTab, Chip, SlotMarks = require("GuildTab"), require("Chip"), require("SlotMarks")
		Chip.refresh = function() end
		SlotMarks.refresh = function() end
		local calls = 0
		GuildTab.refresh = function()
			calls = calls + 1
		end
		Options.refreshSurfaces(DATA)
		Options.onEvent(Options.frame, "ADDON_LOADED", "Blizzard_Communities")
		assert.are.equal(2, calls)
	end)

	it("prints the guild tab's line on /fs diag, and hands it the data at load", function()
		local GuildTab = require("GuildTab")
		require("Theme").reset()
		GuildTab.diagLine = function()
			return "the guild line"
		end
		local found = false
		for _, line in ipairs(Options.handle("diag")) do
			found = found or line == "the guild line"
		end
		assert.is_true(found)
		Options.register()
		assert.are.equal(Options.data, GuildTab.data)
	end)

	-- L7: the ready check reads the auras and the check's events; a member who joins is inspected; /fs ready
	-- reaches it; /fs diag prints its line.
	it("routes the ready check's events and /fs ready to the ready check", function()
		local ReadyCheck, GroupMembers = require("ReadyCheck"), require("GroupMembers")
		local calls = {}
		local function count(name)
			return function(...)
				calls[name] = (calls[name] or 0) + 1
				return { name, ... }
			end
		end
		for _, name in ipairs({ "onAura", "onReadyCheck", "onReadyCheckFinished", "handleReady" }) do
			ReadyCheck[name] = count(name)
		end
		GroupMembers.inspectAll = count("inspectAll")
		local listed = {}
		for _, event in ipairs(Options.EVENTS) do
			listed[event] = true
		end
		for _, event in ipairs({ "GROUP_ROSTER_UPDATE", "INSPECT_READY", "UNIT_AURA", "READY_CHECK",
			"READY_CHECK_FINISHED" }) do
			assert.is_true(listed[event], event)
		end
		Options.onEvent(Options.frame, "GROUP_ROSTER_UPDATE")
		Options.onEvent(Options.frame, "UNIT_AURA", "party1")
		Options.onEvent(Options.frame, "READY_CHECK", "Leader", 35)
		Options.onEvent(Options.frame, "READY_CHECK_FINISHED")
		assert.are.same({ inspectAll = 1, onAura = 1, onReadyCheck = 1, onReadyCheckFinished = 1 }, calls)
		assert.are.same({ "handleReady" }, Options.handle("ready"))
		ReadyCheck.diagLine = function()
			return "the ready line"
		end
		local found = false
		for _, line in ipairs(Options.handle("diag")) do
			found = found or line == "the ready line"
		end
		assert.is_true(found)
		Options.register()
		assert.are.equal(Options.data, ReadyCheck.data)
	end)

	-- L5.3: the loot window's events reach the loot council helper; the item cache feeds a request
	-- waiting on an item; /fs loot and /fs diag reach it; the helper listens once Options registers.
	it("routes the loot events, /fs loot and /fs diag to the loot council helper", function()
		local LootCouncil = require("LootCouncil")
		local calls = {}
		for _, name in ipairs({ "onLootOpened", "onLootClosed", "onItemInfo" }) do
			LootCouncil[name] = function(...)
				calls[name] = (calls[name] or 0) + 1
				calls[name .. "Args"] = { ... }
			end
		end
		local listed = {}
		for _, event in ipairs(Options.EVENTS) do
			listed[event] = true
		end
		assert.is_true(listed.LOOT_OPENED)
		assert.is_true(listed.LOOT_CLOSED)
		Options.onEvent(Options.frame, "LOOT_OPENED", false)
		Options.onEvent(Options.frame, "LOOT_CLOSED")
		Options.onEvent(Options.frame, "GET_ITEM_INFO_RECEIVED", 17076, true)
		assert.are.same({ onLootOpened = 1, onLootClosed = 1, onItemInfo = 1 }, { onLootOpened = calls.onLootOpened,
			onLootClosed = calls.onLootClosed, onItemInfo = calls.onItemInfo })
		assert.are.same({ 17076 }, calls.onItemInfoArgs)
		LootCouncil.command = function(rest)
			return { "loot:" .. rest }
		end
		assert.are.same({ "loot:17076" }, Options.handle("loot 17076"))
		LootCouncil.diagLine = function()
			return "the loot line"
		end
		local found = false
		for _, line in ipairs(Options.handle("diag")) do
			found = found or line == "the loot line"
		end
		assert.is_true(found)
		LootCouncil.registered = nil
		Options.register()
		assert.are.equal(Options.data, LootCouncil.data)
		assert.is_true(LootCouncil.registered)
	end)

	it("redraws the chip on entering the world and on a zone change", function()
		local Chip = require("Chip")
		local calls = 0
		Chip.refresh = function()
			calls = calls + 1
		end
		Options.onEvent(Options.frame, "PLAYER_ENTERING_WORLD")
		Options.onEvent(Options.frame, "ZONE_CHANGED_NEW_AREA")
		assert.are.equal(2, calls)
	end)
end)
