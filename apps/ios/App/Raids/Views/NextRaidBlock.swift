import DesignSystem
import SwiftUI

/// What the next raid's card and line hand back.
struct NextRaidActions {
    var answer: (SignupState) -> Void = { _ in }
    var late: (Int) -> Void = { _ in }
    /// Try again after a failed write.
    var retry: () -> Void = {}
    var openRaid: () -> Void = {}
    var openReady: () -> Void = {}
    var previewMention: () -> Void = {}
    var openApplicants: () -> Void = {}
    /// An officer's Discord mention of everyone unanswered, from the Guild tab's plate.
    var ping: () -> Void = {}
}

/// The next raid on raid day (flows spec F1, round 5; mocks ios-home-raid-day, -late, -officer and
/// m-ios-home): the lead panel, ornate on the cave. The zone, the guild and the time, the countdown,
/// who the answer is for (E7), the four answers with Late's minutes under them, who is coming, what is
/// not ready, and an officer's open items.
struct NextRaidCardView: View {
    let content: NextRaidContent
    var actions = NextRaidActions()

    static let tallyTop: CGFloat = 14

    var body: some View {
        LeadPanel {
            Text(content.zone)
                .type(FSType.cardTitle)
                .foregroundStyle(FSColor.ledgerInk1)
                .shadow(color: .black.opacity(PanelShadow.opacity), radius: PanelShadow.radius, y: PanelShadow.drop)
                .accessibilityAddTraits(.isHeader)
            Text(content.place).type(FSType.small).foregroundStyle(FSColor.ledgerInk1)
            RaidPullLine(content: content).padding(.top, FSSpace.space2)
            // Who the answer is for, always named on the plate (`As Gorvash, Fury`), then the answers.
            if let you = content.you ?? (content.answer.isEmpty ? nil : content.answer) {
                Text(you).type(FSType.small).foregroundStyle(FSColor.ledgerInk1).padding(.top, FSSpace.space3)
            }
            RaidAnswerControl(content: content, actions: actions, question: true)
                .padding(.top, FSSpace.space2)
            RaidRoleTally(roles: content.tally).padding(.top, Self.tallyTop)
            if let ready = content.ready {
                Hairline(FSColor.ledgerLineInset).padding(.top, Self.tallyTop)
                Button(action: actions.openReady) {
                    PanelRow(ready.title, sub: Text(ready.sub), slim: true, last: content.officer == nil)
                }
                .buttonStyle(RowPressStyle())
            }
            if let officer = content.officer {
                OfficerItemsView(items: officer, actions: actions).padding(.top, FSSpace.space1)
            }
        }
        .parityRegion(.countdowns)
    }
}

/// The lead panel (round 5): the ornate frame over the cave, 18 inside (16 at the foot).
struct LeadPanel<Content: View>: View {
    static var pad: CGFloat { 18 }

    @ViewBuilder let content: Content

    var body: some View {
        PanelBlock(
            frame: .ornate, art: .cave,
            padding: EdgeInsets(top: Self.pad, leading: Self.pad, bottom: FSSpace.space4, trailing: Self.pad)
        ) { content }
    }
}

/// `02 hours  48 min` on the card (round 5: 36/38 semibold, the units 12/16 under, 18 apart), read
/// aloud as one timer.
struct CardClock: View {
    let parts: [FSClockPart]
    let label: String

    static let gap: CGFloat = 18
    @ScaledMetric(relativeTo: FSType.countdown.scalesWith) private var valueLine: CGFloat = FSType.countdown.lineHeight

    var body: some View {
        if !parts.isEmpty {
            HStack(alignment: .top, spacing: Self.gap) {
                ForEach(Array(parts.enumerated()), id: \.offset) { _, part in
                    VStack(alignment: .leading, spacing: 0) {
                        Text(part.value)
                            .type(FSType.countdown)
                            .foregroundStyle(FSColor.ledgerInk1)
                            .frame(height: valueLine)
                        Text(part.unit)
                            .type(FSType.figureUnit)
                            .foregroundStyle(FSColor.ledgerInk2)
                    }
                }
            }
            .dynamicTypeSize(...DynamicTypeSize.accessibility1)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(label)
        }
    }
}

/// The role tally as one line (rows 1 and 2): `Tanks 3 · Healers 6 · Damage 15`, or against a target
/// `Healers 5/8 · 3 short` with the short count in wipe red.
struct RaidTallyLine: View {
    let roles: [RoleLineContent]

    var body: some View {
        roles.enumerated().reduce(Text("")) { text, entry in
            let role = entry.element
            let tone: Color = switch role.tone {
            case .short: FSColor.wipe
            case .met: FSColor.kill
            case .plain: FSColor.ledgerInk1
            }
            let part = Text("\(role.role) \(Text(role.compactTally).foregroundColor(tone))").foregroundColor(FSColor.ledgerInk2)
            return entry.offset == 0 ? part : Text("\(text)\(Text(RaidFlowPresenter.separator).foregroundColor(FSColor.ledgerInk2))\(part)")
        }
        .type(RowType.sub)
        .frame(maxWidth: .infinity, alignment: .leading)
        .parityItem(.row)
    }
}

/// The plate's place line: the guild, its faction as the shared crest label, then when
/// (`OLYMPUS XXVII · [crest] Horde · Sat 19 Dec, 7:00 pm CST`, the date dropped once the countdown
/// shows); the plain line without a faction.
struct RaidPlaceLine: View {
    let content: NextRaidContent

    var body: some View {
        Group {
            if let faction = content.faction, let when = content.placeWhen {
                // Within the day the countdown names the pull, so the line keeps the guild and its faction (ios-1).
                FactionFactsLine(
                    before: content.placeGuild.map { [$0] } ?? [], faction: faction,
                    after: NextRaidLineView.pullSoon(content) ? [] : [when]
                )
            } else {
                Text(content.place)
            }
        }
        .type(FSType.small)
        .foregroundStyle(FSColor.ledgerInk2)
    }
}

/// Who is coming by role on every plate: against a target the meters with each role's shortfall
/// (dark ledger ios-2), without one the counts (`Tanks 3 · Healers 6 · Damage 15`).
struct RaidRoleTally: View {
    let roles: [RoleLineContent]

    var body: some View {
        let meters = roles.compactMap(\.meter)
        if !meters.isEmpty, meters.count == roles.count {
            FSTally(meters)
        } else if !roles.isEmpty {
            RaidTallyLine(roles: roles)
        }
    }
}

/// An officer's `5 have not answered · Ping on Discord ›`: the count, then the ping in the link gold
/// (dark ledger ios-1, -2, -3). The whole line is the control.
struct UnansweredLine: View {
    let title: String
    let action: () -> Void
    var busy = false
    /// The link's words: `Ping on Discord` on the plates, `Ping 5` on the Guild plate (ios-2).
    var actionTitle = Copy.homeOfficerPreviewMention

    var body: some View {
        Button(action: action) {
            Text("\(Text(title).foregroundColor(FSColor.ledgerInk1))\(Text(RaidFlowPresenter.separator).foregroundColor(FSColor.ledgerInk2))\(Text("\(actionTitle) ›").foregroundColor(FSColor.ledgerMetalGilt).font(ScaledType.bodyStrong))")
                .font(ScaledType.body)
                .frame(maxWidth: .infinity, minHeight: FSTarget.min, alignment: .leading)
                .contentShape(.rect)
        }
        .buttonStyle(RowPressStyle())
        .disabled(busy)
        .accessibilityIdentifier("raid-unanswered")
    }
}

/// The countdown to the pull and, beside it, who has signed against the size: both plates' clock line.
struct RaidPullLine: View {
    let content: NextRaidContent

    var body: some View {
        VStack(alignment: .leading, spacing: FSSpace.space1) {
            HStack(alignment: .lastTextBaseline, spacing: FSSpace.space4) {
                CardClock(parts: content.clock, label: content.clockLabel)
                if let signed = content.signed {
                    Text(signed).type(RowType.sub).foregroundStyle(FSColor.ledgerInk1)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            if !content.clock.isEmpty, let pull = content.pullTime {
                Text(Copy.raidCountdownToPull(time: pull)).type(FSType.small).foregroundStyle(FSColor.ledgerInk2)
            }
        }
    }
}

/// An officer's open items (F3): who has not answered with Preview mention, the applicants. On
/// Home's raid-day card and under the Raid tab's Needs you.
struct OfficerItemsView: View {
    let items: OfficerContent
    let actions: NextRaidActions

    var body: some View {
        VStack(spacing: 0) {
            if let unanswered = items.unanswered {
                UnansweredLine(title: unanswered.title, action: actions.previewMention)
            }
            if let applicants = items.applicants {
                Button(action: actions.openApplicants) {
                    PanelRow(applicants.title, sub: applicants.sub.isEmpty ? nil : Text(applicants.sub), last: true)
                }
                .buttonStyle(RowPressStyle())
            }
        }
    }
}

/// The next raid on another day (dark ledger ios-1): the same ornate plate on the cave as raid day,
/// with the date in place of the countdown. The guild and the date, the zone, who is coming, the
/// role tally, who the answer is for, then the five answers.
struct NextRaidLineView: View {
    let content: NextRaidContent
    let build: String
    var actions = NextRaidActions()

    static let ruleGap: CGFloat = 14

    var body: some View {
        LeadPanel {
            Button(action: actions.openRaid) {
                HStack(alignment: .center, spacing: FSSpace.space3) {
                    VStack(alignment: .leading, spacing: FSSpace.space1) {
                        RaidPlaceLine(content: content)
                        Text(content.zone)
                            .type(FSType.cardTitle)
                            .foregroundStyle(FSColor.ledgerInk1)
                            .shadow(color: .black.opacity(PanelShadow.opacity), radius: PanelShadow.radius, y: PanelShadow.drop)
                            .accessibilityAddTraits(.isHeader)
                        if !Self.pullSoon(content) {
                            Text(content.line.sub).type(RowType.sub).foregroundStyle(FSColor.ledgerInk1)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    ItemIconView(icon: content.icon, quality: nil, build: build, size: FSSize.icon40).parityItem(.image)
                }
                .contentShape(.rect)
            }
            .buttonStyle(.plain)
            // Within the day the countdown and who has signed (`04 hours 12 min · 24 of 40 signed`).
            if Self.pullSoon(content) { RaidPullLine(content: content).padding(.top, FSSpace.space2) }
            // The role tally on one line (`Healers 5/8 · 3 short`, a short role in wipe red; `Healers 6` without a target).
            RaidRoleTally(roles: content.tally).padding(.top, FSSpace.space2)
            GiltRule().padding(.vertical, Self.ruleGap)
            // Who the answer is for (`Your answer, as Gorvash · Fury`), the answers, then an officer's unanswered.
            if let you = content.you ?? content.who ?? (content.answer.isEmpty ? nil : content.answer) {
                Text(you).type(FSType.small).foregroundStyle(FSColor.ledgerInk1).padding(.bottom, FSSpace.space2)
            }
            RaidAnswerControl(content: content, actions: actions, question: true)
            if let unanswered = content.officer?.unanswered {
                UnansweredLine(title: unanswered.title, action: actions.previewMention).padding(.top, FSSpace.space2)
            }
        }
        .parityRegion(.countdowns)
    }

    /// The pull is under a day away, so the plate counts down to it (the card's clock has hours only).
    static func pullSoon(_ content: NextRaidContent) -> Bool {
        guard let hours = content.clock.first.flatMap({ Int($0.value) }) else { return false }
        return hours < hoursPerDay
    }

    private static let hoursPerDay = 24
}

/// The answer as Home's card and the Raid tab's head draw it (F1, brand B1): In, Late, Bench, Out as
/// the one answer control ([RaidAnswerButtons]); after Late its minutes, the chosen one selected; the status line (`Saved.`,
/// the refusal with Try again, offline's sentence). Offline the answers disable.
struct RaidAnswerControl: View {
    let content: NextRaidContent
    let actions: NextRaidActions
    /// Home's card asks `How late?` over the minutes; the Raid tab's head sets them bare.
    var question = false

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            RaidAnswerButtons(selected: content.selected, busy: content.busy, answer: actions.answer)
                .disabled(!content.answersEnabled)
            if content.lateOpen {
                if question { Text(Copy.pushLateQuestion).type(FSType.small).foregroundStyle(FSColor.ledgerInk1).padding(.top, FSSpace.space3) }
                // Under `How late?` the chips sit straight under the question (the mock's `.me + .chips`).
                LateMinutesRow(chosen: content.lateMinutes, height: question ? FSButtonStyle.smallHeight : FSTarget.min, late: actions.late)
                    .padding(.top, question ? 0 : FSSpace.space2)
                    .disabled(!content.answersEnabled)
                    .accessibilityElement(children: .contain)
                    .accessibilityLabel(Copy.raidTabHowLate)
            }
            if let status = content.status {
                HStack(spacing: FSSpace.space2) {
                    StatusLineView(status: status, reserves: false)
                    if case .error = status, content.answersEnabled {
                        Button(Copy.commonTryAgain, action: actions.retry).buttonStyle(FSButtonStyle(.ghost, fullWidth: false, small: true))
                    }
                }
                .padding(.top, FSSpace.space2)
            }
        }
    }
}

/// The five answers as one segmented control (Android `FlowSegmented`): the ledger tray on the 1 pt
/// rule with gilt hairline dividers, 44 high; the answer given raised in the gold selection, the others
/// in body ink, and nothing is filled before an answer. The one answer control:
/// Home, the Raid tab, the raid page and raid night all draw it. `pending` rings the answer waiting to
/// send; `busy` reads the shown one as saving. Disabled (offline, locked), the whole control is at 50%.
/// At the accessibility sizes the answers go two by two on the field radius, so no word breaks.
struct RaidAnswerButtons: View {
    let selected: SignupState?
    var pending: SignupState?
    var busy = false
    var accessibilityLabel = Copy.homeRaidAnswers
    let answer: (SignupState) -> Void
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.answersOffline) private var offline

    /// The pending ring's inset, dash and width inside a segment.
    private static let pendingInset: CGFloat = 4
    private static let pendingDash: [CGFloat] = [4, 3]
    private static let pendingLine: CGFloat = 1.5
    private static let disabledOpacity = 0.5

    private var isGrid: Bool { typeSize.isAccessibilitySize }
    private var shape: AnyShape {
        AnyShape(RoundedRectangle(cornerRadius: LedgerTray.radius))
    }

    var body: some View {
        let rows = isGrid ? [Array(SignupState.allCases.prefix(3)), Array(SignupState.allCases.dropFirst(3))] : [SignupState.allCases]
        VStack(spacing: 0) {
            ForEach(Array(rows.enumerated()), id: \.offset) { index, row in
                if index > 0 { LedgerTray.divider.frame(height: FSStroke.hairline) }
                HStack(spacing: 0) {
                    ForEach(Array(row.enumerated()), id: \.element) { position, state in
                        if position > 0 { LedgerTray.divider.frame(width: FSStroke.hairline) }
                        segment(state)
                    }
                }
                .fixedSize(horizontal: false, vertical: true)
            }
        }
        .background(LedgerTray.fill)
        .clipShape(shape)
        // The 1 pt rule as a ring of fill round the tray.
        .padding(FSStroke.hairline)
        .background(FSColor.ledgerLineInset, in: shape)
        .disabled(offline)
        .opacity(isEnabled && !offline ? 1 : Self.disabledOpacity)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(accessibilityLabel)
    }

    private func segment(_ state: SignupState) -> some View {
        let on = state == selected
        return Button { answer(state) } label: {
            Text(state.label)
                .font(ScaledType.segment)
                .lineLimit(1)
                .minimumScaleFactor(0.6)
                .foregroundStyle(on ? FSColor.ledgerMetalGiltHi : FSColor.ledgerInk1)
                .frame(maxWidth: .infinity, minHeight: FSTarget.min)
                .background { if on { GoldSelection(Rectangle()) } }
                .overlay {
                    if state == pending {
                        RoundedRectangle(cornerRadius: FSRadius.field)
                            .strokeBorder(FSColor.ledgerMetalGilt, style: StrokeStyle(lineWidth: Self.pendingLine, dash: Self.pendingDash))
                            .padding(Self.pendingInset)
                    }
                }
                .contentShape(.rect)
                .parityItem(.button)
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(on ? .isSelected : [])
        .accessibilityValue(on && busy ? Copy.raidsA11ySaving : state == pending ? Copy.raidsA11yPending : "")
    }
}

/// True while the page is offline: an answer needs a connection, so the answers read as disabled.
private struct AnswersOfflineKey: EnvironmentKey {
    static let defaultValue = false
}

extension EnvironmentValues {
    var answersOffline: Bool {
        get { self[AnswersOfflineKey.self] }
        set { self[AnswersOfflineKey.self] = newValue }
    }
}


/// How late? 15, 30 or 60 min, under the answers after Late (F1); none chosen keeps Late. The question
/// sits `questionTop` under the answers, the 36 pt chips straight under it (the card's `.me` and `.chips`).
struct LateMinutesChips: View {
    static let minutes = [15, 30, 60]
    var questionTop = FSSpace.space2
    let late: (Int) -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(Copy.pushLateQuestion).type(FSType.small).foregroundStyle(FSColor.ledgerInk1).padding(.top, questionTop)
            LateMinutesRow(height: FSButtonStyle.smallHeight, late: late)
        }
    }
}

/// The three minute chips alone (the Raid tab sets them under the answers without the question, 44
/// tall); `chosen` marks the minutes already said, in the gold selection.
struct LateMinutesRow: View {
    var chosen: Int?
    var height = FSTarget.min
    let late: (Int) -> Void

    var body: some View {
        HStack(spacing: FSSpace.space2) {
            ForEach(LateMinutesChips.minutes, id: \.self) { minutes in
                Button(Copy.pushLateMinutes(n: minutes)) { late(minutes) }
                    .buttonStyle(MinuteChipStyle(on: minutes == chosen, height: height))
                    .accessibilityAddTraits(minutes == chosen ? .isSelected : [])
            }
        }
    }
}

/// A choice chip: the rule's outline, 8 radius, the chosen one in the gold selection.
/// `fillsWidth`: the minute chips share their row; a filter chip (Not answered) hugs its label.
struct MinuteChipStyle: ButtonStyle {
    let on: Bool
    let height: CGFloat
    var fillsWidth = true

    static let radius: CGFloat = 8

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .type(FSType.chip)
            .foregroundStyle(FSColor.ledgerInk1)
            .padding(.horizontal, FSSpace.space4)
            .frame(maxWidth: fillsWidth ? .infinity : nil, minHeight: height)
            .foregroundStyle(on ? FSColor.ledgerMetalGiltHi : FSColor.ledgerInk1)
            .background { if on || configuration.isPressed { GoldSelection(RoundedRectangle(cornerRadius: Self.radius)) } }
            .overlay { if !on { RoundedRectangle(cornerRadius: Self.radius).strokeBorder(FSColor.ledgerLineInset, lineWidth: FSStroke.hairline) } }
            .contentShape(.rect)
            .parityItem(.button)
    }
}
