import DesignSystem
import SwiftUI
import UIKit

/// What the Gear tab's rows hand back.
struct GearActions {
    var openPicker: () -> Void = {}
    var openItem: (GearItemRef) -> Void = { _ in }
}

/// Gear for a signed-in player (flows spec 4.3) in the round-5 look (spec 2026-11-09 Paperdoll "Mobile
/// Gear tab", mocks ios-gear and m-ios-gear-frame): under the band's large title, the paperdoll strip
/// (the character's portrait or the seal, the spec, the set's figure), the line naming the list with
/// Change, every slot in two columns, then Where to go tonight. Home holds the top three upgrades.
struct GearListView: View {
    let content: GearContent
    let build: String
    var portrait: UIImage?
    var actions = GearActions()

    /// The item icon inside the 44 pt socket.
    static let socketIcon: CGFloat = 38

    var body: some View {
        ScrollView {
            BandPage {
                PageTitle(AppTab.gear.title) {
                    Text(content.title).type(FSType.factLine).foregroundStyle(FSColor.ledgerMetalGilt)
                }
                .padding(.horizontal, FSSpace.space4)
                .padding(.top, FSSpace.space2)
            } content: {
                GearSummaryPlate(content: content, change: actions.openPicker)
                tonight
                VStack(alignment: .leading, spacing: FSSpace.space2) {
                    Text(Copy.gearEverySlot).font(ScaledType.sectionTitle).foregroundStyle(FSColor.ledgerInk1).accessibilityAddTraits(.isHeader)
                    PaperdollHeader(
                        title: content.title, figure: content.figure, unit: content.unit, portrait: portrait,
                        slots: content.slots.map(paperdollSlot),
                        onSelect: { id in content.slots.first { $0.slot == id }?.pick.map { actions.openItem($0.item) } }
                    ) {
                        EmptyView()
                    } icon: { item in
                        let look = looks[item.id]
                        ItemIconView(icon: look?.icon, quality: look?.quality, build: build, size: Self.socketIcon).parityItem(.image)
                    }
                }
            }
        }
        .tabRootScroll()
        .screenGround()
    }

    @ViewBuilder
    private var tonight: some View {
                if !content.tonight.isEmpty {
                    PanelSection(Copy.gearWhereTonight) {
                        ForEach(Array(content.tonight.enumerated()), id: \.element.id) { index, place in
                            Button { actions.openItem(place.item) } label: {
                                PanelRow(place.title, sub: Self.placeSub(place), last: index == content.tonight.count - 1) {
                                    ItemIconView(icon: place.icon, quality: place.quality, build: build, size: FSSize.icon40).parityItem(.image)
                                }
                            }
                            .buttonStyle(RowPressStyle())
                        }
                    }
                }
    }

    /// What the place gives, then `2 upgrades · +20.4 DPS` on its own line.
    static func placeSub(_ place: GearPlaceRow) -> Text {
        guard let figure = place.figure else { return Text(place.sub) }
        return Text("\(place.sub)\n\(figure)")
    }

    private var looks: [Int: HomeItemLook] {
        Dictionary(content.slots.compactMap { $0.pick.map { ($0.look.id, $0.look) } }, uniquingKeysWith: { first, _ in first })
    }

    /// A slot as the paperdoll's list draws it: the pick in its quality colour, its gain or Equipped.
    private func paperdollSlot(_ row: GearSlotRow) -> PaperdollListSlot {
        guard let pick = row.pick else { return PaperdollListSlot(id: row.slot, label: row.label, item: nil) }
        let detail: String? = switch pick.trail {
        case .worn: Copy.gearWorn
        case let .gain(gain): "\(gain.figure) \(gain.unit)"
        case .noGain: Copy.gearCellNoGain
        case .notModelled: Copy.gearNotModelled
        case nil: nil
        }
        let isGain = if case .gain = pick.trail { true } else { false }
        return PaperdollListSlot(id: row.slot, label: row.label, item: PaperdollListSlot.Item(
            id: pick.look.id, name: pick.look.name ?? Copy.itemsNotInData, quality: ItemQuality(value: pick.look.quality).text,
            detail: detail, isGain: isGain
        ))
    }
}

/// The line that names the list, `60 raid · Alliance · 4 of 17 slots on the list · Change` (14/20).
/// Gear's summary (ios-4): the ornate plate with the list's line and what the answer adds up to,
/// the set's figure on the right, Change on the bronze button.
struct GearSummaryPlate: View {
    let content: GearContent
    let change: () -> Void

    var body: some View {
        PanelBlock(frame: .ornate, padding: EdgeInsets(top: 18, leading: 18, bottom: 16, trailing: 18)) {
            HStack(alignment: .firstTextBaseline, spacing: FSSpace.space3) {
                Text(content.facts).type(FSType.factLine).foregroundStyle(FSColor.ledgerInk1)
                    .frame(maxWidth: .infinity, alignment: .leading)
                if let figure = content.figure {
                    Text("\(Text(figure).font(.custom(FSFont.title, size: 30, relativeTo: .title))) \(Text(content.unit).foregroundColor(FSColor.ledgerInk2))")
                        .type(FSType.factLine).foregroundStyle(FSColor.ledgerInk1)
                        .fixedSize()
                }
            }
            if let summary = content.summary, !summary.line.isEmpty {
                Text(summary.line).type(RowType.sub).foregroundStyle(summary.stale ? FSColor.ledgerWarn : FSColor.ledgerInk2)
                    .padding(.top, FSSpace.space1)
            }
            Button(Copy.gearChange, action: change)
                .buttonStyle(LedgerButtonStyle(.secondary, fullWidth: false))
                .accessibilityHint(Copy.bisPickerTitle)
                .padding(.top, FSSpace.space3)
        }
        .parityRegion(.controls)
    }
}

struct GearListLine: View {
    let facts: String
    /// `+157.6 DPS from 13 upgrades · synced 2 h ago`, muted under the line; a stale age in the warning tone.
    var summary: GearSummary?
    let change: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: FSSpace.space1) {
            line
            if let summary {
                summaryText(summary)
                    .type(RowType.sub)
                    .foregroundStyle(FSColor.ledgerInk2)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
    }

    private func summaryText(_ summary: GearSummary) -> Text {
        let synced = summary.synced.map { Text($0).foregroundColor(summary.stale ? FSColor.ledgerWarn : FSColor.ledgerInk2) }
        guard let figures = summary.figures else { return synced ?? Text("") }
        let lead = Text(figures).foregroundColor(FSColor.ledgerInk2)
        guard let synced else { return lead }
        return Text("\(lead)\(Text(GearPresenter.separator).foregroundColor(FSColor.ledgerInk2))\(synced)")
    }

    private var line: some View {
        Button(action: change) {
            Text.line(facts, link: Copy.gearChange, size: FSType.factLine.size)
                .type(FSType.factLine)
                .foregroundStyle(FSColor.ledgerInk1)
                .multilineTextAlignment(.leading)
                .frame(maxWidth: .infinity, alignment: .leading)
                .parityRegion(.controls)
                .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityHint(Copy.bisPickerTitle)
    }
}
