import XCTest

/// Raid first (ruling 11) review captures: Gear on its Tiers segment and Activity with What changed,
/// signed in on the fixtures. Runs on the shared simulator only through `make -C apps/ios captures`;
/// the PNGs land in design/reviews/2026-12-10-raid-first/ios for the persona gate.
@MainActor
final class RaidFirstCaptureTests: XCTestCase {
    private static let out = URL(fileURLWithPath: #filePath)
        .deletingLastPathComponent() // UITests
        .deletingLastPathComponent() // apps/ios
        .deletingLastPathComponent() // apps
        .deletingLastPathComponent() // repo root
        .appending(path: "design/reviews/2026-12-10-raid-first/ios")
    /// How long a tab takes to draw its fixtures.
    private static let settles: UInt32 = 4

    override func setUp() async throws {
        continueAfterFailure = false
        try FileManager.default.createDirectory(at: Self.out, withIntermediateDirectories: true)
    }

    private func save(_ name: String) throws {
        try XCUIScreen.main.screenshot().pngRepresentation.write(to: Self.out.appending(path: "\(name)-ios.png"))
    }

    func testGearTiers() throws {
        let app = CaptureLaunch.signedIn(tab: "gear", extra: ["-FSGearSegment", "tiers"])
        XCTAssertTrue(app.buttons["Tier lists"].waitForExistence(timeout: 20))
        sleep(Self.settles)
        try save("gear-tiers")
        app.swipeUp()
        sleep(1)
        try save("gear-tiers-scrolled")
    }

    func testGearListSegment() throws {
        let app = CaptureLaunch.signedIn(tab: "gear")
        XCTAssertTrue(app.buttons["Tier lists"].waitForExistence(timeout: 20))
        sleep(Self.settles)
        try save("gear-list-segment")
    }

    func testActivityWhatChanged() throws {
        let app = CaptureLaunch.signedIn(tab: "activity")
        sleep(Self.settles)
        try save("activity-top")
        let changes = app.staticTexts["Key dates"]
        for _ in 0..<12 where !(changes.exists && changes.isHittable) { app.swipeUp() }
        sleep(1)
        try save("activity-what-changed")
        app.swipeUp()
        sleep(1)
        try save("activity-what-changed-end")
    }
}
