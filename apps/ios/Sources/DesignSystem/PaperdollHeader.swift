import SwiftUI
import UIKit

/// One slot of the phone paperdoll's list: the slot's word, and the item in it or nothing.
public struct PaperdollListSlot: Identifiable, Sendable {
    /// What a filled slot shows.
    public struct Item: Sendable {
        public let id: Int
        public let name: String
        /// The client's quality colour for the name (the items' `ItemQuality`).
        public let quality: Color
        /// The second line after the slot's word: a gain (`+5.9 DPS`) or `Worn`.
        public let detail: String?
        /// A gain draws its detail in the gain green.
        public let isGain: Bool

        public init(id: Int, name: String, quality: Color, detail: String? = nil, isGain: Bool = false) {
            self.id = id
            self.name = name
            self.quality = quality
            self.detail = detail
            self.isGain = isGain
        }
    }

    /// The slot key (`head`, `finger1`, `off_hand`).
    public let id: String
    /// The slot's word (`Head`, `Off Hand`).
    public let label: String
    public let item: Item?
    /// The off hand under a two-hander: the main hand's icon greyed, and the caller's word for it
    /// (`Two-handed`, from the app's catalogue).
    public let coveredBy: Item?
    public let coveredNote: String?

    public init(id: String, label: String, item: Item?, coveredBy: Item? = nil, coveredNote: String? = nil) {
        self.id = id
        self.label = label
        self.item = item
        self.coveredBy = coveredBy
        self.coveredNote = coveredNote
    }
}

/// The paperdoll's phone form (spec round 5, Paperdoll "Phone"; web ui/PaperdollFrame.svelte's
/// list form): under 36 pt slots the frame gives way to its one-line header strip (the medallion
/// with the character's portrait, or the LX seal; the title; the set's DPS) and the slots in two
/// columns on the panel. A tap on a filled slot calls `onSelect`. `icon` draws a slot's item icon
/// (the app's `ItemIcon`), which sits in the 44 pt socket. `lead` is the line under the strip that
/// names the list (Gear's `60 raid · Alliance · 4 of 17 slots on the list · Change`).
public struct PaperdollHeader<Icon: View, Lead: View>: View {
    private let title: String
    private let figure: String?
    private let unit: String
    private let portrait: UIImage?
    private let slots: [PaperdollListSlot]
    private let selected: String?
    private let onSelect: ((String) -> Void)?
    private let icon: (PaperdollListSlot.Item) -> Icon
    private let lead: Lead

    static var medallionSize: CGFloat { 40 }
    static var cellSize: CGFloat { 44 }
    static var iconInset: CGFloat { 3 }
    static var titleSize: CGFloat { 19 }
    static var figureSize: CGFloat { 17 }
    static var coveredOpacity: Double { 0.55 }

    public init(
        title: String,
        figure: String?,
        unit: String = "DPS",
        portrait: UIImage?,
        slots: [PaperdollListSlot],
        selected: String? = nil,
        onSelect: ((String) -> Void)? = nil,
        @ViewBuilder lead: () -> Lead,
        @ViewBuilder icon: @escaping (PaperdollListSlot.Item) -> Icon
    ) {
        self.title = title
        self.figure = figure
        self.unit = unit
        self.portrait = portrait
        self.slots = slots
        self.selected = selected
        self.onSelect = onSelect
        self.icon = icon
        self.lead = lead()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            strip
            lead
                .padding(.horizontal, FSSpace.space3)
                .padding(.top, FSSpace.space3)
            list
        }
        .panel()
    }

    private var strip: some View {
        // At the accessibility sizes the set's figure drops under the title, so the title keeps the line.
        let layout = typeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: FSSpace.space1))
            : AnyLayout(HStackLayout(spacing: 10))
        return layout {
            HStack(spacing: 10) {
                PaperdollMedallion(portrait: portrait, size: Self.medallionSize)
                Text(title)
                    .font(.custom(FSFont.title, size: Self.titleSize, relativeTo: .title3))
                    .foregroundStyle(Theme.Palette.title)
                    .fixedSize(horizontal: false, vertical: true)
                    .accessibilityAddTraits(.isHeader)
            }
            if !typeSize.isAccessibilitySize { Spacer(minLength: 0) }
            if let figure {
                Text("\(Text(figure).foregroundStyle(FSColor.ledgerInk1)) \(Text(unit).font(.custom(FSFont.bodySemibold, size: Self.figureSize * 0.66, relativeTo: .caption)).foregroundStyle(FSColor.ledgerInk1))")
                    .font(.custom(FSFont.bodySemibold, size: Self.figureSize, relativeTo: .headline))
                    .monospacedDigit()
                    .lineLimit(1)
                    .fixedSize()
                    .shadow(color: .black, radius: 1, y: 1)
            }
        }
        .padding(.horizontal, FSSpace.space3)
        .padding(.vertical, FSSpace.space2)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Theme.Palette.chrome)
        .overlay(alignment: .bottom) { Color.black.frame(height: FSStroke.hairline) }
        .accessibilityElement(children: .combine)
    }

    @Environment(\.dynamicTypeSize) private var typeSize

    private var list: some View {
        let columns = typeSize.isAccessibilitySize ? 1 : 2
        return LazyVGrid(
            columns: Array(repeating: GridItem(.flexible(), spacing: 10, alignment: .leading), count: columns),
            alignment: .leading, spacing: 6
        ) {
            ForEach(slots) { slot in cell(slot) }
        }
        .parityRegion(.slots)
        .padding(FSSpace.space3)
    }

    @ViewBuilder
    private func cell(_ slot: PaperdollListSlot) -> some View {
        let shown = slot.item ?? slot.coveredBy
        let row = HStack(spacing: FSSpace.space2) {
            socket(shown, covered: slot.item == nil, selected: slot.id == selected)
            VStack(alignment: .leading, spacing: 0) {
                if let item = slot.item {
                    Text(item.name)
                        .font(.custom(FSFont.bodySemibold, size: 13, relativeTo: .footnote))
                        .foregroundStyle(item.quality)
                        .fixedSize(horizontal: false, vertical: true)
                    sub(slot.label, detail: item.detail, gain: item.isGain)
                } else {
                    sub(slot.label, detail: nil, gain: false)
                    if let note = slot.coveredNote { sub(note, detail: nil, gain: false) }
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .frame(minHeight: FSTarget.min)
        .contentShape(.rect)
        .parityItem(.row)
        if let item = slot.item, let onSelect {
            Button { onSelect(slot.id) } label: { row }
                .buttonStyle(.plain)
                .accessibilityLabel("\(item.name), \(slot.label)")
                .accessibilityAddTraits(slot.id == selected ? .isSelected : [])
        } else {
            row.accessibilityElement(children: .combine)
        }
    }

    private func sub(_ label: String, detail: String?, gain: Bool) -> some View {
        var line = Text(label).foregroundStyle(FSColor.ledgerInk2)
        if let detail {
            line = line + Text("\u{00A0}· ").foregroundStyle(FSColor.ledgerInk2)
                + Text(detail).foregroundStyle(gain ? FSColor.gain : FSColor.ledgerInk2).fontWeight(gain ? .bold : .regular)
        }
        return line
            .font(.custom(FSFont.body, size: 12, relativeTo: .caption))
            .fixedSize(horizontal: false, vertical: true)
    }

    private func socket(_ item: PaperdollListSlot.Item?, covered: Bool, selected: Bool) -> some View {
        ZStack {
            RoundedRectangle(cornerRadius: Theme.Radius.icon).fill(Theme.Palette.well)
            RoundedRectangle(cornerRadius: Theme.Radius.icon).strokeBorder(FSColor.ledgerLineInset, lineWidth: FSStroke.hairline)
            if let item {
                icon(item)
                    .padding(Self.iconInset)
                    .saturation(covered ? 0 : 1)
                    .opacity(covered ? Self.coveredOpacity : 1)
            }
        }
        .frame(width: Self.cellSize, height: Self.cellSize)
        .overlay {
            if selected {
                RoundedRectangle(cornerRadius: Theme.Radius.icon + 3)
                    .strokeBorder(FSColor.ledgerInk1, lineWidth: FSStroke.focus)
                    .padding(-3)
            }
        }
    }
}

public extension PaperdollHeader where Lead == EmptyView {
    init(
        title: String,
        figure: String?,
        unit: String = "DPS",
        portrait: UIImage?,
        slots: [PaperdollListSlot],
        selected: String? = nil,
        onSelect: ((String) -> Void)? = nil,
        @ViewBuilder icon: @escaping (PaperdollListSlot.Item) -> Icon
    ) {
        self.init(
            title: title, figure: figure, unit: unit, portrait: portrait, slots: slots, selected: selected, onSelect: onSelect,
            lead: { EmptyView() }, icon: icon
        )
    }
}

/// The paperdoll's medallion: the character's Battle.net portrait, else the LX seal (owner,
/// 2026-11-08), never the class crest. A circle at `size`.
public struct PaperdollMedallion: View {
    private let portrait: UIImage?
    private let size: CGFloat

    public init(portrait: UIImage?, size: CGFloat) {
        self.portrait = portrait
        self.size = size
    }

    public var body: some View {
        Group {
            if let image = portrait ?? BrandArt.seal {
                Image(uiImage: image).resizable().scaledToFill()
            } else {
                Theme.Palette.well
            }
        }
        .frame(width: size, height: size)
        .clipShape(.circle)
        .accessibilityHidden(true)
    }
}
