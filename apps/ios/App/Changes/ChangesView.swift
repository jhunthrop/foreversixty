import DesignSystem
import Models
import SwiftUI

/// Activity's What changed (ruling 11): Key dates, then the changelog. Each region fails on its own.
struct ChangesView: View {
    /// Nil while the dates are read.
    let dates: [KeyDateRow]?
    let changelog: StaticPhase<Changelog>
    var open: (ChangelogEntry) -> Void = { _ in }
    var retry: () -> Void = {}

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            if let dates, !dates.isEmpty {
                SectionTitle(Copy.changesDates).accessibilityAddTraits(.isHeader).padding(.bottom, 8)
                StaticCardRows(items: dates) { KeyDateRowView(row: $0) }
            }
            StaticSectionLabel(text: Copy.changesList)
            switch changelog {
            case .loading: SkeletonBar(width: nil, height: 240)
            case .notCached: StaticNotCached(text: Copy.guidesListNotCached)
            case .failed: ReportsErrorCard(text: Copy.changesError, retry: retry)
            case let .loaded(file, _):
                StaticCardRows(items: ChangelogLogic.rows(file)) { row in
                    Button { open(row.entry) } label: { ChangelogRowView(row: row) }
                        .buttonStyle(RowPressStyle())
                }
            }
        }
    }
}

/// A key date: the 56 x 48 date block, the label, the note, and the gold running line.
struct KeyDateRowView: View {
    let row: KeyDateRow

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Text(row.key)
                .font(ScaledType.tabularMeta.weight(.semibold))
                .foregroundStyle(FSColor.ledgerInk1)
                .multilineTextAlignment(.center)
                .minimumScaleFactor(0.7)
                .frame(minWidth: StaticLayout.dateBlock.width, minHeight: StaticLayout.dateBlock.height)
                .background(FSColor.ledgerSurfacePanel, in: .rect(cornerRadius: FSRadius.legacyControl))
                .overlay(RoundedRectangle(cornerRadius: FSRadius.legacyControl).stroke(FSColor.ledgerLineInset))
            VStack(alignment: .leading, spacing: 3) {
                Text(row.label).font(ScaledType.name).foregroundStyle(FSColor.ledgerInk1)
                if let note = row.note { Text(note).font(ScaledType.meta).foregroundStyle(FSColor.ledgerInk2) }
                if let running = row.running { Text(running).font(ScaledType.meta).foregroundStyle(FSColor.ledgerMetalGilt) }
            }
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(StaticLayout.cardPadding)
        .accessibilityElement(children: .combine)
    }
}

/// A changelog row: `10/28` mono muted, the title, the Site or Game tag.
struct ChangelogRowView: View {
    let row: ChangelogRow

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Text(row.date).font(ScaledType.tabularMeta).foregroundStyle(FSColor.ledgerInk2).padding(.top, 2)
            Text(row.title).font(ScaledType.bodyStrong).foregroundStyle(FSColor.ledgerInk1)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
            TagView(text: row.tag, color: FSColor.ledgerInk2)
        }
        .padding(StaticLayout.cardPadding)
        .frame(minHeight: 56)
        .contentShape(Rectangle())
        .accessibilityElement(children: .combine)
    }
}

/// A changelog entry, pushed from What changed: its blocks, then the sources disclosure.
struct ChangelogEntryView: View {
    let entry: ChangelogEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            // The entry's title and date on the band under the clear bar (N3).
            BandHead(title: entry.title) { BandFact(DateStamps.long(entry.date)) }
            details
        }
    }

    private var details: some View {
        VStack(alignment: .leading, spacing: 12) {
            VStack(alignment: .leading, spacing: 10) {
                ForEach(Array(entry.blocks.enumerated()), id: \.offset) { _, block in ChangelogBlockView(block: block) }
            }
            .padding(StaticLayout.cardPadding)
            .frame(maxWidth: .infinity, alignment: .leading)
            .quietCard()
            StaticSources(sources: entry.sources)
        }
        .padding(StaticLayout.gutter)
        .padding(.bottom, StaticLayout.tabBarClearance)
    }
}

/// One block: `p` a paragraph, `h` a heading, `li` a list line.
struct ChangelogBlockView: View {
    let block: ChangelogBlock

    private static let heading = "h"
    private static let listItem = "li"
    private static let bullet = "•"

    var body: some View {
        switch block.kind {
        case Self.heading:
            Text(block.text).font(ScaledType.sec).foregroundStyle(FSColor.ledgerInk1).accessibilityAddTraits(.isHeader)
                .fixedSize(horizontal: false, vertical: true)
        case Self.listItem:
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Text(Self.bullet).foregroundStyle(FSColor.ledgerMetalGilt).accessibilityHidden(true)
                Text(block.text).fixedSize(horizontal: false, vertical: true)
            }
            .font(ScaledType.body).foregroundStyle(FSColor.ledgerInk1)
        default:
            Text(block.text).font(ScaledType.body).foregroundStyle(FSColor.ledgerInk1).fixedSize(horizontal: false, vertical: true)
        }
    }
}
