# Raid BiS: Enhancement

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (dwarf, 0535001000000000-054030310051202051-0500000000000000)

Set DPS (verified): 326.9. Weights run: 5.1s. Verify run: 60.9s. 2260 eligible items had no known source.

Race sweep: dwarf 326.9 ± 0.5 (dps); the guide race dwarf is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.000 ± 0.004, agility=1.036 ± 0.059, crit=1.980 ± 0.092 per rating point (14 rating = 1%, 27.716 per %), hit=1.226 ± 0.129 per rating point (10 rating = 1%, 12.257 per %), melee_haste=12.152 ± 1.718, intellect=3.521 ± 0.075, spell_power=1.016 ± 0.002

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 183.3 attack_power points (18.99 DPS) | yes | Tempestwing Circlet (278280, -4.35 DPS, sim-verified) [raid]; Hood of Twisted Renewal (278247, -5.59 DPS) [raid]; Cap of the Scarlet Savant (12752, -5.95 DPS) [quest] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jeweled Amulet of Cainwyn (1443, -0.89 DPS) [world_drop]; Seed of Unreason (278271, -1.49 DPS) [raid]; Shockseed Amulet (278546, -1.57 DPS) [raid] |
| shoulder | Auroral Epaulets (278607) | The Barrow Deeps: Chillhowl [raid] | 112.6 attack_power points (11.67 DPS) | yes | Theramore Shoulderpads (271953, -0.55 DPS) [rep]; Theramore Shoulders (271954, -0.55 DPS) [rep]; Theramore Shoulderguards (272957, -2.79 DPS, sim-verified) [rep] |
| back | Shroud of Bygone Thrones (278514) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sapphiron Drape (17078, -0.34 DPS) [raid]; Astral Veil (278539, -0.53 DPS) [raid]; Royal Tribunal Cloak (13376, -1.11 DPS) [dungeon] |
| chest | Starshaper Vestments (278307) | Hyjal Summit: Anara Chillwind [raid] | 155.2 attack_power points (16.08 DPS) | yes | Breastplate of the Drowned Moon (278931, -3.41 DPS) [raid]; Onyxia Scale Breastplate (15141, -4.15 DPS, sim-verified) [crafted]; Timbermaw Tunic (252484, -4.43 DPS) [crafted] |
| wrist | Vambraces of Echoing Stone (279494) | The Barrow Deeps: Amethrax [raid] | 86.2 attack_power points (8.93 DPS) | yes | Blacklight Bracer (19135, -1.32 DPS) [world]; Tranquil Wristguards (279256, -1.97 DPS) [crafted]; Windtalker's Wristguards (19582, -2.08 DPS) [rep] |
| hands | Gloves of Unbound Thought (279485) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Theramore Handwraps (271945, -1.49 DPS) [rep]; Longwatch Handguards (278205, -1.67 DPS) [raid]; Gloves of Holy Might (867, -4.79 DPS, sim-verified) [world_drop] |
| waist | Girdle of Soothing Winds (278295) | Hyjal Summit: Sylvestris Dusksong [raid] | 117.3 attack_power points (12.15 DPS) | yes | Flayed Doomguard Belt (19134, -1.24 DPS) [world]; Belt of Faded Steps (278416, -1.27 DPS) [raid]; Warbelt of the Wildlord (279497, -1.61 DPS) [raid] |
| legs | Miststalker Leggings (278414) | Hyjal Summit: Old Gloomlurker [raid] | 155.9 attack_power points (16.15 DPS) | yes | Legguards of Bitter Cold (278611, -1.69 DPS) [raid]; Leggings of Borrowed Flesh (278436, -2.29 DPS) [raid]; Sentinel's Lizardhide Pants (22750, -2.82 DPS, sim-verified) [rep] |
| feet | Phasewalkers (278301) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Malignant Footguards (20629, +0.00 DPS) [world]; Spiritcaller Treads (273935, -0.50 DPS) [crafted]; Mendicant's Slippers (20631, -0.76 DPS) [world] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragonslayer's Signet (18403, -1.90 DPS) [quest]; Ring of Entropy (18543, -1.91 DPS) [world]; Naglering (11669, -9.74 DPS, sim-verified) [dungeon] |
| finger2 | Nighthunt Signet (278547) | Hyjal Summit: Sylvestris Dusksong [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragonslayer's Signet (18403, -0.22 DPS) [quest]; Ring of Entropy (18543, -0.23 DPS) [world]; Mindtear Band (20632, -0.46 DPS) [world] |
| trinket1 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-verified (+11.6 DPS vs the runner-up, not corroborated against the finished set) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Prism of Duality (278304, -9.15 DPS, sim-verified) [raid] |
| main_hand | Blackmaw Chopper (278669) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Sunderer (234566, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Sorlandris, Branch of a Thousand Shapes (278477, -13.07 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Rage (22395, +0.00 DPS) [dungeon] |

No-known-source sample (15 of 2260, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

### Band 60, raid preset (dwarf, 0535001000000000-054030310051202051-0500000000000000)

Set DPS (verified): 934.8. Weights run: 4.3s. Verify run: 60.4s. 2260 eligible items had no known source.

Race sweep: dwarf 934.8 ± 1.2 (dps); the guide race dwarf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.200 ± 0.005, agility=1.548 ± 0.061, crit=2.520 ± 0.086 per rating point (14 rating = 1%, 35.287 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=21.876 ± 2.204, intellect=1.646 ± 0.013, spell_power=0.881 ± 0.001

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 130.3 attack_power points (28.87 DPS) | yes | Moon Guard Warhelm (278524, -4.30 DPS) [raid]; Tempestwing Circlet (278280, -5.54 DPS) [raid]; Hood of Twisted Renewal (278247, -5.58 DPS) [raid] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Riptide Pendant (278933, -1.64 DPS) [raid]; Mark of Fordring (15411, -2.21 DPS) [quest]; Shockseed Amulet (278546, -4.33 DPS) [raid] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 77.1 attack_power points (17.07 DPS) | yes | Theramore Epaulets (271956, +0.00 DPS) [rep]; Twin Fang Mantle (278660, -0.46 DPS) [raid]; Mantle of the Timbermaw (19050, -1.20 DPS) [crafted] |
| back | Shroud of Bygone Thrones (278514) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sapphiron Drape (17078, -2.10 DPS) [raid]; Drape of the Black Thorn (278215, -2.22 DPS) [raid]; Cloak of Flames (3475, -8.95 DPS, sim-verified) [world_drop] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 135.7 attack_power points (30.06 DPS) | yes | Onyxia Scale Breastplate (15141, -4.69 DPS) [crafted]; Vest of the Lightless Sky (278509, -4.87 DPS) [raid]; Savage Gladiator Chain (11726, -5.75 DPS) [dungeon] |
| wrist | Vambraces of Echoing Stone (279494) | The Barrow Deeps: Amethrax [raid] | 69.1 attack_power points (15.31 DPS) | yes | Blacklight Bracer (19135, -2.76 DPS) [world]; Forest Stalker's Bracers (19587, -3.44 DPS) [rep]; Tranquil Wristguards (279256, -3.87 DPS) [crafted] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Starbreaker Gauntlets (278496, -2.79 DPS) [raid]; Gemcutter's Grips (278918, -3.76 DPS) [raid]; Gloves of Holy Might (867, -5.29 DPS, sim-verified) [world_drop] |
| waist | Warbelt of the Wildlord (279497) | The Barrow Deeps: Elder Tangleclaw [raid] | 96.9 attack_power points (21.45 DPS) | yes | Belt of Faded Steps (278416, -1.71 DPS) [raid]; Girdle of Soothing Winds (278295, -3.91 DPS) [raid]; Flayed Doomguard Belt (19134, -4.34 DPS) [world] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 124.7 attack_power points (27.63 DPS) | yes | Dark Heart Pants (20627, -1.37 DPS) [world]; Leggings of Borrowed Flesh (278436, -1.53 DPS) [raid]; Legguards of Bitter Cold (278611, -6.90 DPS, sim-verified) [raid] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 72.4 attack_power points (16.04 DPS) | yes | Malignant Footguards (20629, -0.80 DPS) [world]; Grovewalker Treads (278211, -1.88 DPS) [raid]; Foreststalker Treads (278480, -2.06 DPS) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mindtear Band (20632, -4.41 DPS) [world]; Dragonslayer's Signet (18403, -5.51 DPS) [quest]; Naglering (11669, -18.55 DPS, sim-verified) [dungeon] |
| finger2 | Ring of Last Light (278311) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mindtear Band (20632, -0.83 DPS) [world]; Dragonslayer's Signet (18403, -1.93 DPS) [quest]; Nighthunt Signet (278547, -2.11 DPS) [raid] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-verified (+7.2 DPS vs the runner-up, not corroborated against the finished set) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of the Beast (13968, +0.00 DPS) [quest]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Blackmaw Chopper (278669) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Sunderer (234566, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Sorlandris, Branch of a Thousand Shapes (278477, -25.32 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Totem of Rage (22395) | Blackrock Depths: Magmus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of the Storm (23199, +0.00 DPS) [world_drop] |

No-known-source sample (15 of 2260, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

## Horde

### Band 60 (orc, 0535001000000000-054030310051202051-0500000000000000)

Set DPS (verified): 327.9. Weights run: 5.1s. Verify run: 64.2s. 2211 eligible items had no known source.

Race sweep: windshaper-skyborne 330.4 ± 0.5, troll 328.0 ± 0.4, orc 327.9 ± 0.4, tauren 325.5 ± 0.4 (dps); windshaper-skyborne beats the guide race orc by 2.4 (0.74%) ± 0.6, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.000 ± 0.005, agility=1.733 ± 0.079, crit=2.799 ± 0.117 per rating point (14 rating = 1%, 39.187 per %), hit=4.188 ± 0.233 per rating point (10 rating = 1%, 41.877 per %), melee_haste=19.721 ± 1.977, intellect=4.319 ± 0.118, spell_power=0.773 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 239.7 attack_power points (18.50 DPS) | yes | Tempestwing Circlet (278280, -3.14 DPS, sim-verified) [raid]; Warlord's Mail Headguard (231657, -4.65 DPS) [vendor]; Hood of Twisted Renewal (278247, -5.45 DPS) [raid] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | sim-verified (+3.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Star of Mystaria (12103, -0.45 DPS) [dungeon]; Nacreous Shell Necklace (22403, -0.55 DPS) [dungeon]; Onyxia Tooth Pendant (18404, -3.48 DPS, sim-verified) [quest] |
| shoulder | Auroral Epaulets (278607) | The Barrow Deeps: Chillhowl [raid] | sim-verified (+1.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Warlord's Mail Pauldrons (231654, +0.00 DPS) [vendor]; Soulstealer Mantle (13374, -1.22 DPS) [dungeon]; Pauldrons of the Hollow God (278431, -1.48 DPS, sim-verified) [raid] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -1.11 DPS) [vendor]; Shroud of Bygone Thrones (278514, -1.13 DPS) [raid]; Cloak of the Unerring (278412, -1.48 DPS) [raid] |
| chest | Starshaper Vestments (278307) | Hyjal Summit: Anara Chillwind [raid] | 187.0 attack_power points (14.43 DPS) | yes | Warlord's Mail Hauberk (231653, -0.45 DPS) [vendor]; Cuirass of the Broken Oath (278275, -2.60 DPS) [raid]; Onyxia Scale Breastplate (15141, -2.67 DPS, sim-verified) [crafted] |
| wrist | Vambraces of Echoing Stone (279494) | The Barrow Deeps: Amethrax [raid] | 103.4 attack_power points (7.98 DPS) | yes | Blacklight Bracer (19135, -0.62 DPS) [world]; Dreamsap Wristguards (278542, -0.70 DPS) [raid]; Sky-Shorn Bracers (278473, -2.11 DPS) [raid] |
| hands | Gloves of Unbound Thought (279485) | Hyjal Summit: Ancient of Decay [raid] | sim-verified (+2.8 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Mail Vices (231655, -0.17 DPS) [vendor]; Trueaim Gauntlets (13255, -1.20 DPS) [dungeon]; Longwatch Handguards (278205, -2.76 DPS, sim-verified) [raid] |
| waist | Girdle of Soothing Winds (278295) | Hyjal Summit: Sylvestris Dusksong [raid] | 146.7 attack_power points (11.32 DPS) | yes | Flayed Doomguard Belt (19134, -1.46 DPS) [world]; Belt of Faded Steps (278416, -1.47 DPS) [raid]; Clutch of Andros (13956, -1.76 DPS) [dungeon] |
| legs | Miststalker Leggings (278414) | Hyjal Summit: Old Gloomlurker [raid] | sim-verified (+4.6 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Mail Legguards (231658, +0.00 DPS) [vendor]; Outrider's Lizardhide Pants (22741, -1.12 DPS) [rep]; Leggings of Borrowed Flesh (278436, -4.56 DPS, sim-verified) [raid] |
| feet | Kayser's Boots of Precision (22231) | Blackrock Spire: War Master Voone [dungeon] | sim-verified (+2.0 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Mail Greaves (231656, +0.00 DPS) [vendor]; Bloodmail Boots (14616, -0.45 DPS) [dungeon]; Summitrider Footpads (278274, -2.03 DPS, sim-verified) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -1.11 DPS) [world]; Don Julio's Band (19325, -1.13 DPS) [rep]; Naglering (11669, -9.26 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.10 DPS) [rep]; Dragonslayer's Signet (18403, -1.33 DPS) [quest]; Ring of Entropy (18543, -2.14 DPS, sim-verified) [world] |
| trinket1 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid]; Hand of Justice (11815, -4.08 DPS, sim-verified) [dungeon] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid]; Scalding Flamehoof (280074, -6.72 DPS, sim-verified) [dungeon] |
| main_hand | Blackmaw Chopper (278669) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Axe (234543, +0.00 DPS) [pvp]; High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; Sorlandris, Branch of a Thousand Shapes (278477, -5.91 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Rage (22395, +0.00 DPS) [dungeon] |

No-known-source sample (15 of 2211, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

### Band 60, raid preset (orc, 0535001000000000-054030310051202051-0500000000000000)

Set DPS (verified): 926.9. Weights run: 4.3s. Verify run: 64.1s. 2211 eligible items had no known source.

Race sweep: orc 926.9 ± 1.3, windshaper-skyborne 926.3 ± 1.2, troll 923.5 ± 1.2, tauren 917.9 ± 1.2 (dps); the guide race orc is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.200 ± 0.005, agility=1.548 ± 0.061, crit=2.520 ± 0.086 per rating point (14 rating = 1%, 35.287 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=21.876 ± 2.204, intellect=1.646 ± 0.013, spell_power=0.881 ± 0.001

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 130.3 attack_power points (28.87 DPS) | yes | Skyfury Helm (20134, -4.00 DPS) [quest]; Moon Guard Warhelm (278524, -4.30 DPS) [raid]; Warlord's Mail Headguard (231657, -4.75 DPS) [vendor] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Riptide Pendant (278933, -1.64 DPS) [raid]; Mark of Fordring (15411, -2.21 DPS) [quest]; Shockseed Amulet (278546, -4.33 DPS) [raid] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 77.1 attack_power points (17.07 DPS) | yes | Warlord's Mail Pauldrons (231654, +0.00 DPS) [vendor]; Warlord's Mail Spaulders (231659, +0.00 DPS) [pvp]; Darkspear Epaulets (272106, +0.00 DPS) [vendor] |
| back | Shroud of Bygone Thrones (278514) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sapphiron Drape (17078, -2.10 DPS) [raid]; Drape of the Black Thorn (278215, -2.22 DPS) [raid]; Phantom Commander Cloak (278259, -3.38 DPS) [raid] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 135.7 attack_power points (30.06 DPS) | yes | Vest of the Lightless Sky (278509, -4.87 DPS) [raid]; Savage Gladiator Chain (11726, -5.75 DPS) [dungeon]; Onyxia Scale Breastplate (15141, -5.98 DPS, sim-verified) [crafted] |
| wrist | Vambraces of Echoing Stone (279494) | The Barrow Deeps: Amethrax [raid] | 69.1 attack_power points (15.31 DPS) | yes | Blacklight Bracer (19135, -2.76 DPS) [world]; Forest Stalker's Bracers (19587, -3.44 DPS) [rep]; Tranquil Wristguards (279256, -3.87 DPS) [crafted] |
| hands | Longwatch Handguards (278205) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Starbreaker Gauntlets (278496, -2.79 DPS) [raid]; Gemcutter's Grips (278918, -3.76 DPS) [raid]; Gloves of Holy Might (867, -8.41 DPS, sim-verified) [world_drop] |
| waist | Warbelt of the Wildlord (279497) | The Barrow Deeps: Elder Tangleclaw [raid] | 96.9 attack_power points (21.45 DPS) | yes | Belt of Faded Steps (278416, -1.71 DPS) [raid]; Girdle of Soothing Winds (278295, -3.91 DPS) [raid]; Flayed Doomguard Belt (19134, -4.34 DPS) [world] |
| legs | Legguards of Bitter Cold (278611) | The Barrow Deeps: Chillhowl [raid] | 120.5 attack_power points (26.68 DPS) | yes | Dark Heart Pants (20627, -0.42 DPS) [world]; Leggings of Borrowed Flesh (278436, -0.58 DPS) [raid]; General's Mail Legguards (231658, -1.58 DPS) [vendor] |
| feet | Pulsewalker Boots (278919) | The Barrow Deeps: Amethrax [raid] | 72.4 attack_power points (16.04 DPS) | yes | Malignant Footguards (20629, -0.80 DPS) [world]; Grovewalker Treads (278211, -1.88 DPS) [raid]; Foreststalker Treads (278480, -2.06 DPS) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mindtear Band (20632, -4.41 DPS) [world]; Dragonslayer's Signet (18403, -5.51 DPS) [quest]; Naglering (11669, -18.92 DPS, sim-verified) [dungeon] |
| finger2 | Ring of Last Light (278311) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mindtear Band (20632, -0.83 DPS) [world]; Dragonslayer's Signet (18403, -1.93 DPS) [quest]; Nighthunt Signet (278547, -2.11 DPS) [raid] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Heart of Wyrmthalak (22321, -12.39 DPS, sim-verified) [dungeon] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Hand of Justice (11815, -13.17 DPS, sim-verified) [dungeon] |
| main_hand | Blackmaw Chopper (278669) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Axe (234543, +0.00 DPS) [pvp]; High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; Sorlandris, Branch of a Thousand Shapes (278477, -27.86 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Burning Totem (272433) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Rage (22395, +0.00 DPS) [dungeon] |

No-known-source sample (15 of 2211, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

