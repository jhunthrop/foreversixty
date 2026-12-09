import Foundation

extension RaidClock {
    /// The offline strip's `{time}`: `9:41 pm` today, `Thu 9:41 pm` this week, else `10 Dec, 9:41 pm`.
    func stripTime(_ date: Date, now: Date) -> String {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = zone
        return OfflineStamp.format(date, now: now, calendar: calendar)
    }
}
