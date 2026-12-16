# Raid BiS: Survival

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 404.1. Weights run: 4.6s. Verify run: 57.8s. 2192 eligible items had no known source.

Race sweep: night-elf 404.1 ± 0.4, high-order-skyborne 402.8 ± 0.4, human 401.9 ± 0.4, dwarf 400.8 ± 0.4 (dps); the guide race night-elf is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.319 ± 0.016, strength=1.210 ± 0.002, crit=2.235 ± 0.032 per rating point (14 rating = 1%, 31.296 per %), hit=2.021 ± 0.146 per rating point (10 rating = 1%, 20.212 per %), melee_haste=19.029 ± 1.831, intellect=1.331 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 130.6 attack_power points (15.37 DPS) | yes | Field Marshal's Chain Greathelm (231562, +0.00 DPS) [vendor]; Field Marshal's Chain Helm (231580, -0.52 DPS) [pvp]; Dragonstalker's Helm (16939, -2.51 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blazefury Medallion (17111, +0.00 DPS) [world]; Seed of Unreason (278271, -0.05 DPS) [raid]; Mark of Fordring (15411, -1.23 DPS) [quest] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 93.9 attack_power points (11.06 DPS) | yes | Field Marshal's Chain Pauldrons (231557, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep]; Field Marshal's Chain Spaulders (16468, -0.01 DPS) [vendor] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, -0.10 DPS) [world]; Cape of the Black Baron (13340, -0.73 DPS) [dungeon]; Cloak of the Unerring (278412, -0.76 DPS) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 137.3 attack_power points (16.17 DPS) | yes | Field Marshal's Chain Armor (231563, +0.00 DPS) [vendor]; Scarletfang Vest (278935, +0.00 DPS) [raid]; Field Marshal's Chain Breastplate (16466, -1.32 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 57.4 attack_power points (6.76 DPS) | yes | Marshal's Chain Bracers (16461, -0.20 DPS) [pvp]; Bands of the Abyss (278435, -0.50 DPS) [raid]; Windtalker's Wristguards (19582, -1.03 DPS) [rep] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Grips (231560, -2.04 DPS) [pvp]; Marshal's Chain Vices (231578, -3.05 DPS) [vendor]; Gloves of Holy Might (867, -3.36 DPS, sim-verified) [world_drop] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 74.3 attack_power points (8.75 DPS) | yes | Marshal's Chain Girdle (16464, -0.30 DPS) [pvp]; Belt of Endless Marches (278256, -0.39 DPS) [raid]; Warbelt of the Wildlord (279497, -0.51 DPS) [raid] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 164.0 attack_power points (19.31 DPS) | yes | Marshal's Chain Legplates (231558, -2.30 DPS) [vendor]; Leggings of Borrowed Flesh (278436, -3.87 DPS) [raid]; Marshal's Chain Legguards (231577, -4.46 DPS) [pvp] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 87.0 attack_power points (10.24 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Sabatons (231561, +0.00 DPS) [vendor]; Foreststalker Treads (278480, -1.79 DPS, sim-verified) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.46 DPS) [rep]; Cutthroat's Signet (272408, -2.97 DPS) [vendor]; Naglering (11669, -10.40 DPS, sim-verified) [dungeon] |
| finger2 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-verified (+1.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Cutthroat's Signet (272408, -0.92 DPS) [vendor]; Don Julio's Band (19325, -1.08 DPS, sim-verified) [rep]; Ring of Last Light (278311, -1.30 DPS) [raid] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+5.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, -0.47 DPS) [raid]; Prism of Duality (278304, -1.15 DPS) [raid]; Smolderweb's Eye (13213, -1.62 DPS) [dungeon] |
| main_hand | Teebu's Blazing Longsword (1728) | World drop [world_drop] | sim-verified (+5.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Grand Marshal's Swiftblade (234579, +0.00 DPS) [pvp]; Grand Marshal's Hacker (235481, +0.00 DPS) [vendor]; Vis'kag the Bloodletter (17075, -5.32 DPS, sim-verified) [raid] |
| off_hand | Eskhandar's Left Claw (18202) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Left Hand Blade (234584, +0.00 DPS) [pvp]; Ironwood Blade (279259, -10.08 DPS, sim-verified) [crafted]; Dal'Rend's Tribal Guardian (12939, -12.43 DPS) [dungeon] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -0.98 DPS) [quest]; Ancient Bone Bow (18680, -1.02 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -3.02 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2192, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (night-elf, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 1028.9. Weights run: 3.8s. Verify run: 51.3s. 2192 eligible items had no known source.

Race sweep: high-order-skyborne 1031.5 ± 1.0, night-elf 1028.9 ± 1.0, human 1027.7 ± 1.0, dwarf 1022.3 ± 1.0 (dps); high-order-skyborne beats the guide race night-elf by 2.6 (0.25%) ± 1.4, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.213 ± 0.014, strength=1.210 ± 0.002, crit=2.088 ± 0.028 per rating point (14 rating = 1%, 29.226 per %), hit=1.775 ± 0.147 per rating point (10 rating = 1%, 17.751 per %), melee_haste=21.404 ± 2.055, intellect=1.270 ± 0.002

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 123.9 attack_power points (33.20 DPS) | yes | Dragonstalker's Helm (16939, +0.00 DPS) [raid]; Field Marshal's Chain Greathelm (231562, +0.00 DPS) [vendor]; Lieutenant Commander's Chain Greathelm (227086, -1.03 DPS) [vendor] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Onyxia Tooth Pendant (18404, -0.74 DPS) [quest]; Mark of Fordring (15411, -2.68 DPS) [quest]; Skywarden Pendant (278298, -5.01 DPS) [raid] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 89.0 attack_power points (23.83 DPS) | yes | Field Marshal's Chain Pauldrons (231557, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep]; Field Marshal's Chain Spaulders (16468, -0.27 DPS) [vendor] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, -0.25 DPS) [world]; Cape of the Black Baron (13340, -1.47 DPS) [dungeon]; Shroud of Bygone Thrones (278514, -1.89 DPS) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 128.9 attack_power points (34.51 DPS) | yes | Field Marshal's Chain Armor (231563, +0.00 DPS) [vendor]; Field Marshal's Chain Breastplate (16466, -2.45 DPS) [vendor]; Timbermaw Tunic (252484, -15.54 DPS, sim-verified) [crafted] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 55.4 attack_power points (14.83 DPS) | yes | Marshal's Chain Bracers (16461, -0.59 DPS) [pvp]; Bands of the Abyss (278435, -1.06 DPS) [raid]; Windtalker's Wristguards (19582, -1.93 DPS) [rep] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Grips (231560, -4.00 DPS) [pvp]; Marshal's Chain Vices (231578, -6.62 DPS) [vendor]; Wildstalker's Gauntlets (273901, -9.59 DPS, sim-verified) [crafted] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 70.9 attack_power points (18.99 DPS) | yes | Marshal's Chain Girdle (16464, -0.58 DPS) [pvp]; Warbelt of the Wildlord (279497, -0.73 DPS) [raid]; Belt of Endless Marches (278256, -0.86 DPS) [raid] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 153.7 attack_power points (41.16 DPS) | yes | Marshal's Chain Legplates (231558, -3.69 DPS) [vendor]; Marshal's Chain Legguards (231577, -9.09 DPS) [pvp]; Leggings of Borrowed Flesh (278436, -18.21 DPS, sim-verified) [raid] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 82.3 attack_power points (22.05 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Sabatons (231561, +0.00 DPS) [vendor]; Foreststalker Treads (278480, +0.00 DPS) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -5.35 DPS) [raid]; Cutthroat's Signet (272408, -7.14 DPS) [vendor]; Naglering (11669, -22.34 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -1.50 DPS) [raid]; Cutthroat's Signet (272408, -3.28 DPS) [vendor]; Ring of Last Light (278311, -3.64 DPS) [raid] |
| trinket1 | Prism of Duality (278304) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Scalding Flamehoof (280074, -0.68 DPS) [dungeon]; Behemoth Bones (280065, -5.48 DPS, sim-verified) [dungeon] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hand of Justice (11815, +0.00 DPS) [dungeon]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Deathbringer (17068) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Teebu's Blazing Longsword (1728, +0.00 DPS) [world_drop]; Grand Marshal's Swiftblade (234579, +0.00 DPS) [pvp]; Grand Marshal's Hacker (235481, +0.00 DPS) [vendor] |
| off_hand | Eskhandar's Left Claw (18202) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Left Hand Blade (234584, +0.00 DPS) [pvp]; Amalgamation Splitter (280207, -21.01 DPS, sim-verified) [raid]; Dal'Rend's Tribal Guardian (12939, -28.05 DPS) [dungeon] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -1.76 DPS) [quest]; Ancient Bone Bow (18680, -1.98 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -10.63 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2192, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

## Horde

### Band 60 (orc, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 397.2. Weights run: 4.6s. Verify run: 58.0s. 2191 eligible items had no known source.

Race sweep: windshaper-skyborne 399.3 ± 0.4, troll 397.7 ± 0.4, orc 397.2 ± 0.4, tauren 392.7 ± 0.4 (dps); windshaper-skyborne beats the guide race orc by 2.1 (0.52%) ± 0.5, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.319 ± 0.016, strength=1.210 ± 0.002, crit=2.235 ± 0.032 per rating point (14 rating = 1%, 31.296 per %), hit=2.021 ± 0.146 per rating point (10 rating = 1%, 20.212 per %), melee_haste=19.029 ± 1.831, intellect=1.331 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 130.6 attack_power points (15.37 DPS) | yes | Warlord's Chain Greathelm (231568, +0.00 DPS) [vendor]; Warlord's Chain Helmet (16566, -0.52 DPS) [vendor]; Dragonstalker's Helm (16939, -2.74 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blazefury Medallion (17111, +0.00 DPS) [world]; Seed of Unreason (278271, -0.05 DPS) [raid]; Mark of Fordring (15411, -1.23 DPS) [quest] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 93.9 attack_power points (11.06 DPS) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, -0.01 DPS) [pvp] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, -0.10 DPS) [world]; Cape of the Black Baron (13340, -0.73 DPS) [dungeon]; Cloak of the Unerring (278412, -0.76 DPS) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 137.3 attack_power points (16.17 DPS) | yes | Warlord's Chain Armor (231566, +0.00 DPS) [vendor]; Scarletfang Vest (278935, +0.00 DPS) [raid]; Warlord's Chain Chestpiece (16565, -1.32 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 57.4 attack_power points (6.76 DPS) | yes | General's Chain Wristguards (16570, -0.20 DPS) [pvp]; Bands of the Abyss (278435, -0.50 DPS) [raid]; Windtalker's Wristguards (19582, -1.03 DPS) [rep] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Grips (231569, -2.04 DPS) [vendor]; General's Chain Gloves (16571, -3.05 DPS) [vendor]; Gloves of Holy Might (867, -3.40 DPS, sim-verified) [world_drop] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 74.3 attack_power points (8.75 DPS) | yes | General's Chain Girdle (16572, -0.30 DPS) [pvp]; Belt of Endless Marches (278256, -0.39 DPS) [raid]; Warbelt of the Wildlord (279497, -0.51 DPS) [raid] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 132.7 attack_power points (15.62 DPS) | yes | General's Chain Legplates (231567, +0.00 DPS) [vendor]; General's Chain Legguards (231574, -0.77 DPS) [pvp]; Leggings of Borrowed Flesh (278436, -2.00 DPS, sim-verified) [raid] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 87.0 attack_power points (10.24 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Foreststalker Treads (278480, -1.96 DPS, sim-verified) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -2.06 DPS) [raid]; Cutthroat's Signet (272408, -2.97 DPS) [vendor]; Naglering (11669, -10.87 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -0.59 DPS) [raid]; Cutthroat's Signet (272408, -1.51 DPS) [vendor]; Ring of Last Light (278311, -1.89 DPS) [raid] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Heart of Wyrmthalak (22321, +0.00 DPS) [dungeon]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, -0.47 DPS) [raid]; Rune of the Guard Captain (19120, -0.69 DPS) [quest]; Heart of Wyrmthalak (22321, -0.85 DPS, sim-verified) [dungeon] |
| main_hand | Teebu's Blazing Longsword (1728) | World drop [world_drop] | sim-verified (+5.3 DPS vs the runner-up, not corroborated against the finished set) | yes | High Warlord's Quickblade (234553, +0.00 DPS) [pvp]; High Warlord's Hacker (235476, +0.00 DPS) [vendor]; Vis'kag the Bloodletter (17075, -5.26 DPS, sim-verified) [raid] |
| off_hand | Eskhandar's Left Claw (18202) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Left Claw (234558, +0.00 DPS) [pvp]; Ironwood Blade (279259, -9.83 DPS, sim-verified) [crafted]; Dal'Rend's Tribal Guardian (12939, -12.43 DPS) [dungeon] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -0.98 DPS) [quest]; Ancient Bone Bow (18680, -1.02 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -2.38 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2191, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60, raid preset (orc, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 1026.7. Weights run: 3.8s. Verify run: 53.2s. 2191 eligible items had no known source.

Race sweep: windshaper-skyborne 1029.5 ± 1.0, orc 1026.7 ± 1.0, troll 1024.2 ± 1.0, tauren 1013.1 ± 1.0 (dps); windshaper-skyborne beats the guide race orc by 2.8 (0.27%) ± 1.4, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.213 ± 0.014, strength=1.210 ± 0.002, crit=2.088 ± 0.028 per rating point (14 rating = 1%, 29.226 per %), hit=1.775 ± 0.147 per rating point (10 rating = 1%, 17.751 per %), melee_haste=21.404 ± 2.055, intellect=1.270 ± 0.002

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 123.9 attack_power points (33.20 DPS) | yes | Warlord's Chain Greathelm (231568, +0.00 DPS) [vendor]; Champion's Chain Greathelm (227080, -1.03 DPS) [vendor]; Dragonstalker's Helm (16939, -4.51 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-verified (+7.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Mark of Fordring (15411, -1.94 DPS) [quest]; Skywarden Pendant (278298, -4.27 DPS) [raid]; Seed of Unreason (278271, -7.65 DPS, sim-verified) [raid] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 89.0 attack_power points (23.83 DPS) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, -0.27 DPS) [pvp] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, -0.25 DPS) [world]; Cape of the Black Baron (13340, -1.47 DPS) [dungeon]; Shroud of Bygone Thrones (278514, -1.89 DPS) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 128.9 attack_power points (34.51 DPS) | yes | Warlord's Chain Armor (231566, +0.00 DPS) [vendor]; Warlord's Chain Chestpiece (16565, -2.45 DPS) [vendor]; Timbermaw Tunic (252484, -20.70 DPS, sim-verified) [crafted] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 55.4 attack_power points (14.83 DPS) | yes | General's Chain Wristguards (16570, -0.59 DPS) [pvp]; Bands of the Abyss (278435, -1.06 DPS) [raid]; Windtalker's Wristguards (19582, -1.93 DPS) [rep] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Grips (231569, -4.00 DPS) [vendor]; General's Chain Gloves (16571, -6.62 DPS) [vendor]; Wildstalker's Gauntlets (273901, -9.28 DPS, sim-verified) [crafted] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 70.9 attack_power points (18.99 DPS) | yes | General's Chain Girdle (16572, -0.58 DPS) [pvp]; Warbelt of the Wildlord (279497, -0.73 DPS) [raid]; Belt of Endless Marches (278256, -0.86 DPS) [raid] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | sim-verified (+8.8 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Chain Legplates (231567, +0.00 DPS) [vendor]; General's Chain Legguards (231574, -1.27 DPS) [pvp]; Leggings of Borrowed Flesh (278436, -8.77 DPS, sim-verified) [raid] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 82.3 attack_power points (22.05 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Foreststalker Treads (278480, -3.56 DPS) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -5.35 DPS) [raid]; Cutthroat's Signet (272408, -7.14 DPS) [vendor]; Naglering (11669, -21.95 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -1.50 DPS) [raid]; Cutthroat's Signet (272408, -3.28 DPS) [vendor]; Ring of Last Light (278311, -3.64 DPS) [raid] |
| trinket1 | Prism of Duality (278304) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+12.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Deathbringer (17068) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Teebu's Blazing Longsword (1728, +0.00 DPS) [world_drop]; High Warlord's Quickblade (234553, +0.00 DPS) [pvp]; High Warlord's Hacker (235476, +0.00 DPS) [vendor] |
| off_hand | Eskhandar's Left Claw (18202) | Azuregos [world] | sim-verified (+14.9 DPS vs the runner-up, not corroborated against the finished set) | yes | High Warlord's Left Claw (234558, +0.00 DPS) [pvp]; Amalgamation Splitter (280207, -14.91 DPS, sim-verified) [raid]; Dal'Rend's Tribal Guardian (12939, -28.05 DPS) [dungeon] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -1.76 DPS) [quest]; Ancient Bone Bow (18680, -1.98 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -18.08 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2191, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

