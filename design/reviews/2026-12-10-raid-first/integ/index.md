# Raid first: persona gate captures (integration head)

Captured on `raid-first/integ` from the fixture build (`FOREVER_DATA=fixture`).

- Web: `web/tests/e2e/raid-first-captures.spec.ts` (`RAID_FIRST_CAPTURE=1`).
- Addon: `addon/tools/render/run.sh` (`OUT_DIR=.../integ/addon`).
- Companion: the status window from `companion/ui/testdata`.
- iOS and Android: the lane captures, which show code the merge did not change.

## Web (1440 and 360)

| Image | Surface |
| --- | --- |
| `web-home-out-{1440,360}.png` | Home, signed out |
| `web-home-in-{1440,360}.png` | Home, signed in with a level 60 character |
| `web-bis-landing-{1440,360}.png` | `/bis` landing |
| `web-bis-hunter-marksmanship-{1440,360}.png` | `/bis/hunter/marksmanship`, the level 60 raid list |
| `web-bis-hunter-marksmanship-pre-raid-{1440,360}.png` | `/bis/hunter/marksmanship/pre-raid` |
| `web-bis-warrior-protection-{1440,360}.png` | `/bis/warrior/protection` (tank) |
| `web-bis-warrior-protection-pre-raid-{1440,360}.png` | `/bis/warrior/protection/pre-raid` |
| `web-sim-landing-{1440,360}.png` | `/sim`, signed out |
| `web-sim-result-{1440,360}.png` | `/sim` with a run on a character (no rotation cards) |
| `web-character-60-{1440,360}.png` | Character page, level 60 |
| `web-character-45-{1440,360}.png` | Character page, level 45: gear and raid BiS link, no score, no upgrades. The fixture gear has no item data at this build, so its slots are empty |
| `web-guild-overview-{1440,360}.png` | Guild overview (officer) |
| `web-guild-roster-{1440,360}.png` | Guild roster: rows link to the character, not a build |
| `web-tiers-{1440,360}.png` | Tier list (callout reads "Tops the list.") |
| `web-404-{1440,360}.png` | 404: suggestions without guides |
| `web-search-{1440,360}.png` | Site search typeahead (no guide or talent entries) |
| `web-nav-drawer-360.png` | Phone nav drawer: no Guides or Planner |

## Addon (compare with the web page named)

| Image | Surface | Compare with |
| --- | --- | --- |
| `addon/01-me.png` | Me tab, level 60; tab strip has no Builds or Rotation | `web-character-60-1440.png` |
| `addon/01b-me-setup.png` | Me tab Set up ("Spend your talent points") | `web-home-in-1440.png` |
| `addon/02-gear.png` | Gear tab, level 60 BiS | `web-bis-hunter-marksmanship-1440.png` |
| `addon/05-guild.png` | Guild tab | `web-guild-overview-1440.png` |
| `addon/06-officer.png` | Officer tab (no Raid build readiness row) | `web-guild-roster-1440.png` |
| `addon/06b-officer-loot.png` | Officer loot council | `web-guild-overview-1440.png` |
| `addon/07-hooks.png` | Chips, minimap button, item tooltip ("Not for your spec"), player tooltip, chat score badges. The minimap board is clipped by the render harness (no minimap art) | `web-bis-hunter-marksmanship-1440.png` |
| `addon/08-settings.png` | Settings (share my spec and gear) | `web-home-in-1440.png` |
| `addon/09-states.png` | Widget states (tab strip Me, Gear, Guild, Officer) and Me with no companion and no spec yet | `web-character-45-1440.png` |
| `addon/10-dual-wield.png` | Gear tab, dual wield | `web-bis-warrior-protection-1440.png` |

## Companion

| Image | Surface | Compare with |
| --- | --- | --- |
| `companion-status-ready.png` | Status, addon row with "Check now" (replaces Fetch my builds) | `web-home-in-1440.png` |
| `companion-status-addon-current.png` | Status, addon current | `web-home-in-1440.png` |

## iOS (lane captures, `../ios/`)

| Image | Surface | Compare with |
| --- | --- | --- |
| `../ios/gear-list-segment-ios.png` | Gear with the List and Tiers segment | `web-bis-hunter-marksmanship-360.png` |
| `../ios/gear-tiers-ios.png`, `../ios/gear-tiers-scrolled-ios.png` | Tiers inside Gear | `web-tiers-360.png` |
| `../ios/activity-top-ios.png` | Activity | `web-home-in-360.png` |
| `../ios/activity-what-changed-ios.png`, `../ios/activity-what-changed-end-ios.png` | What changed inside Activity | `web-home-in-360.png` |

## Android (lane captures, `../android/`)

| Image | Surface | Compare with |
| --- | --- | --- |
| `../android/android-home-60.png` | Home, level 60 | `web-home-in-360.png` |
| `../android/android-home-34.png` | Home, level 34 (no upgrades) | `web-character-45-360.png` |
| `../android/android-menu.png`, `../android/android-menu-out.png` | Menu without Guides, Planner, Talents | `web-nav-drawer-360.png` |
| `../android/gear-tiers-dps-and.png`, `gear-tiers-tank-and.png`, `gear-tiers-out-and.png`, `gear-tiers-dps-large-and.png` | Tiers inside Gear | `web-tiers-360.png` |
| `../android/activity-what-changed-and.png`, `activity-what-changed-out-and.png`, `activity-what-changed-error-and.png`, `activity-change-entry-and.png` | What changed inside Activity | `web-home-in-360.png` |
| `../android/f12-1-empty-and.png` | Search, empty (no guide or talent scopes) | `web-search-360.png` |
| `../android/f15-offline-data-and.png` | Offline data (no guides category) | `web-home-in-360.png` |

Not captured: Discord `/bis` output (no renderer in the repo; the bot's card text is covered by
`api/internal/discordbot` tests).
