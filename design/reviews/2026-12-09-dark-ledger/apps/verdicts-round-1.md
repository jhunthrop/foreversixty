# Apps dark ledger: persona gate, round 1

Captures: `../ios/ios-1..7*.png`, `../android/android-1..7*.png` (after each lane's round 2).
Boards: `design/mocks/apps/dark-ledger/png/`. All six personas: **NO SHIP**.

Several reviewers read the side-by-sides the wrong way round (iOS `*-sbs.png` has the board on the
left; Android `*-vs-board.png` has the build on the left). Findings that described the build as the
board, or the board as the build, were checked against the single captures and dropped (listed
under "Dismissed").

## MUSTs taken into round 3

| Persona | Platform, screen | Finding | Fix |
|---|---|---|---|
| guild-officer, info-density | iOS Guild | Next-raid plate lacks countdown, signed count, role meters, tally, not answered + Ping, buffs; capture is a level-58 member | Officer at 60 capture; plate per board from loaded data; stat strip folded to one line |
| ux, ai-slop | iOS + Android Raid | Sticky answer bar covers the last roster rows; the answer is said twice | Bottom inset equal to the bar; one answer line; leather ground + gilt top rule on Android |
| ux | iOS Home | Tab bar ribbon covers a section heading | Content inset to the bar plus ribbon |
| ai-slop, wow-player | iOS Activity | "... 8 pm CST. Thu" stray day; Molten Core row shows the Onyxia icon | Fix the row join and icon lookup |
| ai-slop | iOS Gear | Summary line mixes band, faction and match count; "ask a blacksmith" filler | Board figures; profession name |
| wow-player | iOS Guild + Gear, Android Gear | Faction words without crests | Shared faction label everywhere |
| wow-player | Android captures | Guild, faction, raid date and counts differ across Home, Guild, Raid, widget, lock | One fixture set for every capture |
| brand | Android drawer | Section heads in sentence case; the board and ledger.css keep tracked small caps there | Tracked caps in the component only |
| ai-slop | Android Home, Guild | Ornate corners crowd text; raid note cut mid-sentence | Plate inner padding; note to 3 lines + More |
| wow-player | both Activity | Deathbringer loot row framed neutrally | Epic ring and epic name |

## SHOULDs taken by the coordinator

- Raw colour literals in the ledger components (iOS `Ledger*.swift`, Android `Ledger.kt`,
  `BrandButton.kt`) move into `color.ledger` / `gradient` tokens.
- Android officer push action "Mention in Discord" reads "Ping on Discord" like Home and the board.

## Dismissed

- "Drawer reads Tiers, Sims, Logs and reports" (brand): the captures read Tier list, Sim, Your
  reports from `shared.nav.*`; the reviewer read the old board text.
- "Raid title should be the raid name" / "calendar and overflow actions missing" / "Your sign-up
  region with Change spec" (ux, info-density): the boards title the page "Raid" with a link action
  and carry no sign-up region.
- "iOS drawer tracked caps" (brand, ai-slop): the board and ledger.css `.nav-section` keep tracked
  caps for the drawer's section heads, the one place they stay.
- Drawer portraits (wow-player): the owner's 2026-11-08 exception keeps the Battle.net portrait on
  the profile button and the menu's character rows.
- Current character row in oxblood (ux, brand): it is the viewer's own row, one of the three
  oxblood uses.
- "item level" in the drawer: the boards and the website show it.
- "You're In for Onyxia's Lair" (wow-player): server push copy (`server.json`, API fixtures), the
  Discord/push lane's surface; reported to the integrator.
- App icon (teal coin on the lock screen): out of scope for this lane, ruling pending at the switch.
