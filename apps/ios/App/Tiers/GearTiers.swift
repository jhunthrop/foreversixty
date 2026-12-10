import DesignSystem
import Models
import SwiftUI

/// The Gear tab's two views (ruling 11): the gear list, and the tier lists beside it.
enum GearSegment: String, CaseIterable, Identifiable, Sendable {
    case gear, tiers

    var id: String { rawValue }

    var title: String {
        switch self {
        case .gear: AppTab.gear.title
        case .tiers: Copy.guidesSegmentTiers
        }
    }

    /// Gear, or in debug builds the `-FSGearSegment tiers` launch argument, so a capture script
    /// shows the tier lists without taps.
    static var launchSegment: GearSegment {
        #if DEBUG
            if let name = UserDefaults.standard.string(forKey: "FSGearSegment"), let segment = GearSegment(rawValue: name) {
                return segment
            }
        #endif
        return .gear
    }
}

enum GearTiers {
    /// A tier row opens that spec's level 60 raid list in Gear.
    static func request(_ row: TierRow) -> BisRequest {
        BisRequest(spec: row.spec, range: BisRange(band: BisRange.lastBand, preset: BisRange.raidPreset))
    }
}

/// Gear's segment bar, pinned under the bar so it stays while the list scrolls.
struct GearSegmentBar: View {
    let selection: GearSegment
    let select: (GearSegment) -> Void

    var body: some View {
        SegmentBar(items: GearSegment.allCases, selection: selection, title: \.title, select: select)
            .padding(.horizontal, FSSpace.space4)
            .padding(.vertical, FSSpace.space2)
            .background(FSColor.ledgerSurfaceCanvas)
    }
}

/// The Tiers segment as drawn from its store's phase: stateless, so snapshots drive every state.
struct GearTiersPage: View {
    let phase: StaticPhase<TiersFile>
    let choice: TierChoice
    let yourSpec: String?
    let now: Date
    var select: (TierChoice) -> Void = { _ in }
    var open: (TierRow) -> Void = { _ in }
    var retry: () -> Void = {}

    var body: some View {
        ScrollView {
            BandPage {
                PageTitle(Copy.guidesSegmentTiers) {
                    if case let .loaded(_, since) = phase, let since {
                        Text(Copy.offlineStrip(time: OfflineStamp.format(since, now: now)))
                            .type(RowType.sub).foregroundStyle(FSColor.ledgerInk2)
                    }
                } trailing: {
                    ShareButton(ShareText.tiers(choice.role), accessibility: Copy.shareAction)
                }
                .padding(.horizontal, FSSpace.space4)
                .padding(.top, FSSpace.space2)
            } content: {
                TiersView(phase: phase, choice: choice, yourSpec: yourSpec, select: select, open: open, retry: retry)
            }
        }
        .tabRootScroll()
        .screenGround()
    }
}
