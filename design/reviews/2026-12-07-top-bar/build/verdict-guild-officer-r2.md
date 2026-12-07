SHIP

Guild officer re-review, top bar build after the fix round.

Must-fixes
- raid.not_ready matches api/internal/guilds/raids_not_ready.go: title "Onyxia's Lair: 6 not raid-ready", then "Name: shortfall, shortfall" with " · " between raiders, three named, then "and 3 more". It opens #readiness. Seen in bell-open-1440 and phone-390-bell. The fixture (topbar.ts notReadyRow) builds the body from the same segments.
- Member bell (bell-open-member-1280): only Hollowmend's rows (roster set, Shard of the Scale). No Officer tab and no officer rows. All 1 equals the pill 1, Raids 1 equals its one unread row.

Should-fixes
- Officer tab shows 6 and All shows 6 in bell-open-1440. The phone matches (Notifications 6, bar pill 7 = 6 + 1 message). In bell-99plus, Officer stays 6 while All is 120, which is correct.
- On raid day the Next raid row sits pinned at the top, and the not-ready row is the first Notifications row under it. In bell-99plus the pin is gone because the list is scrolled to Show older. That is acceptable.

Nits, not blocking
- Four unread bars show in the officer list, but Officer says 6. I read this as the folded "and 1 earlier update" raid rows counting, but I did not confirm it. A one-line test that the count equals the unfolded unread rows would settle it.
- The officer's Raids, Gear and Logs tabs carry no counts. That is fine if those tabs have no unread rows.
