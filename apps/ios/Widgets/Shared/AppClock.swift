import Foundation

/// The app's clock. Debug builds take `-FSNow <ISO 8601 instant>` so the review captures run on
/// the same frozen instant as the snapshot goldens; every other build reads the real time. The app
/// hands its pin to the App Group so the notification's plate counts down from the same instant.
enum AppClock {
    static let now: @Sendable () -> Date = {
        #if DEBUG
            if let pinned = pinnedInstant() { return { pinned } }
        #endif
        return { Date() }
    }()

    #if DEBUG
        private static let key = "FSNow"

        /// The app reads its launch argument and shares it (or clears a stale one); an extension reads
        /// what the app shared.
        private static func pinnedInstant() -> Date? {
            let isExtension = Bundle.main.bundleURL.pathExtension == "appex"
            let text: String?
            if isExtension {
                text = AppGroup.defaults.string(forKey: key)
            } else {
                text = UserDefaults.standard.string(forKey: key)
                AppGroup.defaults.set(text, forKey: key)
            }
            return text.flatMap { try? Date.ISO8601FormatStyle().parse($0) }
        }
    #endif
}
