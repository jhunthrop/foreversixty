import DesignSystem
import Models
import Routing
import SwiftUI
import UIKit

/// F4.2 the raid page: loads, then draws `RaidPageContent`.
struct RaidPageScreen: View {
    @State private var model: RaidPageModel
    let clock: RaidClock
    let now: () -> Date
    let currentKey: String?
    let guildName: String
    let guildURL: URL?
    let openNight: (Int64) -> Void
    let back: () -> Void
    let scrollToRoster: Bool
    /// An officer's Not answered screen, where Ping on Discord mentions them; nil hides the line.
    let openUnanswered: (() -> Void)?

    /// The model is made once per pushed page; a redraw of the stack keeps it.
    init(
        model: @autoclosure () -> RaidPageModel, clock: RaidClock, now: @escaping () -> Date, currentKey: String?,
        guildName: String, guildURL: URL?, openNight: @escaping (Int64) -> Void, back: @escaping () -> Void,
        scrollToRoster: Bool, openUnanswered: (() -> Void)? = nil
    ) {
        _model = State(wrappedValue: model())
        self.clock = clock
        self.now = now
        self.currentKey = currentKey
        self.guildName = guildName
        self.guildURL = guildURL
        self.openNight = openNight
        self.back = back
        self.scrollToRoster = scrollToRoster
        self.openUnanswered = openUnanswered
    }

    var body: some View {
        Group {
            switch model.state {
            case .loading:
                ProgressView().frame(maxWidth: .infinity, maxHeight: .infinity)
            case let .loaded(controller):
                RaidPageContent(
                    controller: controller, clock: clock, now: now, currentKey: currentKey,
                    offlineSince: model.offlineSince, guildName: guildName, guildURL: guildURL, openNight: openNight, scrollToRoster: scrollToRoster,
                    staleSince: model.staleSince, retry: { Task { await model.load() } }, openUnanswered: openUnanswered
                )
                .refreshable { await model.load() }
            case .failed:
                ScrollView { ErrorRegion(message: Copy.raidFailed) { Task { await model.load() } }.padding(16) }
            case .notAvailable:
                ScrollView {
                    VStack(alignment: .leading, spacing: 12) {
                        Text(Copy.raidNotAvailable).font(ScaledType.body).foregroundStyle(FSColor.ledgerInk1)
                        Button(Copy.raidBack, action: back).buttonStyle(BrandButtonStyle(.secondary, height: 48, fullWidth: false))
                    }
                    .raidCardBox(16).quietCard()
                    .padding(16)
                }
            }
        }
        .screenGround()
        .task { await model.load() }
        .task { await model.stayLive() }
    }
}

/// An officer's `14 have not answered` with `Ping on Discord ›` in the link gold, to Not answered.
struct UnansweredLine: View {
    let count: Int
    let open: () -> Void

    var body: some View {
        Button(action: open) {
            HStack(alignment: .firstTextBaseline, spacing: FSSpace.space2) {
                Text(Copy.homeOfficerUnanswered(n: count)).font(ScaledType.body).foregroundStyle(FSColor.ledgerInk1)
                Spacer(minLength: FSSpace.space2)
                Text("\(Copy.homeOfficerPreviewMention) ›").font(ScaledType.bodyStrong).foregroundStyle(FSColor.ledgerMetalGilt)
            }
            .frame(minHeight: FSTarget.min)
            .contentShape(.rect)
        }
        .buttonStyle(RowPressStyle())
        .accessibilityIdentifier("raid-unanswered")
    }
}

/// The raid page's spacing.
enum RaidPageLayout {
    static let gutter: CGFloat = 16
}

/// The raid page's content, pure over the controller so snapshot tests draw every state.
struct RaidPageContent: View {
    let controller: SignupController
    let clock: RaidClock
    let now: () -> Date
    let currentKey: String?
    let offlineSince: Date?
    let guildName: String
    var guildURL: URL?
    let openNight: (Int64) -> Void
    var scrollToRoster = false
    /// Lane F15: the stale strip's time and its Retry.
    var staleSince: Date?
    var retry: () -> Void = {}
    var openUnanswered: (() -> Void)?
    @State private var showsCalendar = false
    @Environment(\.openURL) private var openURL

    private var raid: RaidView { controller.raid }

    var body: some View {
        let facts = controller.facts
        ScrollViewReader { proxy in
            ScrollView {
                VStack(alignment: .leading, spacing: 0) {
                    // The head continues the band from under the clear bar, as the web's page head (N3).
                    RaidHead(raid: raid, facts: facts, clock: clock, now: now, guildName: guildName)
                        .padding(.horizontal, RaidPageLayout.gutter)
                        .padding(.top, FSSpace.space2)
                        .padding(.bottom, RaidPageLayout.gutter)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .bandUnderBars()
                    if let offlineSince {
                        OfflineStrip(text: Copy.offlineStrip(time: clock.stripTime(offlineSince, now: now())))
                    }
                    if let staleSince {
                        StaleStrip(time: clock.stripTime(staleSince, now: now()), retry: retry)
                    }
                    VStack(alignment: .leading, spacing: 22) {
                        CountBlock(facts: facts, muted: facts.chip == .cancelled)
                        if facts.showsOfficerTools, facts.isSignable {
                            OfficerRow(controller: controller, clock: clock)
                            if let openUnanswered, raid.notAnsweredCount > 0 {
                                UnansweredLine(count: raid.notAnsweredCount, open: openUnanswered)
                            }
                        }
                        SignupCard(controller: controller, facts: facts, clock: clock, currentKey: currentKey)
                        // Raid assignments (spec 2026-11-10-guild-tab.md 2.3a): your job, and for an
                        // officer the whole list, read only, with the site's planner one tap away.
                        YourJobSection(jobs: RaidAssignmentWords.jobs(raid))
                        if facts.showsOfficerTools, raid.assignments != nil {
                            AssignmentsSection(encounters: RaidAssignmentWords.encounters(raid)) {
                                if let guildURL { openURL(GuildWeb.raid(guildURL, raid: raid.id)) }
                            }
                        }
                        if raid.viewer.raidNight == true { nightRow }
                        if let report = raid.match?.reportId, facts.chip == .done { reportRow(report) }
                        notes
                        RosterView(controller: controller, facts: facts).id("roster")
                    }
                    .padding(RaidPageLayout.gutter)
                }
            }
            // The last roster row scrolls clear of the sticky bar's torn edge.
            .contentMargins(.bottom, FSSpace.space6, for: .scrollContent)
            .onAppear { if scrollToRoster { proxy.scrollTo("roster", anchor: .top) } }
        }
        .screenGround()
        .safeAreaInset(edge: .bottom, spacing: 0) { StickyAnswerBar(controller: controller, facts: facts, currentKey: currentKey) }
        .hidesLedgerTabBar(StickyAnswerBar.id)
        .overlay(alignment: .bottom) { toast }
        .pushedBandBar(raid.title)
        .toolbar { toolbar }
        .sheet(isPresented: $showsCalendar) {
            CalendarSheet(event: CalendarEvent(raid: raid, guildName: guildName, guild: controller.guild))
        }
        .sheet(item: Binding(get: { controller.specAsk }, set: { if $0 == nil { controller.closeSpecSheet() } })) { ask in
            if let character = controller.character(ask.characterKey) {
                SpecSheet(ask: ask, character: character, raidTitle: raid.title, date: clock.shortDate(raid.startsAt)) { option in
                    Task { await controller.pickSpec(option) }
                }
            }
        }
    }

    @ToolbarContentBuilder
    private var toolbar: some ToolbarContent {
        ToolbarItemGroup(placement: .topBarTrailing) {
            Button { showsCalendar = true } label: { Image(systemName: "calendar.badge.plus") }
                .accessibilityLabel(Copy.raidMenuCalendar)
            Menu {
                Button { showsCalendar = true } label: { Label(Copy.raidMenuCalendar, systemImage: "calendar.badge.plus") }
                ShareLink(item: shareURL) { Label(Copy.raidMenuShare, systemImage: "square.and.arrow.up") }
                Button { openURL(webURL) } label: { Label(Copy.raidMenuWeb, systemImage: "globe") }
            } label: {
                Image(systemName: "ellipsis")
            }
        }
    }

    private var shareURL: URL { RaidLinks.web(guild: controller.guild, raid: raid.id) }

    /// The site's raid page; the app link when the guild's path is unknown.
    private var webURL: URL { guildURL.map { $0.appending(path: "raids/\(raid.id)") } ?? shareURL }

    private var nightRow: some View {
        Button { openNight(raid.id) } label: {
            HStack {
                Text(Copy.nightTitle).font(ScaledType.bodyStrong).foregroundStyle(FSColor.ledgerInk1)
                Spacer()
                Image(systemName: "chevron.right").foregroundStyle(FSColor.ledgerInk2).accessibilityHidden(true)
            }
            .padding(.horizontal, 16)
            .frame(minHeight: 56)
            .contentShape(Rectangle())
        }
        .buttonStyle(RowPressStyle())
        .raidCardBox(0).quietCard()
    }

    private func reportRow(_ report: String) -> some View {
        Button(Copy.raidReport) { openURL(RaidLinks.report(report)) }.buttonStyle(GoldLinkStyle())
    }

    @ViewBuilder
    private var notes: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(Copy.raidNotes).font(ScaledType.h2).foregroundStyle(FSColor.ledgerInk1)
                .accessibilityAddTraits(.isHeader)
            if raid.notesHtml.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                Text(Copy.raidNotesEmpty).font(ScaledType.body).foregroundStyle(FSColor.ledgerInk2)
            } else {
                Text(NotesText.attributed(raid.notesHtml, base: ScaledType.body, bold: ScaledType.bodyStrong, link: FSColor.ledgerMetalGilt))
                    .foregroundStyle(FSColor.ledgerInk1)
                    .lineSpacing(7)
                    .tint(FSColor.ledgerMetalGilt)
            }
        }
    }

    @ViewBuilder
    private var toast: some View {
        if let text = controller.toast {
            HStack(spacing: 10) {
                Image(systemName: "lock").foregroundStyle(FSColor.kill).accessibilityHidden(true)
                Text(text).font(ScaledType.body).foregroundStyle(FSColor.ledgerInk1)
            }
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(GameColors.sheet, in: .rect(cornerRadius: FSRadius.legacyPanel))
            .overlay(RoundedRectangle(cornerRadius: FSRadius.legacyPanel).stroke(FSColor.ledgerLineInset))
            .padding(16)
            .transition(.move(edge: .bottom).combined(with: .opacity))
            .onAppear { AccessibilityNotification.Announcement(text).post() }
        }
    }
}

/// The page head (spec F4.2 items 1 to 3): eyebrow, chip, guild, title, when lines, countdown. On
/// the band its secondary ink is the surface's (`subInk`: mutedGround, AA on the painted art).
struct RaidHead: View {
    let raid: RaidView
    let facts: RaidFacts
    let clock: RaidClock
    let now: () -> Date
    var guildName: String?
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.subInk) private var subInk

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 8) {
                Text(Copy.raidEyebrow).font(ScaledType.label)
                    .tracking(typeSize.isAccessibilitySize ? 0 : 1.5).lineLimit(1).minimumScaleFactor(0.5).foregroundStyle(FSColor.ledgerMetalGilt)
                TagView(chip: facts.chip)
                if let guildName, !typeSize.isAccessibilitySize {
                    Text(guildName).font(ScaledType.meta).foregroundStyle(subInk).lineLimit(1)
                }
            }
            if let guildName, typeSize.isAccessibilitySize {
                // Large text: the guild name drops to its own line.
                Text(guildName).font(ScaledType.meta).foregroundStyle(subInk)
            }
            HStack(alignment: .firstTextBaseline, spacing: 0) {
                Text(raid.title).font(ScaledType.title).foregroundStyle(facts.chip == .cancelled ? FSColor.ledgerInk2 : FSColor.ledgerInk1)
                    .accessibilityAddTraits(.isHeader)
                if raid.title != raid.zoneName {
                    Text(Copy.raidsZoneSuffix(zone: raid.zoneName)).font(ScaledType.body).foregroundStyle(subInk)
                }
            }
            Text(clock.longDate(raid.startsAt)).font(ScaledType.body).foregroundStyle(FSColor.ledgerInk1)
            TimesLine(raid: raid, clock: clock, showsEnd: true)
            CountdownLine(raid: raid, facts: facts, clock: clock, now: now)
            if let zone = TimeZone(identifier: raid.guildTimezone), clock.offsetDiffers(at: raid.startsAt, guildZone: zone) {
                Text(Copy.raidGuildTime(clock: clock.guildClock(raid.startsAt, guildZone: zone)))
                    .font(ScaledType.meta).foregroundStyle(subInk)
            }
        }
    }
}

/// `Invites 7:45 pm · Pull 8:00 pm · Ends 11:00 pm`: labels in the surface's secondary ink (muted on
/// a panel, mutedGround on the band), times tabular.
struct TimesLine: View {
    let raid: RaidView
    let clock: RaidClock
    let showsEnd: Bool
    @Environment(\.subInk) private var subInk

    var body: some View {
        let end = raid.startsAt.addingTimeInterval(TimeInterval(raid.durationMinutes * 60))
        var parts: [(String, String)] = []
        if let invite = raid.inviteAt { parts.append((Copy.raidInvites(clock: "{}"), clock.clock(invite))) }
        parts.append((Copy.raidPull(clock: "{}"), clock.clock(raid.startsAt)))
        if showsEnd || raid.inviteAt == nil { parts.append((Copy.raidEnds(clock: "{}"), clock.clock(end))) }
        return parts.enumerated().reduce(Text("")) { line, item in
            let (label, time) = item.element
            let pieces = label.components(separatedBy: "{}")
            let separator = item.offset == 0 ? Text("") : Text(" · ").foregroundStyle(subInk)
            let head = Text(pieces.first ?? "").foregroundStyle(subInk)
            // Only the digits are mono; `pm` stays in the body face (UX should 2).
            let digits = time.split(separator: " ", maxSplits: 1).map(String.init)
            let figure = Text(digits.first ?? time).font(ScaledType.tabular).foregroundStyle(FSColor.ledgerInk1)
            let unit = Text(digits.count > 1 ? " " + digits[1] : "").foregroundStyle(FSColor.ledgerInk1)
            let tail = Text(pieces.dropFirst().joined()).foregroundStyle(subInk)
            return Text("\(line)\(separator)\(head)\(figure)\(unit)\(tail)")
        }
        .font(ScaledType.body)
        .fixedSize(horizontal: false, vertical: true)
    }
}

/// `Invites in 2 days 2 h` (or `Starts …`), the countdown in mono gold, ticking each minute.
struct CountdownLine: View {
    let raid: RaidView
    let facts: RaidFacts
    let clock: RaidClock
    let now: () -> Date

    var body: some View {
        TimelineView(.everyMinute) { _ in
            let current = now()
            let target = facts.countdownTarget
            let countdown = clock.countdown(to: target, end: facts.endsAt, now: current)
            let template = raid.inviteAt != nil ? Copy.raidCountdownInvites(countdown: "{}") : Copy.raidCountdownStarts(countdown: "{}")
            let pieces = template.components(separatedBy: "{}")
            let live = facts.chip == .planned || facts.chip == .locked
            let running = live && target > current
            let head = Text(pieces.first ?? "").foregroundStyle(FSColor.ledgerInk1)
            let figure = Text(countdown).font(ScaledType.bodyStrong).foregroundStyle(running ? FSColor.ledgerMetalGilt : FSColor.ledgerInk2)
            let tail = Text(pieces.dropFirst().joined()).foregroundStyle(FSColor.ledgerInk1)
            Text("\(head)\(figure)\(tail)")
                .font(ScaledType.body)
                .accessibilityLabel(Copy.raidA11yCountdown(span: RaidClock.spanWords(target.timeIntervalSince(current))))
        }
    }
}

/// The sign-up card (spec F4.2 item 5, F4.9 cancelled).
struct SignupCard: View {
    let controller: SignupController
    let facts: RaidFacts
    let clock: RaidClock
    let currentKey: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text(Copy.raidYourSignup).font(ScaledType.sec).foregroundStyle(FSColor.ledgerInk1)
                .accessibilityAddTraits(.isHeader)
            if facts.chip == .cancelled {
                cancelled
            } else if facts.chip == .done {
                EmptyView()
            } else {
                let sticky = StickyAnswerBar.character(facts: facts, currentKey: currentKey)?.characterKey
                ForEach(facts.viewerCharacters(currentKey: currentKey), id: \.characterKey) { character in
                    SignupBlockView(controller: controller, character: character, showsAnswer: character.characterKey != sticky)
                }
                if controller.showsReminderAsk {
                    ReminderAskView { turnOn in Task { await controller.answerReminderAsk(turnOn: turnOn) } }
                }
            }
        }
        .raidCardBox(16).primaryCard()
        .animation(.easeOut(duration: 0.2), value: controller.showsReminderAsk)
    }

    @ViewBuilder
    private var cancelled: some View {
        Text(Copy.raidCancelled).font(ScaledType.body).foregroundStyle(FSColor.ledgerInk1)
        if let own = facts.viewerCharacters(currentKey: currentKey).first(where: { $0.state != nil }),
           let state = own.state.flatMap(SignupState.init) {
            Text(Copy.raidCancelledYou(state: state.label, role: RaidRole.label(own.role)))
                .font(ScaledType.meta).foregroundStyle(FSColor.ledgerInk2)
        }
    }
}

/// The links the raid page shares and opens.
enum RaidLinks {
    /// The raid's https app link (links.json); the site redirects it to its own page without the app.
    static func web(guild: Int64, raid: Int64) -> URL {
        DeepLink.raid(guild: guild, raid: raid).url
    }

    static func report(_ id: String) -> URL {
        StaticSite.url.appending(path: "reports/\(id)")
    }
}
