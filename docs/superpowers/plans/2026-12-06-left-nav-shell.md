# Left-nav app shell: implementation plan (plan 2 of 7)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every web page renders inside a left-hand nav shell that keeps the round-5 look, replacing the floating header bar.

**Architecture:** `layouts/Base.astro` changes from "band + header + column" to a two-column grid: a sticky side nav and the page. The side nav is static Astro rendered from `lib/nav.ts` (one source), with two small islands: the existing `CharacterSelector` and a new `NavGuild` island that reads the signed-in account's guild from `/v1/me` and shows its sub-pages and support progress. The painted band and `PageHeader` stay at the top of the page column. Breakpoints and look follow the mock exactly.

**Tech Stack:** Astro, Svelte 5 islands, CSS in `web/src/styles`, tokens from `design/tokens/tokens.json`.

**Spec:** `docs/superpowers/specs/2026-12-06-free-app-and-guild-boosts-design.md` ("Left-nav shell"). Visual reference: `design/mocks/leftnav/template.html` (build with `python3 design/mocks/leftnav/build.py`, open `design/mocks/web/leftnav/index.html`).

## Global Constraints

- Build mode (owner 2026-12-06): build, keep `npx astro check` clean, run touched tests only; full tests and persona gates are reconciled at the end of the workstream.
- Nothing redrawn: tokens, painted art (`web/public/art`), the owner's icon set via `lib/ui/ui-icons.ts`, crests, fonts. Labels sentence case, no uppercase eyebrows, no em dashes.
- Side nav width 248 px at 1280 px and up; icon-only rail 72 px from 1024 to 1279 px (labels in a tooltip, groups flatten to their doors); under 1024 px a 56 px phone top bar (seal, wordmark, crest, Menu button) opening the full nav as a sheet.
- Nav colours: ground `--color-nav-bar` (#0b2f3b), current door the selected tint rgba(0,147,178,.16) with a 3 px accent bar on the left, icons in currentColor.
- Every existing URL keeps working; the Premium door is already gone (plan 1).
- Wide screens: the page column centres its content at the existing max widths; the nav stays pinned left.

## Review Focus

1. A page wider than the column (tables, the planner) scrolls inside its own container, never pushing the nav or the body sideways.
2. Keyboard: Tab from the skip link reaches the nav, the rail's tooltips show on focus, the phone sheet traps focus and closes on Escape.
3. Signed out, or signed in with no guild: the guild group shows only Recruiting guilds and Looking for guild (when those pages exist) and no empty section.
4. The guild shell and report shell (served by `worker.ts`) and home's hero art render inside the new shell with no double header.
5. Print and `prefers-reduced-motion`: no sheet animation when reduced motion is set; the nav is hidden in print.

---

### Task 1: Nav model

**Files:**
- Modify: `web/src/lib/nav.ts`
- Test: `web/src/lib/nav.test.ts` (and `components/Header.test.ts` moves to `components/shell/SideNav.test.ts` in Task 2)

**Interfaces:**
- Produces: `NAV_SECTIONS: readonly NavSection[]` where `interface NavSection { readonly id: 'tools' | 'logs' | 'guilds'; readonly label?: string; readonly doors: readonly NavDoor[] }`; `NAV_FOOTER: readonly NavDoor[]` (Get set up `/setup` icon `setup`, Account `/account` icon `account`); `isCurrent(door: NavItem, path: string): boolean` (keep the existing current-page logic). `GUILD_PAGES: readonly { id: GuildTabId; label: string; icon: UiIconName }[]` for the viewer's guild sub-pages.
- Order (from the mock): tools: Home `/` home, Best in slot `/bis` bis, Guides `/guides` guides, Tier list `/tiers` tier-list, Sim `/sim` sim, Planner `/planner` planner. Logs (label "Logs"): Upload a log `/logs` upload, Your reports `/reports` logs, Rankings `/rankings` rankings. Guilds (label "Guilds"): Find a guild `/guild` guild (renamed "Recruiting guilds" by plan 4, joined by "Looking for guild" in plan 5).
- Guild pages: Overview, Raid nights (`raids`), Roster, Applications (the recruit sub-route), Loot council (`loot`), Readiness, Settings (officers only). Support is added by plan 3.

- [ ] **Step 1:** Test: section order and labels exactly as above; every door has an icon present in `ui-icons.ts`; no href starts `/premium`; `isCurrent` marks `/guides/mage/fire` current for Guides and `/` only for exactly `/`.
- [ ] **Step 2:** Run `cd web && npx vitest run src/lib/nav.test.ts`, expect FAIL.
- [ ] **Step 3:** Replace `NAV_GROUPS`, `GUILDLESS_SWAPS` and the panel rows with the model above; delete what only the header panel used.
- [ ] **Step 4:** Run, expect PASS. **Step 5:** Commit `feat(web): side nav model`.

### Task 2: Side nav, rail and phone bar

**Files:**
- Create: `web/src/components/shell/SideNav.astro`, `PhoneBar.astro`, `NavSheet.svelte` (phone menu), `web/src/styles/shell.css`
- Delete: `web/src/components/Header.astro`, `HeaderPanel.astro`, `HeaderSearch.astro` (search moves into the nav), and the header-only rules in `styles/nav.css` (keep anything the selector or other islands still use; delete the rest)
- Test: `web/src/components/shell/SideNav.test.ts`

**Interfaces:**
- Consumes: Task 1.
- Produces: `<SideNav path={path}>` with named slots `session` (the CharacterSelector) and `guild` (Task 3's island).

- [ ] **Step 1:** Test (Astro container render): the brand block links to `/` with `seal-88.webp` and the "Forever Sixty" wordmark; sections render in model order; the current door has `aria-current="page"`; the search form posts to the existing character search route; the footer holds Get set up and Account.
- [ ] **Step 2:** Run the test, expect FAIL.
- [ ] **Step 3:** Build the markup and CSS from the mock (`.app` grid, nav block, rail at 1024 to 1279, `.phonebar` under 1024). The phone sheet is a `<dialog>` driven by `NavSheet.svelte`.
- [ ] **Step 4:** Run, expect PASS. **Step 5:** Commit `feat(web): side nav, rail and phone bar`.

### Task 3: The viewer's guild in the nav

**Files:**
- Create: `web/src/components/shell/NavGuild.svelte`
- Test: `web/src/components/shell/NavGuild.test.ts`

**Interfaces:**
- Consumes: `GUILD_PAGES` (Task 1); the existing `/v1/me` client in `web/src/lib` (grep the CharacterSelector's data source and reuse it, never a second fetch).
- Produces: renders the guild's crest and name linking to `/guild/{slug}`, then each `GUILD_PAGES` entry as `/guild/{slug}#{id}`; Settings only when the viewer is an officer; nothing when there is no guild. Plan 3 adds the support progress card in a slot named `support`.

- [ ] **Step 1:** Tests: no session renders nothing; a member sees six pages without Settings; an officer sees Settings; the current hash marks its row current.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS. **Step 5:** Commit `feat(web): viewer's guild in the side nav`.

### Task 4: Base layout on the shell

**Files:**
- Modify: `web/src/layouts/Base.astro`, `Content.astro`, `web/src/pages/guild-shell.astro`, `report-shell.astro`, `index.astro` (home hero), `web/src/components/ui/PageHeader.svelte` if it assumed the bar above it
- Test: `web/src/layouts/Base.test.ts`, `site-column.test.ts`

- [ ] **Step 1:** Tests: Base renders `SideNav` once and no `site-top` header; the page body sits in `main` inside the page column; the skip link targets `main`.
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Restructure Base to `<div class="app"><SideNav/><div class="page">band + PageHeader + slot + Footer</div></div>`. The band art (`data-art`) moves to the top of `.page`. Footer stays at the bottom of the page column.
- [ ] **Step 4:** Run `npx vitest run src/layouts src/components/shell` and `npx astro check`, expect PASS.
- [ ] **Step 5:** Capture `/`, `/bis`, `/guides/mage/fire`, `/sim`, `/guild` at 1440, 1100 and 390 with headless Chrome against `npm run dev` into `design/reviews/2026-12-06-left-nav/` and compare by eye to the mock; fix anything visibly off. Commit `feat(web): every page in the left-nav shell`.

### Task 5: Land

- [ ] Integrator merges, runs `cd web && npx astro check && npm run build`, pushes once to main, and checks the deployed home page and one guild page load.
