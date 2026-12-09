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
