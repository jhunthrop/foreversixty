# The torn-page book: site-wide redesign implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every Forever Sixty surface (the web first, then the addon, the companion, the installers, the iOS and Android apps, the Discord bot, the store listings, and the favicon, app icons and OG cards) becomes the torn-page book: a parchment nav and top bar torn over a lamp-lit leather desk, content on lit leather pads, oxblood and gilt accents.

**Architecture:** Values change once in `design/tokens/tokens.json` (existing names keep their names and take new values; new names only for new things; retired names fail a grep guard). The book's layers (desk, paper, tear, gutter) are fixed, static CSS layers with zero JavaScript, painted from committed texture and tear assets that hydration never touches. Every page is rebuilt only from the shared primitives Phase 0 delivers; a page lane never writes a page-level override.

**Tech Stack:** Astro, Svelte 5 islands, CSS under `web/src/styles` and `web/src/components/ui`, the token generator `design/tokens/build.mjs`, Python (numpy, Pillow) art scripts under `design/mocks/web/torn-nav/`, vitest, Playwright, Lighthouse CI.

**Spec:** `design/specs/2026-12-08-book-redesign.md` (binding). Section numbers below (for example "spec 3.5") point into it. Supporting: `design/mocks/web/torn-nav/README.md` ("F-lit tokens"), the mock sources `lit_content.py`, `f_content.py`, `fixes.py`, `home_content.py`, `build.py`, `real_art.py`, the shots in `design/mocks/web/torn-nav/shots/review/`, the verdicts in `design/reviews/2026-12-08-book-redesign/`.

## Global Constraints

- Push to main directly, no PRs.
- Lanes never push. One integrator merges the lanes of a batch, runs the gates and pushes once per batch.
- Lanes run only their touched tests: `cd web && npx vitest run <touched test files>` and the targeted Playwright specs for touched pages (`npx playwright test tests/e2e/<spec>.ts --project=desktop` and `--project=mobile` where the page has a phone layout). No full local suites. CI runs everything through `web.yml`.
- Any `web/src` change runs `cd web && npm run build`; its postbuild (`check-island-size` and the other checks) must pass. Read the exit code directly (`npm run build; echo "exit=$?"`), never through a pipe; a push is gated on exit codes.
- Every visible surface ships only after persona gates on screenshots: ux-designer, wow-player, ai-slop-reviewer, info-density-reviewer; plus guild-officer-reviewer on guild surfaces; plus brand-consistency-reviewer on non-web surfaces. Captures at 360, 390, 1024, 1440, 1920 and 2000, plus the scrolled sticky-bar captures (600 px at 1440 and 390). Spec section 10 may narrow the persona set for a step; this plan uses the larger of the two.
- No em dashes in copy. No glows or pulses. Game icons are never retinted. Every faction name carries its crest (`FactionLabel`). Class colours keep the site values (shaman `#3f8fe0`).
- Only the deployed API migrates (no tool or lane runs a migration).
- Never commit nightly-generated data (`loot.json`, `bis/*.json`, `Data.lua`). Lanes read them; they do not regenerate them.
- Colour literals live only in the system layer (`web/src/styles/`, `web/src/components/ui/`); `styles/raw-colours.test.ts` already fails on a literal anywhere else.
- Copy is the spec's section 5, verbatim. Numbers render from data at build time; prose never quotes nightly numbers.
- Every max-width container centres at 1920 and 2000; a 1-up card row keeps card width.
- No slogan or tagline on any surface (owner 2026-12-08; `docs/tenets.md` tenet 14): the front door is "your character" signed in and "pick your class" signed out. "Play your class better" is removed everywhere it ships (Task 0.14) and a guard keeps it out.
- Hero, raid, social and Discord art are the existing images (owner 2026-12-08): `web/public/art/hero-1200.webp`/`hero-2400.webp` (the dusk road camp) for the Home card and band, `cave-800.webp`/`cave-1600.webp` for raid panels, `web/public/art/og-art.jpg` for OG and store feature graphics, `design/assets/art/discord-banner-*` for Discord. The generated plates (`hero-plate-source`, `raid-plate-source`, `social-plate-source`, `discord-banner-v5-source`) and the prompt 14 set are not used. They may get the optional warm grade of spec 2.6, decided in Task A3.1.
- One source of truth for every surface: colours, radii, type and spaces come from `design/tokens/tokens.json` through `node design/tokens/build.mjs`; icons from `design/assets/icons/ui` through `node web/scripts/gen-ui-icons.mjs` (web, companion, iOS and Android vectors) and `node web/scripts/gen-addon-icons.mjs` (addon TGAs); brand rasters (seal, app icon tile) through `web/scripts/brand-art.mjs`; shared words through `apps/shared/copy/*.json` and `node web/scripts/gen-mobile-copy.mjs`. No surface hand-copies a value; a surface that does today is moved onto its generator in its task group.
- Contrast: every class colour holds 4.5:1 as text on every surface it appears on (spec 2.4, 12); no class-coloured text within 32 px of a lit panel's top; class-coloured text on the desk only at 24 px and up.
- Lighthouse budgets in `web/lighthouserc.json` do not relax; island budgets in `web/scripts/check-island-size.mjs` do not rise (spec 7).

## Review Focus

1. **A slow or failed texture.** With `desk.webp`/`panel.webp`/`paper.webp` delayed 5 s or 404, every surface shows its flat colour and nothing moves; no text sits on an unpainted area. Test: Task 0.5 `book-shell.spec.ts` "textures throttled: no shift, flat colours".
2. **Short and narrow viewports.** A 1280 x 600 window and a 360 x 640 phone: the nav's doors scroll inside `.side`/the drawer while the tear, paper and gutter stay fixed; the drawer's guild card is still reachable. Test: Task 0.6 `nav.spec.ts` "short window: doors scroll, paper stays".
3. **A player with no character, no guild, or a guild at level 0.** Faction defaults to Alliance, the Boost button shows the empty ring (never an unearned seal), the nav card is absent, Home falls back to its signed-out picker without a shift. Tests: Task 0.7 "boost B level 0 and no guild", Task 0.10 `defaultFaction(null)`, Task A3.1 "no character".
4. **Long names and big counts.** A 12-character name with a long guild ("Boost Knights of the Silver Hand"), 100+ unread, a 6-digit DPS: no overflow, `99+`, ellipsis only where the spec allows (first column 140 px with `title`, the hero phone line's figures). Tests: Task 0.7 "badge 100 shows 99+", Task 0.7 "drawer card long guild name wraps", Task 0.11 "sticky first column ellipsises with title".
5. **Keyboard and forced colours.** Tab order reaches every door, the Boost button, the faction radiogroup (arrow keys select), rows (inset ring); under `forced-colors: active` the current door, own row and focus remain visible. Tests: Task 0.12 `book-modes.spec.ts`, Task 0.10 "faction toggle arrow keys".

---

## File structure

Created by this plan (modified files are named in each task):

| Path | Responsibility |
|---|---|
| `design/mocks/web/torn-nav/emit_tear.py` | Writes the three static tear SVGs from `build.py`'s `e_shapes` recipe, seed 1108 |
| `design/mocks/web/torn-nav/test_emit_tear.py` | pytest: tiling, sizes, determinism |
| `design/mocks/web/torn-nav/export_book.py` | One entry that runs `real_art.py`'s writers into `web/public/art/book/` |
| `tools/art/warm_grade.py` | The optional warm grade of the existing art (shadows toward umber, highlights untouched), writing candidates for the side-by-side decision |
| `web/public/art/book/*` | `paper.webp`, `fibre.webp`, `desk.webp`, `panel.webp`, `seal.webp`, `seal-256.webp`, `seal-flat.svg`, `tear-v.svg`, `tear-h.svg`, `tear-c.svg`, `slot-glyphs/<slot>.svg` |
| `web/src/styles/book.css` | Web-only composition: texture URL properties, `--desk-paint`, `--bookplate`, `--bookplate-gilt`, `--fleuron`, `.desk`, `.paper-*`, `.tear-*`, `.tear-gutter`, the texture fade |
| `web/src/styles/modes.css` | Spec 3.15: forced-colors, prefers-contrast, reduced motion, reduced transparency |
| `web/src/lib/ui/contrast.ts` | `contrastRatio`, `composite` for the contrast tables |
| `web/src/lib/ui/faction.ts` | `defaultFaction` |
| `web/src/components/ui/FactionLabel.svelte`, `FactionLabel.astro` | The one faction label |
| `web/src/components/tiers/SpecHero.astro`, `SpecHeroLine.astro` | The hero card and its phone line |
| `web/src/lib/tiers/hero-view.ts` | `heroView()` (standing, stats, boundary) |
| `web/src/styles/retired-tokens.test.ts` | Spec 2.5 grep gate |
| `web/src/lib/site/book-guards.test.ts` | Spec 12 static guards (3), (5) source side, (6) |
| `web/tests/e2e/book-guards.spec.ts` | Spec 12 rendered guards (2), (5), (7) |
| `web/tests/e2e/support/book-capture.ts` | The one capture helper every step uses |
| `web/tests/e2e/book-<step>-captures.spec.ts` | Per-step captures, skipped unless `BOOK_CAPTURE=1` |
| `design/reviews/2026-12-08-book-redesign/<step>/` | Captures and verdict files per step |
| `tools/art/spec_icons.py` | Blocked item 1: per-spec HD crest icons |

Deleted (spec 2.5, 3.2, 3.3): `web/src/components/ui/FrameCorners.svelte`, `BandArt`, `web/src/lib/ui/art-inline.ts` (its phone band), `FactionMark.astro` and `character/FactionCrest.svelte` (after call sites move), and in `web/public/art/`: `ground.webp`, `band-1200.webp`, `band-2400.webp`, `boost/*` (old teal set), `seal-88.webp`, `seal-128.webp`, `seal-disc-128.webp`, `seal-flat-small.svg`, `seal-flat-tiny-bold.svg`; `paperdoll-frame@1x.webp`, `paperdoll-frame@2x.webp` are replaced in place by the warm interim (Task 0.3). Kept: `hero-1200.webp`, `hero-2400.webp`, `cave-800.webp`, `cave-1600.webp`, `og-art.jpg` (owner 2026-12-08).

**Staged deletion.** Some retired files are still read by another surface's generator: `ground.webp`, `band-1200.webp` and `seal-flat-small.svg` by `web/scripts/gen-addon-icons.mjs`; `companion/ui/art/{ground,band-1200}.webp` and `apps/shared/brand/art/{ground,band}.jpg` written by `tools/art/build_art.py`; the band and veil tokens by `tools/art/dmg_background.py`. Phase 0 deletes a retired file only when `grep -rn <name> tools web/scripts design/listing design/community companion apps addon` finds no reader. The rest are deleted by the task group that stops reading them, which appends them to `RETIRED_ART` (Task 0.13).

## Shared procedures (referenced by every task)

**P1, lane verification.** `cd web && npx vitest run <the task's test files>`; the task's Playwright specs on `desktop` and, for phone layouts, `mobile`; then `npm run build; echo "exit=$?"` must print `exit=0`. If the touched URLs are in `web/lighthouserc.push.cjs`, run that shard: `LHCI_PUSH_SHARD=<n> npm run lhci:push` (exit 0).

**P2, captures.** `web/tests/e2e/support/book-capture.ts` (Task 0.13) exports:

```ts
export const BOOK_WIDTHS = [360, 390, 1024, 1440, 1920, 2000] as const;
export type BookState = 'default' | 'hover' | 'focus' | 'loading' | 'empty' | 'error';
export interface BookShot { step: string; name: string; path: string; width: (typeof BOOK_WIDTHS)[number];
  state?: BookState; scrolled?: number; prepare?: (page: Page) => Promise<void> }
export async function captureBook(page: Page, shot: BookShot): Promise<string>; // returns the PNG path
export async function captureSet(page: Page, base: Omit<BookShot, 'width'>): Promise<string[]>; // all six widths, plus scrolled 600 at 1440 and 390 when the page has a sticky bar
export async function sideBySide(mockPng: string, buildPng: string, out: string): Promise<void>;
```

It writes `design/reviews/2026-12-08-book-redesign/<step>/<name>-<width>[-<state>][-scrolled-600].png`. Run: `BOOK_CAPTURE=1 E2E_SKIP_BUILD=1 npx playwright test tests/e2e/book-<step>-captures.spec.ts --project=desktop --workers=4`.

**P3, persona gate.** Dispatch each required persona agent on the step's capture folder, the spec section, and the touched code (never on a diff alone). Each writes `design/reviews/2026-12-08-book-redesign/<step>/verdict-<persona>.md` ending in `SHIP` or `HOLD` with MUSTs. A HOLD is fixed in the lane and re-gated (`verdict-<persona>-r2.md`). The step ships only when every required persona says SHIP.

**P4, lane report.** The lane's final message lists: commits, test files run and their exit codes, build exit code, lhci shard result, capture folder, verdict file names, the worst measured contrast per class colour (spec 12), and anything moved to "Blocked items".

**P5, integrator landing (per batch).** Merge the batch's lanes in the listed order; `node design/tokens/build.mjs` if tokens changed; `node --test design/tokens/tokens.test.mjs`; run the union of the lanes' touched vitest files and Playwright specs; `npm run build; echo "exit=$?"`; `node tools/slop/scan.mjs` (no em dashes, exit 0). For batches that edit `Base.astro` or shared layouts (Batch 0), push to `book/batch-0`, run `gh workflow run web.yml --ref book/batch-0 -f full=true`, wait for green, then fast-forward `main` and `git push origin main`. Every other batch: `git push origin main` after the local gates exit 0. Prune merged worktrees (`~/.claude/scripts/prune-merged-worktrees.sh`).

## Lanes and batches

| Batch | Lanes (parallel within a batch) | Starts when | Integrator merge order |
|---|---|---|---|
| **0** | one lane: Phase 0, Tasks 0.1 to 0.15 (spec steps 0 and 1) | now | single lane |
| **A** | A1 tier list (step 2), A2 BiS (step 3), A3 Home (step 4) | Batch 0 on main | A1, A2, A3 (A2 and A3 render `SpecHero` that A1 only restyles in place) |
| **B1** | B1 guides (5), B2 sim (6), B3 planner (7), B4 rankings, logs, reports (8) | Batch A on main | B1, B3, B2, B4 |
| **B2** | B5 guild (9), B6 account, setup, support, connect (10), B7 legal, changelog, creators, 404 (11) | Batch A on main (may run beside B1 if the machine allows; at most 4 lanes at once) | B7, B6, B5 |
| **C wave 1** | C1 addon, C2 companion, C5 Discord bot, C7 favicon, app icons and OG | Batch A on main (spec: 12 to 16 after step 4); runs beside B | C7, C2, C1, C5 |
| **C wave 2** | C3 installers, C4 iOS and Android, C6 store listings | C wave 1 on main | C3, C4, C6 (C6's gallery shoots the shipped web, addon and apps); the last lane removes the `retiredWeb` tokens |
| **D** | Blocked items, each its own lane when unblocked | see "Blocked items" | as they arrive |

One deliberate move from the spec's step table: `SpecHero` is built in Phase 0 (Task 0.11), not in step 2, because spec 3.5 makes it one component shared by the tier list, BiS and Home, and spec 10 runs steps 2 to 4 in parallel. Step 2 still owns its tier-list placement and acceptance.

---

# Phase 0: the design-system lane (Batch 0)

Gate for the phase (spec 10, steps 0 and 1): ux-designer, wow-player, ai-slop-reviewer, info-density-reviewer on the acceptance sheet (`/design-sheet`) and the tier list, with the step-1 extra captures (Task 0.15).

### Task 0.1: Tokens (spec 2.1 to 2.4)

**Files:**
- Modify: `design/tokens/tokens.json`, `design/tokens/build.mjs`, `design/tokens/tokens.test.mjs`
- Regenerated: `web/src/styles/tokens.css`, `companion/ui/tokens.css`, `apps/ios/Shared/DesignTokens.swift`, the Android `Tokens.kt` and `colors_gen.xml`, `api/internal/brand/tokens_gen.go`, `companion/internal/brand/tokens_gen.go`, `addon/ForeverSixty/Tokens.lua`
- Create: `web/src/lib/ui/contrast.ts`, `web/src/lib/ui/contrast.test.ts`, `web/src/styles/book-tokens.test.ts`

**Interfaces:**
- Produces: every CSS custom property in spec 2.1 to 2.4 except the web-only composition in Task 0.5 (`--desk-tile`, `--paper-tile`, `--paper-fibre`, `--panel-tile`, `--desk-paint`, `--bookplate`, `--bookplate-gilt`, `--fleuron`). `contrastRatio(fg: string, bg: string): number` (WCAG 2.x relative luminance, accepts `#rrggbb`); `composite(over: string /* rgb(r g b / a) */, under: string): string` (returns `#rrggbb`).
- New `$extensions.gg.foreversixty.retiredWeb: true`: `build.mjs` leaves the token out of `web/src/styles/tokens.css` only; every other output keeps it until its surface lane (Batch C) re-points it. This stages the retirement across surfaces that still compile against the native names (`FSColor.teal` in `apps/ios`, `C.forever.teal` in `Theme.lua`, `--color-teal` in `companion/ui/styles.css`).

Values (copy exactly; "kept" names take new values):

| Group | CSS name: value |
|---|---|
| Desk | `--color-desk: #1a120c`; `--desk-wash: rgb(10 6 4 / .8)`; `--desk-tile-size: 384px`; `--desk-lamp: radial-gradient(ellipse 70% 80% at 24% 0%, rgb(255 186 118 / .15), rgb(255 170 100 / .06) 45%, transparent 80%)`; `--desk-falloff: radial-gradient(ellipse 130% 120% at 35% 20%, transparent 50%, rgb(0 0 0 / .55) 100%)`; `--paper-shade: drop-shadow(2px 3px 11px rgb(8 4 2 / .6))`; `--paper-glow: drop-shadow(0 0 44px rgb(230 192 138 / .14))`; `--tear-gutter: 16px` |
| Paper | `--color-paper: #ebe1cb`; `--color-paper-fringe: #f7f1e3`; `--color-ink: #24180e`; `--color-ink-muted: #5e4a36`; `--color-ink-rule: rgb(70 48 26 / .24)`; `--color-ink-hover: rgb(90 60 25 / .08)`; `--color-ink-field: rgb(90 60 25 / .07)`; `--color-ink-field-edge: rgb(70 48 26 / .38)`; `--shadow-ink-field: inset 0 1px 2px rgb(60 40 20 / .28)`; `--color-on-paper-oxblood: #7b2219` |
| Panels | `--color-raised: #2b1d13`; `--panel-tile-size: 384px`; `--panel-lit: linear-gradient(rgb(255 226 184 / .1), transparent 44px)`; `--color-panel-edge: rgb(216 178 90 / .42)`; `--color-panel-ink: #050302`; `--shadow-panel` (spec 2.3, six layers verbatim); `--radius-plate: 9px`; `--radius-field: 3px`; `--color-groove: rgb(0 0 0 / .55)`; `--color-groove-hi: rgb(255 226 180 / .16)`; `--color-line-soft: rgb(0 0 0 / .32)`; `--color-row-rule-hi: rgb(255 226 180 / .045)`; `--color-row-even: rgb(255 226 180 / .022)`; `--color-row-hover: rgb(255 226 180 / .025)`; `--color-hover: #38291d`; `--color-pressed: #1f150e`; `--color-bg: #110a05` |
| Text, marks | `--color-text: #efe9e0`; `--color-muted`, `--color-muted-card`, `--color-muted-ground`: `#cfc5b6`; `--color-label: #d0c5b4`; `--color-gap: #d8cebf`; `--color-figure: #fffaf0`; `--color-gilt: #d8b25a`; `--color-primary: #9e2a1e`; `--color-primary-edge: #5e1710`; `--color-primary-text: #f7eedb`; `--color-primary-hover: #b0321f`; `--color-primary-pressed: #7c2017`; `--color-secondary: rgb(0 0 0 / .18)`; `--color-secondary-edge: rgb(216 178 90 / .55)`; `--color-secondary-hover: rgb(255 226 180 / .06)`; `--color-here: #e0533c`; `--color-you-edge: #9e2a1e`; `--color-you-tint: rgb(216 140 90 / .035)`; `--shadow-selected-bar: inset 3px 0 0 #9e2a1e, inset 4px 0 0 rgb(224 83 60 / .7)`; `--shadow-selected-underline: inset 0 -3px 0 #e0533c`; `--color-tier-s: #d8b25a`; `--color-tier-a: #c4c8cc`; `--color-tier-b: #c38b55`; `--color-tier-c: #9a948c`; `--color-trough: #110a05`; `--shadow-trough: inset 0 1px 2px rgb(0 0 0 / .85), 0 1px 0 rgb(255 226 180 / .16)`; `--color-focus: #ffec71`; `--color-focus-ink: #24180e`; `--color-foot: #1a120c`; `--color-ribbon: #9e2a1e`; `--color-ribbon-text: #fbf3e2`; `--color-disabled-text: #8f8577`; `--color-scrim: rgb(10 6 4 / .72)`; `--color-scrim-drawer: rgb(10 6 4 / .5)`; `--shadow-sticky-col: 6px 0 8px -4px rgb(0 0 0 / .55)` |
| Unchanged | `--color-strong`, `--color-gold #ffec71`, `--color-gold-hover #f7b90a`, cream, class, quality, tooltip, faction, outcome, parse, school colours, fonts, type roles, `--shadow-overlay` |
| retiredWeb | `--color-band`, `--color-nav-bar`, `--color-navy`, `--color-night`, `--color-veil-band`, `--color-veil-night`, `--color-veil-cave`, `--color-teal`, `--color-teal-edge`, `--color-blue`, `--color-blue-edge`, `--color-rule`, `--color-rule-warm`, `--color-frame-line`, `--color-ground` (its value moves to `--color-desk`), `--color-accent`, `--color-selected`, `--color-selected-mark`, `--color-nav` |
| Layout | `--measure-reading: 70ch` |

- [ ] **Step 1: Write the failing tests.**
  `web/src/lib/ui/contrast.test.ts`: `it.each` over spec 12's table, each `expect(contrastRatio(fg, bg)).toBeCloseTo(ratio, 1)`: `#efe9e0`/`#2b1d13` 13.51; `#cfc5b6`/`#2b1d13` 9.56; `#ffec71`/`#2b1d13` 13.58; `#d8b25a`/`#2b1d13` 8.10; `#f7eedb`/`#9e2a1e` 6.49; `#24180e`/`#ebe1cb` 13.34; `#5e4a36`/`#ebe1cb` 6.44; `#7b2219`/`#ebe1cb` 7.75; `#ffffff`/`#9e2a1e` 7.49; `#fbf3e2`/`#9e2a1e` 6.78; `#e0533c`/`#2b1d13` 4.25; `#9e2a1e`/`#2b1d13` 2.18; `#3f8fe0`/`#2b1d13` 4.83; `#8788ee`/`#2b1d13` 5.27; `#3d94f0` 5.20; `#b866f5` 4.86; `#8c8c8c` 4.85. Plus `it('every class colour holds 4.5 on a hovered row and the own row')`: for each class in `CLASS_COLORS`, `contrastRatio(c, composite('rgb(255 226 180 / .025)', '#2b1d13')) >= 4.5` and the same over `composite('rgb(216 140 90 / .035)', '#2b1d13')`. Plus every chart series in spec 3.12 (class, outcome, gain/warn, faction text, parse text variants, school) `>= 4.5` on `#2b1d13`.
  `web/src/styles/book-tokens.test.ts`: parse `tokens.css`; `expect(prop('--color-desk')).toBe('#1a120c')` and the same for every row of the table above; `expect(css).not.toMatch(/--color-teal\b|--color-ground\b|--color-band\b/)`.
  `design/tokens/tokens.test.mjs`: `it('leaves retiredWeb tokens out of the web output only')`: `--color-teal` absent from `web/src/styles/tokens.css`, `teal` present in `DesignTokens.swift` and `Tokens.lua`.
- [ ] **Step 2: Run, expect FAIL.** `cd web && npx vitest run src/lib/ui/contrast.test.ts src/styles/book-tokens.test.ts`; `node --test design/tokens/tokens.test.mjs`.
- [ ] **Step 3: Implement.** Edit `tokens.json` (values above; `native: false` on web-only tokens such as `--desk-lamp`); add the `retiredWeb` skip to `build.mjs`'s CSS writer; implement `contrast.ts`; `node design/tokens/build.mjs`.
- [ ] **Step 4: Run, expect PASS** (same commands, plus `src/styles/raw-colours.test.ts`, `src/styles/tokens.test.ts`).
- [ ] **Step 5: Commit** `feat(design): book tokens, retired web tokens, contrast checks`.

### Task 0.2: Tear generator (spec 2.8)

**Files:**
- Create: `design/mocks/web/torn-nav/emit_tear.py`, `design/mocks/web/torn-nav/test_emit_tear.py`, `web/public/art/book/tear-v.svg`, `tear-h.svg`, `tear-c.svg`

**Interfaces:**
- Consumes: `build.py` `e_shapes` and the recipe `[(220, 2.2), (70, 2.0), (23, 1.6), (8, 1.1), (4, 0.6)]`, points every 3 px, seed 1108, fringe gap median 1.6 px.
- Produces: `emit(out_dir: Path, seed: int = 1108) -> list[Path]`; CLI `python3 emit_tear.py web/public/art/book`.

- [ ] **Step 1: Failing tests** (`test_emit_tear.py`): `test_vertical_tiles` (tear-v viewBox `0 0 24 2048`, first path point x equals last point x); `test_horizontal_tiles` (`0 0 2048 24`, first y equals last y); `test_corner_is_24` (`0 0 24 24`); `test_deterministic` (two runs into two temp dirs give byte-identical files); `test_paints_fringe_and_sheet` (fill `#f7f1e3` fringe and `#ebe1cb` sheet present, no `filter` element).
- [ ] **Step 2:** `python3 -m pytest design/mocks/web/torn-nav/test_emit_tear.py -q`, expect FAIL.
- [ ] **Step 3:** Implement `emit` by importing `e_shapes` (do not copy it); close each strip so it tiles.
- [ ] **Step 4:** Run, expect PASS; run the CLI into `web/public/art/book/`.
- [ ] **Step 5: Commit** `feat(design): static tear SVGs from the F-lit recipe`.

### Task 0.3: Texture, seal, glyph and doll exports, and the warm grade candidates (spec 2.6)

**Files:**
- Create: `design/mocks/web/torn-nav/export_book.py`, `tools/art/warm_grade.py`, `web/public/art/book/{paper,fibre,desk,panel,seal,seal-256}.webp`, `seal-flat.svg`, `slot-glyphs/<slot>.svg`, graded candidates under `design/reviews/2026-12-08-book-redesign/art-grade/` (never under `web/public` until Task A3.1 decides), `web/public/art/paperdoll-frame@{1x,2x}.webp` (warm interim from `doll_warm.py` with glyphs, replacing the old files in place)
- Create: `web/src/lib/ui/book-assets.test.ts`

**Interfaces:**
- Consumes: `real_art.py` (`write_tiles`, `write_fibre`, `cut_seal`, `write_glyph_frames`), `doll_warm.py`, `design/assets/icons/ui/trace.py` (flat seal and slot glyphs), sources in `design/assets/art/source/`.
- Produces: the files above, with means equal to the flat tokens. `warm_grade(src: Path, dst: Path, umber: str = '#342517', shadow_lift: float = 0.18, highlight_knee: float = 0.6) -> None`: blends luminance below the knee toward `umber` with a weight falling to 0 at the knee; pixels above the knee are byte-identical to the source; no geometry change. CLI: `python3 tools/art/warm_grade.py <src> <dst>`.

- [ ] **Step 1: Failing test** (`book-assets.test.ts`, reads with `sharp`): `paper.webp` 1024 x 1024; `desk.webp` and `panel.webp` 768 x 768; `fibre.webp` 512 x 64; `seal.webp` 176 x 176; `seal-256.webp` 256 x 256; the kept `hero-1200.webp`, `cave-800.webp` are at most 60,000 bytes and `hero-2400.webp`, `cave-1600.webp` at most 150,000 bytes (spec 2.6); mean colour of `paper.webp` within 3 per channel of `#ebe1cb`, `desk.webp` of `#342517`, `panel.webp` of `#2b1d13`; the five first-view textures sum under 160,000 bytes; `slot-glyphs/` holds one SVG per paperdoll slot in `lib/ui/paperdoll` slot list; `seal-flat.svg` has a `viewBox` and no raster `<image>`.
- [ ] **Step 2:** `cd web && npx vitest run src/lib/ui/book-assets.test.ts`, expect FAIL.
- [ ] **Step 3:** Write `export_book.py` (`python3 design/mocks/web/torn-nav/export_book.py web/public/art/book`) calling the existing writers; trace the flat seal and glyph sheet with `trace.py`. Write `warm_grade.py` with a pytest `tools/art/test_warm_grade.py` (`test_highlights_untouched`: every source pixel with luminance above the knee is equal in the output; `test_shadows_warm`: the mean of the darkest decile moves toward `#342517` in hue and does not darken; `test_same_size`). Run it on `hero-1200/2400.webp`, `cave-800/1600.webp`, `og-art.jpg` and `design/assets/art/discord-banner-*.jpg` into the review folder.
- [ ] **Step 4:** Run, expect PASS. `node web/scripts/asset-budget.mjs` exit 0.
- [ ] **Step 5: Commit** `feat(design): book textures, seal, slot glyphs, grade candidates`.

### Task 0.4: Logo, favicon, app icon and boost seal files (spec 0, 3.6, 8 Favicon)

**Files:**
- Modify: `web/src/lib/ui/seal.ts`, `web/src/lib/support.ts`, `web/src/lib/ui/assets.ts` (delete `boostBadgeUrl`; callers use `supportBadgeSrc`), `web/scripts/brand-art.mjs` (the one raster source: painted seal from `lx-seal-v5-source.jpeg` via `tools/art/cut_seal.py`, flat seal from `lx-seal-flat-v5-source.jpeg` via `tools/art/flat_seal.py`, the square tile from `app-icon-v5-source.jpeg`), `tools/art/cut_seal.py`, `tools/art/flat_seal.py`
- Replace: `web/public/art/boost/*` with the v2 sets from `design/assets/brand/boost-v2/` (`boost-{n}-tiny-{32,40,48}.webp`, `boost-{n}-small-{32,40,48,64,80}.webp`, `boost-{n}-{96,128,256}.webp`), `web/public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png` (180), `seal-400.png` (the web's own icons; the app, companion, tray and store icons are rendered from the same `brand-art.mjs` in group C7)
- Test: `web/src/lib/support.test.ts`, `web/src/lib/ui/seal.test.ts`

**Interfaces:**
- Produces: `type SupportBadgeSize = 24 | 32 | 40 | 48 | 56 | 72 | 128`; `supportBadgeSrc(level: number, size: SupportBadgeSize): string | null`; `SEAL = { flat: '/art/book/seal-flat.svg', painted: '/art/book/seal.webp', painted256: '/art/book/seal-256.webp' }`; `sealFor(size: number): string`.

- [ ] **Step 1: Failing tests.** `support.test.ts`: `supportBadgeSrc(0, 40) === null`; `(2, 24)` ends `boost-2-tiny-48.webp`; `(1, 32)` ends `boost-1-small-64.webp`; `(3, 40)` ends `boost-3-small-80.webp`; `(3, 48)` ends `boost-3-96.webp`; `(2, 56)` ends `boost-2-128.webp`; `(2, 72)` and `(3, 128)` end `-256.webp` (the smallest file at least twice the CSS size); every returned path exists under `web/public`; `supportFrame` returns `plain, plain, framed, lead` for 0 to 3 (unchanged). `seal.test.ts`: `sealFor(16)` and `sealFor(24)` are the flat SVG; `sealFor(25)`, `(36)`, `(88)` are `seal.webp`; `sealFor(89)` is `seal-256.webp`.
- [ ] **Step 2:** `npx vitest run src/lib/support.test.ts src/lib/ui/seal.test.ts`, expect FAIL.
- [ ] **Step 3:** Copy the files; implement the pickers (tiny at 24 and below, small 25 to 47, growing 48 and up); move `boostBadgeUrl` callers (`grep -rn boostBadgeUrl web/src`) to `supportBadgeSrc`; re-point `brand-art.mjs` and the two seal tools at the v5 sources; regenerate favicon, touch icon and `seal-400.png` through them.
- [ ] **Step 4:** Run, expect PASS. `grep -rn "boostBadgeUrl\|seal-88\|seal-128\|seal-disc-128\|seal-flat-small\|seal-flat-tiny-bold" web/src` prints nothing.
- [ ] **Step 5: Commit** `feat(design): oxblood seal, v2 boost seals, favicon and app icons`.

### Task 0.5: Desk, paper, tear and gutter layers (spec 2.6 to 2.8)

**Files:**
- Create: `web/src/styles/book.css`, `web/tests/e2e/book-shell.spec.ts`
- Modify: `web/src/layouts/Base.astro` (preload, `.desk`, `.paper`, `data-tex` script, remove `artStyle(art, inlineArt(...))` and the `art` prop), `web/src/styles/shell.css` (z-order, `.side`/`.top` lose background and borders, print), `web/src/styles/global.css` (`body { isolation: isolate; background: var(--color-desk) }`), delete `web/src/lib/ui/art-inline.ts`; drop the `art` prop from every page passing it (`grep -rn " art=" web/src/pages web/src/layouts`)
- Test: `web/src/layouts/Base.test.ts` (create if absent; Astro container render)

**Interfaces:**
- Produces: classes `.desk`, `.paper`, `.paper-v`, `.paper-h`, `.tear-v`, `.tear-h`, `.tear-c`, `.tear-gutter`; CSS vars `--nav-w` (248px, 72px at 1024 to 1279, 0 below 1024), `--top-h: 56px`, `--tear: calc(var(--nav-w) + 2px)`; `html[data-tex="pending"|"ready"]`.
- `book.css` defines `--desk-tile: url(/art/book/desk.webp)`, `--paper-tile`, `--paper-fibre`, `--panel-tile`, `--desk-paint` (lamp, falloff, wash, tile, base in that order), `--bookplate`, `--bookplate-gilt`, `--fleuron` (copied verbatim from `f_content.BOOKPLATE_SVG`, `BOOKPLATE_PATH`, `FLEURON`; gilt variant adds the third stroke `rgb(216 178 90)` at .6).

- [ ] **Step 1: Failing tests.** `Base.test.ts`: exactly one `link[rel=preload][as=image]` and its `href` is `/art/book/paper.webp`; `body > :first-child` is `div.desk[aria-hidden=true]`; `<html data-tex="pending">`; no `style` attribute containing `--art-`; a `.paper` element with `.paper-v`, `.paper-h`, `.tear-v`, `.tear-h`, `.tear-c`, `.tear-gutter` children. `book-shell.spec.ts`: `"textures ready"` (`html[data-tex=ready]` within 3 s); `"textures throttled: no shift, flat colours"` (route `/art/book/{desk,panel}.webp` delayed 5 s; `layoutShiftSum(page)` from `support/layout-shift.ts` is 0; `.desk` computed `background-color` is `rgb(26, 18, 12)` before ready); `"desk is fixed, never background-attachment fixed"` (`.desk` `position` fixed, `height` equals `window.innerHeight` at load, no element has computed `background-attachment: fixed`); `"scroll keeps the frame"` at 1440 and 390 (after `scrollBy(0, 600)` the `.paper` and `.tear-v` bounding boxes equal their pre-scroll boxes); `"print hides the book"` (`emulateMedia({ media: 'print' })`, `.desk` and `.paper` `display: none`); `"scripting none shows tiles"` (JS disabled context, tile layer opacity 1).
- [ ] **Step 2:** Run `npx vitest run src/layouts/Base.test.ts` and `npx playwright test tests/e2e/book-shell.spec.ts --project=desktop --project=mobile`, expect FAIL.
- [ ] **Step 3:** Implement per spec 2.7 and 2.8 (fixed strips sized only from CSS variables; `.paper` carries `filter: var(--paper-shade) var(--paper-glow)` and is `position: fixed`; tile layers at opacity 0 while pending with a 200 ms transition, 0 ms under reduced motion; `@media (scripting: none)` opacity 1; the inline script `decode()`s desk and panel then sets `ready`; `.tear-gutter` paints `--desk-paint` at `100vw 100lvh`, offset `0 calc(-1 * var(--top-h))`).
- [ ] **Step 4:** Run, expect PASS; P1 build.
- [ ] **Step 5: Commit** `feat(web): the desk, the paper and the static tear`.

### Task 0.6: Paper nav, rail and nav guild card (spec 3.1 Nav)

**Files:**
- Modify: `web/src/components/shell/SideNav.astro`, `NavGuild.svelte`, `NavGuildPages.svelte`, `web/src/styles/nav.css`, `web/src/styles/shell.css`
- Test: `web/src/components/shell/SideNav.test.ts`, `NavGuild.test.ts`, `web/tests/e2e/nav.spec.ts`

**Interfaces:**
- Consumes: `sealFor(36)`, `supportBadgeSrc(level, 24)`, the SILK and FOLD stacks and row ribbon from `lit_content.py` (copied verbatim into `nav.css` as `.door[aria-current=page]::before/::after`).
- Produces: `.door-ribbon` drawn by CSS on the current door, running from 10 px left of the door to 16 px past `--tear`; `.btn-paper` (the paper secondary button, reused by Task 0.7's drawer card).

- [ ] **Step 1: Failing tests.** `SideNav.test.ts`: brand row holds `img[src="/art/book/seal.webp"][width=36][height=36]` and "Forever Sixty"; group heads "Logs" and "Guilds" have class `grp-h`; the current door has `aria-current="page"`; no element has an inline background. `NavGuild.test.ts`: for level 2 with 6 boosts and 10 needed for III, text "Level II", "6 boosts · 4 more for level III", the 24 px seal `boost-2-tiny-48.webp`, button text `Boost Culture` for guild "Culture"; loading renders `Skeleton` with height 120; no guild renders nothing; error renders nothing. `nav.spec.ts`: `"door states"` (hover fill `rgba(90, 60, 25, 0.08)`; keyboard focus `outline` `2px solid rgb(36, 24, 14)`, offset 2px; current door ribbon right edge at `nav-w + 2 + 16` px within 1 px); `"rail at 1100"` (labels hidden, tooltip shown on focus with ground `rgb(36, 24, 14)`, the ribbon still crosses the tear, guild card shows only the 24 px seal); `"short window: doors scroll, paper stays"` (1280 x 600: `.side` scrollHeight > clientHeight, after scrolling `.side` the `.tear-v` box is unchanged); `"signed out has no guild doors"`.
- [ ] **Step 2:** Run the three, expect FAIL.
- [ ] **Step 3:** Implement per spec 3.1 Nav and its state table (ink `--color-ink`, group heads 600 14/16 small caps `.07em`, `.grp-h::after` rule, door geometry unchanged, guild card 6 px radius on `--color-ink-hover` with `inset 0 0 0 1px var(--color-ink-rule)`, meter `--color-ink-rule` track and `--color-primary` fill).
- [ ] **Step 4:** Run, expect PASS. Side-by-side with `shots/review/f-lit-nav-ribbon-2x.png` and `f-lit-navcard-2x.png` at 2x (P2 `sideBySide`).
- [ ] **Step 5: Commit** `feat(web): paper nav with the silk ribbon`.

### Task 0.7: Top bar, Boost button B, badges, phone bar and drawer (spec 3.1 Top bar, Phone)

**Files:**
- Modify: `web/src/components/shell/TopBar.astro`, `TopBarTools.svelte`, `NavSheet.svelte`, `web/src/components/shell/topbar/*`, `web/src/lib/topbar/copy.ts`, `web/src/styles/shell.css`
- Regenerate: `cd web && node scripts/gen-ui-icons.mjs` (picks up the traced `bell.svg` and `envelope.svg`; writes `src/lib/ui/icons/bell.ts`, `envelope.ts`, `ui-icons.ts`, `companion/ui/icons.js`)
- Test: `web/src/lib/topbar/copy.test.ts`, `web/src/lib/ui/ui-icons.test.ts`, `web/tests/e2e/topbar.spec.ts`

**Interfaces:**
- Consumes: `supportBadgeSrc(level, 40)`, `.btn-paper` (Task 0.6), `lib/ui/focus-trap.ts`.
- Produces: `.tb-boost[data-boost=b]` (CSS copied from `f_content.py`), `.tb-pill`, `.drawer-scrim`; `pillText(n: number): string`; `countedName(label: string, n: number): string`.

- [ ] **Step 1: Failing tests.** `copy.test.ts`: `pillText(0) === ''`, `pillText(1) === '1'`, `pillText(99) === '99'`, `pillText(100) === '99+'`; `countedName('Notifications and messages', 4) === 'Notifications and messages, 4 unread'`; `countedName('Notifications', 3) === 'Notifications, 3 unread'`; `countedName('Messages', 1) === 'Messages, 1 unread'`; search placeholder `Search characters and guilds`; `Boosts did not load.`, `Notifications did not load.`, `Messages did not load.`, `Nothing new`, `No messages`. `ui-icons.test.ts` passes on the regenerated output. `topbar.spec.ts`: `"badges"` at 0, 1, 99, 100 unread (pill hidden at 0; height 16 px; min width 16 px; fill `rgb(158, 42, 30)`; centre within 1 px of the icon box's top-right corner); `"boost B level 0 and no guild"` (`.boost-ring` visible, no `img[src*="/art/boost/"]`); `"boost B levels I to III"` (seal `boost-{n}-small-80.webp` at 40 x 40, word colour `rgb(216, 178, 90)`, `clip-path` contains `calc(100% - 9px) 50%`); `"boost B loading and error"` (`aria-busy=true` and no numeral; error panel shows "Boosts did not load." and "Try again"); `"phone bar"` at 390 (Boost hidden; one bell; 1 message plus 3 notifications shows `4`, accessible name "Notifications and messages, 4 unread"; tapping opens tabs "Notifications" and "Messages"); `"drawer"` at 390 (opens at `min(86vw, 360px)`, scrim `rgba(10, 6, 4, 0.5)`, the bar is `inert`, Escape closes and focus returns to the menu button, the guild card's button reads `Boost Culture` at 40 px, reduced motion shows it without a transform transition); `"drawer card long guild name wraps"` (guild "Knights of the Silver Hand": button text wraps inside the card, no horizontal overflow).
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement per spec 3.1 (search on paper, 21 px icons in `--color-ink`, 40 x 40 buttons with `--color-ink-hover`, pill with a 2 px `--color-paper` ring, Boost B geometry and states, phone bar layout, drawer with `.tear-v` on its right edge and the pinned guild card as a ribbon-weight row).
- [ ] **Step 4:** Run, expect PASS. Side-by-side with `f-lit-topbar-b-2x.png`, `f-lit-phone-closed-390.png`, `f-lit-phone-open-390.png`.
- [ ] **Step 5: Commit** `feat(web): paper top bar, Boost B, drawer guild card`.

### Task 0.8: Leather header, control bar, gutter (spec 3.2)

**Files:**
- Modify: `web/src/components/ui/PageHeader.svelte`, `Band.svelte`, `band.css` (reduced to the wrapper), `ControlBar.svelte`, `ControlBar.astro`, `web/src/lib/ui/control-bar.ts`; delete `BandArt` and its imports
- Test: `web/src/lib/ui/control-bar.test.ts`, `web/src/components/ui/pages-primitives.test.ts`, `web/tests/e2e/page-frame.spec.ts`

**Interfaces:**
- Produces: `PageHeader` props unchanged except `art` removed; `ControlBar` named slots `start`, `centre`, `end` and `captions?: { centre?: string[] }` rendering "Level" and "Gear"; `.ui-rule-ornament` (groove pair with the 6 px diamond `rgb(232 205 150 / .55)`, aligned to the content column).

- [ ] **Step 1: Failing tests.** `pages-primitives.test.ts`: `PageHeader` renders no background, the title in `font-title` at 26/30 (class `text-title`), meta 13/20 muted, rejects an `art` prop at type level (`// @ts-expect-error`). `control-bar.test.ts`: `stickyTop()` returns `calc(var(--top-h) + var(--tear-gutter))`. `page-frame.spec.ts`: `"gutter"` (the first content element's top is `56 + 16` at 1440 and `56 + 12` at 390); `"stuck control bar stops under the gutter"` (BiS at 1440 scrolled 600: control bar top 72 px, its background-color `rgb(26, 18, 12)`); `"ornament aligns to the column"` at 1440, 1920, 2000 (rule left and right edges equal the first panel's within 1 px).
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement per spec 3.2.
- [ ] **Step 4:** Run, expect PASS.
- [ ] **Step 5: Commit** `feat(web): desk header, sticky control bar under the gutter`.

### Task 0.9: Panels, frames and the fleuron (spec 3.3)

**Files:**
- Modify: `web/src/components/ui/panel.css`, `Plate.svelte`, `Frame.svelte`, `Section.svelte`, `web/src/lib/ui/primitives.ts` (`frameClass`, `PLATE_SURFACE`); delete `FrameCorners.svelte` and `.ui-frame-corner`; delete the "restore muted on surfaces" rules in `panel.css` and `global.css`
- Test: `web/src/components/ui/primitives.test.ts`, `web/src/lib/support.test.ts`

**Interfaces:**
- Produces: `.ui-surface`, `.ui-framed`, `.ui-lead`, `.ui-surface-flat` (`data-surface="flat"`), `.ui-fleuron`; `Frame`/`Plate` props `frame?: 'plain' | 'framed' | 'lead'`, `ornate?: boolean`, `flat?: boolean`; `frameClass(frame: PanelFrame, opts?: { flat?: boolean }): string`.

- [ ] **Step 1: Failing tests.** `primitives.test.ts`: `frameClass('plain')` is `ui-surface`; `frameClass('framed')` contains `ui-surface ui-framed`; `frameClass('lead')` contains `ui-lead`; `frameClass('plain', { flat: true })` contains `ui-surface-flat`; `Frame` with `ornate` renders exactly one `.ui-fleuron`; no export named `FrameCorners` (`import.meta.glob` finds no `FrameCorners.svelte`).
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement per spec 3.3 (pad: 1 px `--color-panel-ink` border, radius 9 px, `var(--panel-lit), var(--panel-tile) 0 0 / 384px 384px, var(--color-raised)`, `--shadow-panel`, 14 px side padding; framed adds `--bookplate` inset 6 px; lead adds `--bookplate-gilt`; flat drops tile and lit gradient; a panel head is a 44 px band).
- [ ] **Step 4:** Run, expect PASS.
- [ ] **Step 5: Commit** `feat(web): leather pads with bookplate frames`.

### Task 0.10: FactionLabel, faction default, tabs, toggle, selects, buttons, forms (spec 3.4, 3.5 FactionLabel, 3.7, 3.8)

**Files:**
- Create: `web/src/components/ui/FactionLabel.svelte`, `FactionLabel.astro`, `web/src/lib/ui/faction.ts`, `faction.test.ts`
- Modify: `TabStrip.svelte`/`.astro`, `lib/ui/tabs.ts`, `Segmented.svelte`, `segmented.css`, `Select.svelte`/`.astro`, `select.css`, `SelectSheet.svelte`, `FilterPopover.svelte`, `Button.svelte`, `lib/ui/button.ts`, `ActionLink.svelte`, `CopyButton.svelte`, `Field.svelte`, `FormRow.svelte`, `SettingsRow.svelte`, `Switch.svelte`, `Checklist.svelte`, `CodeField.svelte`, `Disclosure.svelte`, `ConfirmButtons.svelte`; move every `FactionMark.astro` and `character/FactionCrest.svelte` call site (8 files) to `FactionLabel`, then delete both
- Test: `faction.test.ts`, `FactionLabel.test.ts`, `TabStrip.test.ts`, `Select.test.ts`, `Switch.test.ts`, `web/tests/e2e/ui-components.spec.ts`, `tab-strip.spec.ts`, `select.spec.ts`

**Interfaces:**
- Consumes: `factionOfRace(race)` (`lib/race-faction.ts`), `factionLogoSrc`/`factionMarkSrc` (`lib/faction-mark.ts`), `crest.css`.
- Produces: `defaultFaction(character: { race?: string | null } | null | undefined): Faction` (the character's faction, else `'alliance'`); `<FactionLabel faction size={14..28} name={true} heading={false} gap={8|6|5} />` (crest ring per `crest.css` in `--color-alliance-bar`/`--color-horde-bar`; name `--color-text`, or `--color-alliance`/`--color-horde` when `heading`; with `name={false}` it sets `aria-label` to the faction name); `Button` variants `'primary' | 'secondary' | 'paper'` with `loading`, `disabled` (`aria-disabled`, still focusable).

- [ ] **Step 1: Failing tests.** `faction.test.ts`: `defaultFaction({ race: 'Night Elf' }) === 'alliance'`, `({ race: 'Tauren' }) === 'horde'`, `(null) === 'alliance'`, `({ race: null }) === 'alliance'`. `FactionLabel.test.ts`: renders the crest `img` and the text "Horde"; `name={false}` has `aria-label="Horde"`; size clamps to 14..28. `TabStrip.test.ts`: current tab has `aria-selected="true"` and class carrying `--shadow-selected-underline`. `Switch.test.ts`: on state track `--color-primary`, knob `--color-gilt`. `ui-components.spec.ts`: `"button states"` (primary default fill `rgb(158, 42, 30)`, hover `rgb(176, 50, 31)`, focus ring `2px solid rgb(255, 236, 113)` offset 2px, active `rgb(124, 32, 23)`, loading holds width within 0.5 px and sets `aria-busy`; secondary edge `rgba(216, 178, 90, 0.55)`, text `rgb(255, 236, 113)`; disabled text `rgb(143, 133, 119)`); `"field states"` (trough fill `rgb(17, 10, 5)`, error edge `rgb(240, 115, 107)` with `aria-invalid`); `"faction toggle arrow keys"` (ArrowRight moves focus and checks Horde; checked option has the 3 px `rgb(224, 83, 60)` underline, not a filled pill; each option contains a `.ui-faction-label`); `"faction follows the character"` (stub `/v1/me` with a Tauren: the toggle opens on Horde). `select.spec.ts`: trigger has no gilt edge, open list option hover `rgba(255, 226, 180, 0.06)`, selected option 3 px `--color-here` left edge. `tab-strip.spec.ts`: `"role tabs never collapse at 360"` (Damage, Tanks, Healers all visible).
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement per spec 3.4, 3.7, 3.8 and the 3.0 state table.
- [ ] **Step 4:** Run, expect PASS. `grep -rn "FactionMark\|FactionCrest" web/src` prints nothing.
- [ ] **Step 5: Commit** `feat(web): FactionLabel, faction default, book controls`.

### Task 0.11: Rows, tables, tier letters, bars and the hero card (spec 3.5, 3.9)

**Files:**
- Create: `web/src/components/tiers/SpecHero.astro`, `SpecHeroLine.astro`, `web/src/lib/tiers/hero-view.ts`, `hero-view.test.ts`
- Modify: `RankRow.svelte`, `RankList.svelte`, `RankGroup.svelte`, `rank-list.css`, `row.css`, `Row.svelte`, `RowGrid.svelte`, `StatTable.svelte`, `stat-table.css`, `ColumnHeads.svelte`, `Spark.svelte`, `Figure.svelte`, `lib/scroll-fade.ts` (adds the `is-scrolled` class used by the sticky column); `TierSpecCard.astro` becomes a thin wrapper over `SpecHero` (or is deleted if no other caller)
- Test: `rank-list.test.ts`, `stat-table.test.ts`, `StatTable.test.ts`, `hero-view.test.ts`, `web/tests/e2e/row-bands.spec.ts`

**Interfaces:**
- Consumes: `FactionLabel`, `Crest.astro`, `supportBadgeSrc`, tier data (`lib/tiers/tier-list.ts`, `tier-card.ts`).
- Produces: `heroView(input: { spec: Spec; rank: number; of: number; faction: Faction; dps: number; leader: { spec: Spec; dps: number }; tiers: readonly { letter: string; minDps: number }[] }): HeroView` where `HeroView = { name: string; tierLetter: string; standing: string /* "#2 of 20" */; gapPct: string /* "−4.3%" */; gapDps: string; leaderName: string; boundary: string | null /* "{n} DPS to {letter}" */; phoneLine: string /* "#2 · 1,053.1 DPS · −4.3%" */ }`. `<SpecHero view background={'art' | 'pad'} nameSize={'home' | 'page'} bisHref guideHref />` (ornate, bookplate rule, crest 72, name 28/32 home or 24/28 page in the left 52%, standing line with a 28 px tier plate, three stats, primary "Best in slot" and secondary "Guide"); `<SpecHeroLine view href />` (40 px, below 640). Rank row props add `own?: boolean`, `marked?: boolean`, `rowClass: ClassSlug` (sets `--row-class`).

- [ ] **Step 1: Failing tests.** `hero-view.test.ts`: for rank 2 of 20, dps 1053.1, leader 1100.4, tiers S 1080 / A 1000: `standing === '#2 of 20'`, `gapPct === '−4.3%'` (U+2212), `boundary === '26.9 DPS to S'`, `phoneLine === '#2 · 1,053.1 DPS · −4.3%'`; rank 1 gives `boundary === null` and gap `0.0%`; a 6-digit DPS formats with separators. `rank-list.test.ts`: own row has `aria-current="true"`, a visually hidden "You", and no even-row class; a marked row carries the `--color-here` edge only; column heads at 12/16. `StatTable.test.ts`: first column `position: sticky` with opaque `--color-raised`, max width 140 px, cell `title` equals the full name. `row-bands.spec.ts`: `"row hover"` (background `rgba(255, 226, 180, 0.025)` and a 3 px left edge in the row's class colour); `"row focus"` (outline offset `-2px`, inner link outline 0); `"own row"` (box-shadow equals `--shadow-selected-bar`); `"sticky first column ellipsises with title"` at 360 (scroll the table 200 px: first column stays at x of the panel, shadow class present); `"bar is aria-hidden"`; `"phone drops the bar"` at 390.
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement per spec 2.9, 3.5, 3.9 (row 49 px, 56 px phone; tier plate 46 px with 32 px Marcellus, 36/22 on phone; trough bar 10 px; group heads with a 3 px metal edge and 7% tint; hero veil `linear-gradient(90deg, rgb(18 12 8 / .94) 0, rgb(18 12 8 / .86) 52%, rgb(18 12 8 / .62) 100%), var(--hero-art) center 40% / cover no-repeat, #2b1d13`; `--hero-art` is the existing `hero-1200.webp` below 640 and `hero-2400.webp` above, through `image-set`, lazy, decoded before it fades in; `--raid-art` the same with `cave-800/1600.webp`). Spec icon slot: render the class crest now; Blocked item 1 swaps the source.
- [ ] **Step 4:** Run, expect PASS.
- [ ] **Step 5: Commit** `feat(web): book rows, tables, tier plates, SpecHero`.

### Task 0.12: Overlays, tags, seals components, modes (spec 3.6, 3.10, 3.15)

**Files:**
- Create: `web/src/styles/modes.css`, `web/tests/e2e/book-modes.spec.ts`
- Modify: `Tag.svelte`, `Chips.svelte`, `chips.css`, `SupporterChip.svelte`, `GuildMark.svelte`, `components/support/*`, `BarPopover.svelte`, `bar-popover.css`, `Overlay.svelte`, `overlay.css`, `ConfirmDialog.svelte`, `Sheet.svelte`, `UiSheet.svelte`, `EmptyState.svelte`, `LoadError.svelte`, `Skeleton.svelte`; tooltips (`ItemTooltip.svelte`, `GameTooltip.svelte`) only lose any leather/paper they inherited; remove `ui-countdown-pulse` (`Countdown.svelte`) and `server-run-pulse` (`sim/ServerRunRow.svelte`), replacing each with its static state
- Test: `Tag.test.ts`, `Sheet.test.ts`, `book-modes.spec.ts`, `item-tooltip.spec.ts`

**Interfaces:**
- Produces: `<Tag kind>` 12/18 600 muted on `rgb(0 0 0 / .25)`; `<SupportSeal level size: SupportBadgeSize label />` (the one seal renderer, `alt`/`aria-label` "Level II"; never below 24); popovers as plain panels 8 px below the tear; modal scrim `--color-scrim`; `LoadError` with `message` and a secondary "Try again".

- [ ] **Step 1: Failing tests.** `Tag.test.ts`: never renders an `<a>`, text colour token `--color-muted`. `book-modes.spec.ts`: `"forced colors"` (`emulateMedia({ forcedColors: 'active' })`: `.desk`, `.paper` `display: none`; current door background is the system Highlight; own row `border-left-width` 3px; focus outline visible); `"prefers contrast more"` (tile layers `background-image: none`, `--color-muted` resolves to `#efe9e0`); `"reduced motion"` (drawer has no transform transition, skeleton shimmer `animation-name: none`); `"reduced transparency"` (modal scrim `rgba(10, 6, 4, 0.92)`). `item-tooltip.spec.ts`: tooltip ground `rgb(6, 9, 20)` and border `rgb(139, 143, 156)` unchanged.
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement per spec 3.6, 3.10, 3.15 (`modes.css` imported once by `Base.astro`).
- [ ] **Step 4:** Run, expect PASS.
- [ ] **Step 5: Commit** `feat(web): book overlays, tags, seals, accessibility modes`.

### Task 0.13: Guards and the capture helper (spec 2.5, 12 Guards)

**Files:**
- Create: `web/src/styles/retired-tokens.test.ts`, `web/src/lib/site/book-guards.test.ts`, `web/tests/e2e/book-guards.spec.ts`, `web/tests/e2e/support/book-capture.ts` (P2)
- Modify: `tools/slop/sources.txt` if a new copy source needs scanning

**Interfaces:**
- Produces: `RETIRED_TOKENS: readonly string[]` (spec 2.5 list plus `--art-ground`, `--art-band`, `--art-band-phone`, `--art-hero`, `--art-cave`, `--band-`), `GUARDED_ROOTS: readonly string[] = ['web/src']` (Batch C lanes append `companion/ui`, `addon`, `apps`; the last to land empties `retiredWeb` in tokens.json), `RETIRED_ART: readonly string[]` (the deleted `web/public/art` files); `BOOK_PAGES: readonly string[]` (every page path in the fixture build, from `support/pages-page.ts`).

- [ ] **Step 1: Write the guards.** `retired-tokens.test.ts`: no file under `GUARDED_ROOTS` contains `var(--color-teal)` etc. (match `--name\b`); none of `RETIRED_ART` exists. `book-guards.test.ts`: (3) no `@keyframes` used with `infinite` that animates `opacity` or `box-shadow` outside `skeleton.css`; (5) no `SupportSeal`/`supportBadgeSrc` call with a size literal below 24; (6) no `background-attachment: fixed` under `web/src`. `book-guards.spec.ts`, per page in `BOOK_PAGES` at 1440: (2) every element whose own text is exactly `Alliance` or `Horde` is inside `.ui-faction-label`; (5) every `img[src*="/art/boost/"]` renders at least 24 CSS px wide; (7) `document.querySelectorAll('.ui-fleuron').length <= 1`. (4) em dashes stay with `tools/slop/scan.mjs`.
- [ ] **Step 2:** Run `npx vitest run src/styles/retired-tokens.test.ts src/lib/site/book-guards.test.ts` and `npx playwright test tests/e2e/book-guards.spec.ts --project=desktop`. Fix every hit in place (they are Phase 0 work left over), then expect PASS.
- [ ] **Step 3: Commit** `test(web): book guards and capture helper`.

### Task 0.14: No slogan anywhere (tenet 14, owner 2026-12-08)

**Files:**
- Modify: `web/src/lib/seo.ts` (`HOME_TITLE`, `HOME_DESCRIPTION`), `apps/shared/copy/shared.json` (`shared.home.signedOutTitle` becomes `Pick your spec`, the spec 5 band title), `apps/shared/copy/en.json` (`signin.line` removed; the apps' sign-in screen shows no line, Task C4 checks its layout), regenerated by `node web/scripts/gen-mobile-copy.mjs` (`web/src/lib/copy/shared/home.generated.ts` and the app catalogs), `web/src/components/Footer.test.ts` (keeps its negative assertion)
- Modify: `web/src/lib/site/book-guards.test.ts` (Task 0.13) with the slogan guard

**Interfaces:**
- Produces: `HOME_TITLE = \`${SITE_NAME} · Best in slot, talents, sims and logs for ${GAME_NAME}\``; `HOME_DESCRIPTION` = the existing first sentence only (`Best in slot gear, talent builds, a simulator, rankings and logs for ${GAME_NAME}.`). The URL and the canonical stay (SEO: keep URLs stable).

- [ ] **Step 1: Failing test.** In `book-guards.test.ts`: `it('ships no slogan')`: no file under `web/src`, `apps/shared/copy`, `apps/ios`, `apps/android`, `companion/ui`, `addon/ForeverSixty`, `design/listing` (excluding `gallery/` images), `design/community/discord` contains `/play your class better/i` (test files that assert its absence are excluded by matching `not.toContain`). Extend `web/src/lib/seo.test.ts` (create if absent): `HOME_TITLE` equals the string above.
- [ ] **Step 2:** Run, expect FAIL (seo.ts, shared.json, en.json, `design/listing/app-store/metadata.md`, `design/community/discord/plan.json`).
- [ ] **Step 3:** Fix the web and copy sources here; `design/listing/app-store/metadata.md` and `design/community/discord/plan.json` are fixed here too (copy-only lines; their surfaces are restyled in C6 and C5).
- [ ] **Step 4:** Run, expect PASS.
- [ ] **Step 5: Commit** `fix(copy): no slogan on any surface`.

### Task 0.15: Acceptance sheet, tier list proof, Phase 0 gate (spec 10 steps 0 and 1)

**Files:**
- Modify: `web/src/pages/design-sheet.astro` (every component in every 3.0 state: default, hover, focus, active, disabled, loading, empty, error; the frames plain, framed, lead, ornate; seals I to III at 24, 32, 40, 48, 128; FactionLabel at 14, 18, 28; the contrast table rendered from `contrast.ts`)
- Create: `web/tests/e2e/book-1-captures.spec.ts`

- [ ] **Step 1:** Write `book-1-captures.spec.ts` with `captureSet` for `/design-sheet` and `/tiers` at the six widths; the phone drawer open and closed; every nav state (hover, focus, current, rail); Boost B at levels 0, I, II, III; bell badges at 0, 1, 99, 100; forced-colors and prefers-contrast; `/tiers` scrolled 600 at 1440 and 390; side-by-sides with `f-lit-1440.png`, `f-lit-1920.png`, `f-lit-390.png`, `f-lit-1440-scrolled-600.png`, `f-lit-390-scrolled-600.png`. Also write the token table diff (`git diff design/tokens/tokens.json` summarised to `design/reviews/2026-12-08-book-redesign/1/token-diff.md`) and the contrast run (`npx vitest run src/lib/ui/contrast.test.ts --reporter=verbose` saved beside it).
- [ ] **Step 2:** P1 for every Phase 0 test file; P2 captures.
- [ ] **Step 3:** P3 with ux-designer, wow-player, ai-slop-reviewer, info-density-reviewer. The ux-designer verdict also records whether the first-read order is nav ribbon, then page title, then Boost (spec 11, the accepted cost of B).
- [ ] **Step 4:** P4 report; the integrator runs P5 (with the `web.yml full=true` run, since `Base.astro` changed).

---

# Batch A: tier list, BiS, Home (parallel lanes after Batch 0)

### Task A1.1: Tier list (spec 4.2, step 2)

**Files:**
- Modify: `web/src/components/tiers/TierPage.astro`, `TierRankRow.astro`, `web/src/pages/tiers/*`, `web/src/lib/tiers/tier-controls.ts`, `tier-copy.ts`
- Test: `tier-controls.test.ts`, `tier-copy.test.ts`, `tier-list.test.ts`, `web/tests/e2e/tiers.spec.ts`, `parity-tiers.spec.ts`, new `book-2-captures.spec.ts`

**Interfaces:**
- Consumes: `SpecHero`, `SpecHeroLine`, `heroView`, `defaultFaction`, `FactionLabel`, rank rows, `ControlBar`, `Select`, `CopyButton`.
- Produces: `tierMeta(meta: { level: number; bossLevel: number; seconds: number; updated: string }): string` returning `"Best in slot, raid buffs · vs a level 63 boss · 3 min · Updated 8 Dec"` from data; `classFilter(rows, cls: ClassSlug | 'all')`; `rowsCsv(rows): string`.

- [ ] **Step 1: Failing tests.** `tier-copy.test.ts`: `tierMeta({ level: 60, bossLevel: 63, seconds: 180, updated: '2026-12-08' })` equals the string above; empty and error copy "Nothing to rank for this faction yet." and "The tier list did not load.". `tier-controls.test.ts`: `classFilter(rows, 'warrior')` keeps only warrior specs; `rowsCsv` header is `Rank,Spec,DPS,vs #1`. `tiers.spec.ts`: `"hero above the table at every width"` (1024, 1440, 1920, 2000: hero bottom < table top; no right rail element); `"centred at 1920 and 2000"`; `"phone: player's row on the first screen"` (360 x 640, signed in as a Fury Warrior: the own row's top < 640 after the hero line; the hero line is 40 px; DPS and gap are a two-line stack); `"faction follows the character"` (Tauren: toggle and hero say Horde); `"tanks and healers tabs"`; `"class filter and Copy CSV"`; `"sticky head"` (scrolled 600 at 1440, head top equals control-bar bottom); `"loading, empty, error"` (8 skeleton rows; empty copy; error copy and "Try again").
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement per spec 4.2. Header copy "Tier list at 60" from the level band. One primary on the page ("Best in slot" on the hero).
- [ ] **Step 4:** Run, expect PASS; P1.
- [ ] **Step 5:** Commit `feat(tiers): the book tier list`; P2 (Damage, Tanks, Healers at 360 and 1440; Alliance and Horde; the own row on phone; scrolled 600 at 1440 and 390; side-by-sides with `f-lit-*`); P3 with ux-designer, wow-player, ai-slop-reviewer, info-density-reviewer; P4. The spec-icon column stays on the class crest until Blocked item 1 lands; the lane report lists it as open (spec 13.1: it blocks the step's wow MUST 2 sign-off, so the wow-player verdict is taken with the fallback noted, and re-taken in D1).

### Task A2.1: BiS control bar, paperdoll and the well (spec 4.3, step 3)

**Files:**
- Modify: `web/src/components/bis/BisSpecPage.svelte`, `BisSpecRoute.astro`, `BisLanding*`, `GuideBisDoll.svelte`, `ui/PaperdollFrame.svelte`, `web/src/lib/ui/paperdoll*.ts`
- Create: `web/src/lib/bis/readout.ts`, `readout.test.ts`
- Test: `PaperdollFrame.test.ts`, `web/tests/e2e/bis.spec.ts`, `bis-doll-keyboard.spec.ts`, `paperdoll.spec.ts`, `bis-preset.spec.ts`

**Interfaces:**
- Consumes: `bands[60].slots[]` (`score`, `alternatives`, `source`, `source_kind`), `race_sweep`, `ItemTooltip.svelte`, `defaultFaction`, the slot glyph SVGs, the interim warm frame.
- Produces: `defaultReadoutSlot(slots): string` (largest `score` gain); `readoutAlternatives(slot, n = 3): Alternative[]` (icon, name, quality, `dpsGain`, source); `dollTitle(controls): { title: string; meta: string }` returning `{ title: 'Fury Warrior BiS', meta: 'Level 60 · Raid-ready' }`; `raceMargin(race_sweep, race): string` ("Night Elf · best, 0%").

- [ ] **Step 1: Failing tests.** `readout.test.ts`: `defaultReadoutSlot` picks the slot with the largest gain in a fixture; `readoutAlternatives` returns at most 3, sorted by gain; `dollTitle` equals the control values word for word and never returns "Pre-raid 60" as a separate string; `raceMargin` formats from `race_sweep`. `bis.spec.ts`: `"the well is never empty"` (on load the well holds an `ItemTooltip` and an "Alternatives" list); `"hover and keyboard swap the readout"`; `"tap selects on phone"` at 390 (two-column slot list, 44 px rows); `"empty slots show the glyph at 35%"`; `"control bar is one row at 1440"` (all controls share one row's top within 2 px, captions "Level" and "Gear"); `"faction follows the character"`.
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement per spec 4.3 (control bar, paperdoll, well). Item level is omitted (Blocked item 3).
- [ ] **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit `feat(bis): book control bar, paperdoll and slot readout`.

### Task A2.2: What to stack and Where to go (spec 4.3, verdicts density 2 and 3, wow 4 and 5)

**Files:**
- Modify: `web/src/components/bis/BisSide.svelte`, `BisSources.svelte`, `BisSlotLines.svelte`, `BisItinerary.svelte`
- Create: `web/src/lib/bis/stack-view.ts`, `stack-view.test.ts`, `web/src/lib/bis/sources-view.ts`, `sources-view.test.ts`, `web/src/lib/bis/forever-reputations.test.ts`

**Interfaces:**
- Produces: `stackRows(weights, dpsPerPoint, scaleError): { stat: string; share: number; value: string; error: string }[]` (error `"±0.08"`, `"±<0.01"` under 0.01); `stackFooter(...)` returning `"1.00 = 1.479 DPS"`, `"Haste, 1% = {n} DPS"`, `"Expertise {n} to cap"` when present; `hitToCap(h): { label: string; value: string }[]` with labels `"Hit on this set"`, `"Specials, 9% cap"`, `"White swings, 28% cap"` and values `"11%"`, `"capped"` or `"{n}% to go"`; `sourceRows(slots): { source: string; kind: SourceKind; count: number; items: Item[]; zone?: string }[]` grouped by `source` and `source_kind`, sorted by count then name; `dungeonsOnlyLine(filtered_set_dps): string` (`"Dungeons only: {n} DPS, {k} slots differ, {d} DPS below this set"`).

- [ ] **Step 1: Failing tests.** `stack-view.test.ts` and `sources-view.test.ts` with the assertions above on a fixture from `tests/e2e/support/bis-file.ts`. `forever-reputations.test.ts`: every reputation source name across `web/public/data/<active build>/bis/*.json` is in the Forever faction list read from the client tables (the data build's `factions`/reputation list); "Theramore Expeditionary Force" is absent unless the client lists it. Tooltip wording: `ItemTooltip` renders "Critical Strike Rating"/"Hit Rating", the bind line and "Requires Level 60" from item data only (extend `item-tooltip.spec.ts` with three real items of different slot kinds).
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement per spec 4.3 (share bar 8 px, fill `#b8924a` through a new token `--color-share` added in tokens.json; chips muted; only the source name is a link; zone line only when loot.json has it). A reputation not in Forever's data is dropped from the view.
- [ ] **Step 4:** Run, expect PASS; P1.
- [ ] **Step 5:** Commit `feat(bis): What to stack and Where to go from the data`; P2 (BiS at 390 and 1440 with Fury, a caster, a healer; hover and keyboard on slots; the readout in every slot kind; scrolled 600 at 1440 and 390; side-by-sides with `f-lit-bis-*`); P3 with all four personas, wow-player checking every tooltip line and source against the client (tenet 8); P4.

### Task A3.1: Home signed in (spec 4.1, step 4)

**Files:**
- Modify: `web/src/components/home/HomeSignedIn.svelte`, `HomeCharacter.svelte`, `HomeUpgrades.svelte`, `HomeSpecWeek.svelte`, `HomeFeed.svelte`, `HomePlaqueSkeleton`, `web/src/pages/index.astro`
- Create: `web/src/lib/home/week-view.ts`, `week-view.test.ts`, `web/src/lib/home/gap-view.ts`, `gap-view.test.ts`
- Test: `web/tests/e2e/home.spec.ts`, `parity-home.spec.ts`

**Interfaces:**
- Consumes: `SpecHero` (`background="art"`, `nameSize="home"`), the tier excerpt rows, the character's imported gear.
- Produces: `gapView(gear | null, bis): { kind: 'gap'; count: number; from: string; to: string; top: Upgrade[] } | { kind: 'no-gear'; name: string }`; `weekView(diff): { since: string; moves: Move[]; newBis: NewBis[] }` (five each; `"Since build {build} went live, {date}"`); `excerptRows(rows, own, n = 5)` (top 5 plus the own row with a separator when outside).

- [ ] **Step 1: Failing tests.** `gap-view.test.ts`: with gear returns count 11 and `from`/`to` formatted `974.8`/`1,053.1` from a fixture; without gear returns `{ kind: 'no-gear', name }` and the component renders "{Name}'s gear isn't imported." and "Open in the sim ›". `week-view.test.ts`: moves carry an arrow and both numbers (`"▲ #4 → #2"`), never colour alone. `home.spec.ts`: `"answer above the fold"` (1280 x 720 and 360 x 640: spec card, gap to #1, its two buttons and the gap row's top 3 upgrades visible); `"two columns from 1024"`; `"no trailing desk"` (at every width, footer top minus last panel bottom ≤ 120 px); `"no slogan"` (page has no "Play your class better"); `"skeleton holds height"` (layout shift 0 when `/v1/me` resolves after 2 s); `"error keeps the picker"`.
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement per spec 4.1 signed in.
- [ ] **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit `feat(home): signed-in home leads with the spec card`.
- [ ] **Step 6: Warm grade decision (spec 2.6).** Render the Home card at 1440 and 390 twice, once on `hero-*.webp` and once on Task 0.3's graded candidates, plus one guild raid panel on `cave-*` both ways; write `design/reviews/2026-12-08-book-redesign/4/grade-compare-{1440,390}.png` with P2 `sideBySide`. ux-designer, wow-player and ai-slop-reviewer each pick graded or ungraded in their verdict (they also measure the left-52% text contrast on both). If graded wins, copy the graded files over the originals under the same names (and the graded `og-art.jpg` and Discord banners, used by C5 and C7); commit `chore(art): warm grade the kept hero and raid art`. If ungraded wins, delete the candidates. The decision is recorded in the lane report.

### Task A3.2: Home signed out and gate (spec 4.1 signed out)

**Files:**
- Modify: `web/src/components/home/*` (signed-out band), `ui/ClassPicker.svelte`, `web/src/lib/class-picker.ts`
- Test: `class-picker.test.ts`, `home.spec.ts`, new `book-4-captures.spec.ts`

- [ ] **Step 1: Failing tests.** `home.spec.ts`: `"signed out band"` (170 px at 1440, 160 at 390; "Pick your spec"; "Build {build} · sims updated {date}"; primary "Sign in with Battle.net" visible at 360 x 640); `"picker grid"` (4 columns at 1024+, 2 at 640 to 1023, 1 below 640; first row visible at 1280 x 720; class card heads are flat panels; spec links gold underlined to `/bis/<class>/<spec>`); `"tier excerpt defaults to Alliance"`.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS; P1.
- [ ] **Step 5:** Commit `feat(home): signed-out band and class picker`; P2 (signed in, signed out, signed in with no gear, the skeleton, all six widths; side-by-sides with `home-in-*`, `home-out-*`); P3 with all four personas; P4.

---

# Batch B1 and B2: the remaining web pages (parallel lanes after Batch A)

Each task below follows one shape: failing tests on the named specs, implement per the spec section using only Phase 0 primitives, P1, commit, P2 with the listed captures (always the six widths plus scrolled captures when the page has a sticky bar), P3 with the listed personas, P4.

### Task B1.1: Guides (spec 4.4, step 5)

**Files:** `web/src/components/guides/*` (`GuideAnswer.astro` ornate framed; lanes plain; `GuideSpecBar.astro` on `TabStrip`), `ui/ReadingPanel.svelte`, `ReadingSection.svelte`, `Prose.svelte`, `web/src/pages/guides/*`. Tests: `guides.spec.ts`, `guides-sections.spec.ts`, `guide-tooltips.spec.ts`, `reading-primitives.test.ts`.
- [ ] Tests: prose panel is `ui-surface-flat` with `max-width: 70ch`; body 16/26; blockquote 3 px `--color-gilt` edge; exactly one `.ui-fleuron` (on the answer block); class colour only in the title and spell names; inline spell and item names are the icon-and-quality inline.
- [ ] Captures: one long guide at 360 and 1440, the lanes. Personas: ux-designer, wow-player, ai-slop-reviewer, info-density-reviewer.

### Task B1.2: Sim and sim tools (spec 4.5, 3.12, step 6)

**Files:** `web/src/components/sim/*`, `components/chart/*`, `ChartTooltip.svelte`, `sim/DpsDistribution.svelte`, `web/src/pages/sim/*`. Tests: `sim-results.spec.ts`, `sim-run.spec.ts`, `sim-buffs.spec.ts`, `report-charts.spec.ts` (shared chart code), `web/src/lib/chart/series-colours.test.ts` (new).
- [ ] Tests: `series-colours.test.ts` asserts every colour the chart palette can return holds 4.5:1 on `#2b1d13` via `contrastRatio` and parse blue/purple map to `#3d94f0`/`#b866f5`; one 28 px `--color-figure` result figure; chart panels flat; the "server run finished" notice in the PageHeader notice line; empty "No data for this fight yet.", error "The chart did not load.".
- [ ] Captures: a finished sim, a running sim, an error. Personas: ux-designer, wow-player, ai-slop-reviewer, info-density-reviewer.

### Task B1.3: Planner (spec 4.6, 3.11, step 7)

**Files:** `components/planner/*`, `ui/TalentTree.svelte`, `TalentTrees.svelte`, `TalentButton.svelte`, `talent-tree.css`, `planner.css`. Tests: `talent-tree.test.ts`, `talent-tree-css.test.ts`, `planner.spec.ts`, `planner-talent-tip.spec.ts`, `planner-widths.spec.ts`.
- [ ] Tests: each tree `ui-surface-flat` with a 44 px header ("31 points"); icons carry no CSS `filter` except the existing locked desaturation; maxed frame `#ffec71`; import field is a trough with a primary "Import"; empty "Pick a spec to see its talents.", error "The talents did not load."; no gear, weights or band control on the page.
- [ ] Captures: a full tree, hover tooltips, an import error. Personas: ux-designer, wow-player, ai-slop-reviewer, info-density-reviewer.

### Task B1.4: Rankings, logs, reports (spec 4.7, 3.9, 3.12, step 8)

**Files:** `Rankings.svelte`, `rankings/*`, `MyReports.svelte`, `RecentReports.svelte`, `report/*`, `logs/*`, `ReportRow.svelte`, `Upload.svelte`, `DropZone.svelte`. Tests: `rankings.spec.ts`, `rankings-phone.spec.ts`, `report-tables.spec.ts`, `report-phone.spec.ts`, `logs-upload.spec.ts`.
- [ ] Tests: at 360 the table scrolls inside its panel (document `scrollWidth` equals viewport) with a sticky opaque first column; own row marked; a marked fight has the `--color-here` edge only; kill and wipe carry text labels; drop zone dashed edge `rgba(216, 178, 90, 0.55)`, drag-over `rgb(255, 236, 113)`; parse colours as text use the variants.
- [ ] Captures: a report at 360 with the first column scrolled, the own row, a marked fight. Personas: ux-designer, wow-player, ai-slop-reviewer, info-density-reviewer.

### Task B2.1: Guild pages and directory (spec 4.8, 3.14, step 9)

**Files:** `components/guild/*`, `GuildShell.svelte`, `GuildLanding*.svelte`, `guild/directory/*`, `guild/recruit/RecruitCard.svelte`, `guild/GuildRosterTable.svelte`. Tests: `guild-directory.spec.ts`, `guild-landing.spec.ts`, `guild-raids.spec.ts`, `guild-member-view.spec.ts`, `GuildRosterTable.test.ts`.
- [ ] Tests: directory cards for levels 0 and I are plain, II framed with a 32 px small seal top left, III lead with a 48 px growing seal and no fleuron; the guild's own page header is the ornate hero with the existing cave art (`--raid-art`, `cave-800/1600.webp`, graded if A3.1 chose the grade) under the Home veil and a seal of 48 or more; signup states keep their four choices with text labels; destructive officer actions open `ConfirmDialog`; every faction shown through `FactionLabel`.
- [ ] Captures: levels 0, I, II, III side by side in one directory capture; officer and member views. Personas: ux-designer, wow-player, ai-slop-reviewer, info-density-reviewer, guild-officer-reviewer.

### Task B2.2: Account, setup, support, connect (spec 4.9, 3.8, step 10)

**Files:** `Account.svelte`, `account/*`, `setup/*`, `Connect.svelte`, `support/*`, `GuildSettings.svelte`, `SettingsRow.svelte`. Tests: `SettingsRow.test.ts`, `setup-states.spec.ts`, `connect.spec.ts`, `account-load-error.spec.ts`, `web/tests/e2e/support-page.spec.ts` (new).
- [ ] Tests: forms on flat panels; settings rows 56 px; every field state of spec 3.8; support meter trough with `#9e2a1e` fill, growing seals at 48 and up, thresholds from data, copy keeps "Supported by".
- [ ] Captures: every form state; the support meter at each level. Personas: ux-designer, wow-player, ai-slop-reviewer, info-density-reviewer; guild-officer-reviewer for `GuildSettings` and support.

### Task B2.3: Legal, changelog, creators, 404 (spec 4.10, 3.13, step 11)

**Files:** `web/src/pages/404.astro`, `changelog.astro`, `creators.astro`, `[...slug].astro` (legal), their components. Tests: `legal-pages.spec.ts`, `creators.spec.ts`, `pages.spec.ts`, `web/src/lib/copy/shared.test.ts`.
- [ ] Tests: 404 title "That page is not in the book.", line "Try the search, or go back to your character.", primary "Go home" (signed in "Back to {Character}"), no image; changelog version Marcellus 18/22, date muted; text pages flat at 70ch.
- [ ] Captures: one of each at 360 and 1440 (plus the six-width set for 404). Personas: ux-designer, wow-player, ai-slop-reviewer, info-density-reviewer.

---

# Batch C: every non-web surface restyled (task groups after Batch A)

Every group below restyles its surface in the book's look (spec 8), using spec 5's copy and the shared tokens, and moves anything the surface still hand-copies onto the generator that already exists for it. Spec 8's table is the target look per surface; this section says how each surface takes its colours, fonts, icons and art today and what changes.

**Common to every group.**
- **Source of truth.** Colours, radii, type, spaces: `design/tokens/tokens.json` via `node design/tokens/build.mjs` (it already writes `companion/ui/tokens.css`, `companion/internal/brand/tokens_gen.go`, `api/internal/brand/tokens_gen.go`, `apps/ios/Shared/DesignTokens.swift`, the Android `Tokens.kt` and `colors_gen.xml`, `addon/ForeverSixty/Tokens.lua`, and copies the faces into `addon/ForeverSixty/media/fonts` from `apps/shared/fonts`). Icons: `design/assets/icons/ui` via `node web/scripts/gen-ui-icons.mjs` (writes `companion/ui/icons.js`, `apps/shared/brand/ios/Brand.xcassets/Vectors`, `apps/android/core/designsystem/src/main/res/drawable`) and `node web/scripts/gen-addon-icons.mjs` (addon TGAs with `MANIFEST.json`). Brand rasters: `web/scripts/brand-art.mjs` (Task 0.4). Words: `apps/shared/copy/*.json` via `node web/scripts/gen-mobile-copy.mjs`; spec 5's strings that a non-web surface shows (`Boost`, `Level II`, `{n} boosts · {k} more for level III`, `Boost {guild}`, `Try again`, `Nothing new`, `No messages`, the "did not load." lines) are added to `apps/shared/copy/shared.json` once (keys `shared.boost.*`, `shared.state.*`) and every surface reads them from there.
- **Retired tokens.** Each group re-points its surface's retired identifiers (for example `FSColor.teal` to `FSColor.primary`, `C.forever.teal` to the primary token, `brand.ColorForeverAccent` to `brand.ColorPrimary`), appends its directory to `GUARDED_ROOTS` and its no-longer-read files to `RETIRED_ART` (Task 0.13), and deletes those files. The last group to land removes every `retiredWeb` token from `tokens.json` and reruns the generator.
- **A test that the surface reads the generator, not a copy.** Each group adds one test that fails on a hex literal outside the generated file in the surface's style or theme sources (the pattern of `web/src/styles/raw-colours.test.ts` and the Android "writes no colour value outside the generated file" test in `design/tokens/tokens.test.mjs`).
- **Captures and gate.** Each surface is captured beside the live web page it corresponds to (after Batch A deploys, from `https://foreversixty.gg`), with P2 `sideBySide(webPng, surfacePng, out)`, into `design/reviews/2026-12-08-book-redesign/<group>/`. Gate (P3): brand-consistency-reviewer against the live web page, ux-designer, wow-player, ai-slop-reviewer, info-density-reviewer; guild-officer-reviewer on every guild screen or post.
- No group runs a migration, regenerates nightly data or commits `Data.lua`.

**Waves.** Wave 1 (parallel, after Batch A): C7, C1, C2, C5. Wave 2 (parallel, after wave 1): C3 (needs C2's companion window and C7's icons), C4 (needs C7's app icons), C6 (its gallery shoots the shipped web, addon and apps). Each wave is one batch landing (P5).

### Group C1: The WoW addon (spec 8 Addon, step 14)

**Today:** `Theme.lua` reads only the generated `Tokens.lua`; textures come from `gen-addon-icons.mjs` (icons, `seal.tga` from `seal-flat-small.svg`, `filigree.tga`, `ground.tga` from `ground.webp`, `band-<mood>.tga` from the site's band, `cave.tga`, crests, ring), verified by `addon/tests/media_guard_spec.lua` against `MANIFEST.json`. `Theme.lua` still names retired tokens (`C.forever.teal`). Item and spell tooltips are the client's.

**Files:** `addon/ForeverSixty/Theme.lua`, the frame builders that draw window, header, plates, tabs, buttons and rows (`grep -ln "Theme\." addon/ForeverSixty/*.lua`), `web/scripts/gen-addon-icons.mjs`, `addon/ForeverSixty/media/*` (generated), `addon/tests/theme_book_spec.lua` (new), `addon/tests/media_guard_spec.lua`.

**Change:** `gen-addon-icons.mjs` writes `paper.tga` (256 px, from `web/public/art/book/paper.webp`), `panel.tga` (256 px, from `panel.webp`), `desk.tga` (256 px), `seal.tga` from `web/public/art/book/seal-flat.svg` and the painted `seal.webp`, the v2 boost seals at 32 and 64 (`boost-<n>.tga`), and drops `ground.tga`, `band-*.tga` and `filigree.tga` (`band-cave.tga`/`cave.tga` re-cut from the kept `cave-1600.webp`). `Theme.lua` restyles: window ground `#1a120c` (desk tile), the header strip on paper with ink title and the oxblood seal, section plates `#2b1d13` with a 1 px `#050302` border and the gilt hairline, tab underline `#e0533c`, primary oxblood, secondary gilt, own row 3 px `#9e2a1e` edge plus `rgb(216 140 90 / .035)` tint, every value through `Tokens.lua`. Tooltips stay native; the addon's own tooltip lines (`band_tooltip_spec.lua` and friends) keep the client's tooltip look.

- [ ] **Step 1: Failing tests.** `theme_book_spec.lua`: `Theme.window.background` equals `Tokens.color.desk`; header texture is `media/paper`; plate border equals `Tokens.color.panelInk`; tab underline equals `Tokens.color.here`; no string literal colour (`/%d%.%d+, %d%.%d+, %d%.%d+/` or `"#%x%x%x%x%x%x"`) in `Theme.lua` outside `Tokens.lua`; no reference to `teal`, `band`, `ground` or `filigree`. `media_guard_spec.lua` passes on the regenerated manifest. Strings that spec 5 names match `apps/shared/copy/shared.json` (read with dkjson).
- [ ] **Step 2:** `cd addon && busted addon/tests/theme_book_spec.lua addon/tests/media_guard_spec.lua`, expect FAIL.
- [ ] **Step 3:** Implement; `node web/scripts/gen-addon-icons.mjs` then `node web/scripts/gen-addon-icons.mjs --check` (exit 0).
- [ ] **Step 4:** Run, expect PASS; `luacheck addon/ForeverSixty` exit 0.
- [ ] **Step 5:** Commit `feat(addon): the book skin from the shared tokens`.
- [ ] **Step 6:** Captures: the hub window on every tab in the Forever client (live install `_forever_`; the owner's Mac may have only the beta client, so the lane asks the coordinator for the owner's in-game screenshots if it cannot log in), beside the matching web page (BiS, tier list, Home). Gate: all five; guild-officer on guild tabs.

### Group C2: The desktop companion (spec 8 Companion, step 13)

**Today:** `companion/ui/tokens.css` and `companion/internal/brand/tokens_gen.go` are generated; `companion/ui/icons.js` is written by `gen-ui-icons.mjs`; copy comes from `companion/ui/copy_gen.js` (generated from `apps/shared/copy/companion.json`); art is `companion/ui/art/{ground,band-1200}.webp` written by `tools/art/build_art.py`; `companion/ui/styles.css` reads retired properties (`--color-teal` and others); `companion/ui/seal.svg` is a separate copy of the seal.

**Files:** `companion/ui/styles.css`, `companion/ui/index.html`, `companion/ui/app.js` (only where it sets classes), `companion/ui/seal.svg` (replaced by a generated copy of `web/public/art/book/seal-flat.svg`), `companion/ui/art/` (now `paper.webp`, `panel.webp`, `desk.webp` copied from `web/public/art/book/` by `tools/art/build_art.py`), `companion/ui/assets_test.go`, `companion/ui/format.test.js`, `companion/ui/styles.test.js` (new).

**Change:** window ground `#1a120c` with the desk tile; a paper title bar with the seal and ink title; panels per spec 3.3: `companion/ui/styles.css` composes the same generated custom properties (`--color-raised`, `--shadow-panel`, `--radius-plate`, `--color-panel-ink`) in its own small set of class rules, never a copied value, and `styles.test.js` proves it reads only names `tokens.css` defines; buttons per spec 3.7; status lines with text, never colour alone; Windows title bar colour from `companion/internal/brand/tokens_gen.go`.

- [ ] **Step 1: Failing tests.** `styles.test.js`: every `var(--x)` in `styles.css` is defined in `companion/ui/tokens.css`; no hex or `rgb(` literal in `styles.css`; no retired name. `assets_test.go`: the embedded art set is exactly `paper.webp`, `panel.webp`, `desk.webp`, `seal.svg`, and `seal.svg` is byte-equal to `web/public/art/book/seal-flat.svg`.
- [ ] **Step 2:** `cd companion && node --test ui/*.test.js && go test ./ui/... ./internal/brand/...`, expect FAIL.
- [ ] **Step 3:** Implement; `python3 tools/art/build_art.py` (writes the companion's art copy), `node web/scripts/gen-ui-icons.mjs`.
- [ ] **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit `feat(companion): the book window from the shared tokens`.
- [ ] **Step 6:** Captures: the window at its minimum and default size on every tab (Mac and the Windows box `ssh jh@192.168.1.182`), beside the web's Logs upload and Reports pages. Gate: all five.

### Group C3: The installers (spec 8, Mac disk image and Windows setup)

**Today:** the Mac DMG background is `tools/art/dmg_background.py`, which reads `band`, `veilBand`, `edge`, `cream`, `teal` from `tokens.json` and the band art (all retiring) and writes `companion/packaging/macos/dmg-background{,@2x}.png` and `dmg-layout.sh`; the Windows setup exe shows `companion/ui/install.html`/`install.js` (styled by C2's CSS) and carries the seal icon through `companion/cmd/foreversixty-companion/winres/winres.json`; the app icon `.icns`/`.ico` and tray icons are in `companion/internal/icon/assets/` (rendered by C7).

**Files:** `tools/art/dmg_background.py`, `tools/art/test_dmg_background.py` (new), `companion/packaging/macos/*` (generated), `companion/ui/install.html`, `install.js` (classes only), `companion/cmd/foreversixty-companion/winres/winres.json` (points at C7's `seal.ico`).

**Change:** the DMG head is paper with ink "Forever Sixty" and the oxblood seal, torn over the desk (the `tear-h.svg` edge), the lower area stays light parchment `#ebe1cb` (Finder draws labels in dark ink; the docstring's reason holds), the arrow is oxblood `#9e2a1e`, the hint from `apps/shared/copy/companion.json`. Every colour is read from `tokens.json` by name (`paper`, `ink`, `primary`, `desk`), no literal. The setup window uses C2's book styles.

- [ ] **Step 1: Failing test** (`test_dmg_background.py`): reads no retired token name; output sizes 660 x 400 and 1320 x 800; deterministic (two runs byte-identical); the pixel under the label row equals `#ebe1cb` within 4 per channel.
- [ ] **Step 2:** `python3 -m pytest tools/art/test_dmg_background.py -q`, expect FAIL. **Step 3:** Implement; run `python3 tools/art/dmg_background.py`. **Step 4:** PASS; `tools/package-mac-companion.sh` builds a DMG locally (exit 0). For Windows, the `companion.yml` dry-run dispatch ("build every installer, publish nothing") is green.
- [ ] **Step 5:** Commit `feat(companion): book installers`.
- [ ] **Step 6:** Captures: the mounted DMG window; the Windows setup window on the Windows box through each step; beside the web's `/setup` page. Gate: all five.

### Group C4: The iOS and Android apps (spec 8 iOS and Android, step 16)

**Today:** `DesignTokens.swift`, `Tokens.kt`, `colors_gen.xml` are generated; vector icons are written by `gen-ui-icons.mjs`; app icons by `web/scripts/build-app-icon.mjs` (C7); strings by `gen-mobile-copy.mjs`; art is `apps/shared/brand/art/{band,cave,ground,hero}.jpg` written by `tools/art/build_art.py` and consumed by `apps/ios/Sources/DesignSystem/Surfaces.swift`, the Android `Surfaces.kt` and `SharedAssetsConventionPlugins.kt`; themes in `apps/ios/Sources/DesignSystem/Theme.swift`, `Buttons.swift`, `Segmented.swift` and the Android `ForeverTheme.kt`, `BrandButton.kt`, `Chrome.kt` name retired colours (teal, band, ground).

**Files:** the files named above; `apps/ios/App/**` and Android feature modules only where they name a retired identifier (`grep -rn "FSColor\.\(teal\|blue\|ground\|band\|navBar\)\|FsColor\.\(teal\|Teal\|ground\|Ground\|band\)" apps`); `tools/art/build_art.py` (the apps' art becomes `paper`, `panel`, `desk` JPGs at 1x/2x plus the kept `hero.jpg` and `cave.jpg`, graded if A3.1 chose it; `band.jpg`, `ground.jpg` deleted).

**Change (spec 8):** ground `#1a120c`; cards `#2b1d13` with the gilt hairline and 9 px radius, no tile (the 40% grain is optional and last); navigation chrome on paper `#ebe1cb` with ink `#24180e`, a straight lower edge, the ribbon as the active tab mark; primary oxblood, secondary gilt; class, quality colours, crests and game icons unchanged; boost seals from the v2 set; metal tier letters; the own-row marker; text 15/20 minimum, 12 for labels; the sign-in screen shows no slogan (Task 0.14 removed `signin.line`).

- [ ] **Step 1: Failing tests.** iOS `ThemeTests` (in the existing iOS test target): `Theme.background == FSColor.desk`, `Theme.card == FSColor.raised`, primary button fill `FSColor.primary`; Android `ForeverThemeTest`: the Material scheme's `background`, `surface`, `primary` map to `FsColor.desk`, `FsColor.raised`, `FsColor.primary`. Both: a source scan test (iOS `NoRawColourTests`, Android `NoRawColourTest`) fails on `Color(red:`/`Color(0x` literals outside the generated token files.
- [ ] **Step 2:** Run the iOS tests through `tools/ios-ci-simulator.sh` (or Xcode test for the touched target) and `cd apps/android && ./gradlew :core:designsystem:testDebugUnitTest`, expect FAIL.
- [ ] **Step 3:** Implement; regenerate `node design/tokens/build.mjs`, `node web/scripts/gen-ui-icons.mjs`, `node web/scripts/gen-mobile-copy.mjs`, `python3 tools/art/build_art.py`.
- [ ] **Step 4:** Run, expect PASS. Confirm `ios.yml` and `android.yml` are enabled (memory: re-enabled 2026-11-10, verify) and green on the batch push.
- [ ] **Step 5:** Commit `feat(apps): the book look from the shared tokens`.
- [ ] **Step 6:** Captures: every tab in dark mode at the two sizes `design/listing/capture-apps.sh` uses, beside the matching live web page (Home, BiS, tier list, guild). Gate: all five; guild-officer on guild screens.

### Group C5: The Discord bot embeds and server images (spec 8 Discord, step 15)

**Today:** accents come from `api/internal/brand/tokens_gen.go` (`brand.ColorForeverAccent` = teal `#0093b2`, pinned by `brand_test.go`) through `api/internal/notify/embed.go`, `raid_embed.go`, `report_embed.go`; bot panels in `api/internal/discordbot/components_v2.go`, `bis_panel.go`, `cmd_char.go`, `item_embed.go` take class colours from the same palette; the bot avatar, server icon and banner come from `design/community/discord/build-assets.mjs` through `web/scripts/brand-art.mjs`; the server description is in `design/community/discord/plan.json` (slogan removed in Task 0.14).

**Files:** `api/internal/notify/embed.go` and siblings, `api/internal/discordbot/*.go` (accent call sites only), `api/internal/brand/brand_test.go`, `design/community/discord/build-assets.mjs`, `design/community/discord/assets/*` (generated).

**Change:** general posts take `brand.ColorPrimary` (`#9e2a1e`, decimal 10365470); success and failure keep `ColorKill`/`ColorWipe`; class-coloured panels unchanged; the bot avatar is the v5 seal tile from `brand-art.mjs` at 512; the banner is the existing `design/assets/art/discord-banner-*` (graded if A3.1 chose it); embed text keeps spec 5's words, no em dashes. No migration, no API schema change.

- [ ] **Step 1: Failing tests.** `brand_test.go`: `RGB(ColorPrimary) == 0x9e2a1e`; `embed_test.go` (notify): `TestGeneralAccentIsOxblood` (`accent_color == 10365470`) and `TestSuccessAndFailureAccentsUnchanged`; a Go source scan test fails on `0x` colour literals in `notify` and `discordbot` outside `brand`.
- [ ] **Step 2:** `cd api && go test ./internal/brand/... ./internal/notify/... ./internal/discordbot/...`, expect FAIL. **Step 3:** Implement; `node design/community/discord/build-assets.mjs`. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat(discord): oxblood accents and the v5 seal`.
- [ ] **Step 6:** Captures: general, success, failure and guild-raid embeds in a test server (never the production server), beside the web's guild raid page and a report page. Gate: all five; guild-officer on guild posts. Applying the avatar and banner to the live server is the owner's step (`design/community/discord/apply.mjs` with his approval).

### Group C6: The store listings, CurseForge and Wago (and the app stores' gallery)

**Today:** listing plates read token colours from `tokens.json` through `design/listing/brand-ink.mjs`; `design/listing/gen_gallery.mjs` draws each capture on a plate in the old page head (band art over the ground, painted seal); `design/listing/build-store.mjs` makes the feature graphic and icons through `brand-art.mjs` (still loading `lx-seal-v4-256.png` directly); descriptions are `curseforge-description.md`/`.html` and `data-addon-description.md`/`.html` built by `md2html.mjs`, checked by `check-store-text.mjs`.

**Files:** `design/listing/brand-ink.mjs` (new names: `desk`, `paper`, `ink`, `primary`, `gilt`), `gen_gallery.mjs` (plate head on paper over the desk, the v5 seal through `brand-art.mjs`), `build-store.mjs` (feature graphic 1024 x 500 from the existing `og-art.jpg`, seal from `brand-art.mjs`, no direct v4 path), the descriptions (drop any "teal" or "blue" wording; no slogan), `design/listing/gallery/*` and `captures/*` (regenerated), `design/listing/check-store-text.mjs` (adds the slogan and em-dash checks if absent).

- [ ] **Step 1: Failing tests.** `check-store-text.mjs` fails on `/play your class better/i`, on an em dash, on `teal`/`blue` describing the brand; a small `node --test design/listing/brand-ink.test.mjs`: every `INK` value equals its `tokens.json` value and no retired name is read; `build-store.mjs` references no `lx-seal-v4` path.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement; recapture per `design/listing/RECAPTURE.md` (web after Batch A, addon after C1, apps after C4); `node design/listing/gen_gallery.mjs`; `node design/listing/build-store.mjs`. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat(listing): book store plates and descriptions`.
- [ ] **Step 6:** Captures: every gallery plate, the feature graphic and the listing icon at store sizes, beside the live web pages they show. Gate: all five. Uploading to CurseForge and Wago dashboards follows `design/listing/APPLY.md` and is the owner's step (dashboards are manual; memory: CF markdown editor and logo by hand, Wago gallery newest first).

### Group C7: Favicon, app icons and OG cards (spec 8 Favicon, Social and OG, step 12)

**Today:** the web favicon set is Task 0.4's; app icons come from `web/scripts/build-app-icon.mjs` (iOS AppIcon set and Android adaptive icon in `apps/shared/brand/`, plus the companion's macOS icon) through `brand-art.mjs`; the companion's `seal.icns`, `seal.ico` and tray states (`seal-tray-{on,off,warn,bad}.{png,ico}`) are in `companion/internal/icon/assets/` from `tools/art/flat_seal.py`; OG cards are `web/src/pages/og/[...path].png.ts` with `web/src/lib/og.ts` and `og-tier.ts`, which hand-copy token values (`cream: '#f3eee2', // --color-cream`).

**Files:** `web/scripts/build-app-icon.mjs`, `tools/art/flat_seal.py`, `companion/internal/icon/assets/*` (generated), `companion/internal/icon/icon_test.go`, `web/src/lib/og.ts`, `web/src/lib/og-tier.ts`, `web/src/lib/og-palette.ts` (new: reads `design/tokens/tokens.json` at build time, the pattern of `design/listing/brand-ink.mjs`), `web/src/lib/og.test.ts`.

**Change:** app icon from `app-icon-v5-source.jpeg` (iOS 1024 and the set; Android adaptive foreground plus a flat dark leather `#2b1d13` background); companion `.icns`/`.ico` from the same tile; tray states from the flat v5 seal at 16 and 24 (the heavier LX at 16 kept); OG 1200 x 630: the existing `og-art.jpg` (graded if A3.1 chose it) as the base under a parchment title area with the torn edge, the title in Marcellus ink `#24180e`, the spec crest and a data figure (rank, DPS) on tier and BiS cards, the seal in a corner, `ogVersion` per data build unchanged; no slogan on the brand card.

- [ ] **Step 1: Failing tests.** `og.test.ts`: `OG_PALETTE.ink === tokens color.base.ink`, `og.ts` and `og-tier.ts` contain no hex literal (they import `og-palette.ts`); the brand card text contains no "Play your class better". `icon_test.go`: every tray state exists at 16 and 24 and the `.ico` holds 16, 24, 32, 48, 256. `build-app-icon.mjs` is deterministic (run twice, `git diff --exit-code apps/shared/brand`).
- [ ] **Step 2:** `cd web && npx vitest run src/lib/og.test.ts`; `cd companion && go test ./internal/icon/...`; expect FAIL.
- [ ] **Step 3:** Implement; `node web/scripts/build-app-icon.mjs`, `python3 tools/art/flat_seal.py`. **Step 4:** PASS; P1 build.
- [ ] **Step 5:** Commit `feat(brand): v5 app icons, tray icons and book OG cards`.
- [ ] **Step 6:** Captures: OG for tier, BiS, Home and the brand card; the favicon at 16, 24, 32 in a browser tab strip; the app icon on an iOS and an Android home screen; the tray in each state; beside the live web header. Gate: all five.

---

# Blocked items (Batch D, each its own lane when unblocked)

### D1: Per-spec talent-tree icons as HD crests (spec 3.5, 13.1; verdict wow MUST 2)

**State:** the 64 px client rasters exist (`lib/sim/specs.ts` maps every spec to its TalentTab or form-spell icon, generated by `python -m pipeline specs`; files under `data/builds/<build>/icons/` and `web/public/data/<build>/icons/`). What does not exist is the HD ringed-crest form the rows need. Unblocked now; it gates the tier list's wow MUST 2 sign-off, and then BiS spec tabs and Home.

**The pipeline to follow** (how the nine class crests were made):
- The rule: `design/DESIGN-SYSTEM.md` tenet 2: the client's own art, upscaled 4x, bezel cropped, framed as the circle crest (the whole icon at an 80% fit over a disc made from the icon itself, blurred and darkened, with a ring), never redrawn or retinted.
- The tracer and fidelity check: commit `80a7a321e` ("trace the client's own class icons into scalable SVG"): `design/icons/tools/trace.py`, `render.mjs`, `diff.py`, `design/icons/compare.html`, `shoot-compare.mjs`. They are not in the tree; recover them with `git show 80a7a321e:design/icons/tools/trace.py` (and the others).
- The circle recipe: commit `0c8869df2`. The published form: commit `7b953e67d` (128 px lossy WebP, `web/public/icons/hd/crests/<class>.webp`, served through `lib/class-crest.ts`); `web/scripts/gen-addon-icons.mjs` consumes the same files and checks the corner is transparent.

**Files:**
- Create: `tools/art/spec_icons.py` (reads `lib/sim/specs.ts`'s spec to icon map as JSON via `data/curated/specs.json` plus the build's icons; upscales 4x, crops the bezel, builds the circle crest at 256 then writes 128 px WebP), `web/public/icons/hd/specs/<class>-<spec>.webp`, `design/reviews/2026-12-08-book-redesign/spec-icons/compare.png` (source 64 vs HD at 64 and 256, the `compare.html` sheet), `web/src/lib/spec-crest.ts`, `spec-crest.test.ts`
- Modify: `SpecHero.astro`, rank rows, BiS spec tabs, `ClassPicker` spec links to read `specCrestSrc`

**Interfaces:** `specCrestSrc(cls: ClassSlug, spec: string): string` (`/icons/hd/specs/<class>-<spec>.webp`).

- [ ] Step 1: Test `spec-crest.test.ts`: a file exists for every spec in `lib/sim/specs.ts`; each is 128 x 128 with a transparent corner (`alpha <= 8`); Arms and Fury files differ; the three Hunter and three Rogue specs differ pairwise.
- [ ] Step 2: Run, expect FAIL. Step 3: write `spec_icons.py` reusing the recovered `diff.py` for a per-icon pixel diff against the 64 px source (mean channel error reported in the compare sheet). Step 4: run, expect PASS; extend `spec-icons.spec.ts` to assert rows render `/icons/hd/specs/`. Step 5: commit `feat(design): HD spec crests from the client's spec icons`.
- [ ] Gate: wow-player and ux-designer on the compare sheet and the tier list at 360 and 1440 (re-take step 2's wow verdict).

### D2: Owner art still to come

Only the **paperdoll frame v2** (prompt 8, `design/assets/art/source/paperdoll-frame-v2-source.jpeg`) is outstanding. Interim: the warm remap (`doll_warm.py`, Task 0.3). When it arrives: re-export `web/public/art/paperdoll-frame@{1x,2x}.webp` with the slot glyphs through `export_book.py`, rerun the Task 0.3 test, capture BiS at the six widths, and gate with wow-player, ux-designer, ai-slop-reviewer (verdict ai-slop SHOULD 2) and info-density-reviewer.

Not blocked any more (owner 2026-12-08): the hero, raid, social and Discord art. The existing images are used (`hero-1200/2400.webp`, `cave-800/1600.webp`, `og-art.jpg`, `design/assets/art/discord-banner-*`), with the optional warm grade decided in Task A3.1 Step 6. The prompt 14 painted set and the generated plates are not used.

### D3: Data not yet exported (spec 13.4)

| Data | Used by | Behaviour until it exists | Unblock |
|---|---|---|---|
| Item level per slot | BiS readout (A2.1) | omitted, never guessed | add `item_level` to the item export the bis nightly reads; the nightly regenerates it (never commit a local regen) |
| Per-build tier history | tier list "since last build" column and trend (4.2) | column absent | a history file written by the bis/data nightly per build |
| Drop chance beyond `loot.json` coverage | Where to go, item tooltips | shown only when sourced | extend the loot export |
| Tenet 14 wording (spec 13.2) | `docs/tenets.md` | settled 2026-12-08: no slogan | nothing left; Task 0.14 removes the shipped copies |
| Gilt III rule and the second own-row line (spec 13.3) | Tasks 0.1, 0.9, 0.11 | shipped as specified | owner may veto either; a veto is a token change in Task 0.1's values |
