FIX

# Top bar build, guild officer verdict (2026-12-07)

Job of the bar: from any page, tell the officer and the raider when raid is, whether they are in, what needs them (healers short, applicant waiting, drops to award, not-ready raiders), and let them act in one click. Reviewed all 27 captures plus api/internal/guilds/raids_not_ready.go.

## Must fix

1. The raid.not_ready row in the captures is not what the API sends. The API (raids_not_ready.go) titles it "{zone}: {n} not raid-ready" (matches) but the body names the first three raiders in class colour with their real shortfalls: "Kraggor: no food · Ironhide: 2 enchants missing · ... · and 1 more", and the row links to the guild's Readiness page. The fixture body (web/src/fixtures/topbar.ts line 112) is a generic "Missing fire resistance, flasks or enchants." Three problems for an officer: no names, so the alert cannot answer "who do I talk to" at a glance; "fire resistance" is not one of the rules (the shortfalls are no export, nothing shared, N enchants missing, no flask or elixir, no food, consumables short, N talent points unspent, not attuned) and it is a tank-only Onyxia ask, not a Hyjal one; and the real row is the best thing in the panel and is not shown. Change the fixture to the API's segments (names as class-coloured links, " · " separators, "and N more") and re-shoot bell-open-1440, phone-390-bell, bell-99plus-1440 and the compare image. Check the built row clicks through to /readiness.
2. The member's bell (bell-open-member-1280.png) shows officer-only rows: "3 not raid-ready" (audience is ToGuildOfficers) and "Merrowyn applied" (an application, officer side). The tab strip says All 2 and has no Officer tab, yet five rows are listed, so the count and list disagree. Either the fixture leaks or the component does not filter by audience; fix whichever it is and re-shoot, because an officer reading this capture cannot trust that raiders do not see applicants.

## Should

- The Officer tab counts 1 but two officer-group rows are in the list (applied and not-ready; fixture lines 97 to 123 vs by_group officer 1). Make the counts add up or the tabs read as broken.
- The "Hyjal Summit: 3 not raid-ready" title wraps to two lines in the 380 px panel; fine, but the unread bar and the folded row above make the panel tall. Keep the not-ready row ahead of the late-change fold or pin it under Next raid on raid day: it is the thing to act on 2 hours out.
- Readiness is not a one-click ping from the bell. Needs nothing new: the row's link to Readiness is enough once it names the raiders.
- 1024: Next raid chip drops, Boost shows no meter. Acceptable; the officer loses the 2 h countdown at that width, and the guild page below shows it anyway.

## Passes

- Nav: Settings is the last row at 1440 x 1074 and 1440 x 900, with the officer's full sub-page list and no scroll. This was my r1 blocker; it is closed.
- Bar order Search, Next raid ("today 6 pm, You're In"), Level II with meter, Messages 1, Notifications 3, account with the character line. The Next raid chip plus the pinned row is the member's "when is raid and am I in" answered at a glance.
- Folded Hyjal row (healers short, who changed to Can't come, "and 1 earlier update") gives gap, cause and time in one row with numbers (Healer 3 of 5, 17 of 20 signed).
- Messages panel: Merrowyn pending with unread pill, class and item level, first line of her note, Tamsin's "You:" reply, All applications link. Accepting still needs the Applications page (two clicks), which is fine.
- Boost panel: level, track with ticks, perks of level III, who supports, the viewer's own boost with Change, Hide from the bar. Phone drawer carries the same card under the guild door. 99+ and 14 counts, empty, loading and error states are present.
- 2000 wide: the bar sits in the centred frame; no gutter bands.

## Value test
The bar plus the guild overview now answers "what needs me tonight" without the sheet. With the not-ready row naming raiders and linking to Readiness, an officer gets a day-before readiness alert no spreadsheet or Discord bot gives. That is a reason to pay.

Once items 1 and 2 are corrected and re-shot this is SHIP.
