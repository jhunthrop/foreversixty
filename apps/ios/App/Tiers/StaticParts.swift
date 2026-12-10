import DesignSystem
import Models
import SwiftUI

/// The sizes of the static-file screens (Tiers, What changed; spec F9 §4).
enum StaticLayout {
    static let gutter: CGFloat = 16
    static let sectionGap: CGFloat = 22
    static let cardPadding: CGFloat = 14
    static let headIcon: CGFloat = 56
    static let rowIcon: CGFloat = 40
    static let tierIcon: CGFloat = 36
    static let crest: CGFloat = 44
    static let chip: CGFloat = 36
    static let chipDisc: CGFloat = 22
    static let yourCard: CGFloat = 80
    static let tierRow: CGFloat = 68
    /// The skeleton's stand-in for a row's figure column.
    static let tierFigure: CGFloat = 56
    static let yoursEdge: CGFloat = 3
    static let dateBlock = CGSize(width: 56, height: 48)
    static let factionMark: CGFloat = 24
    static let glyph: CGFloat = 18
    /// The guide's section strip: 36 pt pills with their padding.
    static let stripHeight: CGFloat = 52
    /// A section counts as current once its top passes under the strip.
    static let currentThreshold: CGFloat = 80
    static let tabBarClearance: CGFloat = 96
    static let chipNumberSize: CGFloat = 12
}

/// A group's head over the ground (Overview, All classes, Rotation, What changed): `SectionTitle`, as
/// Android's, with the spec's 22 pt above it.
struct StaticSectionLabel: View {
    let text: String

    var body: some View {
        SectionTitle(text)
            .padding(.top, StaticLayout.sectionGap)
            .padding(.bottom, 8)
    }
}

/// One link row: a line in gold and its chevron, 48 pt.
struct StaticLinkRow: View {
    let text: String
    var systemImage = "chevron.right"
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 12) {
                Text(text).font(ScaledType.bodyStrong).foregroundStyle(FSColor.ledgerMetalGilt)
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Image(systemName: systemImage).font(.system(size: 13, weight: .semibold)).foregroundStyle(FSColor.ledgerInk2)
                    .accessibilityHidden(true)
            }
            .padding(.horizontal, StaticLayout.cardPadding)
            .frame(minHeight: 48)
            .contentShape(Rectangle())
        }
        .buttonStyle(RowPressStyle())
    }
}

/// `Sources`: one quiet disclosure at an entry's foot; each label opens its page.
struct StaticSources: View {
    let sources: [GuideSourceLink]
    @State private var isOpen = false
    @Environment(\.openURL) private var openURL

    var body: some View {
        if !sources.isEmpty {
            DisclosureGroup(isExpanded: $isOpen) {
                VStack(alignment: .leading, spacing: 0) {
                    ForEach(sources, id: \.url) { source in
                        if let url = URL(string: source.url) {
                            StaticLinkRow(text: source.label, systemImage: "arrow.up.right") { openURL(url) }
                        }
                    }
                }
            } label: {
                Text(Copy.guidesSources).font(ScaledType.bodyStrong).foregroundStyle(FSColor.ledgerInk1)
            }
            .tint(FSColor.ledgerInk2)
            .padding(StaticLayout.cardPadding)
            .quietCard()
        }
    }
}

/// The not-saved sentence (spec F9.6, §5.7).
struct StaticNotCached: View {
    let text: String

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: "icloud.and.arrow.down").font(.system(size: StaticLayout.glyph)).foregroundStyle(FSColor.ledgerInk2)
                .accessibilityHidden(true)
            Text(text).font(ScaledType.lead).foregroundStyle(FSColor.ledgerInk1).fixedSize(horizontal: false, vertical: true)
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .quietCard()
    }
}

/// A row of a quiet card list, with the card's soft divider before every row but the first.
struct StaticCardRows<Item: Identifiable, Row: View>: View {
    let items: [Item]
    @ViewBuilder let row: (Item) -> Row

    var body: some View {
        VStack(spacing: 0) {
            ForEach(Array(items.enumerated()), id: \.element.id) { index, item in
                if index > 0 { Divider().overlay(FSColor.lineSoft) }
                row(item)
            }
        }
        .quietCard()
    }
}
