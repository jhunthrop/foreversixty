@testable import ForeverSixty
import Foundation
import Models
import Testing

@Suite("Guides logic")
struct GuidesLogicTests {
    // MARK: F9.1 the tab

    @Test func grid_isTheNineClassesInIndexOrder() throws {
        let cells = GuidesIndexLogic.cells(try GuidesTestData.index())
        #expect(cells.map(\.classSlug) == ["warrior", "paladin", "hunter", "rogue", "priest", "shaman", "mage", "warlock", "druid"])
        #expect(cells.first?.name == "Warrior")
    }

    @Test func yourGuide_isTheCharactersSpec() throws {
        let index = try GuidesTestData.index()
        let mine = try #require(GuidesIndexLogic.yourGuide(index, character: GuidesTestData.lightningbolltz))
        #expect(mine.spec == "shaman-elemental")
        #expect(mine.title == "Elemental Shaman")
        #expect(GuideCopy.cardMeta(mine) == "DPS · Updated 1 Nov")
        #expect(GuidesIndexLogic.yourGuide(index, character: nil) == nil)
    }

    @Test func yourGuide_absentForAnUnknownSpec() throws {
        let nobody = GuidesTestData.character(name: "Nospec", className: "shaman", spec: "Tidecaller", race: "orc")
        #expect(GuidesIndexLogic.yourGuide(try GuidesTestData.index(), character: nobody) == nil)
    }

    @Test func classPage_listsTheClassSpecsInTreeOrder() throws {
        let specs = GuidesIndexLogic.specs(of: "shaman", in: try GuidesTestData.index())
        #expect(specs.map(\.spec) == ["shaman-elemental", "shaman-enhancement", "shaman-restoration"])
        #expect(GuideCopy.rowMeta(specs[2]) == "Healer · Updated 1 Nov")
    }

    @Test func saved_footerNamesTheClassesAndTheSize() throws {
        let index = try GuidesTestData.index()
        let saved = GuidesTestData.saved()
        #expect(saved.isSaved("shaman-elemental"))
        #expect(!saved.isSaved("shaman-enhancement"))
        #expect(saved.footer(index) == "Saved on this phone: Warrior, Shaman · 32 KB")
        #expect(SavedGuides(bytes: [:]).footer(index) == "Nothing is saved on this phone yet. Open a guide once and it stays.")
    }

    // MARK: F9.2 a guide

    @Test func sections_areTheGuidesOwnInReadingOrder() throws {
        let guide = try GuidesTestData.elemental()
        let sections = GuideSection.of(guide)
        #expect(sections == [.overview, .talents, .rotation, .stats, .gear, .races])
        #expect(GuideSection.a11y(.talents, in: sections) == "Talents, section 2 of 6")
    }

    @Test func head_namesTheRecommendedRaces() throws {
        let guide = try GuidesTestData.elemental()
        #expect(GuideCopy.title(guide) == "Elemental Shaman")
        #expect(GuideCopy.headMeta(guide) == "Updated 1 Nov · Recommended races: Dwarf, Orc")
        #expect(GuideCopy.shareURL(guide).absoluteString == "https://foreversixty.gg/guides/shaman/elemental")
    }

    @Test func statChips_areNumberedInOrder() throws {
        let chips = GuideCopy.statChips(try GuidesTestData.elemental())
        #expect(chips.first?.number == 1)
        #expect(chips.first?.stat == "Spell power")
        #expect(chips.first?.a11y == "Priority 1, Spell power")
        #expect(chips.count == 7)
    }

    @Test func talents_rankWordsAndBuildRows() throws {
        let guide = try GuidesTestData.elemental()
        let lavaBurst = try #require(guide.talents.key.first { $0.name == "Lava Burst" })
        #expect(GuideCopy.ranks(lavaBurst) == "1 rank")
        let fury = try #require(guide.talents.key.first { $0.name == "Elemental Fury" })
        #expect(GuideCopy.ranks(fury) == "5 ranks")
        let rows = GuideBuildRows.rows(guide.talents)
        #expect(rows.map(\.title) == ["Raid build", "Leveling build"])
        // The builds are live guide data (data contracts are floors): each total is the three trees'
        // points, and the raid build at 60 spends all 51.
        let points = rows.map { $0.totals.split(separator: "/").compactMap { Int($0.trimmingCharacters(in: .whitespaces)) } }
        #expect(points.allSatisfy { $0.count == 3 && $0.allSatisfy { $0 >= 0 } })
        #expect(points.first?.reduce(0, +) == 51)
        #expect(points.allSatisfy { $0.reduce(0, +) <= 51 })
    }

    @Test func rotation_numbersEachListAndPrintsRanks() throws {
        let groups = RotationRows.groups(try GuidesTestData.elemental().rotation)
        #expect(groups.map(\.title) == ["Opener", "Priority", "Cooldowns"])
        let priority = try #require(groups.first { $0.title == "Priority" })
        #expect(priority.rows.map(\.number) == Array(1...8))
        #expect(priority.rows.first?.spell.name == "Lava Burst")
        #expect(priority.rows.first?.rankText == "Rank 4")
        let cooldowns = try #require(groups.last)
        #expect(cooldowns.rows.first?.rankText == nil)
        let fireNova = try #require(priority.rows.first { $0.spell.name == "Fire Nova" })
        #expect(fireNova.spell.icon == nil && fireNova.hasTile)
        #expect(cooldowns.rows.last?.hasTile == false)
        #expect(RotationRows.groups(nil).isEmpty)
    }

    @Test func gearRow_namesTheSpecAndPreset() throws {
        let guide = try GuidesTestData.elemental()
        #expect(GuideCopy.gearRow(guide) == "Best in slot for Elemental · 60 · Raid-ready, Phase 1")
    }

    // MARK: Sync

    @Test func prefetch_isTheCharactersClassesSpecs() throws {
        let specs = GuidesSync.specs(in: try GuidesTestData.index(), classes: ["shaman", "warrior"])
        #expect(specs == ["warrior-arms", "warrior-fury", "warrior-protection", "shaman-elemental", "shaman-enhancement", "shaman-restoration"])
    }

    @Test func sync_runsHourly() {
        let now = GuidesTestData.now
        #expect(GuidesSync.isDue(last: nil, now: now))
        #expect(!GuidesSync.isDue(last: now.addingTimeInterval(-60), now: now))
        #expect(GuidesSync.isDue(last: now.addingTimeInterval(-3601), now: now))
    }
}
