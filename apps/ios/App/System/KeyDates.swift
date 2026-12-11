import Foundation
import Models

/// The static files' `YYYY-MM-DD` stamps as the spec prints them: `1 Nov 2026` and `1 Nov`.
enum DateStamps {
    private static let isoFormat = "yyyy-MM-dd"
    private static let longFormat = "d MMM"
    private static let shortFormat = "d MMM"
    private static let monthDayFormat = "d MMM"

    /// `1 Nov 2026`; the stamp itself when it is not a date.
    static func long(_ iso: String) -> String { reformat(iso, longFormat) }
    /// `1 Nov`.
    static func short(_ iso: String) -> String { reformat(iso, shortFormat) }
    /// `10/28`, a changelog row's date.
    static func monthDay(_ iso: String) -> String { reformat(iso, monthDayFormat) }

    /// Today's `YYYY-MM-DD` in `zone`, to compare with a stamp.
    static func iso(_ date: Date, zone: TimeZone = .current) -> String {
        formatter(isoFormat, zone: zone).string(from: date)
    }

    private static func reformat(_ iso: String, _ format: String) -> String {
        guard let date = formatter(isoFormat, zone: .gmt).date(from: iso) else { return iso }
        return formatter(format, zone: .gmt).string(from: date)
    }

    private static func formatter(_ format: String, zone: TimeZone) -> DateFormatter {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_GB")
        formatter.timeZone = zone
        formatter.dateFormat = format
        return formatter
    }
}

