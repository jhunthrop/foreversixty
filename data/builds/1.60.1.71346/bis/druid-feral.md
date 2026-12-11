# Raid BiS: Feral

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 0500220000000000-50230032023012125001-0550000000000000)

Set DPS (verified): 474.9. Weights run: 7.8s. Verify run: 31.5s. 2073 eligible items had no known source.

Race sweep: night-elf 474.9 ± 0.3, high-order-skyborne 470.9 ± 0.3 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, feral_attack_power=1.000 ± 0.001, strength=2.200 ± 0.002, agility=2.221 ± 0.039, crit=1.744 ± 0.055 per rating point (14 rating = 1%, 24.423 per %), hit=1.360 ± 0.139 per rating point (10 rating = 1%, 13.601 per %), melee_haste=not significant (3.486 ± 1.831)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Eye of Rend (12587) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 76.4 attack_power points (13.79 DPS) | yes | Field Marshal's Dragonhide Helmet (16451, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Headguard (231689, +0.00 DPS) [vendor]; Blue Suede Hat (252482, -1.50 DPS, sim-verified) [crafted] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 50.4 attack_power points (9.10 DPS) | yes | Skibi's Pendant (13089, -1.48 DPS, sim-verified) [world_drop]; Beads of Ogre Might (22150, -2.31 DPS) [quest]; Pendant of Celerity (22340, -2.64 DPS) [dungeon] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | 84.4 attack_power points (15.23 DPS) | yes | Field Marshal's Dragonhide Shoulders (231693, -0.45 DPS) [vendor]; Highlander's Leather Shoulders (20059, -2.53 DPS, sim-verified) [rep]; Lieutenant Commander's Dragonhide Shoulders (227172, -3.65 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Honor Guard (20073, -1.48 DPS) [rep]; Blackveil Cape (11626, -1.63 DPS) [dungeon]; Howler's Furs (272414, -2.11 DPS) [vendor] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 137.0 attack_power points (24.72 DPS) | yes | Breastplate of Bloodthirst (12757, -3.90 DPS) [quest]; Field Marshal's Dragonhide Chestpiece (231690, -4.31 DPS) [vendor]; Dawn Armor (252483, -5.19 DPS, sim-verified) [crafted] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 66.4 attack_power points (11.98 DPS) | yes | Deepfury Bracers (13120, -4.38 DPS) [world_drop]; Wristguards of Renown (22204, -4.40 DPS) [dungeon]; Skulker's Leather Bracers (252540, -5.60 DPS) [crafted] |
| hands | Theramore Gloves (271948) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Dragonhide Grips (231694, -0.82 DPS) [vendor]; Timbermaw Brawlers (19049, -1.24 DPS) [crafted]; Knight-Lieutenant's Dragonhide Grips (227183, -3.57 DPS) [pvp] |
| waist | Shifter's Belt (272396) | Pix Xizzix [vendor] | 84.1 attack_power points (15.18 DPS) | yes | Might of the Timbermaw (19044, -1.23 DPS) [crafted]; Cloudrunner Girdle (13252, -4.41 DPS) [dungeon]; Highlander's Leather Girdle (20045, -4.64 DPS) [rep] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 108.8 attack_power points (19.64 DPS) | yes | Marshal's Dragonhide Leggings (231691, +0.00 DPS) [vendor]; Warbear Woolies (15065, -1.65 DPS, sim-verified) [crafted]; Knight-Captain's Dragonhide Leggings (227178, -3.20 DPS) [vendor] |
| feet | Swiftwalker Boots (12553) | Blackrock Depths: Princess Moira Bronzebeard  [dungeon] | 57.6 attack_power points (10.40 DPS) | yes | Knight-Lieutenant's Dragonhide Treads (227182, +0.00 DPS) [pvp]; Marshal's Dragonhide Treads (231692, +0.00 DPS) [vendor]; Skulker's Leather Boots (252469, -0.82 DPS) [crafted] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -1.32 DPS) [vendor]; Magma Forged Band (22255, -1.80 DPS) [dungeon]; Naglering (11669, -10.38 DPS, sim-verified) [dungeon] |
| finger2 | Protector's Band (19514) | Silverwing Sentinels [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Magma Forged Band (22255, -1.58 DPS) [dungeon]; Magni's Will (12548, -1.99 DPS) [quest]; Cutthroat's Signet (272408, -2.74 DPS, sim-verified) [vendor] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Emblem of Slamming (275009, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon]; Lucky Shovelnose Tuft (280060, -3.73 DPS, sim-verified) [dungeon] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, -2.28 DPS, sim-verified) [dungeon]; Scalding Flamehoof (280074, -2.94 DPS) [dungeon]; Emblem of Slamming (275009, -3.61 DPS) [dungeon] |
| main_hand | The Unstoppable Force (19323) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Battle Hammer (234567, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Felstriker (12590, -13.10 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Dream (220606) | The Temple of Atal'Hakkar: Hazzas [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Ferocity (22397, -13.60 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 2073, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

### Band 60, raid preset (night-elf, 0500220000000000-50230032023012125001-0550000000000000)

Set DPS (verified): 1104.8. Weights run: 7.4s. Verify run: 56.2s. 2073 eligible items had no known source.

Race sweep: night-elf 1104.8 ± 0.7, high-order-skyborne 1097.5 ± 0.7 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, feral_attack_power=1.000 ± 0.001, strength=2.420 ± 0.002, agility=2.786 ± 0.043, crit=2.183 ± 0.058 per rating point (14 rating = 1%, 30.560 per %), hit=2.178 ± 0.167 per rating point (10 rating = 1%, 21.784 per %), melee_haste=9.437 ± 1.960

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Eye of Rend (12587) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 93.0 attack_power points (23.49 DPS) | yes | Field Marshal's Dragonhide Helmet (16451, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Headguard (231689, +0.00 DPS) [vendor]; Blue Suede Hat (252482, -1.50 DPS, sim-verified) [crafted] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 56.6 attack_power points (14.28 DPS) | yes | Pendant of Celerity (22340, -1.75 DPS) [dungeon]; Skibi's Pendant (13089, -2.08 DPS) [world_drop]; Beads of Ogre Might (22150, -2.72 DPS) [quest] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | 105.8 attack_power points (26.71 DPS) | yes | Field Marshal's Dragonhide Shoulders (231693, -2.00 DPS) [vendor]; Highlander's Leather Shoulders (20059, -5.45 DPS, sim-verified) [rep]; Lieutenant Commander's Dragonhide Shoulders (227172, -7.44 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackveil Cape (11626, -2.09 DPS) [dungeon]; Howler's Furs (272414, -3.03 DPS) [vendor]; Cloak of the Honor Guard (20073, -3.50 DPS) [rep] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 160.6 attack_power points (40.55 DPS) | yes | Dawn Armor (252483, -1.30 DPS) [crafted]; Breastplate of Bloodthirst (12757, -4.26 DPS) [quest]; Field Marshal's Dragonhide Chestpiece (231690, -5.26 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 79.5 attack_power points (20.09 DPS) | yes | Deepfury Bracers (13120, -7.09 DPS) [world_drop]; Wristguards of Renown (22204, -7.55 DPS) [dungeon]; Skulker's Leather Bracers (252540, -9.48 DPS) [crafted] |
| hands | Theramore Gloves (271948) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Dragonhide Grips (231694, -1.80 DPS) [vendor]; Timbermaw Brawlers (19049, -3.03 DPS) [crafted]; Knight-Lieutenant's Dragonhide Grips (227183, -5.24 DPS) [pvp] |
| waist | Shifter's Belt (272396) | Pix Xizzix [vendor] | 100.7 attack_power points (25.44 DPS) | yes | Might of the Timbermaw (19044, -2.76 DPS) [crafted]; Cloudrunner Girdle (13252, -7.65 DPS) [dungeon]; Skulker's Leather Waistguard (252474, -8.26 DPS) [crafted] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 136.3 attack_power points (34.43 DPS) | yes | Marshal's Dragonhide Leggings (231691, +0.00 DPS) [vendor]; Warbear Woolies (15065, -4.35 DPS, sim-verified) [crafted]; Knight-Captain's Dragonhide Leggings (227178, -5.43 DPS) [vendor] |
| feet | Swiftwalker Boots (12553) | Blackrock Depths: Princess Moira Bronzebeard  [dungeon] | 70.6 attack_power points (17.83 DPS) | yes | Knight-Lieutenant's Dragonhide Treads (227182, +0.00 DPS) [pvp]; Marshal's Dragonhide Treads (231692, +0.00 DPS) [vendor]; Shadowcraft Boots (16711, -1.41 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Protector's Band (19514, -1.68 DPS) [rep]; Magma Forged Band (22255, -4.03 DPS) [dungeon]; Naglering (11669, -19.81 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Protector's Band (19514, -1.28 DPS, sim-verified) [rep]; Magma Forged Band (22255, -2.63 DPS) [dungeon] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+14.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, -1.86 DPS) [dungeon]; Smolderweb's Eye (13213, -3.08 DPS) [dungeon]; Scalding Flamehoof (280074, -3.33 DPS) [dungeon] |
| main_hand | The Unstoppable Force (19323) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Battle Hammer (234567, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Felstriker (12590, -27.07 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Dream (220606) | The Temple of Atal'Hakkar: Hazzas [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Ferocity (22397, -18.89 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 2073, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

## Horde

### Band 60 (tauren, 0500220000000000-50230032023012125001-0550000000000000)

Set DPS (verified): 467.2. Weights run: 7.8s. Verify run: 31.9s. 2077 eligible items had no known source.

Race sweep: windshaper-skyborne 469.7 ± 0.3, tauren 467.2 ± 0.3 (dps); windshaper-skyborne beats the guide race tauren by 2.5 (0.54%) ± 0.5, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, feral_attack_power=1.000 ± 0.001, strength=2.200 ± 0.002, agility=2.221 ± 0.039, crit=1.744 ± 0.055 per rating point (14 rating = 1%, 24.423 per %), hit=1.360 ± 0.139 per rating point (10 rating = 1%, 13.601 per %), melee_haste=not significant (3.486 ± 1.831)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Eye of Rend (12587) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 76.4 attack_power points (13.79 DPS) | yes | Warlord's Dragonhide Helmet (16550, +0.00 DPS) [vendor]; Warlord's Dragonhide Headguard (231687, +0.00 DPS) [vendor]; Blue Suede Hat (252482, +0.00 DPS) [crafted] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 50.4 attack_power points (9.10 DPS) | yes | Skibi's Pendant (13089, -2.11 DPS, sim-verified) [world_drop]; Beads of Ogre Might (22150, -2.31 DPS) [quest]; Pendant of Celerity (22340, -2.64 DPS) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | 84.4 attack_power points (15.23 DPS) | yes | Warlord's Dragonhide Shoulders (231684, -0.45 DPS) [vendor]; Defiler's Leather Shoulders (20194, -3.09 DPS, sim-verified) [rep]; Champion's Dragonhide Shoulders (227175, -3.65 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackveil Cape (11626, -1.63 DPS) [dungeon]; Howler's Furs (272414, -2.11 DPS) [vendor]; Deathguard's Cloak (20068, -2.54 DPS, sim-verified) [rep] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 137.0 attack_power points (24.72 DPS) | yes | Dawn Armor (252483, -3.57 DPS, sim-verified) [crafted]; Breastplate of Bloodthirst (12757, -3.90 DPS) [quest]; Warlord's Dragonhide Chestpiece (231686, -4.31 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 66.4 attack_power points (11.98 DPS) | yes | Deepfury Bracers (13120, -4.38 DPS) [world_drop]; Wristguards of Renown (22204, -4.40 DPS) [dungeon]; Skulker's Leather Bracers (252540, -5.60 DPS) [crafted] |
| hands | Raider Gloves (272099) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Dragonhide Grips (231688, -0.82 DPS) [vendor]; Timbermaw Brawlers (19049, -2.16 DPS, sim-verified) [crafted]; Blood Guard's Dragonhide Grips (227180, -3.57 DPS) [pvp] |
| waist | Shifter's Belt (272396) | Pix Xizzix [vendor] | 84.1 attack_power points (15.18 DPS) | yes | Might of the Timbermaw (19044, -2.29 DPS, sim-verified) [crafted]; Cloudrunner Girdle (13252, -4.41 DPS) [dungeon]; Defiler's Leather Girdle (20190, -4.64 DPS) [rep] |
| legs | Warbear Woolies (15065) | Leatherworking [crafted] | 101.6 attack_power points (18.33 DPS) | yes | General's Dragonhide Leggings (231685, +0.00 DPS) [pvp]; Legionnaire's Dragonhide Leggings (227177, -1.90 DPS) [pvp]; Outrider's Leather Pants (22740, -3.01 DPS, sim-verified) [rep] |
| feet | Swiftwalker Boots (12553) | Blackrock Depths: Princess Moira Bronzebeard  [dungeon] | 57.6 attack_power points (10.40 DPS) | yes | Blood Guard's Dragonhide Treads (227181, +0.00 DPS) [pvp]; General's Dragonhide Treads (231683, +0.00 DPS) [vendor]; Skulker's Leather Boots (252469, -1.67 DPS, sim-verified) [crafted] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -1.32 DPS) [vendor]; Magma Forged Band (22255, -1.80 DPS) [dungeon]; Naglering (11669, -9.81 DPS, sim-verified) [dungeon] |
| finger2 | Legionnaire's Band (19510) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Magma Forged Band (22255, -1.58 DPS) [dungeon]; Myrmidon's Signet (2246, -2.00 DPS) [world_drop]; Cutthroat's Signet (272408, -2.32 DPS, sim-verified) [vendor] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon]; Lucky Shovelnose Tuft (280060, -2.16 DPS, sim-verified) [dungeon] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, -1.77 DPS) [dungeon]; Rune of the Guard Captain (19120, -1.89 DPS) [quest]; Scalding Flamehoof (280074, -2.94 DPS) [dungeon] |
| main_hand | The Unstoppable Force (19323) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pulverizer (234545, +0.00 DPS) [pvp]; High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; Felstriker (12590, -9.49 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Dream (220606) | The Temple of Atal'Hakkar: Hazzas [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Ferocity (22397, -13.98 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 2077, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (tauren, 0500220000000000-50230032023012125001-0550000000000000)

Set DPS (verified): 1087.2. Weights run: 7.4s. Verify run: 53.9s. 2077 eligible items had no known source.

Race sweep: windshaper-skyborne 1092.7 ± 0.7, tauren 1087.2 ± 0.7 (dps); windshaper-skyborne beats the guide race tauren by 5.6 (0.51%) ± 0.9, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, feral_attack_power=1.000 ± 0.001, strength=2.420 ± 0.002, agility=2.489 ± 0.035, crit=1.800 ± 0.047 per rating point (14 rating = 1%, 25.198 per %), hit=1.855 ± 0.157 per rating point (10 rating = 1%, 18.553 per %), melee_haste=7.750 ± 1.917

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Eye of Rend (12587) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 83.4 attack_power points (25.49 DPS) | yes | Warlord's Dragonhide Helmet (16550, +0.00 DPS) [vendor]; Warlord's Dragonhide Headguard (231687, +0.00 DPS) [vendor]; Blue Suede Hat (252482, +0.00 DPS) [crafted] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 51.2 attack_power points (15.65 DPS) | yes | Skibi's Pendant (13089, -2.06 DPS) [world_drop]; Pendant of Celerity (22340, -2.37 DPS) [dungeon]; Beads of Ogre Might (22150, -2.64 DPS) [quest] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | 92.4 attack_power points (28.25 DPS) | yes | Warlord's Dragonhide Shoulders (231684, -1.06 DPS) [vendor]; Defiler's Leather Shoulders (20194, -6.04 DPS, sim-verified) [rep]; Champion's Dragonhide Shoulders (227175, -7.10 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackveil Cape (11626, -2.44 DPS) [dungeon]; Howler's Furs (272414, -3.30 DPS) [vendor]; Deathguard's Cloak (20068, -3.33 DPS) [rep] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 149.9 attack_power points (45.82 DPS) | yes | Dawn Armor (252483, -4.28 DPS) [crafted]; Breastplate of Bloodthirst (12757, -5.50 DPS) [quest]; Warlord's Dragonhide Chestpiece (231686, -6.99 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 73.9 attack_power points (22.60 DPS) | yes | Deepfury Bracers (13120, -8.22 DPS) [world_drop]; Wristguards of Renown (22204, -8.33 DPS) [dungeon]; Skulker's Leather Bracers (252540, -10.57 DPS) [crafted] |
| hands | Raider Gloves (272099) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Dragonhide Grips (231688, -2.28 DPS) [vendor]; Timbermaw Brawlers (19049, -3.13 DPS, sim-verified) [crafted]; Blood Guard's Dragonhide Grips (227180, -5.79 DPS) [pvp] |
| waist | Shifter's Belt (272396) | Pix Xizzix [vendor] | 93.6 attack_power points (28.62 DPS) | yes | Might of the Timbermaw (19044, -3.03 DPS, sim-verified) [crafted]; Cloudrunner Girdle (13252, -8.35 DPS) [dungeon]; Skulker's Leather Waistguard (252474, -9.09 DPS) [crafted] |
| legs | Warbear Woolies (15065) | Leatherworking [crafted] | 112.6 attack_power points (34.41 DPS) | yes | General's Dragonhide Leggings (231685, +0.00 DPS) [pvp]; Legionnaire's Dragonhide Leggings (227177, -3.03 DPS) [pvp]; Outrider's Leather Pants (22740, -5.40 DPS) [rep] |
| feet | Swiftwalker Boots (12553) | Blackrock Depths: Princess Moira Bronzebeard  [dungeon] | 64.4 attack_power points (19.68 DPS) | yes | Blood Guard's Dragonhide Treads (227181, +0.00 DPS) [pvp]; General's Dragonhide Treads (231683, +0.00 DPS) [vendor]; Skulker's Leather Boots (252469, -1.65 DPS) [crafted] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -1.33 DPS) [vendor]; Magma Forged Band (22255, -3.34 DPS) [dungeon]; Naglering (11669, -19.64 DPS, sim-verified) [dungeon] |
| finger2 | Legionnaire's Band (19510) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -0.92 DPS) [vendor]; Magma Forged Band (22255, -2.94 DPS) [dungeon]; Myrmidon's Signet (2246, -3.78 DPS) [world_drop] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+4.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-verified (+1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Rune of the Guard Captain (19120, -1.58 DPS, sim-verified) [quest]; Lucky Shovelnose Tuft (280060, -2.26 DPS) [dungeon]; Scalding Flamehoof (280074, -4.39 DPS) [dungeon] |
| main_hand | The Unstoppable Force (19323) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pulverizer (234545, +0.00 DPS) [pvp]; High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; Felstriker (12590, -21.61 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Dream (220606) | The Temple of Atal'Hakkar: Hazzas [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Ferocity (22397, -19.45 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 2077, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

