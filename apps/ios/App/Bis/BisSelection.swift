import Foundation
import Models
import Networking

/// One spec of the bundled catalog (web/src/data/specs.json, copied into the app: the CDN does
/// not publish it). Only the fields the picker reads; the file is the source of truth.
struct SpecInfo: Decodable, Equatable, Sendable, Identifiable {
    /// The spec key, `shaman-elemental`: the BiS file's name.
    let spec: String
    let classSlug: String
    /// The spec's display name, `Elemental`.
    let name: String
    /// `dps`, `healer` or `tank`.
    let role: String
    /// The icon stem on the CDN (`/data/<build>/icons/<icon>.webp`).
    let icon: String
    /// The spec's playstyles (spec 2026-12-07-survival-playstyles 9.1); empty: one style, no control.
    let styles: [SpecStyle]

    var id: String { spec }

    /// The style every screen falls back to; nil for a spec without styles.
    var defaultStyle: SpecStyle? { styles.first { $0.isDefault } }

    /// The styles a screen may offer at `level`: enabled, from their level up.
    func styles(at level: Int) -> [SpecStyle] {
        styles.filter { $0.enabled && level >= $0.fromLevel }
    }

    init(spec: String, classSlug: String, name: String, role: String, icon: String, styles: [SpecStyle] = []) {
        self.spec = spec
        self.classSlug = classSlug
        self.name = name
        self.role = role
        self.icon = icon
        self.styles = styles
    }

    private enum CodingKeys: String, CodingKey {
        case spec, classSlug, name, role, icon, styles
    }

    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        spec = try container.decode(String.self, forKey: .spec)
        classSlug = try container.decode(String.self, forKey: .classSlug)
        name = try container.decode(String.self, forKey: .name)
        role = try container.decode(String.self, forKey: .role)
        icon = try container.decode(String.self, forKey: .icon)
        styles = try container.decodeIfPresent([SpecStyle].self, forKey: .styles) ?? []
    }
}

/// One playstyle of a spec (`melee`, `weave`), as specs.json writes it.
struct SpecStyle: Decodable, Equatable, Sendable {
    let id: String
    let label: String
    /// The style every screen falls back to (`default` in the file).
    let isDefault: Bool
    let fromLevel: Int
    /// False while the style is simmed but not yet checked against logs: show the marker line.
    let logChecked: Bool
    /// The ship gate: a disabled style is never offered, stored or shown.
    let enabled: Bool
    let detect: StyleDetect?

    private enum CodingKeys: String, CodingKey {
        case id, label, isDefault = "default", fromLevel, logChecked, enabled, detect
    }
}

/// A style's talent rule: minPoints or more in tree treeIndex, the spec's own tree leading.
struct StyleDetect: Decodable, Equatable, Sendable {
    let tree: String
    let treeIndex: Int
    let minPoints: Int
}

/// The specs of every class, in the catalog's order.
struct SpecCatalog: Equatable, Sendable {
    let specs: [SpecInfo]

    static let resourceName = "specs"

    /// The copy bundled with the app (project.yml copies web/src/data/specs.json in). Empty only
    /// for a broken build, which the bundle test catches; never a crash on a user's phone.
    static func bundled(_ bundle: Bundle = .main) -> SpecCatalog {
        guard let url = bundle.url(forResource: resourceName, withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let catalog = try? decode(data)
        else { return SpecCatalog(specs: []) }
        return catalog
    }

    static func decode(_ data: Data) throws -> SpecCatalog {
        try SpecCatalog(specs: WireFormat.decoder().decode([SpecInfo].self, from: data))
    }

    func specs(of classSlug: String) -> [SpecInfo] {
        specs.filter { $0.classSlug == classSlug }
    }

    func spec(_ key: String) -> SpecInfo? {
        specs.first { $0.spec == key }
    }

    /// The spec a character names by its class slug and tree name (`warrior`, `Fury`).
    func spec(classSlug: String, named name: String) -> SpecInfo? {
        specs.first { $0.classSlug == classSlug && $0.name.caseInsensitiveCompare(name) == .orderedSame }
    }
}

/// A level range of the picker: a band of the BiS file and its preset (spec F3.2).
struct BisRange: Hashable, Sendable, Codable {
    let band: Int
    let preset: String

    static let barePreset = "bare"
    static let raidPreset = "raid"
    static let firstBand = 20
    static let lastBand = 60
    static let bandStep = 10

    /// `20 to 29` through `60`, then `60 · Phase 1 raid`.
    static let all: [BisRange] = stride(from: firstBand, through: lastBand, by: bandStep)
        .map { BisRange(band: $0, preset: barePreset) } + [BisRange(band: lastBand, preset: raidPreset)]

    /// The site's band rule (`bandForLevel`): rounded down to the step and clamped to 20 to 60.
    /// A level-60 character reads the raid list, the site's headline preset.
    static func forLevel(_ level: Int) -> BisRange {
        let clamped = min(lastBand, max(firstBand, level))
        let band = clamped / bandStep * bandStep
        return BisRange(band: band, preset: band == lastBand ? raidPreset : barePreset)
    }
}

/// Which list the BiS tab shows.
struct BisSelection: Hashable, Sendable, Codable {
    let classSlug: String
    let spec: String
    let range: BisRange
    let faction: String

    static let factions = ["alliance", "horde"]

    /// The first visit, signed out: Warrior preselected (spec F3.2), the headline list.
    static func signedOutDefault(_ catalog: SpecCatalog) -> BisSelection {
        let warrior = "warrior"
        return BisSelection(
            classSlug: warrior,
            spec: catalog.specs(of: warrior).first?.spec ?? "warrior-arms",
            range: BisRange.all.last ?? .forLevel(BisRange.lastBand),
            faction: factions[0]
        )
    }

    /// The character's own list, when the catalog knows its class: its spec, else the class's first
    /// (a character whose spec Battle.net has not reported never keeps the previous character's list).
    static func forCharacter(_ character: AccountCharacter, catalog: SpecCatalog) -> BisSelection? {
        guard let classSlug = character.className,
              let spec = character.spec.flatMap({ catalog.spec(classSlug: classSlug, named: $0) })
                  ?? catalog.specs(of: classSlug).first,
              let level = character.level,
              let faction = character.faction, factions.contains(faction)
        else { return nil }
        return BisSelection(classSlug: classSlug, spec: spec.spec, range: .forLevel(level), faction: faction)
    }

    func withClass(_ slug: String, catalog: SpecCatalog) -> BisSelection {
        let first = catalog.specs(of: slug).first?.spec ?? spec
        return BisSelection(classSlug: slug, spec: first, range: range, faction: faction)
    }

    func withSpec(_ key: String) -> BisSelection {
        BisSelection(classSlug: classSlug, spec: key, range: range, faction: faction)
    }

    func withRange(_ range: BisRange) -> BisSelection {
        BisSelection(classSlug: classSlug, spec: spec, range: range, faction: faction)
    }

    func withFaction(_ faction: String) -> BisSelection {
        BisSelection(classSlug: classSlug, spec: spec, range: range, faction: faction)
    }
}

extension BisFile {
    /// The band the site shows for a range and faction (`presets.ts` `selectBand`): the asked
    /// preset, else the bare list. Nothing is re-ranked; the file's own entry is returned.
    func band(for range: BisRange, faction: String) -> BisBand? {
        let candidates = bands.filter { $0.band == range.band && $0.faction == faction }
        return candidates.first { $0.preset == range.preset }
            ?? candidates.first { $0.preset == BisRange.barePreset }
    }
}

/// When the first raids open (`dates.json`'s `raids` entry, 9 Dec): until then the Phase 1 raid
/// list says so on its chip and stays viewable. Read as the site's home dates line reads it: the
/// entry's `iso` day starts at 00:00 UTC, and its `key` is the display date.
struct RaidsOpening: Equatable, Sendable {
    static let role = "raids"

    /// `Dec 9`, the data's own display date.
    let label: String
    let starts: Date

    init(label: String, starts: Date) {
        self.label = label
        self.starts = starts
    }

    init?(_ dates: [KeyDate]) {
        guard let entry = dates.first(where: { $0.role == Self.role }),
              let starts = Self.day(entry.iso)
        else { return nil }
        self.init(label: entry.key, starts: starts)
    }

    func isUpcoming(at now: Date) -> Bool { now < starts }

    private static func day(_ iso: String) -> Date? {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = .gmt
        let parts = iso.split(separator: "-").compactMap { Int($0) }
        guard parts.count == 3 else { return nil }
        return calendar.date(from: DateComponents(year: parts[0], month: parts[1], day: parts[2]))
    }
}
