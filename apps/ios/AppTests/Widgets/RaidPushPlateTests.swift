@testable import ForeverSixty
import DesignSystem
import Models
import SnapshotTesting
import SwiftUI
import Testing
import UIKit

/// The raid push's plate (dark ledger ios-7): what it says, and the plate as the content extension
/// draws it over the system's answers.
@MainActor
@Suite("Raid push plate")
struct RaidPushPlateTests {
    /// The app story's clock (`-FSNow` in the captures): 4 h 12 min before the Onyxia pull.
    static let storyNow = Date(timeIntervalSince1970: 1_797_713_280)

    @Test("signed against the size, the meters against the guild's target")
    func lines() throws {
        let raid = try RaidFixture.raid()
        let signed = raid.counts.signedIn + raid.counts.late
        #expect(RaidPushPlateView.signedLine(raid) == raid.size.map { Copy.raidCount(n: signed, size: $0) } ?? Copy.raidCountNoSize(n: signed))
        // The pull as Home's hero reads it, in the guild's zone.
        #expect(RaidPushPlateView.pullLine(raid, now: Self.storyNow, clock: RaidTime.clock) == "4 h 12 min to the pull, 7:00 pm CST · 24 of 40 signed up")
        let meters = RaidPushPlateView.meters(raid)
        // Going by role, as Home's plate: Tanks 3/4, Healers 6/8, Melee 6/12 with 1 late, Ranged 8/16.
        let counts = RaidRoleCounts.of(raid)
        #expect(counts == RaidRoleCounts(tanks: 3, healers: 6, melee: 6, ranged: 8))
        if let target = raid.compTarget {
            #expect(meters.map(\.label) == [Copy.raidGroupTanks, Copy.raidGroupHealers, Copy.raidGroupMelee, Copy.raidGroupRanged])
            #expect(meters.map(\.want) == [target.tanks, target.healers, target.melee, target.ranged])
            #expect(meters.map(\.have) == [counts.tanks, counts.healers, counts.melee, counts.ranged])
            #expect(meters.map(\.late) == [nil, nil, Copy.sharedRaidRoleLate(n: 1), nil])
        } else {
            #expect(meters.isEmpty)
        }
    }

    @Test("the plate as the notification draws it")
    func plate() throws {
        let raid = try RaidFixture.raid()
        let width: CGFloat = 370
        let view = RaidPushPlateView(raid: raid, now: Self.storyNow, clock: RaidTime.clock)
            .frame(width: width)
            .padding(16)
            .background(FSColor.ledgerSurfaceCanvas)
            .preferredColorScheme(.dark)
        let traits = UITraitCollection { $0.userInterfaceStyle = .dark }
        assertSnapshot(
            of: view,
            as: .image(
                precision: SnapshotTolerance.precision, perceptualPrecision: SnapshotTolerance.perceptualPrecision,
                layout: .fixed(width: width + 32, height: 300), traits: traits
            ),
            testName: "ios-push-plate"
        )
    }
}
