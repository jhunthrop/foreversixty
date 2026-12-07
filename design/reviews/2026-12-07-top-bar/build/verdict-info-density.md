SHIP

# Info density verdict, build: the top bar, 2026-12-07

Job of the bar: "what needs me right now, and where do I go next". I opened all 29 captures. Every round 2 should-fix that the build could take is done, and nothing reaches must-fix.

## Round 2 items, status on the build

- Tooltip tied to its own button: DONE (focus-messages-1440.png, ring and "Messages (applications and invites)" on the envelope).
- Search footer explainer: DONE, now "All results for Ember" (search-typeahead-1440.png). Characters carry spec, class, level and ruleset; guilds carry faction, region, ruleset, member count and the level badge.
- Kettleblack item level: DONE ("Combat Rogue 60 · Melee · 61 item level", inbox-open-1440.png and phone-390-messages.png). The three rows hold one shape.
- Tab counts, folded Hyjal row, "and 1 earlier update", applicant line with class colour, role and item level: all present on desktop and phone.
- Perks under the meter, tick labels, supporter line when not supporting: present in both boost popovers.
- Phone badge 4 = 3 + 1; the support card sits under the guild's door in the drawer with meter and "6 boosts · 4 more for level III".
- Empty, loading, error, 99+ states: honest and still useful (the Next raid row stays above "Nothing new").

## Should-fix, none blocks

1. bell-open-1440.png: the pinned Next raid row still repeats the bar chip ("Hyjal Summit, today 6 pm, You're In, 17 of 20 signed"). Where the chip shows (1440 up), add the role gap ("2 healers short") from `next_raid` counts on `GET /v1/me/unread`.
2. bell-open-member-1280.png: the member's bell lists "Merrowyn applied" with an officer-only subject and no Officer tab. Confirm the fixture, not the API, put it there; `me_inbox.go` and the Activity feed must not hand a non-officer a `guild.applicant` row. All 2 against five rows is the same fixture seam.
3. The Next raid chip says only "today 6 pm · You're In". A late-state raider also wants "17 of 20" in the tooltip; optional.

## Optional

- Boost popover, supporting: "You give 1 boost" as "1 of 5" when `max_boosts` allows more.
- Supporter names in the popover carry no crest.
- Sim finished row (phone-390-bell.png): "292 DPS" with no delta against the last sim.

## Checked and fine

guild-1440, guild-1440x900, guild-2000 and home-1440: the nav ends with room, the freed footer needs no filler, the bar holds Search, Next raid, Boost with meter, Messages, Notifications and the account with spec and level. guild-1024: Boost keeps "Level II" without the meter, the account loses line two, Next raid leaves the bar for the bell row as specced. Phone closed, drawer, bell, messages, search: nothing that matters collapses; the combined count and both tabs carry their counts.

## Needs data

- Delta against the previous sim on `sim.finished`.
- `next_raid` role gap on `GET /v1/me/unread` if not already shipped.
