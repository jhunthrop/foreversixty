# Lane D: Android and shared app files

Branch `raid-first/android`, based on `raid-first/phase0`.

## Commits

- `cffc68850` feat(apps)!: shared links, switches and copy drop guides, planner, talents and builds (D1)
- `657fa558a` feat(apps): shared copy, API models and app mocks follow raid first
- `fc45752f5` feat(android)!: raid first, tiers in Gear, what changed in Activity (D2 to D5)
- the lane report, ledger rulings, persona screenshots and one comment fix (head commit)

## Tests

| Command | Exit |
| --- | --- |
| `./gradlew :app:verifyRoborazziDebug` (all app unit and screenshot tests, 616 tests, 0 failures) | 0 |
| `./gradlew :core:model:testDebugUnitTest :core:network:testDebugUnitTest` | 0 |
| `./gradlew :app:assembleDebug` | 0 |
| `./gradlew :app:lintDebug` | 1, only `officer_lockedToast` PluralsCandidate, from 1394fcdef before this lane |
| `go vet ./internal/copygen ./internal/discordbot` and `go test ./internal/copygen` | 0 |
| `npx vitest run src/lib/mobile src/lib/app-links` | 1: 68 pass, 4 fail in `api-codegen.test.ts`, expected until `raid-first/api`'s openapi.yaml merges (the models are generated from it) |

## P3 leftover grep

Run over `apps/android`, `apps/shared`, `design/mocks/ws_app.py`, `design/mocks/ws_app_flows.py`, `design/mocks/app_regions.mjs` and `design/mocks/app`. Hits kept:

- `OfflineDataTest.kt:57` and `:127`: assert a stored guides file is no longer a category and is swept. Negative tests.
- `ShareAndShortcutsXmlTest.kt:64`: asserts the manifest no longer claims `/b/` or `/guides/`. Negative test.
- `DeepLinkBisTest.kt:26`: asserts guide, planner and build links no longer parse. Negative test.
- `RaidLogicTest.kt:574`: raid strategy HTML fixture with an outside link; it tests link handling in raid prose, not a guide route.

Wider `planner|guide|talent` hits kept: the guild calendar's `CalendarPlanner` and `guild_tab_assignPlanner` (raid assignments, not the talent planner); sim and character talent fields in the generated models; `GuideSourceLink` (still in the API spec, used by sources lists); `shared_nav_guides`, `shared_nav_planner`, `shared_feed_tag_guides` (web still reads them, see the ledger); `shared_home_pasteSub` ("gear and talents" describes the addon export).

## Screenshots for the persona gate

`design/reviews/2026-12-10-raid-first/android/`: gear-tiers-{dps,tank,out,dps-large}-and.png, activity-{what-changed,what-changed-out,what-changed-error,change-entry}-and.png, android-menu.png, android-menu-out.png, android-home-34.png, android-home-60.png, f12-1-empty-and.png, f15-offline-data-and.png.
