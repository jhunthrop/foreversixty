import DesignSystem
import Models
import SwiftUI

/// The sizes of the static-file screens (Tiers, What changed; spec F9 §4).
enum StaticLayout {
    static let gutter: CGFloat = 16
    static let sectionGap: CGFloat = 22
    static let cardPadding: CGFloat = 14
    static let rowIcon: CGFloat = 40
    static let tierIcon: CGFloat = 36
    static let tierRow: CGFloat = 68
    /// The skeleton's stand-in for a row's figure column.
    static let tierFigure: CGFloat = 56
    static let yoursEdge: CGFloat = 3
    static let dateBlock = CGSize(width: 56, height: 48)
    static let glyph: CGFloat = 18
    static let tabBarClearance: CGFloat = 96
}

/// A group's head over the ground (What changed): `SectionTitle`, as Android's, with the spec's
/// 22 pt above it.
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

/// An entry's sources at its foot, open: each label names its page and opens it.
struct StaticSources: View {
    let sources: [GuideSourceLink]
    @Environment(\.openURL) private var openURL

    var body: some View {
        let links = sources.compactMap { source in URL(string: source.url).map { SourceLink(label: source.label, url: $0) } }
        if !links.isEmpty {
            VStack(alignment: .leading, spacing: 0) {
                ForEach(links) { link in
                    StaticLinkRow(text: link.label, systemImage: "arrow.up.right") { openURL(link.url) }
                }
            }
            .quietCard()
        }
    }

    private struct SourceLink: Identifiable {
        let label: String
        let url: URL

        var id: URL { url }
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
