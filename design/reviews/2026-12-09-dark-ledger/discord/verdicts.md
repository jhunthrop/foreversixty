# Discord surface, dark ledger: gate verdicts (2026-12-09)

Applied on the renders in this folder beside `design/mocks/discord/dark-ledger/png/` and the web
captures one level up (`guild-1440.png`, `bis-1440.png`). Renders: `raid-header-*.png`,
`guild-card.png`, `sheet-*.png` (the sheet goldens), and 52 Discord boards at 640 and 390 in
`discord/` drawn from the real payloads in `payloads/` (render.mjs, Discord dark theme copy).

## Round 1 MUSTs found, and fixed

1. brand-consistency: raid post put the crest in a thumbnail and the header was the bare uploaded
   webp, level I+ only. Fixed: generated header on every live post, crest in the author line.
2. brand-consistency: roster emoji were square spec icons beside the web's ringed crests. Fixed:
   emoji ringed in the class colour (needs an emoji sync with replace at the switch).
3. ux-designer: cancelled, done and report posts carried a forward-looking header. Fixed: header
   only while the raid is ahead.
4. wow-player: board header read "Sat 19 Dec" over a "Thu 10 Dec" post. Fixture only; aligned.

## Verdicts after the fixes

| Reviewer | Raid post + header | Guild card | BiS/char sheet | Other embeds |
|---|---|---|---|---|
| brand-consistency-reviewer | CONSISTENT | CONSISTENT | CONSISTENT (materials) | CONSISTENT |
| ux-designer | SHIP | SHIP | SHIP WITH FIXES | SHIP |
| wow-player | SHIP | SHIP | SHIP WITH FIXES | SHIP |
| ai-slop-reviewer | PASS | PASS | PASS | PASS |
| info-density-reviewer | DENSE | DENSE | DENSE WITH ADDITIONS | DENSE |
| guild-officer-reviewer | CLOSE | WORTH PAYING FOR | n/a | CLOSE |

Notes per reviewer:

- brand-consistency: gilt `#d8b25a` bar (color.ledger.metalGilt via tokens_gen.go), muted
  `#8c7961`, oxblood book seal in footers and webhook avatar, Marcellus + Open Sans in the
  images, faction crest on every Alliance/Horde label, quality colours and class colours from
  tokens. ALLOWED: Discord's blue linked titles and grey buttons (platform idiom). Owner step,
  not drift in code: the bot application's avatar in the developer portal is still the teal seal.
- ux-designer (sheet): materials match the mock; the mock's layout (two-line slots, Set DPS and
  item level block, three-weapon row, build footer) is not built. Sheet input carries no set DPS.
  Phone: the header kicker reads about 9 px at 390; legible, polish.
- wow-player (sheet): an empty "Off hand · Two-hand in main hand" tile reads as a missing item;
  the mock drops it into the weapons row. Everything else in game words, no em dashes.
- ai-slop: no glows, no gradients carrying no data, painted seal and real art (site art reused),
  copy short and specific.
- info-density (sheet): add Set DPS and item level from the BiS data once the sheet input
  carries them (needs data plumbing).
- guild-officer (raid post, /report): CLOSE. The post answers who is going, the comp gaps and
  missing buffs at a glance; the /report reply still lacks the mock's "Most deaths" and
  "No flask" rows (needs data: consumable audit per raider).

## Round 2: sheet layout, mail seal, Supporter role icon, report thumbnail

New renders: `sheet-*.png` in the mock's layout, `supporter-role-icon.png` (the level II wax
seal at 64 px, set as the Supporter role's icon), `zone-tile-onyxia.png` (the zone in the
ledger's lineInset frame, the /report, logged-night and webhook report thumbnail), and the
re-rendered `discord/report-*` and `discord/webhook-report-*` boards.

MUSTs found, and fixed:

1. wow-player, ai-slop, info-density: the empty Trinket 2 read "Upgrade available". Fixed: it
   names the pick, with the "BiS:" lead-in on the muted label when the full line is too long.
2. wow-player, guild-officer: the picked night was "Fri 4 Dec" in the select over a "Thu 10 Dec"
   embed, before raids opened. Fixture: opening night Wed 9 Dec, select read in the guild zone.
3. wow-player: seven epics from one Onyxia kill. Fixture: four.

Pushed back, accepted: the band footer, "DPS · 6 slots" and "Epic" carry data (ai-slop); the
two upgrade-line patterns (figure with pick, or "Upgrade:" pick with no figure) are kept, the
pick dropped only where the line overflows (wow-player).

4. ai-slop: the webhook report's coach sentence ("Coach reviews of tonight's pulls are in the
   report and /report.") only described the feature. Cut on the coordinator's call: the copy
   key, the post's CoachReady and the coach-holder lookup behind it, with both log-coach specs.

| Reviewer | Sheet | Report + thumbnail | Role icon |
|---|---|---|---|
| brand-consistency-reviewer | CONSISTENT | CONSISTENT | CONSISTENT |
| ux-designer | SHIP | SHIP | SHIP |
| wow-player | SHIP | SHIP | SHIP |
| ai-slop-reviewer | PASS | PASS (sentence cut) | PASS |
| info-density-reviewer | DENSE WITH ADDITIONS | DENSE WITH ADDITIONS | n/a |
| guild-officer-reviewer | n/a | CLOSE, no MUST | CLOSE |

Follow-ups (SHOULD, need data): set DPS on the sheet, top parses in /report, names on Came and
Deaths, "Most deaths" and "No flask" in the webhook report. Accuracy to verify: Signet Ring of
the Bronze Dragonflight in a Phase 1 band; Creeg Bothunk sources on an Alliance character.
