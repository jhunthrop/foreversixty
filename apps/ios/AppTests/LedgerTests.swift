import DesignSystem
@testable import ForeverSixty
import Testing
import UIKit

/// The dark ledger's native pieces: the wax seal's level, the tier plates, the menu glyphs and the
/// leather assets in the bundle.
struct LedgerTests {
    @Test("A guild at level 0, or no guild, shows the level I seal", arguments: [nil, 0, -1] as [Int?])
    func sealFloorsAtLevelOne(level: Int?) {
        #expect(WaxSeal.shown(level) == 1)
    }

    @Test("Boost levels I to III show their own seal and cap at III", arguments: [(1, 1), (2, 2), (3, 3), (7, 3)])
    func sealLevels(level: Int, shown: Int) {
        #expect(WaxSeal.shown(level) == shown)
    }

    @Test("Every seal level, the leather tile and the gilt corner are in the bundle")
    func assetsShip() {
        for name in ["seal-boost-1", "seal-boost-2", "seal-boost-3", "leather-tile", "gilt-corner"] {
            #expect(UIImage(named: name) != nil, "\(name) is missing")
        }
    }

    @Test("Every menu row has its glyph in the bundle")
    func menuGlyphsShip() {
        for destination in MenuDestination.allCases {
            #expect(UIImage(named: destination.glyph) != nil, "\(destination.glyph) is missing")
        }
    }

    @Test("Tier plates letter S to D in order")
    func tierGrades() {
        #expect(TierGrade.allCases.map(\.rawValue) == ["S", "A", "B", "C", "D"])
    }
}
