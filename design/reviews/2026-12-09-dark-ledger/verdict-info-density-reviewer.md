# info-density-reviewer: dark ledger ship gate, 2026-12-09

Verdict: **DENSE WITH ADDITIONS**, gated on one MUST (FIX)

**Job:** /tiers ranks the 20 damage specs (plus tanks and healers) and places your spec.

**What /tiers reaches and shows:** the tier-list data (DPS, place change, DPS change, gap to #1, tier band, ties such as "≈ tie with Subtlety Rogue"), the build stamp, Copy CSV and the faction split. All of it renders at 1440 and 2576, and the 360 rows keep DPS, Delta and vs #1. The hero carries rank, tier, gap in % and DPS, and the #1 spec. At 2576 it adds the #3 neighbour. Nothing the page loads is left unused.

## MUST
- **Guides and every default-tone Meter:** the bars carry no fill (the `bg-accent` utility is dead since `--color-accent` was retired). On the guide's Stat priority the weights lose their visual scale. The guild's Support progress bar (GuildSupport.svelte), GuildAnalytics bars, the sim's DPS distribution and the report timelines' markers lose data the same way.

## SHOULD (ranked)
1. /tiers, 360: restore the class filter. The phone has tabs and faction but no "All classes" Select, so a player can't narrow to their class.
2. /tiers, 1440: the hero drops the #3 neighbour line that 2576 shows. If there is room, keep "#3 Survival Hunter 1,003.1 −38.8 DPS", since the gap to the next spec is the second question.
3. Nav Boost card at the 1024 rail: when fixed, give the seal a tooltip with the level and the boosts left, so the rail keeps the card's information.

**Needs data:** none.
