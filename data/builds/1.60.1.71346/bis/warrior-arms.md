# Raid BiS: Arms

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 30303213132215201-050500050120000000-100000000000000000)

Set DPS (verified): 331.5. Weights run: 5.6s. Verify run: 109.2s. 2876 eligible items had no known source.

Race sweep: night-elf 331.5 ± 0.4, high-order-skyborne 331.5 ± 0.4, human 330.4 ± 0.4, gnome 328.1 ± 0.4, dwarf 326.8 ± 0.4 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.000 ± 0.003, agility=2.056 ± 0.118, crit=2.938 ± 0.168 per rating point (14 rating = 1%, 41.129 per %), hit=3.451 ± 0.421 per rating point (10 rating = 1%, 34.508 per %), melee_haste=31.767 ± 4.256

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 187.3 attack_power points (17.62 DPS) | yes | Lieutenant Commander's Plate Helm (23314, -6.55 DPS) [vendor]; Fury Visor (20521, -7.78 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 67.1 attack_power points (6.32 DPS) | yes | Pendant of Celerity (22340, -1.13 DPS) [dungeon]; Sentimental Locket (276740, -1.75 DPS) [dungeon]; Beads of Ogre Might (22150, -3.61 DPS, sim-verified) [quest] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 96.7 attack_power points (9.09 DPS) | yes | Field Marshal's Plate Shoulderguards (231537, +0.00 DPS) [pvp]; Theramore Epaulets (271956, +0.00 DPS) [rep]; Truestrike Shoulders (12927, -1.97 DPS) [dungeon] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Honor Guard (20073, -1.71 DPS) [rep]; Blackveil Cape (11626, -2.04 DPS) [dungeon]; Cape of the Black Baron (13340, -3.21 DPS, sim-verified) [dungeon] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Breastplate of Bloodthirst (12757, -1.51 DPS) [quest]; Savage Gladiator Chain (11726, -2.04 DPS) [dungeon]; Dawn Armor (252483, -6.40 DPS, sim-verified) [crafted] |
| wrist | Battleborn Armbraces (12936) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 75.6 attack_power points (7.12 DPS) | yes | Vambraces of the Sadist (13400, -1.93 DPS) [dungeon]; Berserker Bracers (19578, -1.99 DPS) [rep]; Forest Stalker's Bracers (19587, -2.12 DPS, sim-verified) [rep] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; Marshal's Plate Gauntlets (231541, +0.00 DPS) [pvp]; Theramore Gloves (271948, -1.96 DPS, sim-verified) [rep] |
| waist | Marksman's Girdle (22232) | Blackrock Spire: Urok Doomhowl [dungeon] | 77.7 attack_power points (7.31 DPS) | yes | Valiant's Waistguard (272403, -0.03 DPS) [vendor]; Highlander's Plate Girdle (20041, -0.24 DPS) [rep]; Highlander's Chain Girdle (20043, -0.24 DPS) [rep] |
| legs | Sentinel's Plate Legguards (237825) | Illiyana Moonblaze [vendor] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Sentinel's Chain Leggings (237819, -0.84 DPS, sim-verified) [vendor]; Marshal's Plate Legguards (231540, -1.32 DPS) [pvp] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 75.6 attack_power points (7.12 DPS) | yes | Marshal's Plate Boots (231539, +0.00 DPS) [pvp]; Bloodmail Boots (14616, -0.63 DPS) [dungeon]; Apprentice's Protective Treads (280078, -1.12 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -2.48 DPS) [vendor]; Blackstone Ring (17713, -3.31 DPS) [dungeon]; Naglering (11669, -9.55 DPS, sim-verified) [dungeon] |
| finger2 | Magni's Will (12548) | The Princess's Surprise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -0.06 DPS) [dungeon]; Painweaver Band (13098, -0.19 DPS) [dungeon]; Cutthroat's Signet (272408, -2.10 DPS, sim-verified) [vendor] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Hand of Justice (11815, -0.80 DPS, sim-verified) [dungeon] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -0.28 DPS) [crafted]; Lucky Shovelnose Tuft (280060, -1.13 DPS) [dungeon] |
| main_hand | The Unstoppable Force (19323) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackblade of Shahram (12592, +0.00 DPS) [dungeon]; Grand Marshal's Claymore (234565, +0.00 DPS) [pvp]; Grand Marshal's Polearm (234570, +0.00 DPS) [vendor] |
| off_hand | - | - |  |  |  |
| ranged | Blackcrow (12651) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -0.64 DPS) [quest]; Truesight Rifle (280083, -0.81 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -2.02 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2876, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4110 Master Hunter's Bow

### Band 60, raid preset (night-elf, 30303213132215201-050500050120000000-100000000000000000)

Set DPS (verified): 954.7. Weights run: 5.0s. Verify run: 103.7s. 2876 eligible items had no known source.

Race sweep: high-order-skyborne 958.6 ± 1.1, night-elf 954.7 ± 1.1, human 951.1 ± 1.1, gnome 948.8 ± 1.1, dwarf 943.3 ± 1.1 (dps); high-order-skyborne beats the guide race night-elf by 3.9 (0.40%) ± 1.5, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.200 ± 0.004, agility=1.927 ± 0.099, crit=2.530 ± 0.136 per rating point (14 rating = 1%, 35.423 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=22.118 ± 3.789

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 110.4 attack_power points (27.54 DPS) | yes | Field Marshal's Plate Helm (231538, -3.35 DPS) [pvp]; Eye of Rend (12587, -6.06 DPS) [dungeon]; Ragefury Eyepatch (11735, -6.58 DPS) [dungeon] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 61.4 attack_power points (15.32 DPS) | yes | Skibi's Pendant (13089, -6.33 DPS) [world_drop]; Emberfury Talisman (12929, -6.48 DPS) [dungeon]; Imperial Jewel (11933, -7.34 DPS) [dungeon] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 87.5 attack_power points (21.81 DPS) | yes | Theramore Epaulets (271956, +0.00 DPS) [rep]; Lieutenant Commander's Plate Shoulders (227045, -3.65 DPS) [pvp]; Highlander's Plate Spaulders (20057, -3.76 DPS) [rep] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackveil Cape (11626, +0.00 DPS) [dungeon]; Cape of the Black Baron (13340, +0.00 DPS) [dungeon]; Cloak of the Honor Guard (20073, +0.00 DPS) [rep] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Savage Gladiator Chain (11726, -6.83 DPS) [dungeon]; Dawn Armor (252483, -8.97 DPS) [crafted]; Field Marshal's Plate Armor (231536, -11.25 DPS) [pvp] |
| wrist | Battleborn Armbraces (12936) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Berserker Bracers (19578, +0.00 DPS) [rep]; Forest Stalker's Bracers (19587, +0.00 DPS) [rep] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Plate Gauntlets (231541, +0.00 DPS) [pvp]; Theramore Gauntlets (271940, +0.00 DPS) [rep]; Theramore Gloves (271948, +0.00 DPS) [rep] |
| waist | Marksman's Girdle (22232) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Plate Girdle (16482, +0.00 DPS) [pvp]; Might of the Timbermaw (19044, +0.00 DPS) [crafted]; Valiant's Waistguard (272403, +0.00 DPS) [vendor] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sentinel's Plate Legguards (237825, -2.01 DPS) [vendor]; Sentinel's Leather Pants (237818, -3.84 DPS) [vendor]; Marshal's Plate Legguards (231540, -5.85 DPS) [pvp] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battlechaser's Greaves (12555, +0.00 DPS) [dungeon]; Marshal's Plate Boots (231539, +0.00 DPS) [pvp]; Apprentice's Protective Treads (280078, +0.00 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Magni's Will (12548, +0.00 DPS) [quest]; Protector's Band (19514, -0.45 DPS) [rep]; Painweaver Band (13098, -0.50 DPS) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Magni's Will (12548, +0.00 DPS) [quest]; Painweaver Band (13098, +0.00 DPS) [dungeon]; Protector's Band (19514, +0.00 DPS) [rep] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Blackblade of Shahram (12592) | Blackrock Spire: General Drakkisath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Claymore (234565, +0.00 DPS) [pvp]; Grand Marshal's Sunderer (234566, +0.00 DPS) [pvp]; Grand Marshal's Polearm (234570, +0.00 DPS) [vendor] |
| off_hand | - | - |  |  |  |
| ranged | Blackcrow (12651) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, +0.00 DPS) [world_drop]; Bloodseeker (19107, +0.00 DPS) [quest]; Truesight Rifle (280083, +0.00 DPS) [dungeon] |

No-known-source sample (15 of 2876, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4110 Master Hunter's Bow

## Horde

### Band 60 (undead, 30303213132215201-050500050120000000-100000000000000000)

Set DPS (verified): 329.4. Weights run: 5.6s. Verify run: 118.7s. 2866 eligible items had no known source.

Race sweep: undead 329.4 ± 0.4, windshaper-skyborne 327.1 ± 0.4, troll 325.8 ± 0.4, orc 324.6 ± 0.4, tauren 322.9 ± 0.4 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.000 ± 0.003, agility=2.056 ± 0.118, crit=2.938 ± 0.168 per rating point (14 rating = 1%, 41.129 per %), hit=3.451 ± 0.421 per rating point (10 rating = 1%, 34.508 per %), melee_haste=31.767 ± 4.256

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 187.3 attack_power points (17.62 DPS) | yes | Champion's Plate Helm (227043, -6.55 DPS) [pvp]; Mask of the Unforgiven (13404, -7.26 DPS) [dungeon]; Fury Visor (20521, -9.15 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 67.1 attack_power points (6.32 DPS) | yes | Beads of Ogre Might (22150, -0.81 DPS) [quest]; Pendant of Celerity (22340, -1.13 DPS) [dungeon]; Sentimental Locket (276740, -1.75 DPS) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 96.7 attack_power points (9.09 DPS) | yes | Warlord's Plate Shoulders (231534, +0.00 DPS) [pvp]; Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Truestrike Shoulders (12927, -1.97 DPS) [dungeon] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-verified (+2.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Deathguard's Cloak (20068, -1.71 DPS) [rep]; Blackveil Cape (11626, -2.04 DPS) [dungeon]; Cape of the Black Baron (13340, -2.45 DPS, sim-verified) [dungeon] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dawn Armor (252483, +0.00 DPS) [crafted]; Breastplate of Bloodthirst (12757, -1.51 DPS) [quest]; Savage Gladiator Chain (11726, -2.04 DPS) [dungeon] |
| wrist | Battleborn Armbraces (12936) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-verified (+0.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Forest Stalker's Bracers (19587, -0.94 DPS, sim-verified) [rep]; Vambraces of the Sadist (13400, -1.93 DPS) [dungeon]; Berserker Bracers (19578, -1.99 DPS) [rep] |
| hands | Devilsaur Gauntlets (15063) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; General's Plate Gauntlets (231532, +0.00 DPS) [pvp]; Gloves of Holy Might (867, -7.89 DPS, sim-verified) [world_drop] |
| waist | Valiant's Waistguard (272403) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marksman's Girdle (22232, +0.00 DPS) [dungeon]; Defiler's Chain Girdle (20150, -0.21 DPS) [rep]; Defiler's Leather Girdle (20190, -0.21 DPS) [rep] |
| legs | Devilsaur Leggings (15062) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Outrider's Chain Leggings (22673, +0.00 DPS) [rep]; General's Plate Leggings (231533, +0.00 DPS) [pvp]; Cloudkeeper Legplates (14554, -7.18 DPS, sim-verified) [world_drop] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 75.6 attack_power points (7.12 DPS) | yes | General's Plate Boots (231531, +0.00 DPS) [pvp]; Bloodmail Boots (14616, -0.63 DPS) [dungeon]; Apprentice's Protective Treads (280078, -1.12 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -3.31 DPS) [dungeon]; Painweaver Band (13098, -3.43 DPS) [dungeon]; Naglering (11669, -10.86 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -0.83 DPS) [dungeon]; Painweaver Band (13098, -0.96 DPS) [dungeon]; Legionnaire's Band (19510, -1.57 DPS) [rep] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-verified (+6.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, -2.62 DPS, sim-verified) [dungeon] |
| main_hand | The Unstoppable Force (19323) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Greatsword (234542, +0.00 DPS) [pvp]; High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; Blackblade of Shahram (12592, -1.88 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Blackcrow (12651) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Bloodseeker (19107, -0.64 DPS) [quest]; Precisely Calibrated Boomstick (2100, -0.81 DPS, sim-verified) [world_drop]; Truesight Rifle (280083, -0.81 DPS) [dungeon] |

No-known-source sample (15 of 2866, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (undead, 30303213132215201-050500050120000000-100000000000000000)

Set DPS (verified): 951.2. Weights run: 5.0s. Verify run: 98.6s. 2866 eligible items had no known source.

Race sweep: windshaper-skyborne 957.9 ± 1.1, undead 951.2 ± 1.1, orc 951.0 ± 1.1, troll 948.4 ± 1.1, tauren 941.8 ± 1.1 (dps); windshaper-skyborne beats the guide race undead by 6.6 (0.70%) ± 1.6, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.200 ± 0.004, agility=1.927 ± 0.099, crit=2.530 ± 0.136 per rating point (14 rating = 1%, 35.423 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=22.118 ± 3.789

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 110.4 attack_power points (27.54 DPS) | yes | Warlord's Plate Headpiece (231535, -3.35 DPS) [pvp]; Eye of Rend (12587, -6.06 DPS) [dungeon]; Ragefury Eyepatch (11735, -6.58 DPS) [dungeon] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 61.4 attack_power points (15.32 DPS) | yes | Skibi's Pendant (13089, -6.33 DPS) [world_drop]; Emberfury Talisman (12929, -6.48 DPS) [dungeon]; Imperial Jewel (11933, -7.34 DPS) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 87.5 attack_power points (21.81 DPS) | yes | Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Champion's Plate Shoulders (227042, -3.65 DPS) [pvp]; Defiler's Plate Spaulders (20212, -3.76 DPS) [rep] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deathguard's Cloak (20068, -1.31 DPS) [rep]; Blackveil Cape (11626, -2.18 DPS) [dungeon]; Shroud of Domination (22337, -2.87 DPS) [dungeon] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Savage Gladiator Chain (11726, -6.83 DPS) [dungeon]; Dawn Armor (252483, -8.97 DPS) [crafted]; Warlord's Plate Armor (231530, -11.25 DPS) [pvp] |
| wrist | Battleborn Armbraces (12936) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Berserker Bracers (19578, +0.00 DPS) [rep]; Forest Stalker's Bracers (19587, +0.00 DPS) [rep] |
| hands | Devilsaur Gauntlets (15063) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Plate Gauntlets (231532, +0.00 DPS) [pvp]; Raider Gauntlets (272095, +0.00 DPS) [vendor]; Raider Gloves (272099, +0.00 DPS) [vendor] |
| waist | Marksman's Girdle (22232) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Plate Girdle (16547, +0.00 DPS) [pvp]; Might of the Timbermaw (19044, +0.00 DPS) [crafted]; Valiant's Waistguard (272403, +0.00 DPS) [vendor] |
| legs | Devilsaur Leggings (15062) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Outrider's Chain Leggings (22673, +0.00 DPS) [rep]; Legionnaire's Plate Leggings (227048, +0.00 DPS) [pvp]; General's Plate Leggings (231533, +0.00 DPS) [pvp] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battlechaser's Greaves (12555, +0.00 DPS) [dungeon]; General's Plate Boots (231531, +0.00 DPS) [pvp]; Apprentice's Protective Treads (280078, +0.00 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Band (19510, -0.45 DPS) [rep]; Painweaver Band (13098, -0.50 DPS) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, +0.00 DPS) [dungeon]; Legionnaire's Band (19510, +0.00 DPS) [rep] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Blackblade of Shahram (12592) | Blackrock Spire: General Drakkisath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Greatsword (234542, +0.00 DPS) [pvp]; High Warlord's Battle Axe (234543, +0.00 DPS) [pvp]; High Warlord's Pig Poker (234548, +0.00 DPS) [vendor] |
| off_hand | - | - |  |  |  |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -0.03 DPS) [quest]; Truesight Rifle (280083, -1.37 DPS) [dungeon]; Guttbuster (13139, -2.29 DPS) [world_drop] |

No-known-source sample (15 of 2866, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

