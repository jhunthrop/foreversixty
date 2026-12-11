# Raid BiS: Subtlety

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 00530201100000000-3200030000000000000-035230031321001151)

Set DPS (verified): 427.3. Weights run: 5.9s. Verify run: 60.9s. 2002 eligible items had no known source.

Race sweep: night-elf 427.3 ± 0.3, human 425.9 ± 0.3, dwarf 424.8 ± 0.3, high-order-skyborne 424.7 ± 0.3, gnome 422.6 ± 0.3 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.509 ± 0.009, crit=1.158 ± 0.016 per rating point (14 rating = 1%, 16.211 per %), hit=0.969 ± 0.039 per rating point (10 rating = 1%, 9.687 per %), melee_haste=6.403 ± 1.410

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | 53.9 attack_power points (10.84 DPS) | yes | Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp]; Ebon Mask (19984, -0.35 DPS) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 42.2 attack_power points (8.48 DPS) | yes | Beads of Ogre Might (22150, -1.71 DPS) [quest]; Imperial Jewel (11933, -2.05 DPS) [dungeon]; Will of the Martyr (17044, -2.45 DPS) [quest] |
| shoulder | Highlander's Leather Shoulders (20059) | The League of Arathor [rep] | 57.2 attack_power points (11.49 DPS) | yes | Theramore Pauldrons (271955, -0.04 DPS) [rep]; Highlander's Lizardhide Shoulders (20060, -1.82 DPS) [rep]; Lieutenant Commander's Leather Shoulders (227054, -1.86 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Honor Guard (20073, -0.22 DPS) [rep]; Howler's Furs (272414, -1.00 DPS) [vendor]; Blackveil Cape (11626, -3.12 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 81.7 attack_power points (16.43 DPS) | yes | Timbermaw Tunic (252484, -1.37 DPS, sim-verified) [crafted]; Breastplate of Bloodthirst (12757, -2.27 DPS) [quest]; Field Marshal's Leather Chestpiece (231543, -3.34 DPS) [pvp] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 39.7 attack_power points (7.97 DPS) | yes | Marshal's Leather Armsplints (16460, -0.20 DPS) [pvp]; Deepfury Bracers (13120, -2.62 DPS) [world_drop]; Wristguards of Renown (22204, -3.13 DPS) [dungeon] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-verified (+1.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Knight-Lieutenant's Leather Gauntlets (16396, +0.00 DPS) [pvp]; Marshal's Leather Handgrips (231544, +0.00 DPS) [pvp]; Theramore Gloves (271948, -1.03 DPS, sim-verified) [rep] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 51.1 attack_power points (10.26 DPS) | yes | Marshal's Leather Cinch (16458, -0.49 DPS) [pvp]; Might of the Timbermaw (19044, -1.80 DPS) [crafted]; Highlander's Leather Girdle (20045, -3.32 DPS, sim-verified) [rep] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 73.2 attack_power points (14.70 DPS) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Knight-Captain's Leather Legguards (23299, -2.67 DPS) [vendor]; Devilsaur Leggings (15062, -2.78 DPS, sim-verified) [crafted] |
| feet | Pads of the Dread Wolf (13210) | Blackrock Spire: Halycon [dungeon] | 40.0 attack_power points (8.04 DPS) | yes | Swiftwalker Boots (12553, -0.66 DPS) [dungeon]; Shadowcraft Boots (16711, -1.08 DPS) [dungeon]; Highlander's Leather Boots (20052, -1.18 DPS) [rep] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -2.05 DPS) [dungeon]; Protector's Band (19514, -2.27 DPS) [rep]; Naglering (11669, -8.07 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -0.23 DPS) [dungeon]; Protector's Band (19514, -0.45 DPS) [rep]; Painweaver Band (13098, -0.52 DPS) [dungeon] |
| trinket1 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Blackhand's Breadth (13965, -1.43 DPS, sim-verified) [quest]; Emblem of Slamming (275009, -4.02 DPS) [dungeon]; Hand of Justice (11815, -4.42 DPS) [dungeon] |
| trinket2 | Molten Heart of the Mountain (249470) | Enchanting [crafted] | sim-verified (-2.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Hand of Justice (11815, +0.00 DPS) [dungeon]; Emblem of Slamming (275009, +0.00 DPS) [dungeon]; Gill's Gills (286646, +0.00 DPS) [dungeon] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; The Lobotomizer (19324, -15.32 DPS, sim-verified) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (127.68 DPS) | yes | Electrified Dagger (19100, -4.25 DPS, sim-verified) [rep] |
| ranged | Riphook (12653) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, -0.67 DPS) [world_drop]; Bloodseeker (19107, -0.69 DPS) [quest]; Malgen's Long Bow (22318, -0.80 DPS) [dungeon] |

No-known-source sample (15 of 2002, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 60, raid preset (night-elf, 00530201100000000-3200030000000000000-035230031321001151)

Set DPS (verified): 936.1. Weights run: 5.9s. Verify run: 64.4s. 2002 eligible items had no known source.

Race sweep: night-elf 936.1 ± 0.6, high-order-skyborne 935.9 ± 0.6, human 935.2 ± 0.6, gnome 933.3 ± 0.6, dwarf 931.8 ± 0.6 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.100 ± 0.001, agility=1.859 ± 0.010, crit=1.507 ± 0.016 per rating point (14 rating = 1%, 21.095 per %), hit=1.432 ± 0.085 per rating point (10 rating = 1%, 14.325 per %), melee_haste=12.570 ± 1.633

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | 67.6 attack_power points (20.22 DPS) | yes | Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp]; Ebon Mask (19984, -3.13 DPS) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 47.1 attack_power points (14.10 DPS) | yes | Beads of Ogre Might (22150, -2.63 DPS) [quest]; Pendant of Celerity (22340, -4.24 DPS) [dungeon]; Imperial Jewel (11933, -4.52 DPS) [dungeon] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | 71.3 attack_power points (21.34 DPS) | yes | Highlander's Leather Shoulders (20059, -2.34 DPS) [rep]; Lieutenant Commander's Leather Shoulders (227054, -4.15 DPS) [pvp]; Field Marshal's Leather Epaulets (231547, -5.36 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Honor Guard (20073, -1.37 DPS) [rep]; Howler's Furs (272414, -1.66 DPS) [vendor]; Blackveil Cape (11626, -4.57 DPS) [dungeon] |
| chest | Darkmantle Tunic (226825) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Breastplate of Bloodthirst (12757, +0.00 DPS) [quest]; Dawn Armor (252483, +0.00 DPS) [crafted]; Timbermaw Tunic (252484, +0.00 DPS) [crafted] |
| wrist | Darkmantle Bracers (226830) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Leather Armsplints (16460, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19587, +0.00 DPS) [rep] |
| hands | Darkmantle Gloves (226850) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Leather Handgrips (231544, +0.00 DPS) [pvp]; Theramore Gloves (271948, +0.00 DPS) [rep] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 67.7 attack_power points (20.26 DPS) | yes | Marshal's Leather Cinch (16458, -3.35 DPS) [pvp]; Highlander's Leather Girdle (20045, -3.77 DPS) [rep]; Might of the Timbermaw (19044, -5.56 DPS) [crafted] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 92.4 attack_power points (27.65 DPS) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Plaguehound Leggings (18736, -6.67 DPS) [dungeon]; Knight-Captain's Leather Legguards (23299, -6.87 DPS) [vendor] |
| feet | Shadowcraft Boots (16711) | Scholomance: Rattlegore [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Swiftwalker Boots (12553, +0.00 DPS) [dungeon]; Apprentice's Protective Treads (280078, -0.54 DPS) [dungeon]; Marshal's Leather Footguards (231546, -0.73 DPS) [pvp] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -4.52 DPS) [dungeon]; Protector's Band (19514, -4.72 DPS) [rep]; Painweaver Band (13098, -4.89 DPS) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -1.80 DPS) [dungeon]; Protector's Band (19514, -2.01 DPS) [rep]; Painweaver Band (13098, -2.17 DPS) [dungeon] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Emblem of Slamming (275009, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Emblem of Slamming (275009, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Electrified Dagger (19100, -7.38 DPS) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (190.18 DPS) | yes | - |
| ranged | Blackcrow (12651) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, +0.00 DPS) [world_drop]; Riphook (12653, +0.00 DPS) [dungeon]; Bloodseeker (19107, +0.00 DPS) [quest] |

No-known-source sample (15 of 2002, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

## Horde

### Band 60 (undead, 00530201100000000-3200030000000000000-035230031321001151)

Set DPS (verified): 429.1. Weights run: 5.9s. Verify run: 62.0s. 2005 eligible items had no known source.

Race sweep: undead 429.1 ± 0.3, windshaper-skyborne 424.2 ± 0.3, orc 423.6 ± 0.3, troll 423.3 ± 0.3 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=2.001 ± 0.017, crit=2.176 ± 0.030 per rating point (14 rating = 1%, 30.469 per %), hit=2.775 ± 0.148 per rating point (10 rating = 1%, 27.750 per %), melee_haste=not significant (7.575 ± 2.440)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mask of the Unforgiven (13404, +0.00 DPS) [dungeon]; Champion's Leather Helm (227057, +0.00 DPS) [pvp]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 56.5 attack_power points (8.52 DPS) | yes | Beads of Ogre Might (22150, -0.71 DPS) [quest]; Pendant of Celerity (22340, -1.32 DPS) [dungeon]; Star of Mystaria (12103, -3.08 DPS) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | 84.5 attack_power points (12.75 DPS) | yes | Champion's Leather Shoulders (227056, -0.64 DPS) [pvp]; Warlord's Leather Spaulders (231551, -2.22 DPS) [pvp]; Blood Guard's Leather Shoulders (220853, -2.76 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Howler's Furs (272414, +0.00 DPS) [vendor]; Deathguard's Cloak (20068, -0.91 DPS) [rep]; Blackveil Cape (11626, -2.42 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 132.2 attack_power points (19.96 DPS) | yes | Warlord's Leather Breastplate (231549, -3.32 DPS) [pvp]; Darkmantle Tunic (226825, -4.32 DPS) [quest]; Breastplate of Bloodthirst (12757, -4.45 DPS) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 49.0 attack_power points (7.40 DPS) | yes | General's Leather Armsplints (16559, -0.15 DPS) [pvp]; Oathbound Bracers (274599, -1.82 DPS) [dungeon]; Deepfury Bracers (13120, -2.26 DPS) [world_drop] |
| hands | Devilsaur Gauntlets (15063) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Leather Mitts (231555, +0.00 DPS) [pvp]; Raider Gloves (272099, +0.00 DPS) [vendor] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 97.5 attack_power points (14.72 DPS) | yes | Defiler's Leather Girdle (20190, -4.99 DPS) [rep]; General's Leather Girdle (16557, -6.27 DPS) [pvp] |
| legs | Devilsaur Leggings (15062) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Plaguehound Leggings (18736, +0.00 DPS) [dungeon]; Legionnaire's Leather Legguards (227059, +0.00 DPS) [pvp]; General's Leather Legguards (231554, +0.00 DPS) [pvp] |
| feet | Swiftwalker Boots (12553) | Blackrock Depths: Princess Moira Bronzebeard  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shadowcraft Boots (16711, +0.00 DPS) [dungeon]; Apprentice's Protective Treads (280078, +0.00 DPS) [dungeon]; General's Leather Treads (231552, -0.45 DPS) [pvp] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -3.69 DPS) [dungeon]; Painweaver Band (13098, -4.49 DPS) [dungeon]; Legionnaire's Band (19510, -5.77 DPS) [rep] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -1.21 DPS) [dungeon]; Painweaver Band (13098, -2.01 DPS) [dungeon]; Legionnaire's Band (19510, -3.28 DPS) [rep] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Behemoth Bones (280065, +0.00 DPS) [dungeon]; Smolderweb's Eye (13213, -0.86 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -1.28 DPS) [crafted] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; Heartseeker (12783, -3.22 DPS) [crafted] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (95.91 DPS) | yes | - |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackcrow (12651, +0.00 DPS) [dungeon]; Truesight Rifle (280083, -0.91 DPS) [dungeon]; Ancient Bone Bow (18680, -1.09 DPS) [dungeon] |

No-known-source sample (15 of 2005, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

### Band 60, raid preset (undead, 00530201100000000-3200030000000000000-035230031321001151)

Set DPS (verified): 935.3. Weights run: 5.9s. Verify run: 68.6s. 2005 eligible items had no known source.

Race sweep: undead 935.3 ± 0.6, orc 930.2 ± 0.6, windshaper-skyborne 930.0 ± 0.6, troll 928.1 ± 0.6 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.100 ± 0.001, agility=2.413 ± 0.019, crit=2.553 ± 0.031 per rating point (14 rating = 1%, 35.744 per %), hit=3.625 ± 0.201 per rating point (10 rating = 1%, 36.252 per %), melee_haste=15.216 ± 2.775

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mask of the Unforgiven (13404, +0.00 DPS) [dungeon]; Champion's Leather Helm (227057, +0.00 DPS) [pvp]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 61.7 attack_power points (14.56 DPS) | yes | Pendant of Celerity (22340, -0.32 DPS) [dungeon]; Beads of Ogre Might (22150, -0.35 DPS) [quest]; Star of Mystaria (12103, -3.45 DPS) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | 100.9 attack_power points (23.80 DPS) | yes | Champion's Leather Shoulders (227056, -1.63 DPS) [pvp]; Warlord's Leather Spaulders (231551, -3.29 DPS) [pvp]; Blood Guard's Leather Shoulders (220853, -4.93 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Howler's Furs (272414, +0.00 DPS) [vendor]; Deathguard's Cloak (20068, -2.39 DPS) [rep]; Blackveil Cape (11626, -3.73 DPS) [dungeon] |
| chest | Darkmantle Tunic (226825) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Leather Breastplate (231549, +0.00 DPS) [pvp]; Dawn Armor (252483, +0.00 DPS) [crafted]; Breastplate of Bloodthirst (12757, -1.00 DPS) [quest] |
| wrist | Darkmantle Bracers (226830) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Leather Armsplints (16559, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19587, +0.00 DPS) [rep] |
| hands | Darkmantle Gloves (226850) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Leather Mitts (231555, +0.00 DPS) [pvp]; Raider Gloves (272099, +0.00 DPS) [vendor] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 123.2 attack_power points (29.06 DPS) | yes | Defiler's Leather Girdle (20190, -12.60 DPS) [rep]; General's Leather Girdle (16557, -13.77 DPS) [pvp]; Might of the Timbermaw (19044, -15.64 DPS) [crafted] |
| legs | Outrider's Leather Pants (22740) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Plaguehound Leggings (18736, +0.00 DPS) [dungeon]; Legionnaire's Leather Legguards (227059, +0.00 DPS) [pvp]; General's Leather Legguards (231554, +0.00 DPS) [pvp] |
| feet | Shadowcraft Boots (16711) | Scholomance: Rattlegore [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Apprentice's Protective Treads (280078, +0.00 DPS) [dungeon]; Swiftwalker Boots (12553, -1.27 DPS) [dungeon]; General's Leather Treads (231552, -2.00 DPS) [pvp] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -7.02 DPS) [dungeon]; Painweaver Band (13098, -9.02 DPS) [dungeon]; Legionnaire's Band (19510, -10.91 DPS) [rep] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -3.25 DPS) [dungeon]; Painweaver Band (13098, -5.26 DPS) [dungeon]; Legionnaire's Band (19510, -7.15 DPS) [rep] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; Heartseeker (12783, -3.40 DPS) [crafted] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (149.88 DPS) | yes | - |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackcrow (12651, +0.00 DPS) [dungeon]; Ancient Bone Bow (18680, -1.94 DPS) [dungeon]; Truesight Rifle (280083, -2.10 DPS) [dungeon] |

No-known-source sample (15 of 2005, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

