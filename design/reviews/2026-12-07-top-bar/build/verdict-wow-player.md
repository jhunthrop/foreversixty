FIX

Build review of the top bar, wow-player, 2026-12-07. All 26 build captures opened. The bar itself is right; the fixture words in it are not.

1. Question: "What is on for my raid and guild tonight, and is anything waiting on me?" Answered: Next raid chip, Level II boost, envelope, bell, account, left to right at 1440. The Next raid row is also pinned first in the bell. Good.

Must fix (all fixture or copy, nothing structural)
- "Hyjal Summit" is a Burning Crusade raid. It does not exist in Forever and a Classic player screenshots it and laughs. It is in the bar chip ("Hyjal Summit / today 6 pm . You're In"), the pinned row, three bell rows, the member bell and the phone sheet (web/src/fixtures/topbar.ts lines 4, 40-42, 68, 81, 98, 111). Use a real phase-one raid at its real size (Molten Core 40, or Onyxia 40, or Zul'Gurub 20). "17 of 20 signed" and "Healer 3 of 5" only make sense for a 20 man, so Zul'Gurub fits the numbers; "Missing fire resistance" fits Molten Core better. Pick one and make the numbers agree.
- The bar contradicts the page under it. The chip says the raid is tonight at 6 pm, 2 h out, but the guild page's own card (guild-1440.png) says "Onyxia's Lair, Wed 13 Jan . 8 pm CST, in 4 days, 4 hours" with "27 in". The home page for Hollowmend says the same Onyxia date. Next raid must be the same raid on every surface, with the same signed count. Either move the fixture's raid to the Onyxia night or put a second raid on the page.
- The member's bell (bell-open-member-1280.png) shows "Merrowyn applied", an officer item, to a member who has no Officer tab. That is a leak of the guild's recruiting to raiders. Drop it from the member fixture.
- The same member (Hollowmend, Holy Priest) is shown "Loot awarded: Dragonstalker's Helm to you, Onyxia's Lair". Dragonstalker's Helm is a hunter set piece, so a priest cannot be awarded it, and I would also check that it is an Onyxia's Lair drop. For the member use a priest item; for the hunter officer it is fine.

Should fix
- Fixture body "Missing fire resistance, flasks or enchants." is not what the API writes. api/internal/guilds/raids_not_ready.go builds "Kraggor: no food · no flask or elixir · and 1 more" (names the first three raiders, shortfalls such as "2 enchants missing", "no flask or elixir", "not attuned"). The title "N not raid-ready" matches. Re-shoot with the real body so the officers see names, which is the useful part.
- Bell row "Healer 3 of 5" while the page shows 6 healers in and 2 short of 9 needed. Same raid, same numbers.
- Mock verdicts' game-word points are met otherwise: "You're In", "Late, Bench, Out, Not answered" match the page; Loot awarded uses the item in purple with an icon; applicant rows show "Restoration Druid 60 . Healer . 63 item level" and class colour. Good.

What is good
- Tab counts, Mark all read, Notification settings, 99+ and Show older all behave like a real client frame. Rings on crests, quality colours on items, icons on every row.
- 1024 rail drops the Next raid chip and the meter cleanly; the nav fits at 900 tall.
- Boost panel states the perk level III gives and the Boost button with $3.50 a month; no pitch language. Search shows Characters and Guilds with class and level, "Shaman . 58" is legal.
- Inbox: Pending, Accepted, Declined with "You:" read like a mail frame.

Data I do not believe: Hyjal Summit (TBC), Dragonstalker's Helm on a priest, and its Onyxia's Lair source (accuracy reviewer to confirm).

Verdict: FIX. Change the fixture raid and the member bell rows, re-shoot bell-open, bell-open-member, bell-99plus, phone-390-bell, closed bar captures, then SHIP.
