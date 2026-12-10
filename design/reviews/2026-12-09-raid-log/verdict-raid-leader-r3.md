# Raid leader verdict r3: report intw7rravd2v, LIVE (2026-12-10)

Screenshots: design/reviews/2026-12-09-raid-log/live-r3/{night,fight28,fight34,fight20,fight19,fight51,fight53}-{1440,390}.png (+ -top, -scrolled), f20-rating-1440.png, f28-compare-1440.png.
Cross-checked: api /v1/reports/intw7rravd2v (fight 34 boss 82.2, fight 51 92.87, fight 53 -1, fight 19 33.98), /fights/20/ratings and /fights/28/ratings.

**VERDICT: HOLD (close).** The night page now answers the raid-leader questions (pull table with boss %, first death and killer, best pull, per-boss Players slice, Copy summary text is correct and postable). It holds on the performance side: the parse column is nonsense on the kill and every rating is "Not rated", so "who underperformed vs spec" is still unanswerable. Fix the parse column (or hide it) and the rating-insufficient state, and this is SHIP.

## r2 items
N1 Priestess boss %: FIXED for real pulls (92.3/93.1/92.9, best pull 1). Open remnants: pull 3 shows "-" and pulls 4/8 show 100.0% as "Wipe" at 0:03-0:07 (see R3-3); API fight 53 still emits boss_health_pct -1.
N2 Encounter 3341 / AoD pull 7: FIXED (Priestess named, AoD pull 7 = 82.2%, first death 0:32.6, 10 deaths).
N3 Ratings/parses withheld: FIXED as a flag, REPLACED by worse (R3-1, R3-2).
N4 Low-performer marks: FIXED on f28 (Active 24%/40%/30% and DPS 188/185/157 in red). Not verified on every pull.
N5 Spec flip: FIXED (Joe Frostbolt Fire on night, f28, f20; Pak Yakk Feral; Barion Protection).
N6 Wipe vs best: FIXED ("Against the best" on f28: this pull vs best wipe, boss %, time, deaths, raid DPS). Gap: on pull 1 it compares to "Best wipe pull 2 73.3%" though pull 1 is the night's best; no kill comparison.
N7 Killer attribution: FIXED (Shadow Word: Death shown as the spell on Gloomlurker pull 4, not Environment). "(Fungus)" suffix on Spore Explosion is fine.
N4b Per-boss Players slice: FIXED (All bosses dropdown). Still no spec-median or ilvl column.
N8 Mobile tab row cut: OPEN (Damag... clipped, no scroll cue). N9 "60 fights" vs boss pulls: FIXED (header "27 boss pulls"). N10 bot post: OPEN (Copy summary only, which works).
First-verdict leftovers: names truncated on mobile OPEN ("Stormblessed Slawdo..." in night Players); left-nav seam OPEN (panel ends ~900px, dark block below, visible on every page); "Your reports" highlighted for a signed-out visitor on a public report: OPEN, not fixed.
Header Copy summary: present on night; there is no Copy summary on a pull page (f28), only Copy link.

## New issues
R3-1 MUST. Parse column is wrong on the kill (fight20-1440.png). Ziggy Bone 150.4k, 2nd highest damage: parse 0. Bonei Chipotie, Joe Frostbolt, Tilted Rage, Pak Yakk (64k, 226 DPS tank-ish Feral) all 100; Zilyan Heals (95 damage) 100; Eyehealu Heaps 91k healing: 0. Order is non-monotonic with damage and values cluster on 0/66/100, which looks like a 3-sample percentile. A leader would pull the wrong people aside. Either rank within spec over a real sample or show "n/a" when samples are too few. Source: api /rankings parse for fight rows, web/src/components/report/ReportView.svelte parse cell.
R3-2 MUST. Rating tab and rail: all 20 players "Not rated". API /fights/20/ratings: every player insufficient ("not enough logs to score output; no mechanics table for this encounter"), overall 0; the tab prints three excluded rows per player (Output, Survival, Mechanics) and scores only Utility/Preparation/Activity. For a kill that reads as an empty page. Lead with one line "Not rated: no benchmark yet for Old Gloomlurker" and collapse the per-player blocks; do not show 0 overalls or 0-weighted preparation bars as scores. Also Barion Oathbringer is role "dps" on f20 and "tank" on f28 in ratings, while the summary says Protection. Healers are not rated at all, so "healers judged on healing" cannot be checked (healing HPS ranks are shown only in the table).
R3-3 SHOULD. Priestess 3-7 s "wipes" with 0-1 deaths and 100.0% or "-" (pulls 3, 4, 8; fight53 reads 0.0 group DPS, 16 players, "Wipe 0:07"): these are resets and should be labelled Reset like pulls 2, 6, 9, or hidden. Fix in night pull classification (web/src/lib/report/night.ts) and in the API -1 sentinel.
R3-4 SHOULD. Healer rows on f28/night show Damage as "- -" and parse "wipe": fine, but the parse column on wipes is a dead "wipe" word repeated 20 times; drop the column on wipes.
R3-5 SHOULD. Night "Players" table still shows raw totals across 27 pulls (includes pulls the player missed: Kodana 26, Do Ts 24); no spec-median or vs-last-week context. Add DPS vs spec median using the same median the chart already draws.
R3-6 NICE. Night card "2 kills, 21 wipes" in the clipboard counts resets as wipes? Card says Wipes 21 and Resets 4; clipboard says "6 wipes" for AoD and Priestess but section header Priestess "6 wipes 3 resets": consistent. No issue, noted as verified.
R3-7 NICE. Copy summary text (clipboard read): "Hyjal Summit · 9 Dec 2026 · 2 kills, 21 wipes / Bandalar...: Kill on pull 3 in 5:33 (2 wipes, best wipe 50.2%) / Old Gloomlurker: Kill on pull 8 in 4:44 (7 wipes, best wipe 34.0%) / Ancient of Decay: 6 wipes, best pull 1 at 73.1% / Priestess...: 6 wipes, best pull 1 at 92.3% / link". Good Discord post. Could add top deaths cause.

## Raid leader's questions now
Why did we wipe: yes. Who died first: yes. Best pull and how far: yes, all four bosses. Who failed: deaths and hits, no avoidable mark. Low performers: partially (red marks). Did the kill go better: Against the best on wipes only. Who parsed badly: no, parse column is not trustworthy. Discord: Copy summary yes.
