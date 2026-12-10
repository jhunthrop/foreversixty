# Dark ledger: final cross-surface ship gate (2026-12-09)

Branch `dark-ledger-integ`, code head 033f30e8f. Question: do web, companion, addon, iOS, Android and Discord read as one product? Art provenance waived (owner accepts AI-generated art).

**Result: HOLD.** The materials, ribbon rule, button family, tier plates and seals match, and so do the five answer words. Two surfaces count a raid's roles differently from the others. Discord's sign-up press still writes its own answer sentences.

## Captures

The lane captures were older than the merged code, so these were rebuilt from 033f30e8f into `final-gate/`:

| Surface | Lane captures | Fresh set |
|---|---|---|
| Web | `integration/`, 14:19, before ef4e919fd answers, b4e356599 role late, e1178647a top bar, 755acccc4 segments | `final-gate/integration-r2/`: 156 pages at 1440 and 360, `frame-capture.spec.ts` against a fresh fixture build; 28 first screens changed, mostly guild, raids, roster, coach and changelog. `final-gate/integration-r2-2576/`: tiers, home, BiS, guild, raids. |
| Companion | `companion/`, before d27d99438 iron danger | `final-gate/companion-r2/`, from `shoot_ui.cjs`; changes are in the danger button and the sign-in states. |
| Discord | `discord/discord/`, before e1178647a /raid line and role-late headings | `final-gate/discord-r2/`, payloads from `TestDumpReviewPayloads` and boards from `render.mjs`; 22 payloads changed. The fresh `share-bis-*` and `share-char-*` boards lack the sheet attachment. The raid header is always the Horde render, a renderer stand-in, not a fact. |
| Addon | `addon/` | `final-gate/addon-r2/`, from `run.sh`; pixel-identical to the lane's set. |
| iOS, Android | `ios/`, `android/` | Current. Later commits only add generated strings. |

The Playwright browser was pinned to the installed 1248 headless shell through a temporary config, since removed. Nothing was installed.

## Verdicts

| Persona | Verdict |
|---|---|
| ux-designer | SHIP WITH FIXES (one blocker: addon role counts) |
| wow-player | SHIP WITH FIXES |
| ai-slop-reviewer | PASS WITH FIXES (no cannot-pass tells; no paper or teal rendered anywhere) |
| info-density-reviewer | THIN on shared facts (addon and iOS role counts) |
| guild-officer-reviewer (guild surfaces) | CLOSE, one ship blocker |
| brand-consistency-reviewer (non-web vs web) | DRIFT (addon role counts) |

## MUST

1. **Addon / Guild tab (05-guild) and Officer tab (06) / Sign-ups role line.**
   - Problem: "Tanks 2 of 4 · Healers 4 of 10 · Melee 2 of 12 · Ranged 4 of 14" adds to 12, beside "11 Going · 1 Late". The server builds `Coming` as Going plus Late (`api/internal/guilds/raid_roster_addon.go` lines 51 and 156-158), and the addon has no `{n} late`. Web, Discord, Android and iOS Home count Going only, with "{n} late" beside the role.
   - Fix: send Going-only role counts plus `LateGroups`. Add `shared.raid.roleLate` to `CopyGen.lua` and render "Tanks 2 of 4 · 1 late" in `GuildRaid.lua`.
   - Raised by all six personas; confirmed in code.
2. **iOS / Raids list row and raid detail breakdown / "3 tanks · 6 healers · 14 DPS · 1 late".**
   - Problem: `RaidFacts.coming` (`apps/ios/App/Raids/Logic/RaidFacts.swift` lines 133-143) filters `isComing`, which is in plus late, so Late is counted twice. The fallback `signedUp - tanks - healers` does the same. Android's `RaidFacts.kt` and iOS's own Home tally count Going only.
   - Fix: count `state == "in"` (`RaidRoleCounts.of`), and use `signedIn` in the fallback.
3. **Discord / sign-up button press and `/signup` reply (`signup-card-in` payload) / confirmation sentence.**
   - Problem: it reads "Duskstrider is going as DPS for Onyxia's Lair, Sat 12 Dec.", with "going" in lower case. Late, Bench, Maybe and Can't get bespoke sentences ("is Late as…", "is on the Bench…", "is a Maybe…", "can't make…"). These come from `discord.press.*Saved` in `apps/shared/copy/server.json` via `api/internal/discordbot/copy_press.go`. `/raid`, push and the top bar use `shared.raid.answered`, "{raid}: {answer}".
   - Fix: build the press reply from `shared.raid.answered` plus the character and role, as `/raid` does ("Onyxia's Lair: Going · Duskstrider as DPS"), then the count.

## SHOULD

1. **Web / Raids, Planned rows / late count.**
   - `guild-raids-1440` reads "… 9 ranged · 2 late (1 healer)", one pooled late total. The comp grids and Discord put "{n} late" beside each role.
   - Fix: put late beside the role it belongs to. wow-player rated this a MUST.
2. **iOS and Android / Raid, officer row / "Lock sign-ups".**
   - The apps draw it as the oxblood enamel primary. On the web it is the gilt-bronze secondary (`RAID_BUTTON`).
   - **Android only:** "Copy the list" is a bare text link. It should be the bronze plate that iOS and web use.
3. **Addon / Guild 05 / answer line.**
   - "Your sign-up: Going as DPS" does not use `shared.raid.answered`. The apps' "Your answer…" and the web band "you are Going as DPS" also differ.
   - Fix: one line wherever a player's own answer is stated.
4. **Android / raid night header.**
   - The caps "OLYMPUS XXVII" kicker and the "Planned" pill appear on no other surface. Use sentence case, or drop them.
5. **Name per destination.**
   - "Plan an event" on the web vs "Plan a raid" in the apps; "Patch notes" in the iOS drawer vs the web's changelog.
   - Fix: pick one name each in `shared.json`.
6. **Dead old-look values.** These are not rendered, but remove them so they cannot come back:
   - the addon's teal `selected`, `accent` and `tealHover` in `Tokens.lua`;
   - the companion's `--color-teal*` in `tokens.css`;
   - Android comments that still say "teal" (`Roster.kt`, `RaidTabParts.kt`, `SignupViews.kt`, `RaidAnswers.kt`, `PushNotifier.kt`).
7. **Addon / Guild 05 / raider Score column.**
   - The scores are coloured purple, blue and green, which are item-quality colours, on things that are not items. Use plain text or a scale that does not reuse quality colours.

## Checked and consistent

- **Answer words:** Going, Late, Bench, Maybe and Can't are identical on web, iOS, Android, the addon and the Discord buttons. No In or Out is left in the shared copy (`{n} in` survives only in unused keys).
- **Signed-up totals:** all are Going plus Late: web 29/40, iOS and Android 24/40, Discord "8 of 40".
- **Role headings:** Discord's headings ("Ranged · 4 of 20 · 1 late") and the web comp grids count Going only.
- **Look:** tier plates are metals; the oxblood ribbon marks only the active nav item and the own row; the iron danger button is shared by web and companion. No paper or teal is rendered on any surface.
