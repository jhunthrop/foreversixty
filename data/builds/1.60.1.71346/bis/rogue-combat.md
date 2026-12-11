# Raid BiS: Combat

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (gnome, 00520300200000000-3043030002012321451-005000000000000000)

Set DPS (verified): 349.5. Weights run: 5.2s. Verify run: 57.8s. 2002 eligible items had no known source.

Race sweep: night-elf 349.8 ± 0.3, gnome 349.5 ± 0.3, high-order-skyborne 347.9 ± 0.3, human 347.7 ± 0.3, dwarf 346.9 ± 0.3 (dps); night-elf beats the guide race gnome by 0.3 (0.09%) ± 0.4, inside error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.499 ± 0.012, crit=1.121 ± 0.021 per rating point (14 rating = 1%, 15.690 per %), hit=1.142 ± 0.048 per rating point (10 rating = 1%, 11.417 per %), melee_haste=8.837 ± 1.069

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | 53.2 attack_power points (8.66 DPS) | yes | Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp]; Ebon Mask (19984, -0.24 DPS) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 41.7 attack_power points (6.79 DPS) | yes | Beads of Ogre Might (22150, -1.02 DPS) [quest]; Imperial Jewel (11933, -1.58 DPS) [dungeon]; Will of the Martyr (17044, -1.90 DPS) [quest] |
| shoulder | Highlander's Leather Shoulders (20059) | The League of Arathor [rep] | 57.0 attack_power points (9.28 DPS) | yes | Theramore Pauldrons (271955, -0.13 DPS) [rep]; Lieutenant Commander's Leather Shoulders (227054, -1.28 DPS) [pvp]; Highlander's Lizardhide Shoulders (20060, -1.46 DPS) [rep] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Honor Guard (20073, -0.16 DPS) [rep]; Howler's Furs (272414, -0.50 DPS) [vendor]; Blackveil Cape (11626, -2.52 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 82.6 attack_power points (13.44 DPS) | yes | Breastplate of Bloodthirst (12757, -1.74 DPS) [quest]; Timbermaw Tunic (252484, -2.63 DPS, sim-verified) [crafted]; Field Marshal's Leather Chestpiece (231543, -2.68 DPS) [pvp] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 39.5 attack_power points (6.43 DPS) | yes | Marshal's Leather Armsplints (16460, -0.16 DPS) [pvp]; Deepfury Bracers (13120, -2.12 DPS) [world_drop]; Wristguards of Renown (22204, -2.52 DPS) [dungeon] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-verified (+1.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Knight-Lieutenant's Leather Gauntlets (16396, +0.00 DPS) [pvp]; Marshal's Leather Handgrips (231544, +0.00 DPS) [pvp]; Theramore Gloves (271948, -1.54 DPS, sim-verified) [rep] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 54.3 attack_power points (8.84 DPS) | yes | Marshal's Leather Cinch (16458, -0.95 DPS) [pvp]; Might of the Timbermaw (19044, -2.01 DPS) [crafted]; Highlander's Leather Girdle (20045, -2.63 DPS, sim-verified) [rep] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 71.9 attack_power points (11.70 DPS) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Knight-Captain's Leather Legguards (23299, -1.75 DPS) [vendor]; Devilsaur Leggings (15062, -1.83 DPS, sim-verified) [crafted] |
| feet | Pads of the Dread Wolf (13210) | Blackrock Spire: Halycon [dungeon] | 40.0 attack_power points (6.51 DPS) | yes | Swiftwalker Boots (12553, -0.57 DPS) [dungeon]; Shadowcraft Boots (16711, -0.83 DPS) [dungeon]; Highlander's Leather Boots (20052, -0.98 DPS) [rep] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -1.58 DPS) [dungeon]; Protector's Band (19514, -2.05 DPS) [rep]; Naglering (11669, -8.08 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -0.16 DPS) [dungeon]; Protector's Band (19514, -0.64 DPS) [rep]; Painweaver Band (13098, -0.77 DPS) [dungeon] |
| trinket1 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-verified (+1.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Blackhand's Breadth (13965, -0.97 DPS, sim-verified) [quest]; Emblem of Slamming (275009, -3.26 DPS) [dungeon]; Hand of Justice (11815, -3.58 DPS) [dungeon] |
| trinket2 | Molten Heart of the Mountain (249470) | Enchanting [crafted] | sim-verified (-1.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Hand of Justice (11815, +0.00 DPS) [dungeon]; Emblem of Slamming (275009, +0.00 DPS) [dungeon]; Gill's Gills (286646, +0.00 DPS) [dungeon] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Electrified Dagger (19100, -10.24 DPS, sim-verified) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (103.45 DPS) | yes | Electrified Dagger (19100, -3.23 DPS, sim-verified) [rep] |
| ranged | Riphook (12653) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -0.57 DPS) [quest]; Precisely Calibrated Boomstick (2100, -0.60 DPS) [world_drop]; Malgen's Long Bow (22318, -0.65 DPS) [dungeon] |

No-known-source sample (15 of 2002, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 60, raid preset (gnome, 00520300200000000-3043030002012321451-005000000000000000)

Set DPS (verified): 926.2. Weights run: 5.5s. Verify run: 68.2s. 2002 eligible items had no known source.

Race sweep: gnome 926.2 ± 0.7, high-order-skyborne 925.4 ± 0.7, night-elf 920.9 ± 0.6, human 918.3 ± 0.6, dwarf 916.4 ± 0.7 (dps); the guide race gnome is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.100 ± 0.001, agility=1.840 ± 0.014, crit=1.473 ± 0.024 per rating point (14 rating = 1%, 20.626 per %), hit=1.373 ± 0.097 per rating point (10 rating = 1%, 13.733 per %), melee_haste=12.879 ± 1.584

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | 66.6 attack_power points (20.41 DPS) | yes | Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp]; Ebon Mask (19984, -27.30 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | sim-verified (+1.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Beads of Ogre Might (22150, -1.68 DPS, sim-verified) [quest]; Pendant of Celerity (22340, -4.44 DPS) [dungeon]; Imperial Jewel (11933, -4.48 DPS) [dungeon] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Highlander's Leather Shoulders (20059, -2.60 DPS, sim-verified) [rep]; Lieutenant Commander's Leather Shoulders (227054, -4.27 DPS) [pvp]; Field Marshal's Leather Epaulets (231547, -5.49 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Honor Guard (20073, -1.35 DPS) [rep]; Howler's Furs (272414, -1.80 DPS) [vendor]; Blackveil Cape (11626, -4.67 DPS) [dungeon] |
| chest | Darkmantle Tunic (226825) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Breastplate of Bloodthirst (12757, +0.00 DPS) [quest]; Timbermaw Tunic (252484, +0.00 DPS) [crafted]; Dawn Armor (252483, -18.12 DPS, sim-verified) [crafted] |
| wrist | Darkmantle Bracers (226830) | An Earnest Proposition [quest] | sim-verified (+21.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Leather Armsplints (16460, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19589, +0.00 DPS) [rep] |
| hands | Darkmantle Gloves (226850) | Just Compensation [quest] | sim-verified (+21.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Leather Handgrips (231544, +0.00 DPS) [pvp]; Theramore Gloves (271949, -0.11 DPS) [rep] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 66.1 attack_power points (20.25 DPS) | yes | Marshal's Leather Cinch (16458, -3.04 DPS) [pvp]; Might of the Timbermaw (19044, -5.28 DPS) [crafted]; Highlander's Leather Girdle (20045, -8.87 DPS, sim-verified) [rep] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 90.9 attack_power points (27.86 DPS) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Plaguehound Leggings (18736, -6.74 DPS) [dungeon]; Knight-Captain's Leather Legguards (23299, -6.91 DPS) [vendor] |
| feet | Swiftwalker Boots (12553) | Blackrock Depths: Princess Moira Bronzebeard  [dungeon] | 44.1 attack_power points (13.52 DPS) | yes | Apprentice's Protective Treads (280078, -1.00 DPS) [dungeon]; Marshal's Leather Footguards (231546, -1.12 DPS) [pvp]; Shadowcraft Boots (16711, -4.57 DPS, sim-verified) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -4.48 DPS) [dungeon]; Protector's Band (19514, -4.57 DPS) [rep]; Naglering (11669, -16.92 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -1.76 DPS) [dungeon]; Protector's Band (19514, -1.85 DPS) [rep]; Painweaver Band (13098, -2.10 DPS) [dungeon] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Emblem of Slamming (275009, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -0.42 DPS) [crafted]; Lucky Shovelnose Tuft (280060, -0.50 DPS) [dungeon] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Molten Heart of the Mountain (249470, +0.00 DPS) [crafted]; Emblem of Slamming (275009, -6.13 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -6.63 DPS) [crafted] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Electrified Dagger (19100, -30.53 DPS, sim-verified) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (194.67 DPS) | yes | Electrified Dagger (19100, +0.00 DPS) [rep] |
| ranged | Riphook (12653) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, +0.00 DPS) [world_drop]; Bloodseeker (19107, -0.10 DPS) [quest]; Ancient Bone Bow (18680, -0.54 DPS) [dungeon] |

No-known-source sample (15 of 2002, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

## Horde

### Band 60 (undead, 00520300200000000-3043030002012321451-005000000000000000)

Set DPS (verified): 351.3. Weights run: 5.2s. Verify run: 57.6s. 2005 eligible items had no known source.

Race sweep: undead 351.3 ± 0.3, windshaper-skyborne 346.4 ± 0.3, troll 346.1 ± 0.3, orc 344.2 ± 0.3 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.499 ± 0.012, crit=1.121 ± 0.021 per rating point (14 rating = 1%, 15.690 per %), hit=1.142 ± 0.048 per rating point (10 rating = 1%, 11.417 per %), melee_haste=8.837 ± 1.069

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | 53.2 attack_power points (8.66 DPS) | yes | Champion's Leather Helm (227057, +0.00 DPS) [pvp]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp]; Ebon Mask (19984, -0.24 DPS) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 41.7 attack_power points (6.79 DPS) | yes | Beads of Ogre Might (22150, -1.02 DPS) [quest]; Imperial Jewel (11933, -1.58 DPS) [dungeon]; Will of the Martyr (17044, -1.90 DPS) [quest] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Defiler's Leather Shoulders (20194, +0.00 DPS) [rep]; Champion's Leather Shoulders (227056, -1.15 DPS) [pvp]; Defiler's Lizardhide Shoulders (20175, -1.33 DPS) [rep] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Black Baron (13340, +0.00 DPS) [dungeon]; Deathguard's Cloak (20068, +0.00 DPS) [rep]; Blackveil Cape (11626, -2.02 DPS) [dungeon] |
| chest | Darkmantle Tunic (226825) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Breastplate of Bloodthirst (12757, +0.00 DPS) [quest]; Dawn Armor (252483, +0.00 DPS) [crafted]; Timbermaw Tunic (252484, +0.00 DPS) [crafted] |
| wrist | Darkmantle Bracers (226830) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Leather Armsplints (16559, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19587, +0.00 DPS) [rep] |
| hands | Darkmantle Gloves (226850) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blood Guard's Leather Vices (16499, +0.00 DPS) [pvp]; General's Leather Mitts (231555, +0.00 DPS) [pvp]; Raider Gloves (272099, +0.00 DPS) [vendor] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 54.3 attack_power points (8.84 DPS) | yes | Defiler's Leather Girdle (20190, -0.75 DPS) [rep]; General's Leather Girdle (16557, -0.95 DPS) [pvp]; Might of the Timbermaw (19044, -2.01 DPS) [crafted] |
| legs | Plaguehound Leggings (18736) | Stratholme: Fleshflayer Ghoul [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Leggings (15062, +0.00 DPS) [crafted]; Legionnaire's Leather Legguards (227059, +0.00 DPS) [pvp]; General's Leather Legguards (231554, +0.00 DPS) [pvp] |
| feet | Shadowcraft Boots (16711) | Scholomance: Rattlegore [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Swiftwalker Boots (12553, +0.00 DPS) [dungeon]; Pads of the Dread Wolf (13210, +0.00 DPS) [dungeon]; Defiler's Leather Boots (20186, -0.15 DPS) [rep] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -1.58 DPS) [dungeon]; Legionnaire's Band (19510, -2.05 DPS) [rep]; Painweaver Band (13098, -2.18 DPS) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -0.16 DPS) [dungeon]; Legionnaire's Band (19510, -0.64 DPS) [rep]; Painweaver Band (13098, -0.77 DPS) [dungeon] |
| trinket1 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, -1.96 DPS) [quest]; Emblem of Slamming (275009, -3.26 DPS) [dungeon]; Hand of Justice (11815, -3.58 DPS) [dungeon] |
| trinket2 | Molten Heart of the Mountain (249470) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hand of Justice (11815, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Emblem of Slamming (275009, +0.00 DPS) [dungeon] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; Glacial Blade (19099, -4.60 DPS) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (103.45 DPS) | yes | - |
| ranged | Blackcrow (12651) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, +0.00 DPS) [world_drop]; Riphook (12653, +0.00 DPS) [dungeon]; Bloodseeker (19107, +0.00 DPS) [quest] |

No-known-source sample (15 of 2005, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

### Band 60, raid preset (undead, 00520300200000000-3043030002012321451-005000000000000000)

Set DPS (verified): 918.4. Weights run: 5.5s. Verify run: 71.0s. 2005 eligible items had no known source.

Race sweep: windshaper-skyborne 918.6 ± 0.6, undead 918.4 ± 0.6, orc 916.7 ± 0.6, troll 914.0 ± 0.6 (dps); windshaper-skyborne beats the guide race undead by 0.2 (0.02%) ± 0.9, inside error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.100 ± 0.001, agility=2.434 ± 0.024, crit=2.581 ± 0.039 per rating point (14 rating = 1%, 36.132 per %), hit=3.581 ± 0.201 per rating point (10 rating = 1%, 35.812 per %), melee_haste=17.166 ± 2.550

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mask of the Unforgiven (13404, +0.00 DPS) [dungeon]; Champion's Leather Helm (227057, +0.00 DPS) [pvp]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 62.1 attack_power points (14.97 DPS) | yes | Beads of Ogre Might (22150, -0.56 DPS) [quest]; Pendant of Celerity (22340, -2.70 DPS, sim-verified) [dungeon]; Star of Mystaria (12103, -3.75 DPS) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | 101.9 attack_power points (24.54 DPS) | yes | Champion's Leather Shoulders (227056, -1.91 DPS) [pvp]; Warlord's Leather Spaulders (231551, -3.60 DPS) [pvp]; Truestrike Shoulders (12927, -5.57 DPS, sim-verified) [dungeon] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Cape of the Black Baron (13340, -1.43 DPS, sim-verified) [dungeon]; Deathguard's Cloak (20068, -4.25 DPS) [rep]; Blackveil Cape (11626, -5.57 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 162.0 attack_power points (39.04 DPS) | yes | Warlord's Leather Breastplate (231549, -6.45 DPS) [pvp]; Darkmantle Tunic (226825, -7.06 DPS, sim-verified) [quest]; Breastplate of Bloodthirst (12757, -8.89 DPS) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 58.4 attack_power points (14.06 DPS) | yes | General's Leather Armsplints (16559, -0.27 DPS) [pvp]; Oathbound Bracers (274599, -2.77 DPS) [dungeon]; Blackmist Armguards (12966, -4.11 DPS) [dungeon] |
| hands | Devilsaur Gauntlets (15063) | Leatherworking [crafted] | sim-verified (+16.1 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Leather Mitts (231555, +0.00 DPS) [pvp]; Raider Gloves (272100, +0.00 DPS) [vendor] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 122.7 attack_power points (29.58 DPS) | yes | General's Leather Girdle (16557, -13.89 DPS) [pvp]; Might of the Timbermaw (19044, -15.80 DPS) [crafted]; Defiler's Leather Girdle (20190, -16.01 DPS, sim-verified) [rep] |
| legs | Devilsaur Leggings (15062) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Plaguehound Leggings (18736, +0.00 DPS) [dungeon]; General's Leather Legguards (231554, +0.00 DPS) [pvp]; Outrider's Leather Pants (22740, -21.10 DPS, sim-verified) [rep] |
| feet | Shadowcraft Boots (16711) | Scholomance: Rattlegore [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Swiftwalker Boots (12553, -1.26 DPS) [dungeon]; General's Leather Treads (231552, -2.00 DPS) [pvp]; Apprentice's Protective Treads (280078, -4.65 DPS, sim-verified) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -7.26 DPS) [dungeon]; Painweaver Band (13098, -9.11 DPS) [dungeon]; Naglering (11669, -16.71 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -3.39 DPS) [dungeon]; Painweaver Band (13098, -5.24 DPS) [dungeon]; Legionnaire's Band (19510, -7.21 DPS) [rep] |
| trinket1 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Hand of Justice (11815, -5.08 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+8.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; The Lobotomizer (19324, -25.83 DPS, sim-verified) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (153.11 DPS) | yes | Heartseeker (12783, -3.61 DPS, sim-verified) [crafted] |
| ranged | Blackcrow (12651) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-verified (+1.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Precisely Calibrated Boomstick (2100, -1.25 DPS, sim-verified) [world_drop]; Ancient Bone Bow (18680, -3.07 DPS) [dungeon]; Truesight Rifle (280083, -3.25 DPS) [dungeon] |

No-known-source sample (15 of 2005, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

