# Raid first, Phase 0

Branch `raid-first/phase0`, rebased on `origin/main` c06531786. Plan: `docs/superpowers/plans/2026-12-10-raid-first.md`; rulings: `docs/superpowers/plans/2026-12-10-raid-first-ledger.md`.

## Task 0.13: what still reads guide markdown

`git grep -l "content/guides" -- ':!web/src/content/**' ':!docs/**' ':!design/**'` (the plan's `rg`, through git grep), plus the Go and Python readers that join the path in parts (`"content", "guides"`). Each line names the task that removes the reader.

### Deleted by a lane task

| Reader | Removed in |
|---|---|
| `web/src/content.config.ts` (the guides collection), `web/astro.config.mjs` (guides comment) | W1 |
| `web/src/lib/app-data/guide-content.ts` | W1 |
| `web/src/lib/guides/{first-paragraph.ts, build-tree, class-landing, gear-extras, guide-rotation, guide-tips, leveling-builds, rotation-lists, talent-cells}.test.ts` | W1 |
| `web/src/pages/guides/_spec.test.ts` | W1 |
| `web/src/lib/search/contract-fixtures.test.ts` | W6 |
| `sim/leveling/talents.go:150`, `sim/leveling/guide_why.go:28` (guide readers), `sim/leveling/talents_more_test.go` | S2 |

### Leveling-side readers removed in S1, S2, S3

| Reader | Removed in |
|---|---|
| `sim/cmd/raid-bis/raid_build_test.go:25`: the fixture still writes a guide, because the leveling pass reads `leveling.GuideBuildTalents` | S1 |
| `sim/request/ladder.go:1300` and the 28 `sim/request/testdata/ladder/*.golden.md` headers (the ladder's guide-build note) | S3 |
| `data/tests/test_addondata.py:295` `_guide_codes` (default builds checked against the guide's `build:`/`raidBuild:`) | S6 (the plan edits `test_addondata.py` and drops `defaultBuilds`) |

### Workflow and tool filters fixed in S7

| File | What |
|---|---|
| `.github/workflows/{api,data,sim,tools}.yml` | `web/src/content/guides/**` in a paths filter |
| `.github/workflows/web.yml:145` | runs `src/content/guides/_prose.test.ts` |
| `tools/revert_check.py:37`, `tools/tests/test_revert_check.py:24` | `web/src/content/guides` in `PROSE_ROOTS` (the prose revert guard) |

### Not readers (text that names the path)

| File | Why it stays |
|---|---|
| `data/curated/coach/{priest-holy,warrior-fury,warrior-protection}.md`, `api/internal/coach/testdata/persona/warrior-fury.md` | The hand-written personas' `sources:` front matter lists the guide they were written from. Nothing reads the guide through it. Lane K's persona pass rewrites the line, because changing it now moves the persona version hash. |
| `data/curated/apl/{druid-balance,warlock-demonology}.json` | `notes` prose that cites a guide. The plan keeps `notes` (S6). |
| `.superpowers/sdd/2026-10-28-warlock-sims/fix-report.md` | An old fix report. |

Nothing outside these lists reads guide markdown. The bis inputs hash (`tools/bis-inputs-hash.sh`), the client move (`tools/activate-build.sh`), the coach persona generator (`tools/coach`), coach F5 and the BiS stat priorities on the web no longer read it (Tasks 0.2, 0.4, 0.5, 0.6, 0.12).

## Task 0.14: the gate

Run on the Phase 0 head (Tasks 0.1 to 0.13, the web tasks 0.9 to 0.12 cherry-picked from `raid-first/phase0-web`), each as `cmd; echo "exit=$?"` with the output in a file, never through a pipe.

| Command | Exit | Result |
|---|---|---|
| `cd sim && go vet ./... && go test ./raidbuilds ./cmd/raid-bis ./cmd/dps-per-point ./request ./leveling` | 0 | all five packages ok (scratch `go.work`, see the ledger's gate ruling) |
| `cd api && go test -p 1 ./internal/coach/... ./internal/sims/...` (`TEST_DATABASE_URL` set) | 0 | coach ok, sims ok |
| `cd data && uv run pytest -q` | 1 | 2400 passed, 12 skipped, 31 failed, none from this branch: see below |
| `uv run --project data pytest -q --no-cov tools/coach/test_persona_starter.py` | 0 | 21 passed |
| `bash tools/tests/test_activation.sh` | 0 | ok 167 tests |
| `cd addon && luacheck ForeverSixty tests && busted` (`TZ=UTC`) | 0 | 0 warnings; 2366 ok |
| `cd web && npm test` | 0 | 855 files, 9736 tests passed |
| `cd web && npm run check` | 0 | 0 errors, 0 warnings |
| `cd web && npm run build` | 0 | every post-build check passed |

**The data failures are on `origin/main` too.** Phase 0 changed only comments under `data/`.
- 30 `test_bis_class_usable` cases read `data/builds/1.60.1.71346/equip-skills.json`. The 71346 data landing did not commit that file (`git ls-tree origin/main data/builds/1.60.1.71346/` has none).
- `test_build_stat_keys` finds `melee_crit` and `spell_crit` in `builds/1.60.1.70790/items/` with no web label.

Both are the nightly's data or the data lane's to fix. Phase 0 commits no regenerated data.

**`TZ=UTC` for the addon.** Two `guild_hub_tab_spec` cases format local clock times and fail in US Central on main as well. CI runs in UTC.
