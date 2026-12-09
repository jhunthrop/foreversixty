# Dark ledger apps, persona gate round 3

Captures: iOS at c8003d36c, Android at 957a9d7c0 (6db6ca7b6 and 41f566feb changed no board capture).

| Reviewer | Verdict |
| --- | --- |
| brand-consistency | NO-SHIP |
| ux-designer | NO-SHIP |
| wow-player | NO-SHIP |
| ai-slop | NO-SHIP |
| info-density | NO-SHIP |
| guild-officer | NO-SHIP |

## Round-2 MUSTs that are closed

- The signed count reconciles: 24 = 23 Going + 1 Late.
- iOS Activity: the Molten Core row is gone, and the raid icon is looked up by raid.
- iOS Raid: the sign-up panel is filled and the roster sits above the fold.
- The iOS Home and Guild plates follow the board, with four role meters against the comp target.
- The Android raid summary strip and Ping line are in.
- The Android "Damage14/28" spacing is fixed.
- The Android widgets have the pill row and the Upgrades detail.
- The Android countdown is the same on every surface.

## MUST

1. **One fixture source (both).**
   - Android's board captures read in-test Kotlin fixtures: 1,004 DPS, 11 upgrades, Kaelra, Theramore gear and Guild badge 1.
   - iOS reads the shared contract fixtures: 894 DPS, 13 upgrades, Brakka.
   - Every board capture on both apps reads `docs/contracts/fixtures/app`. b1989263c makes those agree: the activity sim row is 894 and the ladder row reads "+12 over your 894".
2. **Role counts are Going plus Late (both).** That gives Tanks 3, Healers 6, Melee 7 and Ranged 8, so Damage is 15.
   - Android Home reads "Damage 14/28".
   - The iOS lock plate reads "damage 14" in lower case and has no countdown.
   - Use the Melee and Ranged labels on both.
3. **iOS drawer:** it reads "Updated 29 d ago". The drawer uses the device clock instead of the pinned one.
4. **iOS Guild:** the level split is 30 + 5 against 38 members. Add the new `guild.tab.below` bucket.
5. **iOS status bar and lock date:** they show the real time. Override the status bar to 2:48 and caption the lock date.
6. **Android Raid:** only one roster row clears the sticky bar. Move the note below the roster and put Lock and Copy on one compact row.
7. **Android drawer:** the switch rows use race portraits. Use the ringed class crests.
8. **Android Gear:** the header shows the LX seal. Use the Fury crest.
9. **Android Gear:** the Guild badge is 1. Use 6.

## SHOULD (taken)

- Android says "As Gorvash, Fury" instead of "Damage".
- Android Guild shows the Applications and Setup counts.
- Android Gear rows stay on one line.
- Remove the stray partial rule under "Onyxia's Lair" on the Android widget.
- iOS Raid gets the officer Lock and Copy block.
- The Onyxia activity row reads "Posted Thu", or drops the bare "Thu".

## Dismissed

- The Android widget and notification show four answers or three actions. That is the platform limit.
