# Top bar, the built site, 2026-12-07

Spec: `design/specs/2026-12-07-top-bar.md` (section 11). Mocks: the images one folder up. These are from the fixture build (`FOREVER_DATA=fixture`, the API a dead port), shot by `web/tests/e2e/topbar-captures.spec.ts`:

    cd web
    FOREVER_DATA=fixture PUBLIC_API_BASE_URL=http://127.0.0.1:9 npm run build
    TOPBAR_CAPTURE=1 E2E_SKIP_BUILD=1 E2E_PORT=4391 npx playwright test tests/e2e/topbar-captures.spec.ts --project=desktop --grep-invert "side by side"
    TOPBAR_CAPTURE=1 E2E_SKIP_BUILD=1 E2E_PORT=4391 npx playwright test tests/e2e/topbar-captures.spec.ts --project=desktop --grep "side by side"

The moment: the dense guild fixture's clock, Sat 9 Jan 2027 4:00 pm CST. The guild is Olympus XXVII (the dense parity fixture: 40 raiders, Onyxia on Wednesday). The officer is Dunmaro (Beast Mastery Hunter 60) and the member is Hollowmend (Holy Priest 60). The bar's reads come from `web/src/fixtures/topbar.ts` against that clock: 3 notifications and 1 message, Hyjal Summit tonight at 6 pm (2 hours out), level II with 6 boosts. The mocks use Censored and Frickin Laserbeams, so names differ and the layout and parts are what to compare.

| Image | What it shows |
|---|---|
| `compare-guild-1440.png` | Mock left, build right: the officer's guild page at 1440 x 1074 |
| `compare-home-1440.png` | Mock left, build right: the home page with a character in a guild |
| `compare-bell-open-1440.png`, `compare-inbox-open-1440.png`, `compare-boost-open-1440.png`, `compare-search-typeahead-1440.png` | Mock left, build right: each panel at 1440 |
| `guild-1440.png` | 1440 x 1074, officer: Search, Next raid, Boost (Level II, meter), Messages 1, Notifications 3, divider, account; the nav ends at Settings with room below |
| `guild-1440x900.png` | 1440 x 900: the tight rule; the officer's nav fits with Settings the last row |
| `guild-1024.png` | 1024 x 768: the rail, Search 280, no Next raid, Boost without its meter, the account without line two |
| `guild-2000.png` | 2000 x 1125: the bar's contents in the centred page frame |
| `home-1440.png` | The home page, member (Hollowmend) |
| `bell-open-1440.png` | Officer's bell: tab counts (All 3, Raids 1, Gear 1, Logs, Officer 2), the pinned Next raid row, the folded Hyjal row with the late change and "and 1 earlier update", the readiness alert "Hyjal Summit: 3 not raid-ready", Merrowyn applied (class colour), Loot awarded |
| `bell-open-member-1280.png` | Member's bell at 1280: no Officer tab, no Next raid chip in the bar |
| `bell-99plus-1440.png` | 99+ on the bell and 14 on Messages; Show older under the list |
| `bell-loading-1440.png` | Loading: skeleton rows |
| `bell-error-1440.png` | Error: one line and Try again |
| `bell-empty-1440.png` | Empty: the Next raid row, then "Nothing new"; no Mark all read |
| `inbox-open-1440.png` | Messages, officer: Merrowyn pending with her unread pill, Kettleblack accepted, Tamsin declined with "You:"; All applications |
| `inbox-empty-1440.png` | Messages empty, member: one line, no footer |
| `boost-open-1440.png` | Supporting: name, Level II · 6 boosts, the track with ticks, level III's perks, Supported by, You give 1 boost with Change, Levels and perks, Hide from the bar |
| `boost-open-not-supporting-1440.png` | Not supporting (the member): the bar says Boost, the blue Boost Olympus XXVII button with $3.50 a month |
| `search-typeahead-1440.png` | "Ember": Characters and Guilds groups, ringed crests, the guild's level badge, All results for Ember |
| `focus-messages-1440.png` | Keyboard focus on Messages: the gold ring and its own tooltip |
| `focus-panel-row-1440.png` | Keyboard focus inside the open bell |
| `phone-390-closed.png` | Phone: Menu, the seal and the name, Search, the bell with 4 (3 + 1), the crest alone |
| `phone-390-drawer.png` | Drawer: the support card right under the guild's door, then the sub-pages |
| `phone-390-bell.png` | The one sheet, Notifications tab: Mark all read on the tab row |
| `phone-390-messages.png` | The one sheet, Messages tab |
| `phone-390-search.png` | The search sheet under the bar with both groups and the close button |

Not shot from the build: the states sheet (`states-1440.png` is a mock-only board of every viewer state).

Checklist (section 11):
- [x] The side nav fits 1074 and 900 tall on an officer's guild page; Settings is the last row with room below (`guild-1440.png`, `guild-1440x900.png`).
- [x] Panels open 8 px under the bar.
- [x] No section link in the top bar; no URL changed.
- [x] Counts 0, 3 and 99+; the phone pill is notifications plus messages (4).
- [x] One unread signal, the left bar.
- [x] Every time goes through `lib/dates.ts`; the fixture clock is after Wed 9 Dec 2026.
- [x] Ringed crests everywhere; no Premium crown.
- [x] Bell and envelope differ at 21 px.
- [x] Panels close on Escape and return focus (`web/tests/e2e/topbar.spec.ts`).
