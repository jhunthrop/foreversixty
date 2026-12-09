# Parity

How a built page is held to its design. Tenet 15 still stands: a page region lands only when it matches the reference. What the reference is changed on 2026-12-09.

## The web: the dark ledger reference, by side-by-side

The reference for every web page is the dark ledger (design/specs and the mocks in `design/mocks/web/dark-ledger/`: the tier list reference at 2576, the gap sheets and `gap-list.md`, plus the per-lane mocks on branch `dark-ledger-mocks`). It is held three ways:

1. **Captures.** `web/tests/e2e/frame-capture.spec.ts` (a tool, skipped unless `FRAME_CAPTURE` names a set) writes every capture page (`support/frame-pages.ts` `CAPTURE_PAGES`) at each width into a review folder, first screen and full page, plus `frame.json` (the bar's edges and every page column's content box). A site pass captures 1440 and 360 for every page, and /tiers, Home and BiS at 2576:

       cd web && npm run build
       FRAME_CAPTURE=integration FRAME_CAPTURE_DIR=design/reviews/<date>-<pass> \
         FRAME_CAPTURE_WIDTHS=1440,360 FRAME_CAPTURE_FULL=1440,360 \
         E2E_SKIP_BUILD=1 npx playwright test tests/e2e/frame-capture.spec.ts --project=desktop --workers=1

   The review reads them beside the reference at the same scale (feedback: side-by-side with the mock), and the personas (ux-designer, wow-player, ai-slop-reviewer, info-density-reviewer, guild-officer on guild surfaces) give their verdicts on those screenshots, filed in the review folder.

2. **The frame, asserted from the page.** The shell specs read the dark ledger's geometry from the page's own tokens rather than from numbers copied out of a mock: `nav.spec.ts` (the side nav's width, `--nav-w`, and its door states), `page-frame.spec.ts` (`--top-h`, `--tear-gutter`, the stuck control bar), `book-shell.spec.ts`, `book-modes.spec.ts` and the guides specs (the paperdoll frame's regions). A token change moves the specs with it; a page that leaves the frame fails.
3. **The regions.** The built primitives still mark their regions (`web/src/lib/ui/regions.ts`, the table below), so a spec or a capture names a region the same way on every page.

### Retired: the book-era region gate

Until 2026-12-09 the specs `web/tests/e2e/parity-*.spec.ts` compared each page, region by region (accessibility inventory and boxes within 8 px or 5%), against mocks rendered at test time by `design/mocks/ws_*.py`. Those generators draw the book-era structure (split rails, lead frames, the paper page), which the dark ledger replaced. Every one of those specs was already red on `origin/main` (1e46b5967, run 2026-12-09 on the Windows box with the e2e load fix) and the CI job had been off since 2026-11-09 (SHIP_FAST), so they compared against a design that no longer ships. They were removed with the comparison engine and the test-time mock renderer (`support/parity-mocks.ts`, `support/parity-data-paths.mjs`, `scripts/check-parity-mocks.mjs`, `scripts/parity-mocks-stale.mjs`); they were not retargeted, because the dark ledger has no generator that draws its pages from the build's facts. The generators and the committed `design/mocks/web/*.html` stay as history and as the native apps' reference (below). `support/parity.ts` keeps what the capture tools share: the state lists (`design/mocks/web/*-parity.json`), the local fonts and the settle step.

A region gate comes back when the dark ledger has a facts-driven generator; until then a structural change is caught by the shell specs and by the side-by-side review, never by a widened tolerance.

## Regions

The mock library (`design/mocks/ws_lib.py` `REGION`, emitted by `ws_lib` and `ws_prims`) and the built primitives (`web/src/lib/ui/regions.ts`, emitted by the components below) use the same `data-region` names. Add a region in both places and here, never as a literal in a page.

| Region                           | Built by                                                                          | What it holds                                                                                                                                                                                                    |
| -------------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `site-header`                    | `shell/SideNav.astro`                                                             | The side nav: the seal and name, the account control, the lookup, the doors (hidden below 1024, where the phone bar's Menu opens it as a sheet)                                                                  |
| `site-footer`                    | `Footer.astro`                                                                    | The site footer                                                                                                                                                                                                  |
| `head`                           | `PageHeader`                                                                      | The whole page head                                                                                                                                                                                              |
| `head-title`                     | `PageHeader`                                                                      | Crest, title, meta line                                                                                                                                                                                          |
| `head-meta`                      | `PageHeader`                                                                      | The one meta line under the title                                                                                                                                                                                |
| `head-answer`                    | `PageHeader` (its `answer` slot); `Frame` (`region`) on the tier list             | BiS: one figure with its unit, the trust line, the links. Nothing else. The tier list: its spec panel in the split rail (signed out, the sign-in line; signed in, the spec, where it stands and its two buttons) |
| `controls`                       | `ControlBar`                                                                      | The control bar                                                                                                                                                                                                  |
| `countdowns`                     | the page (home)                                                                   | The countdown panels under the head: the first raids and the guild's next event                                                                                                                                  |
| `summary`                        | the page (the BiS landing)                                                        | The summary line under the bar                                                                                                                                                                                   |
| `notes`                          | the page                                                                          | One-line standing notes over the Plate                                                                                                                                                                           |
| `plate`                          | `Plate`                                                                           | The page's one primary object                                                                                                                                                                                    |
| `slots`                          | `Paperdoll`, `PaperdollFrame`                                                     | The slot cells; on the frame, the whole frame (its sockets, title bar and centre)                                                                                                                                |
| `paperdoll-medallion`            | `PaperdollFrame`                                                                  | The medallion socket: the Battle.net head render, else the seal                                                                                                                                                  |
| `paperdoll-centre`               | `PaperdollFrame`                                                                  | The frame's centre: the selected slot's client tooltip (BiS: and Open in the sim)                                                                                                                                |
| `inspector` / `inspector-inline` | `Inspector`                                                                       | The slot detail at the side (from 1760) / in place                                                                                                                                                               |
| `section-<slug>`                 | `Section`                                                                         | A section; the slug is its title (`section-what-to-stack`)                                                                                                                                                       |
| `footer-note`                    | the page                                                                          | The closing one-liner                                                                                                                                                                                            |
| `dialog`                         | the page's modal confirm (account: `AccountDeleteDialog`; mock `ws_prims.Dialog`) | A dialog open over the page: its title, body and actions. The scrim behind it is outside every region                                                                                                            |
| `intro`                          | the page (`Prose` before a document's first heading)                              | A content page's opening prose: About's text, the roadmap's line and table, the build-unavailable paragraph (design/specs/2026-11-08-pages.md)                                                                   |

## CI

`web.yml` job `parity` now runs only the native reference check below (the app mocks' region files against a fresh render). The web side has no CI parity job; the shell specs run in the four-shard `e2e` job.

## Native

The apps are held to their mocks region by region, the rules the retired web gate used (spec `design/specs/2026-11-07-mobile-redesign.md`, section 7). One reference, two snapshot tools, the same regions and the same tolerance.

### The reference

- Mocks: `python3 design/mocks/ws_app.py` writes `design/mocks/app/<platform>-<screen>.html` (iOS 393 x 852 pt, Android 412 x 915 dp). A screen that matches a web page is that page's committed phone mock inside the app frame, so the app and the site share one structure; app-only screens are composed from `ws_prims`.
- Region files: `node design/mocks/app_regions.mjs` writes `design/mocks/app/regions/<platform>-<screen>.json`: for each `data-region` (the names of the Regions table above, plus the app's own `countdowns` and `section-<slug>`), its box `[x, y, w, h]` in points / dp from the top of the content (under the navigation bar) and its inventory (`row`, `button`, `segment`, `field`, `image` counts). The fonts are the repo's (`design/mocks/app_fonts.mjs`), so a render is the same offline and in CI.
- Captures for people: `node design/mocks/ws_app_shoot.mjs && python3 design/mocks/ws_app.py pack` write `design/reviews/2026-11-07-mobile/<platform>-<screen>.png`.
- Staleness is blocking (wired by the spec's lane T): the web `parity` job runs `python3 design/mocks/ws_app.py && node design/mocks/app_regions.mjs --check`; a mock change without its region files fails, naming each file and the command. The committed region files are rendered on that Linux runner (when the check fails, the job uploads the files it rendered as the `app-regions` artifact: `gh run download <run> -n app-regions -D design/mocks/app/regions`): a Mac's Chromium lays some mocks out differently.

### The tools

- iOS: `swift-snapshot-testing` 1.19.7 (already in `apps/ios/project.yml`, target `ForeverSixtyTests`), on CI's iOS 26.5 simulator (`.github/workflows/ios.yml`), device iPhone 17 Pro at 393 x 852.
- Android: Roborazzi 1.77.0 (already in `apps/android/app/build.gradle.kts`), Robolectric with the Pixel 9 qualifier at 412 x 915 dp (`.github/workflows/android.yml`, `:app:verifyRoborazziDebug`).

### How a native state is rendered

- One test per mocked state (`ParityTests.swift` / `ParityTest.kt`, one case per `<screen>` id of the spec's table 4.2), named after it.
- Data: fixture mode with the same JSON the mock reads: the web fixtures (`web/tests/e2e/fixtures/home/`, `/character/`, the guild parity fixtures, the sim fixture) copied into each app's test fixtures by the existing fixture plumbing (`ContractFixturesConventionPlugin.kt` on Android, the `Fixtures` folder reference on iOS), plus `docs/contracts/fixtures/app`. The clock is pinned to the mock's (`2026-11-06T18:00:00Z`; the guild states use the guild parity clock), the locale `en_US`, the time zone `America/Chicago`, motion off, the default text size.
- Regions: each primitive that carries a region on the web carries it natively, `.parityRegion(.head)` in SwiftUI (a `PreferenceKey` that reports the frame in the screen's content coordinate space) and `Modifier.parityRegion("head")` in Compose (`onGloballyPositioned` relative to the content root, plus a semantics `testTag`). Sections report `section-<slug>` from their title with the web's slug rule (`regions.ts` `sectionRegion`). The inventory comes from the same tree: rows are the primitives that are rows, buttons the `FSButton` / `FsButton` and system buttons, segments the Segmented items, fields the text fields and selects, images `ItemIcon`, `ClassCrest` and `SpellIcon`.
- The test renders the screen at the device size, collects regions and inventory, compares them with the region file, writes the golden (the existing self-regression gate stays) and a side-by-side `mock | build` PNG with every region outlined, uploaded as `native-parity-side-by-side`.

### What is compared (the retired web gate's rules, kept for the apps)

- A region present on one side only fails.
- Inventory: any count that differs fails.
- Box: x and y within **8 pt / dp**; width and height within **8 or 5%**, whichever is larger. Text rendering differs between Chromium, Core Text and Skia, so pixels are not compared against the mock; boxes and inventory are, which is the web gate's own rule.
- Text, strictly: the mock's words are not compared (its data is the web fixture's and the app may word a label natively), but the build's own text is. Each state records a text golden beside its image: the accessibility tree's labels and values in reading order (iOS: `swift-snapshot-testing`'s `.recursiveDescription`-free text strategy over the hosting controller's accessibility elements, `ParityText.swift`; Android: `composeRule.onRoot(useUnmergedTree = true).printToString()` reduced to text and content descriptions, `ParityText.kt`). Any difference fails, so copy drift cannot pass silently (a signed-out snapshot passed with changed text on 2026-11-07). Image goldens tighten to `precision: 1, perceptualPrecision: 0.98` (iOS) and `changeThreshold = 0` (Roborazzi `RoborazziOptions.CompareOptions`).
- Larger text: each state is also snapshotted at the largest size (iOS `accessibility5`, Android font scale 2.0) as a golden only; the review of the land looks at those captures. The layout rules for large text are in spec 3.2.

### When it fails

The same as the web: read the side-by-side, remove what the build grew or take a mock change (`ws_app.py`, or the web generator the screen comes from) with the region files regenerated in the same branch. A feature the build has and the mock lacks is added to the mock, never dropped. Never widen the tolerance. A known drift is listed in the test's `EXPECTED_DRIFT` with a date and a lane, and the test fails once the drift is gone.
