# Raid BiS: Feral Bear

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 0000000000000000-51230332023102125510-0550000000000000)

Set DPS (verified): 237.7. Weights run: 6.6s. Verify run: 38.0s. 2073 eligible items had no known source.

Race sweep: high-order-skyborne 963.8 ± 0.9, night-elf 956.4 ± 0.9 (threat_per_second); high-order-skyborne beats the guide race night-elf by 7.4 (0.78%) ± 1.3, beyond error.

Stat weights (normalized to stamina = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): stamina=1.000 ± 0.000, armor=0.153 ± 0.000, defense=1.519 ± 0.192 per rating point (1 rating = 1%, 1.519 per %), dodge=0.723 ± 0.043 per rating point (12 rating = 1%, 8.674 per %), strength=0.117 ± 0.000, agility=0.598 ± 0.027, attack_power=0.058 ± 0.000, feral_attack_power=0.058 ± 0.000, hit=0.150 ± 0.032 per rating point (10 rating = 1%, 1.503 per %), crit=0.137 ± 0.015 per rating point (14 rating = 1%, 1.913 per %), expertise=4.683 ± 0.293

| Slot | Item | Source | Score (stamina points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Warbear Helm (252485) | Leatherworking [crafted] | 66.7 stamina points (10063.73 DPS) | yes | Field Marshal's Dragonhide Headguard (231689, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Helm (231695, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Headdress (231701, +0.00 DPS) [vendor] |
| neck | Master Sergeant's Insignia (18443) | PvP rank 4 · Master Sergeant · Alliance [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Verek's Collar (11755, +0.00 DPS) [dungeon]; Medallion of Grand Marshal Morris (13091, +0.00 DPS) [world_drop]; Talisman of Evasion (13177, +0.00 DPS) [dungeon] |
| shoulder | Highlander's Leather Shoulders (20059) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Dragonhide Shoulders (231693, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Spaulders (231699, +0.00 DPS) [pvp]; Field Marshal's Dragonhide Pauldrons (231705, +0.00 DPS) [vendor] |
| back | Stoneshield Cloak (12551) | Blackrock Depths [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Emperor's New Cape (11930, +0.00 DPS) [dungeon]; Bloodmoon Cloak (12967, +0.00 DPS) [dungeon]; Shadow Prowler's Cloak (22269, +0.00 DPS) [dungeon] |
| chest | Warbear Harness (15064) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Dragonhide Chestpiece (231690, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Armor (231696, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Tunic (231702, +0.00 DPS) [vendor] |
| wrist | Magistrate's Cuffs (18726) | Stratholme: Magistrate Barthilas [dungeon] | 36.8 stamina points (5549.93 DPS) | yes | Forest Stalker's Bracers (19587, -451.97 DPS) [rep]; Malefic Bracers (18700, -476.46 DPS) [dungeon]; Yeti Hide Bracers (19113, -817.35 DPS) [world] |
| hands | Theramore Gloves (271948) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Dragonhide Grips (231694, +0.00 DPS) [vendor]; Marshal's Dragonhide Gloves (231700, -137.13 DPS) [vendor]; Marshal's Dragonhide Gauntlets (231706, -137.13 DPS) [pvp] |
| waist | Hivethrasher's Girdle (275614) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nagmara's Whipping Belt (11866, +0.00 DPS) [quest]; Shifter's Belt (272396, +0.00 DPS) [vendor]; Veilpiercer Girdle (280070, +0.00 DPS) [dungeon] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 89.7 stamina points (13531.22 DPS) | yes | Marshal's Dragonhide Leggings (231691, -232.09 DPS) [vendor]; Marshal's Dragonhide Legguards (231703, -1398.17 DPS) [pvp]; Marshal's Dragonhide Pants (231697, -2165.86 DPS) [vendor] |
| feet | Ash Covered Boots (18716) | Stratholme: Archivist Galford [dungeon] | 52.0 stamina points (7850.63 DPS) | yes | Marshal's Dragonhide Treads (231692, +0.00 DPS) [vendor]; Marshal's Dragonhide Boots (231698, +0.00 DPS) [pvp]; Marshal's Dragonhide Greaves (231704, +0.00 DPS) [vendor] |
| finger1 | Naglering (11669) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Myrmidon's Signet (2246, +0.00 DPS) [world_drop]; Band of the Steadfast Hero (22331, +0.00 DPS) [dungeon]; Ring of Awareness (272409, +0.00 DPS) [vendor] |
| finger2 | Band of Flesh (13373) | Stratholme: Ramstein the Gorger [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Myrmidon's Signet (2246, +0.00 DPS) [world_drop]; Band of the Steadfast Hero (22331, +0.00 DPS) [dungeon]; Ring of Awareness (272409, +0.00 DPS) [vendor] |
| trinket1 | Stormpike Insignia Rank 6 (17904) | The Eye of Command [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Defender's Grip Stabilizer (272440, +0.00 DPS) [vendor]; The Lion Horn of Stormwind (14557, -784.56 DPS) [world_drop]; Enriched Seal (271903, -1108.88 DPS) [rep] |
| trinket2 | Talisman of Arathor (20071) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Lion Horn of Stormwind (14557, +0.00 DPS) [world_drop]; Defender's Grip Stabilizer (272440, +0.00 DPS) [vendor]; Enriched Seal (271903, -301.82 DPS) [rep] |
| main_hand | The Unstoppable Force (19323) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Battle Hammer (234567, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Brutality (23198) | Stratholme: Magistrate Barthilas [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

No-known-source sample (15 of 2073, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

### Band 60, raid preset (night-elf, 0000000000000000-51230332023102125510-0550000000000000)

Set DPS (verified): 496.9. Weights run: 7.3s. Verify run: 39.7s. 2073 eligible items had no known source.

Race sweep: high-order-skyborne 1866.8 ± 1.9, night-elf 1864.3 ± 1.9 (threat_per_second); high-order-skyborne beats the guide race night-elf by 2.5 (0.13%) ± 2.7, inside error.

Stat weights (normalized to stamina = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): stamina=1.000 ± 0.004, armor=0.210 ± 0.002, defense=1.060 ± 0.182 per rating point (1 rating = 1%, 1.060 per %), dodge=0.555 ± 0.053 per rating point (12 rating = 1%, 6.658 per %), strength=0.105 ± 0.000, agility=0.543 ± 0.033, attack_power=0.048 ± 0.000, feral_attack_power=0.048 ± 0.000, hit=0.264 ± 0.042 per rating point (10 rating = 1%, 2.637 per %), crit=0.115 ± 0.017 per rating point (14 rating = 1%, 1.604 per %), expertise=8.177 ± 0.450

| Slot | Item | Source | Score (stamina points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Warbear Helm (252485) | Leatherworking [crafted] | 74.4 stamina points (9827.94 DPS) | yes | Field Marshal's Dragonhide Headguard (231689, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Helm (231695, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Headdress (231701, +0.00 DPS) [vendor] |
| neck | Medallion of Grand Marshal Morris (13091) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sentinel's Medallion (19538, +0.00 DPS) [rep]; Verek's Collar (11755, -17.16 DPS) [dungeon]; Talisman of Evasion (13177, -31.27 DPS) [dungeon] |
| shoulder | Highlander's Leather Shoulders (20059) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Dragonhide Shoulders (231693, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Spaulders (231699, +0.00 DPS) [pvp]; Field Marshal's Dragonhide Pauldrons (231705, +0.00 DPS) [vendor] |
| back | Stoneshield Cloak (12551) | Blackrock Depths [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Emperor's New Cape (11930, +0.00 DPS) [dungeon]; Bloodmoon Cloak (12967, +0.00 DPS) [dungeon]; Shadow Prowler's Cloak (22269, +0.00 DPS) [dungeon] |
| chest | Warbear Harness (15064) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Dragonhide Chestpiece (231690, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Armor (231696, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Tunic (231702, +0.00 DPS) [vendor] |
| wrist | Magistrate's Cuffs (18726) | Stratholme: Magistrate Barthilas [dungeon] | 37.8 stamina points (4985.31 DPS) | yes | Forest Stalker's Bracers (19587, -27.94 DPS) [rep]; Malefic Bracers (18700, -165.07 DPS) [dungeon]; Yeti Hide Bracers (19113, -329.67 DPS) [world] |
| hands | Theramore Gloves (271948) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Dragonhide Grips (231694, +0.00 DPS) [vendor]; Marshal's Dragonhide Gloves (231700, +0.00 DPS) [vendor]; Marshal's Dragonhide Gauntlets (231706, +0.00 DPS) [pvp] |
| waist | Shifter's Belt (272396) | Pix Xizzix [vendor] | 47.4 stamina points (6252.99 DPS) | yes | Veilpiercer Girdle (280070, -12.36 DPS) [dungeon]; Hivethrasher's Girdle (275614, -397.98 DPS) [crafted]; Frostbite Girdle (14502, -436.19 DPS) [dungeon] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 99.1 stamina points (13085.61 DPS) | yes | Marshal's Dragonhide Leggings (231691, -70.67 DPS) [vendor]; Marshal's Dragonhide Legguards (231703, -1059.11 DPS) [pvp]; Marshal's Dragonhide Pants (231697, -1771.47 DPS) [vendor] |
| feet | Ash Covered Boots (18716) | Stratholme: Archivist Galford [dungeon] | 54.7 stamina points (7221.39 DPS) | yes | Marshal's Dragonhide Treads (231692, +0.00 DPS) [vendor]; Marshal's Dragonhide Boots (231698, +0.00 DPS) [pvp]; Marshal's Dragonhide Greaves (231704, +0.00 DPS) [vendor] |
| finger1 | Naglering (11669) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Myrmidon's Signet (2246, +0.00 DPS) [world_drop]; Band of the Steadfast Hero (22331, +0.00 DPS) [dungeon]; Ring of Awareness (272409, +0.00 DPS) [vendor] |
| finger2 | Band of Flesh (13373) | Stratholme: Ramstein the Gorger [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Myrmidon's Signet (2246, +0.00 DPS) [world_drop]; Band of the Steadfast Hero (22331, +0.00 DPS) [dungeon]; Ring of Awareness (272409, +0.00 DPS) [vendor] |
| trinket1 | Talisman of Arathor (20071) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Defender's Grip Stabilizer (272440, +0.00 DPS) [vendor]; Enriched Seal (271903, -264.02 DPS) [rep]; Volunteer's Lucky Seal (271906, -264.02 DPS) [rep] |
| trinket2 | Stormpike Insignia Rank 6 (17904) | The Eye of Command [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Defender's Grip Stabilizer (272440, +0.00 DPS) [vendor]; Enriched Seal (271903, -437.64 DPS) [rep]; Volunteer's Lucky Seal (271906, -437.64 DPS) [rep] |
| main_hand | Headmaster's Charge (13937) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Battle Hammer (234567, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Brutality (23198) | Stratholme: Magistrate Barthilas [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

No-known-source sample (15 of 2073, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

## Horde

### Band 60 (tauren, 0000000000000000-51230332023102125510-0550000000000000)

Set DPS (verified): 229.7. Weights run: 6.6s. Verify run: 38.2s. 2077 eligible items had no known source.

Race sweep: windshaper-skyborne 921.8 ± 0.9, tauren 917.4 ± 0.9 (threat_per_second); windshaper-skyborne beats the guide race tauren by 4.5 (0.49%) ± 1.2, beyond error.

Stat weights (normalized to stamina = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): stamina=1.000 ± 0.000, armor=0.153 ± 0.000, defense=1.519 ± 0.192 per rating point (1 rating = 1%, 1.519 per %), dodge=0.723 ± 0.043 per rating point (12 rating = 1%, 8.674 per %), strength=0.117 ± 0.000, agility=0.598 ± 0.027, attack_power=0.058 ± 0.000, feral_attack_power=0.058 ± 0.000, hit=0.150 ± 0.032 per rating point (10 rating = 1%, 1.503 per %), crit=0.137 ± 0.015 per rating point (14 rating = 1%, 1.913 per %), expertise=4.683 ± 0.293

| Slot | Item | Source | Score (stamina points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Warbear Helm (252485) | Leatherworking [crafted] | 66.7 stamina points (10063.73 DPS) | yes | Warlord's Dragonhide Headdress (231675, +0.00 DPS) [vendor]; Warlord's Dragonhide Helm (231678, +0.00 DPS) [vendor]; Warlord's Dragonhide Headguard (231687, +0.00 DPS) [vendor] |
| neck | Senior Sergeant's Insignia (16335) | PvP rank 4 · Senior Sergeant · Horde [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Verek's Collar (11755, +0.00 DPS) [dungeon]; Medallion of Grand Marshal Morris (13091, +0.00 DPS) [world_drop]; Talisman of Evasion (13177, +0.00 DPS) [dungeon] |
| shoulder | Defiler's Leather Shoulders (20194) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Dragonhide Pauldrons (231672, +0.00 DPS) [vendor]; Warlord's Dragonhide Spaulders (231681, +0.00 DPS) [vendor]; Warlord's Dragonhide Shoulders (231684, +0.00 DPS) [vendor] |
| back | Stoneshield Cloak (12551) | Blackrock Depths [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Emperor's New Cape (11930, +0.00 DPS) [dungeon]; Bloodmoon Cloak (12967, +0.00 DPS) [dungeon]; Shadow Prowler's Cloak (22269, +0.00 DPS) [dungeon] |
| chest | Warbear Harness (15064) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Dragonhide Tunic (231674, +0.00 DPS) [vendor]; Warlord's Dragonhide Armor (231679, +0.00 DPS) [vendor]; Warlord's Dragonhide Chestpiece (231686, +0.00 DPS) [vendor] |
| wrist | Magistrate's Cuffs (18726) | Stratholme: Magistrate Barthilas [dungeon] | 36.8 stamina points (5549.93 DPS) | yes | Forest Stalker's Bracers (19587, -451.97 DPS) [rep]; Malefic Bracers (18700, -476.46 DPS) [dungeon]; Yeti Hide Bracers (19113, -817.35 DPS) [world] |
| hands | Raider Gloves (272099) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Dragonhide Grips (231688, +0.00 DPS) [vendor]; General's Dragonhide Gauntlets (231676, -137.13 DPS) [vendor]; General's Dragonhide Gloves (231677, -137.13 DPS) [pvp] |
| waist | Hivethrasher's Girdle (275614) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nagmara's Whipping Belt (11866, +0.00 DPS) [quest]; Shifter's Belt (272396, +0.00 DPS) [vendor]; Veilpiercer Girdle (280070, +0.00 DPS) [dungeon] |
| legs | Outrider's Leather Pants (22740) | Warsong Outriders [rep] | 72.1 stamina points (10876.71 DPS) | yes | General's Dragonhide Legguards (231673, +0.00 DPS) [vendor]; General's Dragonhide Pants (231680, +0.00 DPS) [vendor]; General's Dragonhide Leggings (231685, +0.00 DPS) [pvp] |
| feet | Ash Covered Boots (18716) | Stratholme: Archivist Galford [dungeon] | 52.0 stamina points (7850.63 DPS) | yes | General's Dragonhide Greaves (231671, +0.00 DPS) [vendor]; General's Dragonhide Boots (231682, +0.00 DPS) [pvp]; General's Dragonhide Treads (231683, +0.00 DPS) [vendor] |
| finger1 | Naglering (11669) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Myrmidon's Signet (2246, +0.00 DPS) [world_drop]; Band of the Steadfast Hero (22331, +0.00 DPS) [dungeon]; Ring of Awareness (272409, +0.00 DPS) [vendor] |
| finger2 | Band of Flesh (13373) | Stratholme: Ramstein the Gorger [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Myrmidon's Signet (2246, +0.00 DPS) [world_drop]; Band of the Steadfast Hero (22331, +0.00 DPS) [dungeon]; Ring of Awareness (272409, +0.00 DPS) [vendor] |
| trinket1 | Defender's Grip Stabilizer (272440) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frostwolf Insignia Rank 6 (17909, -361.33 DPS) [quest]; The Lion Horn of Stormwind (14557, -1145.89 DPS) [world_drop]; Darkspear Voodoo Seal (272061, -1470.21 DPS) [vendor] |
| trinket2 | Defiler's Talisman (20072) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Lion Horn of Stormwind (14557, +0.00 DPS) [world_drop]; Frostwolf Insignia Rank 6 (17909, +0.00 DPS) [quest]; Darkspear Voodoo Seal (272061, -301.82 DPS) [vendor] |
| main_hand | The Unstoppable Force (19323) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pulverizer (234545, +0.00 DPS) [pvp]; High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; High Warlord's War Staff (234549, +0.00 DPS) [pvp] |
| off_hand | - | - |  |  |  |
| ranged | - | - |  |  |  |

No-known-source sample (15 of 2077, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (tauren, 0000000000000000-51230332023102125510-0550000000000000)

Set DPS (verified): 552.5. Weights run: 7.3s. Verify run: 39.5s. 2077 eligible items had no known source.

Race sweep: windshaper-skyborne 2089.1 ± 2.2, tauren 2071.2 ± 2.2 (threat_per_second); windshaper-skyborne beats the guide race tauren by 17.8 (0.86%) ± 3.2, beyond error.

Stat weights (normalized to stamina = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): stamina=1.000 ± 0.000, armor=0.181 ± 0.000, defense=1.537 ± 0.230 per rating point (1 rating = 1%, 1.537 per %), dodge=0.976 ± 0.059 per rating point (12 rating = 1%, 11.707 per %), strength=0.124 ± 0.000, agility=0.866 ± 0.039, attack_power=0.056 ± 0.000, feral_attack_power=0.056 ± 0.000, hit=0.220 ± 0.047 per rating point (10 rating = 1%, 2.202 per %), crit=0.153 ± 0.023 per rating point (14 rating = 1%, 2.142 per %), expertise=8.238 ± 0.437

| Slot | Item | Source | Score (stamina points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Warbear Helm (252485) | Leatherworking [crafted] | 74.9 stamina points (18906.37 DPS) | yes | Warlord's Dragonhide Headdress (231675, +0.00 DPS) [vendor]; Warlord's Dragonhide Helm (231678, +0.00 DPS) [vendor]; Warlord's Dragonhide Headguard (231687, +0.00 DPS) [vendor] |
| neck | Talisman of Evasion (13177) | Blackrock Spire: War Master Voone [dungeon] | 27.9 stamina points (7032.30 DPS) | yes | Verek's Collar (11755, -959.16 DPS) [dungeon]; Scout's Medallion (19534, -1228.44 DPS) [rep]; Medallion of Grand Marshal Morris (13091, -1385.32 DPS) [world_drop] |
| shoulder | Defiler's Leather Shoulders (20194) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Dragonhide Spaulders (231681, +0.00 DPS) [vendor]; Warlord's Dragonhide Shoulders (231684, +0.00 DPS) [vendor]; Darkspear Pauldrons (272105, +0.00 DPS) [vendor] |
| back | Stoneshield Cloak (12551) | Blackrock Depths [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Emperor's New Cape (11930, +0.00 DPS) [dungeon]; Bloodmoon Cloak (12967, +0.00 DPS) [dungeon]; Shadow Prowler's Cloak (22269, +0.00 DPS) [dungeon] |
| chest | Warbear Harness (15064) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Dragonhide Tunic (231674, +0.00 DPS) [vendor]; Warlord's Dragonhide Armor (231679, +0.00 DPS) [vendor]; Warlord's Dragonhide Chestpiece (231686, +0.00 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 41.4 stamina points (10451.49 DPS) | yes | Magistrate's Cuffs (18726, -609.54 DPS) [dungeon]; Malefic Bracers (18700, -1031.03 DPS) [dungeon]; Yeti Hide Bracers (19113, -1427.34 DPS) [world] |
| hands | Raider Gloves (272099) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Dragonhide Grips (231688, +0.00 DPS) [vendor]; General's Dragonhide Gauntlets (231676, -2003.35 DPS) [vendor]; General's Dragonhide Gloves (231677, -2003.35 DPS) [pvp] |
| waist | Shifter's Belt (272396) | Pix Xizzix [vendor] | 52.4 stamina points (13219.11 DPS) | yes | Veilpiercer Girdle (280070, -258.71 DPS) [dungeon]; Vosh'gajin's Strand (13962, -1534.58 DPS) [quest]; Frostbite Girdle (14502, -1576.06 DPS) [dungeon] |
| legs | Outrider's Leather Pants (22740) | Warsong Outriders [rep] | 84.8 stamina points (21392.79 DPS) | yes | General's Dragonhide Legguards (231673, +0.00 DPS) [vendor]; General's Dragonhide Leggings (231685, +0.00 DPS) [pvp]; General's Dragonhide Pants (231680, -984.22 DPS) [vendor] |
| feet | Ash Covered Boots (18716) | Stratholme: Archivist Galford [dungeon] | 62.0 stamina points (15641.33 DPS) | yes | General's Dragonhide Treads (231683, +0.00 DPS) [vendor]; General's Dragonhide Greaves (231671, -1389.61 DPS) [vendor]; General's Dragonhide Boots (231682, -1389.61 DPS) [pvp] |
| finger1 | Naglering (11669) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Myrmidon's Signet (2246, +0.00 DPS) [world_drop]; Band of the Steadfast Hero (22331, +0.00 DPS) [dungeon]; Ezra's Seal of Authenticity (276396, +0.00 DPS) [dungeon] |
| finger2 | Ring of Awareness (272409) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Myrmidon's Signet (2246, -101.07 DPS) [world_drop]; Band of the Steadfast Hero (22331, -302.42 DPS) [dungeon]; Ezra's Seal of Authenticity (276396, -314.56 DPS) [dungeon] |
| trinket1 | Defender's Grip Stabilizer (272440) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Lion Horn of Stormwind (14557, -1940.06 DPS) [world_drop]; Defiler's Talisman (20072, -2015.29 DPS) [rep]; Mark of Tyranny (13966, -2089.17 DPS) [quest] |
| trinket2 | Frostwolf Insignia Rank 6 (17909) | The Eye of Command [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Lion Horn of Stormwind (14557, -2805.88 DPS) [world_drop]; Defiler's Talisman (20072, -2881.11 DPS) [rep]; Mark of Tyranny (13966, -2954.99 DPS) [quest] |
| main_hand | The Unstoppable Force (19323) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pulverizer (234545, +0.00 DPS) [pvp]; High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; High Warlord's War Staff (234549, +0.00 DPS) [pvp] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Brutality (23198) | Stratholme: Magistrate Barthilas [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

No-known-source sample (15 of 2077, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

