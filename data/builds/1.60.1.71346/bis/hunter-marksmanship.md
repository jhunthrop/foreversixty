# Raid BiS: Marksmanship

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 468.6. Weights run: 3.6s. Verify run: 45.2s. 2192 eligible items had no known source.

Race sweep: night-elf 468.6 ± 0.4, human 466.4 ± 0.4, high-order-skyborne 466.1 ± 0.5, dwarf 462.3 ± 0.4 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.128 ± 0.023, crit=2.153 ± 0.047 per rating point (14 rating = 1%, 30.137 per %), hit=2.706 ± 0.133 per rating point (10 rating = 1%, 27.057 per %), melee_haste=18.739 ± 1.400, intellect=3.572 ± 0.043, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 231.6 ranged_attack_power points (36.29 DPS) | yes | Field Marshal's Chain Helm (231580, -8.18 DPS) [pvp]; Dragonstalker's Helm (16939, -8.87 DPS, sim-verified) [raid]; Field Marshal's Chain Greathelm (231562, -10.87 DPS) [vendor] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skywarden Pendant (278298, -1.78 DPS) [raid]; Seed of Unreason (278271, -2.03 DPS) [raid]; Lady Maye's Pendant (14558, -5.22 DPS, sim-verified) [world_drop] |
| shoulder | Highlander's Chain Pauldrons (20055) | The League of Arathor [rep] | 123.3 ranged_attack_power points (19.32 DPS) | yes | Field Marshal's Chain Spaulders (16468, +0.00 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, +0.00 DPS) [vendor]; Spaulders of the King's Hunt (278410, -2.80 DPS, sim-verified) [raid] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of Bygone Thrones (278514, -0.80 DPS) [raid]; Omenfur Pelt (278962, -1.41 DPS) [raid]; Puissant Cape (18541, -1.84 DPS) [world] |
| chest | Wildfang Chainmail (278544) | Hyjal Summit: Elder Minderel [raid] | 177.6 ranged_attack_power points (27.83 DPS) | yes | Field Marshal's Chain Breastplate (16466, +0.00 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, +0.00 DPS) [vendor]; Dawn Armor (252483, -0.73 DPS) [crafted] |
| wrist | Sky-Shorn Bracers (278473) | Hyjal Summit: Nythus the Dreambound [raid] | 86.7 ranged_attack_power points (13.58 DPS) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Blacklight Bracer (19135, -1.58 DPS) [world]; Beastmaster's Bindings (226885, -1.82 DPS) [quest] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wildstalker's Gauntlets (273901, -7.42 DPS) [crafted]; Mourning Handguards (279257, -7.53 DPS, sim-verified) [crafted]; Marshal's Chain Vices (231578, -7.98 DPS) [vendor] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 125.1 ranged_attack_power points (19.60 DPS) | yes | Marshal's Chain Girdle (16464, -0.70 DPS) [pvp]; Belt of Endless Marches (278256, -2.38 DPS) [raid]; Girdle of Soothing Winds (278295, -2.52 DPS, sim-verified) [raid] |
| legs | Leggings of Borrowed Flesh (278436) | Hyjal Summit: Gharalis the Abyssal [raid] | 202.1 ranged_attack_power points (31.67 DPS) | yes | Marshal's Chain Legguards (231577, -3.57 DPS) [pvp]; Sentinel's Chain Leggings (237819, -4.55 DPS, sim-verified) [vendor] |
| feet | Wildstalker's Greaves (273903) | Leatherworking [crafted] | 107.0 ranged_attack_power points (16.77 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor]; Pulsewalker Boots (278919, -5.14 DPS, sim-verified) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -2.77 DPS) [vendor]; Ring of Entropy (18543, -2.84 DPS) [world]; Naglering (11669, -16.53 DPS, sim-verified) [dungeon] |
| finger2 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -0.73 DPS) [world]; Don Julio's Band (19325, -1.58 DPS) [rep]; Channeler's Ring (272406, -2.83 DPS, sim-verified) [vendor] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Second Wind (11819, -3.31 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Second Wind (11819, -3.10 DPS, sim-verified) [dungeon] |
| main_hand | Strataspike (278614) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackmaw Chopper (278669, -0.39 DPS) [raid]; Grand Marshal's Polearm (234570, -6.68 DPS) [vendor]; Shadowblade (2163, -11.65 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Polished Ironwood Crossbow (20599) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Crystalstring Hornbow (278666, -8.62 DPS, sim-verified) [raid] |

No-known-source sample (15 of 2192, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (night-elf, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 1058.8. Weights run: 3.3s. Verify run: 44.3s. 2192 eligible items had no known source.

Race sweep: night-elf 1058.8 ± 0.9, high-order-skyborne 1057.3 ± 0.9, human 1053.9 ± 0.9, dwarf 1050.7 ± 0.9 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.265 ± 0.026, crit=2.644 ± 0.056 per rating point (14 rating = 1%, 37.014 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=28.912 ± 1.819, intellect=1.205 ± 0.008, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 151.4 ranged_attack_power points (39.61 DPS) | yes | Field Marshal's Chain Helm (231580, +0.00 DPS) [pvp]; Lieutenant Commander's Chain Helm (227066, -2.02 DPS) [pvp]; Dragonstalker's Helm (16939, -11.49 DPS, sim-verified) [raid] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mark of Fordring (15411, -2.62 DPS) [quest]; Onyxia Tooth Pendant (18404, -3.44 DPS) [quest]; Shockseed Amulet (278546, -6.27 DPS) [raid] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 125.2 ranged_attack_power points (32.75 DPS) | yes | Theramore Epaulets (271956, +0.00 DPS) [rep]; Field Marshal's Chain Spaulders (16468, -7.39 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, -7.39 DPS) [vendor] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Black Baron (13340, -3.36 DPS) [dungeon]; Omenfur Pelt (278962, -6.03 DPS) [raid]; Shadow Prowler's Cloak (22269, -7.74 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 157.8 ranged_attack_power points (41.30 DPS) | yes | Field Marshal's Chain Breastplate (16466, +0.00 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, +0.00 DPS) [vendor]; Cuirass of the Broken Oath (278275, -12.87 DPS, sim-verified) [raid] |
| wrist | Bands of the Abyss (278435) | Hyjal Summit: Gharalis the Abyssal [raid] | 68.2 ranged_attack_power points (17.86 DPS) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19587, -1.62 DPS) [rep]; Beastmaster's Bindings (226885, -1.98 DPS) [quest] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Vices (231578, -7.96 DPS) [vendor]; Marshal's Chain Grips (231560, -11.61 DPS) [pvp]; Wildstalker's Gauntlets (273901, -13.26 DPS, sim-verified) [crafted] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 95.2 ranged_attack_power points (24.92 DPS) | yes | Belt of Endless Marches (278256, -0.18 DPS) [raid]; Marshal's Chain Girdle (16464, -3.86 DPS) [pvp]; Belt of the Trickster (22325, -6.12 DPS) [dungeon] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 188.3 ranged_attack_power points (49.27 DPS) | yes | Marshal's Chain Legguards (231577, -6.76 DPS) [pvp]; Sentinel's Leather Pants (237818, -6.83 DPS) [vendor]; Leggings of Borrowed Flesh (278436, -14.67 DPS, sim-verified) [raid] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 115.4 ranged_attack_power points (30.19 DPS) | yes | Foreststalker Treads (278480, -4.90 DPS, sim-verified) [raid]; Marshal's Chain Boots (16462, -5.14 DPS) [vendor]; Marshal's Chain Greaves (231579, -5.14 DPS) [vendor] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -7.84 DPS) [world]; Don Julio's Band (19325, -8.28 DPS) [rep]; Naglering (11669, -24.46 DPS, sim-verified) [dungeon] |
| finger2 | Ring of the Unliving (20624) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -4.23 DPS, sim-verified) [world]; Don Julio's Band (19325, -4.59 DPS) [rep]; Dragonslayer's Signet (18403, -4.79 DPS) [quest] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Heart of Wyrmthalak (22321, -14.17 DPS, sim-verified) [dungeon] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Heart of Wyrmthalak (22321, -9.02 DPS, sim-verified) [dungeon] |
| main_hand | Strataspike (278614) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Blackmaw Chopper (278669, -6.54 DPS) [raid]; Emerald Dragonfang (20578, -22.62 DPS, sim-verified) [world] |
| off_hand | - | - |  |  |  |
| ranged | Polished Ironwood Crossbow (20599) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Hyper Deluxe Sniper Rifle Mk XVII (279273, -22.89 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 2192, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

## Horde

### Band 60 (troll, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 463.1. Weights run: 3.6s. Verify run: 45.8s. 2191 eligible items had no known source.

Race sweep: windshaper-skyborne 467.2 ± 0.4, troll 463.1 ± 0.4, orc 462.9 ± 0.4, tauren 456.0 ± 0.4 (dps); windshaper-skyborne beats the guide race troll by 4.0 (0.87%) ± 0.6, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.128 ± 0.023, crit=2.153 ± 0.047 per rating point (14 rating = 1%, 30.137 per %), hit=2.706 ± 0.133 per rating point (10 rating = 1%, 27.057 per %), melee_haste=18.739 ± 1.400, intellect=3.572 ± 0.043, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 231.6 ranged_attack_power points (36.29 DPS) | yes | Warlord's Chain Helmet (16566, -8.18 DPS) [vendor]; Warlord's Chain Helm (231571, -8.18 DPS) [vendor]; Dragonstalker's Helm (16939, -9.35 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skywarden Pendant (278298, -1.78 DPS) [raid]; Seed of Unreason (278271, -2.03 DPS) [raid]; Lady Maye's Pendant (14558, -2.29 DPS, sim-verified) [world_drop] |
| shoulder | Spaulders of the King's Hunt (278410) | Hyjal Summit: Tracker Stillwind [raid] | sim-verified (+1.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, +0.00 DPS) [pvp]; Defiler's Chain Pauldrons (20158, -1.07 DPS, sim-verified) [rep] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Omenfur Pelt (278962, -1.41 DPS) [raid]; Puissant Cape (18541, -1.84 DPS) [world]; Shroud of Bygone Thrones (278514, -1.92 DPS, sim-verified) [raid] |
| chest | Wildfang Chainmail (278544) | Hyjal Summit: Elder Minderel [raid] | 177.6 ranged_attack_power points (27.83 DPS) | yes | Warlord's Chain Chestpiece (16565, +0.00 DPS) [vendor]; Warlord's Chain Hauberk (231573, +0.00 DPS) [vendor]; Dawn Armor (252483, -0.73 DPS) [crafted] |
| wrist | Sky-Shorn Bracers (278473) | Hyjal Summit: Nythus the Dreambound [raid] | 86.7 ranged_attack_power points (13.58 DPS) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Blacklight Bracer (19135, -1.58 DPS) [world]; Beastmaster's Bindings (226885, -1.82 DPS) [quest] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wildstalker's Gauntlets (273901, -7.42 DPS) [crafted]; Mourning Handguards (279257, -7.76 DPS, sim-verified) [crafted]; General's Chain Gloves (16571, -7.98 DPS) [vendor] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 125.1 ranged_attack_power points (19.60 DPS) | yes | General's Chain Girdle (16572, -0.70 DPS) [pvp]; Belt of Endless Marches (278256, -2.38 DPS) [raid]; Girdle of Soothing Winds (278295, -2.58 DPS, sim-verified) [raid] |
| legs | Leggings of Borrowed Flesh (278436) | Hyjal Summit: Gharalis the Abyssal [raid] | 202.1 ranged_attack_power points (31.67 DPS) | yes | General's Chain Legguards (231574, -3.57 DPS) [pvp]; General's Chain Legplates (231567, -6.26 DPS) [vendor]; Outrider's Chain Leggings (22673, -6.75 DPS, sim-verified) [rep] |
| feet | Wildstalker's Greaves (273903) | Leatherworking [crafted] | 107.0 ranged_attack_power points (16.77 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Pulsewalker Boots (278919, -0.28 DPS) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -2.77 DPS) [vendor]; Ring of Entropy (18543, -2.84 DPS) [world]; Naglering (11669, -15.50 DPS, sim-verified) [dungeon] |
| finger2 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.66 DPS) [vendor]; Ring of Entropy (18543, -0.73 DPS) [world]; Don Julio's Band (19325, -1.58 DPS) [rep] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Second Wind (11819, -3.56 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid]; Behemoth Bones (280065, -2.08 DPS, sim-verified) [dungeon] |
| main_hand | Strataspike (278614) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackmaw Chopper (278669, -0.39 DPS) [raid]; High Warlord's Pig Poker (234548, -6.68 DPS) [vendor]; Shadowblade (2163, -9.56 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Polished Ironwood Crossbow (20599) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; Crystalstring Hornbow (278666, -5.75 DPS, sim-verified) [raid] |

No-known-source sample (15 of 2191, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60, raid preset (troll, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 1038.2. Weights run: 3.3s. Verify run: 45.6s. 2191 eligible items had no known source.

Race sweep: windshaper-skyborne 1048.2 ± 0.9, orc 1040.1 ± 0.9, troll 1038.2 ± 0.9, tauren 1027.0 ± 0.9 (dps); windshaper-skyborne beats the guide race troll by 10.0 (0.96%) ± 1.2, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.265 ± 0.026, crit=2.644 ± 0.056 per rating point (14 rating = 1%, 37.014 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=28.912 ± 1.819, intellect=1.205 ± 0.008, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 151.4 ranged_attack_power points (39.61 DPS) | yes | Warlord's Chain Helmet (16566, +0.00 DPS) [vendor]; Warlord's Chain Helm (231571, +0.00 DPS) [vendor]; Dragonstalker's Helm (16939, -6.81 DPS, sim-verified) [raid] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mark of Fordring (15411, -2.62 DPS) [quest]; Onyxia Tooth Pendant (18404, -3.44 DPS) [quest]; Shockseed Amulet (278546, -6.27 DPS) [raid] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 125.2 ranged_attack_power points (32.75 DPS) | yes | Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, -7.39 DPS) [pvp]; Champion's Chain Shoulders (227069, -7.69 DPS) [pvp] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Black Baron (13340, -3.36 DPS) [dungeon]; Omenfur Pelt (278962, -6.03 DPS) [raid]; Shadow Prowler's Cloak (22269, -7.74 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 157.8 ranged_attack_power points (41.30 DPS) | yes | Warlord's Chain Chestpiece (16565, +0.00 DPS) [vendor]; Warlord's Chain Hauberk (231573, +0.00 DPS) [vendor]; Cuirass of the Broken Oath (278275, -14.17 DPS, sim-verified) [raid] |
| wrist | Bands of the Abyss (278435) | Hyjal Summit: Gharalis the Abyssal [raid] | 68.2 ranged_attack_power points (17.86 DPS) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19587, -1.62 DPS) [rep]; Beastmaster's Bindings (226885, -1.98 DPS) [quest] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Gloves (16571, -7.96 DPS) [vendor]; General's Chain Vices (231575, -7.96 DPS) [vendor]; Wildstalker's Gauntlets (273901, -12.11 DPS, sim-verified) [crafted] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 95.2 ranged_attack_power points (24.92 DPS) | yes | Belt of Endless Marches (278256, -0.18 DPS) [raid]; General's Chain Girdle (16572, -3.86 DPS) [pvp]; Belt of the Trickster (22325, -6.12 DPS) [dungeon] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Chain Legguards (231574, +0.00 DPS) [pvp]; General's Chain Legplates (231567, -2.17 DPS) [vendor]; Leggings of Borrowed Flesh (278436, -2.58 DPS, sim-verified) [raid] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 115.4 ranged_attack_power points (30.19 DPS) | yes | Foreststalker Treads (278480, -5.05 DPS, sim-verified) [raid]; General's Chain Greaves (231570, -5.14 DPS) [vendor]; General's Chain Sabatons (231564, -8.92 DPS) [pvp] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -7.84 DPS) [world]; Don Julio's Band (19325, -8.28 DPS) [rep]; Naglering (11669, -24.16 DPS, sim-verified) [dungeon] |
| finger2 | Ring of the Unliving (20624) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -4.16 DPS) [world]; Don Julio's Band (19325, -4.59 DPS) [rep]; Dragonslayer's Signet (18403, -4.79 DPS) [quest] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+15.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Strataspike (278614) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; Blackmaw Chopper (278669, -6.54 DPS) [raid]; Emerald Dragonfang (20578, -19.94 DPS, sim-verified) [world] |
| off_hand | - | - |  |  |  |
| ranged | Polished Ironwood Crossbow (20599) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; Hyper Deluxe Sniper Rifle Mk XVII (279273, -19.79 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 2191, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

