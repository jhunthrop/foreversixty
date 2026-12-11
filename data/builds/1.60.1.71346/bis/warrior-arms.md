# Raid BiS: Arms

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 30303213132215201-050500050120000000-100000000000000000)

Set DPS (verified): 351.3. Weights run: 5.9s. Verify run: 115.1s. 2591 eligible items had no known source.

Race sweep: high-order-skyborne 351.9 ± 0.4, night-elf 351.3 ± 0.4, human 350.1 ± 0.4, gnome 348.9 ± 0.4, dwarf 346.3 ± 0.4 (dps); high-order-skyborne beats the guide race night-elf by 0.6 (0.17%) ± 0.5, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.000 ± 0.003, agility=2.056 ± 0.118, crit=2.938 ± 0.168 per rating point (14 rating = 1%, 41.129 per %), hit=3.451 ± 0.421 per rating point (10 rating = 1%, 34.508 per %), melee_haste=31.767 ± 4.256

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 187.3 attack_power points (17.62 DPS) | yes | Lieutenant Commander's Plate Helm (23314, -6.55 DPS) [vendor]; Moon Guard Warhelm (278524, -8.44 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Seed of Unreason (278271, -1.21 DPS) [raid]; Mark of Fordring (15411, -2.15 DPS) [quest]; Riptide Pendant (278933, -2.15 DPS) [raid] |
| shoulder | Thundercrest Pauldrons (278297) | Hyjal Summit: Sylvestris Dusksong [raid] | 103.1 attack_power points (9.70 DPS) | yes | Field Marshal's Plate Shoulderguards (231537, +0.00 DPS) [pvp]; Theramore Epaulets (271956, -0.60 DPS) [rep]; Theramore Pauldrons (271955, -3.76 DPS, sim-verified) [rep] |
| back | Cloak of the Unerring (278412) | Hyjal Summit: Tracker Stillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, -0.41 DPS) [world]; Howler's Furs (272414, -1.54 DPS) [vendor]; Eskhandar's Pelt (18204, -1.80 DPS, sim-verified) [raid] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Scarletfang Vest (278935, -0.68 DPS) [raid]; Breastplate of Bloodthirst (12757, -1.51 DPS) [quest]; Dawn Armor (252483, -6.23 DPS, sim-verified) [crafted] |
| wrist | Battleborn Armbraces (12936) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 75.6 attack_power points (7.12 DPS) | yes | Bearclaw Bracers (278322, -0.80 DPS) [raid]; Forest Stalker's Bracers (19587, -1.37 DPS) [rep]; Vambraces of the Sadist (13400, -1.93 DPS) [dungeon] |
| hands | Grips of Fading Life (278239) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Vaelorian's Clutches (278264, -0.91 DPS) [raid]; Trueaim Gauntlets (13255, -0.96 DPS) [dungeon]; Gloves of Holy Might (867, -4.79 DPS, sim-verified) [world_drop] |
| waist | Shattering Star Girdle (278303) | Hyjal Summit: Anara Chillwind [raid] | 90.4 attack_power points (8.50 DPS) | yes | Valiant's Waistguard (272403, -1.23 DPS) [vendor]; Warbelt of the Wildlord (279497, -1.29 DPS) [raid]; Marksman's Girdle (22232, -3.94 DPS, sim-verified) [dungeon] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sentinel's Plate Legguards (237825, -1.69 DPS) [vendor]; Marshal's Plate Legguards (231540, -3.01 DPS) [pvp]; Sentinel's Leather Pants (237818, -4.79 DPS) [vendor] |
| feet | Greaves of Glory (273947) | Blacksmithing [crafted] | sim-verified (+1.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Plate Boots (231539, +0.00 DPS) [pvp]; Foreststalker Treads (278480, -0.47 DPS) [raid]; Pulsewalker Boots (278919, -1.23 DPS, sim-verified) [raid] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -1.05 DPS) [raid]; Ring of Last Light (278311, -1.74 DPS) [raid]; Naglering (11669, -9.94 DPS, sim-verified) [dungeon] |
| finger2 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Last Light (278311, -0.56 DPS) [raid]; Cutthroat's Signet (272408, -1.30 DPS) [vendor]; Gloomrunner's Ring (278426, -5.78 DPS, sim-verified) [raid] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+6.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| main_hand | Typhoon (18542) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Claymore (234565, +0.00 DPS) [pvp]; Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Blackblade of Shahram (12592, -7.62 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -0.38 DPS) [raid]; Blackcrow (12651, -1.06 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -1.27 DPS) [world_drop] |

No-known-source sample (15 of 2591, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4110 Master Hunter's Bow

### Band 60, raid preset (night-elf, 30303213132215201-050500050120000000-100000000000000000)

Set DPS (verified): 981.1. Weights run: 5.1s. Verify run: 119.4s. 2591 eligible items had no known source.

Race sweep: high-order-skyborne 984.0 ± 1.1, night-elf 981.1 ± 1.1, human 979.0 ± 1.1, gnome 977.3 ± 1.1, dwarf 970.2 ± 1.1 (dps); high-order-skyborne beats the guide race night-elf by 3.0 (0.30%) ± 1.5, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.200 ± 0.004, agility=2.181 ± 0.135, crit=2.886 ± 0.188 per rating point (14 rating = 1%, 40.401 per %), hit=6.261 ± 0.531 per rating point (10 rating = 1%, 62.605 per %), melee_haste=36.486 ± 5.287

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 245.6 attack_power points (48.04 DPS) | yes | Stalwart Helm (250599, -18.39 DPS) [crafted]; Mask of the Unforgiven (13404, -18.73 DPS, sim-verified) [dungeon]; Lieutenant Commander's Plate Helm (23314, -18.86 DPS) [vendor] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skywarden Pendant (278298, -5.68 DPS, sim-verified) [raid]; Beads of Ogre Might (22150, -6.19 DPS) [quest]; Pendant of Celerity (22340, -6.62 DPS) [dungeon] |
| shoulder | Shoulders of Glory (273946) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Truestrike Shoulders (12927, +0.00 DPS) [dungeon]; Field Marshal's Plate Shoulderguards (231537, +0.00 DPS) [pvp]; Thundercrest Pauldrons (278297, -8.02 DPS, sim-verified) [raid] |
| back | Cloak of the Unerring (278412) | Hyjal Summit: Tracker Stillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eskhandar's Pelt (18204, -1.54 DPS) [raid]; Puissant Cape (18541, -1.62 DPS) [world]; Howler's Furs (272414, -3.96 DPS) [vendor] |
| chest | Savage Gladiator Chain (11726) | Blackrock Depths: Gorosh the Dervish [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Breastplate of Bloodthirst (12757, +0.00 DPS) [quest]; Dawn Armor (252483, +0.00 DPS) [crafted]; Scarletfang Vest (278935, +0.00 DPS) [raid] |
| wrist | Battleborn Armbraces (12936) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 103.0 attack_power points (20.15 DPS) | yes | Spike Crested Bracers (280061, -5.21 DPS) [dungeon]; Slashclaw Bracers (13211, -5.65 DPS, sim-verified) [dungeon]; Blackmist Armguards (12966, -5.75 DPS) [dungeon] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; Grips of Fading Life (278239, +0.00 DPS) [raid]; Vaelorian's Clutches (278264, -16.71 DPS, sim-verified) [raid] |
| waist | Shattering Star Girdle (278303) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Girdle of the Drowned (278424, -1.78 DPS) [raid]; Sash of the Grand Hunt (22207, -2.27 DPS) [dungeon]; Marksman's Girdle (22232, -7.93 DPS, sim-verified) [dungeon] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sentinel's Plate Legguards (237825, -3.31 DPS) [vendor]; Marshal's Plate Legguards (231540, -6.33 DPS) [pvp] |
| feet | Greaves of Glory (273947) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Plate Boots (231539, +0.00 DPS) [pvp]; Summitrider Footpads (278274, +0.00 DPS) [raid]; Savage Gladiator Greaves (11731, -20.07 DPS, sim-verified) [dungeon] |
| finger1 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -5.70 DPS) [vendor]; Blackstone Ring (17713, -7.76 DPS) [dungeon]; Naglering (11669, -11.44 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -6.11 DPS, sim-verified) [vendor]; Blackstone Ring (17713, -6.73 DPS) [dungeon]; Loop of Lingering Echoes (278433, -7.94 DPS) [raid] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; Heart of Wyrmthalak (22321, -11.68 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; Heart of Wyrmthalak (22321, -14.26 DPS, sim-verified) [dungeon] |
| main_hand | Blackblade of Shahram (12592) | Blackrock Spire: General Drakkisath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Claymore (234565, +0.00 DPS) [pvp]; Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Runeblade of Baron Rivendare (13505, -15.16 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -0.78 DPS) [raid]; Blackcrow (12651, -2.68 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -8.05 DPS) [world_drop] |

No-known-source sample (15 of 2591, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4110 Master Hunter's Bow

## Horde

### Band 60 (undead, 30303213132215201-050500050120000000-100000000000000000)

Set DPS (verified): 351.0. Weights run: 5.9s. Verify run: 120.3s. 2581 eligible items had no known source.

Race sweep: undead 351.0 ± 0.4, windshaper-skyborne 348.7 ± 0.4, troll 347.0 ± 0.4, orc 346.1 ± 0.4, tauren 343.9 ± 0.4 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.000 ± 0.003, agility=2.056 ± 0.118, crit=2.938 ± 0.168 per rating point (14 rating = 1%, 41.129 per %), hit=3.451 ± 0.421 per rating point (10 rating = 1%, 34.508 per %), melee_haste=31.767 ± 4.256

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 187.3 attack_power points (17.62 DPS) | yes | Champion's Plate Helm (227043, -6.55 DPS) [pvp]; Moon Guard Warhelm (278524, -7.04 DPS, sim-verified) [raid]; Fury Visor (20521, -7.12 DPS) [quest] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Seed of Unreason (278271, -1.21 DPS) [raid]; Mark of Fordring (15411, -2.15 DPS) [quest]; Riptide Pendant (278933, -2.15 DPS) [raid] |
| shoulder | Thundercrest Pauldrons (278297) | Hyjal Summit: Sylvestris Dusksong [raid] | 103.1 attack_power points (9.70 DPS) | yes | Warlord's Plate Shoulders (231534, +0.00 DPS) [pvp]; Darkspear Pauldrons (272105, -0.60 DPS) [vendor]; Darkspear Epaulets (272106, -0.60 DPS) [vendor] |
| back | Cloak of the Unerring (278412) | Hyjal Summit: Tracker Stillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eskhandar's Pelt (18204, -0.31 DPS) [raid]; Puissant Cape (18541, -0.41 DPS) [world]; Howler's Furs (272414, -1.54 DPS) [vendor] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Scarletfang Vest (278935, -0.68 DPS) [raid]; Breastplate of Bloodthirst (12757, -1.51 DPS) [quest]; Dawn Armor (252483, -3.83 DPS, sim-verified) [crafted] |
| wrist | Bearclaw Bracers (278322) | Hyjal Summit: Elder Minderel [raid] | sim-verified (+1.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Forest Stalker's Bracers (19587, -0.57 DPS) [rep]; Vambraces of the Sadist (13400, -1.13 DPS) [dungeon]; Battleborn Armbraces (12936, -1.17 DPS, sim-verified) [dungeon] |
| hands | Grips of Fading Life (278239) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Holy Might (867, -0.75 DPS, sim-verified) [world_drop]; Vaelorian's Clutches (278264, -0.91 DPS) [raid]; Trueaim Gauntlets (13255, -0.96 DPS) [dungeon] |
| waist | Shattering Star Girdle (278303) | Hyjal Summit: Anara Chillwind [raid] | 90.4 attack_power points (8.50 DPS) | yes | Valiant's Waistguard (272403, -1.23 DPS) [vendor]; Warbelt of the Wildlord (279497, -1.29 DPS) [raid]; Marksman's Girdle (22232, -3.76 DPS, sim-verified) [dungeon] |
| legs | Outrider's Plate Legguards (22651) | Warsong Outriders [rep] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Plate Leggings (231533, +0.00 DPS) [pvp]; Dark Heart Pants (20627, -0.13 DPS) [world]; Outrider's Chain Leggings (22673, -1.37 DPS, sim-verified) [rep] |
| feet | Greaves of Glory (273947) | Blacksmithing [crafted] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Plate Boots (231531, +0.00 DPS) [pvp]; Foreststalker Treads (278480, -0.47 DPS) [raid]; Pulsewalker Boots (278919, -1.36 DPS, sim-verified) [raid] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -1.05 DPS) [raid]; Ring of Last Light (278311, -1.74 DPS) [raid]; Naglering (11669, -6.63 DPS, sim-verified) [dungeon] |
| finger2 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Last Light (278311, -0.56 DPS) [raid]; Cutthroat's Signet (272408, -1.30 DPS) [vendor]; Gloomrunner's Ring (278426, -3.51 DPS, sim-verified) [raid] |
| trinket1 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| trinket2 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, -0.69 DPS, sim-verified) [raid] |
| main_hand | Typhoon (18542) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Greatsword (234542, +0.00 DPS) [pvp]; High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; Blackblade of Shahram (12592, -5.94 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -0.38 DPS) [raid]; Blackcrow (12651, -1.06 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -1.27 DPS) [world_drop] |

No-known-source sample (15 of 2581, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (undead, 30303213132215201-050500050120000000-100000000000000000)

Set DPS (verified): 975.6. Weights run: 5.1s. Verify run: 120.6s. 2581 eligible items had no known source.

Race sweep: undead 975.6 ± 1.1, windshaper-skyborne 974.1 ± 1.1, orc 971.7 ± 1.1, troll 968.9 ± 1.1, tauren 962.6 ± 1.1 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.200 ± 0.004, agility=2.181 ± 0.135, crit=2.886 ± 0.188 per rating point (14 rating = 1%, 40.401 per %), hit=6.261 ± 0.531 per rating point (10 rating = 1%, 62.605 per %), melee_haste=36.486 ± 5.287

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 245.6 attack_power points (48.04 DPS) | yes | Stalwart Helm (250599, -18.39 DPS) [crafted]; Champion's Plate Helm (227043, -18.86 DPS) [pvp]; Mask of the Unforgiven (13404, -19.03 DPS, sim-verified) [dungeon] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Beads of Ogre Might (22150, -6.19 DPS) [quest]; Pendant of Celerity (22340, -6.62 DPS) [dungeon]; Skywarden Pendant (278298, -6.85 DPS, sim-verified) [raid] |
| shoulder | Thundercrest Pauldrons (278297) | Hyjal Summit: Sylvestris Dusksong [raid] | 137.2 attack_power points (26.84 DPS) | yes | Warlord's Plate Shoulders (231534, -0.02 DPS) [pvp]; Wyrmhide Spaulders (12082, -6.12 DPS) [quest]; Truestrike Shoulders (12927, -14.34 DPS, sim-verified) [dungeon] |
| back | Cloak of the Unerring (278412) | Hyjal Summit: Tracker Stillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, -1.62 DPS) [world]; Howler's Furs (272414, -3.96 DPS) [vendor]; Eskhandar's Pelt (18204, -5.07 DPS, sim-verified) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Breastplate of Bloodthirst (12757, -4.00 DPS) [quest]; Timbermaw Tunic (252484, -6.15 DPS) [crafted]; Scarletfang Vest (278935, -10.33 DPS, sim-verified) [raid] |
| wrist | Battleborn Armbraces (12936) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 103.0 attack_power points (20.15 DPS) | yes | Spike Crested Bracers (280061, -5.21 DPS) [dungeon]; Blackmist Armguards (12966, -5.75 DPS) [dungeon]; Slashclaw Bracers (13211, -5.88 DPS, sim-verified) [dungeon] |
| hands | Gauntlets of Glory (273945) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; Vaelorian's Clutches (278264, +0.00 DPS) [raid]; Gloves of Holy Might (867, -16.27 DPS, sim-verified) [world_drop] |
| waist | Shattering Star Girdle (278303) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Girdle of the Drowned (278424, -1.78 DPS) [raid]; Sash of the Grand Hunt (22207, -2.27 DPS) [dungeon]; Marksman's Girdle (22232, -9.44 DPS, sim-verified) [dungeon] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Plate Leggings (231533, +0.00 DPS) [pvp]; Outrider's Plate Legguards (22651, -2.88 DPS) [rep]; Legplates of Glory (273944, -8.19 DPS) [crafted] |
| feet | Greaves of Glory (273947) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Plate Boots (231531, +0.00 DPS) [pvp]; Summitrider Footpads (278274, +0.00 DPS) [raid]; Windreaver Greaves (13967, -20.75 DPS, sim-verified) [dungeon] |
| finger1 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -5.70 DPS) [vendor]; Naglering (11669, -7.27 DPS, sim-verified) [dungeon]; Blackstone Ring (17713, -7.76 DPS) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -6.73 DPS) [dungeon]; Cutthroat's Signet (272408, -7.53 DPS, sim-verified) [vendor]; Loop of Lingering Echoes (278433, -7.94 DPS) [raid] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-verified (+16.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Blackblade of Shahram (12592) | Blackrock Spire: General Drakkisath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Greatsword (234542, +0.00 DPS) [pvp]; High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; Runeblade of Baron Rivendare (13505, -11.00 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -0.78 DPS) [raid]; Blackcrow (12651, -2.68 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -8.05 DPS) [world_drop] |

No-known-source sample (15 of 2581, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

