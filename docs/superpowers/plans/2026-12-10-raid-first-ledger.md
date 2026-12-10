# Raid first: rulings ledger

Ambiguities in `2026-12-10-raid-first.md` decided by the lane that met them. Each entry: what, why, cost if wrong.

## Phase 0

- **Ruling: the Phase 0 branch is `raid-first/phase0`, not `rf/phase0`.** Why: the coordinator's brief names it. Every lane branches from `raid-first/phase0` where the plan says `rf/phase0`. Cost if wrong: a lane branching from a non-existent `rf/phase0` fails loudly at `git worktree add`; nothing silent.
- **Ruling (0.1): `raid-builds.json` was written before its pytest ran, so the pytest passed at once.** Why: the file is the data move itself, and the Go test (no package) supplied the red step. Cost if wrong: none; the tests check the file's shape, not its history.
- **Ruling (0.1): `raidbuilds` also errors on an unknown style (`TestUnknownStyleErrors`) and validates style builds on load.** Why: a style rank only exists on the build its entry names (the old `GuideStyleBuildTalents` contract). Cost if wrong: an extra error path nobody hits.
- **Ruling (0.2): `bis.yml`'s push paths filter is left as `sim/enginever/version.go`; only `sim.yml` gains `data/curated/raid-builds.json`.** Why: `bis.yml` never listed the guides either. A push-path entry there would start a full 28-spec ranking on every raid-build edit; a raid-build change reaches the nightly through `tools/bis-inputs-hash.sh`, which already hashes `data/curated`. Cost if wrong: a raid-build edit waits for the next nightly instead of ranking at once.
- **Ruling (0.2): `withPlaystyle` (style.go) never read the guide; the style build read lives in `loadPassTargets` (raid_build.go), which now calls `raidbuilds.StyleBuild`.** The guide race reader is renamed `loadRaidRaces(repoRoot, buildDir, spec)` and keeps its two-race and faction checks. `dps-per-point` gains `raidBuildDigits` so the raid read has a unit test. Cost if wrong: none; names only.
- **Ruling (gate): single-file pytest runs pass `--no-cov`.** Why: `data`'s pytest config fails any run under 80% total coverage, which a one-file run always is. The full `uv run pytest -q` in the gate keeps the coverage floor. Cost if wrong: none.
