# Raid BiS: Combat

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (gnome, 00520300200000000-3043030002012321451-005000000000000000)

Set DPS (verified): 366.1. Weights run: 7.9s. Verify run: 81.0s. 1831 eligible items had no known source.

Race sweep: gnome 366.1 ± 0.3, night-elf 365.8 ± 0.3, high-order-skyborne 364.3 ± 0.3, human 364.3 ± 0.3, dwarf 362.6 ± 0.3 (dps); the guide race gnome is best.

4 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.533 ± 0.013, crit=1.205 ± 0.022 per rating point (14 rating = 1%, 16.864 per %), hit=1.225 ± 0.048 per rating point (10 rating = 1%, 12.248 per %), melee_haste=8.507 ± 1.080

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Outlaw's Collar (279253) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodfang Hood (16908, +0.00 DPS) [raid]; Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mark of Fordring (15411, -1.62 DPS, sim-verified) [quest]; Onyxia Tooth Pendant (18404, -2.14 DPS) [quest]; Beads of Ogre Might (22150, -2.74 DPS) [quest] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | 58.3 attack_power points (9.60 DPS) | yes | Highlander's Leather Shoulders (20059, -0.11 DPS) [rep]; Lieutenant Commander's Leather Shoulders (227054, -1.18 DPS) [pvp]; Grimstitch Spaulders (273930, -1.30 DPS) [crafted] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, +0.00 DPS) [world]; Cape of the Black Baron (13340, -0.12 DPS) [dungeon]; Cloak of the Honor Guard (20073, -0.34 DPS) [rep] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 85.8 attack_power points (14.14 DPS) | yes | Scarletfang Vest (278935, -1.77 DPS) [raid]; Breastplate of Bloodthirst (12757, -2.00 DPS) [quest]; Timbermaw Tunic (252484, -2.54 DPS, sim-verified) [crafted] |
| wrist | Bands of the Abyss (278435) | Hyjal Summit: Gharalis the Abyssal [raid] | 40.5 attack_power points (6.68 DPS) | yes | Forest Stalker's Bracers (19587, -0.07 DPS) [rep]; Marshal's Leather Armsplints (16460, -0.23 DPS) [pvp] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Doomhide Gauntlets (18544, +0.00 DPS) [world]; Theramore Gloves (271948, +0.00 DPS) [rep]; Vaelorian's Clutches (278264, +0.00 DPS) [raid] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 56.7 attack_power points (9.34 DPS) | yes | Marshal's Leather Cinch (16458, -1.27 DPS) [pvp]; Highlander's Leather Girdle (20045, -1.79 DPS, sim-verified) [rep]; Might of the Timbermaw (19044, -2.34 DPS) [crafted] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dark Heart Pants (20627, +0.00 DPS) [world]; Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Grimstitch Pants (273928, -1.91 DPS) [crafted] |
| feet | Grimstitch Boots (273931) | Leatherworking [crafted] | 45.7 attack_power points (7.52 DPS) | yes | Grovewalker Treads (278211, -0.00 DPS) [raid]; Foreststalker Treads (278480, -0.20 DPS) [raid]; Pads of the Dread Wolf (13210, -0.93 DPS) [dungeon] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -2.40 DPS) [raid]; Cutthroat's Signet (272408, -3.15 DPS) [vendor]; Naglering (11669, -8.47 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -1.55 DPS) [vendor]; Blackstone Ring (17713, -1.79 DPS) [dungeon]; Gloomrunner's Ring (278426, -2.12 DPS, sim-verified) [raid] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+4.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Emblem of Slamming (275009, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, -0.66 DPS) [raid]; Prism of Duality (278304, -3.18 DPS) [raid]; Emblem of Slamming (275009, -3.29 DPS) [dungeon] |
| main_hand | Emerald Dragonfang (20578) | Ysondre [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Electrified Dagger (19100, -15.25 DPS, sim-verified) [rep] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (105.13 DPS) | yes | Alcor's Sunrazor (14555, -4.12 DPS, sim-verified) [world_drop] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -0.66 DPS) [raid]; Riphook (12653, -0.70 DPS) [dungeon]; Polished Ironwood Crossbow (20599, -1.39 DPS, sim-verified) [world] |

No-known-source sample (15 of 1831, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 60, raid preset (gnome, 00520300200000000-3043030002012321451-005000000000000000)

Set DPS (verified): 955.4. Weights run: 8.4s. Verify run: 87.3s. 1831 eligible items had no known source.

Race sweep: gnome 955.4 ± 0.6, high-order-skyborne 955.0 ± 0.6, night-elf 950.8 ± 0.6, dwarf 948.2 ± 0.6, human 947.7 ± 0.6 (dps); the guide race gnome is best.

3 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.100 ± 0.001, agility=1.877 ± 0.015, crit=1.544 ± 0.025 per rating point (14 rating = 1%, 21.620 per %), hit=1.579 ± 0.105 per rating point (10 rating = 1%, 15.789 per %), melee_haste=13.754 ± 1.599

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Outlaw's Collar (279253) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodfang Hood (16908, +0.00 DPS) [raid]; Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Onyxia Tooth Pendant (18404, -2.20 DPS) [quest]; Mark of Fordring (15411, -3.11 DPS) [quest]; Skywarden Pendant (278298, -5.42 DPS) [raid] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | 72.3 attack_power points (22.47 DPS) | yes | Highlander's Leather Shoulders (20059, -2.65 DPS) [rep]; Grimstitch Spaulders (273930, -3.34 DPS) [crafted]; Lieutenant Commander's Leather Shoulders (227054, -4.01 DPS) [pvp] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, +0.00 DPS) [world]; Cape of the Black Baron (13340, -0.98 DPS) [dungeon]; Cloak of the Unerring (278412, -1.82 DPS) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 106.9 attack_power points (33.21 DPS) | yes | Scarletfang Vest (278935, -4.15 DPS) [raid]; Timbermaw Tunic (252484, -4.71 DPS) [crafted]; Breastplate of Bloodthirst (12757, -5.57 DPS) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 47.8 attack_power points (14.84 DPS) | yes | Marshal's Leather Armsplints (16460, -0.34 DPS) [pvp]; Bands of the Abyss (278435, -0.54 DPS) [raid]; Deepfury Bracers (13120, -4.73 DPS) [world_drop] |
| hands | Vaelorian's Clutches (278264) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Doomhide Gauntlets (18544, +0.00 DPS) [world]; Theramore Gloves (271948, -0.22 DPS) [rep]; Marshal's Leather Handgrips (231544, -1.34 DPS) [pvp] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 71.0 attack_power points (22.06 DPS) | yes | Marshal's Leather Cinch (16458, -4.43 DPS) [pvp]; Might of the Timbermaw (19044, -6.72 DPS) [crafted]; Highlander's Leather Girdle (20045, -13.50 DPS, sim-verified) [rep] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 93.9 attack_power points (29.19 DPS) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Dark Heart Pants (20627, -0.83 DPS) [world]; Grimstitch Pants (273928, -5.27 DPS) [crafted] |
| feet | Grimstitch Boots (273931) | Leatherworking [crafted] | 56.8 attack_power points (17.65 DPS) | yes | Grovewalker Treads (278211, -0.85 DPS) [raid]; Stillwater Striders (278930, -3.17 DPS) [raid]; Foreststalker Treads (278480, -9.41 DPS, sim-verified) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.93 DPS) [rep]; Cutthroat's Signet (272408, -4.83 DPS) [vendor]; Naglering (11669, -15.31 DPS, sim-verified) [dungeon] |
| finger2 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Don Julio's Band (19325, -1.41 DPS, sim-verified) [rep]; Cutthroat's Signet (272408, -1.87 DPS) [vendor]; Ring of the Unliving (20624, -2.69 DPS) [world] |
| trinket1 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, -4.68 DPS) [raid]; Smolderweb's Eye (13213, -5.66 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -6.15 DPS) [crafted] |
| trinket2 | The Hanging Thread (278939) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-verified (+1.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Molten Heart of the Mountain (249470, -1.92 DPS, sim-verified) [crafted]; Prism of Duality (278304, -3.43 DPS) [raid]; Smolderweb's Eye (13213, -4.42 DPS) [dungeon] |
| main_hand | Emerald Dragonfang (20578) | Ysondre [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Electrified Dagger (19100, -31.19 DPS, sim-verified) [rep] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (198.33 DPS) | yes | Alcor's Sunrazor (14555, -8.15 DPS, sim-verified) [world_drop] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -1.24 DPS) [raid]; Polished Ironwood Crossbow (20599, -1.80 DPS) [world]; Precisely Calibrated Boomstick (2100, -1.81 DPS) [world_drop] |

No-known-source sample (15 of 1831, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

## Horde

### Band 60 (undead, 00520300200000000-3043030002012321451-005000000000000000)

Set DPS (verified): 368.0. Weights run: 7.9s. Verify run: 79.0s. 1834 eligible items had no known source.

Race sweep: undead 368.0 ± 0.3, troll 362.6 ± 0.3, windshaper-skyborne 362.6 ± 0.3, orc 361.5 ± 0.3 (dps); the guide race undead is best.

4 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.533 ± 0.013, crit=1.205 ± 0.022 per rating point (14 rating = 1%, 16.864 per %), hit=1.225 ± 0.048 per rating point (10 rating = 1%, 12.248 per %), melee_haste=8.507 ± 1.080

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Outlaw's Collar (279253) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodfang Hood (16908, +0.00 DPS) [raid]; Champion's Leather Helm (227057, +0.00 DPS) [pvp]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mark of Fordring (15411, -1.60 DPS, sim-verified) [quest]; Onyxia Tooth Pendant (18404, -2.14 DPS) [quest]; Beads of Ogre Might (22150, -2.74 DPS) [quest] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | 58.3 attack_power points (9.60 DPS) | yes | Defiler's Leather Shoulders (20194, -0.11 DPS) [rep]; Champion's Leather Shoulders (227056, -1.18 DPS) [pvp]; Grimstitch Spaulders (273930, -1.30 DPS) [crafted] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, +0.00 DPS) [world]; Cape of the Black Baron (13340, -0.12 DPS) [dungeon]; Deathguard's Cloak (20068, -0.34 DPS) [rep] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 85.8 attack_power points (14.14 DPS) | yes | Scarletfang Vest (278935, -1.77 DPS) [raid]; Timbermaw Tunic (252484, -1.79 DPS, sim-verified) [crafted]; Breastplate of Bloodthirst (12757, -2.00 DPS) [quest] |
| wrist | Bands of the Abyss (278435) | Hyjal Summit: Gharalis the Abyssal [raid] | 40.5 attack_power points (6.68 DPS) | yes | Forest Stalker's Bracers (19587, -0.07 DPS) [rep]; General's Leather Armsplints (16559, -0.23 DPS) [pvp] |
| hands | Raider Gloves (272099) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Doomhide Gauntlets (18544, +0.00 DPS) [world]; Vaelorian's Clutches (278264, -0.30 DPS) [raid]; General's Leather Mitts (231555, -0.80 DPS) [pvp] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 56.7 attack_power points (9.34 DPS) | yes | General's Leather Girdle (16557, -1.27 DPS) [pvp]; Might of the Timbermaw (19044, -2.34 DPS) [crafted]; Defiler's Leather Girdle (20190, -2.79 DPS, sim-verified) [rep] |
| legs | Grimstitch Pants (273928) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dark Heart Pants (20627, +0.00 DPS) [world]; General's Leather Legguards (231554, +0.00 DPS) [pvp]; Legionnaire's Leather Legguards (227059, -0.06 DPS) [pvp] |
| feet | Grimstitch Boots (273931) | Leatherworking [crafted] | 45.7 attack_power points (7.52 DPS) | yes | Grovewalker Treads (278211, -0.00 DPS) [raid]; Foreststalker Treads (278480, -0.20 DPS) [raid]; Pads of the Dread Wolf (13210, -0.93 DPS) [dungeon] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -2.40 DPS) [raid]; Cutthroat's Signet (272408, -3.15 DPS) [vendor]; Naglering (11669, -8.34 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -0.79 DPS) [raid]; Cutthroat's Signet (272408, -1.55 DPS) [vendor]; Blackstone Ring (17713, -1.79 DPS) [dungeon] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+4.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, -0.66 DPS) [raid]; Rune of the Guard Captain (19120, -1.88 DPS) [quest]; Prism of Duality (278304, -3.18 DPS) [raid] |
| main_hand | Emerald Dragonfang (20578) | Ysondre [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; Glacial Blade (19099, -13.17 DPS, sim-verified) [rep] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (105.13 DPS) | yes | Alcor's Sunrazor (14555, -3.92 DPS, sim-verified) [world_drop] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Polished Ironwood Crossbow (20599, -0.37 DPS) [world]; Wraithfang Knives (278260, -0.66 DPS) [raid]; Riphook (12653, -0.70 DPS) [dungeon] |

No-known-source sample (15 of 1834, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

### Band 60, raid preset (undead, 00520300200000000-3043030002012321451-005000000000000000)

Set DPS (verified): 958.5. Weights run: 8.4s. Verify run: 86.7s. 1834 eligible items had no known source.

Race sweep: undead 958.5 ± 0.6, windshaper-skyborne 956.2 ± 0.6, orc 955.3 ± 0.6, troll 954.7 ± 0.6 (dps); the guide race undead is best.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.100 ± 0.001, agility=1.877 ± 0.015, crit=1.544 ± 0.025 per rating point (14 rating = 1%, 21.620 per %), hit=1.579 ± 0.105 per rating point (10 rating = 1%, 15.789 per %), melee_haste=13.754 ± 1.599

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Outlaw's Collar (279253) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodfang Hood (16908, +0.00 DPS) [raid]; Champion's Leather Helm (227057, +0.00 DPS) [pvp]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Onyxia Tooth Pendant (18404, -1.32 DPS, sim-verified) [quest]; Mark of Fordring (15411, -3.11 DPS) [quest]; Skywarden Pendant (278298, -5.42 DPS) [raid] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | 72.3 attack_power points (22.47 DPS) | yes | Defiler's Leather Shoulders (20194, -2.65 DPS) [rep]; Grimstitch Spaulders (273930, -3.34 DPS) [crafted]; Champion's Leather Shoulders (227056, -4.01 DPS) [pvp] |
| back | Puissant Cape (18541) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Phantom Commander Cloak (278259, -1.40 DPS) [raid]; Cape of the Black Baron (13340, -2.37 DPS) [dungeon]; Cloak of Flames (3475, -12.42 DPS, sim-verified) [world_drop] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 106.9 attack_power points (33.21 DPS) | yes | Scarletfang Vest (278935, -4.15 DPS) [raid]; Timbermaw Tunic (252484, -4.71 DPS) [crafted]; Breastplate of Bloodthirst (12757, -5.57 DPS) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 47.8 attack_power points (14.84 DPS) | yes | General's Leather Armsplints (16559, -0.34 DPS) [pvp]; Bands of the Abyss (278435, -0.54 DPS) [raid]; Deepfury Bracers (13120, -4.73 DPS) [world_drop] |
| hands | Vaelorian's Clutches (278264) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Doomhide Gauntlets (18544, +0.00 DPS) [world]; Raider Gloves (272099, -0.22 DPS) [vendor]; General's Leather Mitts (231555, -1.34 DPS) [pvp] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 71.0 attack_power points (22.06 DPS) | yes | General's Leather Girdle (16557, -4.43 DPS) [pvp]; Might of the Timbermaw (19044, -6.72 DPS) [crafted]; Defiler's Leather Girdle (20190, -13.70 DPS, sim-verified) [rep] |
| legs | Grimstitch Pants (273928) | Leatherworking [crafted] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Leather Legguards (231554, +0.00 DPS) [pvp]; Outrider's Leather Pants (22740, -0.86 DPS) [rep]; Dark Heart Pants (20627, -2.58 DPS, sim-verified) [world] |
| feet | Grimstitch Boots (273931) | Leatherworking [crafted] | 56.8 attack_power points (17.65 DPS) | yes | Grovewalker Treads (278211, -0.85 DPS) [raid]; Stillwater Striders (278930, -3.17 DPS) [raid]; Foreststalker Treads (278480, -8.88 DPS, sim-verified) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -2.96 DPS) [raid]; Cutthroat's Signet (272408, -4.83 DPS) [vendor]; Naglering (11669, -17.10 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -1.03 DPS) [raid]; Cutthroat's Signet (272408, -2.90 DPS) [vendor]; Ring of the Unliving (20624, -3.73 DPS) [world] |
| trinket1 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Smolderweb's Eye (13213, -2.46 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Emerald Dragonfang (20578) | Ysondre [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; The Lobotomizer (19324, -32.44 DPS, sim-verified) [rep] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (198.33 DPS) | yes | Alcor's Sunrazor (14555, -9.95 DPS, sim-verified) [world_drop] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -1.24 DPS) [raid]; Polished Ironwood Crossbow (20599, -1.80 DPS) [world]; Precisely Calibrated Boomstick (2100, -1.81 DPS) [world_drop] |

No-known-source sample (15 of 1834, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

