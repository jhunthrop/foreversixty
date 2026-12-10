@testable import ForeverSixty
import Foundation
import Models
import Networking

/// The static files Tiers and What changed read: the W3-C1 contract fixtures (bare static files, no
/// envelope), read in place, and the characters the tier boards draw. Every helper throws, so a
/// missing file fails only its test.
enum StaticTestData {
    /// The build the fixtures were written on: their icons are in data/builds.
    static let build = "1.60.1.70707"
    /// 2026-11-01 18:00 UTC: Name reservation is running, the beta is over, first raids are ahead.
    static let now = Date(timeIntervalSince1970: 1_793_556_000)

    static func file<Value: Decodable>(_ type: Value.Type, _ name: String) throws -> Value {
        try WireFormat.decoder().decode(type, from: HomeFixtures.data(name))
    }

    static func tiers() throws -> TiersFile { try file(TiersFile.self, "cdn.tiers") }
    static func changelog() throws -> Changelog { try file(Changelog.self, "cdn.changelog") }
    static func dates() throws -> [KeyDate] { try file([KeyDate].self, "cdn.dates") }

    /// The tier board's sample player: Emberquill, a Troll Fire Mage at 60.
    static let emberquill = character(name: "Emberquill", className: "mage", spec: "Fire", race: "troll")
    /// A spec that is first: Gorvash, the `me` fixture's Fury Warrior.
    static let gorvash = character(name: "Gorvash", className: "warrior", spec: "Fury", race: "troll")
    /// A Protection Warrior, for the tank list.
    static let tank = character(name: "Shieldwall", className: "warrior", spec: "Protection", race: "tauren")
    /// A Holy Priest, for the healer list.
    static let healer = character(name: "Mendwell", className: "priest", spec: "Holy", race: "troll")

    static func character(name: String, className: String, spec: String, race: String, faction: String = "horde") -> AccountCharacter {
        let slug = name.lowercased().replacingOccurrences(of: " ", with: "-")
        let json: [String: Any] = [
            "key": "us/normal/\(slug)", "region": "us", "ruleset": "normal", "name": name, "source": "addon",
            "class": className, "level": 60, "faction": faction, "race": race, "spec": spec,
        ]
        // The JSON is built here from literals; a decoding failure is a broken test helper.
        return try! WireFormat.decoder().decode(AccountCharacter.self, from: JSONSerialization.data(withJSONObject: json))
    }
}

/// A `StaticSource` over the fixtures, with switches for offline and for a failing server.
final class FixtureStaticSource: StaticSource, @unchecked Sendable {
    var offline = false
    var failing = false

    private func answer<Value>(_ make: () throws -> Value) throws(APIError) -> CachedFile<Value> {
        if offline { throw .transport("offline") }
        if failing { throw .unexpectedStatus(500) }
        do {
            return CachedFile(value: try make(), savedAt: StaticTestData.now, isFromCache: false)
        } catch {
            throw .missingFixture("\(error)")
        }
    }

    func activeBuild() async -> String { StaticTestData.build }

    func tiers(build: String) async throws(APIError) -> CachedFile<TiersFile> {
        try answer { try StaticTestData.tiers() }
    }

    func cachedTiers(build: String) -> CachedFile<TiersFile>? { nil }

    func changelog() async throws(APIError) -> CachedFile<Changelog> {
        try answer { try StaticTestData.changelog() }
    }

    func cachedChangelog() -> CachedFile<Changelog>? { nil }

    func keyDates() async -> [KeyDate] { (try? StaticTestData.dates()) ?? [] }
}
