FIX

Re-review of the top bar build after the fix round, wow-player, 2026-12-07. Opened: bell-open-1440, bell-open-member-1280, bell-99plus-1440, phone-390-bell, inbox-open-1440, guild-1440. Fixtures read: web/src/fixtures/topbar.ts, topbar-worlds.ts, api/internal/guilds/raids_not_ready.go.

Round 1 items
- Hyjal Summit: gone from every changed capture. Onyxia's Lair, 40 players, raid day. Fixed.
- Readiness body: "Onyxia's Lair: 6 not raid-ready", then "Hollowmend: no flask or elixir, no food · Emberfall: ... · Grimsworn: ... · and 3 more". Names in class colour, " · " separators, "and N more", same shortfall words as notReadyCopy. Fixed. Hollowmend's own row matches her home card ("Before the raid: Flask or elixir, Buff food").
- Member's bell: only "Onyxia's Lair, The roster is set. You are In." and "Loot awarded: Shard of the Scale to you". No applicant, no Officer tab, All 1 = pill 1. Priest trinket, and Onyxia's loot table in the repo lists it. Fixed.
- Next raid: bar chip "today 8 pm · You're In", pinned bell row "in 6 h, 29 of 40 signed", guild card "Wed 13 Jan · 8 pm CST, in 6 hours", 27 In + 2 Late. All agree. Fixed.
- Healers: bell "Healer 6 of 9"; page Healers In 6, Late 1, Need 9, "2 short". Agree. Fixed.

Must fix
- Blank item icon on the member's loot row. bell-open-member-1280.png, "Loot awarded / Shard of the Scale to you": the icon slot is an empty purple frame. Fixture icon is 'inv_misc_monsterscales_15' (topbar-worlds.ts line 318); the officer's Dragonstalker's Helm row renders its icon, this one does not. Either the icon name is wrong for item 17064 or the file is missing from the icon set. A frame with nothing in it is a screenshot-and-mock blocker; use the item's real icon.

Should fix (not blocking)
- bell-open-1440.png: "Onyxia's Lair: 7 ranged short" next to the page's Ranged row "6 short" (9 In, 1 Late, need 16). The bell counts In only, as notify.ShortRoles does, and was written a day out, so this is the API behaving. A player will still ask which is right; consider "9 of 16 ranged" wording only if the API copy changes.
- home-1440 (member): "No gear imported" beside "Your upgrades +34.0 HPS" and a red-error "Latest on Forever" card. The error is the dead fixture API, but the capture reads broken; not the top bar's.

New errors found in the bar: none. DPS and HPS carry units, quality colours and rings are right, "Beast Mastery Hunter at 60 · 287 DPS" is legal, the inbox words (Pending, Accepted, "You:") are right.

Data I do not believe: nothing new. Dragonstalker's Helm on the hunter officer from Onyxia's Lair matches the repo's Onyxia table (Stormrage Cover is listed there too); accuracy reviewer to confirm against the client.

Verdict: FIX for one blank icon. Re-shoot bell-open-member-1280 with a real icon, then SHIP.
