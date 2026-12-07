# Looking for guild, Radar and match emails: implementation plan (plan 5 of 7)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Players mark a character as looking for a guild and appear on a public Looking for guild page; officers invite them to apply; supported guilds get the Recruitment Radar in Discord (level II 5 a day, level III 10 a day); opted-in players get weekly match emails.

**Architecture:** One table of opt-in listings keyed by character, joined to the existing character directory for class, level and gear. The API serves the listing editor and a filtered, paged directory. A daily `recruit-radar` job matches listings to recruiting guilds and posts to the guild's recruiting channel through the bot; a weekly `match-mail` job sends match emails through the existing mailer. Live now (Twitch, YouTube) is deferred and not built.

**Tech Stack:** Go, Postgres, Astro + Svelte, Discord bot, Resend mailer (`api/internal/mail`).

**Spec:** `docs/superpowers/specs/2026-12-06-free-app-and-guild-boosts-design.md` ("Guild extensions", level II and III perks, builder's calls on Radar and match emails).

**Depends on:** plan 3 (`guilds.support_level`), plan 4 (`RecruitSlot`, the directory's time zone handling and filter labels, `GuildCard`).

## Global Constraints

- Build mode: build, compile and type checks clean, touched tests only; reconcile at the end.
- Opt-in only. A listing exists only after the character's owner turns it on; turning it off deletes the row. Listings expire 30 days after their last update unless refreshed (one click).
- Listing fields: `role` (tank|healer|damage), `spec`, `availability` (`RecruitSlot` list in the player's zone, up to 7), `note` (up to 300 characters), `language`, `play_style` (optional, same three values as plan 4), `email_matches` (bool, needs a verified email on the account).
- Radar: only guilds at level II (5 a day) or III (10 a day) with recruiting open and a recruiting channel set; never the same character to the same guild twice in 30 days; match = wanted class/spec or role, then availability overlap, then language.
- Match emails: at most one a week per player, up to 3 matching recruiting guilds, level III first, then the directory ranking; every email has a one-click unsubscribe that clears `email_matches`.
- Privacy: add the listing, Radar and match emails to `web/src/content/pages/privacy.md` in plain words.
- Invite to apply: an officer of a recruiting guild sends one invite per character per 30 days, at most 20 a day per guild; the player receives it through the existing events router (app push, opted-in Discord DM) linking to the guild's recruit page.
- No em dashes; game words only.

## Review Focus

1. A character that leaves the directory (opt-out from `remove-my-character`) also loses its listing at once.
2. A player whose availability crosses midnight in their zone matches a guild raiding the same hours in another zone.
3. A guild that drops from level II to I stops receiving Radar the next day.
4. A player with no verified email cannot switch on match emails (the switch says why).
5. A duplicated daily job run (Scheduler retry) posts nothing twice.

---

### Task 1: Listings API

**Files:**
- Create: migration `lfg_listings (character_id bigint pk fk, user_id bigint not null fk, role text not null, spec text null, availability jsonb not null default '[]', note text not null default '', language text not null default 'en', play_style text null, email_matches bool not null default false, updated_at timestamptz not null, expires_at timestamptz not null)`; `lfg_invites (guild_id, character_id, sent_at, primary key (guild_id, character_id, sent_at))`; `api/internal/lfg/` (`store.go`, `handler.go`, `service.go`)
- Modify: `api/cmd/api/main.go`, `api/internal/server/server.go`, `api/openapi.yaml`, the directory opt-out path (`api/internal/directory`) to delete listings
- Test: `api/internal/lfg/handler_test.go`

**Interfaces:**
- Produces: `PUT /v1/characters/{id}/lfg` (owner only; body the fields above), `DELETE /v1/characters/{id}/lfg`, `POST /v1/characters/{id}/lfg/refresh`, `GET /v1/lfg?role&class&spec&faction&region&ruleset&days&after&before&tz&language&play_style&page&limit` → `{ players: [{ character: {name, class, spec, level, faction, region, ruleset, crest_url, path, gear_score}, role, availability_local, note, language, play_style, updated_at }], total, page }`, `POST /v1/guilds/{id}/lfg-invites` body `{ character_id }`.
- Reuse plan 4's slot validation and time zone conversion (move them to a shared file in `guilds` or a small `schedule` package if plan 4 left them private).

- [ ] **Step 1:** Tests: a non-owner PUT is 403; note of 301 characters is 422; expired listings never list; the directory opt-out deletes the listing; a second invite inside 30 days is 409 `already_invited`; the 21st invite of the day is 429.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat(api): looking for guild listings and invites`.

### Task 2: Looking for guild page and the listing editor

**Files:**
- Create: `web/src/pages/looking-for-guild.astro`, `web/src/components/lfg/LfgDirectory.svelte`, `LfgFilters.svelte`, `PlayerCard.svelte`, `LfgEditor.svelte` (on the account's character page and in the character selector menu), `web/src/lib/lfg.ts`
- Modify: `web/src/lib/nav.ts` (Guilds section gains "Looking for guild" `/looking-for-guild`, icon `search`), `web/src/content/pages/privacy.md`
- Test: `web/src/lib/lfg.test.ts`, `PlayerCard.test.ts`, `LfgEditor.test.ts`

- [ ] **Step 1:** Tests: filters round-trip through the URL; `PlayerCard` shows crest, name, spec, level, availability in the viewer's zone, note and an "Invite to apply" button only for an officer of a recruiting guild; the editor disables match emails without a verified email and shows why.
- [ ] **Step 2:** FAIL. **Step 3:** Build from the mock's Looking for guild screen without the Live now strip. **Step 4:** PASS. **Step 5:** Commit `feat(web): looking for guild page and listing editor`.

### Task 3: Recruitment Radar

**Files:**
- Create: `api/internal/lfg/radar.go`, `api/cmd/api/recruit_radar.go`, table `radar_sent (guild_id, character_id, sent_on date, primary key (guild_id, character_id, sent_on))`
- Modify: `api/internal/discordbot` (a Radar embed posted to the recruiting channel: crest, name, spec, availability in the guild's zone, note, and a link to the player's card)
- Test: `api/internal/lfg/radar_test.go`

- [ ] **Step 1:** Tests: level II gets at most 5, level III at most 10, level I and 0 none; no repeat within 30 days; running twice the same day sends nothing new; best matches first.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat: recruitment radar`.

### Task 4: Match emails

**Files:**
- Create: `api/internal/lfg/matchmail.go`, `api/cmd/api/match_mail.go`, the email template beside the existing ones in `api/internal/mail`, unsubscribe route `GET /v1/lfg/unsubscribe?token=` (signed token, no sign-in)
- Test: `api/internal/lfg/matchmail_test.go`

- [ ] **Step 1:** Tests: only listings with `email_matches` and a verified email; at most once in 7 days; up to 3 guilds, level III first; the unsubscribe token clears the flag and a tampered token is 400.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat: weekly guild match emails`.

### Task 5: Land

- [ ] Integrator merges, builds, pushes once. **Owner confirms:** Cloud Scheduler jobs `recruit-radar` (daily) and `match-mail` (weekly).
