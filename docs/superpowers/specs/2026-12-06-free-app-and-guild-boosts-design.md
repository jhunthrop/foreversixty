# Free app, left nav and guild boosts: design

Date: 2026-12-06. Status: draft for owner approval.
Mock: `design/mocks/leftnav/` (run `python3 design/mocks/leftnav/build.py`, open `design/mocks/web/leftnav/index.html`).
Badges: `design/assets/brand/boost/boost-{1,2,3}-*.webp`, cut by `tools/art/cut_boost_badges.py` from the owner's render.

## Intent

Forever Sixty stops selling access. Every tool is free for every player and every guild. Revenue comes from members choosing to support their guild, the model guildsforever.com runs, and from the attention that a guild's supporters buy for it: a higher place in recruiting, a framed card, a crest that shows.

At the same time the site becomes an application: a left-hand nav shell around the same round-5 design system (tokens, painted art, owner icon set, crests, fonts). Nothing is redrawn; the header nav becomes a side nav.

The guild area grows with what Guilds Forever offers that we lack. We are not building a separate guild finder product. We extend the guild pages, recruiting and applications we already have.

## Goals

1. All features free. No Premium door, no paywall, no 402, no plan gate, no Premium page.
2. A left-nav app shell on every web page, keeping the round-5 look.
3. Guild support ("boosts"): members pay $3.50 per boost per month, 1 to 10 boosts each, and the guild's total boosts set its level.
4. The guild area gains: a public recruiting directory on the web, richer recruiting cards, a "Looking for guild" players page, an applicant/officer message thread, a reply-speed record, a Maybe sign-up state, and the supporter perks listed below.

## Non-goals

- A standalone guild finder site or brand.
- New design language. Round 5 is the system; `docs/design-system.md` rules.
- Native app changes in this pass beyond removing Premium gates and showing supporter badges where the apps already show guilds (the apps follow in their own plan).
- Soft reserves and parties of five (absent today, not requested).
- Syncing guild ranks to Discord roles beyond the Supporter role.

## Anti-goals (a failure even if it works)

- Anything that reads as a paywall in disguise: no feature withheld from unsupported guilds except the cosmetic and placement perks listed here.
- Gold names, glows, pulses, sparkles on boosted things (owner, 2026-12-06). Status shows through painted badges and the system's framed and lead panels only.
- Generic AI-looking surfaces. Every page passes ai-slop-reviewer, ux-designer, wow-player, info-density-reviewer; guild pages also guild-officer-reviewer.
- Broken URLs. The SEO freeze is lifted for this work, but every existing URL keeps resolving (301 where a page moves).

## Constraints

- Wording: "Supported by", "Supporter", "support". The action button may say "Boost". Never "boosted guild" in display copy.
- No em dashes in any copy. Guide voice for player-facing text; game words only.
- Prices match Guilds Forever exactly: $3.50 per boost per month. Level I at 3 boosts ($10.50), Level II at 5 ($17.50), Level III at 10 ($35). One member gives 1 to 10 boosts in one monthly payment.
- Stripe on Commish LLC's account with Managed Payments, as today (`api/internal/billing`).
- One source of truth: levels, thresholds, prices and perk lists live in one config, generated into web, API, bot and apps.
- Only the deployed API migrates.
- URLs stay stable.

## Decided by the owner

### Free everything
Every gate found in the inventory goes:
- API: `requireGuildPlan` / `officerRaid`, `officerTools`, `raidGuildTools`, `councilOfficerGate`, readiness gates, and every personal-Premium 402 (`sims/run.go`, `request_job.go`, `livesurface/live.go`, `rating/handler.go`, `notify/*`, `coach/*`, `guilds/member_events.go`).
- Entitlements: every feature in `entitlements.go` becomes true for everyone; then the package and its callers are deleted rather than left as always-true checks.
- Web: `GuildPlanGate.svelte` and its five call sites, the `officer_tools`/`raid_guild_tools` flag reads, Premium handling in sim components, coach viewer gating, `AccountPremiumBlock`, `GuildBillingSection`, `GuildOnPlan`, `SetupPlanRail`, `subscribe-step.ts`, `premium.astro`, `premium/checkout.astro`, `CheckoutLauncher`, `components/checkout/*`, the nav `PREMIUM_NAV_ITEM`, `lib/premium-nav.ts`, and the pre-paint hide script in `Header.astro`.
- Addon: `needs_premium` string and its branch.
- Bot: `cmd_readiness` loses the Raid guild gate.
- `/premium` 301s to the guild support explainer.

### Left-nav shell
As mocked: brand seal and Marcellus wordmark; character selector; search; doors Home, Best in slot, Guides, Tier list, Sim, Planner; a Logs group (Upload a log, Your reports, Rankings); a Guilds group (Recruiting guilds, Looking for guild, then the viewer's own guild, its name opening Overview, with Raids, Roster, Applications, Loot, Readiness, Support, and Analytics and Settings for officers; one name per page, the same as the guild page's tabs; Guild logs joins once the guild has a logs page); a supporter progress card for the viewer's guild; footer Get set up and Account. Icon-only rail from 1024 to 1279 px; phone top bar under 1024 px. Doors come from `web/src/lib/nav.ts`, one definition.

### Support levels and perks
Every supporter, from the first boost:
- Supporter badge on their character (site, addon tooltip).
- Supporter role in the guild's Discord.
- A guild-chat line through the addon thanking them.

Level I (3 boosts): bronze badge (`boost-1`); logo on the recruiting card; header image on the card and guild page; "Supported by" with names on the guild page; guild tag beside members' names; header image on Discord raid posts; a higher place in recruiting search.

Level II (5 boosts): gold badge (`boost-2`) and a framed card (`.ui-framed`); Recruitment Radar, 5 matching players a day to the officers' Discord channel; home page Featured places; guild analytics (who looked, how you compare); a custom link preview image.

Level III (10 boosts): crowned badge (`boost-3`) and lead card (`.ui-lead` with FrameCorners); the Featured row at the top of Recruiting guilds; Radar at 10 a day; match emails to players looking for a guild like theirs.

### Guild extensions
- Recruiting guilds page on the web, over `GET /v1/guilds/recruiting`, with filters: class/spec/role wanted, faction, region, ruleset, raid days and hours shown in the viewer's time zone, play style, language. Ranked by level, then relevance, then recency.
- Recruiting card gains play style, loot rules, language and structured raid days and hours (nights stay as display text derived from the structure).
- Looking for guild: a player marks a character as looking, with role, spec, availability, a note and optional stream link. A page lists them with filters and a Live now strip for those streaming. Opt-in only; a player can switch it off and the listing disappears.
- Applications gain a message thread between applicant and officers, mirrored to the recruiting Discord channel.
- Live now: designed below, but deferred (owner 2026-12-06: leave it as mocked for now). Plan 5 ships Looking for guild without the strip or live markers.
- Reply speed: median time from application to decision over 90 days, shown on the card.
- Sign-ups gain Maybe: In, Late, Bench, Maybe, Out, on web, bot and addon (the shipped In and Out words stay). Maybe counts toward no confirmed total; the raid header lists it after Bench.

### Twitch and YouTube live status

A player links a stream channel on their account; the site then knows on its own when they are live. Nobody types "I'm live".

Linking (proves the channel is theirs):
- Twitch: "Connect Twitch" through Twitch OAuth with no scopes; we store the broadcaster id and login.
- YouTube: the player pastes their channel; we show a short code to put in the channel description, then confirm it with `channels.list` (1 quota unit) and store the channel id. The code can be removed afterwards. (Builder's call: avoids Google's review for the sensitive `youtube.readonly` scope.)
- Either can be unlinked from Account; unlinking deletes the stored ids and stops all checks.

Detecting live:
- Twitch: EventSub webhooks `stream.online` and `stream.offline` per linked broadcaster, on an app access token, signature checked with the subscription secret. Helix `GET /streams` (batches of 100) fills title, category, viewer count and thumbnail on online, refreshes every 5 minutes while live, and reconciles every 15 minutes in case an event was missed.
- YouTube: WebSub (PubSubHubbub) subscription to each linked channel's feed, renewed before the lease ends, plus the channel RSS feed polled every 10 minutes as a backstop. New video ids are checked with `videos.list` (`liveStreamingDetails`, `snippet`, batches of 50, 1 unit each) to find live ones; live ones are rechecked every 5 minutes until `actualEndTime`. Search (100 units a call) is never used. Budget stays well under the 10,000 a day default quota; the worker stops polling and alerts before it would cross 80%.
- One `stream_status` row per linked channel: live or not, title, category, viewers, thumbnail, started at, last checked. Stale rows (no confirmation in 20 minutes) read as offline.

Where it shows:
- Looking for guild: the Live now strip leads the page with live players who are looking, thumbnail, title, viewers, time live, class crest and spec, and a Watch link to the stream. Their player cards carry a small live marker. Twitch streams count only in the World of Warcraft category; YouTube streams count when live (YouTube has no reliable game field).
- The player's character page shows the same live marker and Watch link.
- Embeds are links out, not embedded players, so nothing loads from Twitch or YouTube until the viewer clicks.

Setup the owner does: create the Twitch developer application (client id and secret) and a YouTube Data API v3 key in the foreversixty Google project; both go into Secret Manager as `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET`, `YOUTUBE_API_KEY`. The API fails at startup with a clear message if live status is switched on without them, and the feature has a server switch.

Deferred: stays in the mock only until the owner asks for it; it becomes its own plan after plan 7.

### Billing today, creators, comps (owner 2026-12-06)
- Stripe holds no subscriptions, active or ever. Nothing to migrate or refund: the Premium, Guild and Raid guild products, prices, seats, trials, trial reminders, plan transfer and checkout are deleted outright, in plan 1.
- Creator program stays: $2 per returning player, and 50% of the support payments made by players a creator brought in, for 12 months from that player's arrival, through the existing Stripe Connect Express payouts. Creator codes attach at support checkout.
- Only a character in the guild can support it. If that character leaves or is removed, the support stops renewing and ends at the end of the paid month. "Supported by", the Discord Supporter role and the addon thank-you line name that character.
- Caffeine (guild 4) is comped at Level III through an owner-set level override on the guild; the override is the higher of it and the earned level. Personal Premium grants (including the owner's) are deleted, since everything is free.

## Builder's calls (mine, open to change)

- Support is a Stripe subscription per member per guild with quantity 1 to 10; the guild level is the sum of active quantities, computed on webhook and cached on `guilds`. A lapsed payment drops at period end, not instantly.
- Level falls when boosts fall; perks switch off the next day with no grace beyond the paid period.
- Ranking: within each search, level III first, then II, then I, then unsupported; inside a band, by match then last activity. Featured rows are capped at 3 guilds and rotate daily among eligible guilds.
- Analytics count guild page and card views per day, deduplicated per viewer per day, no third-party tracking; officers see 30 days.
- Radar and match emails only use players who opted into Looking for guild; match emails need a separate email opt-in and cap at one a week per player.
- Supporter badge shows the highest level of any guild the character supports, beside the name, 20 px.
- Stripe Managed Payments must allow quantity subscriptions and several subscriptions per customer; plan 3 verifies this against Stripe's docs first. If it does not, boosts sell as ten fixed prices, same amounts.
- Match emails go only to players with a verified email on file who opted in; no new email collection flow.
- Old app builds: the API keeps answering the old entitlement endpoints with every feature on until the minimum supported app version passes the apps' free build, then those endpoints are deleted. Everything else about entitlements is deleted in plan 1.
- Shipping order, each its own plan: (1) free everything; (2) left-nav shell; (3) support billing and levels with badges, cards and "Supported by"; (4) recruiting directory and richer cards; (5) Looking for guild, Radar, match emails; (6) application thread, reply speed, Maybe; (7) analytics, link preview, Discord header image and Supporter role.

## Left to the builder

Table shapes, endpoint names, component splits, test layout, and how the generated config reaches each client, within the constraints above.

