# guild-officer-reviewer: dark ledger ship gate, 2026-12-09
Scope: the Boost pill, the nav Boost card and the guild page (Olympus XXVII overview). The guild features did not change in this pass. Only the chrome and the boost surfaces did.

Verdict: **FIX** (`VERDICT: CLOSE`)

**Job:** let a member see what the guild's level is and boost it in one click, without the boost surfaces getting in the officer's way on the guild page.

## What works
- Boost pill (boost-bar-l2@2x): the guild's level II seal sits on the pill, and "Boost" is one click from every page. There is no glow or pulse. The L0 pill shows the level I seal (owner call).
- Nav Boost card (boost-nav-l2@2x, tiers-1440): "Level II", a meter, "6 boosts · 4 more for level III" and "Boost Culture" give a member the whole answer and the action. Contrast holds: the line is 5.9:1 on parchment and the button text 5.1:1.
- Guild page (guild-1440, guild-360): it stays fully readable on leather. The signup counts, the role gaps with "Ping" and "Move to In", recruit gaps, loot with sim deltas, "Needs a word" and "Slipping" all render. The ribbon marks only the guild's door.
- Guild directory cards: the framed (II) and lead (III) panels follow the boost-badge rule (no glows, no gold names). "Supported by 6 members" is the right wording.

## BLOCKER (MUST)
1. **The nav Boost card at 1024 to 1279 (every page).** On the icon rail it spills a cut-off "B", the seal and a red "st C" button. An officer on a laptop sees a broken Boost card on the guild page. It costs us trust in exactly the thing the guild pays for.
2. **The guild's Support progress bar and the Analytics bars.** GuildSupport.svelte and GuildAnalytics.svelte use `bg-accent`, which no longer exists, so their bars draw empty. The page that sells boosts can't show its own progress.

## SHOULD
- The directory card's "Alliance" tag needs its crest (owner rule).
- Guild, 360: the tab strip cuts "Progressic" with no scroll cue. Officers on phones lose Readiness, Loot and Settings from view.
- Recapture boost-nav-l0 with a real level-0 fixture (0 boosts, "3 more for level I"). The current l0 capture shows level II numbers.

Flips to WORTH PAYING FOR (for this pass's scope) once the two MUSTs land.
