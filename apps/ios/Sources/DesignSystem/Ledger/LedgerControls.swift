import SwiftUI

// The dark ledger's controls (ledger.css sections 11 to 15): the chamfered metal button, the gilt
// meter, the wax seal and the tier plate. Each reads the tokens only.

/// A rectangle with its four corners cut at 45 degrees (ledger.css `.btn` clip-path).
public struct Chamfer: Shape {
    private let cut: CGFloat

    public init(_ cut: CGFloat = FSSize.chamfer) {
        self.cut = cut
    }

    public func path(in rect: CGRect) -> Path {
        let c = min(cut, rect.width / 2, rect.height / 2)
        var path = Path()
        path.move(to: CGPoint(x: rect.minX + c, y: rect.minY))
        path.addLine(to: CGPoint(x: rect.maxX - c, y: rect.minY))
        path.addLine(to: CGPoint(x: rect.maxX, y: rect.minY + c))
        path.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY - c))
        path.addLine(to: CGPoint(x: rect.maxX - c, y: rect.maxY))
        path.addLine(to: CGPoint(x: rect.minX + c, y: rect.maxY))
        path.addLine(to: CGPoint(x: rect.minX, y: rect.maxY - c))
        path.addLine(to: CGPoint(x: rect.minX, y: rect.minY + c))
        path.closeSubpath()
        return path
    }
}

/// The ledger button's kinds (ledger.css `.btn.primary`, `.secondary`, `.danger`, `.quiet`): oxblood
/// enamel, bronze, blackened iron with an ember label, and the gilt text link.
public enum LedgerButtonKind: Sendable { case primary, secondary, danger, quiet }

/// The ledger button's metal: a chamfered pewter frame, a dark seam, then the face with its top
/// bevel and lower lip; pressed, the bevel inverts and the label sinks 1 pt; disabled, the metal
/// dulls. Both button styles (`FSButtonStyle`, `BrandButtonStyle`) draw through this.
struct LedgerButtonFace: ViewModifier {
    let kind: LedgerButtonKind
    let pressed: Bool
    let enabled: Bool

    static let rim: CGFloat = 3.5

    func body(content: Content) -> some View {
        if kind == .quiet {
            content
                .foregroundStyle(enabled ? (pressed ? Self.quietPressed : FSColor.ledgerMetalGilt) : Self.quietOff)
        } else {
            content
                .foregroundStyle(enabled ? ink : Self.offInk)
                .shadow(color: enabled ? inkShadow : .clear, radius: 0, x: 0, y: 1)
                .offset(y: pressed ? 1 : 0)
                .background { metal }
                .shadow(color: Self.outline, radius: 0.7)
                .shadow(color: FSElevation.button.color, radius: enabled ? FSElevation.button.blur / 2 : 0, x: 0, y: enabled ? FSElevation.button.y : 0)
        }
    }

    private var metal: some View {
        ZStack {
            Chamfer().fill(LinearGradient(stops: enabled ? FSGradient.pewterRim : Self.offRim,
                                          startPoint: pressed ? .bottom : .top, endPoint: pressed ? .top : .bottom))
            Chamfer(FSSize.chamfer - 1).fill(seam).padding(Self.rim - 1)
            Chamfer(FSSize.chamfer - 2).fill(faceFill).padding(Self.rim)
            // The top bevel and the lower lip (inverted when pressed).
            Chamfer(FSSize.chamfer - 2)
                .stroke(LinearGradient(colors: [pressed ? .clear : bevel, .clear, .clear, pressed ? bevel : lip],
                                       startPoint: .top, endPoint: .bottom), lineWidth: 2)
                .padding(Self.rim)
                .opacity(enabled ? 1 : 0.3)
        }
    }

    private var faceFill: LinearGradient {
        guard enabled else { return LinearGradient(stops: Self.offFace, startPoint: .top, endPoint: .bottom) }
        let stops: [Gradient.Stop] = switch kind {
        case .primary: FSGradient.oxbloodEnamel
        case .secondary: FSGradient.bronzeFace
        case .danger, .quiet: Self.iron
        }
        return LinearGradient(stops: stops, startPoint: pressed ? .bottom : .top, endPoint: pressed ? .top : .bottom)
    }

    private var seam: Color {
        switch kind {
        case .primary: FSColor.ledgerSeamPrimary
        case .secondary: FSColor.ledgerSeamSecondary
        case .danger, .quiet: FSColor.ledgerSeamDanger
        }
    }

    private var bevel: Color {
        switch kind {
        case .primary: FSColor.ledgerBevelPrimary
        case .secondary: FSColor.ledgerBevelSecondary
        case .danger, .quiet: FSColor.ledgerBevelDanger
        }
    }

    private var lip: Color {
        switch kind {
        case .primary: FSColor.ledgerLipPrimary
        case .secondary: FSColor.ledgerLipSecondary
        case .danger, .quiet: FSColor.ledgerLipDanger
        }
    }

    private var ink: Color {
        switch kind {
        case .primary: FSColor.ledgerInkPrimary
        case .secondary: FSColor.ledgerInkSecondary
        case .danger, .quiet: FSColor.ledgerDangerInk
        }
    }

    private var inkShadow: Color {
        switch kind {
        case .primary: FSColor.ledgerInkShadowPrimary
        case .secondary: FSColor.ledgerInkShadowSecondary
        case .danger, .quiet: Color.black.opacity(0.95)
        }
    }

    static let outline = FSColor.ledgerButtonOutline
    static let iron = FSGradient.ironFace
    static let offRim = FSGradient.offRim
    static let offFace = FSGradient.offFace
    static let offInk = FSColor.ledgerOffInk
    static let quietPressed = FSColor.ledgerQuietPressed
    static let quietOff = FSColor.ledgerQuietOff
}

public extension View {
    /// The ledger button's metal around a label.
    func ledgerButtonFace(_ kind: LedgerButtonKind, pressed: Bool = false, enabled: Bool = true) -> some View {
        modifier(LedgerButtonFace(kind: kind, pressed: pressed, enabled: enabled))
    }
}

/// The ledger button as a style: 13 pt to 17 pt labels in Open Sans 600, the chamfered metal.
public struct LedgerButtonStyle: ButtonStyle {
    private let kind: LedgerButtonKind
    private let height: CGFloat
    private let fullWidth: Bool
    private let padX: CGFloat
    @Environment(\.isEnabled) private var isEnabled

    public init(_ kind: LedgerButtonKind, height: CGFloat = 42, fullWidth: Bool = false, padX: CGFloat = 18) {
        self.kind = kind
        self.height = height
        self.fullWidth = fullWidth
        self.padX = padX
    }

    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.custom(FSFont.bodySemibold, size: height >= 40 ? 16 : 14.5, relativeTo: .body))
            .lineLimit(1)
            .minimumScaleFactor(0.8)
            .padding(.horizontal, kind == .quiet ? 0 : padX)
            .frame(maxWidth: fullWidth ? .infinity : nil, minHeight: kind == .quiet ? nil : height)
            .ledgerButtonFace(kind, pressed: configuration.isPressed, enabled: isEnabled)
            .contentShape(.rect)
    }
}

/// The gilt meter (ledger.css `.meter`): a dark inset track with a gilt fill and its top light.
public struct LedgerMeter: View {
    private let fraction: Double
    private let height: CGFloat
    private let fill: [Gradient.Stop]

    public init(_ fraction: Double, height: CGFloat = 12, fill: [Gradient.Stop] = FSGradient.meterGilt) {
        self.fraction = min(max(fraction, 0), 1)
        self.height = height
        self.fill = fill
    }

    public var body: some View {
        GeometryReader { geometry in
            ZStack(alignment: .leading) {
                RoundedRectangle(cornerRadius: 4).fill(FSColor.ledgerSurfaceInset)
                RoundedRectangle(cornerRadius: 4).strokeBorder(Self.trackEdge, lineWidth: FSStroke.hairline)
                RoundedRectangle(cornerRadius: 2)
                    .fill(LinearGradient(stops: fill, startPoint: .top, endPoint: .bottom))
                    .overlay(alignment: .top) { Color.white.opacity(0.3).frame(height: 1) }
                    .clipShape(.rect(cornerRadius: 2))
                    .frame(width: max(0, (geometry.size.width - 2) * fraction))
                    .padding(1)
            }
        }
        .frame(height: height)
        .accessibilityHidden(true)
    }

    static let trackEdge = FSColor.ledgerTrackEdge
}

/// The red wax Boost seal (design/assets/brand/boost-v2, `seal-boost-<n>` in Brand.xcassets) for a
/// guild's level 1 to 3; level 0 or no guild shows the level I seal. A thin gilt rim and a contact
/// shadow follow the wax (ledger.css `.seal`).
public struct WaxSeal: View {
    private let level: Int
    private let size: CGFloat

    public init(level: Int?, size: CGFloat = 48) {
        self.level = Self.shown(level)
        self.size = size
    }

    /// The seal a level shows: 1 to 3, with no guild and level 0 on the level I seal.
    public static func shown(_ level: Int?) -> Int { min(max(level ?? 1, 1), 3) }

    public var body: some View {
        Image("seal-boost-\(level)", bundle: .main)
            .resizable()
            .scaledToFit()
            .frame(width: size, height: size)
            .shadow(color: FSColor.ledgerGiltGlow, radius: 0.6)
            .shadow(color: .black.opacity(0.8), radius: 1, x: 0, y: 1)
            .accessibilityHidden(true)
    }
}

/// A tier grade.
public enum TierGrade: String, CaseIterable, Sendable { case s = "S", a = "A", b = "B", c = "C", d = "D" }

/// The tier plate's raised emblem (ledger.css `.boss`): an octagon of the grade's metal (S an
/// eight-point star), a sunk well and the letter in the display face.
public struct TierPlate: View {
    private let grade: TierGrade
    private let size: CGFloat

    public init(_ grade: TierGrade, size: CGFloat = 46) {
        self.grade = grade
        self.size = size
    }

    public var body: some View {
        ZStack {
            TierEmblemShape(star: grade == .s)
                .fill(LinearGradient(stops: boss, startPoint: .topLeading, endPoint: .bottomTrailing))
                .shadow(color: .black.opacity(0.7), radius: 0.5)
            RoundedRectangle(cornerRadius: 3)
                .fill(LinearGradient(colors: [well, well.mix(with: .black, by: 0.3)], startPoint: .top, endPoint: .bottom))
                .overlay(RoundedRectangle(cornerRadius: 3).strokeBorder(Color.black.opacity(0.5), lineWidth: 1.5))
                .overlay(RoundedRectangle(cornerRadius: 4).strokeBorder(FSColor.ledgerTierWellRim, lineWidth: 1).padding(-1.5))
                .padding(size * 0.23)
            Text(grade.rawValue)
                .font(.custom(FSFont.title, size: size * 0.52))
                .foregroundStyle(FSColor.ledgerTierInk)
                .shadow(color: .black.opacity(0.6), radius: 0, x: 0, y: -1)
        }
        .frame(width: size, height: size)
        .shadow(color: .black.opacity(0.55), radius: 2, x: 0, y: 2)
        .accessibilityElement()
        .accessibilityLabel(grade.rawValue)
    }

    /// The metal behind the whole row of a grade (ledger.css `.metal-<grade>`).
    public static func metal(_ grade: TierGrade) -> [Gradient.Stop] {
        switch grade {
        case .s: FSGradient.metalS
        case .a: FSGradient.metalA
        case .b: FSGradient.metalB
        case .c: FSGradient.metalC
        case .d: FSGradient.metalD
        }
    }

    private var boss: [Gradient.Stop] {
        switch grade {
        case .s: FSGradient.bossS
        case .a: FSGradient.bossA
        case .b: FSGradient.bossB
        case .c: FSGradient.bossC
        case .d: FSGradient.bossD
        }
    }

    private var well: Color {
        switch grade {
        case .s: FSColor.ledgerWellS
        case .a: FSColor.ledgerWellA
        case .b: FSColor.ledgerWellB
        case .c: FSColor.ledgerWellC
        case .d: FSColor.ledgerWellD
        }
    }
}

/// The emblem's outline: the octagon, or for S the eight-point star (ledger.css `.boss` clip-paths).
struct TierEmblemShape: Shape {
    let star: Bool

    static let octagon: [(CGFloat, CGFloat)] = [(18, 4), (82, 4), (96, 18), (96, 82), (82, 96), (18, 96), (4, 82), (4, 18)]
    static let starPoints: [(CGFloat, CGFloat)] = [
        (50, 0), (59, 13), (87, 13), (87, 41), (100, 50), (87, 59), (87, 87), (59, 87),
        (50, 100), (41, 87), (13, 87), (13, 59), (0, 50), (13, 41), (13, 13), (41, 13),
    ]

    func path(in rect: CGRect) -> Path {
        let points = star ? Self.starPoints : Self.octagon
        var path = Path()
        for (index, point) in points.enumerated() {
            let p = CGPoint(x: rect.minX + rect.width * point.0 / 100, y: rect.minY + rect.height * point.1 / 100)
            if index == 0 { path.move(to: p) } else { path.addLine(to: p) }
        }
        path.closeSubpath()
        return path
    }
}

/// The ledger chip (Activity's filters, the mock's `.chip-f`): a dark inset pill, the chosen one
/// raised in bronze leather with the gilt-light top edge. Selection is never oxblood.
public struct LedgerChipStyle: ButtonStyle {
    private let selected: Bool

    public init(selected: Bool) {
        self.selected = selected
    }

    public func makeBody(configuration: Configuration) -> some View {
        let shape = Capsule()
        return configuration.label
            .font(.custom(FSFont.bodySemibold, size: 14, relativeTo: .subheadline))
            .foregroundStyle(selected ? FSColor.ledgerInk1 : Self.restInk)
            .padding(.horizontal, 13)
            .frame(minHeight: 34)
            .background {
                if selected {
                    shape.fill(LinearGradient(stops: FSGradient.segmentFace, startPoint: .top, endPoint: .bottom))
                } else {
                    shape.fill(configuration.isPressed ? FSColor.ledgerSurfaceInset : Self.rest)
                }
            }
            .overlay { shape.strokeBorder(selected ? Self.onEdge : FSColor.ledgerLineInset, lineWidth: FSStroke.hairline) }
            .overlay(alignment: .top) {
                if selected { shape.stroke(FSColor.ledgerSegmentOnLight, lineWidth: 1).padding(1).mask(alignment: .top) { Rectangle().frame(height: 4) } }
            }
            .frame(minHeight: FSTarget.min)
            .contentShape(.rect)
    }

    static let rest = FSColor.ledgerSegmentRest
    static let restInk = FSColor.ledgerSegmentRestInk
    static let onEdge = FSColor.ledgerSegmentOnEdge
}

/// The unread dot (the mock's `.unread`): oxblood with a gilt ring, as the web's unread dot.
public struct UnreadSeal: View {
    public init() {}

    public var body: some View {
        Circle().fill(FSColor.ledgerOxbloodHi)
            .frame(width: 9, height: 9)
            .overlay(Circle().strokeBorder(FSColor.ledgerMetalGilt, lineWidth: 1.5).padding(-1.5))
            .accessibilityHidden(true)
    }
}

/// A count badge on a tab or a row (the mock's `.cnt`): cream on oxblood, ringed in the chrome.
public struct CountBadge: View {
    private let count: Int

    public init(_ count: Int) {
        self.count = count
    }

    public var body: some View {
        Text("\(count)")
            .font(.custom(FSFont.bodySemibold, size: 11, relativeTo: .caption2))
            .foregroundStyle(FSColor.ledgerBadgeInk)
            .padding(.horizontal, 5)
            .frame(minWidth: 18, minHeight: 18)
            .background(FSColor.ledgerOxbloodHi, in: .capsule)
            .overlay(Capsule().strokeBorder(FSColor.ledgerBadgeRing, lineWidth: 1.5).padding(-1.5))
            .accessibilityHidden(true)
    }
}

/// The ledger's selection (the chosen answer, chip or segment): raised bronze leather with a gilt
/// border. Selection is gold everywhere; oxblood stays for the active tab, the primary button and
/// the player's own row.
public struct GoldSelection<S: InsettableShape>: View {
    private let shape: S

    public init(_ shape: S) {
        self.shape = shape
    }

    public var body: some View {
        shape.fill(LinearGradient(stops: FSGradient.segmentFace, startPoint: .top, endPoint: .bottom))
            .overlay { shape.strokeBorder(FSColor.ledgerMetalGilt.opacity(Self.edgeOpacity), lineWidth: Self.edge) }
            .accessibilityHidden(true)
    }

    static var edgeOpacity: Double { 0.7 }
    static var edge: CGFloat { 1.5 }
}

/// The answer tray under a segmented control (ledger `.seg`): dark leather, gilt hairline dividers,
/// a 1 pt inset rule round it. Nothing in it is filled before an answer.
public enum LedgerTray {
    public static var fill: LinearGradient {
        LinearGradient(stops: FSGradient.segmentTray, startPoint: .top, endPoint: .bottom)
    }
    public static var divider: Color { FSColor.ledgerRuleGiltMid }
    public static let radius: CGFloat = 8
}
