# Lane I (iOS) report, branch `raid-first/ios`

## Commits

- `29f04d17f` feat(ios): tiers live in Gear and what changed in Activity (I1)
- `036ae08cc` merge of `rf/android` D1 (shared copy, links and switches)
- `fab6fc6d8` feat(ios)!: remove the Guides, Planner and Talents screens (I2)
- `f5f832ce9` feat(ios): search, Spotlight, share and offline data drop guides and talents (I3)
- `ee34384ff` feat(ios): home, BiS and character pages are level 60 raid only (I4)
- `ff3879352` test(ios): goldens and parity regions for raid first (I5, regions and mocks)
- `568505d34` merge of `657fa558a` (shared copy, API models and app mocks from the Android lane)
- `64eb9391e` fix(ios): build on the shared raid first models and copy (BiS picker is "60 · Phase 1 raid" and "Pre-raid 60"; a saved leveling choice is dropped on read; Keep my classes ready removed)
- the goldens CI recorded on `64eb9391e` (I5, follow-up commit)

I2, I3 and I4 were built as one change after the D1 merge; the app builds at `ee34384ff`, not at the two commits before it.

## Tests

All runs on the shared simulator, scoped with `make -C apps/ios test TEST_ARGS=...`.

- I1: TiersLogicTests, StaticStoresTests, TierRowOpensBisTests, GearShowsTiersSegmentTests, ActivitySectionsTests: 21 tests, `exit=0`.
- I2 to I4, final: SearchLogicTests, SearchStoreTests, SpotlightCatalogTests, ShareTextTests, OfflineDataTests, OfflineDataModelTests, ProfileMenuSummaryTests, AppShellTests, BisListTests, BisModelTests, HomeFlowLogicTests, CharacterLogicTests, CopyTests, TiersLogicTests, StaticStoresTests, TierRowOpensBisTests, GearShowsTiersSegmentTests, ActivitySectionsTests, ActivityModelTests, NotesTextTests: 128 tests in 20 suites, `exit=0`.
- RoutingTests (`/app/bis/warrior-fury` is `.bis(spec:)`): 4 tests, `exit=0`.
- After the `657fa558a` merge: BisListTests (incl. `savedLevelingChoiceDropped`), SearchLogicTests (incl. `staleRecentsDropped`), OfflineDataTests, GeneratedModelsTests and the other logic suites: 149 tests in 23 suites; the only failures were golden PNG compares in the parity suites, re-recorded by CI. ModelsTests and NetworkingTests: 48 tests in 7 suites, `exit=0`. RoutingTests: 4 tests, `exit=0`.
- `build-for-testing` of the ForeverSixty scheme (app, unit, UI and package tests): `exit=0`.
- Parity regions (HomeFlowParityTests, MenuParityTests, ActivityParityTests): every region matches the regenerated mocks; the remaining failures were the golden PNGs, re-recorded by CI's record run.
- Review captures (RaidFirstCaptureTests) on `64eb9391e`: `TEST SUCCEEDED`, PNGs in `design/reviews/2026-12-10-raid-first/ios/`.

## Merge conflicts

The `657fa558a` merge conflicted only in `design/mocks` (ws_app.py, ws_app_flows.py, ios-home-34.html, ios-menu-out.html) against the I5 generator edits; resolved by taking the shared commit's mocks and regions whole. No code conflicts.

## P3 leftover grep over `apps/ios` (keeps)

- `AppTests/System/OfflineDataTests.swift:48-50` `guides/...json`: the test proves old guide files under a saved build are no longer listed.
- `Sources/Networking/Generated/*`, `Sources/Models/Generated/*`: generated from the shared contract; the API lane owns the source.

## Notes for the persona gate

- The tier callout's last line reads the list's own `notes` (`Level with the top spec.` in the fixture); that copy comes from tiers.json, not the app.
- The `Keep my classes ready` switch is gone from Offline data, with its shared copy (ledger, I3).
- The menu keeps Tier list and Patch notes; they select Gear on Tier lists and Activity (ledger, I2).
