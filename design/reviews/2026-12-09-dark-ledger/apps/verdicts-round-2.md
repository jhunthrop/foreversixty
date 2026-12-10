# Dark ledger apps, persona gate round 2

Captures: `../ios/` at 3c37be7dd, `../android/` at f46e2de7a (db111ed36 tokenised the colours with no pixel change).

| Reviewer | Verdict |
| --- | --- |
| brand-consistency | NO-SHIP |
| ux-designer | NO-SHIP |
| wow-player | NO-SHIP |
| ai-slop | NO-SHIP |
| info-density | NO-SHIP |
| guild-officer | NO-SHIP |

All six agree the colours, crests, class and quality colours, answers, menu names and seals are right. The remaining MUSTs concern the fixtures and three layout faults.

## MUST, both apps

1. **One fixture.** Use one pinned "now", one character (Gorvash, level 60 Fury Warrior, officer), one guild, one raid (Onyxia, Sat 19 Dec 7:00 pm CST, pinned now 2:48 pm that day) and one set of counts (24 of 40 signed, 5 not answered). Every screen, widget, notification and activity row reads from it.
   - Android today shows a different countdown on each surface: 2 h 48, 2 days 2 h, 38:11 and 2d 2h.
   - Android today shows Lightningbolltz on Raid but Thandrel elsewhere.
   - iOS shows "Synced 37 d ago" and a level 58 character.
2. **The signed count reconciles.** It must equal Going plus Late. Bench is shown apart, with nothing to say it is excluded.

## MUST, iOS

3. **Activity:** the Molten Core row says the day twice (a stray "Thu" line) and shows the Onyxia icon. Look the icon up by raid. (Round-1 MUST, not fixed.)
4. **Raid:** the "Your sign-up" panel is empty between its heading and the note field. Fill it with the chosen answer and "As Gorvash, Fury", or remove it. Show the first roster rows above the fold.
5. **Home and Guild plates** follow the board: countdown, "24 of 40 signed", "5 have not answered · Ping on Discord".
   - Guild role meters show the target and the shortfall, as Android does.
   - The three officer actions go on one row.

## MUST, Android

6. **Raid summary** follows the board: the compact five-figure strip, then "5 have not answered · Ping on Discord", then the note. The sticky bar must not cover roster rows.
7. **Home meters:** "Damage14/28" needs the same gap as the other meters.
8. **Widgets:** put the answer pills on their own row, so the date line is not clipped. The Upgrades widget gets the item name, slot and source.

## SHOULD (taken)

- iOS Activity's top bar gets the search button.
- Android upgrade rows stay on one line (slot · source).
- Android Gear "Change" becomes its own control.
- No DPS figure for an effect the engine does not model (Molten Heart of the Mountain).

## Dismissed

- iOS header wordmark and crest: the round-1 profile-ring decision stands.
- The lock banner reads "7 pm CST" because the server push copy formats it that way (push lane).
- The ironclad shield spec icons are protection spec icons, which is correct for tanks.
