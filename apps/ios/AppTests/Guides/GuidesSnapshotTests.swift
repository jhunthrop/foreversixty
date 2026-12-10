@testable import ForeverSixty
import DesignSystem
import Models
import Networking
import SnapshotTesting
import SwiftUI
import Testing
import UIKit

/// Every F9 screen and state on iPhone 17 (402 x 874), at the default size and at AX5, from the
/// W3-C1 fixtures. Recorded on the shared iOS 26.5 simulator like ReportsSnapshotTests; the PNGs
/// double as the review captures in design/reviews/2026-11-01-mobile-guides/build/ios.
/// The app draws dark only (ForeverSixtyApp forces `.dark`), so there is no light capture.
@MainActor
@Suite("Guides snapshots")
struct GuidesSnapshotTests {
    private let now = GuidesTestData.now
    private let build = GuidesTestData.build
    private var offlineSince: Date { now.addingTimeInterval(-2 * 3600) }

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

    /// The Guides root as the menu pushes it, on the N3 bar, as GuidesScreen draws it.
    private func root(_ view: GuidesRootView) -> some View {
        PushedScreen(back: AppTab.home.title) { view.pushedBandBar(Copy.guidesTitle) }
    }

    /// A screen pushed over the Guides root, so the back control shows.
    private func pushed(_ guide: GuideFile? = nil, @ViewBuilder _ content: @escaping () -> some View) -> some View {
        NavigationStack(path: .constant([1])) {
            Color.clear.navigationTitle(Copy.guidesTitle).navigationDestination(for: Int.self) { _ in
                content().screenGround().guideBar(guide)
            }
        }
    }

    private func home(saved: SavedGuides = GuidesTestData.saved(), offline: Date? = nil) throws -> StaticPhase<GuidesHome> {
        .loaded(GuidesHome(build: build, index: try GuidesTestData.index(), saved: saved), offlineSince: offline)
    }

    private func guidesRoot(_ phase: StaticPhase<GuidesHome>, character: AccountCharacter?) -> GuidesRootView {
        GuidesRootView(homePhase: phase, character: character, now: now)
    }

    private func guide(_ file: GuideFile, newData: NewDataState = .none) -> some View {
        pushed(file) {
            GuideReaderView(phase: .loaded(GuideContent(guide: file, build: build), offlineSince: nil), newData: newData, now: now)
        }
    }

    /// One section's region as the reader shows it scrolled there: the strip with that section
    /// current, then the section.
    private func region(_ file: GuideFile, _ section: GuideSection, @ViewBuilder _ content: () -> some View) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            GuideSectionStrip(sections: GuideSection.of(file), current: section) { _ in }
            VStack(alignment: .leading, spacing: 0) {
                StaticSectionLabel(text: section.title)
                content()
            }
            .padding(.horizontal, StaticLayout.gutter)
            Spacer(minLength: 0)
        }
        .frame(maxHeight: .infinity, alignment: .top)
        .screenGround()
    }

    // MARK: F9.1 the tab

    @Test func guides_withCharacter() throws {
        snap(root(guidesRoot(try home(), character: GuidesTestData.lightningbolltz)), "f9-guides-ios")
    }

    @Test func guides_withCharacter_large() throws {
        snap(root(guidesRoot(try home(), character: GuidesTestData.lightningbolltz)), "f9-guides-large-ios", height: 2600, large: true)
    }

    @Test func guides_noCharacter() throws {
        snap(root(guidesRoot(try home(saved: .none), character: nil)), "f9-guides-nochar-ios")
    }

    @Test func guides_loading() {
        snap(root(guidesRoot(.loading, character: GuidesTestData.lightningbolltz)), "f9-loading-ios")
    }

    @Test func guides_error() {
        snap(root(guidesRoot(.failed, character: GuidesTestData.lightningbolltz)), "f9-guides-error-ios")
    }

    // MARK: F9.6 a class page

    @Test func classPage_offlineWithOneUnsaved() throws {
        let loaded = GuidesHome(build: build, index: try GuidesTestData.index(), saved: GuidesTestData.saved())
        snap(pushed {
            ScrollView { GuideClassView(classSlug: "shaman", home: loaded, offlineSince: offlineSince, now: now) { _ in } }
        }, "f9-class-offline-ios")
    }

    @Test func classPage_large() throws {
        let loaded = GuidesHome(build: build, index: try GuidesTestData.index(), saved: GuidesTestData.saved())
        snap(pushed {
            ScrollView { GuideClassView(classSlug: "shaman", home: loaded, offlineSince: nil, now: now) { _ in } }
        }, "f9-class-large-ios", height: 1400, large: true)
    }

    @Test func guide_notCached() {
        snap(pushed { GuideReaderView(phase: .notCached, now: now) }, "f9-guide-notcached-ios")
    }

    // MARK: F9.2 a guide

    @Test func guide_top() throws {
        snap(guide(try GuidesTestData.elemental()), "f9-guide-top-ios")
    }

    @Test func guide_whole() throws {
        snap(guide(try GuidesTestData.elemental()), "f9-guide-whole-ios", height: 5200)
    }

    @Test func guide_large() throws {
        snap(guide(try GuidesTestData.elemental()), "f9-guide-large-ios", height: 2400, large: true)
    }

    @Test func guide_tank() throws {
        snap(guide(try GuidesTestData.protection()), "f9-guide-protection-ios", height: 5600)
    }

    @Test func guide_talents() throws {
        let file = try GuidesTestData.elemental()
        snap(region(file, .talents) { GuideTalentsSection(talents: file.talents, build: build) }, "f9-guide-talents-ios", height: 1300)
    }

    @Test func guide_talents_large() throws {
        let file = try GuidesTestData.elemental()
        snap(region(file, .talents) { GuideTalentsSection(talents: file.talents, build: build) }, "f9-guide-talents-large-ios", height: 3600, large: true)
    }

    @Test func guide_rotation() throws {
        let file = try GuidesTestData.elemental()
        snap(region(file, .rotation) { GuideRotationSection(rotation: file.rotation, build: build) }, "f9-guide-rotation-ios", height: 1500)
    }

    @Test func guide_otherSections() throws {
        let file = try GuidesTestData.fire()
        snap(region(file, .races) {
            VStack(alignment: .leading, spacing: 0) {
                GuideStatsCard(guide: file)
                StaticSectionLabel(text: GuideSection.gear.title)
                GuideGearRow(guide: file) { _ in }
                StaticSectionLabel(text: GuideSection.races.title)
                GuideRacesCard(races: file.races)
                StaticSources(sources: file.sources).padding(.top, StaticLayout.sectionGap)
            }
        }, "f9-guide-sections-ios", height: 1400)
    }

    @Test func guide_newData() throws {
        snap(guide(try GuidesTestData.elemental(), newData: .ready("1.60.1.70800")), "f9-guide-newdata-ios")
    }

    @Test func guide_updateFailed() throws {
        snap(guide(try GuidesTestData.elemental(), newData: .failed("1.60.1.70800")), "f9-guide-updatefailed-ios")
    }

    @Test func guide_loading() {
        snap(pushed { GuideReaderView(phase: .loading, now: now) }, "f9-guide-loading-ios")
    }

    @Test func guide_error() {
        snap(pushed { GuideReaderView(phase: .failed, now: now) }, "f9-guide-error-ios")
    }

    @Test func guide_offline() throws {
        let file = try GuidesTestData.elemental()
        snap(pushed(file) {
            GuideReaderView(phase: .loaded(GuideContent(guide: file, build: build), offlineSince: offlineSince), now: now)
        }, "f9-guide-offline-ios")
    }
}
