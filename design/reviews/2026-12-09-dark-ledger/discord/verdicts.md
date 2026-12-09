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
