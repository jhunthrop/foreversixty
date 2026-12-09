import SwiftUI
import UIKit

// The ledger chrome (design/mocks/apps/dark-ledger, ios-1..5): the top bar and the tab bar are one
// leather, torn where they meet the page; the active tab is the oxblood ribbon hanging from the
// torn edge as a bookmark. The navigation bar keeps UIKit (back, titles, large titles) and only
// takes the leather as its background image; the tab bar is drawn here, over a hidden system bar.

/// One tab of the ledger tab bar.
public struct LedgerTab<Value: Hashable>: Identifiable {
    public let value: Value
    public let title: String
    /// The glyph's asset name in Brand.xcassets (`tab-home`, ...), drawn as a template.
    public let icon: String
    public let badge: Int
    public var id: Value { value }

    public init(_ value: Value, title: String, icon: String, badge: Int = 0) {
        self.value = value
        self.title = title
        self.icon = icon
        self.badge = badge
    }
}

/// The tab bar's measures the screens above it read.
public enum LedgerTabBarMetrics {
    /// The torn top edge's room over the bar.
    public static let tearAllowance: CGFloat = 12
    /// How far the selected tab's ribbon stands above the tear.
    public static let ribbonRise: CGFloat = 2
    /// What a tab root's scroll keeps clear at its foot, so the tear and the ribbon never sit on a heading.
    public static var clearance: CGFloat { tearAllowance + ribbonRise }
}

/// The tab bar (ios-1..5): leather with the torn top edge; glyphs in `inkIcon` at rest, labels in
/// `ink2`; the selected tab on the oxblood bookmark ribbon with `ribbonInk`; counts on oxblood.
public struct LedgerTabBar<Value: Hashable>: View {
    private let tabs: [LedgerTab<Value>]
    @Binding private var selection: Value

    static var height: CGFloat { 62 }
    static var tearAllowance: CGFloat { LedgerTabBarMetrics.tearAllowance }

    public init(tabs: [LedgerTab<Value>], selection: Binding<Value>) {
        self.tabs = tabs
        _selection = selection
    }

    public var body: some View {
        HStack(spacing: 0) {
            ForEach(tabs) { tab in
                item(tab)
            }
        }
        .frame(height: Self.height)
        .padding(.top, Self.tearAllowance)
        .background {
            TornLeather(.top).ignoresSafeArea(edges: .bottom)
        }
        .accessibilityElement(children: .contain)
        .accessibilityAddTraits(.isTabBar)
    }

    private func item(_ tab: LedgerTab<Value>) -> some View {
        let on = tab.value == selection
        return Button { selection = tab.value } label: {
            VStack(spacing: 4) {
                Image(tab.icon, bundle: .main)
                    .renderingMode(.template)
                    .resizable()
                    .scaledToFit()
                    .frame(width: 28, height: 28)
                    .foregroundStyle(on ? FSColor.ledgerRibbonInk : FSColor.ledgerInkIcon)
                    .shadow(color: .black.opacity(0.7), radius: 0, x: 0, y: 1)
                    .overlay(alignment: .topTrailing) {
                        if tab.badge > 0 { CountBadge(tab.badge).offset(x: 14, y: -6) }
                    }
                Text(tab.title)
                    .font(.custom(FSFont.bodySemibold, size: 12, relativeTo: .caption))
                    .foregroundStyle(on ? Self.onInk : FSColor.ledgerInk2)
                    .padding(.top, on ? 4 : 0)
            }
            .padding(.top, 6)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
            .background(alignment: .top) {
                if on { TabRibbon().frame(width: 56, height: 58).offset(y: -Self.tearAllowance - LedgerTabBarMetrics.ribbonRise) }
            }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(tab.badge > 0 ? "\(tab.title), \(tab.badge)" : tab.title)
        .accessibilityAddTraits(on ? [.isSelected, .isButton] : .isButton)
    }

    static var onInk: Color { Color(red: 1, green: 0xF1 / 255, blue: 0xDC / 255) }
}

/// The bookmark ribbon (phone.css `.ios .tab-i.on::before`): the oxblood band with its two gilt
/// edge lines and the notched tail, under a soft drop.
public struct TabRibbon: View {
    public init() {}

    public var body: some View {
        ZStack {
            LinearGradient(stops: FSGradient.ribbon, startPoint: .leading, endPoint: .trailing)
            HStack {
                Self.edgeLeft.frame(width: 1.5)
                Spacer()
                Self.edgeRight.frame(width: 1.5)
            }
            .padding(.horizontal, 4)
        }
        .clipShape(RibbonTail())
        .shadow(color: .black.opacity(0.6), radius: 2, x: 0, y: 2)
        .accessibilityHidden(true)
    }

    static let edgeLeft = Color(red: 0xE3 / 255, green: 0x95 / 255, blue: 0x52 / 255)
    static let edgeRight = Color(red: 0xC9 / 255, green: 0x77 / 255, blue: 0x3F / 255)
}

/// The ribbon's outline: a band whose foot folds into a notch (`polygon(0 0,100% 0,100% 100%,50% 84%,0 100%)`).
public struct RibbonTail: Shape {
    public init() {}

    public func path(in rect: CGRect) -> Path {
        var path = Path()
        path.move(to: CGPoint(x: rect.minX, y: rect.minY))
        path.addLine(to: CGPoint(x: rect.maxX, y: rect.minY))
        path.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY))
        path.addLine(to: CGPoint(x: rect.midX, y: rect.minY + rect.height * 0.84))
        path.addLine(to: CGPoint(x: rect.minX, y: rect.maxY))
        path.closeSubpath()
        return path
    }
}

/// The navigation bar's leather (ios-1..4): the torn leather rendered once into an image the bar's
/// appearance draws bottom-aligned, so the tear always sits on the bar's foot whatever its height.
@MainActor
public enum LedgerBarArt {
    /// Wide and tall enough for any phone bar, the large title included.
    static let size = CGSize(width: 480, height: 320)

    public static let image: UIImage? = {
        let renderer = ImageRenderer(content: TornLeather(.bottom).frame(width: size.width, height: size.height).padding(.bottom, 0))
        renderer.scale = UIScreen.main.scale
        renderer.isOpaque = false
        return renderer.uiImage
    }()
}
