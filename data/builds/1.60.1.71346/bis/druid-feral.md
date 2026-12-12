# Raid BiS: Feral

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 0500220000000000-50230032023012125001-0550000000000000)

Set DPS (verified): 494.6. Weights run: 11.0s. Verify run: 57.2s. 1893 eligible items had no known source.

Race sweep: night-elf 494.6 ± 0.3, high-order-skyborne 490.5 ± 0.3 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, feral_attack_power=1.000 ± 0.001, strength=2.200 ± 0.002, agility=2.154 ± 0.040, crit=1.648 ± 0.058 per rating point (14 rating = 1%, 23.072 per %), hit=1.151 ± 0.138 per rating point (10 rating = 1%, 11.512 per %), melee_haste=not significant (3.621 ± 1.845)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Outlaw's Collar (279253) | Leatherworking [crafted] | 79.8 attack_power points (14.50 DPS) | yes | Field Marshal's Dragonhide Helmet (16451, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Headguard (231689, +0.00 DPS) [vendor]; Eye of Rend (12587, -1.59 DPS, sim-verified) [dungeon] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Onyxia Tooth Pendant (18404, -1.71 DPS) [quest]; Mark of Fordring (15411, -1.82 DPS) [quest]; Riptide Pendant (278933, -3.61 DPS, sim-verified) [raid] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | 81.2 attack_power points (14.75 DPS) | yes | Field Marshal's Dragonhide Shoulders (231693, -0.27 DPS) [vendor]; Twin Fang Mantle (278660, -1.84 DPS) [raid]; Highlander's Leather Shoulders (20059, -2.26 DPS) [rep] |
| back | Cloak of the Unerring (278412) | Hyjal Summit: Tracker Stillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Phantom Commander Cloak (278259, -0.94 DPS, sim-verified) [raid]; Cape of the Black Baron (13340, -1.32 DPS) [dungeon]; Puissant Cape (18541, -1.47 DPS) [world] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 134.4 attack_power points (24.41 DPS) | yes | Dawn Armor (252483, -1.86 DPS, sim-verified) [crafted]; Vest of the Lightless Sky (278509, -3.99 DPS) [raid]; Breastplate of Bloodthirst (12757, -4.19 DPS) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 65.1 attack_power points (11.82 DPS) | yes | Bands of the Abyss (278435, -2.66 DPS) [raid]; Wristguards of Renown (22204, -4.32 DPS) [dungeon]; Deepfury Bracers (13120, -4.36 DPS) [world_drop] |
| hands | Theramore Gloves (271948) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Dragonhide Grips (231694, -0.86 DPS) [vendor]; Timbermaw Brawlers (19049, -1.09 DPS) [crafted]; Doomhide Gauntlets (18544, -1.85 DPS) [world] |
| waist | Shifter's Belt (272396) | Pix Xizzix [vendor] | 82.5 attack_power points (14.98 DPS) | yes | Might of the Timbermaw (19044, -1.11 DPS) [crafted]; Winterhide Cinch (278616, -4.30 DPS) [raid]; Cloudrunner Girdle (13252, -4.31 DPS) [dungeon] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 104.3 attack_power points (18.94 DPS) | yes | Marshal's Dragonhide Leggings (231691, +0.00 DPS) [vendor]; Warbear Woolies (15065, -0.71 DPS) [crafted]; Dark Heart Pants (20627, -1.84 DPS) [world] |
| feet | Grovewalker Treads (278211) | Hyjal Summit: Bandalar, Summit Guardian [raid] | 76.1 attack_power points (13.81 DPS) | yes | Marshal's Dragonhide Treads (231692, -0.12 DPS) [vendor]; Knight-Lieutenant's Dragonhide Treads (227182, -1.71 DPS) [pvp]; Grovekeeper Sandals (273891, -2.38 DPS) [crafted] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Protector's Band (19514, -1.63 DPS) [rep]; Don Julio's Band (19325, -1.90 DPS) [rep]; Naglering (11669, -8.81 DPS, sim-verified) [dungeon] |
| finger2 | Ring of Last Light (278311) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Protector's Band (19514, -1.09 DPS) [rep]; Don Julio's Band (19325, -1.36 DPS) [rep]; Gloomrunner's Ring (278426, -1.96 DPS) [raid] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+7.8 DPS vs the runner-up, not corroborated against the finished set) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, -0.73 DPS) [raid]; Lucky Shovelnose Tuft (280060, -1.78 DPS) [dungeon]; Scalding Flamehoof (280074, -3.01 DPS) [dungeon] |
| main_hand | Sorlandris, Branch of a Thousand Shapes (278477) | Hyjal Summit: The Wild King [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Battle Hammer (234567, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Abysswalker Greathammer (280206, -6.78 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Dream (220606) | The Temple of Atal'Hakkar: Hazzas [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Ferocity (22397, -11.42 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1893, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

### Band 60, raid preset (night-elf, 0500220000000000-50230032023012125001-0550000000000000)

Set DPS (verified): 1139.0. Weights run: 10.7s. Verify run: 104.1s. 1893 eligible items had no known source.

Race sweep: night-elf 1139.0 ± 0.7, high-order-skyborne 1134.2 ± 0.7 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, feral_attack_power=1.000 ± 0.001, strength=2.420 ± 0.002, agility=2.563 ± 0.034, crit=1.913 ± 0.047 per rating point (14 rating = 1%, 26.779 per %), hit=1.979 ± 0.153 per rating point (10 rating = 1%, 19.785 per %), melee_haste=10.755 ± 1.885

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Outlaw's Collar (279253) | Leatherworking [crafted] | 94.0 attack_power points (29.07 DPS) | yes | Field Marshal's Dragonhide Helmet (16451, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Headguard (231689, +0.00 DPS) [vendor]; Mask of Festering Madness (278237, +0.00 DPS) [raid] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Seed of Unreason (278271, -0.53 DPS) [raid]; Riptide Pendant (278933, -1.94 DPS) [raid]; Blazefury Medallion (17111, -5.56 DPS, sim-verified) [world] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | 96.0 attack_power points (29.69 DPS) | yes | Field Marshal's Dragonhide Shoulders (231693, -1.41 DPS) [vendor]; Twin Fang Mantle (278660, -3.55 DPS) [raid]; Highlander's Leather Shoulders (20059, -6.14 DPS) [rep] |
| back | Cloak of the Unerring (278412) | Hyjal Summit: Tracker Stillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Phantom Commander Cloak (278259, -2.28 DPS, sim-verified) [raid]; Puissant Cape (18541, -4.41 DPS) [world]; Cape of the Black Baron (13340, -4.82 DPS) [dungeon] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 152.8 attack_power points (47.26 DPS) | yes | Dawn Armor (252483, -2.77 DPS, sim-verified) [crafted]; Breastplate of Bloodthirst (12757, -5.42 DPS) [quest]; Field Marshal's Dragonhide Chestpiece (231690, -6.78 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 75.3 attack_power points (23.30 DPS) | yes | Bands of the Abyss (278435, -5.66 DPS) [raid]; Deepfury Bracers (13120, -8.41 DPS) [world_drop]; Wristguards of Renown (22204, -8.63 DPS) [dungeon] |
| hands | Theramore Gloves (271948) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Dragonhide Grips (231694, -2.20 DPS) [vendor]; Timbermaw Brawlers (19049, -2.82 DPS) [crafted]; Vaelorian's Clutches (278264, -3.92 DPS) [raid] |
| waist | Shifter's Belt (272396) | Pix Xizzix [vendor] | 95.4 attack_power points (29.51 DPS) | yes | Might of the Timbermaw (19044, -2.69 DPS) [crafted]; Cloudrunner Girdle (13252, -8.68 DPS) [dungeon]; Winterhide Cinch (278616, -8.72 DPS) [raid] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 122.8 attack_power points (37.97 DPS) | yes | Marshal's Dragonhide Leggings (231691, +0.00 DPS) [vendor]; Warbear Woolies (15065, -2.74 DPS) [crafted]; Knight-Captain's Dragonhide Leggings (227178, -5.07 DPS) [vendor] |
| feet | Grovewalker Treads (278211) | Hyjal Summit: Bandalar, Summit Guardian [raid] | 87.6 attack_power points (27.08 DPS) | yes | Marshal's Dragonhide Treads (231692, -0.39 DPS) [vendor]; Knight-Lieutenant's Dragonhide Treads (227182, -3.43 DPS) [pvp]; Foreststalker Treads (278480, -4.21 DPS, sim-verified) [raid] |
| finger1 | Ring of Last Light (278311) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Loop of Lingering Echoes (278433, -0.09 DPS) [raid]; Don Julio's Band (19325, -0.78 DPS) [rep]; Naglering (11669, -19.41 DPS, sim-verified) [dungeon] |
| finger2 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Loop of Lingering Echoes (278433, -0.07 DPS) [raid]; Don Julio's Band (19325, -0.75 DPS) [rep]; Protector's Band (19514, -1.78 DPS) [rep] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-verified (+2.9 DPS vs the runner-up, not corroborated against the finished set) | yes | The Hanging Thread (278939, -1.24 DPS) [raid]; Lucky Shovelnose Tuft (280060, -2.28 DPS) [dungeon]; Hand of Justice (11815, -2.94 DPS, sim-verified) [dungeon] |
| main_hand | Sorlandris, Branch of a Thousand Shapes (278477) | Hyjal Summit: The Wild King [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Battle Hammer (234567, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Abysswalker Greathammer (280206, -10.83 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Dream (220606) | The Temple of Atal'Hakkar: Hazzas [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Ferocity (22397, -13.23 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1893, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

## Horde

### Band 60 (tauren, 0500220000000000-50230032023012125001-0550000000000000)

Set DPS (verified): 486.6. Weights run: 11.0s. Verify run: 55.7s. 1897 eligible items had no known source.

Race sweep: windshaper-skyborne 488.7 ± 0.3, tauren 486.6 ± 0.4 (dps); windshaper-skyborne beats the guide race tauren by 2.0 (0.42%) ± 0.5, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, feral_attack_power=1.000 ± 0.001, strength=2.200 ± 0.002, agility=2.154 ± 0.040, crit=1.648 ± 0.058 per rating point (14 rating = 1%, 23.072 per %), hit=1.151 ± 0.138 per rating point (10 rating = 1%, 11.512 per %), melee_haste=not significant (3.621 ± 1.845)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Outlaw's Collar (279253) | Leatherworking [crafted] | 79.8 attack_power points (14.50 DPS) | yes | Warlord's Dragonhide Helmet (16550, +0.00 DPS) [vendor]; Warlord's Dragonhide Headguard (231687, +0.00 DPS) [vendor]; Eye of Rend (12587, -1.82 DPS, sim-verified) [dungeon] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Riptide Pendant (278933, -1.34 DPS) [raid]; Onyxia Tooth Pendant (18404, -1.71 DPS) [quest]; Mark of Fordring (15411, -1.82 DPS) [quest] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | 81.2 attack_power points (14.75 DPS) | yes | Warlord's Dragonhide Shoulders (231684, -0.27 DPS) [vendor]; Twin Fang Mantle (278660, -1.84 DPS) [raid]; Defiler's Leather Shoulders (20194, -2.26 DPS) [rep] |
| back | Cloak of the Unerring (278412) | Hyjal Summit: Tracker Stillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Phantom Commander Cloak (278259, -0.40 DPS) [raid]; Cape of the Black Baron (13340, -1.32 DPS) [dungeon]; Puissant Cape (18541, -1.47 DPS) [world] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 134.4 attack_power points (24.41 DPS) | yes | Dawn Armor (252483, -3.22 DPS, sim-verified) [crafted]; Vest of the Lightless Sky (278509, -3.99 DPS) [raid]; Breastplate of Bloodthirst (12757, -4.19 DPS) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 65.1 attack_power points (11.82 DPS) | yes | Bands of the Abyss (278435, -2.66 DPS) [raid]; Wristguards of Renown (22204, -4.32 DPS) [dungeon]; Deepfury Bracers (13120, -4.36 DPS) [world_drop] |
| hands | Raider Gloves (272099) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Dragonhide Grips (231688, -0.86 DPS) [vendor]; Timbermaw Brawlers (19049, -1.09 DPS) [crafted]; Doomhide Gauntlets (18544, -1.85 DPS) [world] |
| waist | Shifter's Belt (272396) | Pix Xizzix [vendor] | 82.5 attack_power points (14.98 DPS) | yes | Might of the Timbermaw (19044, -1.11 DPS) [crafted]; Winterhide Cinch (278616, -4.30 DPS) [raid]; Cloudrunner Girdle (13252, -4.31 DPS) [dungeon] |
| legs | Warbear Woolies (15065) | Leatherworking [crafted] | 100.4 attack_power points (18.22 DPS) | yes | General's Dragonhide Leggings (231685, +0.00 DPS) [pvp]; Dark Heart Pants (20627, -1.77 DPS, sim-verified) [world]; Legionnaire's Dragonhide Leggings (227177, -2.46 DPS) [pvp] |
| feet | Grovewalker Treads (278211) | Hyjal Summit: Bandalar, Summit Guardian [raid] | 76.1 attack_power points (13.81 DPS) | yes | General's Dragonhide Treads (231683, -0.12 DPS) [vendor]; Grovekeeper Sandals (273891, -1.52 DPS, sim-verified) [crafted]; Blood Guard's Dragonhide Treads (227181, -1.71 DPS) [pvp] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Band (19510, -1.63 DPS) [rep]; Don Julio's Band (19325, -1.90 DPS) [rep]; Naglering (11669, -12.27 DPS, sim-verified) [dungeon] |
| finger2 | Ring of Last Light (278311) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Band (19510, -1.09 DPS) [rep]; Don Julio's Band (19325, -1.36 DPS) [rep]; Gloomrunner's Ring (278426, -1.96 DPS) [raid] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+8.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; The Hanging Thread (278939, +0.00 DPS) [raid]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, -0.73 DPS) [raid]; Lucky Shovelnose Tuft (280060, -2.05 DPS, sim-verified) [dungeon]; Rune of the Guard Captain (19120, -2.17 DPS) [quest] |
| main_hand | Sorlandris, Branch of a Thousand Shapes (278477) | Hyjal Summit: The Wild King [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pulverizer (234545, +0.00 DPS) [pvp]; High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; Abysswalker Greathammer (280206, -6.39 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Dream (220606) | The Temple of Atal'Hakkar: Hazzas [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Ferocity (22397, -12.20 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1897, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (tauren, 0500220000000000-50230032023012125001-0550000000000000)

Set DPS (verified): 1121.3. Weights run: 10.7s. Verify run: 97.6s. 1897 eligible items had no known source.

Race sweep: windshaper-skyborne 1128.8 ± 0.7, tauren 1121.3 ± 0.7 (dps); windshaper-skyborne beats the guide race tauren by 7.5 (0.67%) ± 0.9, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, feral_attack_power=1.000 ± 0.001, strength=2.420 ± 0.002, agility=2.563 ± 0.034, crit=1.913 ± 0.047 per rating point (14 rating = 1%, 26.779 per %), hit=1.979 ± 0.153 per rating point (10 rating = 1%, 19.785 per %), melee_haste=10.755 ± 1.885

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Outlaw's Collar (279253) | Leatherworking [crafted] | 94.0 attack_power points (29.07 DPS) | yes | Warlord's Dragonhide Helmet (16550, +0.00 DPS) [vendor]; Warlord's Dragonhide Headguard (231687, +0.00 DPS) [vendor]; Mask of Festering Madness (278237, +0.00 DPS) [raid] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-verified (1121.3 DPS) | yes | Blazefury Medallion (17111, +0.00 DPS) [world]; Seed of Unreason (278271, -0.53 DPS) [raid]; Riptide Pendant (278933, -1.94 DPS) [raid] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | 96.0 attack_power points (29.69 DPS) | yes | Warlord's Dragonhide Shoulders (231684, -1.41 DPS) [vendor]; Twin Fang Mantle (278660, -4.24 DPS, sim-verified) [raid]; Defiler's Leather Shoulders (20194, -6.14 DPS) [rep] |
| back | Cloak of the Unerring (278412) | Hyjal Summit: Tracker Stillwind [raid] | sim-verified (1121.3 DPS) | yes | Phantom Commander Cloak (278259, -3.09 DPS, sim-verified) [raid]; Puissant Cape (18541, -4.41 DPS) [world]; Cape of the Black Baron (13340, -4.82 DPS) [dungeon] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 152.8 attack_power points (47.26 DPS) | yes | Dawn Armor (252483, -3.52 DPS) [crafted]; Breastplate of Bloodthirst (12757, -5.42 DPS) [quest]; Warlord's Dragonhide Chestpiece (231686, -6.78 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 75.3 attack_power points (23.30 DPS) | yes | Bands of the Abyss (278435, -5.66 DPS) [raid]; Deepfury Bracers (13120, -8.41 DPS) [world_drop]; Wristguards of Renown (22204, -8.63 DPS) [dungeon] |
| hands | Raider Gloves (272099) | Creeg Bothunk [vendor] | sim-verified (1121.3 DPS) | yes | General's Dragonhide Grips (231688, -2.20 DPS) [vendor]; Timbermaw Brawlers (19049, -2.94 DPS, sim-verified) [crafted]; Vaelorian's Clutches (278264, -3.92 DPS) [raid] |
| waist | Shifter's Belt (272396) | Pix Xizzix [vendor] | 95.4 attack_power points (29.51 DPS) | yes | Might of the Timbermaw (19044, -3.05 DPS, sim-verified) [crafted]; Cloudrunner Girdle (13252, -8.68 DPS) [dungeon]; Winterhide Cinch (278616, -8.72 DPS) [raid] |
| legs | Warbear Woolies (15065) | Leatherworking [crafted] | 113.9 attack_power points (35.23 DPS) | yes | General's Dragonhide Leggings (231685, +0.00 DPS) [pvp]; Legionnaire's Dragonhide Leggings (227177, -2.33 DPS) [pvp]; Dark Heart Pants (20627, -3.82 DPS) [world] |
| feet | Grovewalker Treads (278211) | Hyjal Summit: Bandalar, Summit Guardian [raid] | 87.6 attack_power points (27.08 DPS) | yes | General's Dragonhide Treads (231683, -0.39 DPS) [vendor]; Foreststalker Treads (278480, -3.21 DPS, sim-verified) [raid]; Blood Guard's Dragonhide Treads (227181, -3.43 DPS) [pvp] |
| finger1 | Ring of Last Light (278311) | Hyjal Summit: Anara Chillwind [raid] | sim-verified (1121.3 DPS) | yes | Loop of Lingering Echoes (278433, -0.09 DPS) [raid]; Don Julio's Band (19325, -0.78 DPS) [rep]; Naglering (11669, -19.94 DPS, sim-verified) [dungeon] |
| finger2 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-verified (1121.3 DPS) | yes | Loop of Lingering Echoes (278433, -0.07 DPS) [raid]; Don Julio's Band (19325, -0.75 DPS) [rep]; Legionnaire's Band (19510, -1.78 DPS) [rep] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (1121.3 DPS) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; The Hanging Thread (278939, +0.00 DPS) [raid]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-verified (1121.3 DPS) | yes | The Hanging Thread (278939, -1.24 DPS) [raid]; Rune of the Guard Captain (19120, -1.90 DPS) [quest]; Lucky Shovelnose Tuft (280060, -2.28 DPS) [dungeon] |
| main_hand | Sorlandris, Branch of a Thousand Shapes (278477) | Hyjal Summit: The Wild King [raid] | sim-verified (1121.3 DPS) | yes | High Warlord's Pulverizer (234545, +0.00 DPS) [pvp]; High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; Abysswalker Greathammer (280206, -12.06 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Dream (220606) | The Temple of Atal'Hakkar: Hazzas [dungeon] | sim-verified (1121.3 DPS) | yes | Idol of Ferocity (22397, -11.32 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1897, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

