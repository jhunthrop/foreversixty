# Hyjal Summit and The Barrow Deeps: sources (2026-12-10)

These sources back the written assignment templates in
`api/internal/guilds/raid_assign_templates.go` and the `encounter_npcs` links in
`data/curated/raids/first-tier.json`. All were read on 2026-12-10, the day after the raids
opened. Every boss without a sourced fight stays on the open slots. Nothing here comes from
the TBC Hyjal raid, which shares none of these bosses.

## Source quality

- **Tested guides (used for templates):** Method.gg's Chillhowl guide (Celz, updated 10 Dec
  2026) and Warcraft Tavern's Bandalar, Old Gloomlurker and Anara Chillwind guides (Luxrah).
  Both sites wrote them from play.
- **Client spell and NPC text (used for templates and links):** Wowhead's Forever tooltips,
  `https://nether.wowhead.com/forever/tooltip/spell/<id>` and `.../tooltip/npc/<id>`, plus
  Wowhead Forever spell pages for dispel types.
- **Not used for any template line:** boosting-seller blogs (timesaver, skycoach, overgear,
  gamingcy, dving, epiccarry, conquestcapped, playhub, rankedboost) and the datamine
  aggregators (umbralmarket, metammo). They list spells, but no tested strategy backs them.
  Umbralmarket is cited for one link only, next to Wowhead's own NPC subtitle.
- **Unreachable on the day:** Warcraft Logs zone pages returned 403. Wowhead's guide, zone and
  NPC pages have no ability or loot text yet.

## Raid lists

- Boss lists and wings: https://www.warcrafttavern.com/forever/guides/hyjal-summit/ (13
  bosses in four wings: The Rootspire with Bandalar, Council of Thorns, Nythus and The Wild
  King; The Undergrove with Old Gloomlurker, Gharalis and Kathris the Haunted; Verdant Labyrinth
  with Ancient of Decay, Time-Lost Battalion and Sylvestris Dusksong; Southern Peaks with Anara
  Chillwind, Elder Minderel and Tracker Stillwind).
- https://www.method.gg/wow-forever/raids lists The Barrow Deeps (10 players) and Hyjal Summit
  (20 players) and their bosses.
- https://warcraft.wiki.gg/wiki/Barrow_Deeps_(instance) lists 8 Barrow Deeps encounters, with
  Sonya Darkhallow as the end boss.

**Where they disagree:** Method.gg opens Barrow Deeps with Chillhowl, warcraft.wiki.gg with
Deepscar Matriarch; the client agrees with Method.gg. warcraft.wiki.gg names Nythus as
Hyjal's end boss, the others The Wild King. Warcraft Tavern spells "Elder Minderei" and
"Nythus the Dreadbound".

## Encounter to loot links (`encounter_npcs`)

The client (1.60.1.71346 DungeonEncounter) names 8 encounters that no loot.json boss
matches by name. Four are linked:

| Client encounter | Loot NPC | Source |
|---|---|---|
| 3340 Sylvestris and Stormwraith | Sylvestris Dusksong 257638 | Elune's Grace https://nether.wowhead.com/forever/tooltip/spell/1272794 ("Elune blesses Sylvestris, reducing all incoming damage by 99%"); Warcraft Tavern lists Sylvestris Dusksong as the boss in that slot |
| 3341 Priestess of the Eclipse | Anara Chillwind 249787 | https://nether.wowhead.com/forever/tooltip/npc/249787, subtitle "Priestess of the Eclipse" |
| 3346 Kathris the Haunted | Kathris 250077 | Aura of Fear https://nether.wowhead.com/forever/tooltip/spell/1294620 ("Kathris looked back"); the boss lists name Kathris the Haunted |
| 3347 Council of Thorns | Elder Sendariel 250082 | https://nether.wowhead.com/forever/tooltip/npc/250082, subtitle "Druid of Thorns"; https://umbralmarket.com/forever/guides/hyjal-summit names Sendariel in the Council. The other council members' NPCs are not published, so only Sendariel's drops are linked |

Left unlinked, because no source ties them:

- **3339 Time-Lost Battalion:** no source names an NPC in it.
- **3342 The Restoration of Ala'ro:** Elder Minderel 253861 fits it by position (Warcraft
  Tavern's Southern Peaks order, Anara then Minderel then Stillwind, matches client encounters
  3341 to 3343), and Crystallize
  (https://nether.wowhead.com/forever/tooltip/spell/1293889) is a spell cast at him. Still, no
  page names him in the Ala'ro encounter, so we leave it as an inference and do not link it.
- **Barrow Deeps 3490 Sonya Darkhallow and 3488 Umbrinoth:** the two unmatched Barrow loot NPCs,
  Khalith the Dreadspinner 259902 and Well of Sorrow 259866, are bosses of their own on every
  list. The client has no encounter row for either, so neither belongs to Sonya or Umbrinoth.
  Umbrinoth is NPC 259913 (https://nether.wowhead.com/forever/tooltip/npc/259913), but
  loot.json has no drops for him.
- **Unmatched loot NPCs kept unlinked:** Vaelorian 250081 ("The Sightless"), Elder Minderel
  253861, Khalith the Dreadspinner 259902 and Well of Sorrow 259866.

## Written templates

### Chillhowl (3491, The Barrow Deeps)

- https://www.method.gg/wow-forever/raids/the-barrow-deeps/chillhowl: 2 tanks, 2 healers and
  6 DPS. The tanks trade on Bitter Cold stacks and tank him at the room edge so Furious Smash
  puddles stay out of the middle. Spread 5+ yards for Stalagmite Upheaval. Be more than 20
  yards out when the Frigid Squall channel ends. Heal the tank after Rime Slam and the raid
  through Blizzard.
- Bitter Cold, "Damage taken from Rime Slam increased by 2%":
  https://nether.wowhead.com/forever/tooltip/spell/1302609
- Frigid Squall, a 10 sec channel that pulls enemies in:
  https://nether.wowhead.com/forever/tooltip/spell/1302882
- Furious Smash, 20 yards: https://nether.wowhead.com/forever/tooltip/spell/1304936

### Elder Tangleclaw (3486, The Barrow Deeps)

Built from the client's own spell text, and only from what each tooltip says:

- Call of the Earth: 4 Earthen Rumblers, then one more every 5 sec "until the totem is
  destroyed". https://nether.wowhead.com/forever/tooltip/spell/1299020
- Furious Assault: his attack speed rises 10% per melee attack and stacks; "Destroying the
  totem resets this effect". https://nether.wowhead.com/forever/tooltip/spell/1299004
- Crushing Waters: incapacitates the target "until the bubble is destroyed", 625 Nature every
  1.5 sec. https://nether.wowhead.com/forever/tooltip/spell/1301177
- Flame Nova: Fire damage to all players. https://nether.wowhead.com/forever/tooltip/spell/1298920
- Chain Lightning, up to 5 targets: https://nether.wowhead.com/forever/tooltip/spell/1302131
- Totemic Resurgence: at 0% health he summons each missing totem and fully heals the active
  ones. https://nether.wowhead.com/forever/tooltip/spell/1302496

Not sourced, and kept out of the template: how many totems are up at once, which element each
totem is, a totem kill order, where to stand, and what Kindling Flame does. For that reason the
template has one "Totem killers" slot, not one slot per totem (wow-player and guild-officer
round 1).

### Bandalar, Summit Guardian (3337, Hyjal Summit)

- https://www.warcrafttavern.com/forever/guides/bandalar/: 2 tanks (boss and Treants) and 4 to
  5 healers. Wild Slash is a 15 yard Nature cone, so face him away from the raid. Entangling
  Roots roots 5 players with Nature damage; dispel it. Heaven's Wrath follows on 3 players,
  cannot be dispelled, and strikes 10 yards around each when it ends; spread, because
  overlapping strikes kill. Force of Nature summons 7 Treants; gather them and AoE them before
  the next summon.
- The guide does not give Entangling Roots' dispel type, so the template does not name one.

### Old Gloomlurker (3338, Hyjal Summit)

- https://www.warcrafttavern.com/forever/guides/old-gloomlurker/: 2 tanks (boss and
  Foglurker) and 5 healers. Unnerving Mist hides distant players and enemies. He starts
  hidden in the lake, the main tank goes in first, and leaving the water after the pull resets
  him. He knocks the main tank back out of sight. The Foglurker add hits hard, needs dedicated
  healing, and the raid ignores it. Beseech the Mists spawns a Mist-Forgotten Horror that
  channels Writhing Agony on the raid until it dies; it needs no tank. Use pings to regroup.

### Priestess of the Eclipse, Anara Chillwind (3341, Hyjal Summit)

- https://www.warcrafttavern.com/forever/guides/anara-chillwind/: 2 tanks and 5 healers;
  dispels are essential. Lunar and Umbral phases alternate. Lunar Fire and Umbral Fire are tank
  debuffs that "deal ticking damage" and hit
  everyone within 20 yards when they end or are dispelled; the other tank taunts and the
  debuffed tank runs out. Lunar Mark hits 6 players and Umbral Mark 3; dispel them at the room
  edges. Top the raid before Starfall. Don't attack through Astral Bulwark or Umbral Bulwark,
  which drain mana. Lunar Cascade and Singularity end the phases from the centre, and you can
  break line of sight to them under the ramp to the building behind her.
- Lunar Mark and Umbral Mark are Dispel type Magic: https://www.wowhead.com/forever/spell=1271351,
  https://www.wowhead.com/forever/spell=1271352
- What each Mark leaves behind. Warcraft Tavern: "Lunar Mark leaves a Collapsing Star, which
  deals damage to nearby players and slows movement" and "Umbral Mark leaves an Umbral
  Collapse, which damages nearby players and pulls them in". The client tooltips say the same:
  Lunar Mark, "Upon removal, a collapsing star is formed"
  (https://nether.wowhead.com/forever/tooltip/spell/1271351), and Umbral Mark, "Upon removal,
  a black hole is formed" (https://nether.wowhead.com/forever/tooltip/spell/1271352).
- Starfall, 3 yards around each impact: https://nether.wowhead.com/forever/tooltip/spell/1286114
- Lunar Cascade: https://nether.wowhead.com/forever/tooltip/spell/1288388. Singularity:
  https://nether.wowhead.com/forever/tooltip/spell/1293989

## Left on the open slots

| Boss | Why |
|---|---|
| Amethrax (3484) | Spell text only (Amethyst Cleave splits its damage, Crystal Breaker is a knockback cone). No source gives its shape, timing or positioning. |
| Sonya Darkhallow (3490) | Spells read from the game files ("The Warden"), but no tested fight |
| Umbrinoth (3488) | Spells read from the game files; whether he is live is not confirmed |
| Time-Lost Battalion (3339) | Spell names only |
| Sylvestris and Stormwraith (3340) | Elune's Grace and the shared health pool only; no tested fight |
| The Restoration of Ala'ro (3342) | Crystallize only |
| Tracker Stillwind (3343) | Spell names from sellers only |
| Ancient of Decay (3344) | Spell names only, and the sources disagree |
| Gharalis the Abyssal (3345) | Two spells, no tested fight |
| Kathris the Haunted (3346) | Aura of Fear and Soul Tether; the soul-add claims do not match the tooltip |
| Council of Thorns (3347) | No spells in the game files; sellers' lists are unverified |
| Nythus the Dreambound (3348) | Spells only; no tested fight |
| The Wild King (3349) | Spells only; the phase claims are unsourced |

No source names an interrupt on any of these 18 encounters, so no template has an interrupt
slot.
