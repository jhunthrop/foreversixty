# UX designer verdict, round 6: raid-log report pages

Reviewed: live-r6 screenshots at 1440 and 390 (wcl-* = 26g4xo3x4nll, own-* = intw7rravd2v), against the r5 verdict, design/specs/2026-12-08-dark-ledger-components.md and docs/tenets.md.

## Verdict: NO-SHIP

Seven of the eleven r5 items are fixed and the night view is now a real scan surface. One r5 defect, the background seam, is untouched and is visible on every view at both widths. One MUST remains.

## r5 status

| r5 | Item | Status | Seen in |
|---|---|---|---|
| 1 MUST | Ability names wrap | Fixed. Rows are one line, 32 px, icon plus name plus bar plus three numbers. | wcl-f27-kill-1440, wcl-f24-wipe-1440 |
| 2 MUST | Masonry hole | Fixed. Ability panels stack full width in the main column, no void. | wcl-f27-kill-1440, wcl-f24-wipe-1440 |
| 3 MUST | 390 night answer at the bottom | Fixed. "The night" is the first panel, about 320 px down, with Copy summary. Not the 4-stat strip I asked for, but the answer is above the second fold. | wcl-night-390 |
| 4 MUST | No pull overview or jump | Partly fixed. A "Pulls" panel with one pip per pull grouped by boss now exists (see SHOULD 2, 3, 4). It is good enough to clear the MUST. | wcl-night-1440, own-night-1440 |
| 5 SHOULD | One-pull boss cards | Fixed. "One pull each" groups the six single-pull bosses into one panel of rows. | wcl-night-1440 |
| 6 SHOULD | Sticky night card | Not verifiable on full-page captures; the rail is empty below the card in both. Needs a mid-scroll viewport capture (SHOULD 5). | wcl-night-1440, own-night-1440 |
| 7 SHOULD | 390 pull rows | Partly fixed. Header and bar are still absent at 390; the three numbers are a wrapped, ragged "0% · 3:53 · 15 deaths" line. | wcl-night-390 |
| 8 SHOULD | Imported link affordance | Mostly fixed. Now underlined, reads as a link, stays on the meta line at 390. Still no WCL mark and the underline is dotted, unlike other links. Polish. | wcl-f27-kill-1440, wcl-f27-kill-390 |
| 9 SHOULD | Wipe Deaths rail 27 rows | Not fixed. About 1000 px, repeats "Why we wiped". | wcl-f24-wipe-1440 |
| 10 SHOULD | Background seam | Not fixed. See MUST 1. | all |
| 11 SHOULD | Empty-parse sentence above panels | Fixed. The sentence now lives inside Performance rating. | wcl-f27-kill-1440 |

## MUST

1. Background seam cuts across panels and rail on every view. It was r5 item 10 and nothing changed. The page gradient steps from lighter to darker in a hard horizontal line: wcl-night-1440 at y about 900 (display 400), own-night-1440 at y about 900, wcl-f27-deaths-1440 at y about 900, wcl-night-390 at y about 2200 and wcl-f27-kill-390 at y about 1850. It crosses the right rail and runs through panel edges, so it reads as a rendering bug. Fix: the header band must end at its own container edge with a fade to the base colour over 48 px, or the body background must be a flat token. File: the report page wrapper in web/src/components/report/ReportView.svelte or the shell in web/src/components/layouts. Attach a 1440 and 390 capture at scrollY 0 and scrollY 1200 showing no step.

## SHOULD

2. Ribbon labels truncate with room to spare. "Bandalar, Summit Gu...", "The Restoration of Al...", "Nythus the Dreambo..." (wcl-night-1440, wcl-night-390, own-night-1440). Fix: no max-width truncation on the label; let the row wrap. File: web/src/components/report/NightRibbon.svelte.
3. Reset pips are almost invisible on leather. Priestess of the Eclipse row, own-night-1440: black pips on a dark panel. Fix: 1 px border in the muted text colour, or a hollow pip. NightRibbon.svelte.
4. Ribbon is not sticky and shows no click state. Pips and labels have no visible hover, focus-visible or "jump to" cue in any capture. Fix: confirm each pip scrolls and highlights its boss card; add a hover outline and a focus-visible ring at 2 px; attach hover and focus captures. NightRibbon.svelte.
5. Rail card sticky behaviour is unproven. Attach one 1440 capture scrolled to the middle of wcl-night showing The night card pinned under the header. NightView.svelte.
6. 390 pull rows (r5 7 still open). Wipe/Kill is right-aligned, the three numbers wrap under it, and there is no bar or column header (wcl-night-390, "The Haunted" through "The Wild King"). Fix: a 64 px bar left of the label column or under the title, and three fixed-width cells (Boss %, Time, Deaths) with a 10 px caption row once per boss card. PullHistory.svelte.
7. Wipe Deaths rail has 27 rows (r5 9, wcl-f24-wipe-1440). Cap at 8 plus "27 deaths ›" to the Deaths tab. SummaryDeaths.svelte.
8. Rating tab is nearly empty. wcl-f27-rating-1440: one sentence and 450 px of void, while the Summary rail shows per-spec "5 of 20 kills" bars. Fix: render the same per-spec progress rows inside the Rating tab panel, so the tab answers "how close to a rating". RatingPanel.svelte.
9. Rail length on kill pull. "At pull" lists all 20 players with Gear links, about 900 px (wcl-f27-kill-1440, wcl-f24-wipe-1440), so the rail runs past the main column. Show 8 plus "All 20 players ›". File: At pull panel in SummaryTab.svelte.
10. Healing by ability at 390 is about 40 rows with no cap (wcl-f37-healing-390). Cap at 10 with "Show all 40". AbilityTable.svelte.
11. Imported link: add the 14 px WCL mark, use a solid underline on hover only (r5 8 polish). ReportHead.svelte.

## NICE

12. Wipe/Kill filter chips beside the boss select in the night view (r5 12).
12. Players table row tint on hover (r5 14).

## Passed

Ability rows, header band, class crests and colours, Why we wiped, Against other pulls, the death recap in wcl-f27-deaths-1440, the Pulls panel concept, One pull each grouping, Performance rating notice placement.

## Acceptance for round 7

MUST 1 only: 1440 and 390 captures of wcl-night and wcl-f27-deaths at scrollY 0 and 1200 with no seam. Plus the sticky capture (item 5) and ribbon hover and focus captures (item 4).
