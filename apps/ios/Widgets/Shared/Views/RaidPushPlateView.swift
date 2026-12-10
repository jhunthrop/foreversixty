import DesignSystem
import Models
import SwiftUI

/// The raid push's plate (dark ledger ios-7), drawn by the notification's content extension over the
/// system's answers: the zone, the countdown to the pull with who has signed, then the role meters
/// against the guild's target (Tanks, Healers, Melee, Ranged), counted Going plus Late as on Home.
/// Without a target the meters give way to the counts line.
/// Shared with the app so its snapshot test draws the same view.
struct RaidPushPlateView: View {
    let raid: RaidView
    var now: Date = .now
    var clock = RaidClock()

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
            Text(Self.pullLine(raid, now: now, clock: clock))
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

    /// `4 h 12 min to the pull, 7:00 pm CST · 24 of 40 signed up`, the pull in the guild's zone as Home's
    /// hero reads it (the span, then its `to the pull` line); the signed count alone once the pull has passed.
    static func pullLine(_ raid: RaidView, now: Date, clock: RaidClock) -> String {
        let seconds = raid.startsAt.timeIntervalSince(now)
        guard seconds >= RaidSpan.minute else { return signedLine(raid) }
        let zone = TimeZone(identifier: raid.guildTimezone) ?? clock.zone
        let toPull = Copy.raidCountdownToPull(time: clock.guildClock(raid.startsAt, guildZone: zone))
        return ["\(RaidSpan.short(seconds)) \(toPull)", signedLine(raid)].joined(separator: separator)
    }

    /// The four roles counted Going, with who is Late in each (`Tanks`, `Healers`, `Melee`, `Ranged`), as Home's plate.
    static func roles(_ raid: RaidView) -> [(label: String, have: Int, want: Int?, late: Int)] {
        let counts = RaidRoleCounts.of(raid)
        let late = RaidRoleCounts.late(raid)
        let target = raid.compTarget
        return [
            (Copy.raidGroupTanks, counts.tanks, target?.tanks, late.tanks),
            (Copy.raidGroupHealers, counts.healers, target?.healers, late.healers),
            (Copy.raidGroupMelee, counts.melee, target?.melee, late.melee),
            (Copy.raidGroupRanged, counts.ranged, target?.ranged, late.ranged),
        ]
    }

    /// The role meters against the guild's target, each with its shortfall; empty without one.
    static func meters(_ raid: RaidView) -> [FSTally.Item] {
        guard raid.compTarget != nil else { return [] }
        return roles(raid).compactMap { role in
            role.want.map { want in
                FSTally.Item(
                    label: role.label, have: role.have, want: want,
                    short: want > role.have ? Copy.raidRoleShortBy(n: want - role.have) : nil, late: RaidRoleCounts.lateNote(role.late)
                )
            }
        }
    }

    /// `Tanks 3 · Healers 6 · Melee 6 · Ranged 8` (Going) when the guild set no target.
    static func countsLine(_ raid: RaidView) -> String {
        roles(raid).map { "\($0.label) \($0.have)" }.joined(separator: separator)
    }

    private static let separator = " · "
}
