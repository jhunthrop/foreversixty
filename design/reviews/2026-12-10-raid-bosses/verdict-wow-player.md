# Verdict: wow-player, raid assignment templates (2026-12-10)

Seen rendered: barrow-assignments-1-1440 (Chillhowl), barrow-assignments-2-1440 (Tangleclaw), hyjal-assignments-3-1440 (Anara). Template text for Bandalar and Gloomlurker read from raid_assign_templates.go against sources.md.

## 1. The question
"Who does what on this pull?" The slot list is the first thing in the panel, with "Your job:" on top. Good. The Onyxia house style (slot, count, one-line job, Copy as raid warning) carries over cleanly.

## 2. What a raider would object to, worst first

- **Elder Tangleclaw invents a totem layout.** The panel shows "Earth totem", "Wind totem", "Fire totem" as three kill jobs of 2 each. sources.md says the tooltips only say "the totem" and that how many totems are up at once, the kill order and what Kindling Flame does are NOT sourced. Naming the totem that carries each effect, and "Destroy the fire totem; every Flame Nova hits the whole raid", states that killing the fire totem stops Flame Nova. The source says only that Flame Nova hits all players. A raid leader would assign three teams, find there are not three totems up, and stop trusting the page. This is the worst problem.
- **Tangleclaw is overbooked for a 10 player raid.** Slots take 1+1+2+2+2+2+2 = 12 names. With 2 tanks and 2 healers that leaves 6 DPS for 8 totem/bubble places. A 10-man leader cannot fill it.
- **Tangleclaw "Totemic Resurgence" is missing.** The one sourced raid-wide rule (at 0% he summons each missing totem and fully heals the active ones) has no line anywhere. That is the fact a leader needs about the totems.
- **Old Gloomlurker main tank contradicts the source.** Panel: "stand so his knockback keeps you in sight of the raid". The source says the knockback takes the main tank OUT OF SIGHT (Unnerving Mist). The line promises something the guide says does not happen.
- **Anara Chillwind, "Top the raid before Starfall, Lunar Cascade and Singularity".** The source says top the raid before Starfall only.
- **Anara, "then the run under the ramp for Lunar Cascade and Singularity".** The source says you CAN break line of sight there. The template makes it an order, and "Phase caller" has to be a raider who knows the ramp.
- **Anara, "each leaves a star or black hole" (Mark dispels, comment also says Collapsing Star, Arcane, Shadow, "tick").** Not in the Warcraft Tavern text in sources.md. Drop it from the panel. In the Go comment, "Starfall hits 3 yards round each star" should read "each impact".
- **Chillhowl, "Call 5 yards apart for Stalagmite Upheaval, and 20 yards out before Frigid Squall ends and Furious Smash lands".** It ties the 20 yards to Furious Smash landing. Method.gg gives "more than 20 yards out when Frigid Squall ends" and Furious Smash as a 20 yard hit and puddle, not a link between the two. Also "Keep the raid topped for Stalagmite Upheaval" gives that spell a raid damage claim no source makes (the sourced raid healing is Blizzard).
- **Chillhowl second tank, "make the next Rime Slam too big".** No threshold is sourced; "too big" is a guess at the swap rule. Method says trade on Bitter Cold stacks. Say that.
- **Gloomlurker Foglurker tank, "for the whole fight".** Source says it hits hard, needs dedicated healing, raid ignores it. "Whole fight" is not stated.

Slots that are right: Chillhowl 2 tanks, 2 healers, a caller (fits 2/2/6). Bandalar 2 tanks (boss, Treants), 2+3 = 5 healers (guide says 4 to 5), 3 root dispels for 5 roots, Wrath caller, Treant AoE (6 of 13 DPS). Gloomlurker 2 tanks, 2+1+2 = 5 healers (matches the guide's 5), Horror killers. Anara 2 tanks, 2+3 = 5 healers, 4 Magic dispels for 6+3 marks. No em dashes found. Game words are fine.

## 3. Missing
- Chillhowl and Bandalar: nothing on which classes can take the dispel jobs. Sources do not give Entangling Roots' dispel type, so the page cannot say it; the "Root dispels" slot should not read as a class promise.
- No interrupt slots anywhere: correct, none sourced.
- Anara: no slot for Lunar Fire/Umbral Fire dispel; sources only say the debuffed tank runs out, so that is correct as written.

## 4. Data I do not believe
- That each Tangleclaw effect belongs to the totem the panel names (earth for Rumblers is the only one the spell text ties by name). Accuracy reviewer should check spell 1299004 and 1299020 tooltips for the word "earth"/"wind" before any label survives.
- Anara "Lunar (Arcane) / Umbral (Shadow)" school labels in the comment.

## 5. Verdict: NO SHIP

Must fix:

1. **Tangleclaw totem slots.** Replace the three named totem slots (2 names each) with one slot:
   Key totem_kill, Label "Totem killers", Warning "Totems", Count 3, Role any, Purpose "Destroy the totems. Earth calls an Earthen Rumbler every 5 sec until its totem is destroyed; Furious Assault speeds his swings 10% a hit until its totem is destroyed."
   If the accuracy reviewer confirms the tooltips name wind and fire, keep only effects the tooltip text states and never "Flame Nova stops".
2. **Tangleclaw counts.** Total DPS slots must fit 6: totem killers 3, bubble breakers 2 (Purpose already fine), leaving 1 floating. Healers 2 stays.
3. **Add Totemic Resurgence.** Put it in the main tank or totem slot purpose: "At 0% he summons each missing totem and fully heals the active ones."
4. **Tangleclaw main tank Purpose:** "Holds Elder Tangleclaw; his attack speed rises 10% a swing until the totem is destroyed."
5. **Gloomlurker main tank Purpose:** "Goes into the lake first and picks him up; he knocks you back out of sight, so keep the raid on pings." Drop "in sight of the raid".
6. **Gloomlurker Foglurker tank:** "Holds the Foglurker; the raid leaves it alone." (drop "for the whole fight")
7. **Anara raid healers:** "Top the raid before Starfall."
8. **Anara phase caller:** "Call the stop on Astral and Umbral Bulwark; you can break line of sight to Lunar Cascade and Singularity under the ramp."
9. **Anara mark dispels:** "Dispel Lunar Mark and Umbral Mark at the room edges." Remove "never in the raid; each leaves a star or black hole", and in the Go comment remove Collapsing Star, the Arcane/Shadow labels, "tick" and "each star".
10. **Chillhowl caller:** "Call 5+ yards apart for Stalagmite Upheaval, and more than 20 yards out when Frigid Squall ends."
11. **Chillhowl raid healer:** "Heal the raid through Blizzard after each Frigid Squall." Drop the Stalagmite Upheaval damage claim.
12. **Chillhowl second tank:** "Taunts on Bitter Cold stacks; trade back the same way."

After those twelve, the five templates stay inside their sources and fit 10 and 20 player raids. Re-shoot barrow-assignments-2 and hyjal-assignments-3 for the re-review.
