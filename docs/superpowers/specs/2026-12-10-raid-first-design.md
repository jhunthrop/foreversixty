# Raid first: remove guides, builds, leveling and rotation advice

Date: 2026-12-10. Owner request, same day.

## Intent

Forever Sixty becomes the one place a Forever player and guild go for end-game raiding. The owner's verdict on guides, the talent planner, builds and rotation advice is that they are hokey and read as AI slop. Leveling BiS and in-game talent help do not serve end-game raiding either. All of them come out of every surface: the website, the iOS and Android apps, the addon, the companion, the API, and the data and sim jobs that feed them.

## Goals

- No guide, planner, build, leveling-BiS or rotation-advice surface remains anywhere a player can reach.
- Everything that stays works unchanged for a level 60 raider: raid BiS and gear, the sim, logs, reports, rankings, guild raid tools, characters, companion sync, boosts and the account.
- Every removed URL answers with a permanent redirect to its closest raid page. Nothing 404s that used to be linked or indexed.
- The code, data, jobs, tests and docs behind the removed features are deleted, not hidden (CLAUDE.md: delete dead code completely).

## Non-goals

- No new raid features in this change. The home page is re-led by what already exists, not by new panels.
- No redesign of the surfaces that stay beyond removing links, doors and sections that point at removed features.

## Anti-goals

- A half-removed product: the website saying one thing and the addon another. Everything ships in one cutover.
- Breaking what stays by pulling a shared module out from under it (see Coupling, below).
- Dead links: a removed page that 404s from search, a bookmark, a Discord message or a go-link.

## What stays and what goes

**Stays:**
- level 60 raid BiS and gear: one BiS page per spec, at `/bis/:class/:spec`;
- the sim, run on the player's own talents and gear, plus one default raid build per spec when they have no character;
- the sim's measured cast timeline, which is data, not advice;
- logs, reports, rankings and tiers;
- guild raid tools: schedule, assignments, raid planner, loot council, raid drops, raid prep, ready check and officer tools;
- characters and Battle.net import;
- the companion's sync of exports and messages;
- boosts, support and the account;
- stat weights, scale factors and the enchant and consumable plans at 60.

**Goes:**
- **Guides:** every class and spec guide page, the guide content collection and its guards.
- **Talent planner:** `/planner`, saved builds (`/v1/builds`), shared builds (`/b/:id`), `/sim/talents`, "copy for game" (FSB1).
- **Builds:** build catalogues, the addon's builds window and pane, the build follower, talent glow and talent clicks, and the build half of the addon inbox.
- **Leveling:**
  - leveling BiS bands (20 to 59) on every surface, along with leveling talent orders and leveling plans;
  - upgrade suggestions for characters below 60 on home, the character page and Discord.
- **Rotation advice:**
  - rotation guides and priority lists, and the addon's rotation helper and Rotation tab;
  - rotation notes and cards on sim results;
  - rotation adherence on last raid and in the Forever Score.
- **App screens:** the phone apps' Guides, Planner and Talents screens and their search scopes. Tiers and What changed move out of the Guides screen and stay.

## Coupling: what stays but depends on removed code

These must be moved before anything is deleted.

1. **Raid builds live in guide markdown.**
   - The fields: `raidBuild`, `build`, `recommendedRaces` and `styles` in `web/src/content/guides/<class>/<spec>.md`.
   - Who reads them: the raid BiS ranker, `sim/request`, `dps-per-point`, `tools/bis-inputs-hash.sh` and `tools/activate-build.sh`.
   - The fix: move these fields to `data/curated/raid-builds.json`, keyed by spec, and point every reader at it.
   - The talent carry-by-name step in `activate-build.sh` moves with them.
2. **Raid BiS is produced by the leveling ranker** (`sim/cmd/leveling-bis`). Trim it to band 60 and the raid pass, and rename it `sim/cmd/raid-bis`. Every reader of band lists becomes 60 only:
   - web BiS, `api/internal/bis` (guild readiness, loot, roster);
   - the addon's `Data.bis`, `/app/bis/{spec}/{band}`;
   - Discord upgrades.
3. **The addon's `Follow.lua` is its spec and character context.**
   - The fix: split `currentSpec`, `bisSpec`, `sameCharacter`, `messages` and `load` into a new `Context.lua`.
   - What goes: only the follower.
   - `Talents.lua` keeps its reading code, because the export's talents section and inspect use it.
   - Dual spec (2.0.65) keeps working.
4. **Shared web modules under `lib/guides` and `lib/planner`** are imported by about 100 files that stay. Before deleting the rest, move them to neutral homes:
   - `config.ts` holds `API_BASE_URL`;
   - also `fs1`, `load`, `items`, `rules`, `types`, `reference`, `derive` and `store`;
   - also the guide copy and helpers that the changelog, 404 and tiers use.

   Rename `web/src/fixtures/planner` to `web/src/fixtures/build-data`. It is general test data.
5. **The addon inbox** keeps raid assignments and sim results; only its builds half goes.
6. **The log coach personas** (`tools/coach/starter_*`) read guide rotation and priority text.
   - They are rewired to the curated APL and `raid-builds.json`.
   - Any persona text that is rotation advice goes with the rest.
7. **Search, SEO, OG images, the sitemap and app links** drop their guide and talent entries.
   - Existing redirects that point at `/guides` are retargeted so no chain forms.

## Old URLs

Every redirect is permanent (301). Today redirects live in two places:
- `web/public/_redirects`;
- `web/src/worker.ts` for `/b/*`. Drop that route from `run_worker_first` and move it to `_redirects`.

| Removed | Redirects to |
|---|---|
| `/guides`, `/guides/:class` | `/bis` |
| `/guides/:class/:spec` | `/bis/:class/:spec` |
| `/planner` (with any query) | `/sim` |
| `/b/:id`, `/b-unavailable`, `/sim/talents` | `/sim` |
| `/bis/:c/:s/:band` (every band, including 60) | `/bis/:c/:s` |
| `/classes`, `/zones*`, `/dungeons*`, `/search` | `/bis` (were `/guides`) |

Two more things change:
- **Go-links in the database:** links to `/guides` or `/planner` are rewritten in one data fix.
- **App deep links** for guides, planner and builds come out of `apps/shared/links.json`, and `sync:app-links` regenerates the association files.

## Tenets and docs

- **`docs/tenets.md`:**
  - #3 is about rotation lines, so it is dropped;
  - #2, #8 and #14 lose their planner, rotation-line and talent-build wording.
- **Contracts:** `addon-v2`, `app-v1`, `app-v1-home-config` and the guild centre API lose the removed parts.
- **Old design specs:** specs for the removed features move to `docs/archive/`.
- **Reviewer agents:** `wow-player` and `ux-designer` drop their guide and planner duties.

## Approaches

1. **One cutover (chosen).**
   - All surfaces are built on one integration branch.
   - The persona gate (ux-designer, wow-player, ai-slop, info-density, guild-officer, brand-consistency) runs on screenshots of every surface that changed.
   - Then one push lands the website, the API with a migration that drops `builds` and `addon_inbox` build rows, the data jobs and the addon release.
   - The apps go to TestFlight and Play the same day.
   - This matches how the dark ledger shipped, and nobody sees a half-removed product.
2. **Surface by surface.** Each part ships sooner, but for days the website and addon disagree. Rejected, because it violates the half-removed anti-goal.
3. **Hide behind a switch.** Rejected: it keeps dead code, which the owner's rules forbid.

## Order of work inside the branch

1. Move the coupled pieces (Coupling 1 to 6) and prove that what stays still passes its tests.
2. Delete each removed feature, one surface per lane: web, addon, API with companion, sim with data, apps.
3. Set up redirects, sitemap, search and OG.
4. Write the docs, tenets and archive.
5. Run the persona gate, then cut over.

## Left to the builder

- Exact file moves for shared modules, as long as nothing that stays changes behaviour.
- The SavedVariables cleanup in the addon: a one-time migration that drops `follows`, `follow`, `pushed`, `talentMarks` and the inbox `builds` key.
- How the sim picks its default raid build when the player has none: the first entry for the spec in `raid-builds.json`.

## Decided by the coordinator (owner said not to stop for approvals)

- `/bis/:c/:s` is the canonical raid BiS URL.
- Rotation adherence goes from last raid, the addon and the log coach (finding F8). It is shown, not scored (`rating/adherence.go`), so the Forever Score formula is unchanged.
- FSB1 "copy for game" goes with the follower, and so does the officer "Push a build" tool (`Officer.lua`), since it is a builds feature.

## Builder check rulings (2026-12-10)

1. **Addon scoring after the follower.** Gear, loot council, the group row and the comms hello score against the player's own read talents (`Talents.lua`) and the spec's raid BiS at 60. `Follow.build`, `buildName`, `buildSpec` and `pushedBuilds` go. The comms hello sends the spec name in place of `buildName`.
2. **Coach.** F8 (adherence) goes. F5 (spell ranks) stays, reading its spell lists from the curated APL (`data/curated/apl/*.json`), not `addon-data.json` `rotations`, which is removed. The "priority, in words" sections of the coach persona files go; the rest of each persona stays.
3. **Moving to `raid-builds.json`.**
   - Per spec, these move: `raidBuild` (or `build` where the guide has no `raidBuild`), `statPriority` (top level and per style), `recommendedRaces`, and `styles` with their builds and stat priorities but without their `priority` lists.
   - Leveling builds are dropped.
   - The sim's default is the spec's raid build; for specs with styles, the default style's build.
4. **BiS URLs.**
   - `/bis/:c/:s` becomes the level 60 raid page.
   - Pre-raid moves to `/bis/:c/:s/pre-raid`.
   - `/bis/:c/:s/60/pre-raid` and every `/bis/:c/:s/:band` redirect (301) to the matching new URL.
   - Canonicals and the sitemap follow.
5. **Clients already installed.**
   - For one release cycle, the inbox keeps answering `builds: []`, and `/app/bis/{spec}/{band}` answers any band with the level 60 data.
   - The server switches `guides`, `planner` and `talents` turn off. `guide_tiers` stays on, so old apps keep Tiers and What changed.
   - The minimum app versions are raised once the new apps are live in both stores.
   - Removed web endpoints answer 410 Gone.
6. **Below level 60.** The Forever Score and gear upgrades (home, the character page and Discord) apply to level 60 characters only. Below 60, the character page shows gear and the spec's raid BiS, with no score and no upgrade list.
7. **Saved builds.**
   - Before the migration drops `builds` and `addon_inbox`, the API exports both tables to the existing Cloud SQL backup bucket as a dated dump, then drops them.
   - Players are not notified, because the feature is gone everywhere at once.
   - `bnetimport/keymove.go` stops touching `addon_inbox`.
8. **Sim inputs.** The "From a build" source, `/sim?code=` and "Open in planner" go. The sim runs on the player's character (talents read from their export) or on the spec's default raid build. FS1 parsing stays, because exports use it.
9. **Sim guards.**
   - The rotation ladder keeps a level 60 slice as the APL regression guard. Levels 10 to 59 and their goldens go.
   - `talent-search`, `rotation-search` and `heal-builds` go, and with them the talent adoption rule.
   - `addon-builds` goes.
   - `sim/leveling` is trimmed to what `raid-bis` and `dps-per-point` use.
10. **Tenets.** #3 becomes "Retired 2026-12-10 (raid first)". No renumbering.
11. **App homes for Tiers and What changed.** Tiers moves into the Gear tab, and What changed into Activity. The persona gate judges the placement.
