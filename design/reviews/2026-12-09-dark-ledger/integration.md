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
4. `worktree-agent-a8fe7f95dd28527bc` (apps, round 6 SHIP), a9e8de65e. tokens.json was merged path by path against the merge base, because the textual merge repeated the `ledger` key. The lane's ledger extras, gradients, sizes, tier metals and removals were all taken. Only description wording conflicted, and the integrated wording was kept. `post_message.go` keeps the answer-only sign-up states, since nothing reads the lane's `Word`.

### Decisions

- **One `color.ledger` group.** The addon's 31 tokens plus Discord's `chromeRim` and `embedMuted`; the companion's css names kept on `surfaceCanvas`, `surfaceChrome` and `ink1`. The three lanes agreed on every shared value. The companion's group-level `native: false` is dropped, so the apps and the Go brand packages get the whole group. `node design/tokens/build.mjs` regenerated every output.
- **Companion danger button is the web's iron** (d27d99438). The iron and danger-ink colours are new `color.ledger` tokens (`--iron-*`, `--danger-ink*`). The web's `--btn-iron-*` and the companion's `.btn.danger` both read them, so there is one source and no hex in the companion's styles.
- **Companion served-assets test** (b54250797) asks for the art where the ledger rebuild put it (`/art/book/*.webp`, `/art/ledger/frame-ornate.svg`).
- **Addon texture manifest: checked, not regenerated.** `generator.sha256` matches `shasum` of `gen-addon-icons.mjs`, and `--check` passes. A render on the Linux box reproduces 9 of the 12 ledger TGAs byte for byte. `buttons`, `controls` and `emblems` differ by rasterisation (no fonts are involved), so the lane's committed render stays. The laptop cannot render (its Chromium build is gone).
- **brand-consistency-reviewer.md is tracked** (479d6a96d), copied from the main checkout.
- **Raid answers** (ef4e919fd). The copy generator (`gen-mobile-copy.mjs`) left no diff. The web still hand-wrote In and Out; segments, roster heads, figures, comp columns, the band line (`you are Going as DPS`, `you answered Can't`) and the night sentences (`Answered Going as DPS.`) now read `shared.raid.answer.*`. The specs' copy tables are amended to match. The API's push, calendar and confirmation words and the apps' strings still say In/Out on this branch; the apps lane already moves them onto `server.json` and the shared answers, so they are left for its merge. A phone's segments now pad 6 px a side so the five answers fit 360 (755acccc4).
- **Discord attendance test** (e18e82a54) sets its guild's Chicago zone. The lane's `officerGuilds.GuildRaidTimezone` returns empty (UTC), which moved the dates a day.
- **Role rule** (b4e356599). A role counts Going only, and its Late appear beside the count as `shared.raid.roleLate` ("1 late"). The web's comp grids (week board, Wednesday panel, Overview) and the Discord post's role headings ("Ranged · 2 · 1 late") now read that one key, the same one the apps read.
- **One answer line** (e1178647a). The new key `shared.raid.answered` is `{raid}: {answer}`. Discord's /raid now writes "Onyxia's Lair: Going · Zulmara as DPS", and its ten sentences became two templates; the spec row is amended. The push confirmation uses this key instead of its own copy of the line. The web top bar shows Going or Can't (it used to show "You're In" and "Can't come"), and its link is named with the line. The top bar fixtures now use the server's late-change words.
- **Icon generator vs apps vectors** (033f30e8f). `gen-ui-icons.mjs` owns `Brand.xcassets/Vectors` and wipes it on every run. The apps lane's hand-made `icon-*` and `gilt-corner` sets moved to `Brand.xcassets/Ledger`; the catalog has no namespaces, so their names do not change. `frame-corner`, which `gilt-corner` replaced, left the generator, along with its Android drawable and the lint waiver that only it used.
- **Android region files** were rendered on a Mac. The Linux parity job may need them rendered again there.
- Prettier on the companion lane's `gen-ui-icons.mjs` (e1657a5e7).

### Results

Final code head 033f30e8f (the apps merge and everything after it).

| Gate | Where | Exit | Result |
|---|---|---|---|
| vitest (`npm test`) | box | 0 | 846 files, 9,665 tests |
| astro check, lint, format:check | laptop | 0, 0, 0 | format after e1657a5e7 |
| fixture build with budgets | laptop | 0 | BiS closure 93,666 (budget 94,200) |
| tokens test; rebuild; copy generator | laptop | 0 | 28 passed; no diff; no diff |
| busted TZ=UTC + luacheck ForeverSixty tests | box | 0 | 2,332 passed, 0 warnings |
| Go, 16 API packages | box | 1 at e1178647a | only discordbot failed, on the spec segment fixed in 033f30e8f; re-run below |
| Go discordbot, guilds, notify at 033f30e8f | box | 0 | all three pass |
| Go companion `-tags nogui` | laptop | 1 | the same 4 failures as origin/main |
| full Playwright, 12 workers, at e1178647a | box | 1 | 16 failed, 3,145 passed. 10 also fail on main (round 1 list). The other 6 (topbar bell count, planner race, onboarding clock, guild-landing, item-tooltip x2) passed on a re-run at 033f30e8f: 80 passed, exit 0 |

## Round 3 (2026-12-10)

### Final gate fixes

- f273ab843: the addon's role lines and iOS `RaidFacts.coming` count Going only, with each role's late beside it (MUST 1, MUST 2).
- f9ad8640d: Discord's sign-up press confirms in the shared `{raid}: {answer}` line (MUST 3).
- df85a8767: the seven SHOULDs, plus one role parity fixture (`docs/contracts/fixtures/role-parity.json`) read by the web, Discord (notify), the addon payload (guilds) and both apps.
- 90c5e5807, 4c07f60ff: the companion relays each role's late; the addon writes it in brackets, as the web does.
- 93b94c1a5: five iOS suites read the branch's app fixtures (Gorvash 60, 906 and 894 DPS), as Android already did.

### Merges, in order

1. origin/main 47d7bb015 (log engine 0.6.1, metrics, roster crediting, companion copy), 759a504f2: clean; copy generator and token build left no diff.
2. `fix/quiet-close-after-encounter-end` 839cd97e6: clean. No engine bump.
3. `worktree-agent-a914efc2a6e1ca7f0` 2e5f69fa4 (realm-less placement, engine 0.6.2, no Forever realm names): no textual conflict. astro check then failed on two leftovers, fixed in f3e4be457: the `me` fixtures still set `realm`, and the realm guard test's path was untyped. Engine is 0.6.2.

### Pre-existing, proved on origin/main

- iOS: the 7 suites run on an origin/main archive with main's data. Push landings ("billing and seat events open the plan") and Reports store (`report_free_makesNoCoachCall`) fail the same way on main. BiS list, BiS model, Planner follow-ups, Talents model and two Activity rows tests were ours (stale fixtures) and are fixed in 93b94c1a5. Main also fails the Activity loot test, which the branch fixes.
- logs: `TestPresetsJSONMatchesRaidConsumes` fails on an origin/main archive with the same message.
- companion: the same 4 failures as main.
- `ReportRow.test.ts` arrived from main unformatted; prettier applied.

### Results

| Gate | Where | Exit | Result |
|---|---|---|---|
| iOS `make test` at 93b94c1a5 | laptop | 2 | 945 tests; only the 2 failures proved on main |
| Android `testDebugUnitTest` at df85a8767 | laptop | 0 | 1,174 tests |
| vitest at df85a8767 | box | 0 | full suite |
| Go API, 18 packages at df85a8767 | box | 1 | only `sheet` TestBudget (render p95 298 ms over 250 ms, a timing budget) |
| addon luacheck + busted at 7b38eafde | box | 0 | |
| go test -race logs fight, session; companion pipeline | laptop | 0, 0 | |
| logs engine at 71a9e2277 | laptop | 1 | only the presets test proved on main |
| vitest, realm branch files at 71a9e2277 | laptop | 0 | 78 files, 937 tests |
| astro check, lint, format:check, `npm run build` at f3e4be457 | laptop | 0, 0, 0, 0 | |
| go build api, companion, logs | laptop | 0 | |
| Go API, 11 packages at f3e4be457 (addon, auth, rankings, metrics, reports, copygen, guilds, notify, discordbot, contract, sheet) | box | 1 | all pass but `sheet` TestBudget |

**Open, ours: `sheet` TestBudget.** On the box the branch's sheet renders at p95 298 to 301 ms (PNG 1,376 KB) against main's 187 ms (637 KB) on the same box, so the 250 ms budget fails twice. On the laptop it passes at 114 ms (1,434 KB). 71% of the time is PNG encoding of the redesigned, textured sheet. `png.BestSpeed` pushes it to 1.58 MB, over the 1.5 MB cap, so it was not kept. api.yml measures this on a GitHub runner; it needs a real fix (lighter texture or a smaller encode) or an owner call on the budget.

Full Playwright was stopped by the coordinator's instruction. The six-persona re-review of the round 3 captures did not run.
