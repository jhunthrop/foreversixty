# Raid leader verdict r6: imported WCL report 26g4xo3x4nll and own report intw7rravd2v (LIVE, 2026-12-11)

Screens: design/reviews/2026-12-09-raid-log/live-r6/{wcl-night,wcl-f27-deaths,wcl-f27-rating,wcl-f37-healing,own-night}-1440.png. Cross-checked API /v1/reports/26g4xo3x4nll/fights/27/ratings. 390px captures were not opened this round.

**VERDICT: SHIP**

No MUST remains. All three r5 MUSTs are fixed on the live pages. The leftovers below are SHOULDs.

## r5 status

MUST 1, Polar God / Ala'ro at 100.0%: FIXED (wcl-night-1440). One card, "The Restoration of Ala'ro, 1 kill, 2 wipes, 5:20 wiping". Pulls 1 and 2 show "-" for boss % instead of 100.0%, and Best is pull 3 (the kill, 4:47). The lone Polar God card is gone.

MUST 2, 20 s death recap: FIXED (wcl-f27-deaths-1440). Gendis Sham 4:37 now shows five rows from 4:31.5 to the killing blow at 4:36.9, with the Killing blow tag, an "8,169 over 0:05.4" summary and the holding-buffs line. The 40 zero heals are gone.

MUST 3, roles: FIXED. API fight 27 now gives Wallirikz Demonology as dps, Bgt Bgt Feral and Ancler Warr and Midori Buffbot as tank (three tanks, plausible for Council), healers as healers.

SHOULD 4, deaths without a killer: FIXED. wcl-f27-deaths-1440 reads "Last hit not in the log" for Dax Xa 5:16 and Tharim White 5:25, and "Last hit by Treant" where known.

SHOULD 5, parse column: stays fixed. Healing tab (wcl-f37-healing-1440) shows parses 89/86/80/75/70 for the healers who have a sample and "-" for the rest.

SHOULD 6, rating state: PARTLY FIXED. wcl-f27-rating-1440 now says "Not rated: ... too few logged kills of each spec at this kill speed (20 needed) and no mechanics table yet", which is honest. But the API still returns overall: 0 for all 20 players, with insufficient: true. Any client reading overall shows zeros.

SHOULD 7, resets: FIXED on own log (own-night-1440). Resets are counted in the header, "7 resets" in the Pulls card and "6 resets" on Priestess. The reset pulls are no longer listed as 100.0% rows, so only real wipes show. Priestess then reads as pulls 1, 5, 7 (numbering gaps are the hidden resets).

SHOULD 8, Players table has no spec median or vs-last-week: NOT FIXED (wcl-night-1440, own-night-1440). Rune Tjaman 6.43M / 845 DPS over 37 pulls has no context.

SHOULD 9, source link: PARTLY FIXED. "Imported from Warcraft Logs" now has a dotted underline on every imported page, which reads as a link, and the own log says "Logged by Go Hogs". I could not confirm the href from the PNGs. Confirm it points at source.url.

SHOULD 10, by-boss killing-blow split on Council: NOT FIXED. The deaths page (wcl-f27-deaths-1440) names the boss per death, but there is no roll-up. Nothing blocks the review.

NICE 12, healing ability name wrap: FIXED (wcl-f37-healing-1440, "Templar's Bulwark", "Vampiric Embrace" on one line).

NICE 13, left-nav seam: NOT FIXED. A hard dark block ends at about y=730 on wcl-f27-deaths-1440, at about y=1400 on wcl-night-1440 and at about y=630 on own-night-1440; it shows as a visible band behind the left nav and content. Same as r5.

## MUST
None.

## SHOULD
1. Night Players table: add "DPS vs spec median" and a normalised per-pull figure (wcl-night-1440, own-night-1440). Players with 4 pulls beside players with 37 are not comparable. Needs the spec median data that the 20-kill floor is holding back, so show "needs 20 kills" in the column header until it exists.
2. Return overall: null (not 0) when insufficient is true (API ratings, wcl-f27-rating-1440).
3. Council by-boss killing-blow split (Starsong / Sendariel / Ashleaf) from the existing source field on the Deaths tab (wcl-f27-deaths-1440).
4. Seam behind the left nav: the dark block ends mid-page on every capture. Make the background span the full document height.
5. Confirm "Imported from Warcraft Logs" links to source.url and opens in a new tab.
6. Wild King pulls 1 and 4 (5:08 and 7:29) show "-" boss %. If WCL had a health series, show it; otherwise label "no boss health in the import" so a leader does not read it as a bug (wcl-night-1440).

## NICE
- Resets listed as hidden pull numbers (Priestess 1, 5, 7) could carry "+6 resets" inline so the gaps are explained.
- 390px mobile captures should be reviewed in r7 (tab clip, truncated names were open in r3).

## Can a leader run the post-raid review?
Yes: where we wiped and how close, first death and killer, last 20 s of each death, best pull per boss, deaths per player, Copy summary for Discord. Not yet: who underperformed vs spec (honestly labelled "not rated").
