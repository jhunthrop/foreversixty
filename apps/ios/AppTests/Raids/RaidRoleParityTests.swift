@testable import ForeverSixty
import Foundation
import Testing

/// The cross-surface parity check: docs/contracts/fixtures/role-parity.json names one raid and the
/// role numbers every surface must give for it. Web (compGaps), Discord (the roster headings), the
/// addon payload (raid_roster) and Android (RaidRoleParityTest) read the same file, so a surface that
/// counts Late into a role fails here and there alike.
@Suite("Raid role parity")
struct RaidRoleParityTests {
    private struct Roles: Decodable {
        let tanks: Int
        let healers: Int
        let melee: Int
        let ranged: Int

        var counts: RaidRoleCounts { RaidRoleCounts(tanks: tanks, healers: healers, melee: melee, ranged: ranged) }
    }

    private struct Parity: Decodable {
        let raid: String
        let going: Roles
        let late: Roles
    }

    @Test("cross-surface parity: roles count Going only, the late stand beside their role")
    func crossSurfaceParity() throws {
        let fixtures = RaidFixture.directory.deletingLastPathComponent() // docs/contracts/fixtures
        let parity = try JSONDecoder().decode(Parity.self, from: Data(contentsOf: fixtures.appending(path: "role-parity.json")))
        let name = parity.raid.replacingOccurrences(of: "app/", with: "").replacingOccurrences(of: ".json", with: "")
        let raid = try RaidFixture.raid(name)
        #expect(RaidRoleCounts.of(raid) == parity.going.counts)
        #expect(RaidRoleCounts.late(raid) == parity.late.counts)
    }
}
