Verdict: SHIP

Persona: info-density, round 2, the tier list (step 2). Checked healers-360, tanks-1440, tiers-1440 and the diff of e310dfe61.

Round 1 MUSTs
1. Healer explainer in the header: CLOSED. healers-360 shows the header as title plus one data line; the table is on the first screen. The text is a title on the band line (TierPage.astro, tiersCopy.lead). The numbers in it come from constants and data, not prose.
2. Change column "- 0.0" on healers: CLOSED. The column and the Since build stamp drop when nothing moved (healers-360, healers-1440). It stays on Damage and Tanks, where something moved.

Round 1 SHOULDs
- 1 Tanks hero: PARTLY. The hero is now one line ("Fury Warrior is 2nd of 20 DPS specs." plus an On the Damage list link), no longer a damage panel. About 120 px of empty ground remains under the 3-row table at 1440. It is fine, but the message could carry the viewer's best tank spec in Taken / s.
- 2 #1 and #3 neighbours: still only at 1920. Not shown at 1440 (tiers-1440 hero has the gap, no neighbours).
- 3 Change cell: held ranks now show only the figure ("+0.7", "-" for nothing). Moved reads "▲2" or "▼1 -77.4", separated by a gap. Good.
- 4 Phone hero Best in slot / Guide links and rank move on the hero line: not re-verified in this round. Carried.
- 5 Class filter, extra tiers from existing data: carried.
- 6 Change header title naming the compared build and date, and a Sim hover on the DPS links: the band line names the build and date; the header title was not added. Carried.

MUST
None.

SHOULD (ranked)
1. Show #1 and #3 neighbours in the hero from about 1280 (the room is there at 1440).
2. Tanks hero: add the viewer's best tank spec in Taken / s with its gap to #1, or drop the hero on a role the viewer's spec is not on, and let the table sit higher.
3. Phone hero line: Best in slot and Guide icon links plus the since-build rank move (data in tier-moves.ts).
4. Title on the Change head ("vs build 1.60.1.71037, 18 Nov") and on DPS cells ("Opens in Sim").
5. Class filter: link to the same class's other-faction row and its spec guides, existing data only.

Needs data
- Trend over more than one build (only the previous build's file is compared).
- Per-spec error beside DPS (confirm it is in the sim output).
