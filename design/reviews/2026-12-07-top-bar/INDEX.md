# Top bar mocks, 2026-12-07 (round 2)

Spec: `design/specs/2026-12-07-top-bar.md`. Mock: `design/mocks/topbar/` (run `python3 design/mocks/topbar/build.py`, then from `web/` with Node 22 `node ../design/mocks/topbar/shoot.mjs`; `FS_PLAYWRIGHT_FROM` points a worktree at another `web/` for Playwright).

The moment: Thu 10 Dec 2026, a little after 6 pm on a US clock. First raids opened Wed 9 Dec; Censored killed Onyxia that night and raids Hyjal Summit (20) tonight at 8 pm, 17 of 20 signed, 2 healers short. The viewer is Frickin Laserbeams (Survival Hunter 60), an officer of Censored (level II, 6 boosts; supporters Uzi Uzi, Frickin Laserbeams, Roy Mcavoy, Solenne). The not-supporting viewer is Kettleblack (Rogue 60), a member of the same guild. Round 2 applies the five persona verdicts (`verdict-*.md`); round 1 images were replaced.

| Image | What it shows |
|---|---|
| `compare-guild-1440.png` | Today and the hybrid side by side at 1440 x 1074, officer's guild page |
| `current-guild-1440.png` | Today's shell: the support card cut off at the bottom |
| `hybrid-guild-1440.png` | Hybrid: search, Next raid, Boost (Level II), Messages, Notifications, account; the nav ends at Settings |
| `compare-home-1440.png`, `current-home-1440.png`, `hybrid-home-1440.png` | The home page, today and hybrid |
| `hybrid-guild-2000.png` | 2000 x 1125: the bar's contents in the centred page frame; the account's chevron on the content edge |
| `hybrid-guild-1024.png` | 1024 x 768: the rail, Boost keeps its "Level II" label, no Next raid chip |
| `hybrid-guild-1024-boost-tip.png` | 1024: the Boost tooltip "Censored, level II, 6 of 10 boosts" |
| `hybrid-guild-1440x900.png` | 1440 x 900: the officer nav fits with the tight rule; Settings ends at 814 px |
| `bell-open-1440.png` | Officer's bell: tab counts, the pinned Next raid row, the collapsed Hyjal row, Solenne applied, Loot awarded, the read sim row |
| `bell-open-member-1280.png` | Member's bell at 1280 (no chip in the bar, so Next raid is the first row): roster set, loot, sim |
| `bell-99plus-1440.png` | 99+ on the bell and 14 on Messages; "Show older" under the list |
| `bell-loading-1440.png` | Loading: skeleton rows |
| `bell-error-1440.png` | Error: one line and Try again |
| `bell-empty-1440.png` | Empty: the Next raid row, then "Nothing new"; no Mark all read |
| `inbox-open-1440.png` | Messages: role, item level, status, per-thread unread pill; no repeated guild name |
| `inbox-empty-1440.png` | Guildless, no messages: one line, no footer |
| `search-typeahead-1440.png` | Search for "Ember": Characters and Guilds groups with crests and the level badge |
| `focus-1440.png` | Focus ring on the bell, the Messages tooltip |
| `boost-open-1440.png` | Supporting popover: name in the header, track, next level's perks, Supported by, You give 1 boost, Hide from the bar |
| `boost-open-not-supporting-1440.png` | Not supporting (Kettleblack, same guild): the bar says Boost, the next raid says Sign up, the blue Boost Censored button |
| `states-1440.png` | Every viewer state, 99+, the collapsed Boost control |
| `phone-390-closed.png` | Phone: Menu, seal and name, search, bell with 4 (3 + 1), crest; the guild tabs' end fade and chevron |
| `phone-390-drawer.png` | Drawer: the support card right under the guild's door, then the sub-pages |
| `phone-390-bell.png` | Phone sheet, Notifications tab: Mark all read on the tab row, no second heading |
| `phone-390-messages.png` | Phone sheet, Messages tab |
| `phone-390-search.png` | Phone search sheet with both groups |
| `current-phone-390.png` | Today's phone bar, for comparison |
