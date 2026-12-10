import Foundation

/// A span of time in the raid screens' short words (`2 days 2 h`, `5 h 20 min`, `12 min`), shared by
/// the app's raid clock and the notification's plate so both count down alike.
enum RaidSpan {
    static let minute: TimeInterval = 60
    static let hour: TimeInterval = 3600
    static let day: TimeInterval = 86400

    /// `2 days 2 h`, `5 h 20 min`, `12 min`.
    static func short(_ seconds: TimeInterval) -> String {
        let (days, hours, minutes) = parts(seconds)
        if days > 0 { return [Copy.raidsSpanDays(n: days), hours > 0 ? Copy.raidsSpanHours(n: hours) : nil].compactMap(\.self).joined(separator: " ") }
        if hours > 0 { return [Copy.raidsSpanHours(n: hours), minutes > 0 ? Copy.raidsSpanMinutes(n: minutes) : nil].compactMap(\.self).joined(separator: " ") }
        return Copy.raidsSpanMinutes(n: minutes)
    }

    /// Whole days, hours and minutes in a span; a negative span is none.
    static func parts(_ seconds: TimeInterval) -> (days: Int, hours: Int, minutes: Int) {
        let total = max(0, seconds)
        return (Int(total / day), Int(total.truncatingRemainder(dividingBy: day) / hour), Int(total.truncatingRemainder(dividingBy: hour) / minute))
    }
}
