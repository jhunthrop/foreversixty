# Guild analytics and link previews: implementation plan (plan 7 of 7)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Officers of level II and III guilds see who looks at their guild and how they compare; level II and III guilds get a custom link preview image when their guild page is shared.

**Architecture:** The web sends a first-party view beacon for guild pages and recruiting cards; the API stores one row per guild, day, source and hashed viewer, and serves a 30-day summary with a comparison against similar recruiting guilds. Link previews are rendered by the API as a PNG per guild and referenced by the worker's existing per-guild meta (`web/src/lib/report/og-meta.ts`).

**Tech Stack:** Go (image rendering with the repo's existing image libraries; check `api/internal/guilds/crest.go` for what is already imported), Postgres, Astro + Svelte, Cloudflare worker (`web/src/worker.ts`).

**Spec:** `docs/superpowers/specs/2026-12-06-free-app-and-guild-boosts-design.md` (level II perks, builder's call on analytics).

**Depends on:** plan 3 (`support_level`, header image), plan 4 (recruiting card impressions).

## Global Constraints

- Build mode: build, compile and type checks clean, touched tests only; reconcile at the end.
- No third-party tracking. A viewer is `sha256(daily_salt || account id or IP + user agent)`; the salt rotates daily and is never stored with the rows; raw IPs are never stored.
- One row per (guild, day, source, viewer hash); sources `page` and `card`. Rows older than 400 days are purged by the daily job.
- Officers see 30 days: page views and card impressions per day, applications started, the class and spec mix of signed-in viewers (aggregate counts only, a class shows only with 3 or more viewers), and "how you compare": their 30-day page views against the median of recruiting guilds in the same region and ruleset.
- Analytics and the custom preview are level II and III; lower levels see a short line naming the level that unlocks it and linking to the Support tab.
- Preview image 1200 x 630: header image (or the cave art when none) under the round-5 veil, crest, guild name in Marcellus, region and ruleset, progression line, recruiting needs when open, the level badge.
- No em dashes.

## Review Focus

1. A bot or crawler hammering the beacon: per-IP rate limit, and requests without a guild page referer from our origin are dropped.
2. A guild renamed after its preview was cached: the image URL carries a version so the new name shows.
3. A tiny guild with 1 to 2 signed-in viewers of a class: the class does not show (no identifying counts).
4. A level II guild drops to I: the preview falls back to the generic card on the next render.
5. The beacon must never slow the page: sent with `navigator.sendBeacon` after load, failures ignored.

---

### Task 1: View beacon and storage

**Files:**
- Create: migration `guild_views (guild_id bigint not null fk, day date not null, source text not null check (source in ('page','card')), viewer text not null, class text null, spec text null, primary key (guild_id, day, source, viewer))`; `api/internal/guilds/views.go`, `views_handler.go`
- Modify: the daily job that already runs housekeeping (or `support-daily` from plan 3) to purge rows older than 400 days
- Create (web): `web/src/lib/guild/view-beacon.ts`, called from the guild page and from plan 4's `GuildCard` when it scrolls into view (once per card per page load)
- Test: `api/internal/guilds/views_test.go`, `web/src/lib/guild/view-beacon.test.ts`

**Interfaces:**
- Produces: `POST /v1/guilds/{id}/views` body `{ source }`, 204 always on accepted input, rate limited per IP.

- [ ] **Step 1:** Tests: two views by the same viewer on one day store one row; a different day stores another; class and spec come from the signed-in viewer's selected character; the beacon fires once per card.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat: first-party guild view counts`.

### Task 2: Officer analytics

**Files:**
- Create: `GET /v1/guilds/{id}/analytics` (officers; 403 otherwise; 402-free: lower levels get `{ locked: true, unlock_level: 2 }`), `web/src/components/guild/GuildAnalytics.svelte` in the guild's officer area (a new tab "Analytics" in `GUILD_PAGES` for officers)
- Test: `api/internal/guilds/analytics_test.go`, `GuildAnalytics.test.ts`

- [ ] **Step 1:** Tests: 30 daily points; the comparison median uses only recruiting guilds in the same region and ruleset; a class with 2 viewers is hidden; a level I guild gets `locked`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement; charts follow the site's existing chart styling. **Step 4:** PASS. **Step 5:** Commit `feat: guild analytics for officers`.

### Task 3: Custom link preview

**Files:**
- Create: `api/internal/guilds/og_image.go` (`GET /v1/guilds/{id}/og.png?v=`), cached by the worker for a day
- Modify: `web/src/lib/report/og-meta.ts:119` (guild `og:image` points at the API image with `v` = a hash of name, level, header key and progression when level ≥ 2, else the generic site card)
- Test: `api/internal/guilds/og_image_test.go` (golden PNG within tolerance), `web/src/lib/report/og-meta.test.ts`

- [ ] **Step 1:** Tests: level 2 meta uses the API image URL with a version; level 1 uses the generic card; the image renders the guild name and is 1200 x 630.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat: custom guild link previews`.

### Task 4: Land

- [ ] Integrator merges, builds, pushes once; after deploy, share a level II guild link in Discord and check the preview.
