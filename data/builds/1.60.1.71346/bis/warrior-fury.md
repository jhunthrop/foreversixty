# Raid BiS: Fury

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 30323013002000000-050530025122100231-200000000000000000)

Set DPS (verified): 362.0. Weights run: 8.3s. Verify run: 128.0s. 2876 eligible items had no known source.

Race sweep: high-order-skyborne 363.3 ± 0.4, night-elf 362.0 ± 0.4, dwarf 361.6 ± 0.4, human 361.4 ± 0.4, gnome 360.3 ± 0.4 (dps); high-order-skyborne beats the guide race night-elf by 1.3 (0.35%) ± 0.6, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=2.000 ± 0.002, agility=1.263 ± 0.083, crit=1.805 ± 0.119 per rating point (14 rating = 1%, 25.269 per %), hit=1.403 ± 0.190 per rating point (10 rating = 1%, 14.034 per %), melee_haste=13.042 ± 2.014

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 114.6 attack_power points (17.85 DPS) | yes | Lieutenant Commander's Plate Helm (23314, -5.19 DPS) [vendor]; Fury Visor (20521, -9.02 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 51.3 attack_power points (7.99 DPS) | yes | Beads of Ogre Might (22150, -2.06 DPS) [quest]; Imperial Jewel (11933, -3.00 DPS) [dungeon]; Will of the Martyr (17044, -3.31 DPS) [quest] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 59.4 attack_power points (9.25 DPS) | yes | Field Marshal's Plate Shoulderguards (231537, +0.00 DPS) [pvp]; Theramore Epaulets (271956, +0.00 DPS) [rep]; Lieutenant Commander's Plate Shoulders (227045, -0.02 DPS) [pvp] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Honor Guard (20073, -0.27 DPS) [rep]; Cape of the Black Baron (13340, -0.48 DPS) [dungeon]; Shroud of Domination (22337, -1.25 DPS) [dungeon] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Savage Gladiator Chain (11726, -4.04 DPS, sim-verified) [dungeon]; Dawn Armor (252483, -4.36 DPS) [crafted]; Breastplate of Bloodthirst (12757, -4.57 DPS) [quest] |
| wrist | Berserker Bracers (19578) | Silverwing Sentinels [rep] | 48.1 attack_power points (7.49 DPS) | yes | Forest Stalker's Bracers (19587, -0.33 DPS) [rep]; Marshal's Plate Bracers (16481, -0.82 DPS) [pvp] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-verified (+1.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Gauntlets of Heroism (226861, +0.00 DPS) [quest]; Marshal's Plate Gauntlets (231541, +0.00 DPS) [pvp]; Theramore Gauntlets (271940, -0.98 DPS, sim-verified) [rep] |
| waist | Might of the Timbermaw (19044) | Leatherworking [crafted] | 59.7 attack_power points (9.30 DPS) | yes | Marshal's Plate Girdle (16482, +0.00 DPS) [pvp]; Highlander's Plate Girdle (20041, -0.07 DPS) [rep]; Highlander's Chain Girdle (20043, -0.07 DPS) [rep] |
| legs | Sentinel's Plate Legguards (237825) | Illiyana Moonblaze [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Plate Legguards (231540, -2.18 DPS) [pvp]; Sentinel's Chain Leggings (237819, -2.41 DPS, sim-verified) [vendor]; Sentinel's Leather Pants (237818, -5.28 DPS) [vendor] |
| feet | Scalegut Treaders (275618) | Leatherworking [crafted] | 48.1 attack_power points (7.49 DPS) | yes | Marshal's Plate Boots (231539, +0.00 DPS) [pvp]; Battlechaser's Greaves (12555, -0.57 DPS) [dungeon]; Highlander's Plate Greaves (20048, -0.77 DPS) [rep] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Protector's Band (19514, -2.40 DPS) [rep]; Painweaver Band (13098, -2.50 DPS) [dungeon]; Naglering (11669, -11.02 DPS, sim-verified) [dungeon] |
| finger2 | Magni's Will (12548) | The Princess's Surprise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Protector's Band (19514, -0.21 DPS) [rep]; Painweaver Band (13098, -0.31 DPS) [dungeon]; Blackstone Ring (17713, -0.82 DPS) [dungeon] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-verified (+0.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Hand of Justice (11815, -0.92 DPS, sim-verified) [dungeon]; Lucky Shovelnose Tuft (280060, -1.87 DPS) [dungeon]; Smolderweb's Eye (13213, -3.11 DPS) [dungeon] |
| main_hand | Persuader (22384) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironfoe (11684, +0.00 DPS) [dungeon]; Grand Marshal's Swiftblade (234579, +0.00 DPS) [pvp]; Grand Marshal's Bonecracker (235480, +0.00 DPS) [vendor] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (99.43 DPS) | yes | Grand Marshal's Left Hand Blade (234584, +0.00 DPS) [pvp]; Dal'Rend's Tribal Guardian (12939, -9.16 DPS) [dungeon]; Alcor's Sunrazor (14555, -15.29 DPS, sim-verified) [world_drop] |
| ranged | Bloodseeker (19107) | Korrak the Bloodrager [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Riphook (12653, -0.44 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -0.52 DPS) [world_drop]; Truesight Rifle (280083, -0.66 DPS) [dungeon] |

No-known-source sample (15 of 2876, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4110 Master Hunter's Bow

### Band 60, raid preset (night-elf, 30323013002000000-050530025122100231-200000000000000000)

Set DPS (verified): 1053.1. Weights run: 7.1s. Verify run: 119.9s. 2876 eligible items had no known source.

Race sweep: high-order-skyborne 1055.2 ± 1.1, night-elf 1053.1 ± 1.1, human 1050.6 ± 1.1, gnome 1048.0 ± 1.1, dwarf 1047.4 ± 1.1 (dps); high-order-skyborne beats the guide race night-elf by 2.2 (0.21%) ± 1.5, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=2.200 ± 0.003, agility=1.572 ± 0.106, crit=2.095 ± 0.147 per rating point (14 rating = 1%, 29.330 per %), hit=1.881 ± 0.135 per rating point (10 rating = 1%, 18.811 per %), melee_haste=21.619 ± 2.775

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 135.9 attack_power points (42.62 DPS) | yes | Lieutenant Commander's Plate Helm (23314, -13.03 DPS) [vendor]; Field Marshal's Plate Helm (231538, -14.10 DPS) [pvp] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Beads of Ogre Might (22150, -3.93 DPS) [quest]; Pendant of Celerity (22340, -6.53 DPS) [dungeon]; Sentimental Locket (276740, -6.62 DPS) [dungeon] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 71.8 attack_power points (22.51 DPS) | yes | Field Marshal's Plate Shoulderguards (231537, +0.00 DPS) [pvp]; Theramore Epaulets (271956, +0.00 DPS) [rep]; Lieutenant Commander's Plate Shoulders (227045, -1.58 DPS) [pvp] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Black Baron (13340, -1.02 DPS) [dungeon]; Cloak of the Honor Guard (20073, -1.55 DPS) [rep]; Shroud of Domination (22337, -2.95 DPS) [dungeon] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dawn Armor (252483, -7.51 DPS) [crafted]; Breastplate of Bloodthirst (12757, -8.92 DPS) [quest]; Savage Gladiator Chain (11726, -9.10 DPS) [dungeon] |
| wrist | Berserker Bracers (19578) | Silverwing Sentinels [rep] | 54.4 attack_power points (17.05 DPS) | yes | Forest Stalker's Bracers (19587, -0.10 DPS) [rep]; Marshal's Plate Bracers (16481, -1.87 DPS) [pvp]; Battleborn Armbraces (12936, -1.95 DPS) [dungeon] |
| hands | Trueaim Gauntlets (13255) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gauntlets of Heroism (226861, +0.00 DPS) [quest]; Marshal's Plate Gauntlets (231541, +0.00 DPS) [pvp]; Theramore Gauntlets (271940, +0.00 DPS) [rep] |
| waist | Might of the Timbermaw (19044) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Plate Girdle (16482, +0.00 DPS) [pvp]; Valiant's Waistguard (272403, +0.00 DPS) [vendor]; Highlander's Plate Girdle (20041, -0.46 DPS) [rep] |
| legs | Sentinel's Plate Legguards (237825) | Illiyana Moonblaze [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sentinel's Chain Leggings (237819, -1.38 DPS) [vendor]; Marshal's Plate Legguards (231540, -4.83 DPS) [pvp] |
| feet | Bloodmail Boots (14616) | Scholomance [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battlechaser's Greaves (12555, +0.00 DPS) [dungeon]; Marshal's Plate Boots (231539, +0.00 DPS) [pvp]; Scalegut Treaders (275618, -0.19 DPS) [crafted] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Magni's Will (12548, -5.46 DPS) [quest]; Protector's Band (19514, -5.79 DPS) [rep]; Painweaver Band (13098, -6.53 DPS) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Magni's Will (12548, +0.00 DPS) [quest]; Painweaver Band (13098, +0.00 DPS) [dungeon]; Protector's Band (19514, +0.00 DPS) [rep] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -0.59 DPS) [crafted] |
| trinket2 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Ironfoe (11684) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Swiftblade (234579, +0.00 DPS) [pvp]; Grand Marshal's Bonecracker (235480, +0.00 DPS) [vendor]; Grand Marshal's Hacker (235481, +0.00 DPS) [vendor] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (200.19 DPS) | yes | Grand Marshal's Left Hand Blade (234584, +0.00 DPS) [pvp]; Dal'Rend's Tribal Guardian (12939, -18.44 DPS) [dungeon]; Claw of Celebras (17738, -48.94 DPS) [dungeon] |
| ranged | Bloodseeker (19107) | Korrak the Bloodrager [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, -0.92 DPS) [world_drop]; Truesight Rifle (280083, -1.86 DPS) [dungeon]; Riphook (12653, -2.07 DPS) [dungeon] |

No-known-source sample (15 of 2876, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4110 Master Hunter's Bow

## Horde

### Band 60 (undead, 30323013002000000-050530025122100231-200000000000000000)

Set DPS (verified): 361.9. Weights run: 8.3s. Verify run: 132.3s. 2866 eligible items had no known source.

Race sweep: undead 361.9 ± 0.4, windshaper-skyborne 358.6 ± 0.4, troll 357.2 ± 0.4, orc 356.3 ± 0.4, tauren 354.1 ± 0.4 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=2.000 ± 0.002, agility=1.263 ± 0.083, crit=1.805 ± 0.119 per rating point (14 rating = 1%, 25.269 per %), hit=1.403 ± 0.190 per rating point (10 rating = 1%, 14.034 per %), melee_haste=13.042 ± 2.014

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 114.6 attack_power points (17.85 DPS) | yes | Champion's Plate Helm (227043, -5.19 DPS) [pvp]; Warlord's Plate Headpiece (231535, -5.19 DPS) [pvp]; Fury Visor (20521, -6.12 DPS) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Beads of Ogre Might (22150, -2.06 DPS) [quest]; Imperial Jewel (11933, -3.00 DPS) [dungeon]; Will of the Martyr (17044, -3.31 DPS) [quest] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 59.4 attack_power points (9.25 DPS) | yes | Warlord's Plate Shoulders (231534, +0.00 DPS) [pvp]; Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Champion's Plate Shoulders (227042, -0.02 DPS) [pvp] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deathguard's Cloak (20068, -0.27 DPS) [rep]; Cape of the Black Baron (13340, -0.48 DPS) [dungeon]; Shroud of Domination (22337, -1.25 DPS) [dungeon] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Savage Gladiator Chain (11726, -4.12 DPS) [dungeon]; Dawn Armor (252483, -4.36 DPS) [crafted]; Breastplate of Bloodthirst (12757, -4.57 DPS) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Berserker Bracers (19578, +0.00 DPS) [rep]; General's Plate Armguards (16546, -0.49 DPS) [pvp] |
| hands | Trueaim Gauntlets (13255) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gauntlets of Heroism (226861, +0.00 DPS) [quest]; General's Plate Gauntlets (231532, +0.00 DPS) [pvp]; Raider Gauntlets (272095, +0.00 DPS) [vendor] |
| waist | Valiant's Waistguard (272403) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Plate Girdle (16547, +0.00 DPS) [pvp]; Might of the Timbermaw (19044, +0.00 DPS) [crafted]; Defiler's Chain Girdle (20150, +0.00 DPS) [rep] |
| legs | Outrider's Plate Legguards (22651) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Plate Leggings (231533, +0.00 DPS) [pvp]; Outrider's Chain Leggings (22673, -1.84 DPS) [rep]; Warbear Woolies (15065, -2.58 DPS) [crafted] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battlechaser's Greaves (12555, +0.00 DPS) [dungeon]; General's Plate Boots (231531, +0.00 DPS) [pvp]; Scalegut Treaders (275618, +0.00 DPS) [crafted] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Band (19510, -2.40 DPS) [rep]; Painweaver Band (13098, -2.50 DPS) [dungeon]; Blackstone Ring (17713, -3.00 DPS) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, +0.00 DPS) [dungeon]; Blackstone Ring (17713, +0.00 DPS) [dungeon]; Legionnaire's Band (19510, +0.00 DPS) [rep] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Persuader (22384) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Quickblade (234553, +0.00 DPS) [pvp]; High Warlord's Hacker (235476, +0.00 DPS) [vendor]; High Warlord's Bonecracker (235477, +0.00 DPS) [vendor] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (99.43 DPS) | yes | High Warlord's Left Claw (234558, +0.00 DPS) [pvp]; Dal'Rend's Tribal Guardian (12939, -9.16 DPS) [dungeon]; Claw of Celebras (17738, -24.31 DPS) [dungeon] |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Riphook (12653, +0.00 DPS) [dungeon]; Bloodseeker (19107, +0.00 DPS) [quest]; Truesight Rifle (280083, -0.13 DPS) [dungeon] |

No-known-source sample (15 of 2866, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (undead, 30323013002000000-050530025122100231-200000000000000000)

Set DPS (verified): 1041.9. Weights run: 7.1s. Verify run: 118.9s. 2866 eligible items had no known source.

Race sweep: windshaper-skyborne 1045.7 ± 1.1, orc 1043.4 ± 1.1, undead 1041.9 ± 1.1, troll 1041.2 ± 1.1, tauren 1031.7 ± 1.1 (dps); windshaper-skyborne beats the guide race undead by 3.9 (0.37%) ± 1.5, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=2.200 ± 0.003, agility=1.572 ± 0.106, crit=2.095 ± 0.147 per rating point (14 rating = 1%, 29.330 per %), hit=1.881 ± 0.135 per rating point (10 rating = 1%, 18.811 per %), melee_haste=21.619 ± 2.775

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 135.9 attack_power points (42.62 DPS) | yes | Champion's Plate Helm (227043, -13.03 DPS) [pvp]; Warlord's Plate Headpiece (231535, -14.10 DPS) [pvp]; Fury Visor (20521, -15.10 DPS) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Beads of Ogre Might (22150, -3.93 DPS) [quest]; Pendant of Celerity (22340, -6.53 DPS) [dungeon]; Sentimental Locket (276740, -6.62 DPS) [dungeon] |
| shoulder | Truestrike Shoulders (12927) | Blackrock Spire: Pyroguard Emberseer [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Plate Shoulders (231534, +0.00 DPS) [pvp]; Darkspear Pauldrons (272105, +0.00 DPS) [vendor]; Darkspear Epaulets (272106, +0.00 DPS) [vendor] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Black Baron (13340, -1.02 DPS) [dungeon]; Deathguard's Cloak (20068, -1.55 DPS) [rep]; Shroud of Domination (22337, -2.95 DPS) [dungeon] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dawn Armor (252483, -7.51 DPS) [crafted]; Breastplate of Bloodthirst (12757, -8.92 DPS) [quest]; Savage Gladiator Chain (11726, -9.10 DPS) [dungeon] |
| wrist | Battleborn Armbraces (12936) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Plate Armguards (16546, +0.00 DPS) [pvp]; Berserker Bracers (19578, +0.00 DPS) [rep]; Forest Stalker's Bracers (19587, +0.00 DPS) [rep] |
| hands | Trueaim Gauntlets (13255) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gauntlets of Heroism (226861, +0.00 DPS) [quest]; General's Plate Gauntlets (231532, +0.00 DPS) [pvp]; Raider Gauntlets (272095, +0.00 DPS) [vendor] |
| waist | Might of the Timbermaw (19044) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Plate Girdle (16547, +0.00 DPS) [pvp]; Valiant's Waistguard (272403, +0.00 DPS) [vendor]; Defiler's Plate Girdle (20204, -0.46 DPS) [rep] |
| legs | Outrider's Plate Legguards (22651) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Plate Leggings (231533, +0.00 DPS) [pvp]; Outrider's Chain Leggings (22673, -2.07 DPS) [rep]; Warbear Woolies (15065, -6.23 DPS) [crafted] |
| feet | Bloodmail Boots (14616) | Scholomance [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battlechaser's Greaves (12555, +0.00 DPS) [dungeon]; General's Plate Boots (231531, +0.00 DPS) [pvp]; Scalegut Treaders (275618, -0.19 DPS) [crafted] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Band (19510, -5.79 DPS) [rep]; Painweaver Band (13098, -6.53 DPS) [dungeon]; Cutthroat's Signet (272408, -6.69 DPS) [vendor] |
| finger2 | Blackstone Ring (17713) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, +0.00 DPS) [dungeon]; Legionnaire's Band (19510, +0.00 DPS) [rep]; Cutthroat's Signet (272408, +0.00 DPS) [vendor] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Ironfoe (11684) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Quickblade (234553, +0.00 DPS) [pvp]; High Warlord's Hacker (235476, +0.00 DPS) [vendor]; High Warlord's Bonecracker (235477, +0.00 DPS) [vendor] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (200.19 DPS) | yes | High Warlord's Left Claw (234558, +0.00 DPS) [pvp]; Dal'Rend's Tribal Guardian (12939, -18.44 DPS) [dungeon]; Claw of Celebras (17738, -48.94 DPS) [dungeon] |
| ranged | Blackcrow (12651) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, +0.00 DPS) [world_drop]; Bloodseeker (19107, +0.00 DPS) [quest]; Truesight Rifle (280083, +0.00 DPS) [dungeon] |

No-known-source sample (15 of 2866, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

