# Top bar, the built site, 2026-12-07

Spec: `design/specs/2026-12-07-top-bar.md` (section 11). Mocks: the images one folder up. These are from the fixture build (`FOREVER_DATA=fixture`, the API a dead port), shot by `web/tests/e2e/topbar-captures.spec.ts`:

    cd web
    FOREVER_DATA=fixture PUBLIC_API_BASE_URL=http://127.0.0.1:9 npm run build
    TOPBAR_CAPTURE=1 E2E_SKIP_BUILD=1 E2E_PORT=4391 npx playwright test tests/e2e/topbar-captures.spec.ts --project=desktop --grep-invert "side by side"
    TOPBAR_CAPTURE=1 E2E_SKIP_BUILD=1 E2E_PORT=4391 npx playwright test tests/e2e/topbar-captures.spec.ts --project=desktop --grep "side by side"

The moment: raid day for the dense guild fixture, Wed 13 Jan 2027 2:00 pm CST, 6 hours before its Onyxia's Lair night (raid 45, 8:00 pm CST). The guild is Olympus XXVII (the dense parity fixture: 40 raiders). The officer is Dunmaro (Beast Mastery Hunter 60) and the member is Hollowmend (Holy Priest 60). The bar's reads come from the same world (`web/src/fixtures/topbar-worlds.ts`, `TOPBAR_DENSE_WORLD`, built from the dense fixtures), so the bar, its rows and the guild page name the same raid, start and counts: 29 of 40 signed (27 In, 2 Late), Healer 6 of 9, the six not raid-ready on the Readiness board, the three characters waiting for approval, the pending applicants. Every row is in the API's own words (`api/internal/guilds`). The unread counts are counted from the viewer's rows, so each tab's count is its rows and All is the bell's pill. The unit tests and specs keep the Censored world (Hyjal Summit, 2 hours out).

| Image | What it shows |
|---|---|
| `compare-guild-1440.png` | Mock left, build right: the officer's guild page at 1440 x 1074 |
| `compare-home-1440.png` | Mock left, build right: the home page with a character in a guild |
| `compare-bell-open-1440.png`, `compare-inbox-open-1440.png`, `compare-boost-open-1440.png`, `compare-search-typeahead-1440.png` | Mock left, build right: each panel at 1440 |
| `guild-1440.png` | 1440 x 1074, officer: Search, Next raid (Onyxia's Lair, today 8 pm, You're In), Boost (Level II, meter), Messages, Notifications, divider, account; the nav ends at Settings with room below |
| `guild-1440x900.png` | 1440 x 900: the tight rule; the officer's nav fits with Settings the last row |
| `guild-1024.png` | 1024 x 768: the rail, Search 280, no Next raid, Boost without its meter, the account without line two |
| `guild-2000.png` | 2000 x 1125: the bar's contents in the centred page frame |
| `home-1440.png` | The home page, member (Hollowmend) |
| `bell-open-1440.png` | Officer's bell: tab counts (All, Raids, Gear, Logs, Officer, each its unread rows), the pinned Next raid row, then on raid day the readiness alert first ("Onyxia's Lair: 6 not raid-ready", the first three raiders by name in class colour with their shortfalls, "and 3 more", opening the Readiness tab), the applicant, the approvals, the folded raid row (Healer 6 of 9 and the rest, Brightvow's Can't come, "and 1 earlier update"), the loot and the sim |
| `bell-open-2000.png` | The bell open at 2000 x 1125, under the bar in the centred frame |
| `bell-open-member-1280.png` | Member's bell at 1280: only Hollowmend's rows (the roster set, her Shard of the Scale), no Officer tab, All equal to the pill |
| `bell-99plus-1440.png` | 99+ on the bell and 14 on Messages; the list scrolled to Show older |
| `bell-loading-1440.png` | Loading: skeleton rows (a hung read ends in the error state after 10 s, `topbar.spec.ts`) |
| `bell-error-1440.png` | Error: one line and Try again |
| `bell-empty-1440.png` | Empty: the Next raid row, then "Nothing new"; no Mark all read |
| `inbox-open-1440.png` | Messages, officer: Quillbright pending with the unread pill, Ashenveil pending, Oakhallow accepted with "You:"; spec, class, level and item level, no role word; All applications |
| `inbox-empty-1440.png` | Messages empty, member: one line, no footer |
| `boost-open-1440.png` | Supporting: name, Level II · 6 boosts, the track with ticks, level III's perks, Supported by, You give 1 boost with Change, Levels and perks, Hide from the bar |
| `boost-open-not-supporting-1440.png` | Not supporting (the member): the bar says Boost, the blue Boost Olympus XXVII button with $3.50 a month |
| `search-typeahead-1440.png` | "Ember": Characters and Guilds groups, ringed crests, the guild's level badge, "Enter looks up characters named Ember" |
| `search-typeahead-keyboard-1440.png` | The keyboard walk: three Down presses from the field, the first guild row selected |
| `focus-messages-1440.png` | Keyboard focus on Messages: the gold ring and its own tooltip, "Messages" |
| `focus-panel-row-1440.png` | Keyboard focus inside the open bell |
| `phone-390-closed.png` | Phone: Menu, the seal and the name, Search, the bell with notifications plus messages, the crest alone |
| `phone-390-drawer.png` | Drawer: the support card right under the guild's door, then the sub-pages |
| `phone-390-bell.png` | The one sheet, Notifications tab: Mark all read on the tab row |
| `phone-390-messages.png` | The one sheet, Messages tab |
| `phone-390-search.png` | The search sheet under the bar with both groups and the close button |

Not shot from the build: the states sheet (`states-1440.png` is a mock-only board of every viewer state).

Checklist (section 11):
- [x] The side nav fits 1074 and 900 tall on an officer's guild page; Settings is the last row with room below (`guild-1440.png`, `guild-1440x900.png`).
- [x] Panels open 8 px under the bar.
- [x] No section link in the top bar; no URL changed.
- [x] Counts 0, the viewer's rows and 99+; the phone pill is notifications plus messages.
- [x] One unread signal, the left bar.
- [x] Every time goes through `lib/dates.ts`; the fixture clock is after Wed 9 Dec 2026.
- [x] Ringed crests everywhere; no Premium crown.
- [x] Bell and envelope differ at 21 px.
- [x] Panels close on Escape and return focus (`web/tests/e2e/topbar.spec.ts`).
