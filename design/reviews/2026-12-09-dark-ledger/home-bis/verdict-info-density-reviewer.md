# info-density-reviewer: home-bis lane (Home, BiS, character)

## Round 1 verdict

- Home signed in: DENSE.
- BiS: DENSE WITH ADDITIONS.
- Character: DENSE WITH ADDITIONS.
- Home signed out: THIN.
- /characters signed out: THIN.

| MUST | Resolution |
|------|------------|
| BiS: average item level beside Set DPS (mock 06). Data is in `items[id].ilvl`. | FIXED. The frame centre shows "Item level 60.x / average" beside the set figure. It is computed by the shared `lib/gear/paperdoll` `averageItemLevel` through `lib/bis/frame-view` `pickedSlots`, so there is never a partial mean. |
| Home signed out: This week beside the tier list | FIXED. HomeWeek (same build data) sits beside the excerpt. |
| Home signed out: tier excerpt past 5 rows | FIXED. Ten rows from 1024, five on a phone. |
| Home signed out: fill the Druid row | FIXED. Class cards three up. |
| /characters: your characters beside the lookup | Already there signed in (YourCharacters in the rail). Signed out needs data. |

Additions left for later, ranked:
1. BiS: Where to go sorting and Copy CSV.
2. BiS: sticky band tabs over Leveling 20 to 59.
3. Character: average item level beside the doll.
4. Character: the full fight table under Best per encounter.

Needs data:
- A public leaderboard by Forever Score, or recent lookups, for /characters signed out.
- A per-encounter percentile.

Round 2 verdicts:
- Home signed out: DENSE WITH ADDITIONS.
- BiS: DENSE.
- /characters signed out: thin until the needs-data list lands.
