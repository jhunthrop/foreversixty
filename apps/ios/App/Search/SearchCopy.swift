import DesignSystem
import Foundation
import Models

/// Every F12 sentence built from data (spec §5.4); the words live in the copy catalog.
enum SearchWords {
    static func className(_ slug: String) -> String {
        GameClass(rawValue: slug.lowercased())?.name ?? slug.capitalized
    }

    /// A watched character drawn as a character result (lane F15's Watching group).
    static func row(_ watched: WatchedCharacter) -> CharacterSearchRow {
        CharacterSearchRow(
            key: watched.key, region: watched.region, ruleset: watched.ruleset, name: watched.name,
            className: watched.className, level: watched.level
        )
    }

    /// `Elemental Shaman`.
    static func specClass(spec: String, classSlug: String) -> String {
        Copy.bisSpecChip(spec: spec, className: className(classSlug))
    }

    static func scope(_ scope: SearchScope) -> String {
        switch scope {
        case .all: Copy.searchScopeAll
        case .items: Copy.searchScopeItems
        case .characters: Copy.searchScopeCharacters
        }
    }

    static func group(_ group: SearchGroupKind) -> String {
        switch group {
        case .items: Copy.searchGroupItems
        case .characters: Copy.searchGroupCharacters
        }
    }

    /// `Wrist · item level 57 · requires level 52`; no level part for an item anyone can wear.
    static func itemMeta(_ item: SearchItem) -> String {
        let slot = ItemVocabulary.slotLabel(item.slot)
        return item.requiredLevel > 0
            ? Copy.searchItemMeta(slot: slot, ilvl: item.itemLevel, level: item.requiredLevel)
            : Copy.searchItemMetaNoLevel(slot: slot, ilvl: item.itemLevel)
    }

    /// `Warrior · Level 58 · US PvP`; the class or level the API does not know is left out.
    static func characterMeta(_ row: CharacterSearchRow) -> String {
        let className = row.className.map(className) ?? ""
        let region = Codes.region(row.region)
        let ruleset = AccountCopy.ruleset(row.ruleset)
        let meta = row.level.map { Copy.searchCharacterMeta(className: className, level: $0, region: region, ruleset: ruleset) }
            ?? Copy.searchCharacterMetaNoLevel(className: className, region: region, ruleset: ruleset)
        return row.className == nil ? meta.trimmingCharacters(in: CharacterSet(charactersIn: " ·")) : meta
    }

    /// Recent's second line: what kind of thing it is.
    static func kind(_ target: SearchTarget) -> String {
        switch target {
        case .item: Copy.searchRecentItem
        case .character: Copy.searchRecentCharacter
        }
    }
}

/// The site pages a search result opens in the browser until its app screen exists:
/// character pages and rankings (F11).
enum SearchLinks {
    static let site = URL(string: "https://foreversixty.gg")!
    static let rankings = site.appending(path: "rankings")

    /// `key` is `{region}/{ruleset}/{slug}`, the page's own path.
    static func character(key: String) -> URL {
        site.appending(path: "character/\(key)")
    }
}
