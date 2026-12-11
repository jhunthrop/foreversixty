# Leveling BiS: Survival

Prototype output of `sim/cmd/leveling-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 20 (night-elf, 0000000000000000-0000000000000000-500230100000000000)

Set DPS (verified): 55.1. Weights run: 6.0s. Verify run: 10.1s. 298 eligible items had no known source.

Race sweep: night-elf 55.1 ± 0.0, human 54.5 ± 0.0, high-order-skyborne 54.3 ± 0.0, dwarf 53.4 ± 0.0 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.790 ± 0.013, strength=1.210 ± 0.002, crit=1.078 ± 0.015 per rating point (14 rating = 1%, 15.098 per %), hit=1.498 ± 0.037 per rating point (10 rating = 1%, 14.978 per %), melee_haste=4.721 ± 0.821, intellect=0.143 ± 0.015

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Hood (252504) | Leatherworking [crafted] | 22.3 attack_power points (1.04 DPS) | yes | Defender's Leather Hood (252447, -0.60 DPS, sim-verified) [crafted]; Trapper's Leather Hood (252505, -0.98 DPS) [crafted]; Shadow Goggles (4373, -1.00 DPS) [crafted] |
| neck | Sentinel's Medallion (20444) | Silverwing Sentinels [rep] | 16.7 attack_power points (0.78 DPS) | yes | Erudite's Amulet (277204, -0.53 DPS, sim-verified) [quest]; Tarnished Locket (279870, -0.95 DPS) [quest] |
| shoulder | Serpent's Shoulders (5404) | Wailing Caverns: Lady Anacondra [dungeon] | 13.9 attack_power points (0.65 DPS) | yes | Reinforced Woolen Shoulders (4315, -0.62 DPS) [crafted]; Magician's Mantle (12998, -0.64 DPS, sim-verified) [world_drop] |
| back | Glowing Lizardscale Cloak (6449) | Wailing Caverns: Skum [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Brotherhood (5193, -0.13 DPS) [dungeon]; Sentry Cloak (2059, -0.26 DPS) [world_drop]; Bristlebark Cape (14571, -0.26 DPS) [world_drop] |
| chest | Tunic of Westfall (2041) | The Defias Brotherhood [quest] | 30.7 attack_power points (1.43 DPS) | yes | Brawler's Leather Armor (252490, -0.25 DPS, sim-verified) [crafted]; Trapper's Leather Armor (252491, -0.50 DPS) [crafted]; Prospector's Chestpiece (14562, -0.54 DPS) [world_drop] |
| wrist | Forest Leather Bracers (3202) | World drop [world_drop] | 13.9 attack_power points (0.65 DPS) | yes | Bravo's Armbands (270015, -0.09 DPS) [quest]; Wolf Bracers (4794, -0.13 DPS) [vendor]; Bristlebark Bindings (14569, -0.15 DPS) [world_drop] |
| hands | Gloves of the Fang (10413) | Wailing Caverns: Druid of the Fang [dungeon] | 21.6 attack_power points (1.00 DPS) | yes | Serpent Gloves (5970, -0.22 DPS, sim-verified) [dungeon]; Bristlebark Gloves (14572, -0.26 DPS) [world_drop]; Brawler's Leather Gloves (252494, -0.26 DPS) [crafted] |
| waist | Blackened Defias Belt (10403) | The Deadmines: Captain Greenskin [dungeon] | 18.0 attack_power points (0.84 DPS) | yes | Brawler's Leather Belt (252428, -0.09 DPS) [crafted]; Deviate Scale Belt (6468, -0.19 DPS, sim-verified) [crafted]; Trapper's Leather Belt (252429, -0.30 DPS) [crafted] |
| legs | Trapper's Leather Pants (252501) | Leatherworking [crafted] | 32.9 attack_power points (1.53 DPS) | yes | Brawler's Leather Pants (252500, -0.03 DPS) [crafted]; Leggings of the Fang (10410, -0.08 DPS) [dungeon]; Blackened Defias Leggings (10400, -0.42 DPS) [dungeon] |
| feet | Feet of the Lynx (1121) | World drop [world_drop] | 25.9 attack_power points (1.21 DPS) | yes | Brawler's Leather Boots (252439, -0.28 DPS, sim-verified) [crafted]; Blackened Defias Boots (10402, -0.43 DPS) [dungeon]; Footpads of the Fang (10411, -0.43 DPS) [dungeon] |
| finger1 | Protector's Band (20439) | Silverwing Sentinels [rep] | 16.0 attack_power points (0.74 DPS) | yes | Demon Band (12054, -0.52 DPS) [world_drop]; Ring of the Moon (12052, -0.69 DPS) [world_drop]; Volcanic Rock Ring (12053, -0.72 DPS) [world_drop] |
| finger2 | Lavishly Jeweled Ring (1156) | The Deadmines: Gilnid [dungeon] | 6.4 attack_power points (0.30 DPS) | yes | Demon Band (12054, -0.07 DPS) [world_drop]; Ring of the Moon (12052, -0.24 DPS) [world_drop]; Volcanic Rock Ring (12053, -0.28 DPS) [world_drop] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Butcher's Cleaver (1292) | Shadowfang Keep: Razorclaw the Butcher [dungeon] | 238.1 attack_power points (11.07 DPS) | yes | Blackfang (2236, -0.44 DPS) [world_drop]; Guillotine Axe (2807, -0.75 DPS) [dungeon]; Assassin's Blade (1935, -5.44 DPS, sim-verified) [dungeon] |
| off_hand | Cruel Barb (5191) | The Deadmines: Edwin VanCleef [dungeon] | sim-verified (+0.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Assassin's Blade (1935, -0.07 DPS, sim-verified) [dungeon] |
| ranged | Lil Timmy's Peashooter (13136) | World drop [world_drop] | 11.2 attack_power points (0.52 DPS) | yes | Deadly Blunderbuss (4369, -0.25 DPS, sim-verified) [crafted]; Light Bow (4576, -0.26 DPS) [world_drop]; Owlsight Rifle (15205, -0.26 DPS) [quest] |

**New at 20:** head: Brawler's Leather Hood; neck: Sentinel's Medallion; shoulder: Serpent's Shoulders; back: Glowing Lizardscale Cloak; chest: Tunic of Westfall; wrist: Forest Leather Bracers; hands: Gloves of the Fang; waist: Blackened Defias Belt; legs: Trapper's Leather Pants; feet: Feet of the Lynx; finger1: Protector's Band; finger2: Lavishly Jeweled Ring; main_hand: Butcher's Cleaver; off_hand: Cruel Barb; ranged: Lil Timmy's Peashooter

No-known-source sample (15 of 298, see the JSON for more): 1189 Overseer's Ring; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5255 Quilboar Tomahawk; 5748 Centaur Longbow; 5821 Darkstalker Boots

### Band 30 (night-elf, 0000000000000000-0000000000000000-500230230050000100)

Set DPS (verified): 104.2. Weights run: 6.4s. Verify run: 21.7s. 493 eligible items had no known source.

Race sweep: night-elf 104.2 ± 0.1, human 103.2 ± 0.1, dwarf 102.9 ± 0.1, high-order-skyborne 102.6 ± 0.1 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=1.762 ± 0.010, strength=1.210 ± 0.001, crit=0.495 ± 0.013 per rating point (14 rating = 1%, 6.932 per %), hit=1.761 ± 0.037 per rating point (10 rating = 1%, 17.611 per %), melee_haste=7.151 ± 0.889, intellect=0.922 ± 0.044

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Helm (252512) | Leatherworking [crafted] | 17.6 attack_power points (1.18 DPS) | yes | Enduring Cap (3020, -0.19 DPS) [world_drop]; Defender's Leather Helm (252455, -0.21 DPS) [crafted]; Dokebi Hat (14584, -1.46 DPS, sim-verified) [world_drop] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 17.5 attack_power points (1.17 DPS) | yes | Kaleidoscope Chain (13084, -0.17 DPS, sim-verified) [world_drop]; Sentinel's Medallion (19541, -0.23 DPS) [rep] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 25.4 attack_power points (1.70 DPS) | yes | Mantle of Thieves (2264, -0.48 DPS, sim-verified) [dungeon]; Barbaric Shoulders (5964, -0.71 DPS) [crafted]; Bristlebark Amice (14573, -0.75 DPS) [world_drop] |
| back | Hawkeye's Cloak (14593) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tigerstrike Mantle (13108, -0.13 DPS) [world_drop]; Glowing Lizardscale Cloak (6449, -0.36 DPS) [dungeon]; Sergeant Major's Cape (16315, -0.59 DPS, sim-verified) [pvp] |
| chest | Garb of Florid Feathers (273026) | Excavation Site: Wetlands: Shadetooth [dungeon] | 29.7 attack_power points (1.99 DPS) | yes | Green Leather Armor (4255, -0.55 DPS) [crafted]; Brawler's Leather Tunic (252508, -0.56 DPS) [crafted]; Dusky Leather Armor (7374, -1.09 DPS, sim-verified) [crafted] |
| wrist | Hawkeye's Bracers (14590) | World drop [world_drop] | 15.4 attack_power points (1.03 DPS) | yes | Glowing Magical Bracelets (13106, -0.30 DPS) [world_drop]; Demonhide Bracers (270033, -0.32 DPS) [quest]; Barbaric Bracers (18948, -0.34 DPS, sim-verified) [crafted] |
| hands | Insignia Gloves (6408) | World drop [world_drop] | 19.0 attack_power points (1.28 DPS) | yes | Toughened Leather Gloves (4253, -0.08 DPS) [crafted]; Wolfclaw Gloves (1978, -0.16 DPS) [dungeon]; Heavy Earthen Gloves (7359, -0.20 DPS) [crafted] |
| waist | Prowler's Leather Belt (252459) | Leatherworking [crafted] | 25.1 attack_power points (1.69 DPS) | yes | Highlander's Chain Girdle (20090, -0.08 DPS) [rep]; Highlander's Leather Girdle (20117, -0.08 DPS) [rep]; Skulker's Leather Belt (252520, -0.14 DPS) [crafted] |
| legs | Ferine Leggings (6690) | Razorfen Kraul: Agathelos the Raging [dungeon] | 37.1 attack_power points (2.48 DPS) | yes | Trapper's Leather Pants (252501, -0.34 DPS, sim-verified) [crafted]; Petrolspill Leggings (9509, -0.83 DPS) [dungeon]; Troll's Bane Leggings (13114, -0.83 DPS) [world_drop] |
| feet | Feet of the Lynx (1121) | World drop [world_drop] | 17.7 attack_power points (1.19 DPS) | yes | Insignia Boots (4055, -0.24 DPS) [world_drop]; Brawler's Leather Boots (252439, -0.34 DPS, sim-verified) [crafted]; Trapper's Leather Boots (252440, -0.35 DPS) [crafted] |
| finger1 | Protector's Band (19517) | Silverwing Sentinels [rep] | 17.8 attack_power points (1.20 DPS) | yes | Seal of Wrynn (2933, -0.35 DPS) [quest]; Ring of Precision (1491, -0.49 DPS) [dungeon]; Lavishly Jeweled Ring (1156, -0.59 DPS) [dungeon] |
| finger2 | Thunderbrow Ring (13097) | World drop [world_drop] | 15.0 attack_power points (1.00 DPS) | yes | Ring of Precision (1491, -0.29 DPS) [dungeon]; Lavishly Jeweled Ring (1156, -0.40 DPS) [dungeon]; Seal of Wrynn (2933, -0.47 DPS, sim-verified) [quest] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Pronged Reaver (6692) | Razorfen Kraul: Charlga Razorflank [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zealot Blade (13033, -0.82 DPS) [world_drop]; Electrocutioner Leg (9446, -1.21 DPS) [dungeon]; Toxic Revenger (9453, -4.12 DPS, sim-verified) [dungeon] |
| off_hand | Bloody Brass Knuckles (7683) | Scarlet Monastery: Interrogator Vishas [dungeon] | 318.2 attack_power points (21.33 DPS) | yes | Zealot Blade (13033, -0.91 DPS, sim-verified) [world_drop]; Shoni's Disarming Tool (9608, -5.77 DPS) [quest] |
| ranged | Golemsight Long Gun (273029) | Excavation Site: Wetlands: Relic Guardian [dungeon] | sim-verified (+0.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Double-barreled Shotgun (2098, -0.11 DPS) [world_drop]; Gravespike Repeater (273033, -0.17 DPS) [world]; Crystalpine Stinger (13037, -0.30 DPS, sim-verified) [world_drop] |

**New at 30:** head: Brawler's Leather Helm; neck: Archmagister's Faceted Pendant; shoulder: Forest Tracker Epaulets; back: Hawkeye's Cloak; chest: Garb of Florid Feathers; wrist: Hawkeye's Bracers; hands: Insignia Gloves; waist: Prowler's Leather Belt; legs: Ferine Leggings; finger1: Protector's Band; finger2: Thunderbrow Ring; main_hand: Pronged Reaver; off_hand: Bloody Brass Knuckles; ranged: Golemsight Long Gun

No-known-source sample (15 of 493, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 40 (night-elf, 0000000000000000-0000000000000000-500230230050222131)

Set DPS (verified): 185.2. Weights run: 6.5s. Verify run: 18.9s. 793 eligible items had no known source.

Race sweep: night-elf 185.2 ± 0.2, human 184.1 ± 0.2, high-order-skyborne 182.9 ± 0.2, dwarf 182.7 ± 0.2 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.778 ± 0.016, strength=1.210 ± 0.002, crit=2.025 ± 0.025 per rating point (14 rating = 1%, 28.355 per %), hit=2.460 ± 0.098 per rating point (10 rating = 1%, 24.598 per %), melee_haste=9.670 ± 1.259, intellect=0.046 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Raging Berserker's Helm (7719) | Scarlet Monastery: Herod [dungeon] | 44.1 attack_power points (3.16 DPS) | yes | White Bandit Mask (10008, -0.02 DPS) [crafted]; Warden's Wizard Hat (14604, -0.56 DPS) [world_drop]; Barbaric Iron Helm (7915, -0.59 DPS) [crafted] |
| neck | Sentinel's Medallion (19540) | Silverwing Sentinels [rep] | 30.6 attack_power points (2.19 DPS) | yes | Kaleidoscope Chain (13084, -1.03 DPS) [world_drop]; Zealous Shadowshard Pendant (17772, -1.19 DPS) [quest]; Archmagister's Faceted Pendant (273049, -1.31 DPS) [world] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 36.6 attack_power points (2.62 DPS) | yes | Flintrock Shoulders (7755, -0.20 DPS) [dungeon]; Nightscape Shoulders (8192, -0.43 DPS) [crafted]; Resistance Breaker Spaulder (274996, -0.63 DPS) [dungeon] |
| back | Sergeant Major's Cape (16336) | PvP rank 5 · Sergeant Major · Alliance [pvp] | sim-verified (+0.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Hawkeye's Cloak (14593, -0.08 DPS) [world_drop]; Parachute Cloak (10518, -0.14 DPS) [crafted]; Waterlogged Burial Shroud (274612, -0.70 DPS, sim-verified) [dungeon] |
| chest | Icemail Jerkin (1981) | World drop [world_drop] | 91.3 attack_power points (6.54 DPS) | yes | Wolffear Harness (13110, -3.15 DPS) [world_drop]; Quillward Harness (10583, -3.25 DPS, sim-verified) [dungeon]; Tough Scorpid Breastplate (8203, -3.53 DPS) [crafted] |
| wrist | Oathbound Bracers (274599) | The Drowned City: Zul'Alai [dungeon] | 38.8 attack_power points (2.78 DPS) | yes | Imperial Leather Bracers (4061, -1.19 DPS) [dungeon]; Hawkeye's Bracers (14590, -1.24 DPS) [world_drop]; Dusky Bracers (7378, -2.22 DPS, sim-verified) [crafted] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Scarlet Gauntlets (10331, +0.00 DPS) [dungeon]; Outrider's Gloves (287010, +0.00 DPS) [dungeon]; Dragonscale Gauntlets (8347, -3.59 DPS, sim-verified) [crafted] |
| waist | Highlander's Chain Girdle (20089) | The League of Arathor [rep] | 36.4 attack_power points (2.60 DPS) | yes | Ogron's Sash (13117, -0.03 DPS) [world_drop]; Scorpashi Sash (14652, -0.27 DPS) [world_drop]; Skulker's Leather Belt (252520, -0.29 DPS) [crafted] |
| legs | Basilisk Hide Pants (1718) | World drop [world_drop] | 58.3 attack_power points (4.18 DPS) | yes | Triprunner Dungarees (9624, -0.34 DPS) [quest]; Brinebelly Leggings (274602, -1.19 DPS) [dungeon]; Hawkeye's Breeches (14595, -1.39 DPS) [world_drop] |
| feet | Skulker's Leather Shoes (252531) | Leatherworking [crafted] | 39.0 attack_power points (2.79 DPS) | yes | Blackforge Greaves (6423, -0.03 DPS) [dungeon]; Imperial Leather Boots (6431, -0.17 DPS) [dungeon]; Worn Running Boots (9398, -0.21 DPS) [dungeon] |
| finger1 | Protector's Band (19515) | Silverwing Sentinels [rep] | 31.9 attack_power points (2.28 DPS) | yes | Falcon's Hook (7552, -0.23 DPS) [dungeon]; Disengagement Ring (276202, -0.69 DPS) [vendor]; Mark of Kern (2262, -0.85 DPS) [dungeon] |
| finger2 | Ring of the Underwood (2951) | World drop [world_drop] | 30.2 attack_power points (2.16 DPS) | yes | Falcon's Hook (7552, -0.11 DPS) [dungeon]; Disengagement Ring (276202, -0.57 DPS) [vendor]; Mark of Kern (2262, -0.73 DPS) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+1.0 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Gill's Gills (286646) | The Drowned City: Gill [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Fiery War Axe (870) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nightblade (1982, +0.00 DPS) [world_drop]; Bloodied Gutslicer (275001, +0.00 DPS) [dungeon]; Gut Ripper (2164, -7.32 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Swiftwind (13038) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Master Hunter's Bow (17686, -0.20 DPS) [quest]; Golemsight Long Gun (273029, -0.20 DPS) [dungeon]; Master Hunter's Rifle (17687, -0.25 DPS) [quest] |

**New at 40:** head: Raging Berserker's Helm; neck: Sentinel's Medallion; back: Sergeant Major's Cape; chest: Icemail Jerkin; wrist: Oathbound Bracers; hands: Gloves of Holy Might; waist: Highlander's Chain Girdle; legs: Basilisk Hide Pants; feet: Skulker's Leather Shoes; finger1: Protector's Band; finger2: Ring of the Underwood; trinket1: Ankh of Life; trinket2: Gill's Gills; main_hand: Fiery War Axe; ranged: Swiftwind

No-known-source sample (15 of 793, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 50 (night-elf, 5000000000000000-0030000000000000-500230230050222151)

Set DPS (verified): 275.0. Weights run: 6.9s. Verify run: 32.3s. 1010 eligible items had no known source.

Race sweep: night-elf 275.0 ± 0.2, human 273.7 ± 0.2, dwarf 271.9 ± 0.2, high-order-skyborne 271.8 ± 0.2 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.594 ± 0.014, strength=1.210 ± 0.002, crit=2.019 ± 0.025 per rating point (14 rating = 1%, 28.261 per %), hit=2.768 ± 0.135 per rating point (10 rating = 1%, 27.682 per %), melee_haste=10.893 ± 1.622, intellect=0.046 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Helm of Fire (8348) | Leatherworking [crafted] | 44.1 attack_power points (4.04 DPS) | yes | Knight-Lieutenant's Chain Helmet (220822, +0.00 DPS) [vendor]; Raging Berserker's Helm (7719, -0.01 DPS) [dungeon]; Knight-Lieutenant's Mail Helmet (223075, -0.20 DPS) [vendor] |
| neck | Skibi's Pendant (13089) | World drop [world_drop] | 39.8 attack_power points (3.64 DPS) | yes | Sentimental Locket (276740, -0.69 DPS, sim-verified) [dungeon]; Sentinel's Medallion (19539, -0.79 DPS) [rep] |
| shoulder | Defias Enforcer's Shoulderpads (276741) | Alcaz Prison: The Questioner [dungeon] | 42.1 attack_power points (3.86 DPS) | yes | Knight-Lieutenant's Chain Epaulets (220825, +0.00 DPS) [vendor]; Skulker's Leather Shoulder (252535, -0.25 DPS) [crafted]; Knight-Lieutenant's Mail Epaulets (223073, -0.25 DPS) [vendor] |
| back | Blackveil Cape (11626) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blisterbane Wrap (12552, -0.43 DPS) [dungeon]; Dark Phantom Cape (13122, -0.43 DPS) [world_drop]; Blackmetal Cape (9512, -1.14 DPS) [dungeon] |
| chest | Icemail Jerkin (1981) | World drop [world_drop] | 89.9 attack_power points (8.23 DPS) | yes | Knight's Chain Armor (220828, -0.46 DPS, sim-verified) [vendor]; Blazewind Breastplate (11193, -2.44 DPS) [quest]; Warbear Harness (15064, -2.74 DPS) [crafted] |
| wrist | Deepfury Bracers (13120) | World drop [world_drop] | 43.7 attack_power points (4.00 DPS) | yes | Oathbound Bracers (274599, -0.30 DPS) [dungeon]; Pridelord Bands (14672, -1.08 DPS) [world_drop]; Skulker's Leather Bracers (252540, -1.09 DPS) [crafted] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-verified (+4.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Dragonscale Gauntlets (8347, +0.00 DPS) [crafted]; Outrider's Gloves (287010, +0.00 DPS) [dungeon]; Skulker's Leather Gauntlets (252548, -4.50 DPS, sim-verified) [crafted] |
| waist | Skulker's Leather Waistguard (252474) | Leatherworking [crafted] | 50.8 attack_power points (4.65 DPS) | yes | Highlander's Chain Girdle (20088, -0.24 DPS) [rep]; Highlander's Leather Girdle (20115, -0.24 DPS) [rep]; Prowler's Leather Waistguard (252473, -0.25 DPS) [crafted] |
| legs | Infernal Trickster Leggings (17754) | Maraudon: Lord Vyletongue [dungeon] | 79.9 attack_power points (7.31 DPS) | yes | Knight's Chain Legplates (220832, -1.36 DPS) [vendor]; Serpentskin Leggings (8262, -2.08 DPS) [world_drop]; Defias Enforcer's Legguards (276746, -3.29 DPS, sim-verified) [dungeon] |
| feet | Fleetfoot Greaves (11627) | Blackrock Depths: Houndmaster Grebmar [dungeon] | sim-verified (+0.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Skulker's Leather Boots (252469, -0.23 DPS) [crafted]; Elven Chain Boots (13125, -0.26 DPS) [world_drop]; Albino Crocscale Boots (17728, -0.95 DPS, sim-verified) [dungeon] |
| finger1 | Blackstone Ring (17713) | Maraudon: Princess Theradras [dungeon] | 47.7 attack_power points (4.36 DPS) | yes | Protector's Band (19516, -1.12 DPS) [rep]; Wrex's Pinky Ring (276734, -1.75 DPS) [dungeon] |
| finger2 | Masons Fraternity Ring (9533) | Divino-matic Rod [quest] | 36.3 attack_power points (3.32 DPS) | yes | Protector's Band (19516, -0.08 DPS) [rep]; Wrex's Pinky Ring (276734, -0.71 DPS) [dungeon] |
| trinket1 | Frozen Heart of the Mountain (249469) | Enchanting [crafted] | sim-verified (+2.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Devilsaur Tooth (19992, -0.62 DPS) [quest]; Devilsaur Eye (19991, -0.82 DPS) [quest]; Emblem of Slamming (275009, -1.00 DPS) [dungeon] |
| trinket2 | Molten Heart of the Mountain (249470) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Eye (19991, +0.00 DPS) [quest]; Devilsaur Tooth (19992, +0.00 DPS) [quest]; Emblem of Slamming (275009, +0.00 DPS) [dungeon] |
| main_hand | Bloodrazor (809) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grizzle's Skinner (11702, -0.26 DPS) [dungeon]; Doomforged Straightedge (12535, -1.04 DPS) [dungeon]; Shadowblade (2163, -7.99 DPS, sim-verified) [world_drop] |
| off_hand | Dawn's Edge (12774) | Blacksmithing [crafted] | 538.3 attack_power points (49.26 DPS) | yes | Doomforged Straightedge (12535, +0.00 DPS) [dungeon]; Claw of Celebras (17738, -5.13 DPS) [dungeon]; Shoni's Disarming Tool (9608, -28.02 DPS) [quest] |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Guttbuster (13139, -0.72 DPS) [world_drop]; Gryphonwing Long Bow (13022, -1.06 DPS) [dungeon]; Houndmaster's Rifle (11629, -1.14 DPS) [dungeon] |

**New at 50:** head: Helm of Fire; neck: Skibi's Pendant; shoulder: Defias Enforcer's Shoulderpads; back: Blackveil Cape; wrist: Deepfury Bracers; waist: Skulker's Leather Waistguard; legs: Infernal Trickster Leggings; feet: Fleetfoot Greaves; finger1: Blackstone Ring; finger2: Masons Fraternity Ring; trinket1: Frozen Heart of the Mountain; trinket2: Molten Heart of the Mountain; main_hand: Bloodrazor; off_hand: Dawn's Edge; ranged: Precisely Calibrated Boomstick

No-known-source sample (15 of 1010, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60 (night-elf, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 393.1. Weights run: 4.9s. Verify run: 60.7s. 2431 eligible items had no known source.

Race sweep: night-elf 393.1 ± 0.4, high-order-skyborne 392.4 ± 0.4, human 390.9 ± 0.4, dwarf 389.5 ± 0.4 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.242 ± 0.016, strength=1.210 ± 0.002, crit=2.000 ± 0.032 per rating point (14 rating = 1%, 28.001 per %), hit=1.592 ± 0.139 per rating point (10 rating = 1%, 15.925 per %), melee_haste=16.335 ± 1.841, intellect=1.326 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 125.5 attack_power points (15.78 DPS) | yes | Field Marshal's Chain Greathelm (231562, +0.00 DPS) [vendor]; Field Marshal's Chain Helm (231580, -0.67 DPS) [pvp]; Beastmaster's Cap (226887, -7.29 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 54.0 attack_power points (6.79 DPS) | yes | Beads of Ogre Might (22150, -1.77 DPS) [quest]; Pendant of Celerity (22340, -1.97 DPS) [dungeon]; Skibi's Pendant (13089, -2.36 DPS) [world_drop] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 88.5 attack_power points (11.14 DPS) | yes | Field Marshal's Chain Pauldrons (231557, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep]; Field Marshal's Chain Spaulders (16468, -0.13 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Honor Guard (20073, -1.06 DPS) [rep]; Howler's Furs (272414, -1.22 DPS) [vendor]; Blackveil Cape (11626, -1.88 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 126.9 attack_power points (15.96 DPS) | yes | Field Marshal's Chain Armor (231563, +0.00 DPS) [vendor]; Field Marshal's Chain Breastplate (16466, -0.85 DPS) [vendor]; Timbermaw Tunic (252484, -5.50 DPS, sim-verified) [crafted] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 55.9 attack_power points (7.03 DPS) | yes | Marshal's Chain Bracers (16461, -0.22 DPS) [pvp]; Windtalker's Wristguards (19582, -0.92 DPS) [rep]; Beastmaster's Bindings (226885, -1.35 DPS) [quest] |
| hands | Theramore Gloves (271948) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Grips (231560, +0.00 DPS) [pvp]; Marshal's Chain Vices (231578, +0.00 DPS) [vendor]; Timbermaw Brawlers (19049, -2.14 DPS) [crafted] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 72.4 attack_power points (9.10 DPS) | yes | Marshal's Chain Girdle (16464, -0.26 DPS) [pvp]; Marksman's Girdle (22232, -1.18 DPS) [dungeon]; Highlander's Chain Girdle (20043, -1.31 DPS) [rep] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 150.4 attack_power points (18.92 DPS) | yes | Marshal's Chain Legplates (231558, -1.33 DPS) [vendor]; Marshal's Chain Legguards (231577, -3.80 DPS) [pvp]; Sentinel's Leather Pants (237818, -4.26 DPS) [vendor] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 66.1 attack_power points (8.31 DPS) | yes | Bloodmail Boots (14616, +0.00 DPS) [dungeon]; Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Sabatons (231561, +0.00 DPS) [vendor] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -2.25 DPS) [dungeon]; Protector's Band (19514, -2.36 DPS) [rep]; Naglering (11669, -10.85 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Protector's Band (19514, -1.02 DPS) [rep]; Magni's Will (12548, -1.36 DPS) [quest]; Painweaver Band (13098, -4.51 DPS, sim-verified) [dungeon] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Eye (19991, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Teebu's Blazing Longsword (1728) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Swiftblade (234579, +0.00 DPS) [pvp]; Grand Marshal's Hacker (235481, +0.00 DPS) [vendor]; Annihilator (12798, -12.90 DPS, sim-verified) [crafted] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (80.26 DPS) | yes | Grand Marshal's Left Hand Blade (234584, +0.00 DPS) [pvp]; Alcor's Sunrazor (14555, -1.97 DPS, sim-verified) [world_drop]; Dal'Rend's Tribal Guardian (12939, -7.39 DPS) [dungeon] |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -0.54 DPS) [quest]; Ancient Bone Bow (18680, -0.63 DPS) [dungeon]; Eaglehorn Long Bow (13023, -0.91 DPS) [world_drop] |

**New at 60:** head: Black Dragonscale Helm; neck: Mark of Fordring; shoulder: Theramore Pauldrons; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Forest Stalker's Bracers; hands: Theramore Gloves; waist: Ranger's Belt; legs: Sentinel's Chain Leggings; feet: Windreaver Greaves; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Hand of Justice; trinket2: Blackhand's Breadth; main_hand: Teebu's Blazing Longsword; off_hand: Felstriker

No-known-source sample (15 of 2431, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (night-elf, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 1013.9. Weights run: 4.3s. Verify run: 56.1s. 2431 eligible items had no known source.

Race sweep: night-elf 1013.9 ± 1.0, high-order-skyborne 1013.7 ± 1.0, human 1010.4 ± 1.0, dwarf 1004.2 ± 1.0 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.145 ± 0.015, strength=1.210 ± 0.002, crit=1.947 ± 0.030 per rating point (14 rating = 1%, 27.252 per %), hit=1.462 ± 0.170 per rating point (10 rating = 1%, 14.621 per %), melee_haste=20.437 ± 2.457, intellect=1.264 ± 0.002

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 120.3 attack_power points (36.34 DPS) | yes | Field Marshal's Chain Greathelm (231562, +0.00 DPS) [vendor]; Lieutenant Commander's Chain Greathelm (227086, -1.49 DPS) [vendor]; Field Marshal's Chain Helm (231580, -1.50 DPS) [pvp] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Beads of Ogre Might (22150, -4.42 DPS) [quest]; Pendant of Celerity (22340, -5.19 DPS) [dungeon]; Skibi's Pendant (13089, -5.83 DPS) [world_drop] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 85.2 attack_power points (25.72 DPS) | yes | Field Marshal's Chain Pauldrons (231557, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep]; Field Marshal's Chain Spaulders (16468, -0.64 DPS) [vendor] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Black Baron (13340, +0.00 DPS) [dungeon]; Cloak of the Honor Guard (20073, +0.00 DPS) [rep]; Blackveil Cape (11626, -1.61 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 121.2 attack_power points (36.61 DPS) | yes | Field Marshal's Chain Armor (231563, +0.00 DPS) [vendor]; Field Marshal's Chain Breastplate (16466, -1.78 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, -1.78 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 54.1 attack_power points (16.33 DPS) | yes | Marshal's Chain Bracers (16461, -0.70 DPS) [pvp]; Windtalker's Wristguards (19582, -1.80 DPS) [rep]; Beastmaster's Bindings (226885, -3.29 DPS) [quest] |
| hands | Trueaim Gauntlets (13255) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Grips (231560, +0.00 DPS) [pvp]; Marshal's Chain Vices (231578, +0.00 DPS) [vendor]; Theramore Gloves (271948, +0.00 DPS) [rep] |
| waist | Marksman's Girdle (22232) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Girdle (16464, +0.00 DPS) [pvp]; Highlander's Chain Girdle (20043, +0.00 DPS) [rep]; Ranger's Belt (272397, +0.00 DPS) [vendor] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 144.2 attack_power points (43.55 DPS) | yes | Marshal's Chain Legplates (231558, -2.28 DPS) [vendor]; Marshal's Chain Legguards (231577, -8.71 DPS) [pvp]; Sentinel's Leather Pants (237818, -9.60 DPS) [vendor] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 62.6 attack_power points (18.90 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Sabatons (231561, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -5.02 DPS) [dungeon]; Protector's Band (19514, -5.36 DPS) [rep]; Magni's Will (12548, -6.09 DPS) [quest] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -1.63 DPS) [dungeon]; Protector's Band (19514, -1.97 DPS) [rep]; Magni's Will (12548, -2.70 DPS) [quest] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Eye (19991, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Eye (19991, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Teebu's Blazing Longsword (1728) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Swiftblade (234579, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Grand Marshal's Hacker (235481, +0.00 DPS) [vendor] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (192.74 DPS) | yes | Grand Marshal's Left Hand Blade (234584, +0.00 DPS) [pvp]; Dal'Rend's Tribal Guardian (12939, -17.75 DPS) [dungeon]; Claw of Celebras (17738, -47.11 DPS) [dungeon] |
| ranged | Blackcrow (12651) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, +0.00 DPS) [world_drop]; Ancient Bone Bow (18680, +0.00 DPS) [dungeon]; Bloodseeker (19107, +0.00 DPS) [quest] |

**New at 60:** head: Black Dragonscale Helm; neck: Mark of Fordring; shoulder: Theramore Pauldrons; back: Howler's Furs; chest: Dawn Armor; wrist: Forest Stalker's Bracers; hands: Trueaim Gauntlets; waist: Marksman's Girdle; legs: Sentinel's Chain Leggings; feet: Windreaver Greaves; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Blackhand's Breadth; trinket2: Hand of Justice; main_hand: Teebu's Blazing Longsword; off_hand: Felstriker; ranged: Blackcrow

No-known-source sample (15 of 2431, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

## Horde

### Band 20 (orc, 0000000000000000-0000000000000000-500230100000000000)

Set DPS (verified): 56.1. Weights run: 6.0s. Verify run: 12.1s. 294 eligible items had no known source.

Race sweep: orc 56.1 ± 0.0, windshaper-skyborne 55.4 ± 0.0, troll 55.3 ± 0.0, tauren 54.4 ± 0.0 (dps); the guide race orc is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.790 ± 0.013, strength=1.210 ± 0.002, crit=1.078 ± 0.015 per rating point (14 rating = 1%, 15.098 per %), hit=1.498 ± 0.037 per rating point (10 rating = 1%, 14.978 per %), melee_haste=4.721 ± 0.821, intellect=0.143 ± 0.015

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Hood (252504) | Leatherworking [crafted] | 22.3 attack_power points (1.04 DPS) | yes | Defender's Leather Hood (252447, -0.60 DPS, sim-verified) [crafted]; Trapper's Leather Hood (252505, -0.98 DPS) [crafted]; Shadow Goggles (4373, -1.00 DPS) [crafted] |
| neck | Scout's Medallion (20442) | Warsong Outriders [rep] | 16.7 attack_power points (0.78 DPS) | yes | Erudite's Amulet (277204, -0.53 DPS, sim-verified) [quest] |
| shoulder | Serpent's Shoulders (5404) | Wailing Caverns: Lady Anacondra [dungeon] | 13.9 attack_power points (0.65 DPS) | yes | Reinforced Woolen Shoulders (4315, -0.62 DPS) [crafted]; Magician's Mantle (12998, -0.79 DPS, sim-verified) [world_drop] |
| back | Glowing Lizardscale Cloak (6449) | Wailing Caverns: Skum [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Brotherhood (5193, -0.13 DPS) [dungeon]; Sentry Cloak (2059, -0.26 DPS) [world_drop]; Bristlebark Cape (14571, -0.26 DPS) [world_drop] |
| chest | Blackened Defias Armor (10399) | The Deadmines: Edwin VanCleef [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prospector's Chestpiece (14562, +0.00 DPS) [world_drop]; Trapper's Leather Armor (252491, +0.00 DPS) [crafted]; Brawler's Leather Armor (252490, -1.73 DPS, sim-verified) [crafted] |
| wrist | Forest Leather Bracers (3202) | World drop [world_drop] | 13.9 attack_power points (0.65 DPS) | yes | Wolf Bracers (4794, -0.13 DPS) [vendor]; Bristlebark Bindings (14569, -0.15 DPS) [world_drop]; Spare Part Bindings (279875, -0.26 DPS) [quest] |
| hands | Gloves of the Fang (10413) | Wailing Caverns: Druid of the Fang [dungeon] | 21.6 attack_power points (1.00 DPS) | yes | Serpent Gloves (5970, -0.23 DPS, sim-verified) [dungeon]; Bristlebark Gloves (14572, -0.26 DPS) [world_drop]; Brawler's Leather Gloves (252494, -0.26 DPS) [crafted] |
| waist | Blackened Defias Belt (10403) | The Deadmines: Captain Greenskin [dungeon] | 18.0 attack_power points (0.84 DPS) | yes | Brawler's Leather Belt (252428, -0.09 DPS) [crafted]; Trapper's Leather Belt (252429, -0.30 DPS) [crafted]; Deviate Scale Belt (6468, -2.22 DPS, sim-verified) [crafted] |
| legs | Blackened Defias Leggings (10400) | The Deadmines: Defias Overseer [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Leggings of the Fang (10410, +0.00 DPS) [dungeon]; Brawler's Leather Pants (252500, +0.00 DPS) [crafted]; Trapper's Leather Pants (252501, -1.65 DPS, sim-verified) [crafted] |
| feet | Blackened Defias Boots (10402) | The Deadmines: Defias Strip Miner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Footpads of the Fang (10411, +0.00 DPS) [dungeon]; Brawler's Leather Boots (252439, +0.00 DPS) [crafted]; Feet of the Lynx (1121, -1.61 DPS, sim-verified) [world_drop] |
| finger1 | Legionnaire's Band (20429) | Warsong Outriders [rep] | 16.0 attack_power points (0.74 DPS) | yes | Lavishly Jeweled Ring (1156, -0.44 DPS) [dungeon]; Demon Band (12054, -0.52 DPS) [world_drop]; Loop of Sacrifice (281673, -0.54 DPS) [quest] |
| finger2 | Bounty Hunter's Ring (5351) | Hezrul Bloodmark [quest] | 8.4 attack_power points (0.39 DPS) | yes | Lavishly Jeweled Ring (1156, -0.09 DPS) [dungeon]; Demon Band (12054, -0.16 DPS) [world_drop]; Loop of Sacrifice (281673, -0.19 DPS) [quest] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Wingblade (6504) | Leaders of the Fang [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cruel Barb (5191, -0.19 DPS) [dungeon]; Blackfang (2236, -0.22 DPS) [world_drop]; Butcher's Cleaver (1292, -0.45 DPS, sim-verified) [dungeon] |
| off_hand | Assassin's Blade (1935) | Shadowfang Keep [dungeon] | 232.2 attack_power points (10.80 DPS) | yes | Cruel Barb (5191, -0.22 DPS, sim-verified) [dungeon] |
| ranged | Lil Timmy's Peashooter (13136) | World drop [world_drop] | 11.2 attack_power points (0.52 DPS) | yes | Light Bow (4576, -0.26 DPS) [world_drop]; Privateer Musket (5309, -0.26 DPS) [quest]; Deadly Blunderbuss (4369, -0.27 DPS, sim-verified) [crafted] |

**New at 20:** head: Brawler's Leather Hood; neck: Scout's Medallion; shoulder: Serpent's Shoulders; back: Glowing Lizardscale Cloak; chest: Blackened Defias Armor; wrist: Forest Leather Bracers; hands: Gloves of the Fang; waist: Blackened Defias Belt; legs: Blackened Defias Leggings; feet: Blackened Defias Boots; finger1: Legionnaire's Band; finger2: Bounty Hunter's Ring; main_hand: Wingblade; off_hand: Assassin's Blade; ranged: Lil Timmy's Peashooter

No-known-source sample (15 of 294, see the JSON for more): 1189 Overseer's Ring; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 5255 Quilboar Tomahawk; 5748 Centaur Longbow; 5821 Darkstalker Boots; 5968 Rugged Boots; 6478 Rat Stompers

### Band 30 (orc, 0000000000000000-0000000000000000-500230230050000100)

Set DPS (verified): 103.6. Weights run: 6.4s. Verify run: 19.9s. 492 eligible items had no known source.

Race sweep: orc 103.6 ± 0.1, windshaper-skyborne 102.6 ± 0.1, troll 102.2 ± 0.1, tauren 100.7 ± 0.1 (dps); the guide race orc is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=1.762 ± 0.010, strength=1.210 ± 0.001, crit=0.495 ± 0.013 per rating point (14 rating = 1%, 6.932 per %), hit=1.761 ± 0.037 per rating point (10 rating = 1%, 17.611 per %), melee_haste=7.151 ± 0.889, intellect=0.922 ± 0.044

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Helm (252512) | Leatherworking [crafted] | 17.6 attack_power points (1.18 DPS) | yes | Enduring Cap (3020, -0.19 DPS) [world_drop]; Defender's Leather Helm (252455, -0.21 DPS) [crafted]; Dokebi Hat (14584, -1.84 DPS, sim-verified) [world_drop] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 17.5 attack_power points (1.17 DPS) | yes | Kaleidoscope Chain (13084, -0.13 DPS) [world_drop]; Scout's Medallion (19537, -0.23 DPS) [rep] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 25.4 attack_power points (1.70 DPS) | yes | Barbaric Shoulders (5964, -0.71 DPS) [crafted]; Bristlebark Amice (14573, -0.75 DPS) [world_drop]; Mantle of Thieves (2264, -0.82 DPS, sim-verified) [dungeon] |
| back | Hawkeye's Cloak (14593) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tigerstrike Mantle (13108, -0.13 DPS) [world_drop]; Glowing Lizardscale Cloak (6449, -0.36 DPS) [dungeon]; Swiftrunner Cape (6745, -0.36 DPS) [quest] |
| chest | Garb of Florid Feathers (273026) | Excavation Site: Wetlands: Shadetooth [dungeon] | 29.7 attack_power points (1.99 DPS) | yes | Green Leather Armor (4255, -0.55 DPS) [crafted]; Brawler's Leather Tunic (252508, -0.56 DPS) [crafted]; Dusky Leather Armor (7374, -0.76 DPS, sim-verified) [crafted] |
| wrist | Hawkeye's Bracers (14590) | World drop [world_drop] | 15.4 attack_power points (1.03 DPS) | yes | Glowing Magical Bracelets (13106, -0.30 DPS) [world_drop]; Insignia Bracers (6410, -0.32 DPS) [world_drop]; Barbaric Bracers (18948, -0.33 DPS, sim-verified) [crafted] |
| hands | Insignia Gloves (6408) | World drop [world_drop] | 19.0 attack_power points (1.28 DPS) | yes | Toughened Leather Gloves (4253, -0.08 DPS) [crafted]; Wolfclaw Gloves (1978, -0.16 DPS) [dungeon]; Heavy Earthen Gloves (7359, -0.20 DPS) [crafted] |
| waist | Prowler's Leather Belt (252459) | Leatherworking [crafted] | 25.1 attack_power points (1.69 DPS) | yes | Defiler's Chain Girdle (20152, -0.08 DPS) [rep]; Defiler's Leather Girdle (20191, -0.08 DPS) [rep]; Skulker's Leather Belt (252520, -0.14 DPS) [crafted] |
| legs | Ferine Leggings (6690) | Razorfen Kraul: Agathelos the Raging [dungeon] | 37.1 attack_power points (2.48 DPS) | yes | Petrolspill Leggings (9509, -0.83 DPS) [dungeon]; Troll's Bane Leggings (13114, -0.83 DPS) [world_drop]; Trapper's Leather Pants (252501, -1.67 DPS, sim-verified) [crafted] |
| feet | Feet of the Lynx (1121) | World drop [world_drop] | 17.7 attack_power points (1.19 DPS) | yes | Insignia Boots (4055, -0.24 DPS) [world_drop]; Warsong Boots (16977, -0.24 DPS) [quest]; Brawler's Leather Boots (252439, -0.33 DPS, sim-verified) [crafted] |
| finger1 | Legionnaire's Band (19513) | Warsong Outriders [rep] | 17.8 attack_power points (1.20 DPS) | yes | Band of the Fist (17694, -0.40 DPS) [quest]; Ring of Precision (1491, -0.49 DPS) [dungeon]; Lavishly Jeweled Ring (1156, -0.59 DPS) [dungeon] |
| finger2 | Thunderbrow Ring (13097) | World drop [world_drop] | 15.0 attack_power points (1.00 DPS) | yes | Band of the Fist (17694, -0.21 DPS) [quest]; Ring of Precision (1491, -0.29 DPS) [dungeon]; Lavishly Jeweled Ring (1156, -0.40 DPS) [dungeon] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Pronged Reaver (6692) | Razorfen Kraul: Charlga Razorflank [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zealot Blade (13033, -0.82 DPS) [world_drop]; Electrocutioner Leg (9446, -1.21 DPS) [dungeon]; Claw of the Shadowmancer (2912, -4.36 DPS, sim-verified) [world_drop] |
| off_hand | Bloody Brass Knuckles (7683) | Scarlet Monastery: Interrogator Vishas [dungeon] | 318.2 attack_power points (21.33 DPS) | yes | Zealot Blade (13033, -1.15 DPS, sim-verified) [world_drop] |
| ranged | Golemsight Long Gun (273029) | Excavation Site: Wetlands: Relic Guardian [dungeon] | sim-verified (+0.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Double-barreled Shotgun (2098, -0.11 DPS) [world_drop]; Crystalpine Stinger (13037, -0.14 DPS, sim-verified) [world_drop]; Gravespike Repeater (273033, -0.17 DPS) [world] |

**New at 30:** head: Brawler's Leather Helm; neck: Archmagister's Faceted Pendant; shoulder: Forest Tracker Epaulets; back: Hawkeye's Cloak; chest: Garb of Florid Feathers; wrist: Hawkeye's Bracers; hands: Insignia Gloves; waist: Prowler's Leather Belt; legs: Ferine Leggings; feet: Feet of the Lynx; finger1: Legionnaire's Band; finger2: Thunderbrow Ring; main_hand: Pronged Reaver; off_hand: Bloody Brass Knuckles; ranged: Golemsight Long Gun

No-known-source sample (15 of 492, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 5000 Coral Band

### Band 40 (orc, 0000000000000000-0000000000000000-500230230050222131)

Set DPS (verified): 183.5. Weights run: 6.5s. Verify run: 18.3s. 783 eligible items had no known source.

Race sweep: orc 183.5 ± 0.2, windshaper-skyborne 182.5 ± 0.2, troll 181.6 ± 0.2, tauren 179.6 ± 0.2 (dps); the guide race orc is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.778 ± 0.016, strength=1.210 ± 0.002, crit=2.025 ± 0.025 per rating point (14 rating = 1%, 28.355 per %), hit=2.460 ± 0.098 per rating point (10 rating = 1%, 24.598 per %), melee_haste=9.670 ± 1.259, intellect=0.046 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Raging Berserker's Helm (7719) | Scarlet Monastery: Herod [dungeon] | 44.1 attack_power points (3.16 DPS) | yes | White Bandit Mask (10008, -0.02 DPS) [crafted]; Warden's Wizard Hat (14604, -0.56 DPS) [world_drop]; Barbaric Iron Helm (7915, -0.59 DPS) [crafted] |
| neck | Scout's Medallion (19536) | Warsong Outriders [rep] | 30.6 attack_power points (2.19 DPS) | yes | Ethereal Talisman (4430, -0.96 DPS) [quest]; Kaleidoscope Chain (13084, -1.03 DPS) [world_drop]; Zealous Shadowshard Pendant (17772, -1.19 DPS) [quest] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 36.6 attack_power points (2.62 DPS) | yes | Flintrock Shoulders (7755, -0.20 DPS) [dungeon]; Nightscape Shoulders (8192, -0.43 DPS) [crafted]; Resistance Breaker Spaulder (274996, -0.63 DPS) [dungeon] |
| back | Waterlogged Burial Shroud (274612) | The Drowned City: Primeval Elemental [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hawkeye's Cloak (14593, -0.22 DPS) [world_drop]; Imperial Cloak (6432, -0.28 DPS) [dungeon]; Parachute Cloak (10518, -0.28 DPS) [crafted] |
| chest | Icemail Jerkin (1981) | World drop [world_drop] | 91.3 attack_power points (6.54 DPS) | yes | Wolffear Harness (13110, -3.15 DPS) [world_drop]; Quillward Harness (10583, -3.43 DPS, sim-verified) [dungeon]; Tough Scorpid Breastplate (8203, -3.53 DPS) [crafted] |
| wrist | Oathbound Bracers (274599) | The Drowned City: Zul'Alai [dungeon] | 38.8 attack_power points (2.78 DPS) | yes | Imperial Leather Bracers (4061, -1.19 DPS) [dungeon]; Hawkeye's Bracers (14590, -1.24 DPS) [world_drop]; Dusky Bracers (7378, -2.28 DPS, sim-verified) [crafted] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Scarlet Gauntlets (10331, +0.00 DPS) [dungeon]; Outrider's Gloves (287010, +0.00 DPS) [dungeon]; Dragonscale Gauntlets (8347, -3.25 DPS, sim-verified) [crafted] |
| waist | Defiler's Chain Girdle (20153) | The Defilers [rep] | 36.4 attack_power points (2.60 DPS) | yes | Ogron's Sash (13117, -0.03 DPS) [world_drop]; Scorpashi Sash (14652, -0.27 DPS) [world_drop]; Skulker's Leather Belt (252520, -0.29 DPS) [crafted] |
| legs | Basilisk Hide Pants (1718) | World drop [world_drop] | 58.3 attack_power points (4.18 DPS) | yes | Triprunner Dungarees (9624, -0.34 DPS) [quest]; Brinebelly Leggings (274602, -1.19 DPS) [dungeon]; Hawkeye's Breeches (14595, -1.39 DPS) [world_drop] |
| feet | Skulker's Leather Shoes (252531) | Leatherworking [crafted] | 39.0 attack_power points (2.79 DPS) | yes | Blackforge Greaves (6423, -0.03 DPS) [dungeon]; Imperial Leather Boots (6431, -0.17 DPS) [dungeon]; Worn Running Boots (9398, -0.21 DPS) [dungeon] |
| finger1 | Legionnaire's Band (19512) | Warsong Outriders [rep] | 31.9 attack_power points (2.28 DPS) | yes | Falcon's Hook (7552, -0.23 DPS) [dungeon]; Disengagement Ring (276202, -0.69 DPS) [vendor]; Mark of Kern (2262, -0.85 DPS) [dungeon] |
| finger2 | Ring of the Underwood (2951) | World drop [world_drop] | 30.2 attack_power points (2.16 DPS) | yes | Falcon's Hook (7552, -0.11 DPS) [dungeon]; Disengagement Ring (276202, -0.57 DPS) [vendor]; Mark of Kern (2262, -0.73 DPS) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+1.0 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Gill's Gills (286646) | The Drowned City: Gill [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Fiery War Axe (870) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nightblade (1982, +0.00 DPS) [world_drop]; Bloodied Gutslicer (275001, +0.00 DPS) [dungeon]; Gut Ripper (2164, -7.44 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Swiftwind (13038) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Master Hunter's Bow (17686, -0.20 DPS) [quest]; Golemsight Long Gun (273029, -0.20 DPS) [dungeon]; Master Hunter's Rifle (17687, -0.25 DPS) [quest] |

**New at 40:** head: Raging Berserker's Helm; neck: Scout's Medallion; back: Waterlogged Burial Shroud; chest: Icemail Jerkin; wrist: Oathbound Bracers; hands: Gloves of Holy Might; waist: Defiler's Chain Girdle; legs: Basilisk Hide Pants; feet: Skulker's Leather Shoes; finger1: Legionnaire's Band; finger2: Ring of the Underwood; trinket1: Ankh of Life; trinket2: Gill's Gills; main_hand: Fiery War Axe; ranged: Swiftwind

No-known-source sample (15 of 783, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 50 (orc, 5000000000000000-0030000000000000-500230230050222151)

Set DPS (verified): 272.3. Weights run: 6.9s. Verify run: 31.3s. 1001 eligible items had no known source.

Race sweep: orc 272.3 ± 0.2, windshaper-skyborne 270.6 ± 0.2, troll 270.1 ± 0.2, tauren 267.1 ± 0.2 (dps); the guide race orc is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.594 ± 0.014, strength=1.210 ± 0.002, crit=2.019 ± 0.025 per rating point (14 rating = 1%, 28.261 per %), hit=2.768 ± 0.135 per rating point (10 rating = 1%, 27.682 per %), melee_haste=10.893 ± 1.622, intellect=0.046 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Helm of Fire (8348) | Leatherworking [crafted] | 44.1 attack_power points (4.04 DPS) | yes | Blood Guard's Chain Helmet (220821, +0.00 DPS) [vendor]; Raging Berserker's Helm (7719, -0.01 DPS) [dungeon]; Blood Guard's Mail Helmet (220820, -0.20 DPS) [vendor] |
| neck | Skibi's Pendant (13089) | World drop [world_drop] | 39.8 attack_power points (3.64 DPS) | yes | Sentimental Locket (276740, -0.33 DPS) [dungeon]; Scout's Medallion (19535, -0.79 DPS) [rep]; Woven Ivy Necklace (19159, -0.84 DPS) [quest] |
| shoulder | Skulker's Leather Shoulder (252535) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blood Guard's Chain Epaulets (220824, +0.00 DPS) [vendor]; Defias Enforcer's Shoulderpads (276741, +0.00 DPS) [dungeon]; Blood Guard's Mail Epaulets (220823, -0.00 DPS) [vendor] |
| back | Blackveil Cape (11626) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blisterbane Wrap (12552, -0.43 DPS) [dungeon]; Dark Phantom Cape (13122, -0.43 DPS) [world_drop]; Blackmetal Cape (9512, -1.14 DPS) [dungeon] |
| chest | Stone Guard's Chain Armor (220827) | PvP rank 6 · Stone Guard · Horde [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Icemail Jerkin (1981, +0.00 DPS) [world_drop]; Blazewind Breastplate (11193, -0.40 DPS) [quest]; Warbear Harness (15064, -0.70 DPS) [crafted] |
| wrist | Deepfury Bracers (13120) | World drop [world_drop] | 43.7 attack_power points (4.00 DPS) | yes | Oathbound Bracers (274599, -0.30 DPS) [dungeon]; Pridelord Bands (14672, -1.08 DPS) [world_drop]; Skulker's Leather Bracers (252540, -1.09 DPS) [crafted] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragonscale Gauntlets (8347, +0.00 DPS) [crafted]; Skulker's Leather Gauntlets (252548, +0.00 DPS) [crafted]; Outrider's Gloves (287010, +0.00 DPS) [dungeon] |
| waist | Skulker's Leather Waistguard (252474) | Leatherworking [crafted] | 50.8 attack_power points (4.65 DPS) | yes | Defiler's Chain Girdle (20151, -0.24 DPS) [rep]; Defiler's Leather Girdle (20193, -0.24 DPS) [rep]; Prowler's Leather Waistguard (252473, -0.25 DPS) [crafted] |
| legs | Infernal Trickster Leggings (17754) | Maraudon: Lord Vyletongue [dungeon] | 79.9 attack_power points (7.31 DPS) | yes | Defias Enforcer's Legguards (276746, -0.03 DPS) [dungeon]; Stone Guard's Chain Legplates (220833, -1.36 DPS) [vendor]; Serpentskin Leggings (8262, -2.08 DPS) [world_drop] |
| feet | Albino Crocscale Boots (17728) | Maraudon: Rotgrip [dungeon] | 51.9 attack_power points (4.75 DPS) | yes | Fleetfoot Greaves (11627, -0.21 DPS) [dungeon]; Skulker's Leather Boots (252469, -0.44 DPS) [crafted]; Elven Chain Boots (13125, -0.47 DPS) [world_drop] |
| finger1 | Blackstone Ring (17713) | Maraudon: Princess Theradras [dungeon] | 47.7 attack_power points (4.36 DPS) | yes | Legionnaire's Band (19511, -1.12 DPS) [rep]; Wrex's Pinky Ring (276734, -1.75 DPS) [dungeon] |
| finger2 | Masons Fraternity Ring (9533) | Divino-matic Rod [quest] | 36.3 attack_power points (3.32 DPS) | yes | Legionnaire's Band (19511, -0.08 DPS) [rep]; Wrex's Pinky Ring (276734, -0.71 DPS) [dungeon] |
| trinket1 | Devilsaur Eye (19991) | The Green Drake [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Emblem of Slamming (275009, -0.18 DPS) [dungeon] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -0.77 DPS) [crafted]; Devilsaur Tooth (19992, -1.39 DPS) [quest]; Emblem of Slamming (275009, -1.77 DPS) [dungeon] |
| main_hand | Bloodrazor (809) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shadowblade (2163, +0.00 DPS) [world_drop]; Grizzle's Skinner (11702, -0.26 DPS) [dungeon]; Doomforged Straightedge (12535, -1.04 DPS) [dungeon] |
| off_hand | Dawn's Edge (12774) | Blacksmithing [crafted] | 538.3 attack_power points (49.26 DPS) | yes | Claw of Celebras (17738, -5.13 DPS) [dungeon]; White Bone Shredder (11863, -7.35 DPS) [quest] |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Guttbuster (13139, -0.72 DPS) [world_drop]; Gryphonwing Long Bow (13022, -1.06 DPS) [dungeon]; Houndmaster's Rifle (11629, -1.14 DPS) [dungeon] |

**New at 50:** head: Helm of Fire; neck: Skibi's Pendant; shoulder: Skulker's Leather Shoulder; back: Blackveil Cape; chest: Stone Guard's Chain Armor; wrist: Deepfury Bracers; waist: Skulker's Leather Waistguard; legs: Infernal Trickster Leggings; feet: Albino Crocscale Boots; finger1: Blackstone Ring; finger2: Masons Fraternity Ring; trinket1: Devilsaur Eye; trinket2: Rune of the Guard Captain; main_hand: Bloodrazor; off_hand: Dawn's Edge; ranged: Precisely Calibrated Boomstick

No-known-source sample (15 of 1001, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60 (orc, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 386.2. Weights run: 4.9s. Verify run: 60.6s. 2430 eligible items had no known source.

Race sweep: windshaper-skyborne 388.6 ± 0.4, troll 387.7 ± 0.4, orc 386.2 ± 0.4, tauren 381.8 ± 0.4 (dps); windshaper-skyborne beats the guide race orc by 2.4 (0.63%) ± 0.6, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.242 ± 0.016, strength=1.210 ± 0.002, crit=2.000 ± 0.032 per rating point (14 rating = 1%, 28.001 per %), hit=1.592 ± 0.139 per rating point (10 rating = 1%, 15.925 per %), melee_haste=16.335 ± 1.841, intellect=1.326 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 125.5 attack_power points (15.78 DPS) | yes | Warlord's Chain Greathelm (231568, +0.00 DPS) [vendor]; Warlord's Chain Helmet (16566, -0.67 DPS) [vendor]; Beastmaster's Cap (226887, -7.53 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 54.0 attack_power points (6.79 DPS) | yes | Beads of Ogre Might (22150, -1.77 DPS) [quest]; Pendant of Celerity (22340, -1.97 DPS) [dungeon]; Skibi's Pendant (13089, -2.36 DPS) [world_drop] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 88.5 attack_power points (11.14 DPS) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, -0.13 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deathguard's Cloak (20068, -1.06 DPS) [rep]; Howler's Furs (272414, -1.22 DPS) [vendor]; Blackveil Cape (11626, -1.88 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 126.9 attack_power points (15.96 DPS) | yes | Warlord's Chain Armor (231566, +0.00 DPS) [vendor]; Warlord's Chain Chestpiece (16565, -0.85 DPS) [vendor]; Timbermaw Tunic (252484, -5.24 DPS, sim-verified) [crafted] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 55.9 attack_power points (7.03 DPS) | yes | General's Chain Wristguards (16570, -0.22 DPS) [pvp]; Windtalker's Wristguards (19582, -0.92 DPS) [rep]; Beastmaster's Bindings (226885, -1.35 DPS) [quest] |
| hands | Raider Gloves (272099) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Gloves (16571, +0.00 DPS) [vendor]; General's Chain Grips (231569, +0.00 DPS) [vendor]; General's Chain Vices (231575, +0.00 DPS) [vendor] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 72.4 attack_power points (9.10 DPS) | yes | General's Chain Girdle (16572, -0.26 DPS) [pvp]; Marksman's Girdle (22232, -1.18 DPS) [dungeon]; Defiler's Chain Girdle (20150, -1.31 DPS) [rep] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 122.4 attack_power points (15.39 DPS) | yes | General's Chain Legplates (231567, +0.00 DPS) [vendor]; General's Chain Legguards (231574, -0.28 DPS) [pvp]; Outrider's Leather Pants (22740, -7.13 DPS, sim-verified) [rep] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 66.1 attack_power points (8.31 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Bloodmail Boots (14616, -1.01 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -2.25 DPS) [dungeon]; Legionnaire's Band (19510, -2.36 DPS) [rep]; Naglering (11669, -10.62 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Band (19510, -1.02 DPS) [rep]; Amalgam's Band (22326, -1.43 DPS) [dungeon]; Painweaver Band (13098, -3.92 DPS, sim-verified) [dungeon] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Teebu's Blazing Longsword (1728) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Quickblade (234553, +0.00 DPS) [pvp]; High Warlord's Hacker (235476, +0.00 DPS) [vendor]; Annihilator (12798, -12.88 DPS, sim-verified) [crafted] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (80.26 DPS) | yes | High Warlord's Left Claw (234558, +0.00 DPS) [pvp]; Alcor's Sunrazor (14555, -2.96 DPS, sim-verified) [world_drop]; Dal'Rend's Tribal Guardian (12939, -7.39 DPS) [dungeon] |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -0.54 DPS) [quest]; Ancient Bone Bow (18680, -0.63 DPS) [dungeon]; Eaglehorn Long Bow (13023, -0.91 DPS) [world_drop] |

**New at 60:** head: Black Dragonscale Helm; neck: Mark of Fordring; shoulder: Darkspear Pauldrons; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Forest Stalker's Bracers; hands: Raider Gloves; waist: Ranger's Belt; legs: Outrider's Chain Leggings; feet: Windreaver Greaves; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Hand of Justice; trinket2: Blackhand's Breadth; main_hand: Teebu's Blazing Longsword; off_hand: Felstriker

No-known-source sample (15 of 2430, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60, raid preset (orc, 5000000000000000-0050052010000000-500230230050222151)

Set DPS (verified): 1003.1. Weights run: 4.3s. Verify run: 55.6s. 2430 eligible items had no known source.

Race sweep: windshaper-skyborne 1005.0 ± 1.0, orc 1003.1 ± 1.0, troll 1000.6 ± 1.0, tauren 989.9 ± 1.0 (dps); windshaper-skyborne beats the guide race orc by 1.9 (0.19%) ± 1.4, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, agility=2.145 ± 0.015, strength=1.210 ± 0.002, crit=1.947 ± 0.030 per rating point (14 rating = 1%, 27.252 per %), hit=1.462 ± 0.170 per rating point (10 rating = 1%, 14.621 per %), melee_haste=20.437 ± 2.457, intellect=1.264 ± 0.002

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 120.3 attack_power points (36.34 DPS) | yes | Warlord's Chain Greathelm (231568, +0.00 DPS) [vendor]; Champion's Chain Greathelm (227080, -1.49 DPS) [vendor]; Warlord's Chain Helmet (16566, -1.50 DPS) [vendor] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 53.3 attack_power points (16.08 DPS) | yes | Beads of Ogre Might (22150, -4.42 DPS) [quest]; Pendant of Celerity (22340, -5.19 DPS) [dungeon]; Skibi's Pendant (13089, -5.83 DPS) [world_drop] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 85.2 attack_power points (25.72 DPS) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, -0.64 DPS) [pvp] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Black Baron (13340, +0.00 DPS) [dungeon]; Deathguard's Cloak (20068, +0.00 DPS) [rep]; Blackveil Cape (11626, -1.61 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 121.2 attack_power points (36.61 DPS) | yes | Warlord's Chain Armor (231566, +0.00 DPS) [vendor]; Warlord's Chain Chestpiece (16565, -1.78 DPS) [vendor]; Warlord's Chain Hauberk (231573, -1.78 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 54.1 attack_power points (16.33 DPS) | yes | General's Chain Wristguards (16570, -0.70 DPS) [pvp]; Windtalker's Wristguards (19582, -1.80 DPS) [rep]; Beastmaster's Bindings (226885, -3.29 DPS) [quest] |
| hands | Trueaim Gauntlets (13255) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Gloves (16571, +0.00 DPS) [vendor]; General's Chain Grips (231569, +0.00 DPS) [vendor]; General's Chain Vices (231575, +0.00 DPS) [vendor] |
| waist | Marksman's Girdle (22232) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Girdle (16572, +0.00 DPS) [pvp]; Defiler's Chain Girdle (20150, +0.00 DPS) [rep]; Ranger's Belt (272397, +0.00 DPS) [vendor] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 117.0 attack_power points (35.32 DPS) | yes | General's Chain Legplates (231567, +0.00 DPS) [vendor]; General's Chain Legguards (231574, -0.48 DPS) [pvp]; Legionnaire's Chain Legplates (227079, -3.05 DPS) [vendor] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 62.6 attack_power points (18.90 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Blood Guard's Chain Sabatons (227082, -2.12 DPS) [vendor] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -5.02 DPS) [dungeon]; Legionnaire's Band (19510, -5.36 DPS) [rep]; Amalgam's Band (22326, -6.35 DPS) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -1.63 DPS) [dungeon]; Legionnaire's Band (19510, -1.97 DPS) [rep]; Amalgam's Band (22326, -2.96 DPS) [dungeon] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Teebu's Blazing Longsword (1728) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Quickblade (234553, +0.00 DPS) [pvp]; High Warlord's Hacker (235476, +0.00 DPS) [vendor]; High Warlord's Shiv (235478, +0.00 DPS) [vendor] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (192.74 DPS) | yes | High Warlord's Left Claw (234558, +0.00 DPS) [pvp]; Dal'Rend's Tribal Guardian (12939, -17.75 DPS) [dungeon]; Claw of Celebras (17738, -47.11 DPS) [dungeon] |
| ranged | Blackcrow (12651) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, +0.00 DPS) [world_drop]; Ancient Bone Bow (18680, +0.00 DPS) [dungeon]; Bloodseeker (19107, +0.00 DPS) [quest] |

**New at 60:** head: Black Dragonscale Helm; neck: Mark of Fordring; shoulder: Darkspear Pauldrons; back: Howler's Furs; chest: Dawn Armor; wrist: Forest Stalker's Bracers; hands: Trueaim Gauntlets; waist: Marksman's Girdle; legs: Outrider's Chain Leggings; feet: Windreaver Greaves; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Hand of Justice; trinket2: Blackhand's Breadth; main_hand: Teebu's Blazing Longsword; off_hand: Felstriker; ranged: Blackcrow

No-known-source sample (15 of 2430, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

