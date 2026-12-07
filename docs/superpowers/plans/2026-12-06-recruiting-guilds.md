# Recruiting guilds: implementation plan (plan 4 of 7)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A public Recruiting guilds page on the web, over a richer recruiting card (play style, loot rules, language, structured raid days and hours), ranked by support level, with the Featured row and the home page Featured places.

**Architecture:** One migration adds structured recruiting fields to `guilds`. `GET /v1/guilds/recruiting` grows filters, paging and ranking while staying backward compatible for the shipped iOS app (every existing field keeps its name and meaning; new fields are additive). The web `/guild` landing becomes the directory, keeping its name search on top. The officer recruit editor gains the new fields.

**Tech Stack:** Go API, Postgres, Astro + Svelte.

**Spec:** `docs/superpowers/specs/2026-12-06-free-app-and-guild-boosts-design.md` ("Guild extensions", "Support levels and perks", builder's calls on ranking and Featured).

**Depends on:** plan 3 (`guilds.support_level smallint not null default 0`, the effective level including the owner override). If plan 3 has not landed, read the level as 0.

## Global Constraints

- Build mode: build, `go build ./... && go vet ./...` and `npx astro check` clean, touched tests only; reconcile at the end.
- Play style values: `casual`, `semi_hardcore`, `hardcore`; labels "Casual", "Semi-hardcore", "Hardcore".
- Loot values: `loot_council`, `dkp`, `epgp`, `soft_reserve`, `gdkp`, `master_loot`; labels "Loot council", "DKP", "EPGP", "Soft reserve", "GDKP", "Master loot".
- Language: lowercase ISO 639-1 code, default `en`; the web shows the language's own name.
- Schedule: up to 7 entries `{ "day": 0-6 (0 = Sunday), "start": "HH:MM", "end": "HH:MM" }` in the guild's `raid_timezone`; an end before start means it runs past midnight.
- Ranking: support level descending (3, 2, 1, 0), then match score, then `recruit_updated_at` descending.
- Featured row: up to 3 level III guilds that match the current filters, rotated daily by a hash of (guild id, UTC date); also listed in their normal place below.
- Home Featured places: up to 4 guilds at level II or III, recruiting, same daily rotation, shown on `/` as framed cards.
- Card treatment follows the mock: level I logo and header image, level II `.ui-framed`, level III `.ui-lead` with FrameCorners, badge `boost-{level}-128.webp` in the card's corner, footer "Supported by N members". No glows, no gold names.
- iOS compatibility: `guild_id`, `name`, `faction`, `schedule`, `needs`, `crest_url` stay on every row with today's meaning; the default page size for a request without `limit` stays 20.

## Review Focus

1. A viewer in a different time zone from the guild: raid times show in the viewer's zone (browser `Intl` zone sent as `tz`), and an evening raid that crosses midnight lands on the right day.
2. A guild that opened recruiting before this change (no schedule, free-text nights): it still lists, shows its text nights, and is never excluded by a day filter it cannot answer (it sorts after guilds that match).
3. Filters that match nothing: an empty state that offers clearing filters, never a blank page.
4. A hostile `tz` or out-of-range `day`: 422 with the field named, not a 500.
5. A level III guild that does not match the filters never appears in Featured.

---

### Task 1: Migration and card fields

**Files:**
- Create: `api/internal/db/migrations/0110_recruit_details.up.sql`, `.down.sql` (use the next free number at build time)
- Modify: `api/internal/guilds/recruit.go`, `recruit_handler.go`, `api/openapi.yaml`
- Test: `api/internal/guilds/recruit_test.go`

**Interfaces:**
- Produces: columns `recruit_play_style text null check (in the three values)`, `recruit_loot text null check (in the six values)`, `recruit_language text not null default 'en' check (~ '^[a-z]{2}$')`, `recruit_schedule jsonb not null default '[]'`. `RecruitCard` gains `play_style *string`, `loot *string`, `language string`, `schedule []RecruitSlot` where `type RecruitSlot struct { Day int; Start, End string }`. `PATCH /v1/guilds/{id}/recruit` accepts them; `RaidNights.Upcoming` falls back to the next 3 dates from the schedule when no raid is planned.

- [ ] **Step 1:** Tests: PATCH with each new field round-trips through GET; `play_style: "chill"` is 422 naming `play_style`; 8 schedule entries is 422; `start: "25:00"` is 422; a guild with a schedule and no planned raids shows 3 upcoming times.
- [ ] **Step 2:** Run `cd api && go test ./internal/guilds/ -run Recruit`, expect FAIL.
- [ ] **Step 3:** Migration plus validation in the handler (fail fast, field-named errors, the existing error envelope).
- [ ] **Step 4:** Run, expect PASS. **Step 5:** Commit `feat(api): structured recruiting details`.

### Task 2: The directory endpoint

**Files:**
- Modify: `api/internal/guilds/recruiting.go`, `handler.go:119`, `api/openapi.yaml`
- Test: `api/internal/guilds/recruiting_test.go`

**Interfaces:**
- Consumes: Task 1 columns; `guilds.support_level` from plan 3.
- Produces: query params `role` (tank|healer|damage), `class`, `spec`, `faction`, `region`, `ruleset`, `days` (comma list 0-6, in the viewer's zone), `after` and `before` (HH:MM in the viewer's zone), `tz` (IANA, default UTC), `play_style`, `loot`, `language`, `page` (1-based), `limit` (default 20, max 48). Response `{ "guilds": [...], "featured": [...], "total": n, "page": p }` when `page` or any new param is present; the bare legacy request keeps returning the old array shape (check how iOS decodes it and keep exactly that). Each row adds `level`, `supporters`, `play_style`, `loot`, `language`, `schedule_local` (slots converted to the viewer's zone), `pitch`, `wanted`, `members`, `path`, `header_url` (null until plan 3's header image exists).
- Produces: `func FeaturedGuilds(ctx context.Context, q RecruitingQuery, now time.Time, n int) ([]RecruitingGuild, error)` reused by Task 4.

- [ ] **Step 1:** Tests: ordering by level then match then recency; the legacy request returns the legacy shape byte-compatible on a fixture; `days=5&after=19:00&tz=America/Chicago` matches a guild raiding Saturday 01:30 UTC (Friday 19:30 Chicago); Featured holds at most 3, only level 3, only filter matches, and is stable for a fixed date; `tz=Mars/Base` is 422.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement; time zone conversion in Go (`time.LoadLocation`), not SQL. Cache stays 60 s keyed by the full query.
- [ ] **Step 4:** Run, expect PASS. **Step 5:** Commit `feat(api): recruiting directory filters, ranking and featured`.

### Task 3: Recruiting guilds page

**Files:**
- Modify: `web/src/pages/guild.astro`, `web/src/components/guild/GuildLanding.svelte` (name search stays at the top)
- Create: `web/src/components/guild/directory/Directory.svelte`, `DirectoryFilters.svelte`, `GuildCard.svelte`, `FeaturedRow.svelte`, `web/src/lib/guild/directory.ts` (query state in the URL, fetch, labels from one table shared with the editor)
- Modify: `web/src/lib/nav.ts` (the Guilds door label becomes "Recruiting guilds")
- Test: `web/src/lib/guild/directory.test.ts`, `GuildCard.test.ts`

**Interfaces:**
- Consumes: Task 2 response.
- Produces: `GuildCard` with props `{ guild, level }` reused by Task 4 and by plan 5's Radar previews.

- [ ] **Step 1:** Tests: filter state round-trips through the URL query; `GuildCard` renders `ui-framed` at level 2, `ui-lead` plus four corners at level 3, the badge image for levels 1 to 3 and none at 0, and "Supported by 6 members"; the browser zone is sent as `tz`.
- [ ] **Step 2:** Run `cd web && npx vitest run src/lib/guild/directory.test.ts src/components/guild/directory`, expect FAIL.
- [ ] **Step 3:** Build from the mock's Recruiting guilds screen (filters in a left column at 1280 px and up, stacked above under it; day chips; Featured row above results; paging at the bottom).
- [ ] **Step 4:** Run, expect PASS. **Step 5:** Commit `feat(web): recruiting guilds directory`.

### Task 4: Officer editor and home Featured places

**Files:**
- Modify: `web/src/components/guild/recruit/RecruitEdit.svelte`, `RecruitCard.svelte`; `web/src/pages/index.astro`
- Create: `web/src/components/home/FeaturedGuilds.svelte`; API route `GET /v1/guilds/featured?n=4` in `api/internal/guilds/handler.go` using `FeaturedGuilds` with level ≥ 2
- Test: `RecruitEdit.test.ts`, `FeaturedGuilds.test.ts`, `api/internal/guilds/recruiting_test.go` (featured route)

- [ ] **Step 1:** Tests: the editor saves play style, loot, language and a schedule built from day chips plus start and end times; home renders up to 4 featured cards and nothing (no heading) when the list is empty; the API route returns only level 2 and 3.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit `feat: recruiting editor details and home featured guilds`.

### Task 5: Land

- [ ] Integrator merges, builds, pushes once; after deploy, the API migrates; check `/guild` and `/v1/guilds/recruiting` (legacy request) on production.
