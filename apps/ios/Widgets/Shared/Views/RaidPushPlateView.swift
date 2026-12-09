import DesignSystem
import Models
import SwiftUI

/// The raid push's plate (dark ledger ios-7), drawn by the notification's content extension over the
/// system's answers: the zone, who has signed against the size, then the role meters against the
/// guild's target (tanks, healers, damage). Without a target the meters give way to the counts line.
/// Shared with the app so its snapshot test draws the same view.
struct RaidPushPlateView: View {
    let raid: RaidView

    static let pad: CGFloat = 16
    static let gap: CGFloat = 6
    static let zoneSize: CGFloat = 22
    static let lineSize: CGFloat = 14

    var body: some View {
        VStack(alignment: .leading, spacing: Self.gap) {
            Text(raid.zoneName)
                .font(.custom(FSFont.title, size: Self.zoneSize, relativeTo: .title3))
                .foregroundStyle(FSColor.ledgerInk1)
                .accessibilityAddTraits(.isHeader)
            Text(Self.signedLine(raid))
                .font(.custom(FSFont.body, size: Self.lineSize, relativeTo: .subheadline))
                .foregroundStyle(FSColor.ledgerInk2)
            let meters = Self.meters(raid)
            if meters.isEmpty {
                Text(Self.countsLine(raid))
                    .font(.custom(FSFont.body, size: Self.lineSize, relativeTo: .subheadline))
                    .foregroundStyle(FSColor.ledgerInk1)
            } else {
                FSTally(meters).padding(.top, Self.gap)
            }
        }
        .padding(Self.pad)
        .frame(maxWidth: .infinity, alignment: .leading)
        .plate(.framed)
    }

    /// `24 of 40 signed up`, or the count alone without a size.
    static func signedLine(_ raid: RaidView) -> String {
        let signed = raid.counts.signedIn + raid.counts.late
        return raid.size.map { Copy.raidCount(n: signed, size: $0) } ?? Copy.raidCountNoSize(n: signed)
    }

    /// The role meters against the guild's target; empty without one.
    static func meters(_ raid: RaidView) -> [FSTally.Item] {
        guard let target = raid.compTarget else { return [] }
        let counts = raid.counts
        return [
            FSTally.Item(label: Copy.homeRoleTanks, have: counts.tanks, want: target.tanks),
            FSTally.Item(label: Copy.homeRoleHealers, have: counts.healers, want: target.healers),
            FSTally.Item(label: Copy.homeRoleDamage, have: counts.dps, want: target.melee + target.ranged),
        ]
    }

    /// `Tanks 3 · Healers 6 · Damage 15` when the guild set no target.
    static func countsLine(_ raid: RaidView) -> String {
        let counts = raid.counts
        return [
            "\(Copy.homeRoleTanks) \(counts.tanks)", "\(Copy.homeRoleHealers) \(counts.healers)", "\(Copy.homeRoleDamage) \(counts.dps)",
        ].joined(separator: " · ")
    }
}
