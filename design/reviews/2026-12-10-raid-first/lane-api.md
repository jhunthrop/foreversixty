# Lane K report: API with companion (branch `raid-first/api`)

Based on `raid-first/phase0` (8a9aef6ab). Rulings are in `docs/superpowers/plans/2026-12-10-raid-first-ledger.md` under "Lane K".

## Commits

| sha | task | subject |
|---|---|---|
| eb222d0e9 | K1, K2 | feat(api)!: remove saved and shared builds; the addon inbox carries messages only |
| d8e9f1e85 | K5 | feat(api)!: rotation adherence is no longer shown or coached |
| 464bbc6b5 | C3 | feat(api)!: migration 0122 drops builds, addon_inbox and adherence; rewrites go-links |
| 72f5fedcc | K3 | feat(api)!: BiS, upgrades and home use the level 60 band only |
| d9d83f298 | K4 | feat(api): the Forever Score and upgrades apply at level 60 only |
| 899612b33 | K9 | feat(companion)!: no builds in the inbox; Check now replaces Fetch my builds |
| 96028f175 | K6 | feat(discord): /bis shows the raid and pre-raid lists only |
| f094b04d6 | K7 | refactor(api): coach sim references use the level 60 band |
| 17908f4ee | P3 | chore(raid-first): drop the leftover talent-order test and build-era test data |
| d94911ae6 | K8 | docs(contracts): app, home config, guild centre and roster contracts lose removed parts |

`companion/ui/testdata/status-addon-build-waiting.json` was deleted in 72f5fedcc and not in 899612b33, because it was staged early. The end state is the same.

## Migration

`api/internal/db/migrations/0122_raid_first.{up,down}.sql`. It drops `builds`, `addon_inbox` and `rating_scores.adherence`, rewrites the guide and planner go-links, and deletes the `band.entered` rows from `notification_prefs` and `user_activity`. It has not been run against production.

## Tests (exit codes)

All API packages ran with `TEST_DATABASE_URL=...localhost:5434/forever_test` and `-p 1`.

| command | exit | notes |
|---|---|---|
| `go test ./internal/{upgrades,bis,guilds,activity,rating,sims,card,rankings}/...` | 1, then 0 | The first run found four test expectations still at band 20, 50 or ten bands (activity board and home sections, rating gear panel, sims band count). After those fixes, activity, rating and sims passed with exit 0. |
| `go vet ./...` (api) | 0 | |
| `go test ./internal/{app,livesurface,homesections,events,addon,discordbot,db,copygen,contract}/...` | 1 | The only failures are pre-existing (below), plus the builds fixtures in `contract`, which K8 deletes. |
| `go test ./internal/discordbot/` after K6 | 1 | The only failure is the pre-existing `TestEveryUpdateDecidesByItsSource`. |
| `go test ./internal/{coach,sims}/... ./cmd/api/...` | 0 | |
| `go test ./internal/{contract,app,guilds,golinks,addon}/...` | 1, then 0 | The first run failed `cdn.search` (`guides` and `talents`, which K1 left undeclared) and a `build` key in the guilds home test. Both were fixed. Reruns of `contract` and `coach` gave exit 0, and `-run TestHome ./internal/guilds/` gave exit 0. |
| `cd companion && go vet -tags nogui ./...` | 0 | |
| `cd companion && go test -tags nogui ./... -race` | 1 | The only failure is the pre-existing `TestTheSwapWaitsForTheOpenReport`. |
| `cd companion && node --test ui/format.test.js ui/copy.test.js` | 0 | 49 pass |

### Pre-existing failures (they also fail at 464bbc6b5 in a clean worktree)

- `api/internal/livesurface`: `TestRaidStartingPushesToStart` and `TestRaidEndedPushesTheNight`.
- `api/internal/discordbot`: `TestEveryUpdateDecidesByItsSource`.
- `companion/internal/app`: `TestTheSwapWaitsForTheOpenReport`.
- `gofmt -l` lists `api/internal/discordbot/supporter_role_test.go` and `api/internal/guilds/handler.go`. Neither was touched in this lane.

## P3 leftover grep: keeps

The grep ran over `api`, `companion`, the three contracts docs this lane edits, `docs/contracts/fixtures/{app,inbox-v2.json,outbox-v1.json}` and `apps/shared/copy/{server,companion}.json`.

- `api/internal/db/migrations/0037_adherence.*`, `0122_raid_first.*` and `raid_first_migration_test.go`: the migrations that add the column and then drop it, the go-link rewrites, and their test.
- `api/internal/rating/last_raid_no_adherence_test.go`, `api/internal/coach/rules_test.go` and `api/internal/addon/inbox_v2_test.go`: tests that adherence is gone.
- `api/internal/server/openapi_test.go:69`: a test that the guide paths are not documented.
- `api/internal/coach/*` `buildNames` and `isClientBuildName`: these mean client build names, not saved builds.
- `api/internal/coach/talent_effects.go`: a comment saying where the shard gate's level came from.
- `api/internal/{fs1,bnetbuild,bnetapi,addon/guild.go,sims/request_job.go}` and `api/cmd/seedguild/README.md` cite `web/src/lib/planner/fs1.ts` and `types.ts` as the origin of the FS1 export codec. FS1 stays. When the web lane moves those files, these comments go stale but stay correct about the format.
- `api/internal/copygen/app_gen.go` (`talents.planLink`, `guides.raidBuild`): generated from `en.json`, which the apps lane (D1) owns.
- `api/internal/guilds/CONTROL_CENTRE.md` and `loot_test.go`: historical notes that the BiS catalogue was leveling-only.
- `docs/contracts/fixtures/app/guild.raid*.json` and `guild.signup*.json`: raid notes written by an officer that link `/guides/onyxia`. This is user content.
- `docs/contracts/fixtures/app/cdn.classes.json`: an external source URL (powerupgaming "...-guide/").
- `docs/contracts/app-v1.md:694`: says the guide files are gone.

## For the integrator

1. **Check production's `HOME_SECTIONS` for `"leveling"` before deploying.** An override that names it is now refused at start-up.
2. The addon's `addon/tests/contracts_spec.lua` must change to match the shared fixtures:
   - `last_raid` boss keys (line 189) drop `"adherence"`, because `inbox-v2.json` no longer carries it;
   - the roster member keys (line 298) drop `"build"`, because `outbox-v1.json` no longer carries it;
   - the `build` inbox type and the legacy builds list checks (lines 28, 233-252) go with the addon lane's work.
3. The copygen output was regenerated in this lane:
   - `server_gen.go` for K4 and K6;
   - the companion's `copy_gen.go` and `ui/copy_gen.js` for K9.

   Regenerating at C4 should produce the same files, apart from other lanes' keys.
4. These keys are left to other lanes:
   - `notif.event.bandEntered` in `en.json` (apps lane);
   - `discord.panel.upgradesByScore` still says "against the guide build".
5. `cdn.search.json` lost its `guides` and `talents` arrays. The web lane's `contract-fixtures.test.ts` reads them until that lane removes them.
6. The guild home's `addon.build` and the outbox roster's `build` are deleted (openapi `GuildAddonMember`). The apps' generated models need regenerating.
7. Discord's pre-raid list reads the raid-preset band. Once raid items enter the data, it needs a re-pick by source kind.
