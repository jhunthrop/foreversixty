# Dark ledger apps, persona gate round 5

Captures: iOS at d26971420, Android at 4a2f46646 and 40e9d9705.

The role rule is shared with the web raid page and the Discord post. Each role counts Going only, Late is named under its role, and signed is Going plus Late.

| Reviewer | Verdict |
| --- | --- |
| ux-designer | SHIP |
| info-density | SHIP |
| guild-officer | SHIP |
| brand-consistency | NO-SHIP |
| ai-slop | NO-SHIP |
| wow-player | NO-SHIP |

All five round-4 MUSTs are closed.

## MUST

1. **Gear contradicts the upgrades, on both apps and the widget.** Home reads "13 upgrades, +18.0 DPS", while the Gear rows show "No gain". The off hand is Dawn's Edge on Home and Shadowsong's Sorrow on Gear.
   - Cause: the fixture story moved Gorvash to level 60, but his home answer kept the level-50 picks. Gear matches a gain only when the upgrade's pick is the list's pick.
   - Fixed in 51fe6038f: the 13 upgrades now pick the level-60 raid list, with the same gains and the same +18.0.
2. **Android role meters have no "N short" line.** The shared rule makes short a fact, and iOS shows it.

## SHOULD (taken)

- **iOS:**
  - The drawer clips Settings.
  - "CST" is missing on the Home hero and the lock plate, and the lock plate says "Starts in" where everything else says "to the pull".
  - The Melee "1 late · 6 short" sits on two lines; put it on one.
- **Android:**
  - Gear names wrap instead of truncating, and "Main hand" stays on one line.
  - The drawer sub-lines sit under the label.
  - The drawer head has no oxblood fill.
  - Gear leads with its figures.
- **Both apps:**
  - One Gear band line: "60 · Phase 1 raid".
  - The Home plate shows the guild name once.

## Dismissed

- Deathbringer drops from Onyxia in Classic.
- The colour of the unread dot follows the web's feed rows.
