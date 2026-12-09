import SwiftUI
import UIKit

// The dark ledger's materials (design/mocks/apps/dark-ledger, native-assets.md): the leather the
// chrome is cut from, its torn edges, the gilt filigree corner and the plates. Values are the web's
// ledger.css, through the tokens (FSColor.ledger*, FSGradient.*); nothing here is a new colour.

/// The leather grain tile (apps/shared/brand/ledger/leather-tile.png, a 2x asset in Brand.xcassets,
/// drawn at `FSSize.leatherTile`), tiled edge to edge over the chrome colour. Decorative only.
public struct LeatherTile: View {
    public init() {}

    public var body: some View {
        ZStack {
            FSColor.ledgerSurfaceChrome
            Image("leather-tile", bundle: .main).resizable(resizingMode: .tile)
        }
        .accessibilityHidden(true)
    }
}

/// The chrome's leather as the bars draw it: the grain under the bar's top light (`FSGradient.bar`
/// at the leather's own opacity, so the grain still reads), as ledger.css `.bar`.
public struct ChromeLeather: View {
    public init() {}

    public var body: some View {
        ZStack {
            LeatherTile()
            LinearGradient(stops: FSGradient.bar, startPoint: .top, endPoint: .bottom).opacity(Self.lightOpacity)
        }
        .accessibilityHidden(true)
    }

    /// How much of the bar gradient lies over the grain.
    static let lightOpacity = 0.55
}

/// Which side of a piece of leather is torn.
public enum TornSide: Sendable { case bottom, top, trailing }

/// A rectangle with one torn side, from a `TearProfile` list (ledger.css `--tear-bar`, `--tear-nav`):
/// the leather sits `depth` points in from the torn side at each station.
public struct TornEdge: Shape {
    private let side: TornSide
    private let profile: [CGFloat]

    public init(_ side: TornSide, rim: Bool = false) {
        self.side = side
        switch side {
        case .bottom, .top: profile = rim ? TearProfile.barRim : TearProfile.bar
        case .trailing: profile = rim ? TearProfile.navRim : TearProfile.nav
        }
    }

    public func path(in rect: CGRect) -> Path {
        let last = CGFloat(max(profile.count - 1, 1))
        var path = Path()
        switch side {
        case .bottom:
            path.move(to: CGPoint(x: rect.minX, y: rect.minY))
            path.addLine(to: CGPoint(x: rect.maxX, y: rect.minY))
            for (index, depth) in profile.enumerated().reversed() {
                path.addLine(to: CGPoint(x: rect.minX + rect.width * CGFloat(index) / last, y: rect.maxY - depth))
            }
        case .top:
            path.move(to: CGPoint(x: rect.minX, y: rect.maxY))
            path.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY))
            for (index, depth) in profile.enumerated().reversed() {
                path.addLine(to: CGPoint(x: rect.minX + rect.width * CGFloat(index) / last, y: rect.minY + depth))
            }
        case .trailing:
            path.move(to: CGPoint(x: rect.minX, y: rect.minY))
            for (index, depth) in profile.enumerated() {
                path.addLine(to: CGPoint(x: rect.maxX - depth, y: rect.minY + rect.height * CGFloat(index) / last))
            }
            path.addLine(to: CGPoint(x: rect.minX, y: rect.maxY))
        }
        path.closeSubpath()
        return path
    }
}

/// A piece of chrome leather with one torn side: the lighter fibrous rim (`#6b5640` to `#5a4632`)
/// showing under the tear, the leather over it, and the chrome's contact shadow (ledger.css
/// `.chrome`). The bars, the tab bar and the drawer.
public struct TornLeather: View {
    private let side: TornSide

    public init(_ side: TornSide) {
        self.side = side
    }

    public var body: some View {
        ZStack {
            LinearGradient(colors: Self.rim, startPoint: rimStart, endPoint: rimEnd)
                .clipShape(TornEdge(side, rim: true))
            ChromeLeather().clipShape(TornEdge(side))
        }
        .compositingGroup()
        .shadow(color: .black.opacity(0.8), radius: 0.5, x: side == .trailing ? 2 : 0, y: side == .top ? -2 : side == .bottom ? 2 : 0)
        .shadow(color: .black.opacity(0.45), radius: 6, x: side == .trailing ? 8 : 0, y: side == .top ? -8 : side == .bottom ? 8 : 0)
        .accessibilityHidden(true)
    }

    /// The torn rim's leather core (ledger.css `.bar-rim`).
    static let rim = [Color(red: 0x6B / 255, green: 0x56 / 255, blue: 0x40 / 255), Color(red: 0x5A / 255, green: 0x46 / 255, blue: 0x32 / 255)]

    private var rimStart: UnitPoint { side == .trailing ? .leading : .top }
    private var rimEnd: UnitPoint { side == .trailing ? .trailing : .bottom }
}

/// The screen ground (dark ledger layer 0): the canvas, with the faint warm light from the top
/// (ledger.css `.page`), edge to edge under the bars.
public struct LedgerCanvas: View {
    public init() {}

    public var body: some View {
        ZStack {
            FSColor.ledgerSurfaceCanvas
            RadialGradient(
                colors: [Color(red: 60 / 255, green: 40 / 255, blue: 22 / 255).opacity(0.28), .clear],
                center: UnitPoint(x: 0.6, y: 0), startRadius: 0, endRadius: Self.lightReach
            )
        }
        .ignoresSafeArea()
        .accessibilityHidden(true)
    }

    static let lightReach: CGFloat = 420
}

/// The gilt filigree corner (apps/shared/brand/ledger/ledger-corner.svg, `gilt-corner` in
/// Brand.xcassets with its vector kept), drawn top left and mirrored for the other three corners of
/// an ornate plate. Decorative only.
public struct GiltCorners: View {
    private let size: CGFloat
    private let inset: CGFloat

    public init(size: CGFloat = FSSize.giltCorner, inset: CGFloat = 4) {
        self.size = size
        self.inset = inset
    }

    public var body: some View {
        ZStack {
            corner(.topLeading, x: 1, y: 1)
            corner(.topTrailing, x: -1, y: 1)
            corner(.bottomTrailing, x: -1, y: -1)
            corner(.bottomLeading, x: 1, y: -1)
        }
        .padding(inset)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    private func corner(_ alignment: Alignment, x: CGFloat, y: CGFloat) -> some View {
        Image("gilt-corner", bundle: .main)
            .resizable()
            .frame(width: size, height: size)
            .scaleEffect(x: x, y: y)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: alignment)
    }
}

/// A plate's level (ledger.css section 8): the plain tray, the framed plate with its inner gilt
/// rule, or the ornate lead plate with the pewter rim, the inner rule and the four gilt corners.
public enum PlateLevel: Sendable { case plain, framed, ornate }

/// The art a lead plate may sit on: the raid plaque's cave (web ui/Frame art="cave"), under the
/// hero veil.
public enum PlateArt: Sendable { case cave }

/// A ledger plate behind content (ledger.css `.plate`): the panel face with its top light, the
/// dark outline and the warm inner edge, the drop shadow; framed and ornate add their rules.
struct Plate: ViewModifier {
    let level: PlateLevel
    let art: PlateArt?

    static let frameInset: CGFloat = 6
    static let ornateInset: CGFloat = 7
    static let ornateRim: CGFloat = 3

    func body(content: Content) -> some View {
        let radius = level == .ornate ? FSRadius.ornate : FSRadius.plate
        let shape = RoundedRectangle(cornerRadius: radius)
        content
            .environment(\.subInk, FSColor.ledgerInk2)
            .background { face.clipShape(shape) }
            .overlay {
                if level == .ornate {
                    shape.strokeBorder(LinearGradient(stops: FSGradient.ornateRim, startPoint: .top, endPoint: .bottom), lineWidth: Self.ornateRim)
                } else {
                    shape.strokeBorder(Self.edge, lineWidth: FSStroke.hairline)
                }
            }
            .overlay {
                // The warm light along the inside top and the dark foot (`inset 0 1px 0`, `inset 0 -1px 0`).
                shape.inset(by: level == .ornate ? Self.ornateRim : FSStroke.hairline)
                    .stroke(LinearGradient(colors: [Self.innerLight, .clear, .clear, Self.innerFoot], startPoint: .top, endPoint: .bottom), lineWidth: FSStroke.hairline)
            }
            .overlay {
                // The outline outside the plate (`0 0 0 1px #0f0a06`).
                RoundedRectangle(cornerRadius: radius + FSStroke.hairline)
                    .strokeBorder(Self.outline, lineWidth: FSStroke.hairline)
                    .padding(-FSStroke.hairline)
            }
            .overlay { rules }
            .overlay { if level == .ornate { GiltCorners() } }
            .background {
                let drop = level == .ornate ? FSElevation.plateOrnate : FSElevation.plate
                shape.fill(Color.black).shadow(color: drop.color, radius: drop.blur / 2, x: drop.x, y: drop.y)
            }
    }

    @ViewBuilder
    private var rules: some View {
        switch level {
        case .plain: EmptyView()
        case .framed:
            RoundedRectangle(cornerRadius: 3).strokeBorder(FSColor.ledgerRuleGilt, lineWidth: FSStroke.hairline).padding(Self.frameInset)
        case .ornate:
            RoundedRectangle(cornerRadius: 3).strokeBorder(FSColor.ledgerMetalGilt.opacity(0.45), lineWidth: FSStroke.hairline).padding(Self.ornateInset)
        }
    }

    private var face: some View {
        ZStack {
            level == .ornate
                ? AnyView(LinearGradient(colors: [FSColor.ledgerSurfaceHero, Self.heroFoot], startPoint: .top, endPoint: .bottom))
                : AnyView(FSColor.ledgerSurfacePanel)
            Image("leather-tile", bundle: .main).resizable(resizingMode: .tile).opacity(Self.grainOpacity)
            if art == .cave, let cave = BrandArt.cave {
                Image(uiImage: cave).resizable().scaledToFill()
                // The web's hero veil: dark at the text, lighter to the right.
                LinearGradient(stops: [
                    .init(color: Self.veil.opacity(0.94), location: 0),
                    .init(color: Self.veil.opacity(0.86), location: 0.52),
                    .init(color: Self.veil.opacity(0.62), location: 1),
                ], startPoint: .leading, endPoint: .trailing)
            }
            // The top light (`radial-gradient(70% 120px at 50% 0, ...)`).
            RadialGradient(colors: [Self.topLight.opacity(level == .ornate ? 0.12 : 0.06), .clear],
                           center: .top, startRadius: 0, endRadius: Self.topLightReach)
        }
    }

    static let edge = Color(red: 0x3E / 255, green: 0x2D / 255, blue: 0x1F / 255)
    static let outline = Color(red: 0x0F / 255, green: 0x0A / 255, blue: 0x06 / 255)
    static let innerLight = Color(red: 1, green: 222 / 255, blue: 170 / 255).opacity(0.08)
    static let innerFoot = Color.black.opacity(0.45)
    static let heroFoot = Color(red: 0x30 / 255, green: 0x22 / 255, blue: 0x1A / 255)
    static let topLight = Color(red: 1, green: 196 / 255, blue: 120 / 255)
    static let topLightReach: CGFloat = 160
    static let veil = Color(red: 18 / 255, green: 12 / 255, blue: 8 / 255)
    /// The grain over a plate's face: the leather at a whisper, as `var(--grain)` is on the web.
    static let grainOpacity = 0.35
}

public extension View {
    /// A ledger plate behind the content: plain, framed or ornate, optionally on the cave art.
    func plate(_ level: PlateLevel = .plain, art: PlateArt? = nil) -> some View { modifier(Plate(level: level, art: art)) }
}

/// The gilt hairline between parts of a plate (ledger.css `.hair`): fading in and out at its ends.
public struct GiltRule: View {
    public init() {}

    public var body: some View {
        LinearGradient(stops: [
            .init(color: .clear, location: 0),
            .init(color: FSColor.ledgerRuleGilt, location: 0.12),
            .init(color: FSColor.ledgerRuleGilt, location: 0.88),
            .init(color: .clear, location: 1),
        ], startPoint: .leading, endPoint: .trailing)
            .frame(height: FSStroke.hairline)
            .accessibilityHidden(true)
    }
}

/// A list group's heading over the canvas (the mock's `.grp`): the label in muted ink, then a gilt
/// rule fading out to the right.
public struct GroupRule: View {
    private let title: String

    public init(_ title: String) {
        self.title = title
    }

    public var body: some View {
        HStack(spacing: 12) {
            Text(title).font(.custom(FSFont.bodySemibold, size: 14, relativeTo: .subheadline)).foregroundStyle(FSColor.ledgerInk2)
                .accessibilityAddTraits(.isHeader)
            LinearGradient(colors: [FSColor.ledgerMetalGilt.opacity(0.28), FSColor.ledgerMetalGilt.opacity(0)], startPoint: .leading, endPoint: .trailing)
                .frame(height: FSStroke.hairline)
                .accessibilityHidden(true)
        }
    }
}

/// A drawer section's heading (the ledger's `.sect`, ios-6): tracked gilt capitals, then a gilt rule
/// fading out. The capitals are the design system's (CaseGuardTests); VoiceOver reads the title as written.
public struct SectionRule: View {
    private let title: String

    public init(_ title: String) {
        self.title = title
    }

    public var body: some View {
        HStack(spacing: Self.gap) {
            Text(title.uppercased())
                .font(.custom(FSFont.bodySemibold, size: Self.size, relativeTo: .caption))
                .tracking(Self.tracking)
                .foregroundStyle(FSColor.ledgerMetalGilt)
                .accessibilityLabel(title)
                .accessibilityAddTraits(.isHeader)
            LinearGradient(colors: [FSColor.ledgerRuleGilt, FSColor.ledgerRuleGilt.opacity(0)], startPoint: .leading, endPoint: .trailing)
                .frame(height: FSStroke.hairline)
                .accessibilityHidden(true)
        }
    }

    static let size: CGFloat = 12
    static let tracking: CGFloat = 1.6
    static let gap: CGFloat = 12
}
