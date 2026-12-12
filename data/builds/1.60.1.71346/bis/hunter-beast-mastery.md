# Raid BiS: Beast Mastery

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 5420001505001251-0052350001400000-000000000000000000)

Set DPS (verified): 495.4. Weights run: 8.8s. Verify run: 94.7s. 2203 eligible items had no known source.

Race sweep: night-elf 495.4 ± 0.3, high-order-skyborne 493.4 ± 0.3, human 492.8 ± 0.3, dwarf 490.3 ± 0.3 (dps); the guide race night-elf is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.252 ± 0.032, crit=2.470 ± 0.067 per rating point (14 rating = 1%, 34.585 per %), hit=3.320 ± 0.153 per rating point (10 rating = 1%, 33.201 per %), melee_haste=17.960 ± 1.950, intellect=2.778 ± 0.041, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 208.4 ranged_attack_power points (29.21 DPS) | yes | Dragonstalker's Helm (16939, -2.61 DPS, sim-verified) [raid]; Field Marshal's Chain Helm (231580, -4.20 DPS) [pvp]; Field Marshal's Chain Greathelm (231562, -6.90 DPS) [vendor] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skywarden Pendant (278298, -2.39 DPS, sim-verified) [raid]; Seed of Unreason (278271, -2.80 DPS) [raid]; Pendant of Celerity (22340, -3.48 DPS) [dungeon] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 122.4 ranged_attack_power points (17.15 DPS) | yes | Field Marshal's Chain Spaulders (16468, +0.00 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Omenfur Pelt (278962, -0.93 DPS, sim-verified) [raid]; Puissant Cape (18541, -1.17 DPS) [world]; Cape of the Black Baron (13340, -1.79 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 188.1 ranged_attack_power points (26.36 DPS) | yes | Field Marshal's Chain Breastplate (16466, -1.35 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, -1.35 DPS) [vendor]; Scarletfang Vest (278935, -2.02 DPS) [raid] |
| wrist | Sky-Shorn Bracers (278473) | Hyjal Summit: Nythus the Dreambound [raid] | 78.9 ranged_attack_power points (11.05 DPS) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Beastmaster's Bindings (226885, -1.04 DPS) [quest]; Blacklight Bracer (19135, -1.14 DPS) [world] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Vaelorian's Clutches (278264, -3.52 DPS, sim-verified) [raid]; Marshal's Chain Vices (231578, -6.24 DPS) [vendor]; Wildstalker's Gauntlets (273901, -6.77 DPS) [crafted] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 116.9 ranged_attack_power points (16.39 DPS) | yes | Marshal's Chain Girdle (16464, -1.18 DPS) [pvp]; Belt of Endless Marches (278256, -1.42 DPS) [raid]; Marksman's Girdle (22232, -2.17 DPS) [dungeon] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 216.2 ranged_attack_power points (30.30 DPS) | yes | Marshal's Chain Legguards (231577, -5.28 DPS) [pvp]; Marshal's Chain Legplates (231558, -7.98 DPS) [vendor]; Leggings of Borrowed Flesh (278436, -8.54 DPS, sim-verified) [raid] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 112.6 ranged_attack_power points (15.78 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor]; Windreaver Greaves (13967, -0.89 DPS, sim-verified) [dungeon] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.55 DPS) [rep]; Cutthroat's Signet (272408, -1.97 DPS) [vendor]; Naglering (11669, -12.61 DPS, sim-verified) [dungeon] |
| finger2 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.86 DPS, sim-verified) [rep]; Cutthroat's Signet (272408, -1.87 DPS) [vendor]; Channeler's Ring (272406, -2.80 DPS) [vendor] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+8.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Second Wind (11819, -1.72 DPS, sim-verified) [dungeon] |
| main_hand | Blackmaw Chopper (278669) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Strataspike (278614, -1.35 DPS) [raid]; Grand Marshal's Polearm (234570, -4.09 DPS) [vendor]; Shadowblade (2163, -6.99 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Grand Marshal's Hand Cannon (234587, +0.00 DPS) [pvp] |

No-known-source sample (15 of 2203, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (night-elf, 5420001505001251-0052350001400000-000000000000000000)

Set DPS (verified): 1000.3. Weights run: 8.9s. Verify run: 99.8s. 2203 eligible items had no known source.

Race sweep: night-elf 1000.3 ± 0.6, high-order-skyborne 995.8 ± 0.6, human 994.2 ± 0.6, dwarf 983.7 ± 0.6 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.603 ± 0.053, crit=3.573 ± 0.115 per rating point (14 rating = 1%, 50.016 per %), hit=5.063 ± 0.235 per rating point (10 rating = 1%, 50.628 per %), melee_haste=not significant (4.415 ± 2.990), intellect=1.710 ± 0.033, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 190.7 ranged_attack_power points (31.57 DPS) | yes | Field Marshal's Chain Helm (231580, +0.00 DPS) [pvp]; Lieutenant Commander's Chain Helm (227066, -1.72 DPS) [pvp]; Dragonstalker's Helm (16939, -2.65 DPS) [raid] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skywarden Pendant (278298, -4.42 DPS, sim-verified) [raid]; Pendant of Celerity (22340, -6.49 DPS) [dungeon]; Seed of Unreason (278271, -6.60 DPS) [raid] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 147.3 ranged_attack_power points (24.39 DPS) | yes | Field Marshal's Chain Spaulders (16468, +0.00 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep] |
| back | Eskhandar's Pelt (18204) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, -1.66 DPS) [world]; Omenfur Pelt (278962, -1.73 DPS) [raid]; Phantom Commander Cloak (278259, -1.88 DPS) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 234.0 ranged_attack_power points (38.74 DPS) | yes | Field Marshal's Chain Breastplate (16466, -6.78 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, -6.78 DPS) [vendor]; Scarletfang Vest (278935, -12.42 DPS, sim-verified) [raid] |
| wrist | Bands of the Abyss (278435) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-verified (+10.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Blacklight Bracer (19135, -0.23 DPS) [world]; Slashclaw Bracers (13211, -10.41 DPS, sim-verified) [dungeon] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Vaelorian's Clutches (278264, -1.16 DPS) [raid]; Trueaim Gauntlets (13255, -2.92 DPS) [dungeon]; Gloves of Holy Might (867, -19.18 DPS, sim-verified) [world_drop] |
| waist | Marksman's Girdle (22232) | Blackrock Spire: Urok Doomhowl [dungeon] | 126.3 ranged_attack_power points (20.91 DPS) | yes | Sash of the Grand Hunt (22207, -1.88 DPS) [dungeon]; Ranger's Belt (272397, -2.63 DPS) [vendor]; Belt of Endless Marches (278256, -3.13 DPS) [raid] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 276.8 ranged_attack_power points (45.82 DPS) | yes | Leggings of Borrowed Flesh (278436, -13.11 DPS) [raid]; Sentinel's Leather Pants (237818, -13.15 DPS) [vendor]; Marshal's Chain Legguards (231577, -13.86 DPS) [pvp] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 136.5 ranged_attack_power points (22.60 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor]; Windreaver Greaves (13967, -11.31 DPS, sim-verified) [dungeon] |
| finger1 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -3.59 DPS) [vendor]; Loop of Lingering Echoes (278433, -3.82 DPS) [raid]; Naglering (11669, -14.81 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -2.25 DPS) [vendor]; Loop of Lingering Echoes (278433, -2.48 DPS) [raid]; Ring of the Unliving (20624, -6.45 DPS) [world] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+14.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| main_hand | Blackmaw Chopper (278669) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Polearm (234570, -1.52 DPS) [vendor]; Strataspike (278614, -5.08 DPS) [raid]; Emerald Dragonfang (20578, -18.02 DPS, sim-verified) [world] |
| off_hand | - | - |  |  |  |
| ranged | Polished Ironwood Crossbow (20599) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Crystalstring Hornbow (278666, -14.57 DPS, sim-verified) [raid] |

No-known-source sample (15 of 2203, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

## Horde

### Band 60 (orc, 5420001505001251-0052350001400000-000000000000000000)

Set DPS (verified): 491.3. Weights run: 8.8s. Verify run: 95.0s. 2202 eligible items had no known source.

Race sweep: orc 491.3 ± 0.3, windshaper-skyborne 488.4 ± 0.3, troll 485.7 ± 0.3, tauren 479.4 ± 0.3 (dps); the guide race orc is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.252 ± 0.032, crit=2.470 ± 0.067 per rating point (14 rating = 1%, 34.585 per %), hit=3.320 ± 0.153 per rating point (10 rating = 1%, 33.201 per %), melee_haste=17.960 ± 1.950, intellect=2.778 ± 0.041, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 208.4 ranged_attack_power points (29.21 DPS) | yes | Dragonstalker's Helm (16939, -4.02 DPS, sim-verified) [raid]; Warlord's Chain Helmet (16566, -4.20 DPS) [vendor]; Warlord's Chain Helm (231571, -4.20 DPS) [vendor] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skywarden Pendant (278298, -2.72 DPS, sim-verified) [raid]; Seed of Unreason (278271, -2.80 DPS) [raid]; Pendant of Celerity (22340, -3.48 DPS) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 122.4 ranged_attack_power points (17.15 DPS) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, +0.00 DPS) [pvp]; Darkspear Epaulets (272106, +0.00 DPS) [vendor] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Omenfur Pelt (278962, -0.90 DPS) [raid]; Puissant Cape (18541, -1.17 DPS) [world]; Cape of the Black Baron (13340, -1.79 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 188.1 ranged_attack_power points (26.36 DPS) | yes | Warlord's Chain Chestpiece (16565, -1.35 DPS) [vendor]; Warlord's Chain Hauberk (231573, -1.35 DPS) [vendor]; Scarletfang Vest (278935, -2.02 DPS) [raid] |
| wrist | Sky-Shorn Bracers (278473) | Hyjal Summit: Nythus the Dreambound [raid] | 78.9 ranged_attack_power points (11.05 DPS) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Beastmaster's Bindings (226885, -1.04 DPS) [quest]; Blacklight Bracer (19135, -1.14 DPS) [world] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Vaelorian's Clutches (278264, -3.50 DPS, sim-verified) [raid]; General's Chain Gloves (16571, -6.24 DPS) [vendor]; General's Chain Vices (231575, -6.24 DPS) [vendor] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 116.9 ranged_attack_power points (16.39 DPS) | yes | General's Chain Girdle (16572, -1.18 DPS) [pvp]; Belt of Endless Marches (278256, -1.42 DPS) [raid]; Marksman's Girdle (22232, -2.17 DPS) [dungeon] |
| legs | Leggings of Borrowed Flesh (278436) | Hyjal Summit: Gharalis the Abyssal [raid] | 193.7 ranged_attack_power points (27.15 DPS) | yes | Outrider's Chain Leggings (22673, -2.11 DPS, sim-verified) [rep]; General's Chain Legguards (231574, -2.14 DPS) [pvp]; General's Chain Legplates (231567, -4.84 DPS) [vendor] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 112.6 ranged_attack_power points (15.78 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Windreaver Greaves (13967, -1.14 DPS, sim-verified) [dungeon] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.55 DPS) [rep]; Cutthroat's Signet (272408, -1.97 DPS) [vendor]; Naglering (11669, -12.66 DPS, sim-verified) [dungeon] |
| finger2 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.50 DPS, sim-verified) [rep]; Cutthroat's Signet (272408, -1.87 DPS) [vendor]; Channeler's Ring (272406, -2.80 DPS) [vendor] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; Behemoth Bones (280065, -0.45 DPS) [dungeon]; Smolderweb's Eye (13213, -0.57 DPS) [dungeon] |
| main_hand | Blackmaw Chopper (278669) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Strataspike (278614, -1.35 DPS) [raid]; High Warlord's Pig Poker (234548, -4.09 DPS) [vendor]; Shadowblade (2163, -8.26 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; High Warlord's Street Sweeper (234561, +0.00 DPS) [pvp] |

No-known-source sample (15 of 2202, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60, raid preset (orc, 5420001505001251-0052350001400000-000000000000000000)

Set DPS (verified): 984.4. Weights run: 8.9s. Verify run: 103.0s. 2202 eligible items had no known source.

Race sweep: orc 984.4 ± 0.6, windshaper-skyborne 980.9 ± 0.5, troll 975.5 ± 0.6, tauren 964.0 ± 0.5 (dps); the guide race orc is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.603 ± 0.053, crit=3.573 ± 0.115 per rating point (14 rating = 1%, 50.016 per %), hit=5.063 ± 0.235 per rating point (10 rating = 1%, 50.628 per %), melee_haste=not significant (4.415 ± 2.990), intellect=1.710 ± 0.033, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 190.7 ranged_attack_power points (31.57 DPS) | yes | Warlord's Chain Helmet (16566, +0.00 DPS) [vendor]; Dragonstalker's Helm (16939, +0.00 DPS) [raid]; Warlord's Chain Helm (231571, +0.00 DPS) [vendor] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skywarden Pendant (278298, -4.00 DPS, sim-verified) [raid]; Pendant of Celerity (22340, -6.49 DPS) [dungeon]; Seed of Unreason (278271, -6.60 DPS) [raid] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 147.3 ranged_attack_power points (24.39 DPS) | yes | Warlord's Chain Shoulders (231572, +0.00 DPS) [pvp]; Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Pauldrons (231565, -0.78 DPS) [vendor] |
| back | Eskhandar's Pelt (18204) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, -1.66 DPS) [world]; Omenfur Pelt (278962, -1.73 DPS) [raid]; Phantom Commander Cloak (278259, -1.88 DPS) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 234.0 ranged_attack_power points (38.74 DPS) | yes | Warlord's Chain Chestpiece (16565, -6.78 DPS) [vendor]; Warlord's Chain Hauberk (231573, -6.78 DPS) [vendor]; Scarletfang Vest (278935, -11.77 DPS, sim-verified) [raid] |
| wrist | Bands of the Abyss (278435) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-verified (+10.4 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Blacklight Bracer (19135, -0.23 DPS) [world]; Slashclaw Bracers (13211, -10.39 DPS, sim-verified) [dungeon] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Vaelorian's Clutches (278264, -1.16 DPS) [raid]; Trueaim Gauntlets (13255, -2.92 DPS) [dungeon]; Gloves of Holy Might (867, -18.70 DPS, sim-verified) [world_drop] |
| waist | Marksman's Girdle (22232) | Blackrock Spire: Urok Doomhowl [dungeon] | 126.3 ranged_attack_power points (20.91 DPS) | yes | Ranger's Belt (272397, -2.63 DPS) [vendor]; Sash of the Grand Hunt (22207, -2.88 DPS, sim-verified) [dungeon]; Belt of Endless Marches (278256, -3.13 DPS) [raid] |
| legs | Leggings of Borrowed Flesh (278436) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-verified (+2.0 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Chain Legguards (231574, -0.76 DPS) [pvp]; Outrider's Chain Leggings (22673, -2.00 DPS, sim-verified) [rep]; Legionnaire's Chain Legguards (227073, -4.91 DPS) [pvp] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 136.5 ranged_attack_power points (22.60 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Windreaver Greaves (13967, -10.66 DPS, sim-verified) [dungeon] |
| finger1 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -3.59 DPS) [vendor]; Loop of Lingering Echoes (278433, -3.82 DPS) [raid]; Naglering (11669, -14.17 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -2.25 DPS) [vendor]; Loop of Lingering Echoes (278433, -2.48 DPS) [raid]; Ring of the Unliving (20624, -6.45 DPS) [world] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+14.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| main_hand | Blackmaw Chopper (278669) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pig Poker (234548, -1.52 DPS) [vendor]; Strataspike (278614, -5.08 DPS) [raid]; Shadowblade (2163, -14.90 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; High Warlord's Street Sweeper (234561, +0.00 DPS) [pvp] |

No-known-source sample (15 of 2202, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

