import SwiftUI
import UIKit

/// The 12 pt label (`FSType.label`): 700, muted, sentence case (ruling N1). A field's name above its
/// value, never a section's title (`SectionTitle`) and never a button. Android: `Label12`.
public struct Label12: View {
    private let text: String
    private let color: Color

    public init(_ text: String, color: Color = FSColor.ledgerInk2) {
        self.text = text
        self.color = color
    }

    public var body: some View {
        Text(text).type(FSType.label).foregroundStyle(color)
    }
}

/// A section's title over the ground in the round-5 look: the display face at 21, cream, read as a
/// heading (the tab roots' section titles). Android: `SectionTitle`.
public struct SectionTitle: View {
    private let text: String
    private let color: Color

    public init(_ text: String, color: Color = FSColor.ledgerInk1) {
        self.text = text
        self.color = color
    }

    public var body: some View {
        Text(text).font(ScaledType.sectionTitle).foregroundStyle(color).accessibilityAddTraits(.isHeader)
    }
}

/// A tag (`ui/Tag`): 22 pt, the 12 pt label at 600 in sentence case (N1), tinted ground and border on
/// the field radius, an optional glyph first.
public struct TagView: View {
    private let text: String
    private let color: Color
    private let systemImage: String?

    public init(text: String, color: Color, systemImage: String? = nil) {
        self.text = text
        self.color = color
        self.systemImage = systemImage
    }

    public var body: some View {
        HStack(spacing: 4) {
            if let systemImage {
                Image(systemName: systemImage).font(.system(size: 9, weight: .bold)).accessibilityHidden(true)
            }
            Text(text).font(Font.custom(FSFont.bodySemibold, size: FSType.label.size, relativeTo: .caption))
        }
        .foregroundStyle(color)
        .padding(.horizontal, FSSpace.space2)
        .frame(minHeight: 22)
        .background(color.opacity(0.12), in: .rect(cornerRadius: FSRadius.field))
        .overlay(RoundedRectangle(cornerRadius: FSRadius.field).stroke(color.opacity(0.35)))
        .fixedSize()
    }
}

/// The offline strip (§5.0): 36 pt, `#11151f`, wifi-off glyph, then the line
/// (`offline.strip` with its stamp).
public struct OfflineStrip: View {
    private let text: String

    public init(text: String) {
        self.text = text
    }

    public var body: some View {
        HStack(spacing: FSSpace.space2) {
            Image(systemName: "wifi.slash").font(.system(size: 14)).accessibilityHidden(true)
            Text(text).font(ScaledType.meta)
            Spacer(minLength: 0)
        }
        .foregroundStyle(FSColor.ledgerInk1)
        .padding(.horizontal, FSSpace.space4)
        .frame(minHeight: 36)
        .background(GameColors.offlineGround)
        .overlay(alignment: .bottom) { FSColor.ledgerLineInset.frame(height: 1) }
        .accessibilityElement(children: .combine)
        .onAppear { AccessibilityNotification.Announcement(text).post() }
    }
}

/// The painted art the ledger keeps (apps/shared/brand/art, bundled as `art/`): the raid plaque's
/// cave, as the web's ui/Frame art="cave". Background only, never captioned (owner, 2026-11-09).
/// Loaded once; a missing file draws the plate's flat face instead.
public enum BrandArt {
    public static let cave = load("cave")
    /// The oxblood LX seal v5 (web/public/seal-400.png from tools/art/brand_seal.py, bundled at the root).
    public static let seal = load("seal-400", type: "png", folder: nil)

    private static func load(_ name: String, type: String = "jpg", folder: String? = "art") -> UIImage? {
        Bundle.main.url(forResource: name, withExtension: type, subdirectory: folder)
            .flatMap { UIImage(contentsOfFile: $0.path) }
    }
}

/// The screen ground: the ledger canvas (`LedgerCanvas`), edge to edge under the bars.
public struct ScreenGround: View {
    public init() {}

    public var body: some View { LedgerCanvas() }
}

/// A panel's frame: the plain plate, the framed plate (the inner gilt rule) or the lead plate's
/// ornate frame (pewter rim, rule and the four gilt corners). Two or three framed plates a screen,
/// one of them ornate.
public enum PanelFrame: Sendable { case none, plain, ornate }

/// The art a lead panel may sit on: the cave behind the raid card, under the hero veil.
public enum PanelArt: Sendable { case cave }

public extension View {
    /// A ledger plate (`plate(_:art:)`): `.none` the plain tray, `.plain` framed, `.ornate` the lead plate.
    func panel(frame: PanelFrame = .none, art: PanelArt? = nil) -> some View {
        let level: PlateLevel = switch frame {
        case .none: .plain
        case .plain: .framed
        case .ornate: .ornate
        }
        return plate(level, art: art == .cave ? .cave : nil)
    }

    /// A featured card: the framed plate.
    func primaryCard() -> some View { panel(frame: .plain) }
    /// A list card: the plain plate.
    func quietCard() -> some View { panel() }
    /// A full-bleed head ground (signed out, the skeleton, the planner editor): the canvas.
    func surfaceBand(bottomLine: Bool = false, underTopEdge: Bool = false) -> some View {
        background {
            if underTopEdge { LedgerCanvas().ignoresSafeArea(edges: .top) } else { LedgerCanvas() }
        }
    }

    /// The screen's canvas behind the content; lines on it take `ink2`.
    func screenGround() -> some View { background { ScreenGround() }.environment(\.subInk, FSColor.ledgerInk2) }
}
/// A list row's press: the 10% gold wash while held (spec §8).
public struct RowPressStyle: ButtonStyle {
    public init() {}

    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .background(configuration.isPressed ? GameColors.pressedWash : .clear)
    }
}

public extension View {
    /// A chip's ground (search scopes, roster roles, rankings filters, the guides' and the BiS picker's
    /// choices): filled with `fill` and its 1 pt border on the control radius, as the web's chips. Tags
    /// take the field radius (`TagView`).
    func chipSurface(fill: Color, line: Color) -> some View {
        let shape = RoundedRectangle(cornerRadius: FSRadius.control)
        return background { shape.fill(fill) }
            .overlay { shape.strokeBorder(line, lineWidth: FSStroke.hairline) }
            .contentShape(shape)
    }
}
