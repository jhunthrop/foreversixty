import DesignSystem
import Models
import SwiftUI

/// A numbered stat chip (spec §4): 36 pt pill, a 22 pt number disc in mono 12, the stat. The
/// disc and its number grow with the text; a stat that wraps keeps the chip's 18 pt corners, so
/// no letter is cut by the curve.
struct StatChipView: View {
    let chip: StatChip
    @ScaledMetric(relativeTo: .caption) private var disc = StaticLayout.chipDisc
    @ScaledMetric(relativeTo: .caption) private var number = StaticLayout.chipNumberSize

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: StaticLayout.chip / 2)
        HStack(spacing: 8) {
            Text("\(chip.number)")
                .font(Font.custom(FSFont.bodySemibold, size: number).monospacedDigit())
                .foregroundStyle(FSColor.ledgerInk1)
                .frame(width: disc, height: disc)
                .background(FSColor.ledgerSurfacePanel, in: .circle)
                .overlay(Circle().stroke(FSColor.ledgerLineInset))
            Text(chip.stat)
                .font(ScaledType.bodyStrong)
                .foregroundStyle(FSColor.ledgerInk1)
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(.leading, 7)
        .padding(.trailing, 14)
        .padding(.vertical, 4)
        .frame(minHeight: StaticLayout.chip)
        .background(GameColors.controlFill, in: shape)
        .overlay(shape.strokeBorder(FSColor.lineSoft, lineWidth: 1))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(chip.a11y)
    }
}

/// The stat priority as wrapping numbered chips; never cut.
struct StatChips: View {
    let chips: [StatChip]

    var body: some View {
        WrapLayout(spacing: 8) {
            ForEach(chips) { StatChipView(chip: $0) }
        }
    }
}

/// Bulleted lines of a guide inside a panel (strengths, weaknesses, a raid's notes): a Label12 head,
/// never a display-face heading inside a Plate, then each line after its dot.
struct GuideLines: View {
    let title: String
    let lines: [String]

    static let dot: CGFloat = 5

    var body: some View {
        if !lines.isEmpty {
            VStack(alignment: .leading, spacing: 6) {
                Label12(title).accessibilityAddTraits(.isHeader)
                ForEach(lines, id: \.self) { line in
                    HStack(alignment: .firstTextBaseline, spacing: FSSpace.space2) {
                        Circle().fill(FSColor.ledgerInk2).frame(width: Self.dot, height: Self.dot)
                            .alignmentGuide(.firstTextBaseline) { $0[.bottom] + Self.dot }
                            .accessibilityHidden(true)
                        Text(line).font(ScaledType.body).foregroundStyle(FSColor.ledgerInk1)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                }
            }
        }
    }
}

/// The offline strip over a saved file, when it is one.
struct GuidesOfflineStrip: View {
    let since: Date?
    let now: Date

    var body: some View {
        if let since { OfflineStrip(text: Copy.offlineStrip(time: OfflineStamp.format(since, now: now))) }
    }
}

