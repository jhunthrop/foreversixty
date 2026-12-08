@testable import ForeverSixty
import Testing

/// Playstyles on the bundled catalog (design/specs/2026-12-07-survival-playstyles.md 9.1, 9.5).
@Suite("Spec styles")
struct SpecStylesTests {
    @Test("Survival carries melee by default and weave switched off")
    func survival() throws {
        let survival = try #require(try BisTestData.catalog().spec("hunter-survival"))
        #expect(survival.styles.map(\.id) == ["melee", "weave"])
        #expect(survival.defaultStyle?.id == "melee")
        let weave = survival.styles[1]
        #expect(!weave.enabled)
        #expect(!weave.logChecked)
        #expect(weave.fromLevel == 60)
        #expect(weave.detect == StyleDetect(tree: "marksmanship", treeIndex: 1, minPoints: 15))
    }

    @Test("only enabled styles at the level are offered")
    func offered() throws {
        let survival = try #require(try BisTestData.catalog().spec("hunter-survival"))
        #expect(survival.styles(at: 60).map(\.id) == ["melee"])
        #expect(survival.styles(at: 40).map(\.id) == ["melee"])
    }

    @Test("a spec with one style has no styles")
    func single() throws {
        let frost = try #require(try BisTestData.catalog().spec("mage-frost"))
        #expect(frost.styles.isEmpty)
        #expect(frost.defaultStyle == nil)
    }
}
