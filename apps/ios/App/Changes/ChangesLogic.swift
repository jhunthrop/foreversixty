import Foundation
import Models

/// A key date as F9.5 draws it.
struct KeyDateRow: Identifiable, Equatable, Sendable {
    /// The data's display date, `Dec 9`.
    let key: String
    let label: String
    let note: String?
    /// The gold sentence while the date is in progress.
    let running: String?
    let iso: String

    var id: String { "\(iso)-\(label)" }
}

enum KeyDatesLogic {
    /// Past dates dropped, the rest sorted by `iso`; while today is inside a date's span its gold
    /// `running` line replaces the `note` (dates.json is compared by `iso`/`endIso`, never `key`).
    static func rows(_ dates: [KeyDate], now: Date, zone: TimeZone = .current) -> [KeyDateRow] {
        let today = DateStamps.iso(now, zone: zone)
        return dates
            .filter { ($0.endIso ?? $0.iso) >= today }
            .sorted { $0.iso < $1.iso }
            .map { date in
                let inProgress = date.iso <= today && today <= (date.endIso ?? date.iso)
                let running = inProgress ? date.running : nil
                return KeyDateRow(key: date.key, label: date.value, note: running == nil ? date.note : nil, running: running, iso: date.iso)
            }
    }
}

/// A changelog row (spec F9.5): `10/28`, the title, the tag.
struct ChangelogRow: Identifiable, Equatable, Sendable {
    let entry: ChangelogEntry
    let date: String
    let tag: String

    var id: String { entry.id }
    var title: String { entry.title }
}

enum ChangelogLogic {
    static let siteKind = "site"

    /// Newest first, as the file has them.
    static func rows(_ changelog: Changelog) -> [ChangelogRow] {
        changelog.entries.map { ChangelogRow(entry: $0, date: DateStamps.monthDay($0.date), tag: tag($0.kind)) }
    }

    /// `Site` for a change to this site; every other kind is game news.
    static func tag(_ kind: String) -> String {
        kind == siteKind ? Copy.changesTagSite : Copy.changesTagGame
    }
}
