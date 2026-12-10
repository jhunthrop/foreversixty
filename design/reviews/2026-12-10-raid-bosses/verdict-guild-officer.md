# Guild-officer verdict: raid assignment templates, 2026-12-10

Scope: slots, labels, purposes, warning tags and counts for Chillhowl, Elder Tangleclaw, Bandalar, Old Gloomlurker and Anara Chillwind. Read against `sources.md` and `raid_assign_templates.go`. Page layout and the open-slot empty state are out of scope (notes only).

## The officer's job here
Before the pull I fill tanks, healers and the call-outs, then paste /rw or post to Discord. A slot saves work when it names a job I would otherwise type by hand, and a line reads right in /rw when "Tag: Name, Name" is unambiguous to a raider glancing at the screen. /rw lines are `Warning: name1, name2` (raidWarningLine), so the tag carries the whole message.

## Per boss

**Chillhowl: good.** Two tanks, two healers, one caller match Method.gg's 2/2 plan. Tank swap on Bitter Cold, edge tanking, 5-yard spread and the 20-yard Squall/Smash call are all in the source. /rw reads cleanly ("Tank 1: X", "Tank 2: Y", "Spread call: Z"). Only nit: "too big" in the Second tank purpose is an interpretation; the source says +2% Rime Slam damage per stack, no threshold. Say that.

**Bandalar: good.** Boss tank, Treant tank, 5 healers (inside 4-5), root dispels, Wrath caller, Treant AoE all trace to the Tavern guide. Dispel type is correctly not named. "Roots: A, B, C" and "Wrath call: X" read well. Counts of 3 dispellers and 6 AoE are officer defaults, not sourced; acceptable as caps.

**Old Gloomlurker: mostly good, two lines go past the source.**
- Main tank purpose "stand so his knockback keeps you in sight of the raid" is invented; the source says the knockback sends the tank OUT of sight.
- Mist caller "keep everyone in the water once he is pulled": the source says leaving the water after the pull resets him, not who or that everyone must stay.
- 2 tank + 5 healer split (2/1/2) matches the 5-healer plan. Foglurker and Horror slots are exactly the work an officer needs.

**Anara Chillwind: good structure, one unsourced claim.**
- Mark dispels purpose says "each leaves a star or black hole". sources.md says nothing about a Collapsing Star or black hole (only Marks, 6 and 3 players, dispel at room edges, Magic). The code comment repeats it.
- Raid heals "before Starfall, Lunar Cascade and Singularity": the source says top the raid before Starfall only.
- Tanks (one slot, count 2, tag "Tanks") reads as "Tanks: A, B" in /rw, which loses who swaps first; acceptable, but two slots (Tank 1, Tank 2) would match Chillhowl's house style.

**Elder Tangleclaw: does not meet the hard rule.**
sources.md states it is "built from the client's own spell text, and only from what each tooltip says", and lists as NOT sourced: how many totems are up at once, a totem kill order, where to stand. The template nevertheless:
- Gives each of Earth, Wind and Fire its own totem slot with 2 names each. Sources tie only ONE totem to a spell (Call of the Earth, "until the totem is destroyed"). Furious Assault says "the totem" and is listed as his spell; no source says it is a wind totem, that a fire totem exists, or that killing a fire totem stops Flame Nova ("every Flame Nova hits the whole raid" implies the kill fixes it). Crushing Waters and "water" likewise have no stated totem.
- Counts 2+2+2+2 = 8 totem and bubble names on a 10-player raid with 2 tanks and 2 healers (6 DPS): an officer cannot fill that without double-booking, and the counts are invented.
- Tag "Adds" for the Rumbler tank is vague in /rw; "Wind: X" and "Fire: X" read as if the totems are named facts.
- Rumbler tank is a reasonable inference (Rumblers spawn) but "picks up" is not stated either.
What the sources DO support: a main tank (Furious Assault stacks on melee hits), someone on Earthen Rumblers, someone to destroy the totem that resets Furious Assault and the totem that stops the Rumbler spawns, someone to break Crushing Waters bubbles, healing for Flame Nova and Chain Lightning, and a warning that at 0% Totemic Resurgence resummons missing totems and fully heals active ones.

## Value
Chillhowl, Bandalar, Gloomlurker and Anara would save a 10/20-man leader a few minutes and give a correct /rw. Tangleclaw would hand the officer a plan the client text does not state, which is worse than the open slots because raiders will trust it.

## Notes (not must-fix)
- No DPS slots on any fight; fine, the sources give no DPS jobs.
- No interrupt or cooldown slots; correct, none are sourced.
- Per the screenshots, the panel shows "n of m" and the Copy/Post buttons directly under the slots; good one-click flow. The empty-state and layout are another lane's.

## Verdict: NO SHIP

Must-fix, in order:

1. **Tangleclaw totem slots.** Replace the earth/wind/fire slots with sourced jobs only. Proposed slots:
   - `totem_kill` "Totem killers", Warning "Totems", Count 2, any. Purpose: "Destroy the totem that calls Earthen Rumblers and the totem that resets his Furious Assault; the guide does not say how many stand at once."  (If the officer cannot hold that, use: "Destroy his totems: Call of the Earth keeps summoning Rumblers until its totem dies, and Furious Assault resets when the totem is destroyed.")
   - Keep `rumbler_tank` but retag Warning "Rumblers" and Purpose "Holds the Earthen Rumblers: four at the start of Call of the Earth, then one more every 5 sec until the totem is destroyed."
   - Keep `bubble_breakers` Count 2: "Destroy the Crushing Waters bubble on a trapped player; it deals 625 Nature every 1.5 sec until it is destroyed."
   - Healers: "Both tanks first, then the raid through Flame Nova and Chain Lightning (up to 5 targets) and the bubbles. At 0% Totemic Resurgence fully heals the active totems."
   - Drop `fire_totem` and the Earth/Wind/Fire split, and drop the 2+2+2 counts. Update the code comment and "main_tank" purpose to "his attack speed rises 10% per melee attack, stacking, until a totem is destroyed" (the source's wording; do not say wind).
2. **Anara Mark dispels.** Remove "each leaves a star or black hole". Proposed: "Dispel Lunar Mark (6 players) and Umbral Mark (3 players), both Magic, at the room edges, never in the raid." Remove the same claim from the code comment.
3. **Anara raid heals.** Proposed: "Top the raid before Starfall." (Drop Cascade and Singularity.)
4. **Gloomlurker main tank.** Proposed: "Goes into the lake first to find and pick him up. His knockback sends you out of sight, so the raid follows the pings." Mist caller: "Ping the raid back together in the mist. Leaving the water after the pull resets him."
5. **Chillhowl second tank.** Proposed: "Taunts as Bitter Cold stacks on the first tank (each stack adds 2% Rime Slam damage); trade back the same way."

Should-fix (not blocking): split Anara "Tanks" into Tank 1 / Tank 2 slots to match Chillhowl and give /rw a swap order.
