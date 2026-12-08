-- addon/tests/style_spec.lua
-- Playstyles (design/specs/2026-12-07-survival-playstyles.md 3.2, 4.7): a style is a variant of one
-- spec key, read whole from Data.lua's specStyles. The style the addon shows is the followed build's,
-- else the saved choice, else the detect rule over the character's ranks, else the default. A style
-- that is not enabled is never followed, saved or inferred.
local helper = require("spec_helper")

local MELEE = { id = "melee", label = "Melee", default = true, fromLevel = 1, logChecked = true, enabled = true }

local function weave(enabled)
	return { id = "weave", label = "Weave", default = false, fromLevel = 60, logChecked = false, enabled = enabled,
		detect = { tab = 2, ownTab = 3, minPoints = 15 } }
end

local function data(enabled)
	return { specStyles = { ["hunter-survival"] = { MELEE, weave(enabled) } } }
end

--- Ranks with `points` spent in each 1-based tab, one cell per tab.
local function ranks(bm, mm, sv)
	return { [1] = { [1] = bm }, [2] = { [1] = mm }, [3] = { [1] = sv } }
end

local SPEC = "hunter-survival"

describe("Style", function()
	local Style

	before_each(function()
		helper.load("Talents")
		Style = helper.load("Style")
	end)

	it("keys a non-default style's data beside the spec, the default by the bare spec", function()
		assert.are.equal("hunter-survival:weave", Style.key(SPEC, "weave"))
		assert.are.equal(SPEC, Style.dataKey(data(true), SPEC, "weave", "bis"))
		assert.are.equal(SPEC, Style.dataKey(data(true), SPEC, "melee", "bis"))
		local withWeave = data(true)
		withWeave.bis = { ["hunter-survival:weave"] = {} }
		assert.are.equal("hunter-survival:weave", Style.dataKey(withWeave, SPEC, "weave", "bis"))
		assert.are.equal(SPEC, Style.dataKey(data(false), SPEC, "weave", "bis"))
	end)

	it("has no styles and no control for a spec without any", function()
		assert.is_nil(Style.list(data(true), "mage-frost"))
		assert.is_nil(Style.default(data(true), "mage-frost"))
		assert.are.same({ style = nil, source = nil }, Style.resolve(data(true), "mage-frost", {}))
	end)

	it("infers weave from 15 Marksmanship points with Survival leading, at 60 only", function()
		assert.are.equal("weave", Style.detect(data(true), SPEC, ranks(0, 20, 31), 60))
		assert.is_nil(Style.detect(data(true), SPEC, ranks(0, 14, 31), 60))
		assert.is_nil(Style.detect(data(true), SPEC, ranks(0, 31, 20), 60))
		assert.is_nil(Style.detect(data(true), SPEC, ranks(0, 20, 31), 59))
	end)

	it("never infers, follows or keeps a style that is switched off", function()
		local off = data(false)
		assert.is_nil(Style.detect(off, SPEC, ranks(0, 20, 31), 60))
		assert.are.same({ style = "melee", source = "default" },
			Style.resolve(off, SPEC, { followed = "weave", saved = "weave", ranks = ranks(0, 20, 31), level = 60 }))
	end)

	it("resolves followed, then saved, then inferred, then the default", function()
		local on = data(true)
		local weaver = ranks(0, 20, 31)
		assert.are.same({ style = "melee", source = "followed" },
			Style.resolve(on, SPEC, { followed = "melee", saved = "weave", ranks = weaver, level = 60 }))
		assert.are.same({ style = "melee", source = "saved" },
			Style.resolve(on, SPEC, { saved = "melee", ranks = weaver, level = 60 }))
		assert.are.same({ style = "weave", source = "inferred" },
			Style.resolve(on, SPEC, { ranks = weaver, level = 60 }))
		assert.are.same({ style = "melee", source = "default" },
			Style.resolve(on, SPEC, { ranks = ranks(0, 5, 46), level = 60 }))
	end)

	it("saves the choice per spec in the saved variables, the default too", function()
		local db = {}
		Style.save(db, data(true), SPEC, "weave")
		assert.are.equal("weave", Style.saved(db, SPEC))
		Style.save(db, data(true), SPEC, "melee")
		assert.are.equal("melee", Style.saved(db, SPEC))
		assert.is_false(Style.save(db, data(false), SPEC, "weave"))
		assert.are.equal("melee", Style.saved(db, SPEC))
		assert.is_false(Style.save(db, data(true), SPEC, "bogus"))
	end)

	it("treats a Data.lua without specStyles as no styles at all", function()
		assert.is_nil(Style.list({}, SPEC))
		assert.is_false(Style.enabled({}, SPEC, "weave"))
	end)
end)
