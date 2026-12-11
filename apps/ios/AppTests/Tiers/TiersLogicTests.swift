@testable import ForeverSixty
import Foundation
import Models
import Testing

@Suite("Tiers and What changed logic")
struct TiersLogicTests {
    // MARK: tier lists

    @Test func tierChoice_defaultsToTheCharacter() {
        let specs = SpecCatalog.bundled()
        #expect(TierChoice.defaults(StaticTestData.tank, specs: specs) == TierChoice(role: .tank, faction: .horde))
        #expect(TierChoice.defaults(nil, specs: specs) == TierChoice(role: .dps, faction: .horde))
        let alliance = StaticTestData.character(name: "Lumen", className: "priest", spec: "Holy", race: "human", faction: "alliance")
        #expect(TierChoice.defaults(alliance, specs: specs) == TierChoice(role: .healer, faction: .alliance))
    }

    @Test func tierRows_keepTheFilesOrderAndMarkYours() throws {
        let list = TiersLogic.list(try StaticTestData.tiers(), choice: TierChoice(role: .dps, faction: .horde))
        let rows = TiersLogic.rows(list, yourSpec: "mage-fire")
        #expect(rows.map(\.row.rank) == Array(1...rows.count))
        #expect(rows.first?.row.spec == "warrior-fury")
        #expect(rows.first?.gap == "Top")
        #expect(rows.filter(\.isYours).map(\.row.spec) == ["mage-fire"])
        #expect(rows.first?.letter == "S")
    }

    @Test func tierRow_tieMarksTheGap() throws {
        let list = TiersLogic.list(try StaticTestData.tiers(), choice: TierChoice(role: .dps, faction: .horde))
        let rows = TiersLogic.rows(list, yourSpec: nil)
        let tied = try #require(rows.first { $0.row.tie != nil })
        #expect(tied.gap == "≈ \(tied.row.gapText)")
        #expect(tied.a11y.hasSuffix(", Within 1 percent of the next spec"))
    }

    @Test func tierRow_a11yReadsRankTierAndGap() throws {
        let list = TiersLogic.list(try StaticTestData.tiers(), choice: TierChoice(role: .dps, faction: .horde))
        let rows = TiersLogic.rows(list, yourSpec: nil)
        #expect(rows[0].a11y == "Fury Warrior, rank 1 of \(rows.count), tier S, top spec, Troll")
        #expect(rows[1].a11y == "Arms Warrior, rank 2 of \(rows.count), tier S, 4.1 percent behind the top, Orc")
    }

    @Test func tankAndHealer_haveNoLettersAndShowTheMetric() throws {
        let file = try StaticTestData.tiers()
        let tanks = TiersLogic.rows(TiersLogic.list(file, choice: TierChoice(role: .tank, faction: .horde)), yourSpec: nil)
        #expect(tanks.allSatisfy { $0.letter == nil })
        #expect(tanks.first?.metric == "365")
        #expect(tanks.first?.a11y == "Protection Warrior, rank 1 of 3, top spec, Tauren")
    }

    @Test func callout_isTheCharactersRowWithTheLastNote() throws {
        let list = TiersLogic.list(try StaticTestData.tiers(), choice: TierChoice(role: .dps, faction: .horde))
        let callout = try #require(TiersLogic.callout(list, yourSpec: "warrior-fury"))
        #expect(callout.row.title == "Fury Warrior is 1st of 20 DPS specs.")
        #expect(callout.row.detail == "Level with the top spec.")
        #expect(callout.note == list.notes.last)
        #expect(TiersLogic.callout(list, yourSpec: nil) == nil)
        #expect(TiersLogic.callout(list, yourSpec: "priest-holy") == nil)
    }

    @Test func yourSpec_isTheCatalogKey() {
        #expect(TiersLogic.specKey(StaticTestData.emberquill, specs: SpecCatalog.bundled()) == "mage-fire")
        #expect(TiersLogic.specKey(nil, specs: SpecCatalog.bundled()) == nil)
    }

    // MARK: what changed

    @Test func keyDates_dropThePastSortAndRun() throws {
        let rows = KeyDatesLogic.rows(try StaticTestData.dates(), now: StaticTestData.now)
        #expect(rows.map(\.label) == ["Name reservation", "First raids"])
        #expect(rows[0].running == "Name reservation open through Nov 3")
        #expect(rows[0].note == nil)
        #expect(rows[1].running == nil)
        #expect(rows[1].note == "Barrow Deeps · Hyjal Summit · Onyxia")
        #expect(rows[1].key == "Dec 9")
    }

    @Test func changelog_rowsCarryDateAndTag() throws {
        let rows = ChangelogLogic.rows(try StaticTestData.changelog())
        #expect(rows.first?.date == "28 Oct")
        #expect(rows.first?.title == "The log coach is here.")
        #expect(rows.first?.tag == "Site")
        #expect(ChangelogLogic.tag("game") == "Game")
        #expect(ChangelogLogic.tag("patch") == "Game")
    }

    @Test func newData_onlyForAnotherBuild() {
        #expect(NewDataCheck.state(shown: "a", latest: "b") == .ready("b"))
        #expect(NewDataCheck.state(shown: "a", latest: "a") == .none)
        #expect(NewDataCheck.state(shown: "a", latest: nil) == .none)
    }
}

@MainActor
@Suite("Tiers and What changed stores")
struct StaticStoresTests {
    @Test func tiers_load() async {
        let store = TiersStore(source: FixtureStaticSource(), choice: .fallback)
        await store.load()
        #expect(store.phase.value?.factions.horde.dps.rows.first?.spec == "warrior-fury")
    }

    @Test func tiers_failInTheirRegion() async {
        let source = FixtureStaticSource()
        source.failing = true
        let store = TiersStore(source: source, choice: .fallback)
        await store.load()
        #expect(store.phase == .failed)
    }

    @Test func tiers_offlineAndNeverSaved_saysSo() async {
        let source = FixtureStaticSource()
        source.offline = true
        let store = TiersStore(source: source, choice: .fallback)
        await store.load()
        #expect(store.phase == .notCached)
    }

    @Test func changes_loadDatesAndTheChangelog() async {
        let store = ChangesStore(source: FixtureStaticSource(), now: { StaticTestData.now })
        await store.load()
        #expect(store.dates?.map(\.label) == ["Name reservation", "First raids"])
        #expect(store.changelog.value?.entries.isEmpty == false)
    }
}
