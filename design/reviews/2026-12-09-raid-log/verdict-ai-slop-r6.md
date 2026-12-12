# AI-slop verdict, raid log r6

Verdict: FAIL

Reads as made by someone who raids: real boss names, first-death lines naming player, ability and source, real ability icons, "Why we wipe", "Against other pulls" with signed deltas, uneven density. No visual tells 1, 2, 5, 12 or 15. Two blocking items remain from r5 (tells 8 and 13), so no PASS.

## r5 status

1. Tell 8, stamped boss panels: PARTLY FIXED. One-pull bosses now fold into a single "One pull each" panel (wcl-night-1440.png). But the six multi-pull bosses still stamp the same framed panel with the same Pull / Result / Boss / Time / Deaths header row, and Tracker Stillwind still gets its own frame for one pull, which breaks the new rule. -> MUST
2. Tell 22, "Best" on a lone pull: FIXED. No Best pill or "Best: pull 1" on single-pull bosses (wcl-night-1440.png, own-night-390.png). Multi-pull panels still show both a "Best" pill and a "Best: pull N" link for the same pull; keep one (SHOULD, below).
3. Tell 22/19, parse explainer sentence: PARTLY FIXED. The banner line is gone from the pull head (wcl-f27-kill-1440.png). The rating panel still carries a full sentence: "Not rated: Council of Thorns has too few logged kills of each spec at this kill speed (20 needed) and no mechanics table yet." (wcl-f27-rating-1440.png). The per-spec "5 of 20 kills" bars are real data and good; the sentence above them is the filler. -> SHOULD
4. Tell 17/13, gold "Imported" chip: FIXED. Now plain underlined muted text in the byline. "Rating tab ›" is still a gold link, acceptable.
5. Tell 7/22, restating sublabels: PARTLY FIXED. "across every boss pull" is gone. The "Players" label beside the chart select remains, and the "This pull" panel is a title, one "Started" time and two buttons (wcl-f27-kill-1440.png). -> SHOULD
6. Tell 16, night stat ledger: FIXED. Sidebar is Fastest kill, In combat, Deaths only (wcl-night-1440.png).
7. Tell 13, empty/negative panels: NOT FIXED. "Performance rating" is still a titled panel that says "Not rated" on the kill (wcl-f27-kill-1440.png) and on the wipe (wcl-f24-wipe-1440.png), and on the Rating view it is the only content on the page, a panel pretending to be a tab (wcl-f27-rating-1440.png). "At pull" is a 20-row panel where most rows read "No world buffs" with a "Gear ›" link repeated 20 times (wcl-f27-kill-1440.png, wcl-f24-wipe-1440.png). -> MUST
8. Tell 21, reset rows: FIXED. Resets are folded into the header ("6 wipes · 1 reset") and their rows omitted (own-night-390.png).
9. Tell 11, ability name wrapping: FIXED. Damage done / Damage taken / Healing are full-width, names on one line (wcl-f27-kill-1440.png).
10. Tell 14, one panel title style: NOT FIXED, minor. Players, Deaths, Mechanics, Buffs all share one serif size; the lead Players panel is not distinguished. -> SHOULD

## MUST

1. Tell 8: boss panels on the night view (wcl-night-1440.png, own-night-1440.png). Drop the repeated column header row from every panel after the first (or make it a sticky single header above the list), and put Tracker Stillwind into "One pull each" so no single pull has its own frame. Better still, render each boss as a ruled section on the shared surface rather than a bordered card. Files: PullHistory.svelte, NightView.svelte.
2. Tell 13: "Performance rating" and "At pull" (wcl-f27-kill-1440.png, wcl-f24-wipe-1440.png, wcl-f27-rating-1440.png). When nothing is rated, render no panel; show the spec "5 of 20 kills" bars only where they carry data, as a one-line "Not rated" note under the pull table. On the Rating tab, hide the tab when nothing is rated. In "At pull", list only players with something to report (Unenchanted, Low: trinket) and drop the "No world buffs" and "Gear ›" rows for clean players; replace with "All 20 players". Files: RatingPanel.svelte, ThisPull.svelte, rating-card.ts.

## SHOULD

1. Rating sentence (wcl-f27-rating-1440.png): cut to "Not rated, 8 of 20 kills." Say it once.
2. Multi-pull panels (wcl-night-1440.png): "Best" pill and "Best: pull N" link point at the same pull; keep the pill only.
3. Chart "Players" label and "This pull" panel (wcl-f27-kill-1440.png): remove the label; fold Started time into the byline and move Copy summary / Sim this fight / Copy link to a button row under the tabs, deleting the panel.
4. Panel titles: give Players a larger or no title; keep the rest small.
5. "One pull each / 6 bosses" title (wcl-night-1440.png): "6 bosses" is a qualifier the list itself shows; drop it.

## Reads authentic (keep)
- First-death lines with player, ability and source; "Why we wipe" with "Last hit not in the log"; "Against other pulls" with signed raid DPS deltas.
- Players table with class colours, spec, crest, real columns; Top 4, bottom 4 of 19 chart with death markers.
- Mechanics with "17 players hit"; Damage taken "biggest on <player>".
- No slogan, gradients, glows, emoji, fake stats, em dashes or "X is the Y:" blurbs.
