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
