import XCTest

/// Review captures for the dark ledger on iOS (boards design/mocks/apps/dark-ledger/png/ios-1..7):
/// the four tab roots, the raid page with its sticky answer bar, the profile drawer and the raid
/// notification's long-press. Runs on the shared simulator only (`make -C apps/ios captures`); the
/// PNGs land in design/reviews/2026-12-09-dark-ledger/ios. Not part of `make test`.
@MainActor
final class LedgerCaptureTests: XCTestCase {
    private static let out = URL(fileURLWithPath: #filePath)
        .deletingLastPathComponent() // UITests
        .deletingLastPathComponent() // apps/ios
        .deletingLastPathComponent() // apps
        .deletingLastPathComponent() // repo root
        .appending(path: "design/reviews/2026-12-09-dark-ledger/ios")
    private static let raidLink = "https://foreversixty.gg/app/raid/2/31"
    /// How long a screen takes to draw its fixture answers.
    private static let settles: UInt32 = 5
    private let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() async throws {
        continueAfterFailure = false
        try FileManager.default.createDirectory(at: Self.out, withIntermediateDirectories: true)
    }

    private func save(_ name: String) throws {
        try XCUIScreen.main.screenshot().pngRepresentation.write(to: Self.out.appending(path: "\(name).png"))
    }

    /// One fixture set for every capture: the officer's raid and badge (same guild, faction and raid on
    /// Home, Guild, the raid page and the push) at one clock, raid day at 2:48 pm CST with the pull at 7:00.
    private static let fixtures = ["-FSRaidFixture", "officer", "-FSNow", "2026-12-19T20:48:00Z"]

    private func capture(tab: String, as name: String, extra: [String] = []) throws {
        _ = CaptureLaunch.signedIn(tab: tab, extra: Self.fixtures + extra)
        sleep(Self.settles)
        try save(name)
    }

    func testHome() throws { try capture(tab: "home", as: "ios-1-home") }

    func testGuild() throws { try capture(tab: "guild", as: "ios-2-guild") }

    func testRaidPage() throws { try capture(tab: "guild", as: "ios-3-raid", extra: ["-FSOpenLink", Self.raidLink]) }

    func testGear() throws { try capture(tab: "gear", as: "ios-4-gear") }

    func testActivity() throws { try capture(tab: "activity", as: "ios-5-activity") }

    func testDrawer() throws {
        let app = CaptureLaunch.signedIn(tab: "home", extra: Self.fixtures)
        sleep(Self.settles)
        CaptureLaunch.openMenu(app)
        sleep(1)
        try save("ios-6-drawer")
        // The drawer runs past one screen: the second capture shows its end, Settings whole.
        app.swipeUp()
        sleep(1)
        try save("ios-6-drawer-end")
    }

    /// The raid push long-pressed in the notification centre: the content extension's plate and the
    /// five answers as actions.
    func testLockScreenNotification() throws {
        let app = XCUIApplication()
        app.launchArguments = ["-FSPostRaidPush"] + Self.fixtures
        app.launch()
        let alert = springboard.alerts.firstMatch
        if alert.waitForExistence(timeout: 4), alert.buttons["Allow"].exists { alert.buttons["Allow"].tap() }
        sleep(1)
        XCUIDevice.shared.press(.home)
        sleep(4)
        let top = springboard.coordinate(withNormalizedOffset: CGVector(dx: 0.3, dy: 0.01))
        top.press(forDuration: 0.1, thenDragTo: springboard.coordinate(withNormalizedOffset: CGVector(dx: 0.3, dy: 0.7)))
        let note = springboard.otherElements["Notification"].firstMatch.exists
            ? springboard.otherElements["Notification"].firstMatch
            : springboard.staticTexts["Onyxia's Lair"].firstMatch
        XCTAssertTrue(note.waitForExistence(timeout: 10))
        note.press(forDuration: 1.5)
        sleep(3)
        try save("ios-7-lock")
    }
}
