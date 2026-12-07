# Free everything: implementation plan (plan 1 of 7)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every Forever Sixty feature is free for every account and guild, and the Premium, Guild and Raid guild plans, their billing and every trace of them in the API, web, addon, bot and apps are deleted.

**Architecture:** Gates are removed at the call site, not answered true: officer and membership checks stay, plan checks go. The `entitlements`, `billing`, `seats` and `linkedrole` packages are deleted. The one compatibility seam is the JSON that shipped app builds read (`/v1/me` `entitlements`, the guild home `viewer.officer_tools` / `viewer.raid_guild_tools`): those fields stay, filled from the new rules, marked deprecated in `api/openapi.yaml`.

**Tech Stack:** Go API (`api/`), Astro + Svelte web (`web/`), Lua addon (`addon/`), SwiftUI iOS (`apps/ios`), Kotlin Android (`apps/android`), Postgres migrations (`api/internal/db/migrations`).

**Spec:** `docs/superpowers/specs/2026-12-06-free-app-and-guild-boosts-design.md` (sections "Free everything" and "Billing today, creators, comps").

## Global Constraints

- No feature is withheld from any account or guild. No 402, no `premium_required`, no `guild_plan_required`, no `raid_guild_required`.
- Officer, leader and membership checks are unchanged. A plan check that also checked officer status keeps the officer check.
- Stripe holds no subscriptions, active or ever: nothing is migrated, refunded or emailed to customers.
- The creator program stays: applications, codes, attribution (`LinkArrival`, `Visited`), statements and Stripe Connect Express payouts. Only its billing hooks (`CodeTrialDays`, `CheckoutCompleted`, the creator Premium grant) go; plan 3 attaches codes to support checkout.
- No database table is dropped in this plan. Code stops reading and writing the billing tables; a later owner-confirmed migration drops them.
- Copy: no em dashes; "Premium" appears nowhere a player can see.
- Server sims (owner 2026-12-06): the website runs sims in the browser only. Server runs stay, free under the daily cap, for the addon, the iOS and Android apps and Battle.net import sims; the web never starts, reruns or bulk-queues one.
- URLs stay stable: `/premium`, `/premium/*` and `/checkout*` 301 to `/guild` (plan 3 repoints them at the support page).
- Only the deployed API migrates. Lanes never push (batch landings); targeted tests only, CI runs full suites.
- Production writes (Stripe, Discord, Cloud Scheduler) happen only in Task 9, each confirmed by the owner first.

## Review Focus

1. An officer of a guild with no plan opens loot council, readiness, assignments, log matching and raid overview: every one works, and a plain member still gets the officer refusal (403), not a 200.
2. An app build from before this change signs in: `/v1/me` still carries `entitlements` with every flag `true`, and the guild home still carries `officer_tools` / `raid_guild_tools`, true exactly for officers.
3. A free account starts server sims in a loop: the per-minute limit still holds and the new daily cap answers 429 `sims_daily_cap`, never 402.
4. Account deletion still completes with the billing step gone (no Stripe call, no nil dereference).
5. An old link to `/premium`, `/premium/checkout?plan=guild` or a creator link with a code lands on a live page, never a 404.

---

### Task 1: API gates come off

**Files:**
- Modify: `api/internal/guilds/loot.go` (`requireGuildPlan`), `loot_council_handler.go` (`councilOfficerGate`), `officer_gate.go` (`raidGuildTools`), `supporter.go` (`officerTools`), `raids_handler.go:111`, `raid_assign_handler.go`, `raids_match_handler.go`, `raids_overview_handler.go`, `raids_ping.go`, `discord_reads_readiness.go`, `member_events.go:236-245`, `home.go:861-862`
- Modify: `api/internal/coach/access.go`, `handler_history.go`, `night_lines.go`, `caps.go`; `api/internal/sims/run.go`, `request_job.go`, `handler.go`; `api/internal/livesurface/live.go`; `api/internal/rating/handler.go`; `api/internal/notify/handler.go`, `connect_handler.go`, `deliver.go`; `api/internal/discordbot/cmd_readiness*.go`
- Modify: `api/internal/refusal` (delete `RaidPlanRequired` and every plan refusal message)
- Test: the existing gate tests in each package (`raid_guild_gate_test.go`, `officer_tools_test.go`, `loot_test.go`, `access_test.go`, `history_handler_test.go`, `handler_test.go` in notify, `sims_test.go` in server, livesurface `harness_test.go`)

**Interfaces:**
- Produces: `func (s *Service) isOfficer(ctx context.Context, guildID, userID int64) (bool, error)` in `guilds` if no equivalent exists (reuse the existing verified-officer query; grep `verified` in `guilds` first). Viewer flags: `OfficerTools = RaidGuildTools = isOfficer`.
- Produces: `sims.DailyCap` config `SIMS_DAILY_CAP` (int, default 60, read in `internal/config`), refusal code `sims_daily_cap` with HTTP 429.

- [ ] **Step 1: Rewrite the gate tests to the new rule (RED).** For each refusal test that expected 402 `premium_required` or 403 `guild_plan_required` / `raid_guild_required`, the same request by an account with no plan now expects the success status the entitled case expected. Keep or add, in `raid_guild_gate_test.go`, `TestCouncilAwardMemberStillRefused`: a non-officer member posting a council award gets 403 with the existing officer refusal code. Add `TestSimsDailyCap` in `internal/sims`: with `DailyCap: 2`, the third `POST` run for the same account the same UTC day returns 429 with code `sims_daily_cap`; a different account still gets 202.
- [ ] **Step 2: Run them, expect FAIL.** `cd api && go test ./internal/guilds/ ./internal/coach/ ./internal/sims/ ./internal/livesurface/ ./internal/rating/ ./internal/notify/ ./internal/discordbot/ ./internal/server/`
- [ ] **Step 3: Remove each plan check at its call site.** Delete the `Entitlements` field from every service struct that only used it for a gate (`notify`, `rating`, `livesurface`, `coach`, `sims` `Accounts.Can`). Coach officer access keeps its officer check. Count server sims per account per UTC day from the sims table for the cap (no new table).
- [ ] **Step 4: Run the same command, expect PASS.**
- [ ] **Step 5: Commit** `feat(api): every feature is free`.

### Task 2: The app-compatibility contract

**Files:**
- Modify: `api/internal/auth/handler.go:500-545`, `me_view.go`, `me_billing.go` (delete), `api/openapi.yaml`
- Test: `api/internal/auth/handler_test.go`, delete `me_billing_test.go`

**Interfaces:**
- Produces: `EntitlementsView` unchanged in shape; for any signed-in account every boolean is `true`. `supporter` is `false` (plan 3 fills it). Personal and guild billing blocks in `/v1/me` are omitted (`omitempty`); confirm both apps' decoders treat them as optional (Task 7/8 owners check `APIModels.swift` / `ApiModels.kt`; if either requires them, keep them as empty objects and note it in the ledger).

- [ ] **Step 1: Test** `TestMeEntitlementsAllOn`: a fresh account with no rows anywhere gets `entitlements` with `server_sims`, `retention`, `multi_compare`, `history`, `notifications`, `officer_views`, `roster_check`, `log_coach`, `raid_guild_tools` all `true`.
- [ ] **Step 2: Run** `cd api && go test ./internal/auth/ -run TestMe`, expect FAIL.
- [ ] **Step 3: Fill the view from a constant all-true value;** remove `Entitlements *entitlements.Store` from the auth handler. Mark the fields `deprecated: true` in `api/openapi.yaml` with the note "Always true since 2026-12. Kept for app builds before the free release."
- [ ] **Step 4: Run, expect PASS;** run the mobile codegen locally the way `.github/workflows/mobile-codegen.yml` does and commit regenerated clients only if they change.
- [ ] **Step 5: Commit** `feat(api): keep the entitlements block all-on for shipped apps`.

### Task 3: Delete billing, seats, entitlements and the linked role

**Files:**
- Delete: `api/internal/billing/` (all), `api/internal/seats/`, `api/internal/entitlements/`, `api/internal/linkedrole/`
- Delete: `api/cmd/api/billing_daily*.go`, `billing_wire.go`, `stripe_setup*.go`, `stripe_archive*.go`, `stripe_reconcile.go`, `grant*.go` (not `grant_rank*`), `grandfather*.go`, `linkedrole.go`
- Modify: `api/cmd/api/main.go`, `account_wire.go`, `creators_wire.go`, `coach*.go`, `livesurface.go`, `notifyservice.go`, `raid_posts.go`, `eventswire.go`, `workflow_jobs_test.go`; `api/internal/server/server.go`; `api/internal/account/store.go`; `api/internal/creators/service.go`, `hooks.go`; `api/internal/guilds/covered_facts.go`, `subscribe_facts.go`, `me_standing.go`, `supporter.go`; `api/internal/rankings` supporter; `api/internal/golinks`; `api/internal/config/config.go`; `api/internal/events/catalogue.go`; `api/internal/copygen` sources for plan copy
- Test: `api/internal/account/account_test.go`, `api/internal/creators/program_test.go`, `api/cmd/api/main_test.go`

**Interfaces:**
- Consumes: Task 1 and 2 (no caller of `entitlements` remains outside these packages).
- Produces: `guilds` and `rankings` supporter fields stay in their JSON, always `false`, for plan 3 to fill. Creators: `Service` without `Entitlements`; `CodeTrialDays` and `CheckoutCompleted` deleted.

- [ ] **Step 1: Test** `TestDeleteAccountWithoutBilling` in `internal/account`: deleting an account with creator attribution, devices and guild rows completes and calls no billing dependency (the dependency no longer exists in the struct). `TestCreatorLinkArrivalStillAttributes` in `internal/creators` stays green.
- [ ] **Step 2: Delete the packages and commands, then make it compile:** `cd api && go build ./... && go vet ./...` until clean. Config keys used only by billing (`STRIPE_SECRET_KEY` for billing, `PREMIUM_TRIAL`, `OUR_RENEWAL_EMAILS`, price ids) are removed from `config.go`; the Stripe key stays only if creators' Connect gateway reads it (it does: keep it, owned by creators).
- [ ] **Step 3: Remove the job names** `billing-daily`, `stripe-setup`, `stripe-archive`, `stripe-reconcile`, `grant`, `grandfather` from the job dispatcher in `main.go` and from `workflow_jobs_test.go`.
- [ ] **Step 4: Run** `cd api && go test ./internal/account/ ./internal/creators/ ./internal/guilds/ ./internal/rankings/ ./internal/auth/ ./cmd/api/`, expect PASS.
- [ ] **Step 5: Commit** `refactor(api): delete billing, seats, entitlements and the Premium role`.

### Task 4: Web gates and Premium surfaces

**Files:**
- Delete: `web/src/pages/premium.astro`, `web/src/pages/premium/`, `web/src/components/premium/`, `web/src/components/checkout/`, `web/src/components/guild/billing/`, `web/src/lib/billing/`, `web/src/lib/premium-nav.ts`, `web/src/components/ui/GuildPlanGate.svelte`, `CheckoutLauncher.svelte`, `AccountPremiumBlock.svelte`, `setup/SetupPlanRail.svelte`, and the page tests `web/src/pages/_premium.test.ts`, `_checkout.test.ts`
- Modify: `web/src/lib/nav.ts` (drop `PREMIUM_NAV_ITEM`), `web/src/components/Header.astro` (door at :177 and the pre-paint hide script at :68-100), the five `GuildPlanGate` call sites (`GuildReadiness`, `GuildLoot`, `RaidOfficerRow`, `GuildRaids`, `report/RaidNightReport`), `Guild.svelte`, `planner/RaidPlanner.svelte`, sim `ServerRunRow`, `MoreSettingsSheet`, `tools/BulkRunBar` (every "run on server", rerun-on-server and bulk server path removed; bulk runs queue browser runs or the control goes; the web may still list results of runs started from the addon or apps), `lib/coach/viewer.ts`, `last-raid.ts`, account pages and `components/account/discord/*` (linked role), `web/public/_redirects`
- Modify: `web/src/content/pages/terms.md`, `privacy.md` (remove paid plans, trials, refunds; keep the creator program and Stripe Connect wording)
- Test: the vitest files beside each touched component; `web/src/pages/_shells.test.ts`

**Interfaces:**
- Consumes: Task 2 contract (the web may keep reading `entitlements` nowhere: delete every read).
- Produces: no web code imports from `lib/billing`, `premium-nav` or `GuildPlanGate`.

- [ ] **Step 1: Test** `web/src/lib/nav.test.ts`: no door has `href` starting `/premium`. A redirects test (extend the existing `_redirects` test if one exists, else add `web/src/pages/_redirects.test.ts`): `/premium`, `/premium/checkout`, `/checkout` each map to `/guild` with 301. `web/src/components/sim` tests: no control posts to `/v1/sims/run` or `/v1/sims/{id}/rerun` (assert against the fetch mock). Component tests for the five gate sites render the officer tool for an officer with no plan.
- [ ] **Step 2: Run** `cd web && npx vitest run src/lib/nav.test.ts src/pages/_redirects.test.ts src/components/guild`, expect FAIL.
- [ ] **Step 3: Delete and edit as listed;** an officer-only section keeps its officer condition. `grep -rniE "premium|GuildPlanGate|guild_plan|subscribe|checkout" web/src` returns only changelog entries (history stays) and guide prose unrelated to the plan.
- [ ] **Step 4: Run** the same vitest command plus `npx astro check`, expect PASS.
- [ ] **Step 5: Commit** `feat(web): every tool is free, Premium pages removed`.

### Task 5: Addon

**Files:**
- Modify: `addon/ForeverSixty/Locale.lua:846` and the sim state handling that shows it; `addon/tests/contracts_spec.lua:220`, `build_dialog_spec.lua:934`; comment-only mentions in `Tokens.lua`, `Prefs.lua`, `Locale.lua:287`

- [ ] **Step 1: Test:** `contracts_spec.lua` state set becomes `{ "queued", "duplicate", "invalid", "done", "failed" }`; `build_dialog_spec.lua` loop drops `needs_premium`; add a case that an unknown state from an old server shows the generic failure line.
- [ ] **Step 2: Run** the addon spec runner (`cd addon && busted` or the repo's documented runner), expect FAIL.
- [ ] **Step 3: Remove the state and its string;** reword the comments without "premium".
- [ ] **Step 4: Run, expect PASS.**
- [ ] **Step 5: Commit** `feat(addon): no premium sim state`.

### Task 6: Copy sources and generated copy

**Files:**
- Modify: the copy source that `api/internal/copygen/app_gen.go`, `apps/ios/App/Generated/Copy.swift` and the Android copy are generated from (find it with `grep -rn "plan.feature.serverSims"` outside generated files); delete every `plan.*`, `premium.*`, `checkout.*`, `trial.*` key; regenerate.

- [ ] **Step 1:** Add to the copy generator's tests a guard: no key's text contains "Premium" or "premium".
- [ ] **Step 2:** Run the generator's tests, expect FAIL; delete the keys; regenerate; run again, expect PASS (generated files compile only after Tasks 7 and 8 remove their users, so run the generator before those tasks and commit together with Task 7).
- [ ] **Step 3: Commit** `chore(copy): drop plan and Premium copy`.

### Task 7: iOS

**Files:**
- Delete: `apps/ios/App/Premium/`
- Modify: `AppEnvironment.swift`, `Home/HomeScreen.swift`, `Shell/MenuScreens.swift`, `Push/PushLanding.swift`, `Rankings/CharacterView.swift`, `RankingsLogic.swift`, `Account/AccountScreens.swift`, `AccountLinks.swift`, `AccountCopy.swift`, `Sims/*`, `Reports/*`, `Guild/Views/RosterScreen.swift`, `Sources/Auth/Session/DeletionConsequences.swift`, `Sources/Networking/Generated/Feature.swift` (regenerated), `Widgets/Shared/*`

- [ ] **Step 1: Tests:** in the existing logic tests, `SimsLogic` offers server runs to an account whose entitlements are absent; `RankingsLogic` and `ReportStore` show history and coach for any signed-in account; no menu row or account row leads to a plan screen.
- [ ] **Step 2:** Run `xcodebuild test` for the app scheme the way `.github/workflows/ios.yml` does, expect FAIL.
- [ ] **Step 3:** Remove every entitlement read and plan screen; deletion consequences drop the subscription line.
- [ ] **Step 4:** Run, expect PASS.
- [ ] **Step 5: Commit** `feat(ios): everything free, plan screens removed`.

### Task 8: Android

**Files:**
- Delete: `apps/android/app/src/main/kotlin/gg/foreversixty/app/premium/`
- Modify: `MainActivity.kt`, `AppGraph.kt`, `home/HomeScreen.kt`, `rankings/*`, `account/*`, `menu/MenuScreens.kt`, `widgets/WidgetsFeature.kt`, `sims/*`, `reports/*`, `core/auth/.../DeletionConsequences.kt`, `core/network/.../Feature.kt` and `ApiModels.kt` (regenerated)

- [ ] **Step 1: Tests:** the same three behaviours as Task 7 in `SimsLogic`, `RankingsLogic`/`CharacterLogic`, `ReportsLogic` unit tests; `PlayStorefront` and `WebCheckout` have no remaining references.
- [ ] **Step 2:** Run `./gradlew testDebugUnitTest` in `apps/android`, expect FAIL.
- [ ] **Step 3:** Remove as listed.
- [ ] **Step 4:** Run, expect PASS.
- [ ] **Step 5: Commit** `feat(android): everything free, plan screens removed`.

### Task 9: Land and roll out (integrator, owner confirms each production write)

- [ ] **Step 1:** Integrator merges Tasks 1 to 8, runs `cd api && go build ./... && go vet ./...`, the touched-package tests, `cd web && npx astro check`, and pushes once to main. Gate the push on exit codes, never a pipe.
- [ ] **Step 2:** After the API deploys, confirm `/v1/healthz` ok and `/v1/me` for the owner shows all-true entitlements.
- [ ] **Step 3 (owner confirms):** delete the Cloud Scheduler jobs that call removed job names (`billing-daily` and any `stripe-*`), listed first with `gcloud scheduler jobs list --project foreversixty --location us-east1`.
- [ ] **Step 4 (owner confirms):** in Stripe, archive the `prod_fs_premium`, `prod_fs_guild`, `prod_fs_raid_guild` products and disable the billing webhook endpoint; the creators' Connect webhook, if separate, stays.
- [ ] **Step 5 (owner confirms):** count rows in the linked-role table; if any, clear the Discord role connection metadata for the app so no one keeps a stale Premium role.
- [ ] **Step 6:** Ship addon, iOS and Android through their normal release workflows; old app builds keep working through Task 2's contract.
- [ ] **Step 7:** Update memory (`forever-free-plus-boosts.md`): plan 1 landed, with the sha.
