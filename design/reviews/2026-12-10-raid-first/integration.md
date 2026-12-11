# Raid first: integration

Branch `raid-first/integ`, merged on origin/main. Nothing was pushed to main.

## Merges, in order

| Lane | Head | Conflicts and resolution |
| --- | --- | --- |
| phase0 | 8a9aef6ab | none |
| sim | 10f049791 | `data/builds/1.60.1.71346/manifest.json`: took main's newer manifest without the `addon-builds.json` row the sim lane retired |
| docs | 8840d7882 | ledger: kept both sides' sections |
| addon | f437bf7b5 | ledger: kept both |
| api | 7602c2147 | coach curated files (`priest-holy`, `warrior-fury`, `warrior-protection`), the fury persona, `fs1-messages.txt`: kept the merged side, which already carried the addon lane's FS1 message changes and the `raid-builds.json` source; ledger: kept both |
| android | 315a30d77 | `discordbot/copy_guide.go`: the lane's two-range BiS copy (`Raid`, `Pre-raid`) over main's six bands; ledger: kept both |
| web | ece30aefd | ledger: kept both |
| ios | 3db2dc579 | ledger: kept both |

## Integration fixes (commits after the merges)

- C2: every removed page 301s to its raid page (`web/public/_redirects`), `removed-routes.mjs`, and `tests/e2e/redirects.spec.ts`, which checks one hop and a 200 target for each.
- lhci: the removed premium URLs are dropped from `web/lighthouserc.json`.
- Copy: guide, planner and shared-build keys are deleted; the level 60 BiS wording; `officer.lockedToast` notPlural. All generated copy outputs are regenerated.
- The addon contracts spec follows the inbox and roster without builds or adherence.
- Comments repoint to `web/src/lib/fs1/fs1.ts` and `web/src/lib/game/*`.
- The tiers fixture reads "Tops the list."
- `new_at_band` is dropped from openapi, the app models, the BiS fixtures and the copy.
- The api must not link the engine. The coach read `sim/request` (which links the engine) after the api and sim merges, so APL cast ids moved to `sim/request/apl`. `go list -deps` engine count: 0.
- The account delete mock (`ws_app.py`) drops the retired kept-builds row.
- prettier over 45 lane files.
- Android lint: `NavSection` reads the locale through `LocalConfiguration`, and the `TierPlate` modifier goes first. Both were red on main.
- web: the talents tool's dead loadout helpers are deleted. The setup command list is without Builds and Rotation, and the BiS tests read the level 60 line.
- api: the contract 5 golden seeds a level 60 export of the spec's top band-60 set; the fixture is unchanged.

## Local results

| Suite | Result |
| --- | --- |
| web vitest, touched dirs (`src/lib/{bis,sim,addon,site}`, setup) | 159 files, 1899 tests passed |
| web redirects e2e + removed-routes/pricing/sitemap unit | passed (16 unit) |
| addon busted (TZ=UTC) | 1822 ok, 0 not ok |
| api Go, the packages the lanes touched (serial, `-p 1`) | ok: cmd/api, coacheval, coach, contract, dataaddon, guilds, server. Fail as on main: discordbot `TestEveryUpdateDecidesByItsSource`, livesurface `TestRaidStartingPushesToStart`, `TestRaidEndedPushesTheNight` |
| android `lintDebug` (designsystem, app) | only `ic_ledger_envelope.xml` VectorPath, which predates raid first and which CI's lint did not flag |

## CI

See the final report for run ids; filled in at hand-off.

## Captures

`integ/index.md`.
