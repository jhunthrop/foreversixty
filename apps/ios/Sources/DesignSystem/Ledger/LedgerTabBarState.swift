import SwiftUI

/// Which pushed screens want the ledger tab bar out of the way (the raid page puts its sticky
/// answer bar where the tabs sit, ios-3). The root reads `isHidden`; a screen joins with
/// `hidesLedgerTabBar(_:)` while it is on screen.
@MainActor
@Observable
public final class LedgerTabBarState {
    public private(set) var hiders: Set<String> = []

    public init() {}

    public var isHidden: Bool { !hiders.isEmpty }

    func hide(_ id: String) { hiders.insert(id) }

    func show(_ id: String) { hiders.remove(id) }
}

private struct HidesLedgerTabBar: ViewModifier {
    let id: String
    @Environment(LedgerTabBarState.self) private var state: LedgerTabBarState?

    func body(content: Content) -> some View {
        content
            .onAppear { state?.hide(id) }
            .onDisappear { state?.show(id) }
    }
}

extension View {
    /// Hides the ledger tab bar while this screen is shown; `id` names the screen.
    public func hidesLedgerTabBar(_ id: String) -> some View {
        modifier(HidesLedgerTabBar(id: id))
    }
}
