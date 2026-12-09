import DesignSystem
import SwiftUI

/// The site, for the raid screens' web links.
enum StaticSite {
    static let url = URL(string: "https://foreversixty.gg")!
}

extension EnvironmentValues {
    /// The active data build the raid screens' game icons load from (`GameIconImage`).
    @Entry var raidIconBuild: String?
}

/// A square game icon on the shared icon loader: the spec icon (the `#3a4256` line) or a buff.
/// Until the icon loads, or when it fails, the tile shows [fallback] (`MotW`, `Bless`).
/// A [dimmed] tile (a missing buff) greys and fades the art only; its label stays readable.
struct GameIcon: View {
    let stem: String?
    let size: CGFloat
    var border: Color = GameColors.iconLine
    var borderWidth: CGFloat = 1
    var fallback: String?
    var dimmed = false
    @Environment(\.raidIconBuild) private var build

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: FSRadius.legacyPill)
        GameIconImage(icon: stem, build: build, fallback: fallback, dimmed: dimmed)
            .id("\(build ?? "")/\(stem ?? "")")
            .frame(width: size, height: size)
            .clipShape(shape)
            .overlay(shape.stroke(border, lineWidth: borderWidth))
            .accessibilityHidden(true)
    }
}

/// A section's head over the painted ground in the round-5 look: `SectionTitle` (the display face,
/// cream, as the tab roots' sections) with an optional tabular count in the surface's secondary ink.
struct SectionLabel: View {
    let text: String
    var color: Color = FSColor.ledgerInk1
    var trailing: String?
    @Environment(\.subInk) private var subInk

    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: FSSpace.space2) {
            SectionTitle(text, color: color)
            if let trailing {
                Text(trailing).font(ScaledType.tabular).foregroundStyle(subInk)
            }
        }
    }
}

extension TagView {
    /// The raid status tag: `Planned` gold, `Locked` muted, `Cancelled` wipe, `Ended` muted, `Done` kill.
    init(chip: RaidChip) {
        self.init(text: chip.label, color: Self.color(for: chip))
    }

    static func color(for chip: RaidChip) -> Color {
        switch chip {
        case .planned: FSColor.ledgerMetalGilt
        case .cancelled: FSColor.wipe
        case .done: FSColor.kill
        case .locked, .ended: FSColor.ledgerInk2
        }
    }
}

/// The date block, `THU` / `10` / `DEC` (hidden from VoiceOver; the title row reads the date).
struct DateBlock: View {
    let date: Date
    let clock: RaidClock
    var width: CGFloat = 52
    var height: CGFloat = 56

    var body: some View {
        let parts = clock.dateBlock(date)
        VStack(spacing: 0) {
            Text(parts.weekday).font(ScaledType.label).foregroundStyle(FSColor.ledgerInk2)
            Text(parts.day).font(ScaledType.tabularDay).foregroundStyle(FSColor.ledgerInk1)
            Text(parts.month).font(ScaledType.label).foregroundStyle(FSColor.ledgerInk2)
        }
        // The block keeps its width at every size; its words shrink, never break.
        .lineLimit(1)
        .minimumScaleFactor(0.4)
        .padding(.vertical, 4)
        .padding(.horizontal, 2)
        .frame(width: width)
        .frame(minHeight: height)
        .background(FSColor.ledgerSurfaceCanvas.opacity(0.5), in: .rect(cornerRadius: FSRadius.legacyControl))
        .overlay(RoundedRectangle(cornerRadius: FSRadius.legacyControl).stroke(FSColor.ledgerLineInset))
        .accessibilityHidden(true)
    }
}

/// The 8 pt progress bar: line-soft track, gold fill. A nil width takes the full row.
struct FillBar: View {
    let fill: Double
    let width: CGFloat?
    var muted = false

    var body: some View {
        Capsule().fill(FSColor.lineSoft)
            .overlay(alignment: .leading) {
                GeometryReader { proxy in
                    Capsule().fill(muted ? FSColor.ledgerInk2 : FSColor.ledgerMetalGilt).frame(width: proxy.size.width * fill)
                }
            }
            .frame(width: width, height: 8)
            .frame(maxWidth: width == nil ? .infinity : nil, alignment: .leading)
            .accessibilityHidden(true)
    }
}

/// A one-word name: one line at every size, shrinking before it would break inside the word.
struct NameText: View {
    let text: String
    let font: Font
    let color: Color

    var body: some View {
        Text(text).font(font).foregroundStyle(color).lineLimit(1).minimumScaleFactor(0.5)
    }
}

/// The count block (spec F4.1): the bar, `24 of 40 signed up`, and the role breakdown.
struct CountBlock: View {
    let facts: RaidFacts
    var muted = false
    @Environment(\.dynamicTypeSize) private var typeSize
    /// The breakdown takes the surface's secondary ink: mutedGround on the raid page's ground.
    @Environment(\.subInk) private var subInk

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            if typeSize.isAccessibilitySize {
                // Large text: the count above a full-width bar (spec 10).
                Text(facts.countLine).font(ScaledType.bodyStrong).foregroundStyle(FSColor.ledgerInk1)
                if let fill = facts.fill { FillBar(fill: fill, width: nil, muted: muted) }
            } else {
                HStack(spacing: 12) {
                    if let fill = facts.fill { FillBar(fill: fill, width: 120, muted: muted) }
                    Text(facts.countLine).font(ScaledType.bodyStrong).foregroundStyle(FSColor.ledgerInk1)
                }
            }
            Text(facts.breakdown).font(ScaledType.meta).foregroundStyle(subInk)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Copy.raidsA11yCount(count: facts.countLine, breakdown: facts.breakdown.replacingOccurrences(of: " · ", with: ", ")))
    }
}

extension View {
    /// A raid card's box inside its DS surface: full width, leading, padded.
    func raidCardBox(_ padding: CGFloat) -> some View {
        self.padding(padding).frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// The gold text link (`.alink`), 44 pt hit.
struct GoldLinkStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(ScaledType.bodyStrong)
            .lineLimit(1)
            .minimumScaleFactor(0.6)
            .foregroundStyle(configuration.isPressed ? FSColor.ledgerMetalGiltHi : FSColor.ledgerMetalGilt)
            .frame(minHeight: 44)
            .contentShape(Rectangle())
    }
}

/// An error region (spec 5.0): the shared `LoadError` Plate with Try again.
struct ErrorRegion: View {
    let message: String
    let retry: () -> Void

    var body: some View {
        LoadError(message, retryLabel: Copy.commonTryAgain, retry: retry)
    }
}

/// The tag at the accessibility sizes: the shared `TagView` is one fixed line, which at AX5 grew
/// wider than the screen and pushed the whole column past the gutter. This one scales with the
/// text and wraps inside its row.
struct WrappingTag: View {
    let text: String
    let color: Color

    var body: some View {
        Text(text).font(ScaledType.label)
            .fixedSize(horizontal: false, vertical: true)
            .foregroundStyle(color)
            .padding(.horizontal, FSSpace.space2).padding(.vertical, 2)
            .background(color.opacity(0.12), in: .rect(cornerRadius: FSRadius.legacyPill))
            .overlay(RoundedRectangle(cornerRadius: FSRadius.legacyPill).stroke(color.opacity(0.35)))
    }
}
