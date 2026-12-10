# Raid log page: the boss fights a raid leader reads (2026-12-09)

Source: design/reviews/2026-12-09-raid-log/verdict-raid-leader.md (HOLD on /reports/intw7rravd2v).
Look: design/specs/2026-12-08-dark-ledger-components.md. Nothing new visually: Section panel, StatTable and StatRow, Meter, Tag, Crest, SpellIcon, CopyButton, Facts.
Data fixes (boss % on Ancient of Decay, DoT kill credit, roles, durations, title and zone, the ratings flag) are the data lane's. This page shows what the data says and a placeholder where it says nothing.

## The question

"How did tonight go on each boss, how far did we get, and why did we wipe?" At 1280 the first screen answers it for the night: the pull history of every boss. At 390 the first boss's pull table starts under the header.

Reference: Warcraft Logs' fight list (pulls grouped by boss, each with its boss %) and its wipe "Deaths" summary; Details! death log for the first death.

## 1. Landing

- A report where a boss was pulled more than once opens on the night (`?fight=all`), not one pull. A report with one pull per boss keeps the last kill (today's rule).
- The night's Summary leads with **Pull history**, then **Players** (unchanged NightView table). The old "Bosses" table is replaced by Pull history.

## 2. Pull history (one Section panel per boss, in the order first pulled)

Head: boss name; meta: "1 kill · 7 wipes" or "8 wipes"; at the right the best pull's link ("Best: pull 4").
StatTable, `bar`, rows in pull order:

| Part | Content |
|---|---|
| Name | `Pull 4`, a gold Tag `Best` on the best pull, a muted Tag `Reset` on a reset |
| Sub | first death: `First death 0:34 Cue Bensis, Spore Explosion (Fungus)`; `No deaths`; nothing while the pull is loading |
| Bar | how far the boss got: Meter at 1 minus boss %, kill tone on a kill; empty with no boss % |
| Result (primary) | `Kill` (kill tone), `Wipe` (wipe tone), `Reset`, `Live` |
| Boss | `47.5%`, `0%` on a kill, `–` (EMPTY_FIGURE, muted) when the log has no boss health |
| Time | `2:21` |
| Deaths | `19`, muted `0` |

- Each row's name is a button that opens the pull.
- Best pull: the fastest kill, else the wipe with the lowest boss %, else none (never guessed from other numbers).
- Reset: not a kill, under 20 s, no deaths. Resets are listed but not counted as wipes in the head.
- A killing blow whose source is the victim (a DoT credited to its target) shows the spell alone, never "killed by" themselves.
- Phone: Result and the phone line `47.5% · 2:21 · 19 deaths` under it; sub line stays.

## 3. Fight select, grouped by boss

The select's groups are the bosses: group head `Old Gloomlurker · 1 kill, 7 pulls`, rows `Pull 4 · Wipe 47% · 2:21`, description = local start time and deaths. `All boss pulls` stays first. Trash stays folded per zone at the foot.

## 4. Why we wiped (a wipe pull's Summary, under the Players table)

Section panel "Why we wiped", built only from the pull's summary:
- Line: `First death 0:34 · 5 dead by 1:00 · 19 deaths` (Facts).
- First deaths: the first five, `0:34  Cue Bensis  Spore Explosion (Fungus)` with the spell icon.
- Deaths by ability: StatTable, spell icon, name, deaths count, Meter share.
- Damage taken by ability: the enemy abilities that hit the raid (players only), Players hit, Amount, Biggest hit `3,914 on Do Ts`. Top eight.
No mechanics table, no "avoidable" mark: the encounter has no curated table.

## 5. Fixes

- Damage done by ability / Damage taken by ability read only the raid's players. When report.json has no units (a live report), the players are the fights' own `players` lists.
- Parse column: hidden on a flagged report. Line over the table: `No parses: this report is flagged (its totals did not match the log), so it is not ranked.` The Rating panel keeps its own line.
- Times: every clock on the page (Started, the select's start times) and the heading's date are in the viewer's zone and hour cycle (lib/dates `clock`, `zonedDayMonthYear`).
- Heading counts boss pulls, not fights: `Go Hogs · 9 Dec 2026 · 26 boss pulls`.

## 6. Copy summary (The night rail panel)

CopyButton `Copy summary` (Copied for about 2 s, then back), plain text for Discord:

```
Go Hogs · 9 Dec 2026 · 2 kills, 22 wipes
Bandalar, Summit Guardian: Kill on pull 3 (2 wipes, best wipe 50.2%)
Old Gloomlurker: Kill on pull 8 (6 wipes, best wipe 47.5%)
Ancient of Decay: 7 wipes, best pull 4 (no boss health)
https://foreversixty.gg/reports/intw7rravd2v
```

## 7. Polish (cheap items)

- At pull rail panel folds to one line (`20 players · ilvl 50 to 60`) that opens the list.

## Acceptance

1440 and 390 full-page captures of the real report: the night landing, a wipe pull's Summary, the open fight select. Personas: guild-officer, ux-designer, wow-player, info-density, ai-slop.
