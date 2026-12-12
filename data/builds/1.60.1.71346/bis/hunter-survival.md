# Raid BiS: Survival

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 402.1. Weights run: 5.9s. Verify run: 74.1s. 2199 eligible items had no known source.

Race sweep: night-elf 402.1 ± 0.4, high-order-skyborne 401.1 ± 0.4, human 400.1 ± 0.4, dwarf 399.8 ± 0.4 (dps); the guide race night-elf is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.332 ± 0.016, strength=1.210 ± 0.002, crit=2.185 ± 0.032 per rating point (14 rating = 1%, 30.590 per %), hit=2.398 ± 0.154 per rating point (10 rating = 1%, 23.976 per %), melee_haste=17.501 ± 1.868, intellect=1.337 ± 0.004

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 130.4 attack_power points (15.28 DPS) | yes | Field Marshal's Chain Greathelm (231562, +0.00 DPS) [vendor]; Field Marshal's Chain Helm (231580, -0.52 DPS) [pvp]; Dragonstalker's Helm (16939, -2.58 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Seed of Unreason (278271, -0.50 DPS) [raid]; Mark of Fordring (15411, -1.68 DPS) [quest]; Blazefury Medallion (17111, -2.32 DPS, sim-verified) [world] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 93.6 attack_power points (10.97 DPS) | yes | Field Marshal's Chain Spaulders (16468, +0.00 DPS) [vendor]; Field Marshal's Chain Pauldrons (231557, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, +0.00 DPS) [world]; Cloak of the Unerring (278412, -0.34 DPS) [raid]; Cape of the Black Baron (13340, -0.74 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 140.9 attack_power points (16.51 DPS) | yes | Field Marshal's Chain Armor (231563, +0.00 DPS) [vendor]; Scarletfang Vest (278935, +0.00 DPS) [raid]; Field Marshal's Chain Breastplate (16466, -1.75 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 57.6 attack_power points (6.76 DPS) | yes | Marshal's Chain Bracers (16461, -0.19 DPS) [pvp]; Bands of the Abyss (278435, -0.50 DPS) [raid]; Windtalker's Wristguards (19582, -1.05 DPS) [rep] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Grips (231560, -2.06 DPS) [pvp]; Marshal's Chain Vices (231578, -3.05 DPS) [vendor]; Vaelorian's Clutches (278264, -4.94 DPS, sim-verified) [raid] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 74.7 attack_power points (8.76 DPS) | yes | Marshal's Chain Girdle (16464, -0.30 DPS) [pvp]; Belt of Endless Marches (278256, -0.39 DPS) [raid]; Marksman's Girdle (22232, -0.97 DPS, sim-verified) [dungeon] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 166.8 attack_power points (19.55 DPS) | yes | Marshal's Chain Legplates (231558, -2.66 DPS) [vendor]; Leggings of Borrowed Flesh (278436, -4.20 DPS) [raid]; Marshal's Chain Legguards (231577, -4.79 DPS) [pvp] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 86.6 attack_power points (10.15 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Sabatons (231561, +0.00 DPS) [vendor]; Windreaver Greaves (13967, -1.84 DPS, sim-verified) [dungeon] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -1.29 DPS) [raid]; Cutthroat's Signet (272408, -2.42 DPS) [vendor]; Naglering (11669, -10.64 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -0.27 DPS) [raid]; Cutthroat's Signet (272408, -1.40 DPS) [vendor]; Ring of the Unliving (20624, -2.30 DPS) [world] |
| trinket1 | Heart of Wyrmthalak (22321) | Blackrock Spire: Overlord Wyrmthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Teebu's Blazing Longsword (1728) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deathbringer (17068, +0.00 DPS) [raid]; Grand Marshal's Swiftblade (234579, +0.00 DPS) [pvp]; Grand Marshal's Hacker (235481, +0.00 DPS) [vendor] |
| off_hand | Eskhandar's Left Claw (18202) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Left Hand Blade (234584, +0.00 DPS) [pvp]; Sacred Glade Talwar (278447, -10.68 DPS, sim-verified) [raid]; Dal'Rend's Tribal Guardian (12939, -12.39 DPS) [dungeon] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackcrow (12651, -1.10 DPS) [dungeon]; Bloodseeker (19107, -1.40 DPS) [quest]; Precisely Calibrated Boomstick (2100, -2.00 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2199, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (night-elf, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 1027.6. Weights run: 5.0s. Verify run: 69.4s. 2199 eligible items had no known source.

Race sweep: high-order-skyborne 1030.0 ± 1.0, night-elf 1027.6 ± 1.0, dwarf 1027.4 ± 1.0, human 1027.3 ± 1.0 (dps); high-order-skyborne beats the guide race night-elf by 2.3 (0.23%) ± 1.4, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.213 ± 0.014, strength=1.210 ± 0.002, crit=2.088 ± 0.028 per rating point (14 rating = 1%, 29.226 per %), hit=1.775 ± 0.147 per rating point (10 rating = 1%, 17.751 per %), melee_haste=21.404 ± 2.055, intellect=1.270 ± 0.002

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 123.9 attack_power points (33.20 DPS) | yes | Field Marshal's Chain Greathelm (231562, +0.00 DPS) [vendor]; Lieutenant Commander's Chain Greathelm (227086, -1.03 DPS) [vendor]; Dragonstalker's Helm (16939, -4.35 DPS, sim-verified) [raid] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Onyxia Tooth Pendant (18404, -0.74 DPS) [quest]; Mark of Fordring (15411, -2.68 DPS) [quest]; Blazefury Medallion (17111, -8.72 DPS, sim-verified) [world] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 89.0 attack_power points (23.83 DPS) | yes | Field Marshal's Chain Pauldrons (231557, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep]; Field Marshal's Chain Spaulders (16468, -0.27 DPS) [vendor] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, -0.25 DPS) [world]; Cape of the Black Baron (13340, -1.47 DPS) [dungeon]; Shroud of Bygone Thrones (278514, -1.89 DPS) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 128.9 attack_power points (34.51 DPS) | yes | Field Marshal's Chain Armor (231563, +0.00 DPS) [vendor]; Field Marshal's Chain Breastplate (16466, -2.45 DPS) [vendor]; Timbermaw Tunic (252484, -14.86 DPS, sim-verified) [crafted] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 55.4 attack_power points (14.83 DPS) | yes | Marshal's Chain Bracers (16461, -0.59 DPS) [pvp]; Bands of the Abyss (278435, -1.06 DPS) [raid]; Windtalker's Wristguards (19582, -1.93 DPS) [rep] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Grips (231560, -4.00 DPS) [pvp]; Marshal's Chain Vices (231578, -6.62 DPS) [vendor]; Gloves of Holy Might (867, -10.82 DPS, sim-verified) [world_drop] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 70.9 attack_power points (18.99 DPS) | yes | Marshal's Chain Girdle (16464, -0.58 DPS) [pvp]; Warbelt of the Wildlord (279497, -0.73 DPS) [raid]; Belt of Endless Marches (278256, -0.86 DPS) [raid] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 153.7 attack_power points (41.16 DPS) | yes | Marshal's Chain Legplates (231558, -3.69 DPS) [vendor]; Marshal's Chain Legguards (231577, -9.09 DPS) [pvp]; Leggings of Borrowed Flesh (278436, -17.03 DPS, sim-verified) [raid] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 82.3 attack_power points (22.05 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Sabatons (231561, +0.00 DPS) [vendor]; Foreststalker Treads (278480, +0.00 DPS) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -3.86 DPS) [rep]; Cutthroat's Signet (272408, -7.14 DPS) [vendor]; Naglering (11669, -21.72 DPS, sim-verified) [dungeon] |
| finger2 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-verified (+4.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Cutthroat's Signet (272408, -1.78 DPS) [vendor]; Ring of Last Light (278311, -2.15 DPS) [raid]; Don Julio's Band (19325, -4.80 DPS, sim-verified) [rep] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-verified (+2.1 DPS vs the runner-up, not corroborated against the finished set) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -2.12 DPS, sim-verified) [crafted] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Teebu's Blazing Longsword (1728) | World drop [world_drop] | sim-verified (+8.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Grand Marshal's Swiftblade (234579, +0.00 DPS) [pvp]; Grand Marshal's Hacker (235481, +0.00 DPS) [vendor]; Vis'kag the Bloodletter (17075, -8.32 DPS, sim-verified) [raid] |
| off_hand | Eskhandar's Left Claw (18202) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Left Hand Blade (234584, +0.00 DPS) [pvp]; Ironwood Blade (279259, -15.62 DPS, sim-verified) [crafted]; Dal'Rend's Tribal Guardian (12939, -28.05 DPS) [dungeon] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -1.76 DPS) [quest]; Ancient Bone Bow (18680, -1.98 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -12.88 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2199, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

## Horde

### Band 60 (orc, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 395.0. Weights run: 5.9s. Verify run: 73.2s. 2198 eligible items had no known source.

Race sweep: windshaper-skyborne 397.2 ± 0.4, troll 395.9 ± 0.4, orc 395.0 ± 0.4, tauren 390.7 ± 0.4 (dps); windshaper-skyborne beats the guide race orc by 2.1 (0.54%) ± 0.5, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.332 ± 0.016, strength=1.210 ± 0.002, crit=2.185 ± 0.032 per rating point (14 rating = 1%, 30.590 per %), hit=2.398 ± 0.154 per rating point (10 rating = 1%, 23.976 per %), melee_haste=17.501 ± 1.868, intellect=1.337 ± 0.004

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 130.4 attack_power points (15.28 DPS) | yes | Warlord's Chain Greathelm (231568, +0.00 DPS) [vendor]; Warlord's Chain Helmet (16566, -0.52 DPS) [vendor]; Dragonstalker's Helm (16939, -2.62 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Seed of Unreason (278271, -0.50 DPS) [raid]; Mark of Fordring (15411, -1.68 DPS) [quest]; Blazefury Medallion (17111, -1.98 DPS, sim-verified) [world] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 93.6 attack_power points (10.97 DPS) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, +0.00 DPS) [pvp]; Darkspear Epaulets (272106, +0.00 DPS) [vendor] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, +0.00 DPS) [world]; Cloak of the Unerring (278412, -0.34 DPS) [raid]; Cape of the Black Baron (13340, -0.74 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 140.9 attack_power points (16.51 DPS) | yes | Warlord's Chain Armor (231566, +0.00 DPS) [vendor]; Scarletfang Vest (278935, +0.00 DPS) [raid]; Warlord's Chain Chestpiece (16565, -1.75 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 57.6 attack_power points (6.76 DPS) | yes | General's Chain Wristguards (16570, -0.19 DPS) [pvp]; Bands of the Abyss (278435, -0.50 DPS) [raid]; Windtalker's Wristguards (19582, -1.05 DPS) [rep] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Holy Might (867, +0.00 DPS) [world_drop]; General's Chain Grips (231569, -2.06 DPS) [vendor]; Vaelorian's Clutches (278264, -2.74 DPS) [raid] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 74.7 attack_power points (8.76 DPS) | yes | General's Chain Girdle (16572, -0.30 DPS) [pvp]; Belt of Endless Marches (278256, -0.39 DPS) [raid]; Marksman's Girdle (22232, -1.12 DPS, sim-verified) [dungeon] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 136.2 attack_power points (15.97 DPS) | yes | General's Chain Legplates (231567, +0.00 DPS) [vendor]; Leggings of Borrowed Flesh (278436, -0.61 DPS) [raid]; General's Chain Legguards (231574, -1.20 DPS) [pvp] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 86.6 attack_power points (10.15 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Windreaver Greaves (13967, -1.24 DPS) [dungeon] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -1.29 DPS) [raid]; Cutthroat's Signet (272408, -2.42 DPS) [vendor]; Naglering (11669, -10.88 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -0.27 DPS) [raid]; Cutthroat's Signet (272408, -1.40 DPS) [vendor]; Ring of the Unliving (20624, -2.30 DPS) [world] |
| trinket1 | Heart of Wyrmthalak (22321) | Blackrock Spire: Overlord Wyrmthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Teebu's Blazing Longsword (1728) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deathbringer (17068, +0.00 DPS) [raid]; High Warlord's Quickblade (234553, +0.00 DPS) [pvp]; High Warlord's Hacker (235476, +0.00 DPS) [vendor] |
| off_hand | Eskhandar's Left Claw (18202) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Left Claw (234558, +0.00 DPS) [pvp]; Sacred Glade Talwar (278447, -10.19 DPS, sim-verified) [raid]; Dal'Rend's Tribal Guardian (12939, -12.39 DPS) [dungeon] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, -0.74 DPS) [world_drop]; Blackcrow (12651, -1.10 DPS) [dungeon]; Bloodseeker (19107, -1.40 DPS) [quest] |

No-known-source sample (15 of 2198, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60, raid preset (orc, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 1021.4. Weights run: 5.0s. Verify run: 68.0s. 2198 eligible items had no known source.

Race sweep: windshaper-skyborne 1024.0 ± 1.0, orc 1021.4 ± 1.0, troll 1018.6 ± 1.0, tauren 1008.0 ± 1.0 (dps); windshaper-skyborne beats the guide race orc by 2.6 (0.25%) ± 1.4, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.213 ± 0.014, strength=1.210 ± 0.002, crit=2.088 ± 0.028 per rating point (14 rating = 1%, 29.226 per %), hit=1.775 ± 0.147 per rating point (10 rating = 1%, 17.751 per %), melee_haste=21.404 ± 2.055, intellect=1.270 ± 0.002

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 123.9 attack_power points (33.20 DPS) | yes | Dragonstalker's Helm (16939, +0.00 DPS) [raid]; Warlord's Chain Greathelm (231568, +0.00 DPS) [vendor]; Champion's Chain Greathelm (227080, -1.03 DPS) [vendor] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-verified (+10.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Mark of Fordring (15411, -1.94 DPS) [quest]; Skywarden Pendant (278298, -4.27 DPS) [raid]; Seed of Unreason (278271, -10.32 DPS, sim-verified) [raid] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 89.0 attack_power points (23.83 DPS) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, -0.27 DPS) [pvp] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, -0.25 DPS) [world]; Cape of the Black Baron (13340, -1.47 DPS) [dungeon]; Shroud of Bygone Thrones (278514, -1.89 DPS) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 128.9 attack_power points (34.51 DPS) | yes | Warlord's Chain Armor (231566, +0.00 DPS) [vendor]; Warlord's Chain Chestpiece (16565, -2.45 DPS) [vendor]; Timbermaw Tunic (252484, -18.66 DPS, sim-verified) [crafted] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 55.4 attack_power points (14.83 DPS) | yes | General's Chain Wristguards (16570, -0.59 DPS) [pvp]; Bands of the Abyss (278435, -1.06 DPS) [raid]; Windtalker's Wristguards (19582, -1.93 DPS) [rep] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Grips (231569, -4.00 DPS) [vendor]; General's Chain Gloves (16571, -6.62 DPS) [vendor]; Gloves of Holy Might (867, -12.21 DPS, sim-verified) [world_drop] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 70.9 attack_power points (18.99 DPS) | yes | General's Chain Girdle (16572, -0.58 DPS) [pvp]; Warbelt of the Wildlord (279497, -0.73 DPS) [raid]; Belt of Endless Marches (278256, -0.86 DPS) [raid] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | sim-verified (+11.4 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Chain Legplates (231567, +0.00 DPS) [vendor]; General's Chain Legguards (231574, -1.27 DPS) [pvp]; Leggings of Borrowed Flesh (278436, -11.41 DPS, sim-verified) [raid] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 82.3 attack_power points (22.05 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Foreststalker Treads (278480, -3.56 DPS) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -5.35 DPS) [raid]; Cutthroat's Signet (272408, -7.14 DPS) [vendor]; Naglering (11669, -22.04 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -1.50 DPS) [raid]; Cutthroat's Signet (272408, -3.28 DPS) [vendor]; Ring of Last Light (278311, -3.64 DPS) [raid] |
| trinket1 | Prism of Duality (278304) | Hyjal Summit: Anara Chillwind [raid] | sim-verified (+4.3 DPS vs the runner-up, not corroborated against the finished set) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Blackhand's Breadth (13965, -4.27 DPS, sim-verified) [quest] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, -2.05 DPS) [dungeon] |
| main_hand | Deathbringer (17068) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Teebu's Blazing Longsword (1728, +0.00 DPS) [world_drop]; High Warlord's Quickblade (234553, +0.00 DPS) [pvp]; High Warlord's Hacker (235476, +0.00 DPS) [vendor] |
| off_hand | Eskhandar's Left Claw (18202) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Left Claw (234558, +0.00 DPS) [pvp]; Ironwood Blade (279259, -20.18 DPS, sim-verified) [crafted]; Dal'Rend's Tribal Guardian (12939, -28.05 DPS) [dungeon] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -1.76 DPS) [quest]; Ancient Bone Bow (18680, -1.98 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -13.00 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2198, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

