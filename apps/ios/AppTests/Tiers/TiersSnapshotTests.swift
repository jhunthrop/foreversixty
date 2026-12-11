@testable import ForeverSixty
import DesignSystem
import Models
import SnapshotTesting
import SwiftUI
import Testing
import UIKit

/// Gear's Tiers segment and Activity's What changed (ruling 11) on iPhone 17 (402 x 874), at the
/// default size and at AX5, from the W3-C1 fixtures.
@MainActor
@Suite("Tiers and What changed snapshots")
struct TiersSnapshotTests {
    private let now = StaticTestData.now

    private func snap(_ view: some View, _ name: String, height: CGFloat = 874, large: Bool = false) {
        let traits = UITraitCollection { traits in
            traits.userInterfaceStyle = .dark
            traits.preferredContentSizeCategory = large ? .accessibilityExtraExtraExtraLarge : .large
        }
        let config = ViewImageConfig(safeArea: SimsSnapshotTests.safeArea, size: CGSize(width: SimsSnapshotTests.phone.width, height: height), traits: traits)
        let sized = view
            .environment(\.itemIconSource, RepoItemIconSource())
            .environment(\.dynamicTypeSize, large ? .accessibility5 : .large)
            .preferredColorScheme(.dark)
        assertSnapshot(
            of: sized,
            as: .image(precision: SnapshotTolerance.precision, perceptualPrecision: SnapshotTolerance.perceptualPrecision, layout: .device(config: config), traits: traits),
            testName: name
        )
    }

    /// The Gear tab on its Tiers segment, as BisScreen draws it.
    private func tiers(_ choice: TierChoice, character: AccountCharacter?, phase: StaticPhase<TiersFile>? = nil) throws -> some View {
        let page = GearTiersPage(
            phase: try phase ?? .loaded(StaticTestData.tiers(), offlineSince: nil), choice: choice,
            yourSpec: TiersLogic.specKey(character, specs: SpecCatalog.bundled()), now: now
        )
        return NavigationStack {
            page
                .safeAreaInset(edge: .top, spacing: 0) { GearSegmentBar(selection: .tiers) { _ in } }
                .tabRootBar(AppTab.gear.title)
        }
    }

    // MARK: Gear, Tiers

    @Test func tiers_dps() throws {
        snap(try tiers(TierChoice(role: .dps, faction: .horde), character: StaticTestData.emberquill), "gear-tiers-dps-ios", height: 2200)
    }

    @Test func tiers_first() throws {
        snap(try tiers(TierChoice(role: .dps, faction: .horde), character: StaticTestData.gorvash), "gear-tiers-first-ios")
    }

    @Test func tiers_tank() throws {
        snap(try tiers(TierChoice(role: .tank, faction: .horde), character: StaticTestData.tank), "gear-tiers-tank-ios")
    }

    @Test func tiers_healer() throws {
        snap(try tiers(TierChoice(role: .healer, faction: .horde), character: StaticTestData.healer), "gear-tiers-healer-ios")
    }

    @Test func tiers_noCharacter() throws {
        snap(try tiers(.fallback, character: nil), "gear-tiers-nochar-ios")
    }

    @Test func tiers_large() throws {
        snap(try tiers(TierChoice(role: .dps, faction: .horde), character: StaticTestData.emberquill), "gear-tiers-large-ios", height: 4200, large: true)
    }

    @Test func tiers_loading() throws {
        snap(try tiers(.fallback, character: StaticTestData.emberquill, phase: .loading), "gear-tiers-loading-ios")
    }

    @Test func tiers_error() throws {
        snap(try tiers(.fallback, character: StaticTestData.emberquill, phase: .failed), "gear-tiers-error-ios")
    }

    // MARK: Activity, What changed

    private func changes(_ changelog: StaticPhase<Changelog>) throws -> some View {
        let changes = ActivityChanges(dates: KeyDatesLogic.rows(try StaticTestData.dates(), now: now), changelog: changelog)
        return ScrollView {
            BandPage { EmptyView() } content: { ActivityChangesSection(changes: changes) }
        }
        .screenGround()
    }

    @Test func changes() throws {
        snap(try changes(.loaded(try StaticTestData.changelog(), offlineSince: nil)), "activity-changes-ios", height: 1400)
    }

    @Test func changes_large() throws {
        snap(try changes(.loaded(try StaticTestData.changelog(), offlineSince: nil)), "activity-changes-large-ios", height: 4000, large: true)
    }

    @Test func changes_error() throws {
        snap(try changes(.failed), "activity-changes-error-ios")
    }

    @Test func changes_entry() throws {
        let entry = try #require(try StaticTestData.changelog().entries.first)
        snap(NavigationStack { ScrollView { ChangelogEntryView(entry: entry) }.screenGround().pushedBandBar(entry.title) }, "activity-changes-entry-ios")
    }
}
