# Guild support: implementation plan (plan 3 of 7)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Members support their guild with 1 to 10 boosts a month at $3.50 each through Stripe Managed Payments; the guild's boosts set its level (I at 3, II at 5, III at 10), and the level shows as painted badges, framed and lead cards, "Supported by", a Discord Supporter role and the addon's thank-you line.

**Architecture:** A new `api/internal/support` package owns support: one Stripe subscription per (account, guild), quantity = boosts, created only through Checkout (Managed Payments forbids API-created subscriptions), updated through the API (quantity with proration, cancel at period end). Webhooks keep `guild_supports` in step; every change recomputes the guild's level into `guilds.support_level`. Levels, thresholds, price and perks live in one JSON file read by the API, web, bot and addon generator. Creator codes attach at checkout and creators' existing `InvoicePaid` / `ChargeRefunded` hooks pay their share.

**Tech Stack:** Go (stripe-go), Postgres, Astro + Svelte, Lua addon, Discord bot (`api/internal/discordbot`).

**Spec:** `docs/superpowers/specs/2026-12-06-free-app-and-guild-boosts-design.md` ("Support levels and perks", "Billing today, creators, comps", builder's calls).

**Verified in Stripe test mode 2026-12-06** (account with 8 Connect accounts): Managed Payments subscription Checkout with `adjustable_quantity` 1 to 10, Stripe-collected tax, quantity change 2 to 5 with proration, `cancel_at_period_end`, a second concurrent subscription for the same customer, and a Connect transfer funded by the Managed Payments invoice's charge all succeeded.

## Global Constraints

- Build mode: build, `go build ./... && go vet ./...` and `npx astro check` clean, touched tests only; reconcile at the end.
- Price $3.50 (350 cents, USD) per boost per month; 1 to 10 boosts per supporter per guild. Levels: I at 3 boosts, II at 5, III at 10 (guild total). One file, `data/support.json`, holds these numbers and the perk lists; nothing else hardcodes them.
- Managed Payments: `managed_payments[enabled]=true` on every support Checkout Session; product tax code `txcd_10000000`; API version `2025-08-27.basil`. Never create a subscription outside Checkout.
- Only a character in the guild may support it. When it leaves or is removed, the subscription is set to cancel at period end (no refund) and support ends then.
- Counted statuses: `active` and `past_due`. Effective level = max(`support_level_override`, earned level). Caffeine (guild 4) gets override 3 in the migration.
- Wording: "Supported by", "Supporter", "support"; the button says "Boost". No em dashes. No glows, pulses or gold names.
- Badges: `design/assets/brand/boost/boost-{1,2,3}-{size}.webp`, copied to `web/public/art/boost/`; framed panel `.ui-framed` at level II, `.ui-lead` with FrameCorners at level III.
- Production Stripe writes (live products, prices, the webhook endpoint) happen only in Task 8, each confirmed by the owner.

## Review Focus

1. Two webhooks for one subscription arrive out of order (`updated` before `checkout.session.completed`): the final row and level match Stripe.
2. A supporter changes boosts from 5 to 2 mid-month: the level drops at once (it counts current quantity), and the card loses its frame on next render.
3. A supporter whose character leaves the guild: renewal stops, support counts until period end, then the level recomputes.
4. A second checkout for a guild the account already supports: refused with 409 `already_supporting` and a pointer to change boosts, never a duplicate subscription.
5. A refunded invoice: the creator share is reversed (existing `ChargeRefunded`) and support for that period is not double counted.

---

### Task 1: Data, schema and the level

**Files:**
- Create: `data/support.json`; `api/internal/support/config.go` (embeds the JSON via a `go:generate` copy or `embed` from a package-local copy kept in sync by a test); `api/internal/support/level.go`; migration `api/internal/db/migrations/0111_guild_support.up.sql` / `.down.sql` (next free number)
- Test: `api/internal/support/level_test.go`

**Interfaces:**
- Produces: `data/support.json` = `{ "price_cents": 350, "currency": "usd", "max_boosts": 10, "levels": [ {"level":1,"boosts":3}, {"level":2,"boosts":5}, {"level":3,"boosts":10} ], "perks": { "all": [...], "1": [...], "2": [...], "3": [...] } }` with the perk strings from the spec.
- Produces: `func LevelFor(boosts int) int`; `func Effective(earned int, override *int) int`; `func NextLevel(boosts int) (level, boostsNeeded int, ok bool)`.
- Produces: table `guild_supports (id bigserial pk, guild_id bigint not null fk, user_id bigint not null fk, character_id bigint not null fk, boosts smallint not null check (boosts between 1 and 10), status text not null, stripe_subscription_id text unique, stripe_customer_id text not null, current_period_end timestamptz, cancel_at_period_end bool not null default false, creator_code text, created_at, updated_at)`, partial unique index on (guild_id, user_id) where status in ('active','past_due','incomplete'); columns `guilds.support_boosts int not null default 0`, `guilds.support_level smallint not null default 0`, `guilds.support_level_override smallint null check (between 1 and 3)`, `guilds.supporter_discord_role_id text null`; `update guilds set support_level_override = 3, support_level = 3 where id = 4`. Customers reuse the existing `stripe_customers` table.

- [ ] **Step 1:** Tests: `LevelFor` 0,2→0; 3,4→1; 5..9→2; 10,40→3; `Effective(1, &3)`=3, `Effective(2, nil)`=2; `NextLevel(6)` = (3, 4, true); `NextLevel(12)` ok=false; a test that `api/internal/support/support.json` equals `data/support.json` byte for byte.
- [ ] **Step 2:** Run `cd api && go test ./internal/support/`, expect FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat(api): guild support levels and schema`.

### Task 2: Checkout, change and cancel

**Files:**
- Create: `api/internal/support/gateway.go` (interface plus `stripe_gateway.go` real implementation and `fake_gateway_test.go`), `service.go`, `handler.go`, `store.go`
- Modify: `api/cmd/api/main.go` (wire and mount), `api/internal/server/server.go`, `api/internal/config/config.go`, `api/openapi.yaml`
- Test: `api/internal/support/handler_test.go`

**Interfaces:**
- Produces routes:
  - `GET /v1/guilds/{id}/support` → `{ level, boosts, override, next: {level, boosts_needed} | null, supporters: [{character, class, boosts}], mine: {boosts, renews_at, cancel_at_period_end} | null, perks }` (public; `mine` for the signed-in viewer).
  - `POST /v1/guilds/{id}/support/checkout` body `{ character_id, boosts, code? }` → `{ url }`. Checks membership of that character in the guild and that the account owns it; 409 `already_supporting` if a counted row exists; a creator `code` must pass `creators.CodeIsLive` or 422 `code`. Session: price from config, quantity `boosts`, `adjustable_quantity` 1..10, `managed_payments[enabled]=true`, customer reused from `stripe_customers` (created on first use), metadata and `subscription_data.metadata` `{guild_id, user_id, character_id, code}`, success URL `/guild/{slug}#support?thanks=1`, cancel URL `/guild/{slug}#support`.
  - `PATCH /v1/guilds/{id}/support` body `{ boosts }` → updates quantity with `proration_behavior=create_prorations`, also clears `cancel_at_period_end`.
  - `DELETE /v1/guilds/{id}/support` → `cancel_at_period_end=true`.
- Config: `STRIPE_SECRET_KEY` (exists), `STRIPE_SUPPORT_PRICE_ID` (required when support is enabled), server switch `SUPPORT_ENABLED` (default false; routes answer 404 when off).

- [ ] **Step 1:** Tests with the fake gateway: checkout by a non-member character is 403; boosts 0 or 11 is 422 naming `boosts`; second checkout is 409 `already_supporting`; the session request carries `managed_payments` and the metadata; PATCH changes quantity and recomputes level; DELETE sets cancel at period end and keeps the level until the period ends.
- [ ] **Step 2:** FAIL. **Step 3:** Implement; rate limit the three write routes per account with the existing `httpx.RateLimitByKey`. **Step 4:** PASS. **Step 5:** Commit `feat(api): guild support checkout, change and cancel`.

### Task 3: Webhook, creators and the daily reconcile

**Files:**
- Create: `api/internal/support/webhook.go`, `reconcile.go`; `api/cmd/api/support_daily.go`
- Modify: `api/cmd/api/main.go` (job name `support-daily`), `api/internal/creators/hooks.go` (only if its signatures need the support caller), `api/internal/config/config.go` (`STRIPE_SUPPORT_WEBHOOK_SECRET`)
- Test: `api/internal/support/webhook_test.go`, `reconcile_test.go`

**Interfaces:**
- Produces: `POST /v1/support/webhook` (signature verified with `STRIPE_SUPPORT_WEBHOOK_SECRET`; idempotent by event id in a `support_webhook_events` table). Handles `checkout.session.completed` (row upsert; `creators.AttributeCode` when a code is present), `customer.subscription.updated` / `.deleted` (status, quantity, period end, cancel flag), `invoice.paid` (`creators.InvoicePaid(ctx, userID, invoiceID)`), `charge.refunded` (`creators.ChargeRefunded`). Each change calls `RecomputeGuild(ctx, guildID)` which writes `support_boosts` and `support_level` and emits event `guild.support_level_changed` when the level moves.
- Produces: `support-daily` job: reconciles every non-ended row with Stripe, ends rows past `current_period_end` with cancel set, applies the leave rule (Task 4) as a backstop, recomputes every guild with rows.

- [ ] **Step 1:** Tests: out-of-order `updated` then `completed` ends in the right row; a replayed event id is a no-op; `deleted` drops the guild from level 2 to 1 when boosts fall from 5 to 4 overall; `invoice.paid` with a code calls the creators hook once; a bad signature is 400.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat(api): support webhooks, creator shares and daily reconcile`.

### Task 4: Leaving the guild and the Discord Supporter role

**Files:**
- Modify: the guild membership code where a character leaves or is removed from `guild_characters` (find the delete paths in `api/internal/guilds` and the roster sweep in `api/internal/bnetimport`) to call `support.CharacterLeft(ctx, guildID, characterID)`
- Modify: `api/internal/discordbot` (grant and remove `guilds.supporter_discord_role_id` for the supporter's linked Discord user on level-relevant changes, the same way `applications.go` grants the recruit role); guild settings API and web (`GuildDiscordSection.svelte`) to pick the Supporter role
- Test: `api/internal/support/leave_test.go`, `api/internal/discordbot/supporter_role_test.go`

- [ ] **Step 1:** Tests: removing the supporting character sets cancel at period end through the gateway; another character of the same account staying in the guild does not save it (support is tied to the character); an active supporter with a linked Discord account gets the role, and loses it when support ends.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat: support follows the character, Discord Supporter role`.

### Task 5: Web support surfaces

**Files:**
- Create: `web/public/art/boost/` (copy the badge webps), `web/src/components/support/SupportBadge.svelte` (`level`, `size` 20 | 28 | 56 | 72 | 128), `GuildSupport.svelte` (the Support tab from the mock: levels panel, "Yours from your first boost", price block, supporters list, Boost / change / cancel controls), `SupportProgress.svelte` (the nav card, into plan 2's `NavGuild` slot `support`), `web/src/pages/support.astro` (public explainer from the spec's perk lists)
- Modify: `GuildTabs.svelte` (add `support`, label "Support"), the guild page header (level badge, "Supported by" line with up to 4 names then "and N more", framed / lead treatment), `web/public/_redirects` (`/premium`, `/premium/*`, `/checkout*` now 301 to `/support`), `lib/nav.ts` (`GUILD_PAGES` gains Support)
- Test: `SupportBadge.test.ts`, `GuildSupport.test.ts`, `web/src/lib/support.test.ts`

- [ ] **Step 1:** Tests: badge picks `boost-2-56.webp` for level 2 at size 56 and renders nothing at 0; the Support tab shows "4 more for level III" with 6 boosts; a member with no support sees Boost with a 1..10 picker defaulting to 1 and a character picker of their characters in the guild; a supporter sees their boosts with change and cancel; the "Supported by" line lists 4 names then "and 2 more" for 6 supporters.
- [ ] **Step 2:** FAIL. **Step 3:** Build from the mock; perk text and numbers come from `data/support.json`. **Step 4:** PASS. **Step 5:** Commit `feat(web): guild support tab, badges and supported-by`.

### Task 6: Header image and guild tag (level I perks)

**Files:**
- Modify: migration from Task 1 or a new one: `guilds.header_key text null`, `guilds.tag text null check (tag ~ '^[A-Za-z0-9]{2,5}$')`
- Create: `api/internal/guilds/header.go` (`PUT/DELETE /v1/guilds/{id}/header`, same pipeline and limits as `crest.go`, 1600 x 400 webp), web settings control next to `GuildCrestSettings.svelte`
- Modify: guild page header and recruiting card (header image when level ≥ 1), roster and character pages (tag beside member names when level ≥ 1), Discord raid posts (`raids_discord.go`: header image as the embed image when level ≥ 1)
- Test: `api/internal/guilds/header_test.go`, web tests beside the touched components

- [ ] **Step 1:** Tests: header upload by a non-officer is 403; a level 0 guild's page renders no header image even if one is stored; the tag shows at level 1; the raid post embed carries the image at level 1 and not at 0.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat: guild header image and tag for supported guilds`.

### Task 7: Addon thank-you line and tooltip badge

**Files:**
- Modify: `api/internal/addon/outbox.go` (message kinds `support.thanks` `{guild, boosts}` once per new support, and `support.roster` `{guild_id, supporters: [names], level}` on change); addon handling in `addon/ForeverSixty/` (post one guild-chat line from the supporter's own client: "{name} is now supporting the guild on Forever Sixty", and a "Supporter" tooltip line for listed names); `addon/ForeverSixty/Locale.lua`
- Test: `api/internal/addon/outbox_test.go`, `addon/tests/support_spec.lua`

- [ ] **Step 1:** Tests: a new support queues exactly one `support.thanks` for that account; the addon posts it once even if delivered twice; the tooltip shows "Supporter" for a listed name only.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat(addon): support thank-you line and supporter tooltip`.

### Task 8: Land and go live (owner confirms each production write)

- [ ] **Step 1:** Integrator merges, builds, pushes once with `SUPPORT_ENABLED=false`; the API migrates on deploy.
- [ ] **Step 2 (owner confirms):** in live Stripe create product "Guild boost" (tax code `txcd_10000000`) and price 350 USD monthly; store the price id as `STRIPE_SUPPORT_PRICE_ID`; create the webhook endpoint `https://api.foreversixty.gg/v1/support/webhook` for the five events, secret to `STRIPE_SUPPORT_WEBHOOK_SECRET` in Secret Manager.
- [ ] **Step 3 (owner confirms):** create Cloud Scheduler job `support-daily` (daily, same pattern as the other jobs).
- [ ] **Step 4 (owner confirms):** set `SUPPORT_ENABLED=true`; the owner makes one real 1-boost purchase for Caffeine and cancels it, and the integrator checks the row, level and webhook log.
