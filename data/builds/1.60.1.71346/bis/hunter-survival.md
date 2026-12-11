# Raid BiS: Survival

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 393.1. Weights run: 5.5s. Verify run: 61.0s. 2431 eligible items had no known source.

Race sweep: night-elf 393.1 ± 0.4, high-order-skyborne 392.4 ± 0.4, human 390.9 ± 0.4, dwarf 389.5 ± 0.4 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.242 ± 0.016, strength=1.210 ± 0.002, crit=2.000 ± 0.032 per rating point (14 rating = 1%, 28.001 per %), hit=1.592 ± 0.139 per rating point (10 rating = 1%, 15.925 per %), melee_haste=16.335 ± 1.841, intellect=1.326 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 125.5 attack_power points (15.78 DPS) | yes | Field Marshal's Chain Greathelm (231562, +0.00 DPS) [vendor]; Field Marshal's Chain Helm (231580, -0.67 DPS) [pvp]; Beastmaster's Cap (226887, -7.29 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 54.0 attack_power points (6.79 DPS) | yes | Beads of Ogre Might (22150, -1.77 DPS) [quest]; Pendant of Celerity (22340, -1.97 DPS) [dungeon]; Skibi's Pendant (13089, -2.36 DPS) [world_drop] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 88.5 attack_power points (11.14 DPS) | yes | Field Marshal's Chain Pauldrons (231557, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep]; Field Marshal's Chain Spaulders (16468, -0.13 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Honor Guard (20073, -1.06 DPS) [rep]; Howler's Furs (272414, -1.22 DPS) [vendor]; Blackveil Cape (11626, -1.88 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 126.9 attack_power points (15.96 DPS) | yes | Field Marshal's Chain Armor (231563, +0.00 DPS) [vendor]; Field Marshal's Chain Breastplate (16466, -0.85 DPS) [vendor]; Timbermaw Tunic (252484, -5.50 DPS, sim-verified) [crafted] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 55.9 attack_power points (7.03 DPS) | yes | Marshal's Chain Bracers (16461, -0.22 DPS) [pvp]; Windtalker's Wristguards (19582, -0.92 DPS) [rep]; Beastmaster's Bindings (226885, -1.35 DPS) [quest] |
| hands | Theramore Gloves (271948) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Grips (231560, +0.00 DPS) [pvp]; Marshal's Chain Vices (231578, +0.00 DPS) [vendor]; Timbermaw Brawlers (19049, -2.14 DPS) [crafted] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 72.4 attack_power points (9.10 DPS) | yes | Marshal's Chain Girdle (16464, -0.26 DPS) [pvp]; Marksman's Girdle (22232, -1.18 DPS) [dungeon]; Highlander's Chain Girdle (20043, -1.31 DPS) [rep] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 150.4 attack_power points (18.92 DPS) | yes | Marshal's Chain Legplates (231558, -1.33 DPS) [vendor]; Marshal's Chain Legguards (231577, -3.80 DPS) [pvp]; Sentinel's Leather Pants (237818, -4.26 DPS) [vendor] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 66.1 attack_power points (8.31 DPS) | yes | Bloodmail Boots (14616, +0.00 DPS) [dungeon]; Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Sabatons (231561, +0.00 DPS) [vendor] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -2.25 DPS) [dungeon]; Protector's Band (19514, -2.36 DPS) [rep]; Naglering (11669, -10.85 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Protector's Band (19514, -1.02 DPS) [rep]; Magni's Will (12548, -1.36 DPS) [quest]; Painweaver Band (13098, -4.51 DPS, sim-verified) [dungeon] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Eye (19991, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Teebu's Blazing Longsword (1728) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Swiftblade (234579, +0.00 DPS) [pvp]; Grand Marshal's Hacker (235481, +0.00 DPS) [vendor]; Annihilator (12798, -12.90 DPS, sim-verified) [crafted] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (80.26 DPS) | yes | Grand Marshal's Left Hand Blade (234584, +0.00 DPS) [pvp]; Alcor's Sunrazor (14555, -1.97 DPS, sim-verified) [world_drop]; Dal'Rend's Tribal Guardian (12939, -7.39 DPS) [dungeon] |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -0.54 DPS) [quest]; Ancient Bone Bow (18680, -0.63 DPS) [dungeon]; Eaglehorn Long Bow (13023, -0.91 DPS) [world_drop] |

No-known-source sample (15 of 2431, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (night-elf, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 1013.9. Weights run: 4.8s. Verify run: 58.6s. 2431 eligible items had no known source.

Race sweep: night-elf 1013.9 ± 1.0, high-order-skyborne 1013.7 ± 1.0, human 1010.4 ± 1.0, dwarf 1004.2 ± 1.0 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.145 ± 0.015, strength=1.210 ± 0.002, crit=1.947 ± 0.030 per rating point (14 rating = 1%, 27.252 per %), hit=1.462 ± 0.170 per rating point (10 rating = 1%, 14.621 per %), melee_haste=20.437 ± 2.457, intellect=1.264 ± 0.002

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 120.3 attack_power points (36.34 DPS) | yes | Field Marshal's Chain Greathelm (231562, +0.00 DPS) [vendor]; Lieutenant Commander's Chain Greathelm (227086, -1.49 DPS) [vendor]; Field Marshal's Chain Helm (231580, -1.50 DPS) [pvp] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Beads of Ogre Might (22150, -4.42 DPS) [quest]; Pendant of Celerity (22340, -5.19 DPS) [dungeon]; Skibi's Pendant (13089, -5.83 DPS) [world_drop] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 85.2 attack_power points (25.72 DPS) | yes | Field Marshal's Chain Pauldrons (231557, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep]; Field Marshal's Chain Spaulders (16468, -0.64 DPS) [vendor] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Black Baron (13340, +0.00 DPS) [dungeon]; Cloak of the Honor Guard (20073, +0.00 DPS) [rep]; Blackveil Cape (11626, -1.61 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 121.2 attack_power points (36.61 DPS) | yes | Field Marshal's Chain Armor (231563, +0.00 DPS) [vendor]; Field Marshal's Chain Breastplate (16466, -1.78 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, -1.78 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 54.1 attack_power points (16.33 DPS) | yes | Marshal's Chain Bracers (16461, -0.70 DPS) [pvp]; Windtalker's Wristguards (19582, -1.80 DPS) [rep]; Beastmaster's Bindings (226885, -3.29 DPS) [quest] |
| hands | Trueaim Gauntlets (13255) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Grips (231560, +0.00 DPS) [pvp]; Marshal's Chain Vices (231578, +0.00 DPS) [vendor]; Theramore Gloves (271948, +0.00 DPS) [rep] |
| waist | Marksman's Girdle (22232) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Girdle (16464, +0.00 DPS) [pvp]; Highlander's Chain Girdle (20043, +0.00 DPS) [rep]; Ranger's Belt (272397, +0.00 DPS) [vendor] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 144.2 attack_power points (43.55 DPS) | yes | Marshal's Chain Legplates (231558, -2.28 DPS) [vendor]; Marshal's Chain Legguards (231577, -8.71 DPS) [pvp]; Sentinel's Leather Pants (237818, -9.60 DPS) [vendor] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 62.6 attack_power points (18.90 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Sabatons (231561, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -5.02 DPS) [dungeon]; Protector's Band (19514, -5.36 DPS) [rep]; Magni's Will (12548, -6.09 DPS) [quest] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -1.63 DPS) [dungeon]; Protector's Band (19514, -1.97 DPS) [rep]; Magni's Will (12548, -2.70 DPS) [quest] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Eye (19991, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Eye (19991, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Teebu's Blazing Longsword (1728) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Swiftblade (234579, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Grand Marshal's Hacker (235481, +0.00 DPS) [vendor] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (192.74 DPS) | yes | Grand Marshal's Left Hand Blade (234584, +0.00 DPS) [pvp]; Dal'Rend's Tribal Guardian (12939, -17.75 DPS) [dungeon]; Claw of Celebras (17738, -47.11 DPS) [dungeon] |
| ranged | Blackcrow (12651) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, +0.00 DPS) [world_drop]; Ancient Bone Bow (18680, +0.00 DPS) [dungeon]; Bloodseeker (19107, +0.00 DPS) [quest] |

No-known-source sample (15 of 2431, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

## Horde

### Band 60 (orc, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 386.2. Weights run: 5.5s. Verify run: 61.6s. 2430 eligible items had no known source.

Race sweep: windshaper-skyborne 388.6 ± 0.4, troll 387.7 ± 0.4, orc 386.2 ± 0.4, tauren 381.8 ± 0.4 (dps); windshaper-skyborne beats the guide race orc by 2.4 (0.63%) ± 0.6, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.242 ± 0.016, strength=1.210 ± 0.002, crit=2.000 ± 0.032 per rating point (14 rating = 1%, 28.001 per %), hit=1.592 ± 0.139 per rating point (10 rating = 1%, 15.925 per %), melee_haste=16.335 ± 1.841, intellect=1.326 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 125.5 attack_power points (15.78 DPS) | yes | Warlord's Chain Greathelm (231568, +0.00 DPS) [vendor]; Warlord's Chain Helmet (16566, -0.67 DPS) [vendor]; Beastmaster's Cap (226887, -7.53 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 54.0 attack_power points (6.79 DPS) | yes | Beads of Ogre Might (22150, -1.77 DPS) [quest]; Pendant of Celerity (22340, -1.97 DPS) [dungeon]; Skibi's Pendant (13089, -2.36 DPS) [world_drop] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 88.5 attack_power points (11.14 DPS) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, -0.13 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deathguard's Cloak (20068, -1.06 DPS) [rep]; Howler's Furs (272414, -1.22 DPS) [vendor]; Blackveil Cape (11626, -1.88 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 126.9 attack_power points (15.96 DPS) | yes | Warlord's Chain Armor (231566, +0.00 DPS) [vendor]; Warlord's Chain Chestpiece (16565, -0.85 DPS) [vendor]; Timbermaw Tunic (252484, -5.24 DPS, sim-verified) [crafted] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 55.9 attack_power points (7.03 DPS) | yes | General's Chain Wristguards (16570, -0.22 DPS) [pvp]; Windtalker's Wristguards (19582, -0.92 DPS) [rep]; Beastmaster's Bindings (226885, -1.35 DPS) [quest] |
| hands | Raider Gloves (272099) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Gloves (16571, +0.00 DPS) [vendor]; General's Chain Grips (231569, +0.00 DPS) [vendor]; General's Chain Vices (231575, +0.00 DPS) [vendor] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 72.4 attack_power points (9.10 DPS) | yes | General's Chain Girdle (16572, -0.26 DPS) [pvp]; Marksman's Girdle (22232, -1.18 DPS) [dungeon]; Defiler's Chain Girdle (20150, -1.31 DPS) [rep] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 122.4 attack_power points (15.39 DPS) | yes | General's Chain Legplates (231567, +0.00 DPS) [vendor]; General's Chain Legguards (231574, -0.28 DPS) [pvp]; Outrider's Leather Pants (22740, -7.13 DPS, sim-verified) [rep] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 66.1 attack_power points (8.31 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Bloodmail Boots (14616, -1.01 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -2.25 DPS) [dungeon]; Legionnaire's Band (19510, -2.36 DPS) [rep]; Naglering (11669, -10.62 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Band (19510, -1.02 DPS) [rep]; Amalgam's Band (22326, -1.43 DPS) [dungeon]; Painweaver Band (13098, -3.92 DPS, sim-verified) [dungeon] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Teebu's Blazing Longsword (1728) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Quickblade (234553, +0.00 DPS) [pvp]; High Warlord's Hacker (235476, +0.00 DPS) [vendor]; Annihilator (12798, -12.88 DPS, sim-verified) [crafted] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (80.26 DPS) | yes | High Warlord's Left Claw (234558, +0.00 DPS) [pvp]; Alcor's Sunrazor (14555, -2.96 DPS, sim-verified) [world_drop]; Dal'Rend's Tribal Guardian (12939, -7.39 DPS) [dungeon] |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -0.54 DPS) [quest]; Ancient Bone Bow (18680, -0.63 DPS) [dungeon]; Eaglehorn Long Bow (13023, -0.91 DPS) [world_drop] |

No-known-source sample (15 of 2430, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60, raid preset (orc, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 1003.1. Weights run: 4.8s. Verify run: 58.2s. 2430 eligible items had no known source.

Race sweep: windshaper-skyborne 1005.0 ± 1.0, orc 1003.1 ± 1.0, troll 1000.6 ± 1.0, tauren 989.9 ± 1.0 (dps); windshaper-skyborne beats the guide race orc by 1.9 (0.19%) ± 1.4, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.145 ± 0.015, strength=1.210 ± 0.002, crit=1.947 ± 0.030 per rating point (14 rating = 1%, 27.252 per %), hit=1.462 ± 0.170 per rating point (10 rating = 1%, 14.621 per %), melee_haste=20.437 ± 2.457, intellect=1.264 ± 0.002

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 120.3 attack_power points (36.34 DPS) | yes | Warlord's Chain Greathelm (231568, +0.00 DPS) [vendor]; Champion's Chain Greathelm (227080, -1.49 DPS) [vendor]; Warlord's Chain Helmet (16566, -1.50 DPS) [vendor] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 53.3 attack_power points (16.08 DPS) | yes | Beads of Ogre Might (22150, -4.42 DPS) [quest]; Pendant of Celerity (22340, -5.19 DPS) [dungeon]; Skibi's Pendant (13089, -5.83 DPS) [world_drop] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 85.2 attack_power points (25.72 DPS) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, -0.64 DPS) [pvp] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Black Baron (13340, +0.00 DPS) [dungeon]; Deathguard's Cloak (20068, +0.00 DPS) [rep]; Blackveil Cape (11626, -1.61 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 121.2 attack_power points (36.61 DPS) | yes | Warlord's Chain Armor (231566, +0.00 DPS) [vendor]; Warlord's Chain Chestpiece (16565, -1.78 DPS) [vendor]; Warlord's Chain Hauberk (231573, -1.78 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 54.1 attack_power points (16.33 DPS) | yes | General's Chain Wristguards (16570, -0.70 DPS) [pvp]; Windtalker's Wristguards (19582, -1.80 DPS) [rep]; Beastmaster's Bindings (226885, -3.29 DPS) [quest] |
| hands | Trueaim Gauntlets (13255) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Gloves (16571, +0.00 DPS) [vendor]; General's Chain Grips (231569, +0.00 DPS) [vendor]; General's Chain Vices (231575, +0.00 DPS) [vendor] |
| waist | Marksman's Girdle (22232) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Girdle (16572, +0.00 DPS) [pvp]; Defiler's Chain Girdle (20150, +0.00 DPS) [rep]; Ranger's Belt (272397, +0.00 DPS) [vendor] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 117.0 attack_power points (35.32 DPS) | yes | General's Chain Legplates (231567, +0.00 DPS) [vendor]; General's Chain Legguards (231574, -0.48 DPS) [pvp]; Legionnaire's Chain Legplates (227079, -3.05 DPS) [vendor] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 62.6 attack_power points (18.90 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Blood Guard's Chain Sabatons (227082, -2.12 DPS) [vendor] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -5.02 DPS) [dungeon]; Legionnaire's Band (19510, -5.36 DPS) [rep]; Amalgam's Band (22326, -6.35 DPS) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -1.63 DPS) [dungeon]; Legionnaire's Band (19510, -1.97 DPS) [rep]; Amalgam's Band (22326, -2.96 DPS) [dungeon] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Teebu's Blazing Longsword (1728) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Quickblade (234553, +0.00 DPS) [pvp]; High Warlord's Hacker (235476, +0.00 DPS) [vendor]; High Warlord's Shiv (235478, +0.00 DPS) [vendor] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (192.74 DPS) | yes | High Warlord's Left Claw (234558, +0.00 DPS) [pvp]; Dal'Rend's Tribal Guardian (12939, -17.75 DPS) [dungeon]; Claw of Celebras (17738, -47.11 DPS) [dungeon] |
| ranged | Blackcrow (12651) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, +0.00 DPS) [world_drop]; Ancient Bone Bow (18680, +0.00 DPS) [dungeon]; Bloodseeker (19107, +0.00 DPS) [quest] |

No-known-source sample (15 of 2430, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

