# Application chat, reply speed and Maybe: implementation plan (plan 6 of 7)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Applicants and officers talk in a message thread on each application, mirrored to the guild's recruiting Discord channel; each guild shows how fast it usually replies; raid sign-ups gain a Maybe answer everywhere.

**Architecture:** A messages table hangs off `guild_applications`. The site is the source of truth; the bot mirrors each message into a Discord thread started from the application's existing post and offers a Reply button that opens a modal (HTTP interactions only, no gateway). Reply speed is computed from stored timestamps. Maybe is a fifth sign-up state added to the database constraint, API, web, bot and addon.

**Tech Stack:** Go, Postgres, Astro + Svelte, Discord bot (`api/internal/discordbot`, interactions at `/v1/discord/interactions`), Lua addon.

**Spec:** `docs/superpowers/specs/2026-12-06-free-app-and-guild-boosts-design.md` ("Guild extensions").

## Global Constraints

- Build mode: build, compile and type checks clean, touched tests only; reconcile at the end.
- Messages: up to 1000 characters, plain text, rendered escaped; only the applicant and the guild's verified officers read or write a thread; a decided application stays readable but closes to new messages 14 days after the decision.
- Reply speed: median time from `created_at` to the first officer message or the decision, whichever comes first, over applications in the last 90 days; shown only with at least 3 such applications. Copy: "Usually replies within {n} hours" under 48 hours, else "within {n} days".
- Sign-up states: `in`, `late`, `bench`, `maybe`, `out`; labels Going, Late, Bench, Maybe, Can't. Maybe does not count toward the roster's confirmed totals or comp, is listed in its own group, and gets the day-before reminder.
- This reverses the earlier rejection of `maybe` (`raids_signup_handler_test.go:162`, `cmd_signup_test.go:126`); those tests change to accept it.
- No em dashes.

## Review Focus

1. An officer replies from Discord whose Discord account is not linked to a verified officer: refused with an ephemeral message, nothing stored.
2. A message containing markdown, mentions (`@everyone`) or HTML: shown as text on the site and posted to Discord with mentions disabled.
3. Old addon builds that do not know `maybe` receive a roster containing it: they show it as Bench rather than erroring (check the addon's unknown-state branch).
4. A guild with 2 applications in 90 days shows no reply-speed line, never "0 hours".
5. The applicant withdraws: the thread closes at once and the Discord thread is archived.

---

### Task 1: Messages API and notifications

**Files:**
- Create: migration `guild_application_messages (id bigserial pk, application_id bigint not null fk on delete cascade, author_user_id bigint not null fk, author_role text not null check (author_role in ('applicant','officer')), body text not null check (char_length(body) between 1 and 1000), discord_message_id text null, created_at timestamptz not null default now())`; `api/internal/guilds/application_messages.go`, `application_messages_handler.go`
- Modify: `api/internal/guilds/handler.go`, `api/openapi.yaml`, `api/internal/events/catalogue.go` (kinds `application.message` to the applicant, `application.message.officer` to officers)
- Test: `api/internal/guilds/application_messages_test.go`

**Interfaces:**
- Produces: `GET /v1/guilds/{id}/applications/{appID}/messages`, `POST` same path body `{ body }` → the message. `func (s *Service) PostApplicationMessage(ctx context.Context, appID, userID int64, role string, body string, discordMessageID *string) (Message, error)` reused by the bot.

- [ ] **Step 1:** Tests: a member who is not an officer gets 403; the applicant can post; 1001 characters is 422; posting 15 days after a decision is 409 `thread_closed`; posting emits the right event kind.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat(api): application message threads`.

### Task 2: Discord mirror

**Files:**
- Modify: `api/internal/discordbot/recruit_channel.go`, `application_press.go` (start a thread on the application post on the first message; post each message with `allowed_mentions: {parse: []}`; add a Reply button; Reply opens a modal whose submit calls `PostApplicationMessage` as officer after checking the presser is a verified officer through the linked account)
- Test: `api/internal/discordbot/application_thread_test.go`

- [ ] **Step 1:** Tests: first message creates the thread, later ones post into it; a modal submit from an unlinked user is refused and stores nothing; `@everyone` in a body posts with mentions disabled.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat(bot): application threads in the recruiting channel`.

### Task 3: Web thread and reply speed

**Files:**
- Create: `web/src/components/guild/applications/ApplicationThread.svelte`
- Modify: `GuildApplications.svelte`, `MyApplication.svelte`, `RecruitCard.svelte`, plan 4's `GuildCard.svelte`; API `recruit.go` and `recruiting.go` add `reply_hours *int` computed per the constraint
- Test: `ApplicationThread.test.ts`, `api/internal/guilds/reply_speed_test.go`

- [ ] **Step 1:** Tests: reply speed is null with 2 applications, 6 with medians of 4, 6 and 30 hours; the card shows "Usually replies within 6 hours"; the thread renders escaped text and disables the box when closed.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat: application threads on the web and reply speed`.

### Task 4: Maybe everywhere

**Files:**
- Create: migration altering the `guild_raid_signups.state` check to include `maybe`
- Modify: `api/internal/guilds/raids_signup*.go` (validation, totals exclude maybe, reminders include it), `raids_signup_handler_test.go:162`; `api/internal/discordbot/signup_card.go`, `press.go`, `cmd_signup.go`, `cmd_signup_test.go:126`; `web/src/components/guild/SignupSegments.svelte`, `RaidSignupStrip.svelte`; addon raid answer and roster (`api/internal/guilds/raid_answer_addon.go`, `raid_roster_addon.go`, the addon's raid frames and `Locale.lua`); iOS and Android sign-up controls if they render a fixed state list
- Test: the touched packages' sign-up tests, `addon/tests/raid_spec.lua`

- [ ] **Step 1:** Tests: `{"state":"maybe"}` is accepted; maybe is excluded from confirmed totals and listed in its own group; the Discord card shows five buttons in the order Going, Late, Bench, Maybe, Can't; the addon renders Maybe and an unknown state as Bench.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat: maybe sign-ups`.

### Task 5: Land

- [ ] Integrator merges, builds, pushes once; the API migrates on deploy; ship the addon through its normal release.
