import Auth
import DesignSystem
import Models
import SwiftUI

/// The Activity tab (flows spec 4.4, mocks ios-activity, -empty, -out): every notification event
/// newest first, by day, unread rows dotted, the group filters (All preselected) and Mark all read.
/// Each row opens its answer (the F4 table); the list is the push inbox. Under it, What changed
/// (ruling 11): the key dates and the changelog, signed in or out.
struct ActivityScreen: View {
    let session: SessionStore?
    let build: String
    let onUnread: (Int) -> Void
    let open: (IntentDestination) -> Void
    @State private var model: ActivityModel
    @State private var changes: ChangesStore
    /// A changelog entry pushed from What changed, by its id.
    @State private var entry: String?
    @Environment(\.scenePhase) private var scenePhase

    init(
        service: any ActivityService, changes: StaticDependencies, session: SessionStore?, build: String,
        onUnread: @escaping (Int) -> Void, open: @escaping (IntentDestination) -> Void
    ) {
        self.session = session
        self.build = build
        self.onUnread = onUnread
        self.open = open
        _model = State(initialValue: ActivityModel(service: service))
        _changes = State(initialValue: ChangesStore(source: changes.source, now: changes.now))
    }

    private var whatChanged: ActivityChanges {
        ActivityChanges(dates: changes.dates, changelog: changes.changelog)
    }

    var body: some View {
        NavigationStack {
            Group {
                if session?.phase.isSignedIn == false {
                    ActivitySignedOutView(
                        signingIn: session?.phase == .signingIn, changes: whatChanged,
                        openEntry: { entry = $0.id }, retryChanges: { Task { await changes.load() } }
                    ) {
                        Task { await session?.signIn(deviceName: UIDevice.current.name) }
                    }
                    .refreshable { await changes.load() }
                } else {
                    ActivityView(
                        phase: model.phase, sections: ActivitySections(model.rows, filter: model.filter, now: AppClock.now()),
                        filter: model.filter, build: build, changes: whatChanged, older: model.hasOlder ? (model.loadingMore ? .loading : .ready) : nil,
                        actions: ActivityActions(
                            select: { model.filter = $0 },
                            markAllRead: { Task { await model.markAllRead() } },
                            open: { row in
                                let link = URL(string: row.link)
                                PushLanding.destination(kind: row.kind, link: link, data: [:]).map(open)
                            },
                            more: { Task { await model.loadMore() } },
                            retry: { Task { await model.load() } },
                            openEntry: { entry = $0.id },
                            retryChanges: { Task { await changes.load() } }
                        )
                    )
                    .refreshable {
                        async let feed: Void = model.load()
                        async let news: Void = changes.load()
                        _ = await (feed, news)
                    }
                }
            }
            // Dark ledger ios-5: the short bar, the title and Mark all read on the canvas, the chips under it.
            .tabRootBar(AppTab.activity.title)
            .searchButton()
            .tabRootChrome()
            .navigationDestination(item: $entry) { id in
                let found = changes.changelog.value?.entries.first { $0.id == id }
                ScrollView { if let found { ChangelogEntryView(entry: found) } }
                    .screenGround()
                    .pushedBandBar(found?.title ?? Copy.changesList)
            }
        }
        .task {
            model.onUnread = onUnread
            await model.load()
        }
        .task { await changes.load() }
        .onChange(of: scenePhase) { _, phase in
            if phase == .active { Task { await model.load() } }
        }
    }
}

/// What the view hands back.
struct ActivityActions {
    var select: (ActivityFilter) -> Void = { _ in }
    var markAllRead: () -> Void = {}
    var open: (ActivityRow) -> Void = { _ in }
    var more: () -> Void = {}
    var retry: () -> Void = {}
    var openEntry: (ChangelogEntry) -> Void = { _ in }
    var retryChanges: () -> Void = {}
}

/// What changed as Activity draws it (ruling 11): nil dates while they are read.
struct ActivityChanges: Equatable {
    let dates: [KeyDateRow]?
    let changelog: StaticPhase<Changelog>
}

/// What changed under the feed: the key dates, then the changelog; each fails on its own.
/// No parity region: the app mocks have no What changed section yet, so its goldens
/// (`activity-changes-*`) and the persona gate cover it.
struct ActivityChangesSection: View {
    let changes: ActivityChanges
    var open: (ChangelogEntry) -> Void = { _ in }
    var retry: () -> Void = {}

    var body: some View {
        ChangesView(dates: changes.dates, changelog: changes.changelog, open: open, retry: retry)
    }
}

struct ActivityView: View {
    let phase: ActivityModel.Phase
    let sections: ActivitySections
    let filter: ActivityFilter
    let build: String
    let changes: ActivityChanges
    /// Show older at the list's end (i1): nil with no older page.
    var older: OlderState?
    var actions = ActivityActions()

    enum OlderState: Equatable { case ready, loading }

    var body: some View {
        ScrollView {
            BandPage {
                VStack(alignment: .leading, spacing: FSSpace.space3) {
                    PageTitle(AppTab.activity.title) {
                        EmptyView()
                    } trailing: {
                        if hasUnread {
                            Button(Copy.activityMarkAllRead, action: actions.markAllRead).buttonStyle(GoldLinkStyle())
                        }
                    }
                    // The chips scroll to the edge; the title's line keeps the side margin for Mark all read.
                    .padding(.trailing, FSSpace.space4)
                    // Nothing to filter with no rows at all: no chips under the title.
                    if !isEmpty { ActivityFilterChips(filter: filter, select: actions.select) }
                }
                .padding(.leading, FSSpace.space4)
                .padding(.top, FSSpace.space2)
            } content: {
                switch phase {
                case .loading:
                    ProgressView().frame(maxWidth: .infinity).padding(.top, FSSpace.space6)
                case .failed:
                    PanelBlock {
                        Button(action: actions.retry) { PanelRow(Copy.commonTryAgain, last: true) }.buttonStyle(RowPressStyle())
                    }
                case .loaded where sections.sections.isEmpty:
                    ActivityNote(text: Copy.activityEmpty).parityRegion(ParityRegionName("section-empty"))
                case .loaded:
                    ForEach(Array(sections.sections.enumerated()), id: \.element.id) { index, section in
                        daySection(section, first: index == 0)
                    }
                    if let older {
                        // The same words as Android, left-aligned under the list as the web's pager link
                        // (round 4, row 7), a 44 pt target; disabled while the page loads.
                        Button(action: actions.more) {
                            Text(Copy.activityMore).type(FSType.bodyStrong).foregroundStyle(FSColor.ledgerMetalGilt)
                                .frame(minHeight: FSTarget.min)
                                .contentShape(.rect)
                        }
                        .buttonStyle(RowPressStyle())
                        .disabled(older == .loading)
                        .parityItem(.button)
                        .frame(maxWidth: .infinity, alignment: .leading)
                    }
                }
                ActivityChangesSection(changes: changes, open: actions.openEntry, retry: actions.retryChanges)
            }
        }
        .tabRootScroll()
        .screenGround()
    }

    private var isEmpty: Bool {
        if case .loaded = phase { return sections.sections.isEmpty && filter == .all }
        return false
    }

    private var hasUnread: Bool {
        sections.sections.contains { $0.rows.contains { !$0.row.read } }
    }

    /// A day's group (ios-5): the muted label on its gilt rule, the rows on one plate.
    private func daySection(_ section: ActivitySections.Section, first: Bool) -> some View {
        VStack(alignment: .leading, spacing: FSSpace.space2) {
            GroupRule(section.day.title).padding(.horizontal, FSSpace.space1)
            PanelBlock {
                ForEach(Array(section.rows.enumerated()), id: \.element.id) { index, item in
                    Button { actions.open(item.row) } label: {
                        ActivityRowView(row: item.row, line: item.row.body, meta: item.when, build: build, last: index == section.rows.count - 1)
                    }
                    .buttonStyle(RowPressStyle())
                }
            }
        }
        .parityRegion(.section(section.day.title))
    }
}

/// Activity's group chips on the band (round 5): 36 pt faces in 44 pt targets, the selected one in
/// the gold selection as the Segmented, scrolling sideways under a
/// trailing fade.
struct ActivityFilterChips: View {
    let filter: ActivityFilter
    let select: (ActivityFilter) -> Void

    static let face: CGFloat = 36
    static let radius: CGFloat = 8
    /// How far the row fades out at its trailing edge, so a cut chip reads as more to scroll.
    static let fade: CGFloat = FSSpace.space6

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: FSSpace.space2) {
                ForEach(ActivityFilter.allCases) { item in
                    Button(item.title) { select(item) }
                        .buttonStyle(ChipStyle(on: item == filter))
                        .accessibilityAddTraits(item == filter ? .isSelected : [])
                }
            }
            .padding(.trailing, FSSpace.space4)
            .padding(.top, 2)
            .padding(.bottom, FSSpace.space2)
        }
        .mask {
            HStack(spacing: 0) {
                Color.black
                LinearGradient(colors: [.black, .clear], startPoint: .leading, endPoint: .trailing).frame(width: Self.fade)
            }
        }
        .parityRegion(.controls)
        .padding(.leading, FSSpace.space4)
    }

    private struct ChipStyle: ButtonStyle {
        let on: Bool

        func makeBody(configuration: Configuration) -> some View {
            configuration.label
                .type(FSType.chip)
                .foregroundStyle(on ? FSColor.ledgerMetalGiltHi : FSColor.ledgerInk1)
                .padding(.horizontal, FSSpace.space4)
                .frame(height: ActivityFilterChips.face)
                .background { if on { GoldSelection(RoundedRectangle(cornerRadius: ActivityFilterChips.radius)) } }
                .overlay { if configuration.isPressed { LedgerPress.veil.clipShape(.rect(cornerRadius: ActivityFilterChips.radius)) } }
                .overlay { if !on { RoundedRectangle(cornerRadius: ActivityFilterChips.radius).strokeBorder(FSColor.ledgerLineInset, lineWidth: FSStroke.hairline) } }
                // The 36 pt face in its 44 pt target.
                .padding(.vertical, (FSTarget.min - ActivityFilterChips.face) / 2)
                .contentShape(.rect)
                .parityItem(.button)
        }
    }
}

/// One line on a panel (Activity empty, signed out).
struct ActivityNote: View {
    let text: String

    var body: some View {
        PanelBlock {
            Text(text).type(FSType.small).foregroundStyle(FSColor.ledgerInk1).padding(.vertical, FSSpace.space2)
        }
    }
}

/// Activity signed out (mock ios-activity-out): what arrives here, and Sign in.
struct ActivitySignedOutView: View {
    let signingIn: Bool
    let changes: ActivityChanges
    var openEntry: (ChangelogEntry) -> Void = { _ in }
    var retryChanges: () -> Void = {}
    let signIn: () -> Void

    var body: some View {
        ScrollView {
            BandPage {
                EmptyView()
            } content: {
                PanelBlock {
                    Text(Copy.activityOut).type(FSType.small).foregroundStyle(FSColor.ledgerInk1).padding(.vertical, FSSpace.space2)
                    FSButton(Copy.signinButton, kind: .primary, action: signIn)
                        .disabled(signingIn)
                        .padding(.vertical, FSSpace.space3)
                }
                .parityRegion(ParityRegionName("section-activity"))
                ActivityChangesSection(changes: changes, open: openEntry, retry: retryChanges)
            }
        }
        .screenGround()
    }
}
