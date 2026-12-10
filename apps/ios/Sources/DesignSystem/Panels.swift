import SwiftUI
import UIKit

// The ledger page and its plates (design/mocks/apps/dark-ledger, ios-1..5): the tab roots Home,
// Guild, Gear and Activity are built from these, as Android's FlowBandPage, FlowSection(panel =)
// and FlowRow.

/// A tab root's page on the ledger canvas: an optional head (the character's name, a guild's, a
/// screen title with its chips), then the blocks 16 under it, 12 at the sides and 20 apart, as the
/// mock's `.scroll`. Parity regions are measured from the top of the head.
public struct BandPage<Head: View, Notice: View, Content: View>: View {
    static var side: CGFloat { 12 }
    static var bottom: CGFloat { 22 }

    private let head: Head
    private let notice: Notice
    private let content: Content

    public init(
        @ViewBuilder head: () -> Head,
        @ViewBuilder notice: () -> Notice = { EmptyView() },
        @ViewBuilder content: () -> Content
    ) {
        self.head = head()
        self.notice = notice()
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            head.frame(maxWidth: .infinity, alignment: .leading)
            notice
            VStack(alignment: .leading, spacing: FSSpace.space5) { content }
                .padding(.horizontal, Self.side)
                .padding(.top, FSSpace.space4)
                .padding(.bottom, Self.bottom)
        }
        .parityContent()
    }
}

public extension BandPage where Notice == EmptyView {
    init(@ViewBuilder head: () -> Head, @ViewBuilder content: () -> Content) {
        self.init(head: head, notice: { EmptyView() }, content: content)
    }
}

/// A screen's navigation bar on the leather: the item takes `BarAppearance.navigationBar` at the
/// scroll edge too, so the bar keeps its leather and tear at rest. `hidesTitleAtRest`: a pushed
/// screen's head names it, so the bar's title shows only once the head has scrolled under (N3).
public struct BandBar: UIViewControllerRepresentable {
    private let hidesTitleAtRest: Bool

    public init(hidesTitleAtRest: Bool = false) {
        self.hidesTitleAtRest = hidesTitleAtRest
    }

    public func makeUIViewController(context: Context) -> Controller { Controller(hidesTitleAtRest: hidesTitleAtRest) }

    public func updateUIViewController(_ controller: Controller, context: Context) {}

    public final class Controller: UIViewController {
        private let hidesTitleAtRest: Bool

        init(hidesTitleAtRest: Bool) {
            self.hidesTitleAtRest = hidesTitleAtRest
            super.init(nibName: nil, bundle: nil)
        }

        @available(*, unavailable)
        required init?(coder: NSCoder) { nil }

        override public func didMove(toParent parent: UIViewController?) {
            super.didMove(toParent: parent)
            applyEdge()
        }

        override public func viewWillAppear(_ animated: Bool) {
            super.viewWillAppear(animated)
            applyEdge()
        }

        /// The nearest ancestor the navigation controller shows is the screen whose item it draws.
        private func applyEdge() {
            var current: UIViewController? = self
            while let controller = current {
                if let navigation = controller.navigationController, navigation.viewControllers.contains(controller) {
                    let edge = BarAppearance.navigationBar(hidesTitle: hidesTitleAtRest)
                    controller.navigationItem.scrollEdgeAppearance = edge
                    controller.navigationItem.compactScrollEdgeAppearance = edge
                    return
                }
                current = controller.parent
            }
        }
    }
}

public extension View {
    /// A tab root's leather bar (`BandBar`).
    func bandBar() -> some View { background { BandBar().frame(width: 0, height: 0).accessibilityHidden(true) } }

    /// A tab root's scroll over the ledger tab bar: the end of the page clears it by one step of space.
    func tabRootScroll() -> some View {
        scrollEdgeEffectStyle(.hard, for: .bottom)
            .contentMargins(.bottom, FSSpace.space6 + LedgerTabBarMetrics.clearance, for: .scrollContent)
    }
}

/// A ledger section on the canvas: the cream display title at 21/26 with its gilt action (or a muted
/// meta beside it), a stamp under that line when given, 8 under it, then the content in a panel of
/// that frame. Reports `section-<slug>`.
public struct PanelSection<Content: View>: View {
    private let title: String
    private let meta: String?
    private let stamp: String?
    private let stampStale: Bool
    private let action: (title: String, run: () -> Void)?
    private let frame: PanelFrame
    private let content: Content
    @Environment(\.dynamicTypeSize) private var typeSize

    /// `stamp`: how old the section's data is (`Synced 2 h ago`), under the meta line and outside the
    /// panel (round 3, row 8); `stampStale` sets it in the warning tone (round 4, row 2).
    public init(
        _ title: String,
        meta: String? = nil,
        stamp: String? = nil,
        stampStale: Bool = false,
        action: (title: String, run: () -> Void)? = nil,
        frame: PanelFrame = .none,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.meta = meta
        self.stamp = stamp
        self.stampStale = stampStale
        self.action = action
        self.frame = frame
        self.content = content()
    }

    /// How far a meta may shrink to keep the title's line beside the action.
    static var metaScale: CGFloat { 0.8 }

    public var body: some View {
        VStack(alignment: .leading, spacing: FSSpace.space2) {
            // At the accessibility sizes the meta and the action drop under the title, so no word breaks.
            let head = typeSize.isAccessibilitySize
                ? AnyLayout(VStackLayout(alignment: .leading, spacing: FSSpace.space1))
                : AnyLayout(HStackLayout(alignment: .center, spacing: FSSpace.space3))
            head {
                PanelTitle(title)
                if let meta {
                    Text(meta).type(FSType.small).foregroundStyle(FSColor.ledgerInk2)
                        .lineLimit(typeSize.isAccessibilitySize ? nil : 1)
                        .minimumScaleFactor(typeSize.isAccessibilitySize ? 1 : Self.metaScale)
                }
                if !typeSize.isAccessibilitySize { Spacer(minLength: 0) }
                if let action { PanelAction(action.title, action: action.run) }
            }
            if let stamp {
                Text(stamp).type(FSType.small).foregroundStyle(stampStale ? FSColor.ledgerWarn : FSColor.ledgerInk2)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.top, -FSSpace.space1)
            }
            PanelBlock(frame: frame) { content }
        }
        .parityRegion(.section(title))
    }
}

/// A section's title on the ground: Marcellus 21/26, cream, with the art's shadow.
public struct PanelTitle: View {
    private let text: String

    public init(_ text: String) {
        self.text = text
    }

    public var body: some View {
        Text(text)
            .type(TypeRole(face: FSFont.title, size: 21, lineHeight: 26, scalesWith: .title3))
            .foregroundStyle(FSColor.ledgerInk1)
            .shadow(color: .black.opacity(PanelShadow.opacity), radius: PanelShadow.radius, y: PanelShadow.drop)
            .accessibilityAddTraits(.isHeader)
    }
}

/// The display face over the art carries the mock's drop shadow (`0 1px 2px` black at .45).
public enum PanelShadow {
    public static let opacity = 0.45
    public static let radius: CGFloat = 1
    public static let drop: CGFloat = 1
}

/// A section's gold action at the right (`Gear ›`, `All activity (3) ›`, `Mark all read`), padded to the target.
public struct PanelAction: View {
    private let title: String
    private let action: () -> Void

    public init(_ title: String, action: @escaping () -> Void) {
        self.title = title
        self.action = action
    }

    public var body: some View {
        Button(title, action: action)
            .font(.custom(FSFont.bodySemibold, size: 14, relativeTo: .subheadline))
            .foregroundStyle(FSColor.ledgerMetalGilt)
            .frame(minHeight: FSTarget.min)
            .contentShape(.rect)
            // The mock's line is 24; the target grows past it without moving the title.
            .padding(.vertical, -(FSTarget.min - 24) / 2)
    }
}

/// The round-5 panel a block's rows sit in: the brown-black panel with its frame, 16 at the sides and 8
/// above and below, so a row's own padding finishes the inset.
public struct PanelBlock<Content: View>: View {
    private let frame: PanelFrame
    private let art: PanelArt?
    private let padding: EdgeInsets
    private let content: Content

    public init(
        frame: PanelFrame = .none,
        art: PanelArt? = nil,
        padding: EdgeInsets = EdgeInsets(top: FSSpace.space2, leading: FSSpace.space4, bottom: FSSpace.space2, trailing: FSSpace.space4),
        @ViewBuilder content: () -> Content
    ) {
        self.frame = frame
        self.art = art
        self.padding = padding
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) { content }
            .padding(padding)
            .frame(maxWidth: .infinity, alignment: .leading)
            .panel(frame: frame, art: art)
    }
}

/// One row on a panel (the mock's `.row`): an optional 40 lead, the title (15/20 bold), its line (13/18)
/// and an optional third line (Activity's time), the trail under the text; 10 above and below (6 and 44
/// tall when slim); the unread gold dot in the gutter (`unread` is its word to VoiceOver); a `line` rule under it unless it is the last.
public struct PanelRow<Lead: View, Trail: View>: View {
    static var dot: CGFloat { 6 }
    static var dotInset: CGFloat { 10 }

    @Environment(\.panelRowTrailCell) private var trailCell

    private let title: String
    private let titleColor: Color
    private let sub: Text?
    private let meta: String?
    private let slim: Bool
    /// The unread dot's word to VoiceOver; nil for a read row.
    private let unread: String?
    private let last: Bool
    /// iOS's disclosure chevron at the right of a row that pushes a screen.
    private let chevron: Bool
    @Environment(\.dynamicTypeSize) private var typeSize
    /// A figure at the row's right in tabular digits (an Activity row's DPS).
    private let value: String?
    private let lead: Lead
    private let trail: Trail

    public init(
        _ title: String,
        titleColor: Color = FSColor.ledgerInk1,
        sub: Text? = nil,
        meta: String? = nil,
        slim: Bool = false,
        unread: String? = nil,
        last: Bool = false,
        chevron: Bool = false,
        value: String? = nil,
        @ViewBuilder lead: () -> Lead,
        @ViewBuilder trail: () -> Trail
    ) {
        self.value = value
        self.title = title
        self.titleColor = titleColor
        self.sub = sub
        self.meta = meta
        self.slim = slim
        self.unread = unread
        self.last = last
        self.chevron = chevron
        self.lead = lead()
        self.trail = trail()
    }

    private func valueText(_ value: String) -> some View {
        Text(value).type(TypeRole(face: FSFont.bodySemibold, size: 15, lineHeight: 20, scalesWith: .subheadline, tabular: true))
            .foregroundStyle(FSColor.ledgerInk1)
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: FSSpace.space2) {
            HStack(spacing: FSSpace.space3) {
                lead
                VStack(alignment: .leading, spacing: 0) {
                    Text(title).type(FSType.item).foregroundStyle(titleColor)
                    if let sub { sub.type(RowType.sub).foregroundStyle(FSColor.ledgerInk2) }
                    // The row's time, smaller and dimmer than the body, so it never reads as the body's last word.
                    if let meta {
                        Text(meta).type(FSType.small).foregroundStyle(FSColor.ledgerInk3).padding(.top, FSSpace.space1)
                    }
                    // At the accessibility sizes the figure goes under the text, so the title keeps
                    // its words whole (round 5: `203.6 DPS` broke `Brakka` at ax5).
                    if typeSize.isAccessibilitySize, let value { valueText(value) }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.trailing, trailCell && !chevron ? FSSpace.space3 : 0)
                if !typeSize.isAccessibilitySize, let value { valueText(value).fixedSize() }
                if chevron {
                    Image(systemName: "chevron.right")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(FSColor.ledgerInk2)
                        .accessibilityHidden(true)
                }
            }
            .overlay(alignment: .leading) {
                if unread != nil {
                    UnreadSeal()
                        .offset(x: -(Self.dotInset + Self.dot / 2))
                        .accessibilityHidden(true)
                }
            }
            trail
        }
        .padding(.vertical, slim ? 6 : FSSpace.rowPadY)
        .frame(minHeight: slim ? FSSize.rowSlim : nil)
        .frame(maxWidth: .infinity, alignment: .leading)
        .overlay(alignment: .bottom) { if !last { Hairline(Color.black.opacity(0.55)) } }
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
        .accessibilityValue(unread ?? "")
        .parityItem(.row)
    }
}

public extension PanelRow where Trail == EmptyView {
    init(
        _ title: String, titleColor: Color = FSColor.ledgerInk1, sub: Text? = nil, meta: String? = nil, slim: Bool = false,
        unread: String? = nil, last: Bool = false, value: String? = nil, @ViewBuilder lead: () -> Lead
    ) {
        self.init(
            title, titleColor: titleColor, sub: sub, meta: meta, slim: slim, unread: unread, last: last, value: value, lead: lead,
            trail: { EmptyView() }
        )
    }
}

public extension PanelRow where Lead == EmptyView, Trail == EmptyView {
    init(
        _ title: String, titleColor: Color = FSColor.ledgerInk1, sub: Text? = nil, meta: String? = nil, slim: Bool = false, last: Bool = false,
        chevron: Bool = false
    ) {
        self.init(
            title, titleColor: titleColor, sub: sub, meta: meta, slim: slim, last: last, chevron: chevron,
            lead: { EmptyView() }, trail: { EmptyView() }
        )
    }
}

public extension Text {
    /// A row's line ending in its gold link (`None in your bags · Auction house`).
    static func line(_ sub: String?, link: String, size: CGFloat = 13) -> Text {
        let tail = Text(link).font(.custom(FSFont.bodySemibold, size: size, relativeTo: .footnote)).foregroundColor(FSColor.ledgerMetalGilt)
        guard let sub, !sub.isEmpty else { return tail }
        return Text("\(sub) · \(tail)")
    }
}

public extension EnvironmentValues {
    /// Rows keep the web Row's empty trail cell (its 12 pt gap after the text): Home's rows, built on
    /// ws_prims `Row`, wrap where the mock's do.
    @Entry var panelRowTrailCell = false
}
