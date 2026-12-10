import SwiftUI
import UIKit

/// The navigation bar in the dark ledger (design/mocks/apps/dark-ledger, ios-1..4): the chrome
/// leather torn along its foot (`LedgerBarArt`), the inline title in Open Sans 600 cream, the large
/// title in Marcellus cream, the back chevron and the bar's tools in gilt. One call at launch
/// (`ForeverSixtyApp.init`) styles every navigation bar; the tab bar is the app's own
/// (`LedgerTabBar`) over a hidden system bar, so it takes no appearance here.
@MainActor
public enum BarAppearance {
    public static func install() {
        let navigation = navigationBar()
        UINavigationBar.appearance().standardAppearance = navigation
        UINavigationBar.appearance().scrollEdgeAppearance = navigation
        UINavigationBar.appearance().compactAppearance = navigation
        UINavigationBar.appearance().tintColor = UIColor(Theme.Palette.accent)
    }

    /// The leather bar. `hidesTitle`: a pushed screen whose head names it shows no title in the bar
    /// until the head scrolls under (N3).
    public static func navigationBar(hidesTitle: Bool = false) -> UINavigationBarAppearance {
        let appearance = UINavigationBarAppearance()
        appearance.configureWithTransparentBackground()
        appearance.backgroundImage = LedgerBarArt.image
        appearance.backgroundImageContentMode = .bottom
        appearance.backgroundColor = .clear
        appearance.shadowColor = .clear
        let back = UIBarButtonItemAppearance(style: .plain)
        back.normal.titleTextAttributes = [.foregroundColor: UIColor(Theme.Palette.accent)]
        appearance.backButtonAppearance = back
        let titled = titled(appearance)
        if hidesTitle { titled.titleTextAttributes[.foregroundColor] = UIColor.clear }
        return titled
    }

    private static func titled(_ appearance: UINavigationBarAppearance) -> UINavigationBarAppearance {
        var title: [NSAttributedString.Key: Any] = [.foregroundColor: UIColor(Theme.Palette.strong)]
        if let font = Theme.Typography.barTitle { title[.font] = font }
        appearance.titleTextAttributes = title
        var large: [NSAttributedString.Key: Any] = [.foregroundColor: UIColor(Theme.Palette.title)]
        if let font = Theme.Typography.largeTitle { large[.font] = font }
        appearance.largeTitleTextAttributes = large
        return appearance
    }
}
