# Dark ledger integration (2026-12-09)

Branch `dark-ledger-integ`, from `dark-ledger`. Local only: nothing pushed, `main` untouched.

## Merges, in order

1. `lane-account-rest` (field.css, dialogs, Select, the iron danger button, NoticeBox)
2. `lane-logs-guilds` (rankings in one column, report tables, guild heads)
3. `lane-guides-sim` (ReadingPanel, Toc, the panel ground, the chart theme, ControlBar compact labels from 1440)
4. `worktree-agent-a3add09cfc7aaf372` (home and BiS on the gilt PaperdollFrame; BiS island budget 94,200)
5. Cherry-pick of `c077f153a` only (as 428b67ff3): load.ts imports no generated data, so the e2e specs load again. The rest of `fix/e2e-parity` is left alone.

Every merge was clean: the lanes touched disjoint files. Where two lanes met on a shared primitive, both intents were kept and the pages re-checked:

- **Field well (account-rest) under the other lanes' forms.** Every text field is the inset `.ui-input` well; AddonPasteSave's test now asserts the well, not a bare `border`.
- **PaperdollFrame regions (home-bis) on the guide pages (guides-sim).** The guide's frame emits `plate`, `slots`, `paperdoll-centre`, `paperdoll-medallion`, `plate`; the guide region test and the plate count read them from one list.
- **ControlBar compact labels from 1440 (guides-sim) on BiS (home-bis).** Kept: BiS's bar takes the same compact labels; checked in the BiS captures at 1440 and 2576.
- **ArtBleed (home-bis) inside the shell gutter (logs-guilds, shell).** Its frame no longer adds `page-column`, which inset it twice.
- **PageHeader answer on a phone.** The creators, ratings and report figures hung right under a left title at 360; the answer now reads from the left.
- **enchantNames** takes `id` and `display` only, so the test rows type-check.

## Integration fixes after the merges

- Touch floor (owner ruling): interactive targets stay at least 44 px on a coarse pointer; a 40 px button reaches it with a padded hit area (`.ui-hit`, an invisible `::after`), and a field well is 44 px on touch. The specs measure the hit area (`support/short-controls.ts`: `hitBox`, `hitHeight`, `minTarget`, 44 on touch and 40 on a fine pointer).
- Anchors: the html scroll padding and every Section's own margin both cleared a bar, so `#you` landed 136 px down; the padding now clears the top bar and the gutter, and `--anchor-bar` adds a sticky control bar only on a page that has one.
- The sim's holding head keeps its own test ids (one `page-title`, one `sim-nav-tabs` per page).
- Rankings: the snapshot rows hold the loading reserve, so a failed read moves nothing.
- Discord bot: the notice box grew the can't-be-used state; its reserve and installed's are 248 / 238 from 768, still 10 apart.
- StatTable: a wide table is focusable (axe on the phone).
- Specs read the dark ledger from the page: nav width, top bar, gutter and stuck bar from tokens; `ui-enamel` for the primary; the gilt rail for a selection; the rim painted on the border box.
- Parity: the book-era gate is retired, see `design/parity.md`.

## Budget

BiS startup closure 93,665 bytes gzipped (fixture build): over the old 91,600, under the lane's 94,200, which stays. The closure is the paperdoll frame, the centre tooltip and BisSpecPage; no cheap win of 2 KB was found (the filter popover and its overlay are about 2 KB and would need a lazy button).

## Results

At 73d30a14c (the code head; later commits are captures and docs):

| Gate | Where | Exit | Result |
|---|---|---|---|
| vitest (`npm test`) | Windows box | 0 | 846 files, 9,661 tests passed |
| astro check | laptop | 0 | 0 errors, 0 warnings |
| lint | laptop | 0 | |
| format:check | laptop | 0 | after one prettier fix to `_spec.test.ts` |
| fixture build with island budgets | laptop | 0 | |
| `go test ./internal/site/...` | laptop | 0 | the only Go package the lanes touched |
| full Playwright suite, 12 workers | Windows box | 1 | 15 failed, 3,146 passed, 1,383 skipped (first integrated run: 326 failed) |
| the 4 specs behind 5 of those failures, re-run | Windows box | 0 | 89 passed |

The 15 failures:

- **Pre-existing, proved on origin/main** (1e46b5967 plus the e2e load fix, run on the box the same day), 10: `layout` one h1 on / (the signed-in sr-only h1 and the signed-out HomeBand h1 are both served) x2; `guild-week-one` zero logs x2; `sim-drops` dated source x2; `header-finished-sim` no line; `setup-states` returning visitor shift; `guild-follows-selector` looked-up guild; `nav-selector` /tiers answer.
- **Load flakes on the 12-worker run, green on a re-run** (box and laptop), 5: `book-guards` sim-result, `item-tooltip` x2, and two minute-rounding clocks (`sim-server-runs` "Started 2 minutes ago", `onboarding-second-screen` "3 minutes ago"). Not proved on main, so counted as ours until they flake there.

Every 44 px, `bg-primary`, `#you`, guild landing, Remove border, two `page-title`, StatTable axe and parity failure from the first run is fixed, or retired with the book-era parity gate.

## Captures

Every capture page at 1440 and 360 (first screen and full page), and /tiers, Home and BiS at 2576, in `integration/` (frame.json for 1440 and 360, frame-2576.json for 2576). Contact sheet: `~/Desktop/dark-ledger/site/index.html`.

## Round 2 (2026-12-10)

### Merges, in order

1. `worktree-agent-a598b45bcafe96398` (companion): clean.
2. `worktree-agent-afd329fb4856d8297` (addon), a7b9d7174: `color.ledger` rebuilt as one group (below).
3. `worktree-agent-a6443672c4c1e41e6` (Discord and API), c4d8e0a7a: kept the merged tokens.json, regenerated.
4. `worktree-agent-a8fe7f95dd28527bc` (apps): not merged yet, still in its last round.

### Decisions

- **One `color.ledger` group.** The addon's 31 tokens plus Discord's `chromeRim` and `embedMuted`; the companion's css names kept on `surfaceCanvas`, `surfaceChrome` and `ink1`. The three lanes agreed on every shared value. The companion's group-level `native: false` is dropped, so the apps and the Go brand packages get the whole group. `node design/tokens/build.mjs` regenerated every output.
- **Companion danger button is the web's iron** (d27d99438). The iron and danger-ink colours are new `color.ledger` tokens (`--iron-*`, `--danger-ink*`). The web's `--btn-iron-*` and the companion's `.btn.danger` both read them, so there is one source and no hex in the companion's styles.
- **Companion served-assets test** (b54250797) asks for the art where the ledger rebuild put it (`/art/book/*.webp`, `/art/ledger/frame-ornate.svg`).
- **Addon texture manifest: checked, not regenerated.** `generator.sha256` matches `shasum` of `gen-addon-icons.mjs`, and `--check` passes. A render on the Linux box reproduces 9 of the 12 ledger TGAs byte for byte. `buttons`, `controls` and `emblems` differ by rasterisation (no fonts are involved), so the lane's committed render stays. The laptop cannot render (its Chromium build is gone).
- **brand-consistency-reviewer.md is tracked** (479d6a96d), copied from the main checkout.
- **Raid answers** (ef4e919fd). The copy generator (`gen-mobile-copy.mjs`) left no diff. The web still hand-wrote In and Out; segments, roster heads, figures, comp columns, the band line (`you are Going as DPS`, `you answered Can't`) and the night sentences (`Answered Going as DPS.`) now read `shared.raid.answer.*`. The specs' copy tables are amended to match. The API's push, calendar and confirmation words and the apps' strings still say In/Out on this branch; the apps lane already moves them onto `server.json` and the shared answers, so they are left for its merge. A phone's segments now pad 6 px a side so the five answers fit 360 (755acccc4).
- **Discord attendance test** (e18e82a54) sets its guild's Chicago zone. The lane's `officerGuilds.GuildRaidTimezone` returns empty (UTC), which moved the dates a day.

### Results

| Gate | Where | Exit | Result |
|---|---|---|---|
| vitest (`npm test`) at ef4e919fd | box | 1 | 9,662 passed, 1 timeout (`_spec-fold`, 120 s with e2e and Go on the box at once); that file alone on the laptop: 0, 7 passed |
| astro check | laptop | 0 | 0 errors, 0 warnings |
| fixture build with budgets | laptop | 0 | BiS closure 93,665 (budget 94,200) |
| tokens test, rebuild | laptop | 0, 0 | 28 passed; rebuild leaves no diff |
| copy generator | laptop | 0 | no diff |
| busted, TZ=UTC | box | 0 | 2,332 passed |
| luacheck ForeverSixty tests (CI scope) | box | 0 | 0 warnings |
| Go, the 14 API packages the lanes touched | box | 1 | `TestAttendanceRules` (fixed in e18e82a54, package green on the laptop), `TestBudget` p95 under load (green alone on the box) |
| Go companion `-tags nogui` | laptop | 1 | the 4 failures that also fail on origin/main (two inbox tests, the swap wait, tray icons) |
| full Playwright, 12 workers, at ef4e919fd | box | 1 | 18 failed, 3,143 passed: the 11 pre-existing from round 1, 2 item-tooltip flakes, 4 that pass on a re-run (admin-links, sim-landing, header-account, guild-landing), and `guild-raid-spec-ask` 360 overflow from the answer words, fixed in 755acccc4 |
