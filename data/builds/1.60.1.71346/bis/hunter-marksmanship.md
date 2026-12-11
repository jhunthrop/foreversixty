# Raid BiS: Marksmanship

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 468.0. Weights run: 4.6s. Verify run: 56.3s. 2203 eligible items had no known source.

Race sweep: night-elf 468.0 ± 0.4, high-order-skyborne 465.8 ± 0.5, human 465.7 ± 0.5, dwarf 461.9 ± 0.4 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.061 ± 0.021, crit=2.081 ± 0.044 per rating point (14 rating = 1%, 29.135 per %), hit=2.795 ± 0.134 per rating point (10 rating = 1%, 27.953 per %), melee_haste=18.138 ± 1.442, intellect=3.634 ± 0.044, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 231.5 ranged_attack_power points (36.18 DPS) | yes | Field Marshal's Chain Helm (231580, -8.55 DPS) [pvp]; Dragonstalker's Helm (16939, -10.57 DPS, sim-verified) [raid]; Field Marshal's Chain Greathelm (231562, -11.05 DPS) [vendor] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skywarden Pendant (278298, -1.68 DPS) [raid]; Shockseed Amulet (278546, -2.04 DPS) [raid]; Lady Maye's Pendant (14558, -3.94 DPS, sim-verified) [world_drop] |
| shoulder | Highlander's Chain Pauldrons (20055) | The League of Arathor [rep] | 123.0 ranged_attack_power points (19.22 DPS) | yes | Field Marshal's Chain Spaulders (16468, +0.00 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, +0.00 DPS) [vendor]; Spaulders of the King's Hunt (278410, -2.47 DPS, sim-verified) [raid] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of Bygone Thrones (278514, -0.58 DPS) [raid]; Omenfur Pelt (278962, -1.29 DPS) [raid]; Puissant Cape (18541, -1.47 DPS) [world] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 170.4 ranged_attack_power points (26.62 DPS) | yes | Field Marshal's Chain Breastplate (16466, +0.00 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, +0.00 DPS) [vendor]; Cuirass of the Broken Oath (278275, -3.40 DPS, sim-verified) [raid] |
| wrist | Sky-Shorn Bracers (278473) | Hyjal Summit: Nythus the Dreambound [raid] | 86.5 ranged_attack_power points (13.51 DPS) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Blacklight Bracer (19135, -1.58 DPS) [world]; Beastmaster's Bindings (226885, -1.88 DPS) [quest] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mourning Handguards (279257, -7.19 DPS, sim-verified) [crafted]; Wildstalker's Gauntlets (273901, -7.27 DPS) [crafted]; Gloves of Unbound Thought (279485, -7.81 DPS) [raid] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 124.4 ranged_attack_power points (19.43 DPS) | yes | Marshal's Chain Girdle (16464, -0.60 DPS) [pvp]; Belt of Endless Marches (278256, -2.45 DPS) [raid]; Girdle of Soothing Winds (278295, -2.92 DPS, sim-verified) [raid] |
| legs | Leggings of Borrowed Flesh (278436) | Hyjal Summit: Gharalis the Abyssal [raid] | 200.4 ranged_attack_power points (31.31 DPS) | yes | Marshal's Chain Legguards (231577, -3.68 DPS) [pvp]; Sentinel's Chain Leggings (237819, -5.28 DPS, sim-verified) [vendor] |
| feet | Wildstalker's Greaves (273903) | Leatherworking [crafted] | 107.4 ranged_attack_power points (16.79 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor]; Windreaver Greaves (13967, -3.60 DPS, sim-verified) [dungeon] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -2.40 DPS) [vendor]; Ring of Entropy (18543, -2.79 DPS) [world]; Naglering (11669, -16.09 DPS, sim-verified) [dungeon] |
| finger2 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -0.84 DPS) [world]; Nighthunt Signet (278547, -1.65 DPS) [raid]; Channeler's Ring (272406, -2.43 DPS, sim-verified) [vendor] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Second Wind (11819, -3.84 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Strataspike (278614) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackmaw Chopper (278669, -0.20 DPS) [raid]; Grand Marshal's Stave (234571, -6.93 DPS) [pvp]; Shadowblade (2163, -12.04 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Polished Ironwood Crossbow (20599) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Crystalstring Hornbow (278666, -8.49 DPS, sim-verified) [raid] |

No-known-source sample (15 of 2203, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (night-elf, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 1058.8. Weights run: 4.0s. Verify run: 56.0s. 2203 eligible items had no known source.

Race sweep: night-elf 1058.8 ± 0.9, high-order-skyborne 1057.3 ± 0.9, human 1053.9 ± 0.9, dwarf 1050.7 ± 0.9 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.259 ± 0.026, crit=2.589 ± 0.053 per rating point (14 rating = 1%, 36.247 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=28.621 ± 1.837, intellect=1.225 ± 0.014, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 151.2 ranged_attack_power points (40.09 DPS) | yes | Field Marshal's Chain Helm (231580, +0.00 DPS) [pvp]; Field Marshal's Chain Greathelm (231562, -2.35 DPS) [vendor]; Dragonstalker's Helm (16939, -11.49 DPS, sim-verified) [raid] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mark of Fordring (15411, -2.65 DPS) [quest]; Onyxia Tooth Pendant (18404, -3.50 DPS) [quest]; Sentinel's Medallion (19538, -6.19 DPS) [rep] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 124.2 ranged_attack_power points (32.94 DPS) | yes | Theramore Epaulets (271956, +0.00 DPS) [rep]; Field Marshal's Chain Spaulders (16468, -7.23 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, -7.23 DPS) [vendor] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Black Baron (13340, -3.40 DPS) [dungeon]; Omenfur Pelt (278962, -6.11 DPS) [raid]; Shadow Prowler's Cloak (22269, -7.84 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 156.8 ranged_attack_power points (41.58 DPS) | yes | Field Marshal's Chain Breastplate (16466, +0.00 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, +0.00 DPS) [vendor]; Cuirass of the Broken Oath (278275, -12.87 DPS, sim-verified) [raid] |
| wrist | Bands of the Abyss (278435) | Hyjal Summit: Gharalis the Abyssal [raid] | 68.1 ranged_attack_power points (18.07 DPS) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19587, -1.65 DPS) [rep]; Beastmaster's Bindings (226885, -1.97 DPS) [quest] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Vices (231578, -8.11 DPS) [vendor]; Marshal's Chain Grips (231560, -11.78 DPS) [pvp]; Wildstalker's Gauntlets (273901, -13.26 DPS, sim-verified) [crafted] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 95.4 ranged_attack_power points (25.28 DPS) | yes | Belt of Endless Marches (278256, -0.22 DPS) [raid]; Marshal's Chain Girdle (16464, -3.89 DPS) [pvp]; Belt of the Trickster (22325, -6.27 DPS) [dungeon] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 186.6 ranged_attack_power points (49.46 DPS) | yes | Marshal's Chain Legguards (231577, -6.58 DPS) [pvp]; Sentinel's Leather Pants (237818, -6.91 DPS) [vendor]; Leggings of Borrowed Flesh (278436, -14.67 DPS, sim-verified) [raid] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 114.5 ranged_attack_power points (30.35 DPS) | yes | Foreststalker Treads (278480, -4.90 DPS, sim-verified) [raid]; Marshal's Chain Boots (16462, -4.96 DPS) [vendor]; Marshal's Chain Greaves (231579, -4.96 DPS) [vendor] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -7.92 DPS) [world]; Don Julio's Band (19325, -8.43 DPS) [rep]; Naglering (11669, -24.46 DPS, sim-verified) [dungeon] |
| finger2 | Ring of the Unliving (20624) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -4.23 DPS, sim-verified) [world]; Don Julio's Band (19325, -4.82 DPS) [rep]; Dragonslayer's Signet (18403, -4.96 DPS) [quest] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Heart of Wyrmthalak (22321, -14.17 DPS, sim-verified) [dungeon] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Heart of Wyrmthalak (22321, -9.02 DPS, sim-verified) [dungeon] |
| main_hand | Strataspike (278614) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Blackmaw Chopper (278669, -6.48 DPS) [raid]; Emerald Dragonfang (20578, -22.62 DPS, sim-verified) [world] |
| off_hand | - | - |  |  |  |
| ranged | Polished Ironwood Crossbow (20599) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Hyper Deluxe Sniper Rifle Mk XVII (279273, -22.89 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 2203, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

## Horde

### Band 60 (troll, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 462.3. Weights run: 4.6s. Verify run: 56.7s. 2202 eligible items had no known source.

Race sweep: windshaper-skyborne 466.8 ± 0.4, orc 462.7 ± 0.4, troll 462.3 ± 0.4, tauren 455.7 ± 0.4 (dps); windshaper-skyborne beats the guide race troll by 4.5 (0.98%) ± 0.6, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.061 ± 0.021, crit=2.081 ± 0.044 per rating point (14 rating = 1%, 29.135 per %), hit=2.795 ± 0.134 per rating point (10 rating = 1%, 27.953 per %), melee_haste=18.138 ± 1.442, intellect=3.634 ± 0.044, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 231.5 ranged_attack_power points (36.18 DPS) | yes | Warlord's Chain Helmet (16566, -8.55 DPS) [vendor]; Warlord's Chain Helm (231571, -8.55 DPS) [vendor]; Dragonstalker's Helm (16939, -8.85 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lady Maye's Pendant (14558, -1.48 DPS) [world_drop]; Skywarden Pendant (278298, -1.68 DPS) [raid]; Shockseed Amulet (278546, -2.04 DPS) [raid] |
| shoulder | Spaulders of the King's Hunt (278410) | Hyjal Summit: Tracker Stillwind [raid] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, +0.00 DPS) [pvp]; Defiler's Chain Pauldrons (20158, -0.83 DPS, sim-verified) [rep] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of Bygone Thrones (278514, -0.58 DPS) [raid]; Omenfur Pelt (278962, -1.29 DPS) [raid]; Puissant Cape (18541, -1.47 DPS) [world] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 170.4 ranged_attack_power points (26.62 DPS) | yes | Warlord's Chain Chestpiece (16565, +0.00 DPS) [vendor]; Warlord's Chain Hauberk (231573, +0.00 DPS) [vendor]; Cuirass of the Broken Oath (278275, -0.54 DPS) [raid] |
| wrist | Sky-Shorn Bracers (278473) | Hyjal Summit: Nythus the Dreambound [raid] | 86.5 ranged_attack_power points (13.51 DPS) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Blacklight Bracer (19135, -1.58 DPS) [world]; Beastmaster's Bindings (226885, -1.88 DPS) [quest] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wildstalker's Gauntlets (273901, -7.27 DPS) [crafted]; Mourning Handguards (279257, -7.46 DPS, sim-verified) [crafted]; Gloves of Unbound Thought (279485, -7.81 DPS) [raid] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 124.4 ranged_attack_power points (19.43 DPS) | yes | General's Chain Girdle (16572, -0.60 DPS) [pvp]; Girdle of Soothing Winds (278295, -1.25 DPS) [raid]; Belt of Endless Marches (278256, -2.45 DPS) [raid] |
| legs | Leggings of Borrowed Flesh (278436) | Hyjal Summit: Gharalis the Abyssal [raid] | 200.4 ranged_attack_power points (31.31 DPS) | yes | General's Chain Legguards (231574, -3.68 DPS) [pvp]; General's Chain Legplates (231567, -6.18 DPS) [vendor]; Outrider's Chain Leggings (22673, -6.28 DPS, sim-verified) [rep] |
| feet | Wildstalker's Greaves (273903) | Leatherworking [crafted] | 107.4 ranged_attack_power points (16.79 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Windreaver Greaves (13967, -0.58 DPS) [dungeon] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -2.40 DPS) [vendor]; Ring of Entropy (18543, -2.79 DPS) [world]; Naglering (11669, -14.84 DPS, sim-verified) [dungeon] |
| finger2 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.45 DPS) [vendor]; Ring of Entropy (18543, -0.84 DPS) [world]; Nighthunt Signet (278547, -1.65 DPS) [raid] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Second Wind (11819, -3.08 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, -2.06 DPS, sim-verified) [quest] |
| main_hand | Strataspike (278614) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackmaw Chopper (278669, -0.20 DPS) [raid]; High Warlord's War Staff (234549, -6.93 DPS) [pvp]; Shadowblade (2163, -8.98 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Polished Ironwood Crossbow (20599) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; Crystalstring Hornbow (278666, -5.34 DPS, sim-verified) [raid] |

No-known-source sample (15 of 2202, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60, raid preset (troll, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 1038.2. Weights run: 4.0s. Verify run: 56.9s. 2202 eligible items had no known source.

Race sweep: windshaper-skyborne 1048.2 ± 0.9, orc 1040.1 ± 0.9, troll 1038.2 ± 0.9, tauren 1027.0 ± 0.9 (dps); windshaper-skyborne beats the guide race troll by 10.0 (0.96%) ± 1.2, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.259 ± 0.026, crit=2.589 ± 0.053 per rating point (14 rating = 1%, 36.247 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=28.621 ± 1.837, intellect=1.225 ± 0.014, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 151.2 ranged_attack_power points (40.09 DPS) | yes | Warlord's Chain Helmet (16566, +0.00 DPS) [vendor]; Warlord's Chain Helm (231571, +0.00 DPS) [vendor]; Dragonstalker's Helm (16939, -6.81 DPS, sim-verified) [raid] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mark of Fordring (15411, -2.65 DPS) [quest]; Onyxia Tooth Pendant (18404, -3.50 DPS) [quest]; Scout's Medallion (19534, -6.19 DPS) [rep] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 124.2 ranged_attack_power points (32.94 DPS) | yes | Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, -7.23 DPS) [pvp]; Champion's Chain Shoulders (227069, -7.78 DPS) [pvp] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Black Baron (13340, -3.40 DPS) [dungeon]; Omenfur Pelt (278962, -6.11 DPS) [raid]; Shadow Prowler's Cloak (22269, -7.84 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 156.8 ranged_attack_power points (41.58 DPS) | yes | Warlord's Chain Chestpiece (16565, +0.00 DPS) [vendor]; Warlord's Chain Hauberk (231573, +0.00 DPS) [vendor]; Cuirass of the Broken Oath (278275, -14.17 DPS, sim-verified) [raid] |
| wrist | Bands of the Abyss (278435) | Hyjal Summit: Gharalis the Abyssal [raid] | 68.1 ranged_attack_power points (18.07 DPS) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19587, -1.65 DPS) [rep]; Beastmaster's Bindings (226885, -1.97 DPS) [quest] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Gloves (16571, -8.11 DPS) [vendor]; General's Chain Vices (231575, -8.11 DPS) [vendor]; Wildstalker's Gauntlets (273901, -12.11 DPS, sim-verified) [crafted] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 95.4 ranged_attack_power points (25.28 DPS) | yes | Belt of Endless Marches (278256, -0.22 DPS) [raid]; General's Chain Girdle (16572, -3.89 DPS) [pvp]; Belt of the Trickster (22325, -6.27 DPS) [dungeon] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Chain Legguards (231574, +0.00 DPS) [pvp]; General's Chain Legplates (231567, -2.11 DPS) [vendor]; Leggings of Borrowed Flesh (278436, -2.58 DPS, sim-verified) [raid] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 114.5 ranged_attack_power points (30.35 DPS) | yes | General's Chain Greaves (231570, -4.96 DPS) [vendor]; Foreststalker Treads (278480, -5.05 DPS, sim-verified) [raid]; General's Chain Sabatons (231564, -8.77 DPS) [pvp] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -7.92 DPS) [world]; Don Julio's Band (19325, -8.43 DPS) [rep]; Naglering (11669, -24.16 DPS, sim-verified) [dungeon] |
| finger2 | Ring of the Unliving (20624) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -4.32 DPS) [world]; Don Julio's Band (19325, -4.82 DPS) [rep]; Dragonslayer's Signet (18403, -4.96 DPS) [quest] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+15.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Strataspike (278614) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; Blackmaw Chopper (278669, -6.48 DPS) [raid]; Emerald Dragonfang (20578, -19.94 DPS, sim-verified) [world] |
| off_hand | - | - |  |  |  |
| ranged | Polished Ironwood Crossbow (20599) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; Hyper Deluxe Sniper Rifle Mk XVII (279273, -19.79 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 2202, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

