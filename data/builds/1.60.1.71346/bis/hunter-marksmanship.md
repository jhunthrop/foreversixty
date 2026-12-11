# Raid BiS: Marksmanship

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 441.2. Weights run: 4.5s. Verify run: 60.5s. 2431 eligible items had no known source.

Race sweep: high-order-skyborne 441.2 ± 0.4, night-elf 441.2 ± 0.4, human 438.5 ± 0.4, dwarf 435.7 ± 0.4 (dps); high-order-skyborne beats the guide race night-elf by 0.0 (0.01%) ± 0.5, inside error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.090 ± 0.019, crit=2.028 ± 0.038 per rating point (14 rating = 1%, 28.392 per %), hit=1.309 ± 0.082 per rating point (10 rating = 1%, 13.089 per %), melee_haste=14.979 ± 1.107, intellect=3.660 ± 0.035, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 232.4 ranged_attack_power points (36.12 DPS) | yes | Field Marshal's Chain Helm (231580, -8.55 DPS) [pvp]; Field Marshal's Chain Greathelm (231562, -11.12 DPS) [vendor]; Beastmaster's Cap (226887, -12.30 DPS, sim-verified) [quest] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | 69.5 ranged_attack_power points (10.81 DPS) | yes | Jeweled Amulet of Cainwyn (1443, -0.57 DPS) [world_drop]; Mark of Fordring (15411, -2.35 DPS) [quest]; Horizon Choker (13085, -2.85 DPS) [world_drop] |
| shoulder | Highlander's Chain Pauldrons (20055) | The League of Arathor [rep] | 124.0 ranged_attack_power points (19.28 DPS) | yes | Field Marshal's Chain Spaulders (16468, +0.00 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, +0.00 DPS) [vendor]; Theramore Pauldrons (271955, +0.00 DPS) [rep] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Royal Tribunal Cloak (13376, -1.21 DPS) [dungeon]; Sergeant Major's Cape (16337, -1.92 DPS) [pvp]; Expeditionary's Cape (271907, -2.63 DPS, sim-verified) [rep] |
| chest | Beastmaster's Tunic (226886) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Chain Breastplate (16466, +0.00 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, +0.00 DPS) [vendor]; Dawn Armor (252483, -7.92 DPS, sim-verified) [crafted] |
| wrist | Beastmaster's Bindings (226885) | An Earnest Proposition [quest] | 75.1 ranged_attack_power points (11.67 DPS) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Magiskull Cuffs (13107, -2.00 DPS) [world_drop]; Windtalker's Wristguards (19582, -12.29 DPS, sim-verified) [rep] |
| hands | Beastmaster's Gauntlets (226883) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Grips (231560, +0.00 DPS) [pvp]; Marshal's Chain Vices (231578, +0.00 DPS) [vendor]; Theramore Handwraps (271945, -9.12 DPS, sim-verified) [rep] |
| waist | Beastmaster's Belt (226888) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Girdle (16464, +0.00 DPS) [pvp]; Highlander's Mail Girdle (20044, +0.00 DPS) [vendor]; Ranger's Belt (272397, -4.75 DPS, sim-verified) [vendor] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 178.0 ranged_attack_power points (27.68 DPS) | yes | Marshal's Chain Legguards (231577, -0.10 DPS) [pvp]; Marshal's Chain Legplates (231558, -2.67 DPS) [vendor]; Sentinel's Leather Pants (237818, -5.88 DPS) [vendor] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor]; Timmy's Galoshes (13402, -2.14 DPS, sim-verified) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Seal of Rivendare (13345, -0.33 DPS) [dungeon]; Don Julio's Band (19325, -1.38 DPS) [rep]; Naglering (11669, -11.64 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -0.13 DPS) [rep]; Mindseye Circle (10634, -0.92 DPS) [dungeon]; Seal of Rivendare (13345, -3.61 DPS, sim-verified) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon]; Second Wind (11819, -4.90 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon]; Behemoth Bones (280065, -2.32 DPS, sim-verified) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Shadowblade (2163, -7.43 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-verified (+13.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Bloodseeker (19107, -13.36 DPS, sim-verified) [quest] |

No-known-source sample (15 of 2431, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (night-elf, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 1015.6. Weights run: 4.2s. Verify run: 52.9s. 2431 eligible items had no known source.

Race sweep: high-order-skyborne 1018.5 ± 0.7, night-elf 1015.6 ± 0.7, human 1010.4 ± 0.7, dwarf 1006.8 ± 0.7 (dps); high-order-skyborne beats the guide race night-elf by 2.9 (0.29%) ± 1.1, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.224 ± 0.022, crit=2.523 ± 0.047 per rating point (14 rating = 1%, 35.326 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=23.348 ± 1.737, intellect=1.208 ± 0.006, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 149.0 ranged_attack_power points (39.97 DPS) | yes | Field Marshal's Chain Helm (231580, +0.00 DPS) [pvp]; Field Marshal's Chain Greathelm (231562, -2.23 DPS) [vendor]; Beastmaster's Cap (226887, -8.05 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 61.3 ranged_attack_power points (16.46 DPS) | yes | Sentinel's Medallion (19538, -3.49 DPS, sim-verified) [rep]; Skibi's Pendant (13089, -5.21 DPS) [world_drop]; Sunprism Pendant (20649, -6.07 DPS) [quest] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 122.4 ranged_attack_power points (32.84 DPS) | yes | Theramore Epaulets (271956, +0.00 DPS) [rep]; Field Marshal's Chain Spaulders (16468, -7.10 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, -7.10 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shadow Prowler's Cloak (22269, -4.61 DPS, sim-verified) [dungeon]; Cloak of the Honor Guard (20073, -4.90 DPS) [rep]; Dark Phantom Cape (13122, -5.37 DPS) [world_drop] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 154.6 ranged_attack_power points (41.50 DPS) | yes | Field Marshal's Chain Breastplate (16466, +0.00 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, +0.00 DPS) [vendor]; Beastmaster's Tunic (226886, -16.57 DPS, sim-verified) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 61.3 ranged_attack_power points (16.44 DPS) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Beastmaster's Bindings (226885, -0.33 DPS) [quest]; Knight-Captain's Chain Armguards (16402, -1.73 DPS) [pvp] |
| hands | Theramore Gloves (271948) | Theramore Expeditionary Force [rep] | sim-verified (+3.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Chain Grips (231560, +0.00 DPS) [pvp]; Marshal's Chain Vices (231578, +0.00 DPS) [vendor]; Gauntlets of Deftness (22410, -4.11 DPS) [dungeon] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 94.3 ranged_attack_power points (25.31 DPS) | yes | Marshal's Chain Girdle (16464, -3.89 DPS) [pvp]; Highlander's Chain Girdle (20043, -6.70 DPS) [rep]; Belt of the Trickster (22325, -7.85 DPS, sim-verified) [dungeon] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 183.5 ranged_attack_power points (49.25 DPS) | yes | Marshal's Chain Legguards (231577, -6.45 DPS) [pvp]; Marshal's Chain Legplates (231558, -11.50 DPS) [vendor]; Sentinel's Leather Pants (237818, -17.59 DPS, sim-verified) [vendor] |
| feet | Beaststalker's Boots (16675) | Stratholme: Nerub'enkan [dungeon] | 71.3 ranged_attack_power points (19.14 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor]; Apprentice's Protective Treads (280078, +0.00 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -0.54 DPS) [dungeon]; Masons Fraternity Ring (9533, -1.12 DPS) [quest]; Naglering (11669, -24.10 DPS, sim-verified) [dungeon] |
| finger2 | Innervating Band (18701) | Scholomance: Scholomance Handler [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -0.28 DPS) [dungeon]; Masons Fraternity Ring (9533, -0.87 DPS) [quest]; Cutthroat's Signet (272408, -0.87 DPS) [vendor] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+15.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Grand Marshal's Stave (234571, -1.92 DPS) [pvp]; Electrified Dagger (19100, -17.17 DPS, sim-verified) [rep] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Bloodseeker (19107, -37.83 DPS, sim-verified) [quest] |

No-known-source sample (15 of 2431, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

## Horde

### Band 60 (troll, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 432.2. Weights run: 4.5s. Verify run: 60.2s. 2430 eligible items had no known source.

Race sweep: windshaper-skyborne 436.3 ± 0.4, troll 432.2 ± 0.4, orc 430.8 ± 0.4, tauren 424.1 ± 0.4 (dps); windshaper-skyborne beats the guide race troll by 4.2 (0.97%) ± 0.5, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.090 ± 0.019, crit=2.028 ± 0.038 per rating point (14 rating = 1%, 28.392 per %), hit=1.309 ± 0.082 per rating point (10 rating = 1%, 13.089 per %), melee_haste=14.979 ± 1.107, intellect=3.660 ± 0.035, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 232.4 ranged_attack_power points (36.12 DPS) | yes | Warlord's Chain Helmet (16566, -8.55 DPS) [vendor]; Warlord's Chain Helm (231571, -8.55 DPS) [vendor]; Beastmaster's Cap (226887, -10.38 DPS, sim-verified) [quest] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | 69.5 ranged_attack_power points (10.81 DPS) | yes | Jeweled Amulet of Cainwyn (1443, -0.57 DPS) [world_drop]; Mark of Fordring (15411, -2.35 DPS) [quest]; Horizon Choker (13085, -2.85 DPS) [world_drop] |
| shoulder | Defiler's Chain Pauldrons (20158) | The Defilers [rep] | 124.0 ranged_attack_power points (19.28 DPS) | yes | Warlord's Chain Shoulders (231572, +0.00 DPS) [pvp]; Warlord's Chain Pauldrons (231565, -0.96 DPS) [vendor]; Darkspear Pauldrons (272105, -1.90 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-verified (+3.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Royal Tribunal Cloak (13376, -1.21 DPS) [dungeon]; Darkspear Raider's Cloak (272076, -2.35 DPS) [vendor] |
| chest | Beastmaster's Tunic (226886) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Chain Chestpiece (16565, +0.00 DPS) [vendor]; Warlord's Chain Hauberk (231573, +0.00 DPS) [vendor]; Dawn Armor (252483, -20.02 DPS, sim-verified) [crafted] |
| wrist | Beastmaster's Bindings (226885) | An Earnest Proposition [quest] | 75.1 ranged_attack_power points (11.67 DPS) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Magiskull Cuffs (13107, -2.00 DPS) [world_drop]; Windtalker's Wristguards (19582, -24.88 DPS, sim-verified) [rep] |
| hands | Beastmaster's Gauntlets (226883) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Gloves (16571, +0.00 DPS) [vendor]; General's Chain Vices (231575, +0.00 DPS) [vendor]; Raider Handwraps (272097, -21.76 DPS, sim-verified) [vendor] |
| waist | Beastmaster's Belt (226888) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Girdle (16572, +0.00 DPS) [pvp]; Defiler's Lizardhide Girdle (20171, +0.00 DPS) [rep]; Ranger's Belt (272397, -17.41 DPS, sim-verified) [vendor] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 149.6 ranged_attack_power points (23.26 DPS) | yes | General's Chain Legplates (231567, +0.00 DPS) [vendor]; General's Chain Legguards (231574, +0.00 DPS) [pvp]; Legguards of the Chromatic Defier (12903, -8.83 DPS, sim-verified) [quest] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Timmy's Galoshes (13402, -2.93 DPS, sim-verified) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Seal of Rivendare (13345, -0.33 DPS) [dungeon]; Don Julio's Band (19325, -1.38 DPS) [rep]; Naglering (11669, -11.78 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -0.13 DPS) [rep]; Mindseye Circle (10634, -0.92 DPS) [dungeon]; Seal of Rivendare (13345, -4.58 DPS, sim-verified) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon]; Second Wind (11819, -3.89 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon]; Second Wind (11819, -5.78 DPS, sim-verified) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Shadowblade (2163, -8.46 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; Bloodseeker (19107, -11.86 DPS, sim-verified) [quest] |

No-known-source sample (15 of 2430, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60, raid preset (troll, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 997.5. Weights run: 4.2s. Verify run: 54.1s. 2430 eligible items had no known source.

Race sweep: windshaper-skyborne 1009.3 ± 0.7, orc 997.8 ± 0.7, troll 997.5 ± 0.7, tauren 985.0 ± 0.7 (dps); windshaper-skyborne beats the guide race troll by 11.9 (1.19%) ± 1.0, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.224 ± 0.022, crit=2.523 ± 0.047 per rating point (14 rating = 1%, 35.326 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=23.348 ± 1.737, intellect=1.208 ± 0.006, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 149.0 ranged_attack_power points (39.97 DPS) | yes | Warlord's Chain Helmet (16566, +0.00 DPS) [vendor]; Warlord's Chain Helm (231571, +0.00 DPS) [vendor]; Beastmaster's Cap (226887, -9.44 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 61.3 ranged_attack_power points (16.46 DPS) | yes | Scout's Medallion (19534, -3.97 DPS, sim-verified) [rep]; Skibi's Pendant (13089, -5.21 DPS) [world_drop]; Sunprism Pendant (20649, -6.07 DPS) [quest] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 122.4 ranged_attack_power points (32.84 DPS) | yes | Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, -7.10 DPS) [pvp]; Champion's Chain Shoulders (227069, -7.79 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shadow Prowler's Cloak (22269, -4.63 DPS, sim-verified) [dungeon]; Deathguard's Cloak (20068, -4.90 DPS) [rep]; Dark Phantom Cape (13122, -5.37 DPS) [world_drop] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 154.6 ranged_attack_power points (41.50 DPS) | yes | Warlord's Chain Chestpiece (16565, +0.00 DPS) [vendor]; Warlord's Chain Hauberk (231573, +0.00 DPS) [vendor]; Beastmaster's Tunic (226886, -14.49 DPS, sim-verified) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 61.3 ranged_attack_power points (16.44 DPS) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Beastmaster's Bindings (226885, -0.33 DPS) [quest]; Legionnaire's Chain Bracers (16517, -1.73 DPS) [pvp] |
| hands | Raider Gloves (272099) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Holy Might (867, +0.00 DPS) [world_drop]; General's Chain Gloves (16571, +0.00 DPS) [vendor]; General's Chain Vices (231575, +0.00 DPS) [vendor] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 94.3 ranged_attack_power points (25.31 DPS) | yes | General's Chain Girdle (16572, -3.89 DPS) [pvp]; Defiler's Chain Girdle (20150, -6.70 DPS) [rep]; Belt of the Trickster (22325, -8.29 DPS, sim-verified) [dungeon] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 148.2 ranged_attack_power points (39.77 DPS) | yes | General's Chain Legguards (231574, +0.00 DPS) [pvp]; General's Chain Legplates (231567, -2.02 DPS) [vendor]; Outrider's Leather Pants (22740, -14.41 DPS, sim-verified) [rep] |
| feet | Beaststalker's Boots (16675) | Stratholme: Nerub'enkan [dungeon] | 71.3 ranged_attack_power points (19.14 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Apprentice's Protective Treads (280078, -0.15 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -0.54 DPS) [dungeon]; Masons Fraternity Ring (9533, -1.12 DPS) [quest]; Naglering (11669, -22.03 DPS, sim-verified) [dungeon] |
| finger2 | Innervating Band (18701) | Scholomance: Scholomance Handler [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -0.28 DPS) [dungeon]; Masons Fraternity Ring (9533, -0.87 DPS) [quest]; Cutthroat's Signet (272408, -0.87 DPS) [vendor] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+15.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; High Warlord's War Staff (234549, -1.92 DPS) [pvp]; Glacial Blade (19099, -14.36 DPS, sim-verified) [rep] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; Dark Iron Rifle (16004, -39.92 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 2430, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

