@testable import ForeverSixty
import Foundation
import Models
import Routing
import Testing

/// Ruling 11: a tier row opens that spec's level 60 raid list in Gear.
@Suite("Tier row opens BiS")
struct TierRowOpensBisTests {
    @Test func aTierRowAsksGearForItsSpecsRaidList() throws {
        let list = TiersLogic.list(try StaticTestData.tiers(), choice: TierChoice(role: .dps, faction: .horde))
        let row = try #require(list.rows.first { $0.spec == "mage-fire" })
        let request = GearTiers.request(row)
        #expect(request.spec == "mage-fire")
        #expect(request.range == BisRange(band: 60, preset: BisRange.raidPreset))
    }

    @Test func everyTierRowNamesASpecTheBisCatalogKnows() throws {
        let catalog = SpecCatalog.bundled()
        let file = try StaticTestData.tiers()
        let lists = [file.factions.horde, file.factions.alliance].flatMap { [$0.dps, $0.tank, $0.healer] }
        for row in lists.flatMap(\.rows) {
            #expect(catalog.spec(GearTiers.request(row).spec) != nil, "\(row.spec) has no BiS list")
        }
    }

    @MainActor
    @Test func theTierListRowAndTheTiersLinkAskGearForTiers() {
        let router = BisRouter()
        #expect(router.tiersRequest == nil)
        router.openTiers()
        let first = router.tiersRequest
        #expect(first != nil)
        router.openTiers()
        #expect(router.tiersRequest != first)
    }

    @MainActor
    @Test("/app/bis/warrior-fury opens Gear on warrior fury 60")
    func theBisLinkOpensTheRaidList() throws {
        let link = try #require(DeepLink(url: URL(string: "https://foreversixty.gg/app/bis/warrior-fury")!))
        #expect(BisRouter.handles(link))
        let router = BisRouter()
        router.open(link)
        #expect(router.request?.spec == "warrior-fury")
        #expect(router.request?.range == .raid)
    }
}

/// Ruling 11: Gear shows its list and, beside it, the tier lists; always on, no switch.
@Suite("Gear shows the Tiers segment")
struct GearShowsTiersSegmentTests {
    @Test func gearHasGearThenTiers() {
        #expect(GearSegment.allCases == [.gear, .tiers])
        #expect(GearSegment.gear.title == AppTab.gear.title)
        #expect(GearSegment.tiers.title == "Tier lists")
    }

    @Test func gearOpensOnItsList() {
        #expect(GearSegment.launchSegment == .gear)
    }
}
