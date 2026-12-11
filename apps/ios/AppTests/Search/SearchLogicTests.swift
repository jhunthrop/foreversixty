@testable import ForeverSixty
import Foundation
import Models
import Networking
import Testing

@Suite("Search logic")
struct SearchLogicTests {
    private func item(_ id: Int, _ name: String, quality: Int = 3, level: Int = 50, classes: [String] = ["mage"]) -> SearchItem {
        SearchItem(id: id, name: name, icon: "x", quality: quality, slot: "back", itemLevel: level, requiredLevel: 45, classes: classes)
    }

    private func corpus(items: [SearchItem]) -> SearchCorpus {
        SearchCorpus(SearchIndex(build: "b", itemUsesShards: 64, items: items))
    }

    @Test("match order: exact, prefix, word prefix, contains; nothing for no match")
    func matchOrder() {
        let match = { (name: String, query: String) in SearchLogic.match(SearchEntry(0, name: name), query: query) }
        #expect(match("Cape", "cape") == .exact)
        #expect(match("Cape of Fire", "cape") == .prefix)
        #expect(match("Spritecaster Cape", "cape") == .wordPrefix)
        #expect(match("Escape Artist", "cape") == .contains)
        #expect(match("Robe", "cape") == nil)
        #expect(match("Hand-of-Ragnaros", "rag") == .wordPrefix)
    }

    @Test("items rank by match, then class-usable, then quality, then item level")
    func itemRanking() {
        let items = [
            item(1, "Arcane Cape", quality: 4, level: 60, classes: ["mage"]),
            item(2, "Cape of Storms", quality: 2, level: 40, classes: ["shaman"]),
            item(3, "Cape of Ash", quality: 3, level: 55, classes: ["mage"]),
            item(4, "Cape of Ice", quality: 3, level: 58, classes: ["mage"]),
            item(5, "Cape", quality: 1, level: 10, classes: ["mage"]),
        ]
        let viewer = SearchViewer(classSlug: "shaman")
        let ids = SearchLogic.items(corpus(items: items).items, query: "cape", viewer: viewer).map(\.id)
        // Exact first; prefix matches with the shaman's usable one first, then quality and level; word prefix last.
        #expect(ids == [5, 2, 4, 3, 1])
    }

    @Test("All caps each group at five with the total; a scope lifts the cap and hides the rest")
    func capsAndScope() {
        let items = (1...8).map { item($0, "Cape \($0)") }
        let corpus = corpus(items: items)
        let all = SearchLogic.results(corpus: corpus, query: "cape", scope: .all, viewer: .anonymous, characters: [])
        #expect(all.items.rows.count == 5)
        #expect(all.items.total == 8)
        #expect(all.items.hasMore)
        let scoped = SearchLogic.results(corpus: corpus, query: "Cape", scope: .items, viewer: .anonymous, characters: [])
        #expect(scoped.items.rows.count == 8)
        #expect(!scoped.items.hasMore)
        let charactersOnly = SearchLogic.results(corpus: corpus, query: "cape", scope: .characters, viewer: .anonymous, characters: [])
        #expect(charactersOnly.items.rows.isEmpty && charactersOnly.isEmpty)
        #expect(SearchLogic.results(corpus: corpus, query: "  ", scope: .all, viewer: .anonymous, characters: []) == .empty)
    }

    @Test("an older search.json with guides and talents still decodes and finds neither; the scopes are All, Items and Characters")
    func noGuidesOrTalents() throws {
        let json = #"{"build":"b","item_uses_shards":64,"items":[],"#
            + #""talents":[{"id":1,"name":"Convection","icon":"x","class_name":"shaman","tree":"Elemental","spec_name":"Elemental","max_rank":5}],"#
            + #""guides":[{"class_name":"shaman","spec":"elemental","spec_name":"Elemental","role":"dps","icon":"x"}]}"#
        let corpus = SearchCorpus(try WireFormat.decoder().decode(SearchIndex.self, from: Data(json.utf8)))
        for query in ["elemental", "convection"] {
            #expect(SearchLogic.results(corpus: corpus, query: query, scope: .all, viewer: .anonymous, characters: []).isEmpty)
        }
        #expect(SearchScope.allCases == [.all, .items, .characters])
    }

    @Test("characters: the viewer's region and ruleset first, then by match, at most 8")
    func characters() {
        let rows = [
            SearchTestData.row("Elegy", className: "priest", level: 58, region: "eu", ruleset: "pvp"),
            SearchTestData.row("Elementalx", className: "shaman", level: 60),
            SearchTestData.row("Ele", className: "mage", level: 60, region: "eu", ruleset: "pvp"),
        ] + (1...9).map { SearchTestData.row("Elex\($0)", className: nil, level: nil) }
        let viewer = SearchViewer(classSlug: "shaman", region: "us", ruleset: "normal")
        let ranked = SearchLogic.characters(rows, query: "ele", viewer: viewer)
        #expect(ranked.count == SearchLogic.characterLimit)
        #expect(ranked.allSatisfy { $0.region == "us" })
        #expect(ranked.first?.name == "Elementalx")
    }

    @Test("characters are asked from two letters, only in a scope that shows them")
    func characterGate() {
        #expect(!SearchLogic.asksCharacters("e", scope: .all))
        #expect(!SearchLogic.asksCharacters(" e ", scope: .all))
        #expect(SearchLogic.asksCharacters("el", scope: .all))
        #expect(SearchLogic.asksCharacters("el", scope: .characters))
        #expect(!SearchLogic.asksCharacters("el", scope: .items))
    }

    @Test("Recent: newest first, each once, at most 20; clear empties it")
    func recent() {
        let entry = { (id: Int) in RecentSearch(target: .item(id: id), title: "\(id)", icon: nil, quality: nil, className: nil) }
        var list: [RecentSearch] = []
        for id in 1...25 { list = RecentSearches.adding(entry(id), to: list) }
        #expect(list.count == RecentSearches.cap)
        #expect(list.first?.title == "25")
        list = RecentSearches.adding(entry(10), to: list)
        #expect(list.first?.title == "10")
        #expect(list.filter { $0.target == .item(id: 10) }.count == 1)

        let defaults = UserDefaults(suiteName: "search-recent-\(UUID().uuidString)") ?? .standard
        let storage = UserDefaultsRecentSearches(defaults: defaults)
        storage.save(list)
        #expect(storage.load() == list)
        storage.clear()
        #expect(storage.load().isEmpty)
    }

    @Test("stored guide and talent recents are dropped on load; the rest are kept")
    func staleRecentsDropped() throws {
        let defaults = try #require(UserDefaults(suiteName: "search-recent-\(UUID().uuidString)"))
        let stored = #"[{"target":{"item":{"id":11623}},"title":"Spritecaster Cape","icon":"inv_misc_cape_20","quality":3},"#
            + #"{"target":{"guide":{"className":"shaman","spec":"elemental"}},"title":"Elemental Shaman","className":"shaman"},"#
            + #"{"target":{"talent":{"id":1,"className":"shaman"}},"title":"Convection"},"#
            + #"{"target":{"character":{"key":"us/normal/lightningbolltz"}},"title":"Lightningbolltz","className":"shaman"}]"#
        defaults.set(Data(stored.utf8), forKey: "gg.foreversixty.search.recent")
        let loaded = UserDefaultsRecentSearches(defaults: defaults).load()
        #expect(loaded.map(\.title) == ["Spritecaster Cape", "Lightningbolltz"])
    }

    @Test("the real 70658 index: `ele` finds items and characters and keystrokes stay under the budget")
    func realIndex() throws {
        let corpus = try SearchTestData.corpus()
        let viewer = SearchTestData.context.viewer
        let results = SearchLogic.results(corpus: corpus, query: "ele", scope: .all, viewer: viewer, characters: SearchTestData.eleCharacters)
        #expect(!results.items.rows.isEmpty && results.characters.rows.count == 3)
        let clock = ContinuousClock()
        let elapsed = clock.measure {
            for query in ["d", "de", "dev", "devo", "devou", "devout"] {
                _ = SearchLogic.results(corpus: corpus, query: query, scope: .all, viewer: viewer, characters: [])
            }
        }
        // Six keystrokes on the simulator, well inside 6 x 50 ms (spec §11). CI's virtualized runner
        // runs this loop about 3x slower than a local Mac (0.37-0.44 s), so ios.yml widens the
        // budget there; locally the spec figure holds.
        #expect(elapsed < .milliseconds(300) * Self.budgetScale)
    }

    /// `SEARCH_BUDGET_SCALE` from the test runner's environment (ios.yml sets
    /// `TEST_RUNNER_SEARCH_BUDGET_SCALE`), 1 when unset.
    private static let budgetScale: Int = {
        let raw = ProcessInfo.processInfo.environment["SEARCH_BUDGET_SCALE"]
        guard let raw else { return 1 }
        guard let scale = Int(raw), scale >= 1 else { preconditionFailure("SEARCH_BUDGET_SCALE must be an integer >= 1, got \(raw)") }
        return scale
    }()

    @Test("an item's shard is id % item_uses_shards; the Cape is in shard 39")
    func shard() throws {
        #expect(try SearchTestData.corpus().shard(of: SearchTestData.cape) == 39)
    }
}
