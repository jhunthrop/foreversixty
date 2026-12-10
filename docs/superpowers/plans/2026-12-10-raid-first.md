# Raid first: remove guides, builds, leveling and rotation advice (implementation plan)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Guides, the talent planner, builds, leveling BiS (bands 20 to 59) and rotation advice leave every surface (web, iOS, Android, addon, companion, API, data and sim jobs) in one hard cut. Everything a level 60 raider uses keeps working.

**Architecture:**
- **Phase 0** runs first, serially, on one branch. It moves everything that stays but leans on removed code: raid builds out of guide markdown, the ranker's name, the addon's spec context, shared web modules, the coach's spell lists. The tests of what stays prove each move.
- **Seven lanes** then branch from the Phase 0 head, one per surface. Each deletes its removed features and runs only its touched tests.
- **One integrator** merges the lanes, writes the migration and the redirects, regenerates the generated clients, runs every gate and the persona gate, and pushes once. The addon, companion and app releases follow without asking the owner.

**Tech Stack:** Go (API, sim, companion), Astro + Svelte 5 (web, vitest, Playwright), Lua 5.1/5.4 with busted (addon), Python with uv and pytest (data pipeline, coach tools), Swift/SwiftUI with xcodegen (iOS), Kotlin/Compose with Gradle and Roborazzi (Android), GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-10-raid-first-design.md` (binding, including "Builder check rulings" as amended 2026-12-10 for the hard cut). "Ruling N" below points into that section; "Coupling N" points into "Coupling: what stays but depends on removed code".

## Global Constraints

- **Hard cut (ruling 5, owner 2026-12-10: no users yet):**
  - Removed endpoints, payload keys and app switches are deleted outright.
  - No `builds: []` shim, no old-band answers, no 410 responses, no feature-switch dance, no minimum-version step.
  - Apps, companion and addon ship their new versions at cutover.
- **Migration (ruling 7):** it drops `builds` and `addon_inbox` outright. No export, no archive, no player notice.
- **Web redirects stay:** every removed web page answers 301 to its closest raid page (spec "Old URLs" plus ruling 4), because search engines index them.
- **Deletion:** code, data, jobs, tests and docs behind removed features are deleted, not hidden. Nothing that stays changes behaviour, except where a ruling says so (rulings 1, 4, 6, 8, 9, 11).
- **Lanes:**
  - Lanes never push. A lane commits on its own branch and worktree.
  - Lanes run only their touched tests; no full local suites.
  - One integrator merges, regenerates, runs every gate and pushes once (`docs/runbooks/landing.md`, `tools/land.sh`).
- **Generated and nightly data:** never commit locally regenerated nightly data (`loot.json`, `data/builds/*/bis/*`, `addon-data.json`, `addon/ForeverSixty/Data.lua`). Change the generators; CI regenerates. Test goldens (`sim/request/testdata/ladder/*.golden.md`, `data/tests/golden/*`, snapshot PNGs) are tests, not nightly data, and are committed.
- **Migrations:** only the deployed API runs migrations. No lane or tool runs one against a real database.
- **Gates:** gate every push on exit codes, never through a pipe: `cmd; echo "exit=$?"`. Any `web/src` change runs `cd web && npm run build; echo "exit=$?"` (its postbuild checks included).
- **Copy:** no em dashes in any copy (`node tools/slop/scan.mjs`). Class colours never change. No slogan on any surface (tenet 14).
- **Persona gate:** runs on screenshots, never on diffs.
  - ux-designer, wow-player, ai-slop-reviewer and info-density-reviewer on every changed surface;
  - plus guild-officer-reviewer on guild surfaces;
  - plus brand-consistency-reviewer on non-web surfaces.
- **Commits:** every commit message is `<type>(<scope>): <description>` and ends with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Worktrees:** prune each lane's worktree once it is merged (`~/.claude/scripts/prune-merged-worktrees.sh`).
- **Canonical names this plan introduces:**
  - `data/curated/raid-builds.json`;
  - `sim/raidbuilds` (Go reader);
  - `sim/cmd/raid-bis`;
  - `addon/ForeverSixty/Context.lua`;
  - `addon/ForeverSixty/surfaces/CopyBox.lua`;
  - `web/src/lib/config.ts`, `web/src/lib/game/`, `web/src/lib/fs1/`, `web/src/lib/talents/`;
  - `web/src/fixtures/build-data/`;
  - migration `0122_raid_first`.

## Review Focus

1. **A level 60 player with no export.** On `/sim`, in the addon, and in the coach's sim reference, the run uses the spec's raid build: `styles[<default style>].build`, falling back to the top-level `build`. Hunter survival (default style `melee`, which has no `styles` entry) gets its top-level build. Tests:
   - Task 0.1 `TestDefaultBuildFallsBackToTopLevel`;
   - Task W3 `sim with no character runs the spec's raid build`.
2. **A Feral bear in the addon after `defaultBuilds` is gone.** `Gear.specOf` must still tell bear from cat, from the shipped `raidBuilds` orders. Test: Task A5 `specOf tells bear from cat with raidBuilds only`.
3. **A level 45 character.** The character page shows gear and the spec's level 60 raid BiS, with no Forever Score and no upgrade list. Home, Discord `/upgrades`, the app home and the addon's bag arrows offer no upgrades. Tests:
   - Task K4 `TestScoreAbsentBelow60`;
   - Task K4 `TestDiscordUpgradesEmptyBelow60`;
   - Task W5 `level 45 character page has gear and raid BiS, no score, no upgrades`;
   - Task A5 `bag arrows stay off below 60`.
4. **Old bookmarks and indexed URLs.**
   - `/bis/c/s/60/pre-raid` lands on `/bis/c/s/pre-raid`, not `/bis/c/s`.
   - `/bis/c/s/pre-raid` is not swallowed by a band rule.
   - `/b/abc` and `/planner?spec=x` land on `/sim`; `/guides/warrior/fury` lands on `/bis/warrior/fury`.
   - Each is a single hop, with no chain through `/guides`.
   - The apps do not capture `/sim/talents`.

   Tests: Task C2 `redirects.spec.ts` rows; Task D1 `links.json keeps /sim/talents excluded`.
5. **An addon upgraded over old SavedVariables.** The old variables hold `follows`, `follow`, `pushed`, `officerPushes`, `ui.talentMarks`, `ui.hub.tab = "builds"` and chip `pathKind` entries. The addon loads without a Lua error, opens on a tab that exists, and leaves none of those keys behind. Test: Task A6 `retired keys are dropped on login`.

---

## Contradictions between the code and the spec, with the resolution this plan uses

These are decided here so lanes do not stop; the coordinator may overrule.

1. **Pre-raid ranks on the leveling build.** `sim/cmd/leveling-bis/raid_build.go` `forPass` gives the bare 60 pass the guide's `build:` (leveling). Ruling 3 drops leveling builds, but ruling 4 keeps pre-raid.
   - Resolution: pre-raid ranks on the spec's raid build (Task S1).
   - Pre-raid talents, and possibly picks, change for the 17 specs whose guide has a separate `raidBuild`.
2. **The ladder's level 60 row uses the leveling build** (`ladder_test.go` `runLadderSpec` → `GuideBuildTalents`).
   - Resolution: the 60 slice runs the raid build (Task S3).
   - The 60 goldens change for the same 17 specs; that is expected, not a regression.
3. **Coupling 3 lists `load` as context.** `Follow.load` is the follower's FSB1/FS1 build loader, and nothing that stays calls it. Resolution: it is deleted with the follower.
4. **Shared addon code lives in deleted files.** The Builds tab files host code that stays:
   - the export copy box, `/fs copy`, `/fs link`, ack lines and clock helpers (`BuildDialog.lua`);
   - the section drawers used by Gear, Me and Stat weights (`BuildsWindow.lua`);
   - `specIcon` (`BuildsPane.lua`).

   Resolution: they move in Phase 0 (Task 0.8). The new home for the copy box is `surfaces/CopyBox.lua`, opened from the Me tab.
5. **`Gear.specOf` reads `data.defaultBuilds` to tell Feral cat from bear.** Resolution: the data pipeline ships `raidBuilds[spec] = { points = {t1, t2, t3} }` from `raid-builds.json` in place of `defaultBuilds` (Task S6), and the addon reads that (Task A5).
6. **The addon may not write `ForeverSixtyInbox`**, which the companion owns (`Options.lua`, "writing to it here would race"). Resolution: the inbox `builds` key disappears because the companion stops rendering it (Task K9). The addon's migration (Task A6) touches only `ForeverSixtyDB`.
7. **Coach F5 cannot read `data/curated/apl/*.json` in production.** The API image excludes `data/curated` except `coach`.
   - The engine's embedded copy (`sim/request/apl/*.apl.json`, `aplFS`, kept equal to the curated files by `make apl-check`) is already in the API binary through the `sim` module.
   - Resolution: F5 reads it through a new exported `request.CastSpellIDs(spec string) ([]int, error)` (Task 0.5). This keeps the APL as F5's source, as the ruling requires.
8. **The persona files are not `tools/coach/starter_*`.** Those are the Python generators; the personas are `data/curated/coach/<spec>.md`.
   - The generator's "Who they are" paragraph comes from the guide's `## Overview`, which has no new home.
   - Resolution: the generator reads that paragraph from the committed persona file it is regenerating, so the text is frozen (Task 0.6).
9. **Coupling 4's "store" does not need to move.** Nothing that stays uses `lib/planner/store.svelte.ts` except the `ReferenceData` type. Resolution: the type moves to `lib/game/types.ts` and the store is deleted.
10. **Coupling 5 needs no move.** `addon_inbox` holds only build pushes. Raid assignments, sim results, weights, last raid and acks are derived on read from other tables (`api/internal/addon/messages.go`, `inbox_reads.go`). Dropping the table loses nothing that stays.
11. **Ruling 6 needs a real gate.** `rating/score_v2.go` (`gearScore`/`gearLevel` through `sims.GearBand`) scores characters below 60 against their own band. Other upgrade sources below 60:
    - `guilds/item_needs.go` (loot need);
    - the addon's weights-based bag arrows (`Progress.bagUpgrades`);
    - the web's `levelingSpecKey` upgrade fallback.

    Resolution: an explicit level 60 gate in each (Tasks K4, A5, W5).
12. **Leveling surfaces the spec does not name, all removed:**
    - the Discord `/bis` `phase` option with levels 20 to 50;
    - the `band.entered` push ("reached level n, a new level range");
    - the home `RuleLeveling`/`MomentLeveling`;
    - `activity/tiers.go` bare bands below 60;
    - coach sim-reference bands 20 to 50;
    - `sim/cmd/spec-breakdown` and `enginetalents` tests that read guides.
13. **`guide_tiers`.**
    - On Android, Tiers and What changed exist only inside the `guides` feature object; on iOS, `guide_tiers` gates the Tiers segment. Its bundled default is `false`.
    - Ruling 11 moves Tiers into Gear and What changed into Activity, and the hard cut deletes switches.
    - Resolution: delete `guide_tiers` together with `guides`, `planner` and `talents`. Tiers and What changed are always on in their new homes.
14. **Hand-maintained app-link files the spec does not mention.** `sync:app-links` does not regenerate `web/app-links.json` `paths` or the `AndroidManifest.xml` path prefixes. Both are edited by hand (Task D1).
    - `/sim/talents` must stay in the `/sim/{id}` exclude list of `apps/shared/links.json`. Otherwise the app opens a sim with id "talents" instead of following the 301.
15. **A generic `/bis/:class/:spec/:band` redirect would also catch the new `/bis/:c/:s/pre-raid`.** Resolution: the band redirects list the five slugs explicitly (`20-29`, `30-39`, `40-49`, `50-59`, `60`), with `60/pre-raid` listed first (Task C2).
16. **Fields ruling 3 does not name:** `alsoRecommendedRaces` (survival only), `buildWhy` and `raidBuildWhy`. They are guide prose read only by deleted code, so they are dropped.
17. **`ux-designer.md` has no guide or planner duty text to drop.** Resolution: no change there. `info-density-reviewer.md` does carry planner and guide lines, and they are dropped (Task X3).
18. **The sim's rotation section mixes advice and data.** `SimRotationSection.svelte` shows the APL notes; `SimTimeline.svelte` and `SimCastList.svelte` are the measured cast timeline.
    - Resolution: `SimRotationSection`, `RotationDisclosure` and `LiveRotationCard` go.
    - `SimTimeline` and `SimCastList` stay as they are (ruling "the sim's measured cast timeline, which is data").

---

## Lanes and order

| Batch | Lanes | Starts when | Integrator merge order |
|---|---|---|---|
| 0 | Phase 0 (one agent, serial, branch `rf/phase0`) | now | itself (it is the base) |
| 1 | `rf/web`, `rf/addon`, `rf/api` (API + companion), `rf/sim` (sim + data + workflows), `rf/android` (Android + `apps/shared`), `rf/ios`, `rf/docs` | Task 0.14 passes | `rf/sim`, `rf/api`, `rf/addon`, `rf/web`, `rf/android`, `rf/ios`, `rf/docs` |
| 2 | Cutover (integrator, branch `rf/integ`) | all batch 1 lanes report done | n/a |

- Every lane branches from the Phase 0 head (`git worktree add ../forever-wt-rf-<lane> -b rf/<lane> rf/phase0`).
- `rf/ios` merges `rf/android` after Task D1 lands on that branch: `git merge rf/android` once D1 is committed. It needs D1's regenerated copy, features and link files; until then iOS works on Task I1.

## Shared procedures

- **P1, lane verification.** Run each task's named test command and read its exit code. Web tasks also run `cd web && npm run build; echo "exit=$?"`.
- **P2, lane report.** When its tasks are done, a lane writes `design/reviews/2026-12-10-raid-first/lane-<lane>.md`. It lists:
  - the commits;
  - the tests run, each with its exit code;
  - every leftover grep hit it judged to be a keep, one line each with the reason.
- **P3, leftover grep.** From the repo root:

  ```
  rg -n -i "guides?/|/planner|planner-island|fsb1|talentMarks|talent ?glow|leveling-bis|leveling_default|addon-builds|rotation-search|talent-search|heal-builds|adherence|raidBuild|defaultBuilds|buildName|pushedBuilds" --glob '!docs/archive/**' --glob '!design/reviews/**' --glob '!docs/superpowers/**' --glob '!**/CHANGELOG.md'
  ```

  - Each lane runs it over its own paths.
  - The integrator runs it over the whole tree and every hit must be justified in the lane reports. Known keeps: the guild raid planner (`raids/planner`, `assignPlanner`), the Discord guided-card `guideCopy`, and `engine-follow`.

---

## Phase 0: coupling moves (serial, branch `rf/phase0`)

### Task 0.1: `data/curated/raid-builds.json` and its readers' contract

**Files:**
- Create: `data/curated/raid-builds.json`, `data/tests/test_raid_builds.py`, `sim/raidbuilds/raidbuilds.go`, `sim/raidbuilds/raidbuilds_test.go`, `tools/extract-raid-builds.mjs` (one-shot, deleted in the same commit after use)

**Interfaces:**
- Produces (JSON): an object keyed by spec id as in `data/curated/specs.json` (`"warrior-arms"`). Each value has:
  - `build` (FS1 code string);
  - `statPriority` (string[]);
  - `recommendedRaces` (string[2], race slugs in `races.json`);
  - optional `styles`: `{ "<style>": { "build": string, "statPriority": string[] } }`.

  It has no `priority` lists and no leveling builds.
- Produces (Go, package `raidbuilds`):
  - `type Build struct { Build string; StatPriority []string; RecommendedRaces []string; Styles map[string]Style }`, `type Style struct { Build string; StatPriority []string }`;
  - `func Load(repoRoot string) (map[string]Build, error)`;
  - `func DefaultBuild(repoRoot, spec string) (string, error)`, which returns `styles[defaultStyle(spec)].build` when present, else `build`. The default style comes from `data/curated/specs.json`;
  - `func StyleBuild(repoRoot, spec, style string) (string, error)`;
  - `func Races(repoRoot, spec string) ([]string, error)`.

- [ ] **Step 1: Write `tools/extract-raid-builds.mjs` and run it once.**
  - It reads every `web/src/content/guides/<class>/<spec>.md` frontmatter.
  - Per spec it writes `build` = `raidBuild` if present, else `build`; it also writes `statPriority`, `recommendedRaces`, and `styles` with each style's `build` and `statPriority` only.
  - Output goes to `data/curated/raid-builds.json`, sorted keys, 2-space indent.
  - Expected: 28 specs. 17 take their value from `raidBuild` (druid balance, feral; hunter beast-mastery, marksmanship; mage arcane, fire, frost; paladin retribution; priest shadow; rogue assassination, combat; shaman elemental, enhancement; warlock affliction, demonology, destruction; warrior arms). Only `hunter-survival` has `styles` (`weave`).
- [ ] **Step 2: Write the failing tests.**
  - `data/tests/test_raid_builds.py`:
    - `test_every_spec_has_a_raid_build`: the keys equal the `spec` values of `specs.json`;
    - `test_builds_are_fs1_codes`: each `build` and style `build` starts with `FS1:`;
    - `test_two_known_races`: `recommendedRaces` has 2 entries, each in `races.json`;
    - `test_no_priority_or_leveling_keys`: no key named `priority`, `raidBuild` or `leveling` at any depth.
  - `sim/raidbuilds/raidbuilds_test.go`:
    - `TestDefaultBuildFallsBackToTopLevel` (`hunter-survival` → top-level `build`);
    - `TestStyleBuildWeave` (`hunter-survival`, `weave` → the weave code);
    - `TestUnknownSpecErrors` (error names the spec);
    - `TestDefaultBuildMatchesGuideRaidBuild` (for every spec, equal to the guide's `raidBuild` or `build` through the existing `leveling.GuideRaidBuildTalents`; deleted in Task S2 together with that function).
- [ ] **Step 3: Run them and watch them fail.** `cd data && uv run pytest -q tests/test_raid_builds.py; echo "exit=$?"` and `cd sim && go test ./raidbuilds; echo "exit=$?"`. Expect failures (no package, no file in a clean tree).
- [ ] **Step 4: Implement `sim/raidbuilds/raidbuilds.go`.** Read through `encoding/json`, and validate on load: a missing `build` is an error naming the spec.
- [ ] **Step 5: Run them and watch them pass.** Run the same commands; expect `exit=0`.
- [ ] **Step 6: Commit.** Delete `tools/extract-raid-builds.mjs` first, then commit `feat(data): raid-builds.json holds each spec's raid build, stats, races and styles`.

### Task 0.2: Point the raid-side sim readers at `raid-builds.json`

**Files:**
- Modify:
  - `sim/cmd/leveling-bis/raid_build.go` (`loadPassTargets`, `guideTargets`: the `raid` target);
  - `sim/cmd/leveling-bis/data.go` (`loadGuideRaces` → `raidbuilds.Races`);
  - `sim/cmd/leveling-bis/style.go` (`withPlaystyle` → `raidbuilds.StyleBuild`);
  - `sim/cmd/leveling-bis/guide_match.go` (the raid half of `requireBandsMatchGuide` matches `raidbuilds.DefaultBuild`);
  - `sim/cmd/dps-per-point/main.go` (`raidCharacter` → `raidbuilds.DefaultBuild`);
  - `.github/workflows/sim.yml`, `.github/workflows/bis.yml` (the paths filters gain `data/curated/raid-builds.json`).
- Test:
  - `sim/cmd/leveling-bis/{raid_build,data,guide_match}_test.go`;
  - `sim/cmd/leveling-bis/testdata/reporoot/data/curated/raid-builds.json` (new; the hunter marksmanship and beast-mastery entries);
  - `sim/cmd/dps-per-point/main_test.go`.

**Interfaces:**
- Consumes: `raidbuilds.DefaultBuild`, `raidbuilds.StyleBuild`, `raidbuilds.Races` (Task 0.1).
- Produces: no new names. The bare (pre-raid) and leveling passes still read guide markdown until Task S1.

- [ ] **Step 1: Write the failing test.** `TestRaidPassReadsRaidBuildsJSON` in `raid_build_test.go`: with the testdata reporoot's guide `raidBuild` changed to a different code, the raid pass target equals the `raid-builds.json` code.
- [ ] **Step 2: Run it.** `cd sim && go test ./cmd/leveling-bis -run 'RaidPass|GuideRaces|Style|Match'; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.** Swap the readers named above.
- [ ] **Step 4: Run it again.** Run the same command plus `go test ./cmd/dps-per-point`. Expect `exit=0`.
- [ ] **Step 5: Commit** `refactor(sim): the ranker and dps-per-point read raid builds from raid-builds.json`.

### Task 0.3: Rename `sim/cmd/leveling-bis` to `sim/cmd/raid-bis`

**Files:**
- Rename: `sim/cmd/leveling-bis/` → `sim/cmd/raid-bis/` (`git mv`, every file and its testdata).
- Modify:
  - `Makefile` (the `bis` target, lines ~458-465);
  - `.github/actions/rank-spec/action.yml` (lines 51-52);
  - `.github/workflows/bis.yml` (the `go test ./cmd/leveling-bis` step);
  - `sim/scripts/clienteffects.py` (`OUT`);
  - `data/tests/test_content_phases.py` (the `BANNED` path);
  - the FlagSet and log name inside `main.go` (`raid-bis`);
  - comment-only references: `rg -l leveling-bis tools data api sim .github` (each one rewritten).

**Interfaces:**
- Produces: `go run ./cmd/raid-bis` with the same flags and the same outputs (`data/builds/<build>/bis/<spec>.{json,md}`). Its behaviour is unchanged in this task.

- [ ] **Step 1: Rename and edit the references.**
- [ ] **Step 2: Verify.** `cd sim && go vet ./cmd/raid-bis && go test ./cmd/raid-bis; echo "exit=$?"` → `exit=0`. Then `cd data && uv run pytest -q tests/test_content_phases.py; echo "exit=$?"` → `exit=0`. Then `rg -n "leveling-bis" --glob '!docs/**' --glob '!design/**'` must print nothing.
- [ ] **Step 3: Commit** `refactor(sim): leveling-bis is now raid-bis`.

### Task 0.4: Talent carry and the inputs hash follow `raid-builds.json`

**Files:**
- Create: `tools/carry-raid-builds.mjs`, a rewrite of `web/scripts/reencode-guide-builds.mjs`. It keeps `carryCode`, `rankedByName` and `legalityIssues`, and walks `data/curated/raid-builds.json` (each `build` and style `build`) in place of guide files.
- Delete: `web/scripts/reencode-guide-builds.mjs`.
- Modify:
  - `tools/activate-build.sh`: step 3 calls `node tools/carry-raid-builds.mjs <old> <new>`. Remove the sed over guide data links, step 3b (`gen-planner-rules.mjs`) and step 4 (`go run ./sim/cmd/addon-builds`). `MOVED_PATHS` drops `web/src/content/guides` and `apps/shared/fixtures/planner-rules.json`, and gains `data/curated/raid-builds.json`.
  - `tools/bis-inputs-hash.sh`: drop the `HEAD:web/src/content/guides` entry (`HEAD:data/curated` already covers the new file).
- Test: `tools/tests/test_activation.sh` (stubs and expectations at lines ~212-485), `tools/tests/test_carry_raid_builds.mjs` (new, `node --test`).

**Interfaces:**
- Produces: `node tools/carry-raid-builds.mjs <oldBuild> <newBuild>`. It rewrites every FS1 code in `raid-builds.json` to the new build by talent name. It exits non-zero, naming the spec and talent, on any tree change it cannot carry (memory: talent carry by name, fail loudly).

- [ ] **Step 1: Write the failing tests.**
  - `test_carry_raid_builds.mjs`: "carries a code by name across a moved talent"; "fails naming spec and talent when a talent is gone"; "rewrites style builds too".
  - In `test_activation.sh`: "activation calls carry-raid-builds and not reencode-guide-builds, gen-planner-rules or addon-builds".
- [ ] **Step 2: Run them.** `node --test tools/tests/test_carry_raid_builds.mjs; echo "exit=$?"` and `bash tools/tests/test_activation.sh; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement** the script and the shell edits.
- [ ] **Step 4: Run them again,** plus `shellcheck tools/activate-build.sh tools/bis-inputs-hash.sh`. Expect `exit=0`.
- [ ] **Step 5: Commit** `refactor(tools): a client move carries raid-builds.json by talent name`.

### Task 0.5: Coach F5 reads its spell lists from the APL

**Files:**
- Modify:
  - `sim/request/ladder.go`: export `func CastSpellIDs(spec string) ([]int, error)`, which reads `aplFS` (`apl/<spec>.apl.json`) through the existing `extractCastSpellIDs` and returns the ids sorted;
  - `api/internal/coach/tables.go` (~185): `Tables.Rotation` becomes `Tables.CastSpells map[string][]int` filled by `request.CastSpellIDs`, with family grouping from `spellranks.json` as today;
  - `api/internal/coach/f5_ranks.go` (75, 121) and `api/internal/coach/input.go` (34).
- Test:
  - `sim/request/cast_spell_ids_test.go` (new);
  - `api/internal/coach/f5_ranks_test.go`;
  - fixtures `api/internal/coach/{fixtures_test.go:406-419, builddata_test.go:94, web_fixtures_test.go:57}`.

**Interfaces:**
- Produces: `request.CastSpellIDs(spec string) ([]int, error)` and `coach.Tables.CastSpells`. Task K5 (F8 removal) and Task K7 (deleting `sims/rotation.go`) rely on F5 no longer touching `sims.RotationFor`.

- [ ] **Step 1: Write the failing tests.**
  - `TestCastSpellIDsMageFrost`: it contains 10181 (Frostbolt) and 12051 (Evocation), and has no duplicates.
  - `TestCastSpellIDsUnknownSpec`: an error.
  - `TestF5ReadsAPLNotAddonData`: with `addon-data.json` absent from the build dir, F5 still finds a low-rank Frostbolt.
- [ ] **Step 2: Run them.** `cd sim && go test ./request -run CastSpellIDs; echo "exit=$?"` and `cd api && go test ./internal/coach -run F5; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again,** plus `cd api && go test ./internal/coach/...`. Expect `exit=0`.
- [ ] **Step 5: Commit** `refactor(coach): F5 reads cast spells from the embedded APL`.

### Task 0.6: Coach persona generator stops reading guides; priority prose goes

**Files:**
- Modify: `tools/coach/persona_starter.py`.
  - Drop `guide_path`, `rotation_prose`, `priority_entries_of`, `ruled_out_of`, `rotation_cast_names`, `priority_lines` and `bare_lines`.
  - Drop the "The priority, in words." paragraph in `know_section`, and the guide source in `front_matter`.
  - `overview()` reads the existing "## Who they are" paragraph of `data/curated/coach/<spec>.md`.
  - Its spell names come from `request.CastSpellIDs`' source (`data/curated/apl/<spec>.json`) and `raid-builds.json`.
- Delete: `tools/coach/starter_priority.py`, `tools/coach/starter_guide.py`, `tools/coach/starter_overrides.py`. Keep `SHORT_NAMES`, moved to `starter_text.py`, only if `rg SHORT_NAMES tools/coach` shows another user.
- Modify: all 28 `data/curated/coach/<spec>.md`. Remove the "The priority, in words." paragraph only. Adherence lines go in Task K5. The three hand-written personas keep "Cooldowns and how they line up" and "Pacing the bar": ruling 2 removes only "priority, in words".
- Modify: `.github/workflows/coach.yml` paths. Drop `web/src/content/guides/**`; add `data/curated/raid-builds.json`.
- Test: `tools/coach/test_persona_starter.py` (delete the ~20 guide and priority tests, lines ~147-515; add the new ones below).

**Interfaces:**
- Produces: `persona_starter.py` with no reads under `web/`.

- [ ] **Step 1: Write the failing tests.**
  - `test_overview_is_frozen_from_committed_persona`;
  - `test_no_priority_paragraph`: the output has no line starting "The priority, in words";
  - `test_generator_reads_nothing_under_web`: patch `open` and assert no path contains `web/`.
- [ ] **Step 2: Run them.** `uv run --project data pytest -q tools/coach/test_persona_starter.py; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement,** then regenerate the starters with the generator's existing write mode. Hand-edit the three hand-written personas.
- [ ] **Step 4: Run them again,** plus `cd data && uv run python -m pipeline coach-rules --build 1.60.1.71346 --check; echo "exit=$?"`. Expect `exit=0`.
- [ ] **Step 5: Commit** `refactor(coach): personas no longer read guides or carry priority prose`.

### Task 0.7: Addon `Context.lua` (Coupling 3, ruling 1)

**Files:**
- Create: `addon/ForeverSixty/Context.lua`, `addon/tests/context_spec.lua` (replaces `current_spec_spec.lua`, which is deleted).
- Modify:
  - `addon/ForeverSixty/ForeverSixty.toc`: `Context.lua` goes between `Export.lua` and `Follow.lua`;
  - `addon/tests/toc_spec.lua`;
  - the callers of moved functions: `Gear.lua:709`, `Hands.lua:108`, `LastRaid.lua:24`, `LootCouncil.lua:356`, `Comms.lua:611`, `Export.lua:341`, `Sources.lua:163`, `surfaces/Hub.lua:662-663`, `surfaces/ItemTooltip.lua:1744,1758`, `surfaces/SlotMarks.lua:189`, `surfaces/SiteStatus.lua:35`, `surfaces/Chip.lua:214,249,298-299`, `surfaces/OfficerTab.lua:638`, `Options.lua:64,278-280`;
  - `Follow.lua`: the moved functions are deleted there. The follower stays until Task A2.

**Interfaces:**
- Produces (module `Context`):
  - `Context.currentSpec(data) -> specKey|nil`: from `Gear.specOf(data, Talents.playerClassSlug(), Talents.readRanks(data))`, else the chip's chosen path spec, else nil. It never reads `Follow.build` (ruling 1).
  - `Context.bisSpec(data) -> specKey|nil`, `Context.currentStyle(data, spec) -> style|nil`, `Context.rememberStyle(spec, style)`, `Context.styleDb()`;
  - `Context.sameCharacter(a, b) -> bool`;
  - `Context.messages(data, kind) -> list`, with no `build` kind;
  - `Context.specName(spec)`, `Context.groupSpecs(data)`, `Context.specGroupsLine(data)`, `Context.specQuestion(data)`, `Context.specSplit(data)`.

- [ ] **Step 1: Write the failing tests** in `context_spec.lua`:
  - "currentSpec reads own talents, not a followed build": a stub `Follow.build` for a different spec is ignored;
  - "currentSpec is nil on a tie with no chosen path";
  - "dual spec: currentSpec follows the active talent group" (ports the case from `dual_spec_spec.lua`);
  - "messages never returns build messages".
- [ ] **Step 2: Run them.** `cd addon && busted tests/context_spec.lua; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement** `Context.lua` and retarget the callers listed above.
- [ ] **Step 4: Run them again,** plus the specs of every touched file: `busted tests/{context,dual_spec,toc,gear,hands,loot_council,comms,export_refresh,sources,hub,item_tooltip,slot_marks,site_status,chip,officer_tab,options}_spec.lua && luacheck ForeverSixty tests; echo "exit=$?"`. Expect `exit=0`.
- [ ] **Step 5: Commit** `refactor(addon): Context.lua holds spec and character context`.

### Task 0.8: Addon shared surfaces leave the Builds files

**Files:**
- Create:
  - `addon/ForeverSixty/surfaces/CopyBox.lua`, with `copyModel`, `buildCopy`, `copy`, `drawCopy`, `copyStatus`, `savedAtFor`, `exportSummary`, `boxLines`, the ack and sim lines, `openLink`, and the clock helpers `parseUtc`, `ago`, `when`, `liveClock` moved from `BuildDialog.lua`;
  - `addon/tests/copy_box_spec.lua`, porting the copy-mode, clock and link blocks of `build_dialog_spec.lua` (~706, 743) and `build_dialog_frame_spec.lua` (~19, 513).
- Modify:
  - `surfaces/HubDraw.lua` gains `buildSection` and `drawSection` from `BuildsWindow.lua`;
  - `Theme.lua` gains `specIcon` from `BuildsPane.lua`;
  - callers: `GearTabView.lua` (223, 289, 378, 463, 491, 584), `MeFrame.lua` (145-307, 756, 792, 798), `StatWeights.lua` (178, 235), `MeTab.lua` (580, 586), `SiteStatus.lua` (123-246), `OfficerTab.lua:623`, `Onboarding.lua:168`, `GuildHubTab.lua`, `Options.lua` (207-210 `/fs copy`, 351 `/fs link`);
  - `ForeverSixty.toc` (`surfaces\CopyBox.lua` before `surfaces\MeTab.lua`), `tests/toc_spec.lua`.

**Interfaces:**
- Produces: `CopyBox.open()`, `CopyBox.openLink(kind)`, `CopyBox.when(iso)`, `CopyBox.liveClock(fontString, iso)`, `HubDraw.buildSection(...)`, `HubDraw.drawSection(...)`, `Theme.specIcon(spec)`. The signatures are unchanged from their current homes.

- [ ] **Step 1: Write the failing tests:** `copy_box_spec.lua`, with the moved cases plus "`/fs copy` opens CopyBox" and "`/fs link log` opens the link box".
- [ ] **Step 2: Run them.** `cd addon && busted tests/copy_box_spec.lua; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement** the moves. The Builds files now call the moved functions; they are deleted in Task A2.
- [ ] **Step 4: Run them again,** plus `busted tests/{gear_tab,me_tab,stat_weights,site_status,officer_tab,onboarding,guild_hub_tab,options,toc}_spec.lua && luacheck ForeverSixty tests; echo "exit=$?"`. Expect `exit=0`.
- [ ] **Step 5: Commit** `refactor(addon): copy box, section drawers and spec icon leave the Builds files`.

### Task 0.9: Web `lib/planner` shared modules move to neutral homes

**Files (git mv, then update imports with a codemod over `web/src`, `web/scripts`, `web/tests`):**

| From `web/src/lib/planner/` | To |
|---|---|
| `config.ts` | `web/src/lib/config.ts` |
| `types.ts` (+ `ReferenceData` from `store.svelte.ts`) | `web/src/lib/game/types.ts` |
| `rules.ts`, `load.ts`, `items.ts`, `reference.ts`, `derive.ts`, `item-supersets.ts` (+ tests) | `web/src/lib/game/` |
| `fs1.ts`, `fs1-drops.ts`, `fs1-prep.ts` (+ tests, `fs1.blizzard.test.ts`) | `web/src/lib/fs1/` |
| `editor-trees.ts` (view only; drop `BandDiffView`, `plannerCopy`), `connectors.ts`, `grid.ts` | `web/src/lib/talents/view-trees.ts`, `connectors.ts`, `grid.ts` |
| `bandTreeRanksFrom` out of `band-compare.ts` | `web/src/lib/talents/tree-ranks.ts` |
| `SECONDARY_BUTTON_FIXED` from `styles.ts` | `web/src/lib/ui/button-styles.ts` |
| `plannerCopy.unknownItem` from `copy.ts` | `web/src/lib/talents/copy.ts` (`unknownItem`) |
| `sync-data.test.ts` | `web/src/lib/data/sync-data.test.ts` |

- Also modify `tools/gen-codec-vectors.mjs` and `web/scripts/mobile-codegen/planner-golden.ts` (import paths only; both go later in Tasks S7 and D1).
- Test: the moved tests in their new folders.

**Interfaces:**
- Produces the module paths above. Exported names are unchanged. Every later web task imports from them.

- [ ] **Step 1: Move and codemod.** Then `rg -n "lib/planner/(config|types|rules|load|items|reference|derive|item-supersets|fs1)" web` must print nothing.
- [ ] **Step 2: Verify.** `cd web && npx vitest run src/lib/fs1 src/lib/game src/lib/talents src/lib/data src/lib/sim src/lib/bis src/lib/tiers src/lib/addon src/lib/home src/lib/items src/lib/report src/styles; echo "exit=$?"`, then `npm run check; echo "exit=$?"`, then `npm run build; echo "exit=$?"`. Each must print `exit=0`.
- [ ] **Step 3: Commit** `refactor(web): shared planner modules move to lib/config, game, fs1 and talents`.

### Task 0.10: Web `lib/guides` shared pieces move out

**Files:**

| From | To |
|---|---|
| `guidesCopy.tocBarLabel`, `.sources`, `.answerLabel` (`lib/guides/copy.ts`) | `web/src/lib/content-pages/copy.ts` |
| `lib/guides/page-script.ts`, `markdown.ts` | `web/src/lib/content-pages/` |
| `lib/guides/overview.ts` (`plainText`) | `web/src/lib/text/plain-text.ts` |
| `lib/guides/guide-answer.ts`, `guide-answer-mount.ts`, `guide-character.ts` | `web/src/lib/character-answer/{answer,answer-mount,character-bus}.ts`; `MAX_LEVEL` → `web/src/lib/bis/band-levels.ts` |
| `lib/guides/build-files.ts` (`readBuildJson`) | merged into `web/src/lib/data/build-files.ts` |
| `loadTalentFile` from `lib/guides/build-tree.ts` | `web/src/lib/game/talent-file.ts` |
| `rail-stats.ts` (only if `lib/bis/weight-reading.test.ts` uses it) | `web/src/lib/bis/rail-stats.ts` |
| `components/guides/ClassSpecPicker.astro` | `web/src/components/bis/ClassSpecPicker.astro` |
| `isoDay` (`app-data/guide-file.ts`), `splitFrontmatter` (`app-data/guide-content.ts`) | `web/src/lib/app-data/changelog-file.ts` |
| `gearFromCombatant`, `treeRanksFromTalents` (`lib/report/planner-link.ts`) | `web/src/lib/report/combatant-gear.ts` |

- Modify these importers:
  - `pages/404.astro`, `pages/changelog.astro`, `layouts/Content.astro`, `components/changelog/{ChangelogBar,ChangelogLane}.astro`;
  - `lib/not-found/{answer,answer-mount}.ts`, `lib/bis/landing-client.ts`, `components/lfg/PlayerCard.svelte`, `lib/guild/applications-view.ts`;
  - `lib/bis/{page-data,page-server}.ts`, `lib/sim/spell-bundle.ts`, `lib/tiers/tier-load.ts`, `pages/bis/index.astro`, `lib/sim/sources.ts`;
  - the report components that import `report/planner-link` (`rg -l "report/planner-link" web/src`).

**Interfaces:**
- Produces the paths above with unchanged export names.

- [ ] **Step 1: Move and update the imports.** `rg -n "lib/guides/|components/guides/ClassSpecPicker" web/src` may then list only files deleted in Task W1.
- [ ] **Step 2: Verify.** `cd web && npx vitest run src/lib/content-pages src/lib/character-answer src/lib/not-found src/lib/app-data src/lib/bis src/lib/tiers src/lib/report src/lib/sim; echo "exit=$?"`, then `npm run build; echo "exit=$?"`, then `npx playwright test tests/e2e/{pages,bis-landing,changelog}.spec.ts --project=desktop; echo "exit=$?"`. Each must print `exit=0`.
- [ ] **Step 3: Commit** `refactor(web): guide helpers used by changelog, 404, BiS and tiers move out of lib/guides`.

### Task 0.11: `web/src/fixtures/planner` becomes `web/src/fixtures/build-data`

**Files:**
- Rename: `web/src/fixtures/planner/` → `web/src/fixtures/build-data/`; `web/scripts/make-planner-fixture.mjs` → `web/scripts/make-build-data-fixture.mjs`.
- Modify every path that names it:
  - scripts: `web/scripts/sync-data.mjs` (lines 7, 25, 180, 600, 760);
  - unit tests: `web/src/fixtures/sim/bulk-fixture.test.ts`, `web/src/components/sim/SavedSim.test.ts`, `web/src/components/sim/tools/ComboResults.test.ts`, `web/src/lib/app-data/app-files.test.ts`, `web/src/lib/bis/sim-link.test.ts`, `web/src/lib/sim/*.test.ts` (as listed by `rg -l fixtures/planner web/src/lib/sim`);
  - test support: `web/src/test-support/sim-api{,.test}.ts`;
  - e2e: `web/tests/e2e/{real-data,sim-rotation-drawer,sim-specs,sim-unsimulated-spec}.spec.ts`;
  - `web/package.json` scripts naming the fixture.

**Interfaces:**
- Produces: `web/src/fixtures/build-data/`, the general test data every later task uses.

- [ ] **Step 1: Rename and update.** `rg -n "fixtures/planner" web tools` must then print nothing.
- [ ] **Step 2: Verify.** `cd web && npx vitest run src/fixtures src/lib/sim src/lib/bis src/lib/app-data src/components/sim src/test-support; echo "exit=$?"` → `exit=0`.
- [ ] **Step 3: Commit** `refactor(web): fixtures/planner is now fixtures/build-data`.

### Task 0.12: The web BiS page reads stat priorities from `raid-builds.json`

**Files:**
- Create: `web/src/lib/bis/raid-builds.ts`, `web/src/lib/bis/raid-builds.test.ts`.
- Modify:
  - `web/src/components/bis/BisSpecRoute.astro:69-76`: drop `getCollection('guides')` and `guideHref`; "What to stack" reads `raidBuildFor(spec).styles`/`statPriority`;
  - the comments in `web/src/components/bis/BisSpecPage.svelte:132,218` and `BisSide.svelte:38,273`;
  - `web/src/lib/tiers/tier-copy.ts:88-92`: the recommended race copy names the raid build, not the guide.

**Interfaces:**
- Produces:
  - `export interface RaidBuild { build: string; statPriority: string[]; recommendedRaces: string[]; styles?: Record<string, { build: string; statPriority: string[] }> }`;
  - `export function raidBuildFor(spec: string): RaidBuild`, which reads `data/curated/raid-builds.json` at build time through `readFile(new URL(..., import.meta.url))`, the same way `sync-data.mjs` reads curated files, and throws naming the spec when it is missing.

- [ ] **Step 1: Write the failing tests.** `raid-builds.test.ts`:
  - "every spec in SPEC_BY_KEY has a raid build";
  - "hunter-survival has a weave style with its own statPriority";
  - "unknown spec throws naming it".
- [ ] **Step 2: Run them.** `cd web && npx vitest run src/lib/bis/raid-builds.test.ts; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement** and swap the readers.
- [ ] **Step 4: Run them again,** plus `npx vitest run src/lib/bis src/lib/tiers`, `npm run build`, and `npx playwright test tests/e2e/bis.spec.ts --project=desktop`. Each must print `exit=0`.
- [ ] **Step 5: Commit** `refactor(web): BiS stat priorities come from raid-builds.json`.

### Task 0.13: Phase 0 sweep

- [ ] **Step 1: Check what still reads guide markdown.** `rg -n "content/guides" --glob '!web/src/content/**' --glob '!docs/**' --glob '!design/**'` may list only:
  - files deleted by a lane task: the web guide pages, `app-data/guide-*`, guide e2e, `sim/leveling` guide readers, `sim/cmd/{talent-search,rotation-search,addon-builds,spec-breakdown}`;
  - leveling-side readers removed in Task S1/S2/S3: `raid-bis` bare pass, `dps-per-point` `bandCharacter`, ladder tests;
  - workflow paths filters fixed in Task S7.

  Record the list in `design/reviews/2026-12-10-raid-first/phase0.md`.
- [ ] **Step 2: Commit** `docs(raid-first): phase 0 reader inventory`.

### Task 0.14: Phase 0 gate (the tests of what stays)

- [ ] **Step 1: Run each command and record its exit code** in `phase0.md`. All must print `exit=0`.
  - `cd sim && go vet ./... && go test ./raidbuilds ./cmd/raid-bis ./cmd/dps-per-point ./request ./leveling; echo "exit=$?"`
  - `cd api && go test ./internal/coach/... ./internal/sims/...; echo "exit=$?"` (with `TEST_DATABASE_URL` set)
  - `cd data && uv run pytest -q; echo "exit=$?"`
  - `uv run --project data pytest -q tools/coach/test_persona_starter.py; echo "exit=$?"`
  - `bash tools/tests/test_activation.sh; echo "exit=$?"`
  - `cd addon && luacheck ForeverSixty tests && busted; echo "exit=$?"`
  - `cd web && npm test; echo "exit=$?"`, then `npm run check; echo "exit=$?"`, then `npm run build; echo "exit=$?"`
- [ ] **Step 2: Commit** `test(raid-first): phase 0 gate green`. `rf/phase0` is the base of every lane.

---

## Lane W: web (`rf/web`)

### Task W1: Guides come out

**Files:**
- Delete:
  - `web/src/pages/guides/` (all);
  - `web/src/content/guides/` (all, including `_prose.test.ts`, `_sections.test.ts`, `builds.test.ts`);
  - `web/src/lib/guides/` (everything left after Task 0.10);
  - `web/src/components/guides/` (everything left after Task 0.10);
  - `web/src/lib/app-data/{guide-file,guide-content,guide-index}.ts`;
  - `web/src/pages/data/[build]/guides/{index,[spec]}.json.ts`, `web/src/pages/data/[build]/guide-tips/[class]/[spec].json.ts`;
  - `web/src/lib/styles/guide-style-client.ts`, `web/src/lib/ui/icons/guides.ts`;
  - the BiS "Play it" rotation: `web/src/lib/bis/{rotation-view,rotation-collapse,apl-gates,apl-level-gate,apl-steps,apl-condition}.ts` and their tests, plus `rotation-icons.test.ts`;
  - `web/tests/e2e/{guides,guides-sections,guides-redesign,guide-tooltips,dark-ledger-guides-sim-captures}.spec.ts`, `web/tests/e2e/support/guides-page.ts`, `web/tests/e2e/fixtures/guides/`.
- Modify:
  - `web/src/content.config.ts`: remove `guideStyleSchema`, `guideFields`, `guideSchema`, the `guides` collection and its entry in `collections`, plus `SPEC_BY_KEY` and `META_DESCRIPTION_MAX` if nothing else uses them;
  - `web/src/content.config.test.ts`;
  - `web/astro.config.mjs`: remove the lastmod walk of `src/content/guides` (148-159) and the comments at 177 and 181-182;
  - `web/src/lib/coach/copy.ts:35`: the starter hint no longer cites "our guide's rotation"; it reads "This coach reads your log against the {Spec} raid rotation.";
  - `web/src/lib/sim/{bis-set-rail.ts:113, ...}` and `web/src/components/sim/UnsimulatedSpecCard.svelte:23`: guide links become `/bis/<class>/<spec>`.
- Test: `web/src/lib/site/no-guides.test.ts` (new).

**Interfaces:**
- Consumes: the Task 0.10 and 0.12 homes.

- [ ] **Step 1: Write the failing test.** `no-guides.test.ts`: "no source file under src imports from lib/guides or components/guides, and src/content/guides does not exist" (glob plus fs).
- [ ] **Step 2: Run it.** `cd web && npx vitest run src/lib/site/no-guides.test.ts; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Delete and edit** the files listed above.
- [ ] **Step 4: Run it again,** plus `npx vitest run src/content.config.test.ts src/lib/coach src/lib/sim src/lib/bis`, `npm run check` and `npm run build`. Each must print `exit=0`.
- [ ] **Step 5: Commit** `feat(web)!: remove class and spec guides`.

### Task W2: Planner, shared builds and "copy for game" come out

**Files:**
- Delete:
  - `web/src/pages/{planner.astro,_planner.test.ts,b-unavailable.astro}`, `web/src/pages/sim/talents.astro`;
  - `web/src/planner-island.ts` and its test;
  - `web/src/components/planner/` (all);
  - `web/src/lib/planner/` (everything left after Task 0.9, including `store.svelte.ts`);
  - `web/src/components/CopyForGame.svelte` and its test;
  - `web/src/lib/addon/{copy-for-game,fsb1,build-code}.ts` and their tests, `web/src/lib/sim/game-code.ts`;
  - `web/src/lib/report/planner-link.ts` (after Task 0.10) and its test;
  - `web/src/lib/ui/icons/planner.ts`, `web/src/lib/home/talent-delta.ts` and its test;
  - `web/src/lib/leveling/`, `web/src/lib/levels.ts` and its test, `web/src/pages/data/leveling-plans.json.ts`;
  - `web/scripts/reencode-guide-builds.mjs` if Task 0.4 left it;
  - e2e: `planner*.spec.ts` (12 files), `shared-build.spec.ts`, `web/tests/e2e/support/{planner-page,planner,shared-build-page}.ts`, `web/tests/e2e/fixtures/shared-build/`.
- Modify:
  - `web/src/worker.ts`: remove the `/b/` proxy branch, the `/b-unavailable` fallback (~116) and the header comments 1-8;
  - `web/src/worker.test.ts`: delete the `/b/` tests at 110-215;
  - `web/wrangler.jsonc`: line 29 drops `"/b/*"` from `assets.run_worker_first`; line 14 comment;
  - `web/vite.island.config.ts`: the default export no longer builds `planner-island` (keep `islandConfig`);
  - `web/package.json` `build:island` (drop the first vite build) and `test:e2e:real-engine`;
  - `web/scripts/check-island-size.mjs:77` (the planner-island budget);
  - `web/lighthouserc.push.cjs:24-25,52,56`;
  - `web/src/layouts/Base.astro:5-6,48,393` (planner comments);
  - `web/src/styles/tokens.test.ts:10` (drop the `levels` import);
  - `web/src/lib/home-panel-copy.ts:87-110` (delete `levelingHomeCopy`);
  - `web/tests/captures/h-audit/capture.spec.ts:115`.
- Test: `web/src/worker.test.ts` gains "the worker does not handle /b/" (a request to `/b/x` reaches the assets fetcher untouched).

- [ ] **Step 1: Write the failing test** (the worker case above).
- [ ] **Step 2: Run it.** `cd web && npx vitest run src/worker.test.ts; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Delete and edit** the files listed above.
- [ ] **Step 4: Run it again,** plus `npx vitest run src/lib/addon src/lib/home src/lib/report src/styles`, `npm run check` and `npm run build`. Each must print `exit=0`, and `check-island-size` must no longer list `planner-island`.
- [ ] **Step 5: Commit** `feat(web)!: remove the talent planner, shared builds and copy for game`.

### Task W3: The sim runs on your character or the spec's raid build (ruling 8); rotation cards go

**Files:**
- Delete:
  - `web/src/components/sim/{SimRotationSection,RotationDisclosure,LiveRotationCard}.svelte`;
  - `web/src/components/sim/tools/TalentCandidates.svelte`;
  - `web/src/lib/sim/{rotation-card,rotations,planner-copy}.ts` and their tests, `rotation-apl.test.ts`;
  - `web/src/lib/sim/talent-loadouts.ts`, unless `SimTalentsSection` still needs it: keep it only if `rg talent-loadouts web/src/components/sim/SimTalentsSection.svelte` hits;
  - `web/scripts/{sync-rotations,rotation-apl}.mjs` and the `sync:rotations` script entry, after `rg rotation-apl web/scripts` shows no other user;
  - e2e: `sim-rotation-drawer.spec.ts`, `sim-talents.spec.ts`, `sim-talents-real-engine.spec.ts`, `web/tests/e2e/support/rotation-notes.ts`.
- Modify:
  - `web/src/lib/sim/url.ts`: SOURCES drops `'build'` and `'manual'`, and the `code` parameter goes (10, 18-49);
  - `web/src/lib/sim/sources.ts`: remove `fromPlannerBuild`, `fromManualCode` and the `/v1/builds` fetch;
  - `web/src/lib/sim/store.svelte.ts:88-89`;
  - `web/src/lib/sim/character.ts`: remove `characterFromPlanner` (23, 33, 233) and `plannerHrefFor*` (442-451);
  - `web/src/lib/sim/tabs.ts:18,46` (no talents tool tab);
  - `web/src/lib/sim/{store-request,bulk-store.svelte}.ts`;
  - `web/src/lib/sim/{copy,input-cards-copy,page-copy}.ts`: drop `openInPlanner`, `talentsDescription`, `plannerSimCopy`, `rotationCardCopy` and the `foreversixty.gg/b/` line;
  - components: `SourceSwitcher.svelte:107`, `SimView.svelte:8,358-359`, `CharacterStrip.svelte`, `SavedKind.svelte`, `SimTalentsSection.svelte` (keep the read-only talent view, drop the planner action), `tools/{ComboResults,ToolCharacterLine,TopGear,ToolsView}.svelte`, `RunReport.svelte:209,280`, `SimPreRun.svelte:12,65`, `SpecGrid.svelte`, `components/ui/Field.svelte:46`;
  - `web/src/pages/sim.astro:59` (the `/planner` link) and `web/src/sim-tools-island.ts:2`.
- Test:
  - `web/src/lib/sim/url.test.ts`: "code and build sources are not parsed": `?code=FS1...&source=build` yields the default source;
  - `web/src/lib/sim/character.test.ts`: "no character falls back to raidBuildFor(spec).build";
  - e2e `web/tests/e2e/sim-sources.spec.ts`: "sim with no character runs the spec's raid build" and "the sim page has no From a build source and no planner link";
  - e2e edits: `sim-saved`, `sim-tabs`, `sim-specs`, `sim-unsimulated-spec`, `sim-weights`.

**Interfaces:**
- Consumes: `raidBuildFor(spec)` (Task 0.12) for the no-character default.

- [ ] **Step 1: Write the failing tests** listed above.
- [ ] **Step 2: Run them.** `cd web && npx vitest run src/lib/sim/url.test.ts src/lib/sim/character.test.ts; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.** The default talents for the no-character path come from the raid build's FS1 code through `lib/fs1` (today they come from the BiS JSON `band.talents`; keep that as the source when the band carries `talents`, since `raid-bis` writes it from the same raid build).
- [ ] **Step 4: Run them again,** plus `npx vitest run src/lib/sim src/components/sim` and `npx playwright test tests/e2e/{sim-sources,sim-saved,sim-tabs,sim-specs,sim-unsimulated-spec,sim-weights}.spec.ts --project=desktop`, then `npm run build`. Each must print `exit=0`.
- [ ] **Step 5: Commit** `feat(web)!: the sim runs on your character or the raid build; rotation cards go`.

### Task W4: BiS is level 60 only; pre-raid moves to `/bis/:c/:s/pre-raid` (ruling 4)

**Files:**
- Delete:
  - `web/src/pages/bis/[class]/[spec]/[band].astro`;
  - `web/src/components/bis/BisLeveling.astro`, `web/src/lib/bis/leveling-fold.ts`, `web/src/pages/bis/_spec-fold.test.ts`;
  - `web/src/lib/planner/band-title.ts`, if Task 0.9 left it (`bis/copy.ts` inlines "60").
- Move: `web/src/pages/bis/[class]/[spec]/60/pre-raid.astro` → `web/src/pages/bis/[class]/[spec]/pre-raid.astro`.
- Modify:
  - `web/src/lib/bis/band-path.ts`: `bisBandPath` and `bisBandHref` return `/bis/<c>/<s>` (raid) or `/bis/<c>/<s>/pre-raid`; delete `bandHash`, `bandFromHash`, `isFoldedBand` and `bandWords`;
  - `web/src/components/bis/BisSpecRoute.astro` (20, 25-28, 59-125, 182-204, 244, 273): the pre-raid path, and the canonical of each page is itself;
  - `web/src/components/bis/BisSpecPage.svelte:77,117-146`;
  - the band selector and levels: `web/src/lib/bis/{bar-groups,landing-bands,landing-build,landing-copy,landing-page-view,landing-links,hover,page-state,page-pending,band-levels,copy,page-data,page-model,seo-copy,source-choice,source-store,page-context,pre-raid}.ts`. `MIN_BAND` = 60; `leveling_default` handling goes; `page-data.ts:82` drops the `/planner` link; `page-model.ts:401` drops `plannerHref`;
  - links to `/60` elsewhere: `web/src/lib/character-profile.ts`, `web/src/lib/tiers/*`;
  - `web/src/lib/sitemap-canonical.mjs` and its test (the pre-raid alias case goes).
- Test:
  - `web/src/lib/bis/band-path.test.ts`: "every band maps to /bis/c/s"; "pre-raid maps to /bis/c/s/pre-raid";
  - `web/src/lib/sitemap-canonical.test.ts`: "pre-raid is its own canonical";
  - e2e edits: `bis`, `bis-landing`, `bis-pre-raid`, `tiers`, `character-gear`, `seo-pages`, `paperdoll`, `support/frame-pages.ts`.

- [ ] **Step 1: Write the failing tests** listed above.
- [ ] **Step 2: Run them.** `cd web && npx vitest run src/lib/bis/band-path.test.ts src/lib/sitemap-canonical.test.ts; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again,** plus `npx vitest run src/lib/bis src/lib/tiers src/pages/bis`, `npm run build` (the output must contain `dist/bis/warrior/fury/pre-raid.html` and no `dist/bis/*/*/60.html`), and `npx playwright test tests/e2e/{bis,bis-landing,bis-pre-raid,tiers,character-gear,seo-pages,paperdoll}.spec.ts --project=desktop`. Each must print `exit=0`.
- [ ] **Step 5: Commit** `feat(web)!: BiS is the level 60 raid page; pre-raid moves to /bis/c/s/pre-raid`.

### Task W5: Below level 60, no score and no upgrades (ruling 6)

**Files:**
- Modify:
  - `web/src/lib/home/upgrades-loader.ts:21,35-43`: delete `levelingSpecKey`; upgrades load only for a level 60 character with a spec;
  - `web/src/lib/home/upgrades.ts:4`;
  - `web/src/lib/home/{home-view,about,floor,floor-load,feed}.ts`: drop the guide and planner hrefs and the `'guides'` feed tag (home-view 64-65, about 73, 75, floor 45, 76, floor-load 3, 36, 54-69, feed 26);
  - `web/src/pages/index.astro:55,94`;
  - `web/src/lib/character/page-view.ts`: `plannerHref`, `homeHrefs.planner` (116-143, 209) go; `pointsEarnedAt` moves into page-view; add a `showScore = level === 60` gate;
  - `web/src/components/Character.svelte:27,445` and the Forever Score component it mounts: not rendered when `!showScore`. Upgrade lists are not rendered below 60;
  - `web/src/lib/bis/landing-answer.ts:10,16,156-165`: no leveling spec fallback.
- Test:
  - `web/src/lib/home/upgrades-loader.test.ts`: "level 45 gets no upgrades"; "level 60 with spec gets upgrades";
  - `web/src/lib/character/page-view.test.ts`: "showScore is false below 60";
  - e2e `web/tests/e2e/one-character-journey.spec.ts`: "level 45 character page has gear and raid BiS, no score, no upgrades".

**Interfaces:**
- Consumes: the API's own gate (Task K4). The web gate is the second line, not the source of truth.

- [ ] **Step 1: Write the failing tests** listed above.
- [ ] **Step 2: Run them.** `cd web && npx vitest run src/lib/home/upgrades-loader.test.ts src/lib/character/page-view.test.ts; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again,** plus `npx vitest run src/lib/home src/lib/character src/components/Character.test.ts`, the e2e spec on `desktop` and `mobile`, and `npm run build`. Each must print `exit=0`.
- [ ] **Step 5: Commit** `feat(web): score and upgrades are for level 60 characters only`.

### Task W6: Links, search, SEO and OG drop guide, planner and talent entries (Coupling 7, web side)

**Files:**
- Modify:
  - `web/src/lib/nav.ts`: lines 8-9, 55, 58, 154-156. Keep line 132, the guild raid planner;
  - `web/src/lib/footer-copy.ts:51,53`;
  - `web/src/lib/ui/ui-icons.ts` (19, 34, 43, 112, 121) and `ui-icons.test.ts:38`;
  - `web/src/lib/seo.ts`: lines 10-11; `HOME_DESCRIPTION` becomes "Level 60 raid BiS, the sim, logs and guild raid tools for WoW Classic Forever."; lines 92, 100, 133;
  - `web/src/lib/og-pages.ts` (4, 19, 21, 31) and `web/src/pages/og/[...path].png.ts:25-37`;
  - `web/src/lib/search-copy.ts` (19-21, 29, 31-34, 42, 44-53), `web/src/lib/search/search-index.ts`: remove `SearchGuide`, `guidePaths` and the `guides` and `talents` arrays (hard cut, no empty arrays), along with `web/src/pages/data/[build]/search.json.ts:20,26`;
  - `web/src/lib/search/contract-fixtures.test.ts:24`;
  - `web/src/lib/class-picker.ts:34-37`: spec links go to `/bis/<c>/<s>`;
  - `web/src/lib/not-found/{suggest,answer,copy}.ts`;
  - `web/src/lib/tiers/{tier-list.ts:70,389-404,tier-callout.ts:30,95,tier-copy.ts:26,102,478,tier-load.ts:16-17}` and `web/src/components/tiers/SpecHero.astro:29,33`: links to guides and the planner become BiS links; "see the leveling bands" goes;
  - `web/src/lib/guild/week-one.ts:7,267-274` (the "Level as" step points to `/bis/<c>/<s>`), `web/src/lib/guild/roster-links.ts:11,23-25`, `web/src/components/GuildRosterHandoff.svelte:2`;
  - `web/src/components/report/{PlayerView.svelte:46,61,292,ReportView.svelte:1798,2323}` (no "Open in the planner");
  - `web/src/lib/handoff-links.ts:10-11`, `web/src/components/AddonPasteBox.svelte:13,77`;
  - `web/src/lib/current-character.ts:155,158-169`, `web/src/lib/character-selector/{choose.ts:27,config.ts:38}`, `web/src/lib/character-profile.ts:199`, `web/src/lib/gear/copy.ts:166`;
  - `web/src/components/BisTooltipHost.svelte:59` (comment).
- Test:
  - `web/src/lib/nav.test.ts` and `web/src/components/Footer.test.ts`: expected doors without Guides and Planner;
  - `web/src/lib/search/search-index.test.ts`: "index has no guides or talents keys";
  - `web/src/lib/seo.test.ts`: "home title and description name no talents or builds";
  - e2e edits: `nav`, `nav-selector`, `topbar`, `current-character`, `admin-links`, `connect`, `guild-week-one`, `handoffs-reference`, `header-account`, `layout`, `pages`, `spec-icons`, `addon`, `real-data`.

- [ ] **Step 1: Write the failing tests** (the four unit cases above).
- [ ] **Step 2: Run them.** `cd web && npx vitest run src/lib/nav.test.ts src/components/Footer.test.ts src/lib/search/search-index.test.ts src/lib/seo.test.ts; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.** Words in `web/src/lib/copy/shared/{nav,feed}.generated.ts` come from `apps/shared/copy/shared.json` (Task D1). Do not hand-edit the generated files; the integrator regenerates them (Task C4).
- [ ] **Step 4: Run them again.**
  - `npx vitest run src/lib src/components` limited to touched folders, then `npm run build`.
  - The e2e specs above on `desktop` and `mobile`.
  - P3 over `web/`.

  Each must print `exit=0`.
- [ ] **Step 5: Commit** `feat(web): nav, search, SEO, OG, tiers, guild and report links no longer point at removed pages`.

---

## Lane A: addon (`rf/addon`)

### Task A1: Scoring and the hello read the player's own talents (ruling 1)

**Files:**
- Modify:
  - `addon/ForeverSixty/Comms.lua`: the hello sends `spec` (the `Context.currentSpec` key's display name) in place of `buildName` (47, 53, 538-541, 634-640, 764, 883). Delete `Comms.buildSpec` (549). `Comms.ownSpec(data, classSlug, ranks)` drops its `build` parameter (557). The `share` and `push` kinds go (48-49, 84-85, 97, 148-149, 457, 835);
  - `addon/ForeverSixty/GroupMembers.lua:189-219`: the group row shows the member's spec name;
  - `addon/ForeverSixty/LootCouncil.lua:340`, `Hands.lua:108`;
  - `addon/ForeverSixty/Progress.lua:551-558,596`: `weightsFor(data, spec)` and `bagUpgrades(data, spec, ...)`;
  - `addon/ForeverSixty/surfaces/{Chip.lua:317-323,SlotMarks.lua:189-195}`: arrows show when a spec is known, not when a build is followed;
  - `addon/ForeverSixty/surfaces/{MeTab.lua:344,577,590,MeFrame.lua:806,827,Onboarding.lua:133-168}`;
  - `addon/ForeverSixty/Export.lua:623`: the roster field `build` is renamed `spec` and carries the spec key;
  - `addon/ForeverSixty/Officer.lua:152` (roster spec).

**Interfaces:**
- Consumes: `Context.currentSpec`, `Context.bisSpec` (Task 0.7).
- Produces: the hello field `spec` (string); `Progress.weightsFor(data, spec)`; the roster export field `spec`. Task K8 renames the API side (`addon/outbox.go:125` `RosterMember.Build` → `Spec`) and Task A7 updates contract §2/§4.

- [ ] **Step 1: Write the failing tests:**
  - `comms_spec.lua` "hello carries spec, not buildName";
  - `loot_council_spec.lua` "scores against own talents' spec at 60";
  - `progress_spec.lua` "weightsFor takes a spec";
  - `slot_marks_spec.lua` "arrows show with a read spec and no followed build".
- [ ] **Step 2: Run them.** `cd addon && busted tests/{comms,loot_council,progress,slot_marks}_spec.lua; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again,** plus `busted tests/{chip,me_tab,onboarding,export_refresh,outbox,hands,officer_tab}_spec.lua && luacheck ForeverSixty tests`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(addon): gear, loot council, group row and hello use the player's own spec`.

### Task A2: The follower, FSB1, the Builds window and "Push a build" go

**Files:**
- Delete:
  - `addon/ForeverSixty/Follow.lua`;
  - `addon/ForeverSixty/surfaces/{BuildDialog,BuildsPane,BuildsWindow}.lua`;
  - tests: `build_dialog_spec`, `build_dialog_frame_spec`, `builds_follow_spec`, `builds_window_spec`, `codec_fsb1_spec`, `default_build_login_spec`, `follow_spec`, `follow_default_spec`.
- Modify:
  - `addon/ForeverSixty/Codec.lua`: remove `FSB1_PREFIX` (44), `encodeFSB1` (705), `parseOrder`, `parseStats`, `parseFSB1Gear`, `decodeFSB1` (727-800), `approximateOrder`, `className`, `loadBuild` (864-990), `MESSAGE_TYPES.build` (1113) and header lines 9-10. Keep `compareBuilds` (Settings) and `ack`;
  - `addon/ForeverSixty/Officer.lua`: remove the readiness build check (340-349, `L.offReadyBuild`) and the whole push (489-513, 515-611, 626, 668-699);
  - `addon/ForeverSixty/surfaces/OfficerTab.lua`: 125 (`pushes=`), 135, 281-282, 537-538, 617-702 (`drawPush`), 1040-1041;
  - `addon/ForeverSixty/surfaces/GuildHubTab.lua`: "Officers sent" (9, 36-41, 48-142, 413-430);
  - `addon/ForeverSixty/Options.lua`: 100-111 (`readInbox` builds), 146-155, 173-176, 506-508, 659-661, 684. `onSpecSwitch` (449-527) keeps the weights and tooltip refresh and the hello only;
  - `addon/ForeverSixty/surfaces/SiteStatus.lua:56-61` (no "waiting builds"), `surfaces/Settings.lua` (comment), `Locale.lua`: the "Share my build" keys (251-253, 550), the `settingsCommands` lines for `/fs builds` and `build` (33-45), and the `Follow.SLOTS` dynamic keys;
  - `addon/tests/{codec_messages,options,site_status,officer_tab,guild_hub_tab,locale_keys,character_key}_spec.lua`;
  - fixtures: remove the FSB1 vectors from `addon/tests/fixtures/codec-vectors.json` and `web/src/fixtures/addon/codec-vectors.json` (the CI diff step requires them equal).

- [ ] **Step 1: Write the failing test.** `addon/tests/no_follower_spec.lua`: "no module requires Follow, and Codec has no FSB1".
- [ ] **Step 2: Run it.** `cd addon && busted tests/no_follower_spec.lua; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Delete and edit.**
- [ ] **Step 4: Run it again,** plus `luacheck ForeverSixty tests && busted --output=TAP && luac -p ForeverSixty/*.lua ForeverSixty/surfaces/*.lua ForeverSixtyInbox/*.lua` (the last step under Lua 5.1.5). Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(addon)!: remove the build follower, FSB1, the Builds window and Push a build`.

### Task A3: Talent glow, talent marks and talent clicks go

**Files:**
- Delete:
  - `addon/ForeverSixty/{TalentClick,TalentGlow}.lua`, `addon/ForeverSixty/surfaces/TalentMarks.lua`;
  - tests: `talent_glow_spec`, `talent_marks_spec`, `talent_taint_spec`, `chip_talent_taint_spec`.
- Modify:
  - `surfaces/Chip.lua`: the talent cover (28, 35-57, 466-473, 656-695), `TALENT_ITEM`, `pointLabel`, `pointRankAt`, `pathSpecs`, `choosePath`, `chosenPath`, `pathKind`, `talentsOpen`. Keep a chosen spec only if `Context.currentSpec` uses it (Task 0.7);
  - `surfaces/PanelTab.lua`: `pointsAllowed`, `offPlanTalents` (154-200);
  - `Progress.lua`: delete `nextPoint`, `pointsSpent`, `levelForPoint`, `build`, `runsFor`, `nextRun`, `cells`, `pointsAllowed`, `reachablePoints`, `offPlanCells` and `planSplit`. Keep `unspentPoints` and `nextPointLevel` (MeTab and Hub urgent use them);
  - `Talents.lua`: delete `iconFor`, `readStagedRanks` and `displayTier`. Keep the reading API (`readRanks`, `specGroups`, `configFor`, `treeRanks`, and the rest);
  - `Prefs.lua:42`: drop `talentMarks` from DEFAULTS. `normalise` then clears it;
  - `surfaces/Settings.lua:49,149`, `Locale.lua:237-238`;
  - tests: `chip_spec`, `panel_tab_spec`, `progress_spec`, `talents_spec`, `settings_spec`, `prefs_spec`.

- [ ] **Step 1: Write the failing test:** `prefs_spec.lua` "talentMarks is not a pref".
- [ ] **Step 2: Run it.** `cd addon && busted tests/prefs_spec.lua; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Delete and edit.**
- [ ] **Step 4: Run it again,** plus the touched specs and `luacheck ForeverSixty tests`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(addon)!: remove talent glow, talent marks and talent clicks`.

### Task A4: The rotation helper, the Rotation tab and adherence go

**Files:**
- Delete:
  - `addon/ForeverSixty/Rotation.lua`, `addon/ForeverSixty/surfaces/RotationTab.lua`, `addon/ForeverSixty/LastRaid.lua` (its only user is RotationTab);
  - tests: `rotation_spec`, `rotation_tab_spec`;
  - render scenarios `addon/tools/render/scenarios/{03-builds,04-rotation}.lua`.
- Modify:
  - `surfaces/Hub.lua`: `ORDER` (72), `URGENT_ORDER` (75), the placeholder list (908), and `hasRotation` and the rotation availability (150-194). Builds and Rotation tabs are gone; the `currentStyle` footer marker reads `Context.currentStyle`;
  - `surfaces/MeTab.lua`: `CALM_ORDER` (32), `QUIET_SAID` (380), `buildRows`, `readBuild`, `nextBand` (410-450, 606-634). The last-raid section (182+) shows no adherence;
  - `addon/tests/spec_helper.lua:51` (`HUB_TABS`);
  - `addon/fixtures/ForeverSixtyInbox-l53` (drop `adherence`);
  - render scenarios `01b`, `07`, `08`, `09`, `10`, `velisandre.lua`;
  - tests: `hub_spec`, `me_tab_spec`, `addon_tour_spec`, `button_labels_spec`, `pixel_grid_spec`, `onboarding_spec` (step 1 no longer points at Builds).

- [ ] **Step 1: Write the failing test:** `hub_spec.lua` "tabs are exactly Gear, Me, Guild, Officer, Settings (as present today minus Builds and Rotation)". Take the list from `Hub.ORDER` with `builds` and `rotation` removed.
- [ ] **Step 2: Run it.** `cd addon && busted tests/hub_spec.lua; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Delete and edit.**
- [ ] **Step 4: Run it again,** plus the touched specs and `luacheck`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(addon)!: remove the rotation helper, Rotation tab and adherence`.

### Task A5: Level 60 BiS only; no upgrades below 60; bear detection from `raidBuilds`

**Files:**
- Modify:
  - `addon/ForeverSixty/Gear.lua`: `BIS_MIN_LEVEL`, `bandFor`, `firstBand`, `dpsFigure` (524-600) collapse to band 60. `treeSpec`, `overlap` and `namedSpec` (279-334) read `data.raidBuilds[spec].points` in place of `data.defaultBuilds`. Header line 2;
  - `addon/ForeverSixty/Progress.lua`: `bagUpgrades` returns nothing when `UnitLevel("player") < 60`;
  - `surfaces/GearTab.lua:26` (`BANDS`), `surfaces/GearTabView.lua` (346-348, 616, 632: no Level control);
  - `addon/ForeverSixty/Sources.lua` (10-200: `MAX_BAND`, `isLevelingDefault`);
  - `surfaces/ItemTooltip.lua` (band lines);
  - callers of `bandFor`: `Hands.lua`, `LootCouncil.lua`, `RewardMarks.lua`, `SlotMarks.lua`;
  - tests: `band_tooltip_spec`, `bis_pick_spec` (drop band-20 fixtures), `gear_spec`, `gear_tab_spec`, `sources_spec`, `item_tooltip_spec`, `reward_marks_spec`, `tooltip_bis_spec`, plus the test fixture Data tables in `addon/tests/wow_mock.lua` and `spec_helper.lua` (`raidBuilds` in place of `defaultBuilds`).

**Interfaces:**
- Consumes: `data.raidBuilds[specKey] = { points = { <tab1>, <tab2>, <tab3> } }` and `data.bis[spec][60]` (Task S6).

- [ ] **Step 1: Write the failing tests:**
  - `gear_spec.lua` "specOf tells bear from cat with raidBuilds only" (feral 0/x/y ranks with bear points → `druid-feral-bear`);
  - `progress_spec.lua` "bag arrows stay off below 60";
  - `gear_tab_spec.lua` "no Level control".
- [ ] **Step 2: Run them.** `cd addon && busted tests/{gear,progress,gear_tab}_spec.lua; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.** Do not edit `addon/ForeverSixty/Data.lua`; CI regenerates it (Task C6).
- [ ] **Step 4: Run them again,** plus the touched specs and `luacheck`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(addon): BiS is level 60 only and upgrades start at 60`.

### Task A6: One-time SavedVariables cleanup

**Files:**
- Create: `Context.migrate(db)` in `addon/ForeverSixty/Context.lua`, called from `Options.onEvent` PLAYER_LOGIN (`Options.lua:654-657`) where `Follow.restore`/`ensureDefault` were.
- Modify: `addon/ForeverSixty/Prefs.lua` gains `Prefs.migrateRetired(ui)` in `Prefs.current()` next to `migrateChip`.
- Test: `addon/tests/context_spec.lua`, `addon/tests/prefs_spec.lua`.

**Interfaces:**
- `Context.migrate(db)` sets `db.follows`, `db.follow`, `db.pushed` and `db.officerPushes` to nil. It is idempotent.
- `Prefs.migrateRetired(ui)` does the following:
  - removes `ui.talentMarks`;
  - removes `pathKind` from `ui.chip.byCharacter[*]` and `ui.chip.groupPaths[*]`;
  - resets `ui.hub.tab` to `"gear"` when it is `"builds"` or `"rotation"`;
  - drops `ui.hub.seen` keys containing `"|builds:"`.

  The inbox `builds` key is the companion's (Contradiction 6).

- [ ] **Step 1: Write the failing test:** "retired keys are dropped on login". Load a `ForeverSixtyDB` fixture holding every retired key, fire PLAYER_LOGIN, and assert that no Lua error occurs, each key is nil, and `Hub` opens on `gear`.
- [ ] **Step 2: Run it.** `cd addon && busted tests/{context,prefs}_spec.lua; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run it again.** Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(addon): drop retired build and talent SavedVariables on login`.

### Task A7: TOC, contract, README, docs tooling and version

**Files:**
- Modify:
  - `addon/ForeverSixty/ForeverSixty.toc`: remove `TalentClick.lua`, `Rotation.lua`, `TalentGlow.lua`, `LastRaid.lua`, `Follow.lua`, `surfaces\TalentMarks.lua`, `surfaces\BuildsPane.lua`, `surfaces\BuildsWindow.lua`, `surfaces\BuildDialog.lua` and `surfaces\RotationTab.lua`. The `## Notes` line drops "talents, rotation" and "your next talent marked". `## Version: 2.1.0`;
  - `addon/ForeverSixtyInbox/ForeverSixtyInbox.toc:3` Notes (no "the builds");
  - `addon/tests/toc_spec.lua`;
  - `addon/ForeverSixty/CHANGELOG.md`: a new `## 2.1.0` heading with player-facing lines (no em dashes);
  - `docs/contracts/addon-v2.md`:
    - §1: drop `rotations`, `abilityLevels`, `defaultBuilds` (replaced by `raidBuilds`, documented with its shape), and `dpsPerPoint` bands 20-50. `bis[spec][60]` only;
    - §2: the hello carries `spec`; `share` and `push` go;
    - §3: no `build` messages, no top-level `builds`, no `adherence`;
    - §4: the roster field is `spec`;
  - `addon/README.md`: manual-test rows 22, 23b, 62, 96-97, line 213, line 271;
  - `addon/tools/capture_checklist.md` (28-70, 162-166).
- Test: `addon/tests/contracts_spec.lua` reads the contract fixtures as edited in Task K2.

- [ ] **Step 1: Make the edits.**
- [ ] **Step 2: Verify.** `cd addon && luacheck ForeverSixty tests && busted --output=TAP; echo "exit=$?"` → `exit=0`. Then run P3 over `addon/` and `docs/contracts/addon-v2.md`.
- [ ] **Step 3: Commit** `chore(addon): 2.1.0 raid first`.

---

## Lane K: API and companion (`rf/api`)

All API commands below assume `TEST_DATABASE_URL` is set to the test Postgres on 5433.

### Task K1: Builds and shared-build pages are deleted

**Files:**
- Delete: `api/internal/builds/` (whole package), `api/internal/site/` (whole package).
- Modify:
  - `api/internal/server/server.go`: imports at 16 and 36, `Deps.Builds` and `Deps.Site` (60-61), mounts (145-150); `sharedRead` keeps `/reports/` only;
  - `api/internal/server/{server_test.go:15,18,86,logs_test.go:218,openapi_test.go:33,73}`;
  - `api/cmd/api/main.go`: lines 26, 43, 539-552, 632, 637 (`addon.Service` loses `Builds` and `Data`);
  - `api/internal/card/card.go`: delete `Render`, `Input`, `copyBuild` and `treesText` (the build card); keep report, guild and raid header cards;
  - `api/internal/sims/store.go:264-300`: delete `ForBuild` and its test;
  - `api/openapi.yaml`: delete `/v1/builds`, `/v1/builds/{id}`, `/b/{id}`, `/b/{id}/card.png`, the `Build`/`BuildInput`/`BuildList`/`BuildSaved` schemas, `/data/{build}/guides/index.json`, `/data/{build}/guides/{spec}.json`, the `Guide*`, `SearchGuide`, `SearchTalent` and `HomeTalents` schemas. Keep `/data/{build}/talents/{class}.json` and its schemas: the web sim and the export still read that file;
  - `api/test-weights.txt` (lines 21, 37), `api/README.md` (216-234, 256), `api/Dockerfile:4` (comment).
- Test: `api/internal/server/server_test.go` "removed routes are not registered": `POST /v1/builds`, `GET /v1/builds`, `GET /b/x` and `GET /b/x/card.png` each return 404 from the router.

- [ ] **Step 1: Write the failing test** above.
- [ ] **Step 2: Run it.** `cd api && go test ./internal/server -run RemovedRoutes; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Delete and edit.**
- [ ] **Step 4: Run it again,** plus `go vet ./... && go test ./internal/server/... ./internal/card/... ./internal/sims/... ./cmd/api/...`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(api)!: remove saved and shared builds`.

### Task K2: The addon inbox loses its builds half

**Files:**
- Modify:
  - `api/internal/addon/addon.go`: remove the `builds` import (20), `InboxLimit` (45-48), `InboxEntry` (67), `Store.AddInbox` and `Store.Inbox` (450-495), `BuildSource` (497-502), the `POST /v1/addon/inbox` route (570), and `entries`, `unsendable`, `QueueInput` and `queueBuild` (795-911). `inbox()` (771-792) answers messages only;
  - `api/internal/addon/messages.go`: remove `messageBuild` (40), `InboxResponse.Builds` (57) and `buildMessages` (539-550). The JSON has no `builds` key. `InboxFormat` stays 2;
  - `api/internal/bnetimport/keymove.go:17` (drop `addon_inbox`) and its test;
  - `api/tools/reset-user-data.sql:2,13`;
  - `api/openapi.yaml`: the `POST` half of `/v1/addon/inbox` (~9156);
  - `docs/contracts/fixtures/inbox-v2.json` (no builds) and `docs/contracts/fixtures/fs1-messages.txt:4-5` (no `push`).
- Test:
  - `api/internal/addon/{addon_test,contracts_test,inbox_v2_test,outbox_test}.go`;
  - new case `TestInboxHasNoBuildsKey`: the decoded GET body has no `builds` key, and it still carries raid roster, sim result and ack messages from their sources.

- [ ] **Step 1: Write the failing test.**
- [ ] **Step 2: Run it.** `cd api && go test ./internal/addon -run Inbox; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.** The `addon_inbox` table is dropped by the migration in Task C3, not here.
- [ ] **Step 4: Run it again,** plus `go test ./internal/addon/... ./internal/bnetimport/...`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(api)!: the addon inbox carries messages only`.

### Task K3: Level bands collapse to 60 across the API

**Files:**
- Modify:
  - `api/internal/upgrades/band.go`: `LevelBands`, `LevelBand` and `PresetFor` become `func RaidBand(level int) (int, bool)`, which returns `(60, level >= 60)`. Update every caller: `app/home.go:85-89`, `app/answer.go:63`, `discordbot/{char_upgrades.go:114,193,char_upgrades_level.go:19,bis_card.go:83,cmd_bis.go:83}`, `guilds/{bis_lookup.go:75,item_needs.go:131}`;
  - `api/internal/upgrades/words.go`;
  - `api/internal/bis/band.go`: drop `Band.Talents`/`TalentPoints` once `app/answer.go` stops using them;
  - `api/internal/guilds/bis_lookup.go:66-80` (`loadBandAt` folds into `loadBandFor` at 60), `api/internal/guilds/item_needs.go:125-136` (a member below 60 needs nothing);
  - `api/internal/activity/tiers.go:55-98` (60 only). `activity/home.go` and `words.go` `BandOf` stay: they band rankings, not BiS;
  - `api/internal/app/answer.go`: delete `talentsOf` (75-89); below 60 the state is `StateBelow60`; simplify `bandLabel`. `api/internal/app/home_types.go`: drop `Talents*` (14-19), the `Talents` field and type (60, 112-118), and `StateUnder20` (9). `api/internal/app/home.go:82-95`;
  - `api/internal/homesections/{homesections.go:52,65,moments.go:36,55-56,103-104}`: delete `RuleLeveling` and `MomentLeveling`;
  - `api/internal/livesurface/home.go:22-26`: the copy is "Reach level 60 to see your raid upgrades." and the planner line goes;
  - `api/internal/addon/sync_events.go:17-21,41-45,66-71`, `api/internal/events/{catalogue.go:18,100,groups.go:35}`: delete the `band.entered` event.
- Delete: `api/internal/upgrades/talents.go` and its tests.
- Test:
  - `upgrades/band_test.go` `TestRaidBand` (45 → false; 60 → 60, true);
  - `guilds/item_needs_test.go` `TestNoNeedsBelow60`;
  - `app/home_test.go` `TestHomeBelow60HasNoUpgradesOrTalents`;
  - `events/catalogue_test.go` `TestNoBandEnteredEvent`;
  - `homesections_test.go` (53, 82, 120) and `catalogue_storage_test.go`.

- [ ] **Step 1: Write the failing tests** listed above.
- [ ] **Step 2: Run them.** `cd api && go test ./internal/upgrades ./internal/guilds ./internal/app ./internal/events -run 'RaidBand|Below60|BandEntered'; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again,** plus `go test ./internal/{upgrades,bis,guilds,activity,app,homesections,livesurface,addon,events,discordbot}/...`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(api)!: BiS, upgrades and home use the level 60 band only`.

### Task K4: The Forever Score and upgrades are for level 60 only (ruling 6)

**Files:**
- Modify:
  - `api/internal/rating/score_v2.go:338-395`: `gearScore` and `gearLevel` are not computed below 60, and `ScoreV2` returns no score below 60;
  - `api/internal/rating/score_visibility.go` (absent below 60), `api/internal/rating/gear_panel.go:145`;
  - `api/internal/sims/gearscore.go:148-190` (`GearBand` and `FirstGearBand` return 60 only);
  - the inbox `own_score` source (`api/internal/addon/inbox_reads.go`): no message below 60;
  - the card (`api/internal/card`): no score below 60;
  - `api/internal/discordbot/{char_upgrades.go,char_upgrades_level.go}`: an empty reply below 60, worded "Upgrades start at level 60."
- Test:
  - `rating/score_v2_test.go` `TestScoreAbsentBelow60` (level 45 → nil score) and `TestScoreUnchangedAt60` (a golden level 60 character scores exactly as before);
  - `discordbot/char_upgrades_test.go` `TestDiscordUpgradesEmptyBelow60`;
  - `addon/inbox_v2_test.go` `TestNoOwnScoreBelow60`.

- [ ] **Step 1: Write the failing tests** listed above.
- [ ] **Step 2: Run them.** `cd api && go test ./internal/rating ./internal/discordbot ./internal/addon -run 'Below60|UnchangedAt60'; echo "exit=$?"`. Expect FAIL, except `TestScoreUnchangedAt60`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again,** plus `go test ./internal/{rating,sims,card,discordbot,addon,rankings}/...`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(api): the Forever Score and upgrades apply at level 60 only`.

### Task K5: Rotation adherence goes from last raid, the addon and the coach (F8)

**Files:**
- Delete:
  - `api/internal/rating/{adherence,adherence_exclusions}.go`, `adherence_test.go`;
  - `api/internal/coach/{f8_adherence,f8_adherence_test,f8_fixtures_test}.go`;
  - `api/internal/db/adherence_migration_test.go`. It tests migration 0037, which stays in history: convert the test to assert that `0122` removes the column, or delete it if Task C3's test covers that.
- Modify:
  - `api/internal/rating/store.go:54,83-84,136,159-175` (no levels read for adherence, no `adherence` column write), `api/internal/rating/last_raid.go:48-51`;
  - `api/internal/rankings/character_extras.go:112` (`CharacterLevels`): delete it if `rg CharacterLevels api` shows no other caller;
  - `api/internal/coach/{pack.go:16,rules.go:59-63,80,82,review.go:12,23,night.go:126,copy.go:91-94,142,167,190,220-254,profile.go:23,47-52,profile_build.go:31,median.go:23,persona.go:382-388}`, `persona_test.go:123-128,187-189`;
  - `tools/coach/starter_kit.py`: drop `"adherence"` from `ALL_CODES`, `FINDING_TITLES`, `MISTAKES` and `DRILLS`; `tools/coach/test_persona_starter.py`;
  - `data/curated/coach/*.md`: delete the adherence mistake bullet and the `drill.adherence:` line (in 23 files).
- Test:
  - `coach/rules_test.go` `TestNoAdherenceFinding` (the finding codes exclude `adherence`);
  - `rating/last_raid_test.go` `TestLastRaidHasNoAdherence`;
  - `persona_test.go` `TestPersonaNeedsNoAdherenceDrill`.

- [ ] **Step 1: Write the failing tests** listed above.
- [ ] **Step 2: Run them.** `cd api && go test ./internal/coach ./internal/rating -run 'Adherence'; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again,** plus `go test ./internal/{coach,rating,rankings}/...` and `uv run --project data pytest -q tools/coach/test_persona_starter.py`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(api)!: rotation adherence is no longer shown or coached`.

### Task K6: Discord `/bis` is the raid list

**Files:**
- Modify:
  - `api/internal/discordbot/commands.go:22-25,77`: the `phase` option keeps only `p1` (raid) and pre-raid choices; the 20/30/40/50/60 choices go;
  - `api/internal/discordbot/{cmd_bis.go:22,81-97,150-165,bis_card.go,bis_panel.go:54-73}`;
  - `bisPageURL` (`cmd_bis.go:162-164`) emits `/bis/<c>/<s>` or `/bis/<c>/<s>/pre-raid`, with no `#band-` and no `?preset=`;
  - `apps/shared/copy/server.json`: drop the `DiscordCommandsPhaseLevel20..50` keys. The integrator regenerates `api/internal/copygen` (Task C4).
- Test: `discordbot/cmd_bis_test.go` `TestBisPageURLIsCanonical` and `TestPhaseChoicesHaveNoLevels`.

- [ ] **Step 1: Write the failing tests** listed above.
- [ ] **Step 2: Run them.** `cd api && go test ./internal/discordbot -run 'BisPageURL|PhaseChoices'; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again,** plus `go test ./internal/discordbot/...`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(discord): /bis shows the raid and pre-raid lists only`.

### Task K7: Coach sim references and the rotation table are level 60 only

**Files:**
- Delete: `api/internal/sims/rotation.go` and its test. Since Task 0.5 F5 no longer reads it and Task K5 removed F8; check `rg "RotationFor|loadRotations" api` first.
- Modify:
  - `api/internal/sims/gearscore.go:58-60,88-89` (the rotations cache);
  - `api/internal/coach/refs.go:11-24` (`simBands` = `{60}`), `api/internal/coach/simref_job.go`;
  - `api/cmd/api/coach_simref.go:24-45`: read the bare 60 entry, which `raid-bis` still writes (Task S1 keeps the bare pass);
  - `api/internal/sims/bandpicks.go` (60 only);
  - `api/Dockerfile` and `api/Dockerfile.dockerignore`: no `addon-data.json` dependency remains. Leave the `COPY data/builds` line.
- Test: `coach/refs_test.go` `TestSimBandsAre60Only`; `cmd/api/coach_simref_test.go` (bare 60 entry).

- [ ] **Step 1: Write the failing test.**
- [ ] **Step 2: Run it.** `cd api && go test ./internal/coach -run SimBands; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run it again,** plus `go test ./internal/{coach,sims}/... ./cmd/api/...`. Expect `exit=0`.
- [ ] **Step 5: Commit** `refactor(api): coach sim references use the level 60 band`.

### Task K8: Go-links hint, roster spec field and contracts

**Files:**
- Modify:
  - `api/internal/golinks/handler.go:193`: the hint example becomes "like /bis". Update the test literals in `golinks_test.go:22`, `handler_test.go:189` and `store_test.go:108`. The stored rows are rewritten by the migration (Task C3);
  - `api/internal/addon/outbox.go:125`: `RosterMember.Build` → `Spec` (json `spec`); `api/internal/guilds/home.go:235,617`: the guild home roster `build` → `spec`;
  - `docs/contracts/app-v1.md`:
    - delete `## Builds` (551-589);
    - `/data/{build}/bis/{spec}.json` is 60 only;
    - `/home` drops the band rule (209-219) and the `talents` block;
    - the `/data/{build}/talents/{class}.json` section (667-673) stays but drops its `/v1/builds` wording;
    - "Guides, tier lists and the changelog" (735-761) becomes "Tier lists and the changelog";
    - `features` (900-922) drops `guides`, `planner`, `talents` and `guide_tiers`;
  - `docs/contracts/app-v1-home-config.md`: lines 18, 23, 25, 35 and 66;
  - `docs/contracts/2026-10-04-guild-centre-api.md`: lines 33, 71, 83, 86-87, 176-187;
  - fixtures: delete `docs/contracts/fixtures/app/builds.*.json` (9) and `cdn.guides.*.json` (4); keep `cdn.talents.warrior.json`; edit `character.home*.json` (no talents, no `under_20`, no below-60 band); `api/internal/builds/app_contract_test.go` goes with K1.
- Test: `api/internal/contract/fixtures_test.go`, `api/internal/app/{contract,fixture}_test.go`, `api/internal/guilds/home_test.go` (`spec` field).

- [ ] **Step 1: Edit, then run** `cd api && go test ./internal/{contract,app,guilds,golinks,addon}/...; echo "exit=$?"`. Expect `exit=0`.
- [ ] **Step 2: Commit** `docs(contracts): app, home config, guild centre and roster contracts lose removed parts`.

### Task K9: The companion stops fetching and rendering builds

**Files:**
- Modify:
  - `companion/internal/addon/addon.go`: remove `Build` (45-56), `MessageBuild` (66, 80, 175-176, 504), `Inbox.Builds` (259, 285-291), the `["builds"]` rendering (435-460) and `Adherence` (99-108, 679-680). The written `ForeverSixtyInbox` has no `builds` key;
  - `companion/internal/addon/sync.go` (109-120, 166-185, 364-400, 665-703: builds state, `Waiting`, `WaitingFor`, `setWaiting`, `arrivals`, `seen`);
  - `companion/internal/addon/quiet.go:17,101`;
  - `companion/internal/app/statussync.go:122-152`: `CheckBuilds` becomes `CheckNow` (it still pulls messages) and `BuildsChecked` becomes `Checked`;
  - `companion/internal/app/http.go:39,207-211`: the route `POST /api/builds/check` → `POST /api/check`;
  - `companion/internal/app/{app.go:749-754,929,copy.go:297-310}`;
  - `companion/internal/client/addon.go:36` (comment), `companion/internal/fakeapi/fakeapi.go:141`;
  - UI: `companion/ui/{app.js:289-346,419-445,copy.js:90-96,format.js:253-281,styles.css:434-435}`;
  - `apps/shared/copy/en.json`: keys `countBuilds`, `statusCheckBuilds`, `statusCheckedBuildsFor`, `addonBuildWaiting` and `addonBuildsWaiting` are replaced by `statusCheckNow` "Check now" and `statusCheckedFor`. Coordinate with Task D1, which owns this file's other edits; this task edits only these keys;
  - `companion/README.md:148`, `companion/CHANGELOG.md` (new entry).
- Delete: `companion/ui/testdata/status-addon-build-waiting.json`.
- Test:
  - `companion/internal/addon/addon_test.go` `TestRenderedInboxHasNoBuildsKey`;
  - `companion/internal/addon/contracts_test.go` (the edited `inbox-v2.json`);
  - `companion/internal/app/statussync_test.go` `TestCheckNowPullsMessages`;
  - `companion/ui/format.test.js`.

- [ ] **Step 1: Write the failing tests** listed above.
- [ ] **Step 2: Run them.** `cd companion && go test -tags "$HEADLESS_TAGS" ./internal/addon ./internal/app -run 'NoBuildsKey|CheckNow'; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again,** plus `go vet -tags "$HEADLESS_TAGS" ./... && go test -tags "$HEADLESS_TAGS" ./... -race && node --test ui/format.test.js ui/copy.test.js`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(companion)!: no builds in the inbox; Check now replaces Fetch my builds`.

---

## Lane S: sim, data and workflows (`rf/sim`)

### Task S1: `raid-bis` ranks band 60 only, with pre-raid on the raid build

**Files:**
- Modify (all under `sim/cmd/raid-bis/`):
  - `main.go`: delete `defaultBandsFlag`, `parseBands` and the `-bands` flag; the band loop runs 60; drop `ladderCharacter` per band and `talentPointsSpent`;
  - `raid_build.go`: `passTargets` has one target, the raid build, used by both the bare (pre-raid) pass and the raid pass (Contradiction 1);
  - `guide_match.go` → `raidbuild_match.go` (`requireBandsMatchRaidBuild`: published race and talents match `raid-builds.json`);
  - `weights.go`: the "nearest lower band" fallback goes; a missing weight is an error naming the spec;
  - `report.go`: no `new_at_band` diff;
  - `preset.go`, `character.go`, `score_tank_band.go` (trivial);
  - tests: `band_talent_strings_test.go`, `raid_build_test.go`, `data_test.go`, `guide_match_test.go` → `raidbuild_match_test.go`;
  - delete `testdata/reporoot/web/src/content/guides/`; regenerate `testdata/hunter-marksmanship.{json,md,sample.md}` and `source-filter-band.json` at 60 with the package's existing update flag.
- Modify: `Makefile` (`bis` target flags), `.github/actions/rank-spec/action.yml` (no `-bands`).

**Interfaces:**
- Produces: `data/builds/<build>/bis/<spec>.json` with a single band 60 holding the bare and raid presets. Readers (Tasks K3, K7, A5, S6, W4) assume exactly that.

- [ ] **Step 1: Write the failing tests:** `TestOnlyBand60` (a run's output has bands `[60]`) and `TestPreRaidUsesRaidBuild` (the bare pass target equals `raidbuilds.DefaultBuild`).
- [ ] **Step 2: Run them.** `cd sim && go test ./cmd/raid-bis -run 'OnlyBand60|PreRaidUsesRaidBuild'; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again,** plus `go vet ./cmd/raid-bis && go test ./cmd/raid-bis`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(sim)!: raid-bis ranks level 60 only; pre-raid uses the raid build`.

### Task S2: `sim/leveling` keeps only what `raid-bis` and `dps-per-point` use (ruling 9)

**Files:**
- Delete:
  - `sim/leveling/{guide_why,level_talents,ladder_first,ladder_order}.go`, `sim/leveling/{ladder-first,ladder-order}.json`, `data/curated/ladder-{first,order}.json`;
  - the `Makefile` `ladder-first-sync` target (349-358);
  - tests: `ladder_first_*`, `ladder_order`, `ladder_monotone`, `guide_why`, `dead_points`, `warlock_dead_points`, `*_build`, `talents_spine`, `demonology_unholy_power`, `shadow_build`, `talents_more`, and the guide parts of `talents_test.go`;
  - `sim/leveling/testdata/reporoot/web/`;
  - `sim/raidbuilds/raidbuilds_test.go` `TestDefaultBuildMatchesGuideRaidBuild` (Task 0.1).
- Modify:
  - `sim/leveling/talents.go`: drop `guideBuildRe`, `raidBuildRe`, `GuideBuildTalents`, `GuideRaidBuildTalents`, `GuideStyleBuildTalents` and `readGuideBuild`. Keep the tree loaders, `GuideTalentTargets` (rename to `TalentTargets`), `LadderTalentString`, `TalentRanksFromString` and `ParseBuildCode`;
  - `sim/leveling/point_order.go`: keep `climbLadder`; delete `LadderPointOrder`;
  - `sim/cmd/spec-breakdown/main.go:387` and `{level_talents,warlock_doom,warlock_wrack}_test.go`: talents from `raidbuilds.DefaultBuild`;
  - `sim/internal/enginetalents/reposition_test.go:107,168`, `sim/request/{rank_registration,rogue_rotation,mana_spring_preset}_test.go`: talents from `raidbuilds`.
- Test: `sim/leveling/talents_test.go` `TestLevel60StringUnchanged`. For every spec, `LadderTalentString(spec, 60)` before and after removing `ladder_first`/`ladder_order` equals the committed golden `sim/leveling/testdata/level60-strings.golden`, recorded in Step 1 before any deletion.

- [ ] **Step 1: Record the golden.** On the pre-deletion tree, write `level60-strings.golden` and the test. Run `cd sim && go test ./leveling -run Level60StringUnchanged; echo "exit=$?"`; expect `exit=0` (the baseline).
- [ ] **Step 2: Delete and edit** the files listed above.
- [ ] **Step 3: Run it again,** plus `go vet ./... && go test ./leveling ./cmd/spec-breakdown ./internal/enginetalents ./request ./raidbuilds`. Expect `exit=0`.
- [ ] **Step 4: Commit** `refactor(sim)!: sim/leveling keeps only what raid-bis and dps-per-point use`.

### Task S3: The rotation ladder keeps a level 60 slice on the raid build

**Files:**
- Modify:
  - `sim/request/ladder.go`: `ladderLevels = []int{60}` (32); the header text at ~1266+ says "level 60 APL regression guard";
  - `sim/request/ladder_test.go:116`: `runLadderSpec` takes talents from `raidbuilds.DefaultBuild` (Contradiction 2);
  - regenerate all 28 `sim/request/testdata/ladder/*.golden.md` (each keeps only its 60 row and its "Learned but unused" level 60 section);
  - `data/tests/test_addonrotation.py:71` (it reads the `ladderLevels` literal) moves to Task S6's deletion.

- [ ] **Step 1: Make the edit,** then run `make simdb` from the repo root and `cd sim && FOREVER_UPDATE_GOLDEN=1 go test ./request -run Ladder; echo "exit=$?"`. Use the pinned engine sha, not the owner's fork checkout (memory: sim goldens locally).
- [ ] **Step 2: Verify.** `go test ./request -run Ladder; echo "exit=$?"` → `exit=0`, and `git diff --stat sim/request/testdata/ladder` shows 28 files, each only shrinking, except the level 60 rows of the 17 specs with a separate raid build.
- [ ] **Step 3: Commit** `test(sim): the rotation ladder guards level 60 on the raid build`.

### Task S4: Talent-search, rotation-search, heal-builds and addon-builds go

**Files:**
- Delete:
  - `sim/cmd/talent-search/`, `sim/cmd/rotation-search/`, `sim/cmd/heal-builds/`, `sim/cmd/addon-builds/` (all files);
  - `data/builds/*/addon-builds.json` (16 files; a deletion, not a regen).
- Move: `design/reviews/talent-search/`, `design/reviews/rotation-search/` → `docs/archive/design-reviews/` (`git mv`).
- Modify: `sim/request/ladder.go`'s `CastSpellCounts` comment, if it names rotation-search.

- [ ] **Step 1: Delete,** then verify: `cd sim && go vet ./... && go build ./...; echo "exit=$?"` → `exit=0`, and `rg -n "talent-search|rotation-search|heal-builds|addon-builds" --glob '!docs/archive/**'` lists only workflow and activation lines that Tasks S7 and 0.4 remove.
- [ ] **Step 2: Commit** `chore(sim)!: remove talent and rotation search, heal-builds and addon-builds`.

### Task S5: `dps-per-point` measures the raid character only

**Files:**
- Modify: `sim/cmd/dps-per-point/main.go` (delete `bandCharacter`, `bandLevel`, `defaultBands` (101) and the `bands` output; `raidCharacter` uses `raidbuilds.DefaultBuild`) and `hands.go` (keep only the band 60 measurement).
- Test: `sim/cmd/dps-per-point/main_test.go` `TestOutputHasNoBands`.

- [ ] **Step 1: Write the failing test.**
- [ ] **Step 2: Run it.** `cd sim && go test ./cmd/dps-per-point -run NoBands; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run it again.** Run `go test ./cmd/dps-per-point` plus `bash tools/tests/test_remeasure.sh`. Expect `exit=0`.
- [ ] **Step 5: Commit** `refactor(sim): dps-per-point measures the level 60 raid character only`.

### Task S6: Addon data loses rotations, default builds, ability levels and bands 20-50

**Files:**
- Modify:
  - `data/pipeline/addondata.py`: drop `build_rotations`, `ability_levels` and the `dps_per_point` bands; `_default_builds` becomes `_raid_builds`, which reads `data/curated/raid-builds.json` and emits per-spec tree points;
  - `data/pipeline/addonlua.py`: delete the `defaultBuilds` and rotations Lua, POINT_POOL and ROTATION_POOL; render `raidBuilds`;
  - `data/pipeline/addonrotation.py`: delete `LEVEL_BANDS`, `build_rotation(s)`, `_panel_when` and `condition_at`. Keep `compute_spell_icons`, `write_spell_icons` and `raid_cover_spell_ids`;
  - `data/pipeline/addonbis.py:95`: `BIS_LEVEL_BANDS = [60]`;
  - `data/pipeline/{addonstyles,models,audit/check_addon}.py`: drop `AddonRotationLine`, `AddonRotationBand`, `AddonDefaultBuild` and `AddonDpsPerPointBand`; add `AddonRaidBuild`. `AddonData` drops `rotations`, `default_builds` and `ability_levels`, and gains `raid_builds`;
  - `data/pipeline/__main__.py` (the `addon-data` command wiring);
  - `data/curated/apl/*.json`: drop `panel_when`. Keep `notes`: they are the APL's own documentation, and nothing player-facing reads them after Task W3.
- Delete:
  - `data/pipeline/panelnames.py`, `data/curated/guide-cooldowns.json`;
  - `data/tests/{test_panel_when_levels,test_card_note_levels}.py`.
- Test:
  - edit `data/tests/{test_addonrotation,test_addondata,test_addonbis,test_addonbis_conditions,test_addonstyles,test_apl,test_audit_addon,test_specs,test_icons_wowhead}.py`;
  - delete `test_every_addon_build_ends_on_the_sites_guide_build` and `_guide_codes`;
  - regenerate the test golden `data/tests/golden/Data.paladin.lua` with the test's update flag;
  - new `test_addondata.py::test_raid_builds_shape`: every spec has `points` of length 3, summing to at most 61 (feral bear present);
  - new `test_addondata.py::test_no_retired_keys`: no `rotations`, `defaultBuilds`, `abilityLevels` or `dpsPerPoint` bands other than 60.

**Interfaces:**
- Produces: `Data.lua` `raidBuilds[specKey] = { points = { a, b, c } }`, consumed by Task A5.

- [ ] **Step 1: Write the failing tests** (the two new ones).
- [ ] **Step 2: Run them.** `cd data && uv run pytest -q tests/test_addondata.py -k 'raid_builds_shape or no_retired_keys'; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.** Do not commit a regenerated `addon-data.json` or `addon/ForeverSixty/Data.lua`.
- [ ] **Step 4: Run them again,** plus `uv run ruff check . && uv run pytest -q`. Expect `exit=0`. Do not run `pipeline addon-data --check` against the committed data: it is stale until CI regenerates.
- [ ] **Step 5: Commit** `feat(data)!: addon data ships raid builds and level 60 BiS only`.

### Task S7: Workflows, tools and guards

**Files:**
- Modify:
  - `.github/workflows/data.yml`:
    - the paths filter drops `web/src/content/guides/**`, `sim/cmd/addon-builds/**` and `sim/leveling/**`, and gains `data/curated/raid-builds.json`;
    - drop `ADDON_DATA_TESTS` entries for deleted tests;
    - in the job `addon-data`, step "regenerate and commit the addon data when it moved": `addon-builds.json` leaves `generated` and the `go run ./sim/cmd/addon-builds` line goes, together with the "keep the pinned module files aside" steps;
  - `.github/workflows/bis.yml`: the "sanity-check tonight's picks" test path (`./cmd/raid-bis`), the "re-measure ... on tonight's picks" step (no bands), and the header comments;
  - `.github/workflows/{sim,api,tools}.yml` (drop guides from the paths filters), `smoke.yml` header, `client.yml:13` and `engine.yml` (comments);
  - `.github/workflows/addon-data-release.yml:100` (README text "rotation data");
  - `.github/workflows/mobile-codegen.yml`: delete the `data-builds` cache step and its comment (they exist only for the planner golden, deleted in Task D1);
  - `tools/bis-land.sh:78`: the commit subject becomes `chore(bis): nightly raid BiS for <build> @ <sha>`; `tools/tests/test_bis_land.sh`;
  - `tools/prod-smoke.sh:29-35`: replace the `/guides` and nine guide checks with 301 checks, `"$SITE/guides|30[1278]|/bis"`, `"$SITE/guides/warrior/fury|30[1278]|/bis/warrior/fury"`, `"$SITE/planner|30[1278]|/sim"`, `"$SITE/b/x|30[1278]|/sim"` and `"$SITE/bis/warrior/fury/60/pre-raid|30[1278]|/bis/warrior/fury/pre-raid"`; add `"$SITE/bis/warrior/fury/pre-raid|200|"`. `tools/tests/test_prod_smoke.sh:70-78`;
  - `tools/revert_check.py` (`PROSE_ROOTS` drops the guides root) and its tests;
  - `tools/slop/allowlist.txt:6` (drop `web/src/lib/guides/`);
  - `tools/gen-codec-vectors.mjs`: drop FSB1 vector generation (the fixtures were cut in Task A2);
  - `tools/activation-gate.sh:16` (comment).
- Test: `bash tools/tests/test_prod_smoke.sh`, `bash tools/tests/test_bis_land.sh`, `python3 -m unittest discover -s tools/tests -p 'test_revert*.py'`, `shellcheck tools/*.sh tools/tests/*.sh`, `actionlint`.

- [ ] **Step 1: Write the failing test:** `test_prod_smoke.sh` expects the redirect rows above and no `guide-rotation-priority-row`.
- [ ] **Step 2: Run it.** `bash tools/tests/test_prod_smoke.sh; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Make the edits.**
- [ ] **Step 4: Run every test command** above. Each must print `exit=0`.
- [ ] **Step 5: Commit** `ci: workflows, smoke and tools follow raid-bis and raid-builds.json`.

---

## Lane D: Android and shared app files (`rf/android`)

### Task D1: Shared app sources and their generated files

**Files:**
- Modify:
  - `apps/shared/links.json`: delete `/app/guides`, `/app/guides/{class}/{spec}`, `/app/planner/{class}`, `/app/builds`, `/b/{id}`, `/guides/{class}` and `/guides/{class}/{spec}`. `/app/bis/{spec}/{band}` becomes `/app/bis/{spec}`, opening the level 60 list. The `/bis/{class}/{spec}` "opens" text drops "20 to 60" and `?band=`. `/tiers` opens Gear. **Keep `/sim/talents` in the `/sim/{id}` exclude list;**
  - `apps/shared/features.json`: delete `guides`, `planner`, `talents` and `guide_tiers`; reword `search` and `character_home`;
  - `apps/shared/copy/en.json`:
    - delete `guides.*`, except the keys Tiers and What changed reuse (`guides.segment.tiers`, `guides.segment.changes`, `guides.listNotCached`, `guides.role.*`), which are renamed `tiers.*` / `changes.*`;
    - delete `plan.*`, `talents.*`, `home.next.talents*`, `home.answer.openPlanner`, `home.head.toBand`, `toBandOne`, the guide and talent search keys, `char.builds`, `char.buildMeta`, `char.openPlanner`, `tab.guides`, `offlineData.guides`, `offlineData.talents`, `spotlight.guideSub`, `share.guide`, `sims.kind.talents` and `notif.event.bandEntered`;
    - keep `guild.tab.assignPlanner`. The companion keys are Task K9's;
  - `apps/shared/copy/shared.json`: delete `shared.nav.guides`, `shared.nav.planner`, `shared.home.toBand`, `shared.feed.tag.guides` and `shared.account.delete.kept.builds`;
  - `web/app-links.json`: `paths` drops `/b/*`, `/guides/*` and `/guides/*/*`;
  - `apps/android/app/src/main/AndroidManifest.xml:49,51`: drop the `/b/` and `/guides/` path prefixes.
- Delete: `apps/shared/fixtures/planner-rules.json`, `web/scripts/gen-planner-rules.mjs`, `web/scripts/mobile-codegen/planner-golden.ts`, `web/src/lib/mobile/planner-rules-codegen.test.ts`.
- Regenerate and commit (generated from committed sources, not nightly data):
  - `node web/scripts/gen-mobile-copy.mjs`, `gen-mobile-features.mjs` and `gen-mobile-links.mjs`;
  - `cd web && npm run sync:app-links`;
  - `node web/scripts/gen-mobile-api.mjs`, only after `rf/api` Task K1 is merged into this branch. Otherwise the integrator runs it in Task C4.
- Test:
  - `web/src/lib/mobile/links-codegen.test.ts:93`: "links.json keeps /sim/talents excluded" and "no guide, planner or build routes";
  - `web/src/lib/app-links/app-links.test.ts:5-19`;
  - `apps/android/app/src/test/.../system/ShareAndShortcutsXmlTest.kt` gains "manifest has no /b/ or /guides/ prefixes".

- [ ] **Step 1: Write the failing tests** listed above.
- [ ] **Step 2: Run them.** `cd web && npx vitest run src/lib/mobile src/lib/app-links; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Edit and regenerate.**
- [ ] **Step 4: Run them again.** Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(apps)!: shared links, switches and copy drop guides, planner, talents and builds`. `rf/ios` merges this commit.

### Task D2: Tiers move into Gear and What changed into Activity (ruling 11, Android)

**Files (`M` = `apps/android/app/src/main/kotlin/gg/foreversixty/app/`):**
- Move:
  - `M/guides/logic/{TiersLogic,ChangesLogic,GuideFiles}.kt` → `M/tiers/logic/{TiersLogic,StaticFiles}.kt` and `M/activity/changes/ChangesLogic.kt`;
  - `M/guides/ui/TierLists.kt` → `M/gear/tiers/TierLists.kt`;
  - `M/guides/ui/WhatChanged.kt` → `M/activity/changes/WhatChanged.kt`;
  - the pieces they use from `GuidesChrome.kt` and `GuidesCopy.kt` → `M/tiers/ui/TiersChrome.kt`.
- Modify:
  - `M/gear/flows/{GearRoute,GearFlowScreen}.kt`: a Tiers segment;
  - `M/activity/{ActivityScreen,ActivityFeature}.kt`: a What changed section;
  - `TierLists.kt:124`: a tier row opens that spec's BiS in Gear (`BisSelection` 60 raid);
  - `M/MainActivity.kt:216`: `TiersPage` opens Gear.
- Test (`T` = `apps/android/app/src/test/kotlin/gg/foreversixty/app/`): move the Tiers and Changes cases from `T/guides/*` to `T/tiers/` and `T/activity/`; add `TierRowOpensBisTest` and `GearShowsTiersSegmentTest`.

- [ ] **Step 1: Write the failing tests.**
- [ ] **Step 2: Run them.** `cd apps/android && ./gradlew :app:testDebugUnitTest --tests '*Tier*' --tests '*Changes*'; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again.** Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(android): tiers live in Gear and what changed in Activity`.

### Task D3: Guides, Planner and Talents screens go (Android)

**Files:**
- Delete:
  - `M/guides/**`, `M/planner/**` (including `logic/Fs1.kt`; check first that `rg "planner.logic.Fs1" apps/android` hits only `planner/`), `M/talents/**`;
  - `apps/android/core/designsystem/src/main/res/drawable/ic_ledger_{guides,planner}.xml`;
  - tests: `T/guides/*` (the remaining cases), `T/planner/*`, `T/talents/*`, `T/system/PlannerFollowUpsTest.kt`;
  - goldens: `app/src/test/screenshots/guides/f9-guide*`, `f9-guides*`, `f9-class*`, `screenshots/f13-*`, `screenshots/talents_*`, and `screenshots/system/f15-{char-open-planner,shared-build-compare,guides-search}*`.
- Modify:
  - `M/AppGraph.kt`: remove `planner` (91-106), `talents` (108-113) and `guides` (250-263), and lines 84, 121, 163-164, 287, 297, 310 and 312;
  - `M/MainActivity.kt`: 132-135 and 202-212. Rename `BisSelection.forGuide` (214) to `forSpec`. Handle `DeepLink.Bis`: today it falls through to raids; it now opens Gear at the spec's level 60 list;
  - `M/navigation/ForeverAppScaffold.kt` (61, 75-77, 104, 107, 139-160, 180-188, 243-261);
  - `M/menu/{MenuModel.kt:55-71,MenuScreens.kt:41-57,169-227,ProfileMenu.kt:355-360,425-430}`.
- Test: `T/navigation/DeepLinkBisTest.kt` "`/app/bis/warrior-fury` opens Gear on warrior fury 60"; `T/menu/MenuParityTest.kt` with re-recorded `screenshots/parity/android-menu*.txt`.

- [ ] **Step 1: Write the failing tests.**
- [ ] **Step 2: Run them.** `cd apps/android && ./gradlew :app:testDebugUnitTest --tests '*DeepLinkBis*' --tests '*MenuParity*'; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Delete and edit.**
- [ ] **Step 4: Run them again,** plus `./gradlew --continue :app:testDebugUnitTest lint assembleDebug`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(android)!: remove the Guides, Planner and Talents screens`.

### Task D4: Search, system, home, BiS, rankings and sims (Android)

**Files:**
- Modify:
  - search: `M/search/{logic/SearchLogic.kt:12-17,61-67,173-178,logic/SearchIndexReader.kt,logic/SearchCopy.kt,logic/RecentSearches.kt,SearchFeature.kt,ui/SearchChrome.kt,ui/SearchRows.kt,ui/SearchScreen.kt}`. Recents with guide or talent targets are dropped on decode;
  - system: `M/system/{SystemFeature.kt:9,32-49,61,81-101,logic/ShortcutLogic.kt:23,37,logic/ShareText.kt:50-53,platform/DebugShare.kt:27,offline/OfflineDataLogic.kt:12-62,offline/OfflineDataModel.kt,offline/OfflineDataScreen.kt}`. `tiers.json` and `changelog.json` count under a "Tiers and changes" category;
  - home: `M/home/{HomeScreen.kt:75-77,83,92-93,118,134,HomePresenter.kt:53-57,flows/HomeComposer.kt:47,62,83,169-174}`. The to-band fact goes, and no upgrades block shows below 60;
  - BiS: `M/bis/{BisSelection.kt:92-145,BisPicker.kt:62,BisModel.kt:179,303-323}`. `BisRange` is 60 raid and 60 pre-raid;
  - rankings: `M/rankings/{logic/CharacterLogic.kt:103-107,RankingsFeature.kt:75-76,RankingsRoutes.kt:222,ui/CharacterPage.kt:122-123,201-209}` (no "Open in planner");
  - sims and account: `M/sims/logic/SimsCopy.kt:61`, `M/account/DeleteAccountScreen.kt:48`.
- Test: `T/search/SearchLogicTest.kt` "stored guide recents are dropped on decode"; `T/home/flows/HomeComposerTest.kt` "level 45 home has no upgrades and no to-band fact"; `T/bis/BisSelectionTest.kt` "range is 60 raid and pre-raid only".

- [ ] **Step 1: Write the failing tests.**
- [ ] **Step 2: Run them.** `cd apps/android && ./gradlew :app:testDebugUnitTest --tests '*SearchLogic*' --tests '*HomeComposer*' --tests '*BisSelection*'; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again.** Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(android): search, home, BiS and system drop guides, talents and leveling`.

### Task D5: Android goldens, generated-model tests and parity mocks

**Files:**
- Modify:
  - `apps/android/core/model/src/test/.../GeneratedModelsTest.kt:63,79`, `apps/android/core/network/src/test/.../FixtureEngineTest.kt:32-33`;
  - `T/system/{SystemScreenshotTest,OfflineDataTest,ShortcutLogicTest}.kt`, `T/home/flows/HomeParityTest.kt` (`android-home-34.txt`), `T/rankings/{CharacterLogicTest,RankingsScreenshotTest}.kt`, `T/bis/*`;
  - `design/mocks/app/regions/android-{guide*,guides*,planner*,tiers*,changes,menu*,home-34,search*}.json`: delete the guides and planner ones, and edit tiers, changes, menu, home and search to the new placement.
- Re-record: `cd apps/android && ./gradlew :app:recordRoborazziDebug`.

- [ ] **Step 1: Re-record, then verify.** `./gradlew --continue test :app:verifyRoborazziDebug lint assembleDebug; echo "exit=$?"` → `exit=0`.
- [ ] **Step 2: Commit** `test(android): goldens and parity regions for raid first`.

---

## Lane I: iOS (`rf/ios`)

### Task I1: Tiers move into Gear and What changed into Activity (ruling 11, iOS)

**Files (`apps/ios/App/`):**
- Create: `Tiers/` and `Changes/` folders.
- Move:
  - `Guides/{TiersView,TiersLogic}.swift` → `Tiers/`;
  - `Guides/{ChangesView,ChangesLogic}.swift` → `Changes/` (without `GuidesSync`);
  - from `Guides/GuidesStores.swift`: `StaticPhase`, `TiersStore`, `ChangesStore` → `Tiers/StaticStores.swift`;
  - from `Guides/GuidesSource.swift`: `tiers`, `changelog`, `keyDates` → `Tiers/StaticSource.swift`;
  - from `Guides/GuideParts.swift`: `GuidesLayout`, `GuideSectionLabel`, `GuideSources`, `GuidesNotCached`, `GuideCardRows` → `Tiers/StaticParts.swift`, renamed `StaticLayout` and so on;
  - from `Guides/GuidesLogic.swift`: `GuideDates` → `System/KeyDates.swift` (also used by `SpotlightCatalog.swift`), and `GuideRole` → `Tiers/`.
- Modify:
  - `Bis/BisScreen.swift`: a Tiers segment;
  - `Activity/{ActivityScreen,ActivityModel}.swift`: a What changed section. The existing `.tiers` push-filter chip stays and is noted for the persona gate;
  - a tier row opens that spec's BiS in Gear.
- Test: `AppTests/Tiers/` (moved Tiers and Changes cases) plus `TierRowOpensBisTests` and `GearShowsTiersSegmentTests`.

- [ ] **Step 1: Write the failing tests.**
- [ ] **Step 2: Run them.** `make -C apps/ios test; echo "exit=$?"` (scoped with `-only-testing:AppTests/Tiers` through the Makefile's `TEST_ARGS`). Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again.** Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(ios): tiers live in Gear and what changed in Activity`.

### Task I2: Guides, Planner and Talents screens go (iOS)

Starts after `rf/android` Task D1 is merged into `rf/ios`.

**Files:**
- Delete: `apps/ios/App/Guides/*` (the remainder), `apps/ios/App/Planner/*`, `apps/ios/App/Talents/*`, `apps/ios/App/Search/SearchTalentSheet.swift`.
- Modify:
  - `App/Shell/AppShell.swift`: `MenuDestination` drops `.guides` and `.planner` (`.tiers` and `.patchNotes` leave the menu if the persona gate keeps them only in Gear and Activity); `signedOutTools`, `tools` and glyphs;
  - `App/Shell/MenuScreens.swift` (the `GuidesScreen` and `YourBuildsScreen` cases, `segment()`), `App/Shell/ProfileMenu.swift:80-85`;
  - `App/Shell/ShellRouting.swift`: `/tiers` selects Gear; remove the `PlannerRouter`, `GuidesRouter`, `.guidePage` and `.guidesClassPage` branches; `/app/bis/{spec}` opens 60;
  - `App/RootView.swift`: 36, 40, 48, 76-78, 140-141, 270-278 (`plannerNewBuild`, `prefetchGuides`, `guidesPrefetcher`).
- Test:
  - delete `AppTests/Guides/*`, `AppTests/Planner/*`, `AppTests/Talents/*` (with their `__Snapshots__`), `AppTests/System/PlannerFollowupTests.swift`, `UITests/{PlannerCaptureTests,TalentsCaptureTests}.swift`;
  - edit `AppTests/Shell/MenuTests.swift` and its snapshots;
  - add `ShellRoutingTests` "`/app/bis/warrior-fury` opens Gear at 60".

- [ ] **Step 1: Write the failing test.**
- [ ] **Step 2: Run it.** `make -C apps/ios test; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Delete and edit.**
- [ ] **Step 4: Run it again.** Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(ios)!: remove the Guides, Planner and Talents screens`.

### Task I3: Search scopes and system integrations (iOS)

**Files:**
- Modify:
  - search: `App/Search/{SearchLogic,SearchIndex,SearchRows,SearchViews,SearchCopy,SearchScreen,SearchDependencies,SearchStore}.swift`. Drop the `guides` and `talents` scopes, and drop saved recents with `.guide` or `.talent` targets on decode;
  - system: `App/System/{ShareText,SpotlightCatalog,SpotlightEntities,SpotlightRefresher,OfflineData}.swift`. Remove `GuideEntity`, `GuideQuery` and `OpenGuideIntent`; offline data has no guides or talents categories.
- Test:
  - `AppTests/Search/{SearchLogicTests,SearchStoreTests,SearchTestData}.swift` ("stored guide recents are dropped on decode");
  - `AppTests/System/{ShareTextTests,SpotlightCatalogTests,OfflineDataTests,SystemSnapshotTests,SystemTestSupport}.swift` (goldens `f15-shared-build-compare*`, `f15-char-open-planner*`, `f15-spotlight-entries*`);
  - `UITests/SystemCaptureTests.swift:46-57`.

- [ ] **Step 1: Write the failing tests.**
- [ ] **Step 2: Run them.** `make -C apps/ios test; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again.** Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(ios): search, Spotlight, share and offline data drop guides and talents`.

### Task I4: Home, BiS, rankings, sims and account (iOS)

**Files:**
- Modify:
  - home: `App/Home/HomeScreen.swift` (`HomeLinks.planner`, `HomeDependencies.talents`, `LiveTalentsSource`), `App/Home/Flow/HomeFlowPresenter.swift` (58-72: the to-band fact goes; 97: no `.upgrades` block below 60), `App/Home/Flow/HomeFlowLive.swift:34`, `App/Home/HomePresenter.swift:72-76`;
  - BiS: `App/Bis/{BisSelection,BisRouter,BisPickerSheet,BisModel}.swift`, `App/Bis/Gear/GearPresenter.swift:120`. `BisRange.all` is 60 raid and 60 pre-raid; `firstBand` and `bandStep` go;
  - rankings: `App/Rankings/{CharacterLogic.swift:43-47,CharacterView.swift:15-16,94-95,180-205,RankingsScreen.swift:122-123,205}`;
  - sims and account: `App/Sims/SimResultModel.swift:84`, `App/Account/DeleteAccountView.swift:28`.
- Test: `AppTests/Home/{HomeFlowTests,HomeFlowTestData}.swift` ("level 45 home has no upgrades and no to-band fact", `ios-home-34.txt`); `AppTests/{BisListTests,BisModelTests,BisSnapshotTests}.swift`; `Tests/ModelsTests/GeneratedModelsTests.swift:65,83`; `Tests/NetworkingTests/APIClientTests.swift:130`.

- [ ] **Step 1: Write the failing tests.**
- [ ] **Step 2: Run them.** `make -C apps/ios test; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again.** Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(ios): home, BiS and character pages are level 60 raid only`.

### Task I5: iOS goldens and parity mocks

**Files:**
- Modify: `design/mocks/app/regions/ios-{guide*,guides*,planner*,tiers*,changes,menu*,home-34,search*}.json`. Delete the guides and planner ones, and edit tiers, changes, menu, home and search.
- Re-record: `make -C apps/ios snapshots` (dispatches `ios.yml` with `record=true` on the lane branch; commit the recorded snapshots it returns).

- [ ] **Step 1: Re-record, then verify.** `make -C apps/ios test; echo "exit=$?"` → `exit=0`.
- [ ] **Step 2: Commit** `test(ios): goldens and parity regions for raid first`.

---

## Lane X: docs and tenets (`rf/docs`)

### Task X1: Tenets (ruling 10)

**Files:** Modify `docs/tenets.md`.
- #2: drop "planner slots, ", so the list reads "(BiS lists, reports, tooltips, the addon)".
- #3: the whole tenet becomes `3. Retired 2026-12-10 (raid first).`, with no renumbering.
- #8: "Every pick, stat, source, drop chance, weight and level is checked".
- #14: drop "the talent build, ", giving "(the BiS gap, the sim, the log)".

- [ ] **Step 1: Edit, then run** `node tools/slop/scan.mjs docs/tenets.md; echo "exit=$?"` → `exit=0`.
- [ ] **Step 2: Commit** `docs(tenets): raid first; tenet 3 retired`.

### Task X2: Archive the specs, plans and reports of removed features

**Files:**
- Create: `docs/archive/README.md` (one paragraph: what is here and why, dated 2026-12-10).
- Move (`git mv`):
  - to `docs/archive/specs/`: `docs/superpowers/specs/{2026-09-13-phase-1-build-planner-design,2026-09-13-phase-1-interfaces,2026-09-17-forever-trees-design,2026-09-28-leveling-bis-design,2026-09-28-rotation-accuracy-program-design,2026-09-27-level-aware-sim-design}.md`;
  - to `docs/archive/plans/`: `docs/superpowers/plans/{2026-09-13-phase-1-web,2026-09-13-phase-1-api,2026-09-13-phase-1-data,2026-09-17-forever-trees,2026-09-24-guides,2026-09-25-guides-build}.md`;
  - to `docs/archive/reports/`: `docs/superpowers/reports/{2026-10-31-mobile-talents,2026-11-01-mobile-guides,2026-11-01-mobile-planner}.md`;
  - to `docs/archive/design-specs/`: `design/specs/{2026-10-04-guides,2026-11-08-guides,2026-11-02-class-landing,2026-11-04-leveling-tree,2026-11-04-low-level-home,2026-11-08-planner,2026-10-31-mobile-talents,2026-11-13-addon-builds-pane,2026-11-13-addon-builds-window,2026-11-13-addon-source-filter}.md`.
- Keep in place: `docs/engine-follow.md` and the `engine-follow` specs and plans (they cover the engine following the client, not the build follower), the Discord follow-up plans, and `2026-09-25-product-not-wiki-design.md`.

- [ ] **Step 1: Move,** then run `rg -n "superpowers/specs/2026-09-13-phase-1|design/specs/2026-11-08-planner" --glob '!docs/archive/**'` to find links into moved files, and repoint each one.
- [ ] **Step 2: Commit** `docs: archive the specs, plans and reports of removed features`.

### Task X3: Runbooks, strategy, design-system docs, READMEs and reviewer agents

**Files:**
- Modify:
  - `docs/runbooks/landing.md`: lines 60-61 (no guide prose test), 79-83 (smoke checks redirects, as in Task S7), and 183 ("nightly raid BiS");
  - `docs/runbooks/launch-client-move.md`: lines 3, 12, 32-38 and 63-66 become the `raid-builds.json` carry (`tools/carry-raid-builds.mjs`); line 52 commit subject;
  - `docs/runbooks/log-coach.md:21` (band is 60);
  - `docs/STRATEGY.md`: lines 12, 21-28, 41, 43, 60-61, 69 and 104-106 (no planner, follow or community guides; the RestedXP row goes);
  - `docs/design-system.md:100,102,104,105` (`ClassSpecPicker` now lives in `components/bis/`; drop `workbench` and `TalentEditor`);
  - `design/DESIGN-SYSTEM.md:149`;
  - `web/README.md`: tree lines 40-58 and "## Data for the planner" (69-104);
  - `api/README.md` (any remaining lines after Task K1), `data/README.md:334`;
  - `.claude/agents/wow-player.md:25`: drop "talents, " from the list, the stale "Play your class better." line, and the leveling-band, armor-by-level, empty-trinket and quest-reward clauses;
  - `.claude/agents/info-density-reviewer.md:13` (drop "The planner owns talents. A guide teaches play.") and `:36` (rewrite as "BiS doesn't show the sim's numbers.");
  - `.claude/agents/ux-designer.md`: no change (Contradiction 17).

- [ ] **Step 1: Edit, then run** `node tools/slop/scan.mjs docs .claude/agents web/README.md api/README.md data/README.md; echo "exit=$?"` → `exit=0`, and P3 over `docs/` (excluding `docs/archive`).
- [ ] **Step 2: Commit** `docs: runbooks, strategy, READMEs and reviewer agents are raid first`.

---

## Cutover (integrator, branch `rf/integ`)

### Task C1: Merge the lanes

- [ ] **Step 1: Branch and merge.** `git fetch origin && git switch -c rf/integ rf/phase0 && git merge origin/main`, then merge each lane in the order of the table with `git merge --no-ff rf/<lane> -m "merge: raid first <lane> lane"`.
  - On conflicts, the lane that owns a file per this plan wins.
  - `apps/shared/copy/en.json`: K9's companion keys plus D1's edits.
  - `docs/contracts/fixtures/*`: K2 and K8.
  - `addon/tests/fixtures/codec-vectors.json` and `web/src/fixtures/addon/codec-vectors.json`: A2.
- [ ] **Step 2: Record** the merges, the conflicts and their decisions in `design/reviews/2026-12-10-raid-first/integration.md` (the dark-ledger format: "Merges, in order", "Integration fixes after the merges", Results table).
- [ ] **Step 3: Prune.** Run `~/.claude/scripts/prune-merged-worktrees.sh` for each merged lane.

### Task C2: Redirects (spec "Old URLs", ruling 4, Coupling 7)

**Files:**
- Modify: `web/public/_redirects`. Retarget the existing lines and add the new ones, all `301`, in this order (the more specific first):

  ```
  /classes                          /bis                      301
  /zones                            /bis                      301
  /zones/*                          /bis                      301
  /dungeons                         /bis                      301
  /dungeons/*                       /bis                      301
  /search                           /bis                      301
  /guides                           /bis                      301
  /guides/:class/:spec              /bis/:class/:spec         301
  /guides/:class                    /bis                      301
  /planner                          /sim                      301
  /b-unavailable                    /sim                      301
  /b/*                              /sim                      301
  /sim/talents                      /sim                      301
  /bis/:class/:spec/60/pre-raid     /bis/:class/:spec/pre-raid  301
  /bis/:class/:spec/20-29           /bis/:class/:spec         301
  /bis/:class/:spec/30-39           /bis/:class/:spec         301
  /bis/:class/:spec/40-49           /bis/:class/:spec         301
  /bis/:class/:spec/50-59           /bis/:class/:spec         301
  /bis/:class/:spec/60              /bis/:class/:spec         301
  ```

  - Cloudflare `_redirects` drops the query string by default, so `/planner?spec=x` lands on `/sim`.
  - The three existing band lines lose their `#levels-` fragments.
- Modify: `web/scripts/removed-routes.mjs`. `MUST_NOT_EXIST` gains `guides.html`, the `guides` dir, `planner.html`, `b-unavailable.html`, `sim/talents.html`, `bis/*/*/60.html` and `bis/*/*/60/pre-raid.html`. `FOLDED_BIS_BAND_SLUGS` gains `20-29` and `60`. Update `web/src/lib/site/removed-routes.test.ts` to match.
- Modify: `web/astro.config.mjs:189-209` (drop the `/b-unavailable` sitemap filter).
- Test: `web/tests/e2e/redirects.spec.ts` (lines 14-19 retargeted to `/bis`). It gains one row per line above, asserting status 301, the exact `Location`, and that following it yields 200 in one hop: `/guides/warrior/fury` → `/bis/warrior/fury`; `/bis/warrior/fury/60/pre-raid` → `/bis/warrior/fury/pre-raid`; `/bis/warrior/fury/pre-raid` → 200 with no redirect; `/b/abc` → `/sim`; `/planner?spec=warrior-fury` → `/sim`.

- [ ] **Step 1: Write the failing test rows.**
- [ ] **Step 2: Run them.** `cd web && npm run build && npx playwright test tests/e2e/redirects.spec.ts --project=desktop; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them again,** plus `npx vitest run src/lib/site/removed-routes.test.ts src/lib/sitemap-canonical.test.ts`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(web): 301 every removed page to its raid page`.

### Task C3: Migration `0122_raid_first`

**Files:**
- Create: `api/internal/db/migrations/0122_raid_first.up.sql`:

  ```sql
  drop table if exists addon_inbox;
  drop table if exists builds;
  alter table rating_scores drop column if exists adherence;
  update go_links set target = '/bis/' || substring(target from '^/guides/([^/]+/[^/]+)$')
    where target ~ '^/guides/[^/]+/[^/]+$';
  update go_links set target = '/bis' where target ~ '^/guides(/[^/]+)?/?$';
  update go_links set target = '/sim' where target ~ '^/planner';
  ```

- Create: `0122_raid_first.down.sql`. It recreates empty `builds` (the 0004 schema with the 0012 and 0015 changes) and `addon_inbox` (the 0005 schema), and adds back `rating_scores.adherence` (the 0037 type). It does not undo the go-link rewrite.
- Modify: `api/internal/db/db_test.go` (62, 114, 191, 198, 205, 381: the table and index expectations).
- Test: `api/internal/db/raid_first_migration_test.go`:
  - `TestRaidFirstDropsTables`;
  - `TestRaidFirstDropsAdherence`;
  - `TestRaidFirstRewritesGoLinks`: seed `reddit-guides` → `/guides`, `x` → `/guides/warrior/fury` and `y` → `/planner?spec=a`; after Up they are `/bis`, `/bis/warrior/fury` and `/sim`;
  - `TestRaidFirstDownUp`: down then up is clean.

- [ ] **Step 1: Write the failing tests.**
- [ ] **Step 2: Run them.** `cd api && go test ./internal/db -run RaidFirst; echo "exit=$?"`. Expect FAIL.
- [ ] **Step 3: Write the migration.** It runs only when the deployed API starts. No one runs it by hand.
- [ ] **Step 4: Run them again,** plus `go test ./internal/db/...`. Expect `exit=0`.
- [ ] **Step 5: Commit** `feat(api)!: migration 0122 drops builds, addon_inbox and adherence; rewrites go-links`.

### Task C4: Regenerate and run every gate

- [ ] **Step 1: Regenerate** from committed sources, then commit:
  - `node web/scripts/gen-mobile-api.mjs`
  - `node web/scripts/gen-mobile-copy.mjs` (this also writes `api/internal/copygen`, `companion/internal/copygen`, `companion/ui/copy_gen.js` and `web/src/lib/copy/shared/*.generated.ts`)
  - `node web/scripts/gen-mobile-features.mjs`
  - `node web/scripts/gen-mobile-links.mjs`
  - `cd web && npm run sync:app-links`

  Commit message: `chore: regenerate clients, copy, switches and links`. Do not regenerate nightly data.
- [ ] **Step 2: Run each gate and record its exit code** in `integration.md`. Every exit must be 0; read each one directly, never through a pipe.
  - `cd api && go vet ./... && go test -race -p 1 ./...` (on the Windows box per memory if the laptop is loaded: `tools/remote-test.sh`)
  - `cd sim && go vet ./... && go test ./...`
  - `cd companion && go vet -tags "$HEADLESS_TAGS" ./... && go test -tags "$HEADLESS_TAGS" ./... -race && node --test ui/format.test.js ui/copy.test.js`
  - `cd data && uv run ruff check . && uv run pytest -q`
  - `uv run --project data pytest -q tools/coach/test_persona_starter.py`
  - `bash tools/tests/test_activation.sh && bash tools/tests/test_prod_smoke.sh && bash tools/tests/test_land.sh && bash tools/tests/test_bis_land.sh && node --test tools/tests/test_carry_raid_builds.mjs`
  - `shellcheck tools/*.sh tools/tests/*.sh && actionlint`
  - `cd addon && luacheck ForeverSixty tests && busted --output=TAP && luac -p ForeverSixty/*.lua ForeverSixty/surfaces/*.lua ForeverSixtyInbox/*.lua`
  - `cd web && npm test && npm run check && npm run lint && npm run build`
  - `cd web && npx playwright test` (the full suite; or `web.yml` with `full=true` per memory)
  - `cd web && npx vitest run src/lib/mobile`
  - `cd apps/android && ./gradlew --continue test :app:verifyRoborazziDebug lint assembleDebug`
  - `make -C apps/ios test` (or `ios.yml` dispatch on `rf/integ`)
  - `node tools/slop/scan.mjs`
  - P3 over the whole tree. Every hit must be justified in a lane report.
- [ ] **Step 3: Fix** any failure on `rf/integ`, commit `fix(raid-first): <what>`, and rerun that gate.

### Task C5: Captures and the persona gate

- [ ] **Step 1: Capture** into `design/reviews/2026-12-10-raid-first/<surface>/`:
  - **web**: `/`, `/bis`, `/bis/warrior/fury`, `/bis/warrior/fury/pre-raid`, `/bis/hunter/survival`, `/sim` (signed out and with a character), `/tiers`, `/character/<level 60>`, `/character/<level 45>`, a guild page, a report, `/404`. Widths 360, 390, 1024, 1440, 1920 and 2000;
  - **addon**: Gear, Me (with the copy box), Guild and Officer tabs, and the hub tab strip, through `addon/tools/render`;
  - **companion**: the status page with "Check now";
  - **iOS and Android**: Home (level 60 and level 45), Gear with Tiers, Activity with What changed, the menu, Search, Character;
  - **Discord**: `/bis` output.
- [ ] **Step 2: Run the gate.** Dispatch ux-designer, wow-player, ai-slop-reviewer and info-density-reviewer on every surface; guild-officer-reviewer on the guild page, officer tab and Discord; brand-consistency-reviewer on addon, companion, iOS, Android and Discord, side by side with the matching web page. Each writes `verdict-<persona>.md` ending `SHIP` or `HOLD`. Ruling 11's placement of Tiers and What changed is judged here.
- [ ] **Step 3: Fix and re-gate.** Fix each MUST on `rf/integ` and re-gate as `verdict-<persona>-r2.md`. Continue only when every verdict says SHIP. Record the final table in `design/reviews/2026-12-10-raid-first/final-gate.md`.
- [ ] **Step 4: Commit** `docs(raid-first): persona gate SHIP`.

### Task C6: One push, then production checks

- [ ] **Step 1: Land.** `git fetch origin && git merge origin/main`, rerun any gate whose inputs moved, then `git push origin HEAD:land/1` and `tools/land.sh land/1; echo "exit=$?"`.
  - Exit 0 means landed.
  - Exit 2 means main moved: merge `origin/main`, push `land/2`, rerun.
  - Exit 1 means a check failed: fix and push the next land branch.
- [ ] **Step 2: Verify production.**
  - The API deploy applied `0122`: `/healthz` is 200, and the API log shows migration 0122.
  - `bash tools/prod-smoke.sh; echo "exit=$?"` → `exit=0` (the redirect rows of Task S7).
- [ ] **Step 3: Production writes for the hard cut.**
  - Drop `guides`, `planner`, `talents` and `guide_tiers` from the deployed `APP_FEATURES` value (`docs/runbooks/launch-day.md:158`).
  - Re-register the Discord slash commands so `/bis` loses its level choices (the bot's existing registration command).
- [ ] **Step 4: Re-rank.** Run `gh workflow run bis.yml -f force=true`; the new inputs hash forces a full `raid-bis` re-rank. Wait for its bot commit of the regenerated `bis/*`, `addon-data.json` and `Data.lua` on main.

### Task C7: Releases (no owner approval needed)

- [ ] **Step 1: Addon.**
  - Wait until the Task C6 Step 4 bot commit is on main. `addon-release.yml` reruns `pipeline addon-data --check` and needs the regenerated `Data.lua` with `raidBuilds`.
  - Then `git tag addon-v2.1.0 <that sha> && git push origin addon-v2.1.0; echo "exit=$?"`.
  - Watch `addon-release.yml` to success.
- [ ] **Step 2: Companion.** The landing push touched `companion/`, so `companion.yml` auto-releases the next patch. For a minor release, tag `companion-v0.3.0` on the landed sha instead. Watch it to success.
- [ ] **Step 3: Apps.**
  - Add player-facing lines under `## Unreleased` in `apps/CHANGELOG.md` (no em dashes), commit and push them through `land.sh`.
  - Then `gh workflow run apps-release.yml -f bump=minor -f execute=true` (TestFlight and the Play internal track).
  - Watch it to success.
- [ ] **Step 4: Prune.** Remove `rf/integ` and any remaining lane worktrees and branches: `~/.claude/scripts/prune-merged-worktrees.sh`.
- [ ] **Step 5: Report** to the coordinator: the landed sha, the migration result, the smoke exit, the three release versions, and the follow-ups from the SHOULD lists.
