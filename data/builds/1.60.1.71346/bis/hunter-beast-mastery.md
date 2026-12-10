# Leveling BiS: Beast Mastery

Prototype output of `sim/cmd/leveling-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 20 (night-elf, 5320000100000000-0000000000000000-000000000000000000)

Set DPS (verified): 87.8. Weights run: 5.5s. Verify run: 8.0s. 298 eligible items had no known source.

Race sweep: night-elf 87.8 ± 0.1, high-order-skyborne 86.6 ± 0.1, human 86.1 ± 0.1, dwarf 84.0 ± 0.1 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.194 ± 0.011, crit=0.700 ± 0.011 per rating point (14 rating = 1%, 9.798 per %), hit=1.100 ± 0.032 per rating point (10 rating = 1%, 11.000 per %), melee_haste=5.547 ± 0.510, intellect=1.643 ± 0.026, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Hood (252504) | Leatherworking [crafted] | 25.6 ranged_attack_power points (2.32 DPS) | yes | Trapper's Leather Hood (252505, -1.19 DPS, sim-verified) [crafted]; Shadow Goggles (4373, -1.57 DPS) [crafted] |
| neck | Sentinel's Medallion (20444) | Silverwing Sentinels [rep] | 19.2 ranged_attack_power points (1.74 DPS) | yes | Erudite's Amulet (277204, -1.15 DPS, sim-verified) [quest] |
| shoulder | Serpent's Shoulders (5404) | Wailing Caverns: Lady Anacondra [dungeon] | 16.0 ranged_attack_power points (1.45 DPS) | yes | Magician's Mantle (12998, -0.62 DPS, sim-verified) [world_drop]; Reinforced Woolen Shoulders (4315, -0.85 DPS) [crafted] |
| back | Glowing Lizardscale Cloak (6449) | Wailing Caverns: Skum [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Brotherhood (5193, -0.28 DPS, sim-verified) [dungeon]; Sentry Cloak (2059, -0.58 DPS) [world_drop]; Bristlebark Cape (14571, -0.58 DPS) [world_drop] |
| chest | Tunic of Westfall (2041) | The Defias Brotherhood [quest] | 35.1 ranged_attack_power points (3.19 DPS) | yes | Trapper's Leather Armor (252491, -0.93 DPS, sim-verified) [crafted]; Brawler's Leather Armor (252490, -1.16 DPS) [crafted]; Mystic's Wrap (14369, -1.28 DPS) [world_drop] |
| wrist | Forest Leather Bracers (3202) | World drop [world_drop] | 16.0 ranged_attack_power points (1.45 DPS) | yes | Wolf Bracers (4794, -0.28 DPS, sim-verified) [vendor]; Bristlebark Bindings (14569, -0.58 DPS) [world_drop]; Bravo's Armbands (270015, -0.58 DPS) [quest] |
| hands | Gloves of the Fang (10413) (or Serpent Gloves (5970)) | Wailing Caverns: Druid of the Fang [dungeon] | 19.2 ranged_attack_power points (1.74 DPS) | yes | Serpent Gloves (5970, +0.00 DPS) [dungeon]; Trapper's Leather Gloves (252495, -0.13 DPS) [crafted]; Riding Gloves (1304, -0.42 DPS) [quest] |
| waist | Blackened Defias Belt (10403) | The Deadmines: Captain Greenskin [dungeon] | 18.0 ranged_attack_power points (1.63 DPS) | yes | Deviate Scale Belt (6468, -0.18 DPS) [crafted]; Trapper's Leather Belt (252429, -0.41 DPS, sim-verified) [crafted]; Keller's Girdle (2911, -0.44 DPS) [world_drop] |
| legs | Leggings of the Fang (10410) | Wailing Caverns: Lord Cobrahn [dungeon] | sim-verified (+0.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Brawler's Leather Pants (252500, +0.00 DPS) [crafted]; Duty Bound Leggings (279868, -0.27 DPS) [quest]; Trapper's Leather Pants (252501, -0.54 DPS, sim-verified) [crafted] |
| feet | Feet of the Lynx (1121) | World drop [world_drop] | 25.6 ranged_attack_power points (2.32 DPS) | yes | Trapper's Leather Boots (252440, -0.41 DPS, sim-verified) [crafted]; Blackened Defias Boots (10402, -0.58 DPS) [dungeon]; Footpads of the Fang (10411, -0.58 DPS) [dungeon] |
| finger1 | Lavishly Jeweled Ring (1156) | The Deadmines: Gilnid [dungeon] | 16.2 ranged_attack_power points (1.47 DPS) | yes | Volcanic Rock Ring (12053, -1.03 DPS) [world_drop]; Minor Channeling Ring (1449, -1.18 DPS) [quest] |
| finger2 | Protector's Band (20439) | Silverwing Sentinels [rep] | 12.8 ranged_attack_power points (1.16 DPS) | yes | Minor Channeling Ring (1449, -0.86 DPS) [quest]; Volcanic Rock Ring (12053, -1.04 DPS, sim-verified) [world_drop] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Impaling Harpoon (5200) | The Deadmines: Captain Greenskin [dungeon] | 37.0 ranged_attack_power points (3.36 DPS) | yes | Bronze Dory (250603, -0.91 DPS, sim-verified) [crafted]; Lupine Axe (1220, -1.62 DPS) [world]; Piercing Axe (6094, -1.62 DPS) [quest] |
| off_hand | - | - |  |  |  |
| ranged | Ranger Bow (3021) | World drop [world_drop] | 179.5 ranged_attack_power points (16.29 DPS) | yes | Venomstrike (6469, -0.27 DPS, sim-verified) [dungeon]; Lil Timmy's Peashooter (13136, -1.20 DPS) [world_drop]; Lovingly Crafted Boomstick (4372, -3.94 DPS) [crafted] |

**New at 20:** head: Brawler's Leather Hood; neck: Sentinel's Medallion; shoulder: Serpent's Shoulders; back: Glowing Lizardscale Cloak; chest: Tunic of Westfall; wrist: Forest Leather Bracers; hands: Gloves of the Fang; waist: Blackened Defias Belt; legs: Leggings of the Fang; feet: Feet of the Lynx; finger1: Lavishly Jeweled Ring; finger2: Protector's Band; main_hand: Impaling Harpoon; ranged: Ranger Bow

No-known-source sample (15 of 298, see the JSON for more): 1189 Overseer's Ring; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5255 Quilboar Tomahawk; 5748 Centaur Longbow; 5821 Darkstalker Boots

### Band 30 (night-elf, 5320000505000100-0000000000000000-000000000000000000)

Set DPS (verified): 135.7. Weights run: 5.5s. Verify run: 12.7s. 493 eligible items had no known source.

Race sweep: night-elf 135.7 ± 0.1, human 134.6 ± 0.1, high-order-skyborne 134.3 ± 0.1, dwarf 131.2 ± 0.1 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.078 ± 0.011, crit=0.930 ± 0.015 per rating point (14 rating = 1%, 13.026 per %), hit=1.544 ± 0.048 per rating point (10 rating = 1%, 15.439 per %), melee_haste=5.533 ± 0.642, intellect=1.804 ± 0.026, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Enduring Cap (3020) | World drop [world_drop] | sim-verified (+0.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Brawler's Leather Helm (252512, -0.29 DPS, sim-verified) [crafted]; Resilient Cap (14401, -0.29 DPS) [world_drop]; Brawler's Leather Hood (252504, -0.42 DPS) [crafted] |
| neck | Sentinel's Medallion (19541) | Silverwing Sentinels [rep] | 24.6 ranged_attack_power points (2.46 DPS) | yes | Archmagister's Faceted Pendant (273049, -0.18 DPS) [world]; Kaleidoscope Chain (13084, -0.51 DPS) [world_drop]; Seal of the Expedition (271920, -1.56 DPS) [rep] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 33.9 ranged_attack_power points (3.39 DPS) | yes | Mantle of Thieves (2264, -0.31 DPS) [dungeon]; Dark Leather Shoulders (4252, -1.23 DPS) [crafted]; Insignia Mantle (4721, -1.23 DPS) [world_drop] |
| back | Tigerstrike Mantle (13108) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hawkeye's Cloak (14593, -0.31 DPS) [world_drop]; Sergeant Major's Cape (16315, -0.51 DPS) [pvp]; Glowing Lizardscale Cloak (6449, -0.62 DPS) [dungeon] |
| chest | Garb of Florid Feathers (273026) | Excavation Site: Wetlands: Shadetooth [dungeon] | 54.8 ranged_attack_power points (5.48 DPS) | yes | Dusky Leather Armor (7374, -0.99 DPS, sim-verified) [crafted]; Green Leather Armor (4255, -1.57 DPS) [crafted]; Trapper's Leather Tunic (252509, -1.93 DPS) [crafted] |
| wrist | Hawkeye's Bracers (14590) (or Insignia Bracers (6410)) | World drop [world_drop] | 18.5 ranged_attack_power points (1.85 DPS) | yes | Insignia Bracers (6410, +0.00 DPS) [world_drop]; Madwolf Bracers (897, -0.31 DPS) [world]; Forest Leather Bracers (3202, -0.31 DPS) [world_drop] |
| hands | Cartilage Shapers (273054) | Lyn the Ignored [world] | 27.7 ranged_attack_power points (2.77 DPS) | yes | Hotshot Pilot's Gloves (9491, -0.10 DPS) [dungeon]; Pilferer's Gloves (7358, -0.31 DPS) [crafted]; Resilient Handgrips (14403, -0.76 DPS) [world_drop] |
| waist | Stalker's Leather Belt (252521) | Leatherworking [crafted] | 38.5 ranged_attack_power points (3.85 DPS) | yes | Green Leather Belt (4257, -0.98 DPS, sim-verified) [crafted]; Skulker's Leather Belt (252520, -1.08 DPS) [crafted]; Prowler's Leather Belt (252459, -1.28 DPS) [crafted] |
| legs | Ferine Leggings (6690) | Razorfen Kraul: Agathelos the Raging [dungeon] | 47.6 ranged_attack_power points (4.77 DPS) | yes | Petrolspill Leggings (9509, -0.46 DPS) [dungeon]; Troll's Bane Leggings (13114, -0.46 DPS) [world_drop]; Trapper's Leather Legguards (252517, -0.73 DPS) [crafted] |
| feet | Insignia Boots (4055) (or Feet of the Lynx (1121)) | World drop [world_drop] | 24.6 ranged_attack_power points (2.46 DPS) | yes | Feet of the Lynx (1121, +0.00 DPS) [world_drop]; Trapper's Leather Boots (252440, -0.20 DPS) [crafted]; Footpads of the Fang (10411, -0.62 DPS) [dungeon] |
| finger1 | Ring of Precision (1491) (or Protector's Band (19517)) | Blackfathom Deeps [dungeon] | 18.5 ranged_attack_power points (1.85 DPS) | yes | Lavishly Jeweled Ring (1156, -0.15 DPS) [dungeon]; Seal of Wrynn (2933, -0.20 DPS) [quest]; Monkey Ring (6748, -0.31 DPS) [quest] |
| finger2 | Protector's Band (19517) | Silverwing Sentinels [rep] | 18.5 ranged_attack_power points (1.85 DPS) | yes | Lavishly Jeweled Ring (1156, -0.15 DPS) [dungeon]; Seal of Wrynn (2933, -0.20 DPS) [quest]; Monkey Ring (6748, -0.31 DPS) [quest] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Vendetta (776) | Razorfen Kraul [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Serpentblade (3850, -0.52 DPS) [crafted]; Daring Dirk (12248, -0.62 DPS) [vendor]; Felbough Arm (273037, -1.02 DPS, sim-verified) [world] |
| off_hand | Sentinel's Blade (212583) | Illiyana Moonblaze [vendor] | 18.5 ranged_attack_power points (1.85 DPS) | yes | Jade Serpentblade (3850, +0.00 DPS) [crafted] |
| ranged | Golemsight Long Gun (273029) | Excavation Site: Wetlands: Relic Guardian [dungeon] | 250.9 ranged_attack_power points (25.09 DPS) | yes | Crystalpine Stinger (13037, -0.88 DPS) [world_drop]; Ironweaver (13137, -1.47 DPS, sim-verified) [world_drop]; Harpyclaw Short Bow (13019, -1.81 DPS) [world_drop] |

**New at 30:** head: Enduring Cap; neck: Sentinel's Medallion; shoulder: Forest Tracker Epaulets; back: Tigerstrike Mantle; chest: Garb of Florid Feathers; wrist: Hawkeye's Bracers; hands: Cartilage Shapers; waist: Stalker's Leather Belt; legs: Ferine Leggings; feet: Insignia Boots; finger1: Ring of Precision; finger2: Protector's Band; main_hand: Vendetta; off_hand: Sentinel's Blade; ranged: Golemsight Long Gun

No-known-source sample (15 of 493, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 40 (night-elf, 5420001505001251-0000000000000000-000000000000000000)

Set DPS (verified): 218.3. Weights run: 5.7s. Verify run: 20.9s. 793 eligible items had no known source.

Race sweep: night-elf 218.3 ± 0.1, human 217.4 ± 0.1, high-order-skyborne 216.6 ± 0.1, dwarf 214.1 ± 0.1 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=2.857 ± 0.028, crit=0.833 ± 0.044 per rating point (14 rating = 1%, 11.668 per %), hit=1.697 ± 0.076 per rating point (10 rating = 1%, 16.966 per %), melee_haste=9.530 ± 0.823, intellect=1.403 ± 0.035, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | War Handler's Gaze (275002) | Krol'dok Stronghold: War Handler Ashka [dungeon] | 45.5 ranged_attack_power points (4.50 DPS) | yes | Corpseshroud (10574, -0.45 DPS) [dungeon]; Warden's Wizard Hat (14604, -0.70 DPS, sim-verified) [world_drop]; Nightscape Headband (8176, -1.11 DPS) [crafted] |
| neck | Sentinel's Medallion (19540) | Silverwing Sentinels [rep] | 31.4 ranged_attack_power points (3.11 DPS) | yes | Archmagister's Faceted Pendant (273049, -1.09 DPS) [world]; Kaleidoscope Chain (13084, -1.42 DPS) [world_drop]; Zealous Shadowshard Pendant (17772, -1.73 DPS) [quest] |
| shoulder | Nightscape Shoulders (8192) (or Forest Tracker Epaulets (2278)) | Leatherworking [crafted] | 31.4 ranged_attack_power points (3.11 DPS) | yes | Forest Tracker Epaulets (2278, +0.00 DPS) [world_drop]; Flintrock Shoulders (7755, -0.28 DPS) [dungeon]; Resistance Breaker Spaulder (274996, -0.28 DPS) [dungeon] |
| back | Sergeant Major's Cape (16336) | PvP rank 5 · Sergeant Major · Alliance [pvp] | sim-decided (no score - a real sim tournament chose this pick) | yes | Imperial Cloak (6432, -0.27 DPS) [dungeon]; Tigerstrike Mantle (13108, -0.27 DPS) [world_drop]; Parachute Cloak (10518, -1.75 DPS, sim-verified) [crafted] |
| chest | Icemail Jerkin (1981) | World drop [world_drop] | 85.5 ranged_attack_power points (8.47 DPS) | yes | Tough Scorpid Breastplate (8203, -3.25 DPS) [crafted]; Quillward Harness (10583, -3.64 DPS, sim-verified) [dungeon]; Wolffear Harness (13110, -3.66 DPS) [world_drop] |
| wrist | Oathbound Bracers (274599) | The Drowned City: Zul'Alai [dungeon] | 32.4 ranged_attack_power points (3.21 DPS) | yes | Tough Scorpid Bracers (8205, -0.40 DPS) [crafted]; Green Leather Bracers (4259, -0.82 DPS) [crafted]; Dusky Bracers (7378, -0.95 DPS) [crafted] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Stalker's Leather Gloves (252526, +0.00 DPS) [crafted]; Outrider's Gloves (287010, +0.00 DPS) [dungeon]; Tough Scorpid Gloves (8204, -1.97 DPS, sim-verified) [crafted] |
| waist | Stalker's Leather Belt (252521) | Leatherworking [crafted] | 34.1 ranged_attack_power points (3.38 DPS) | yes | Highlander's Leather Girdle (20116, -0.41 DPS) [rep]; Scorpashi Sash (14652, -0.55 DPS) [world_drop]; Umbral Scaled Belt (286658, -0.62 DPS, sim-verified) [dungeon] |
| legs | Basilisk Hide Pants (1718) | World drop [world_drop] | 60.0 ranged_attack_power points (5.94 DPS) | yes | Triprunner Dungarees (9624, -1.38 DPS, sim-verified) [quest]; Brinebelly Leggings (274602, -1.70 DPS) [dungeon]; Ferine Leggings (6690, -1.70 DPS) [dungeon] |
| feet | Stalker's Mail Boots (252562) | Leatherworking [crafted] | 41.2 ranged_attack_power points (4.08 DPS) | yes | Swampwalker Boots (2276, -0.41 DPS) [world_drop]; Imperial Leather Boots (6431, -0.97 DPS) [dungeon]; Worn Running Boots (9398, -2.31 DPS, sim-verified) [dungeon] |
| finger1 | Ring of the Underwood (2951) | World drop [world_drop] | 28.6 ranged_attack_power points (2.83 DPS) | yes | Protector's Band (19515, -0.57 DPS) [rep]; Field Researcher's Loop (281634, -0.85 DPS) [quest]; Falcon's Hook (7552, -3.60 DPS, sim-verified) [dungeon] |
| finger2 | Disengagement Ring (276202) | Friz Frazzlespark [vendor] | sim-verified (+0.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Protector's Band (19515, +0.00 DPS) [rep]; Falcon's Hook (7552, -0.23 DPS, sim-verified) [dungeon]; Field Researcher's Loop (281634, -0.28 DPS) [quest] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+1.7 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Gill's Gills (286646) | The Drowned City: Gill [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Steel Spear (250605, -0.63 DPS) [crafted]; Felbough Arm (273037, -0.79 DPS) [world]; Claw of the Shadowmancer (2912, -6.49 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Bow of Searing Arrows (2825) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shadowforge Bushmaster (9422, -3.11 DPS) [dungeon]; Swiftwind (13038, -3.22 DPS) [world_drop]; The Silencer (13138, -4.92 DPS, sim-verified) [world_drop] |

**New at 40:** head: War Handler's Gaze; neck: Sentinel's Medallion; shoulder: Nightscape Shoulders; back: Sergeant Major's Cape; chest: Icemail Jerkin; wrist: Oathbound Bracers; hands: Gloves of Holy Might; legs: Basilisk Hide Pants; feet: Stalker's Mail Boots; finger1: Ring of the Underwood; finger2: Disengagement Ring; trinket1: Ankh of Life; trinket2: Gill's Gills; main_hand: Staff of Jordan; ranged: Bow of Searing Arrows

No-known-source sample (15 of 793, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 50 (night-elf, 5420001505001251-0050500000000000-000000000000000000)

Set DPS (verified): 303.1. Weights run: 5.4s. Verify run: 25.0s. 1010 eligible items had no known source.

Race sweep: night-elf 303.1 ± 0.2, human 301.3 ± 0.2, high-order-skyborne 301.1 ± 0.2, dwarf 298.5 ± 0.2 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.017 ± 0.028, crit=1.562 ± 0.049 per rating point (14 rating = 1%, 21.874 per %), hit=2.139 ± 0.093 per rating point (10 rating = 1%, 21.389 per %), melee_haste=10.136 ± 1.012, intellect=1.542 ± 0.039, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Helm of Exile (11124) | Jammal'an the Prophet [quest] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Knight-Lieutenant's Chain Helmet (220822, +0.00 DPS) [vendor]; Chief Architect's Monocle (11839, -0.27 DPS) [dungeon]; Tough Scorpid Helm (8208, -1.42 DPS, sim-verified) [crafted] |
| neck | Skibi's Pendant (13089) | World drop [world_drop] | 39.2 ranged_attack_power points (4.22 DPS) | yes | Sentinel's Medallion (19540, -0.65 DPS) [rep] |
| shoulder | Tough Scorpid Shoulders (8207) | Leatherworking [crafted] | 45.6 ranged_attack_power points (4.91 DPS) | yes | Knight-Lieutenant's Chain Epaulets (220825, +0.00 DPS) [vendor]; Phytoskin Spaulders (17749, -0.04 DPS) [dungeon]; Stalker's Mail Shoulders (252566, -0.17 DPS) [crafted] |
| back | Dark Phantom Cape (13122) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackveil Cape (11626, -0.32 DPS) [dungeon]; Blackmetal Cape (9512, -0.97 DPS) [dungeon]; Blisterbane Wrap (12552, -1.17 DPS, sim-verified) [dungeon] |
| chest | Icemail Jerkin (1981) | World drop [world_drop] | 93.8 ranged_attack_power points (10.10 DPS) | yes | Blazewind Breastplate (11193, -2.63 DPS) [quest]; Knight's Chain Armor (220828, -3.05 DPS, sim-verified) [vendor]; Quillward Harness (10583, -3.93 DPS) [dungeon] |
| wrist | Deepfury Bracers (13120) | World drop [world_drop] | 45.3 ranged_attack_power points (4.87 DPS) | yes | Stalker's Mail Bracers (252570, -0.95 DPS) [crafted]; Bracers of the Stone Princess (17714, -1.03 DPS) [dungeon]; Oathbound Bracers (274599, -1.53 DPS, sim-verified) [dungeon] |
| hands | Stalker's Mail Gauntlets (252584) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hibernal Gloves (8110, -1.13 DPS) [world_drop]; Rockgrip Gauntlets (17736, -1.20 DPS) [dungeon]; Sergeant Major's Chain Gauntlets (220829, -2.21 DPS, sim-verified) [vendor] |
| waist | Stalker's Mail Belt (252588) | Leatherworking [crafted] | 57.7 ranged_attack_power points (6.21 DPS) | yes | Sagebrush Girdle (17778, -1.17 DPS, sim-verified) [quest]; Skulker's Leather Waistguard (252474, -1.66 DPS) [crafted]; Highlander's Chain Girdle (20088, -1.70 DPS) [rep] |
| legs | Infernal Trickster Leggings (17754) | Maraudon: Lord Vyletongue [dungeon] | 94.1 ranged_attack_power points (10.13 DPS) | yes | Knight's Chain Legplates (220832, -1.56 DPS) [vendor]; Imperial Red Pants (8251, -2.76 DPS) [world_drop]; Defias Enforcer's Legguards (276746, -6.61 DPS, sim-verified) [dungeon] |
| feet | Fleetfoot Greaves (11627) | Blackrock Depths: Houndmaster Grebmar [dungeon] | 66.6 ranged_attack_power points (7.17 DPS) | yes | Albino Crocscale Boots (17728, -1.25 DPS, sim-verified) [dungeon]; Elven Chain Boots (13125, -1.32 DPS) [world_drop]; Stalker's Mail Sabatons (252576, -1.45 DPS) [crafted] |
| finger1 | Masons Fraternity Ring (9533) | Divino-matic Rod [quest] | 42.2 ranged_attack_power points (4.55 DPS) | yes | Wrex's Pinky Ring (276734, -0.97 DPS) [dungeon]; Ring of the Underwood (2951, -1.30 DPS) [world_drop]; Mindseye Circle (10634, -1.40 DPS) [dungeon] |
| finger2 | Blackstone Ring (17713) | Maraudon: Princess Theradras [dungeon] | 41.4 ranged_attack_power points (4.46 DPS) | yes | Ring of the Underwood (2951, -1.21 DPS) [world_drop]; Mindseye Circle (10634, -1.31 DPS) [dungeon]; Wrex's Pinky Ring (276734, -2.94 DPS, sim-verified) [dungeon] |
| trinket1 | Thunderbrew's Boot Flask (744) | Sweet Amber [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Eye (19991, +0.00 DPS) [quest]; Emblem of Slamming (275009, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -1.44 DPS, sim-verified) [crafted] |
| trinket2 | Devilsaur Tooth (19992) | The Green Drake [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -0.20 DPS) [crafted]; Devilsaur Eye (19991, -0.55 DPS) [quest]; Emblem of Slamming (275009, -0.77 DPS) [dungeon] |
| main_hand | Eyegouger (9480) | Zul'Farrak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warmonger (13052, -0.56 DPS) [world_drop]; Staff of Jordan (873, -0.70 DPS) [world_drop]; Shadowblade (2163, -1.61 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Gryphonwing Long Bow (13022, -0.02 DPS) [dungeon]; Hurricane (2824, -1.43 DPS, sim-verified) [world_drop]; Houndmaster's Rifle (11629, -1.77 DPS) [dungeon] |

**New at 50:** head: Helm of Exile; neck: Skibi's Pendant; shoulder: Tough Scorpid Shoulders; back: Dark Phantom Cape; wrist: Deepfury Bracers; hands: Stalker's Mail Gauntlets; waist: Stalker's Mail Belt; legs: Infernal Trickster Leggings; feet: Fleetfoot Greaves; finger1: Masons Fraternity Ring; finger2: Blackstone Ring; trinket1: Thunderbrew's Boot Flask; trinket2: Devilsaur Tooth; main_hand: Eyegouger; ranged: Precisely Calibrated Boomstick

No-known-source sample (15 of 1010, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60 (night-elf, 5420001505001251-0050550001000000-400000000000000000)

Set DPS (verified): 467.3. Weights run: 5.8s. Verify run: 67.8s. 2429 eligible items had no known source.

Race sweep: night-elf 467.3 ± 0.2, high-order-skyborne 466.1 ± 0.3, human 465.2 ± 0.2, dwarf 462.9 ± 0.2 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.106 ± 0.028, crit=2.067 ± 0.055 per rating point (14 rating = 1%, 28.932 per %), hit=3.333 ± 0.123 per rating point (10 rating = 1%, 33.326 per %), melee_haste=15.135 ± 1.373, intellect=1.442 ± 0.015, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 148.9 ranged_attack_power points (20.46 DPS) | yes | Field Marshal's Chain Helm (231580, +0.00 DPS) [pvp]; Field Marshal's Chain Greathelm (231562, -1.91 DPS) [vendor]; Beastmaster's Cap (226887, -9.33 DPS, sim-verified) [quest] |
| neck | Pendant of Celerity (22340) | Blackrock Spire: Lord Valthalak [dungeon] | 64.4 ranged_attack_power points (8.85 DPS) | yes | Beads of Ogre Might (22150, -1.19 DPS, sim-verified) [quest]; Mark of Fordring (15411, -1.30 DPS) [quest]; Star of Mystaria (12103, -1.51 DPS) [dungeon] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 112.8 ranged_attack_power points (15.50 DPS) | yes | Field Marshal's Chain Spaulders (16468, +0.00 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Howler's Furs (272414, -1.12 DPS, sim-verified) [vendor]; Shadow Prowler's Cloak (22269, -2.32 DPS) [dungeon]; Cloak of the Honor Guard (20073, -2.34 DPS) [rep] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 177.2 ranged_attack_power points (24.34 DPS) | yes | Field Marshal's Chain Breastplate (16466, -3.48 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, -3.48 DPS) [vendor]; Beastmaster's Tunic (226886, -4.71 DPS, sim-verified) [quest] |
| wrist | Beastmaster's Bindings (226885) | An Earnest Proposition [quest] | 59.8 ranged_attack_power points (8.21 DPS) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Slashclaw Bracers (13211, -0.65 DPS) [dungeon]; Forest Stalker's Bracers (19587, -2.32 DPS, sim-verified) [rep] |
| hands | Theramore Gloves (271948) | Theramore Expeditionary Force [rep] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; Marshal's Chain Vices (231578, +0.00 DPS) [vendor]; Gloves of Holy Might (867, -0.80 DPS, sim-verified) [world_drop] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | sim-verified (+0.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Sash of the Grand Hunt (22207, -0.85 DPS) [dungeon]; Marksman's Girdle (22232, -0.91 DPS, sim-verified) [dungeon]; Marshal's Chain Girdle (16464, -1.77 DPS) [pvp] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 199.9 ranged_attack_power points (27.46 DPS) | yes | Marshal's Chain Legguards (231577, -6.60 DPS) [pvp]; Sentinel's Leather Pants (237818, -7.99 DPS) [vendor]; Marshal's Chain Legplates (231558, -8.91 DPS) [vendor] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 101.2 ranged_attack_power points (13.90 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor]; Shadowcraft Boots (16711, -4.42 DPS, sim-verified) [dungeon] |
| finger1 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -3.20 DPS) [vendor]; Blackstone Ring (17713, -3.23 DPS) [dungeon]; Naglering (11669, -10.29 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -1.32 DPS, sim-verified) [vendor]; Blackstone Ring (17713, -3.15 DPS) [dungeon]; Innervating Band (18701, -4.08 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Second Wind (11819, -3.33 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Behemoth Bones (280065, -1.64 DPS, sim-verified) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Warmonger (13052, -5.09 DPS) [world_drop]; Shadowblade (2163, -7.01 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Bloodseeker (19107, -4.44 DPS, sim-verified) [quest] |

**New at 60:** head: Black Dragonscale Helm; neck: Pendant of Celerity; shoulder: Theramore Pauldrons; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Beastmaster's Bindings; hands: Theramore Gloves; waist: Ranger's Belt; legs: Sentinel's Chain Leggings; feet: Windreaver Greaves; finger1: Cutthroat's Signet; finger2: Don Julio's Band; trinket1: Burst of Knowledge; trinket2: Blackhand's Breadth; main_hand: Legionite Glaive; ranged: Eaglehorn Long Bow

No-known-source sample (15 of 2429, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (night-elf, 5420001505001251-0052350001400000-000000000000000000)

Set DPS (verified): 955.5. Weights run: 5.9s. Verify run: 65.9s. 2429 eligible items had no known source.

Race sweep: night-elf 955.5 ± 0.5, high-order-skyborne 953.5 ± 0.5, human 950.4 ± 0.5, dwarf 938.4 ± 0.5 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.603 ± 0.053, crit=3.573 ± 0.115 per rating point (14 rating = 1%, 50.016 per %), hit=5.063 ± 0.235 per rating point (10 rating = 1%, 50.628 per %), melee_haste=not significant (4.415 ± 2.990), intellect=1.710 ± 0.033, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 190.7 ranged_attack_power points (31.57 DPS) | yes | Field Marshal's Chain Helm (231580, +0.00 DPS) [pvp]; Lieutenant Commander's Chain Helm (227066, -1.72 DPS) [pvp]; Beastmaster's Cap (226887, -14.14 DPS, sim-verified) [quest] |
| neck | Pendant of Celerity (22340) | Blackrock Spire: Lord Valthalak [dungeon] | 86.7 ranged_attack_power points (14.35 DPS) | yes | Mark of Fordring (15411, -1.76 DPS) [quest]; Beads of Ogre Might (22150, -1.99 DPS) [quest]; Star of Mystaria (12103, -5.22 DPS, sim-verified) [dungeon] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 147.3 ranged_attack_power points (24.39 DPS) | yes | Field Marshal's Chain Spaulders (16468, +0.00 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -1.61 DPS) [vendor]; Shadow Prowler's Cloak (22269, -2.71 DPS) [dungeon]; Howler's Furs (272414, -9.95 DPS, sim-verified) [vendor] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 234.0 ranged_attack_power points (38.74 DPS) | yes | Field Marshal's Chain Breastplate (16466, -6.78 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, -6.78 DPS) [vendor]; Beastmaster's Tunic (226886, -13.51 DPS, sim-verified) [quest] |
| wrist | Slashclaw Bracers (13211) | Blackrock Spire: Halycon [dungeon] | 75.9 ranged_attack_power points (12.56 DPS) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Beastmaster's Bindings (226885, -1.03 DPS) [quest]; Forest Stalker's Bracers (19587, -1.22 DPS) [rep] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; Marshal's Chain Vices (231578, +0.00 DPS) [vendor]; Voone's Vice Grips (13963, -10.09 DPS, sim-verified) [quest] |
| waist | Marksman's Girdle (22232) | Blackrock Spire: Urok Doomhowl [dungeon] | 126.3 ranged_attack_power points (20.91 DPS) | yes | Ranger's Belt (272397, -2.63 DPS) [vendor]; Sash of the Grand Hunt (22207, -4.54 DPS, sim-verified) [dungeon]; Marshal's Chain Girdle (16464, -5.08 DPS) [pvp] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 276.8 ranged_attack_power points (45.82 DPS) | yes | Sentinel's Leather Pants (237818, -13.15 DPS) [vendor]; Marshal's Chain Legguards (231577, -13.86 DPS) [pvp]; Knight-Captain's Chain Legguards (227072, -18.02 DPS) [pvp] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 129.5 ranged_attack_power points (21.45 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor]; Bloodmail Boots (14616, -7.98 DPS, sim-verified) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -6.64 DPS) [vendor]; Blackstone Ring (17713, -7.29 DPS) [dungeon]; Naglering (11669, -19.27 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -5.04 DPS) [dungeon]; Painweaver Band (13098, -6.47 DPS) [dungeon]; Channeler's Ring (272406, -7.24 DPS, sim-verified) [vendor] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+6.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Cannonball Runner (13382, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-verified (+4.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Heart of Wyrmthalak (22321, -4.27 DPS, sim-verified) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Warmonger (13052, -1.72 DPS) [world_drop]; Shadowblade (2163, -10.06 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Blackcrow (12651, -23.84 DPS, sim-verified) [dungeon] |

**New at 60:** head: Black Dragonscale Helm; neck: Pendant of Celerity; shoulder: Theramore Pauldrons; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Slashclaw Bracers; hands: Gloves of Holy Might; waist: Marksman's Girdle; legs: Sentinel's Chain Leggings; feet: Windreaver Greaves; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Blackhand's Breadth; trinket2: Behemoth Bones; main_hand: Legionite Glaive; ranged: Eaglehorn Long Bow

No-known-source sample (15 of 2429, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

## Horde

### Band 20 (orc, 5320000100000000-0000000000000000-000000000000000000)

Set DPS (verified): 85.2. Weights run: 5.5s. Verify run: 8.0s. 294 eligible items had no known source.

Race sweep: windshaper-skyborne 86.2 ± 0.1, orc 85.2 ± 0.1, troll 85.0 ± 0.1, tauren 82.8 ± 0.0 (dps); windshaper-skyborne beats the guide race orc by 1.0 (1.12%) ± 0.1, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.194 ± 0.011, crit=0.700 ± 0.011 per rating point (14 rating = 1%, 9.798 per %), hit=1.100 ± 0.032 per rating point (10 rating = 1%, 11.000 per %), melee_haste=5.547 ± 0.510, intellect=1.643 ± 0.026, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Hood (252504) | Leatherworking [crafted] | 25.6 ranged_attack_power points (2.32 DPS) | yes | Trapper's Leather Hood (252505, -1.24 DPS, sim-verified) [crafted]; Shadow Goggles (4373, -1.57 DPS) [crafted] |
| neck | Scout's Medallion (20442) | Warsong Outriders [rep] | 19.2 ranged_attack_power points (1.74 DPS) | yes | Erudite's Amulet (277204, -1.13 DPS, sim-verified) [quest] |
| shoulder | Serpent's Shoulders (5404) | Wailing Caverns: Lady Anacondra [dungeon] | 16.0 ranged_attack_power points (1.45 DPS) | yes | Magician's Mantle (12998, -0.11 DPS) [world_drop]; Reinforced Woolen Shoulders (4315, -0.85 DPS) [crafted] |
| back | Glowing Lizardscale Cloak (6449) | Wailing Caverns: Skum [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Brotherhood (5193, -0.30 DPS, sim-verified) [dungeon]; Sentry Cloak (2059, -0.58 DPS) [world_drop]; Bristlebark Cape (14571, -0.58 DPS) [world_drop] |
| chest | Trapper's Leather Armor (252491) | Leatherworking [crafted] | 27.3 ranged_attack_power points (2.48 DPS) | yes | Brawler's Leather Armor (252490, -0.45 DPS) [crafted]; Mystic's Wrap (14369, -0.56 DPS) [world_drop]; Mystic's Robe (14371, -0.56 DPS) [world_drop] |
| wrist | Forest Leather Bracers (3202) | World drop [world_drop] | 16.0 ranged_attack_power points (1.45 DPS) | yes | Wolf Bracers (4794, -0.30 DPS, sim-verified) [vendor]; Bristlebark Bindings (14569, -0.58 DPS) [world_drop]; Spare Part Bindings (279875, -0.58 DPS) [quest] |
| hands | Gloves of the Fang (10413) (or Serpent Gloves (5970)) | Wailing Caverns: Druid of the Fang [dungeon] | 19.2 ranged_attack_power points (1.74 DPS) | yes | Serpent Gloves (5970, +0.00 DPS) [dungeon]; Trapper's Leather Gloves (252495, -0.13 DPS) [crafted]; Forest Leather Gloves (3058, -0.58 DPS) [world_drop] |
| waist | Blackened Defias Belt (10403) | The Deadmines: Captain Greenskin [dungeon] | 18.0 ranged_attack_power points (1.63 DPS) | yes | Trapper's Leather Belt (252429, -0.03 DPS) [crafted]; Deviate Scale Belt (6468, -0.18 DPS) [crafted]; Keller's Girdle (2911, -0.44 DPS) [world_drop] |
| legs | Leggings of the Fang (10410) | Wailing Caverns: Lord Cobrahn [dungeon] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Brawler's Leather Pants (252500, +0.00 DPS) [crafted]; Bluegill Breeches (3022, -0.29 DPS) [world]; Trapper's Leather Pants (252501, -0.83 DPS, sim-verified) [crafted] |
| feet | Feet of the Lynx (1121) | World drop [world_drop] | 25.6 ranged_attack_power points (2.32 DPS) | yes | Trapper's Leather Boots (252440, -0.45 DPS, sim-verified) [crafted]; Blackened Defias Boots (10402, -0.58 DPS) [dungeon]; Footpads of the Fang (10411, -0.58 DPS) [dungeon] |
| finger1 | Lavishly Jeweled Ring (1156) | The Deadmines: Gilnid [dungeon] | 16.2 ranged_attack_power points (1.47 DPS) | yes | Bounty Hunter's Ring (5351, -0.61 DPS) [quest]; Loop of Sacrifice (281673, -0.73 DPS) [quest]; Volcanic Rock Ring (12053, -1.03 DPS) [world_drop] |
| finger2 | Legionnaire's Band (20429) | Warsong Outriders [rep] | 12.8 ranged_attack_power points (1.16 DPS) | yes | Bounty Hunter's Ring (5351, -0.30 DPS, sim-verified) [quest]; Loop of Sacrifice (281673, -0.41 DPS) [quest]; Volcanic Rock Ring (12053, -0.71 DPS) [world_drop] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Impaling Harpoon (5200) | The Deadmines: Captain Greenskin [dungeon] | 37.0 ranged_attack_power points (3.36 DPS) | yes | Bronze Dory (250603, -0.49 DPS) [crafted]; Crescent Staff (6505, -0.66 DPS, sim-verified) [quest]; Staff of Orgrimmar (15444, -0.72 DPS) [quest] |
| off_hand | - | - |  |  |  |
| ranged | Ranger Bow (3021) | World drop [world_drop] | 179.5 ranged_attack_power points (16.29 DPS) | yes | Venomstrike (6469, -0.94 DPS) [dungeon]; Lil Timmy's Peashooter (13136, -1.20 DPS) [world_drop]; Lovingly Crafted Boomstick (4372, -3.94 DPS) [crafted] |

**New at 20:** head: Brawler's Leather Hood; neck: Scout's Medallion; shoulder: Serpent's Shoulders; back: Glowing Lizardscale Cloak; chest: Trapper's Leather Armor; wrist: Forest Leather Bracers; hands: Gloves of the Fang; waist: Blackened Defias Belt; legs: Leggings of the Fang; feet: Feet of the Lynx; finger1: Lavishly Jeweled Ring; finger2: Legionnaire's Band; main_hand: Impaling Harpoon; ranged: Ranger Bow

No-known-source sample (15 of 294, see the JSON for more): 1189 Overseer's Ring; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 5255 Quilboar Tomahawk; 5748 Centaur Longbow; 5821 Darkstalker Boots; 5968 Rugged Boots; 6478 Rat Stompers

### Band 30 (orc, 5320000505000100-0000000000000000-000000000000000000)

Set DPS (verified): 133.8. Weights run: 5.5s. Verify run: 12.5s. 492 eligible items had no known source.

Race sweep: windshaper-skyborne 134.0 ± 0.1, orc 133.8 ± 0.1, troll 133.2 ± 0.1, tauren 130.1 ± 0.1 (dps); windshaper-skyborne beats the guide race orc by 0.3 (0.19%) ± 0.1, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.078 ± 0.011, crit=0.930 ± 0.015 per rating point (14 rating = 1%, 13.026 per %), hit=1.544 ± 0.048 per rating point (10 rating = 1%, 15.439 per %), melee_haste=5.533 ± 0.642, intellect=1.804 ± 0.026, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Enduring Cap (3020) | World drop [world_drop] | sim-verified (+0.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Brawler's Leather Helm (252512, -0.22 DPS, sim-verified) [crafted]; Resilient Cap (14401, -0.29 DPS) [world_drop]; Brawler's Leather Hood (252504, -0.42 DPS) [crafted] |
| neck | Scout's Medallion (19537) | Warsong Outriders [rep] | 24.6 ranged_attack_power points (2.46 DPS) | yes | Archmagister's Faceted Pendant (273049, -0.18 DPS) [world]; Kaleidoscope Chain (13084, -0.51 DPS) [world_drop]; Darkspear Warding Pendant (272075, -1.56 DPS) [vendor] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 33.9 ranged_attack_power points (3.39 DPS) | yes | Mantle of Thieves (2264, -0.31 DPS) [dungeon]; Dark Leather Shoulders (4252, -1.23 DPS) [crafted]; Insignia Mantle (4721, -1.23 DPS) [world_drop] |
| back | Tigerstrike Mantle (13108) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hawkeye's Cloak (14593, -0.31 DPS) [world_drop]; Glowing Lizardscale Cloak (6449, -0.62 DPS) [dungeon]; Swiftrunner Cape (6745, -0.62 DPS) [quest] |
| chest | Garb of Florid Feathers (273026) | Excavation Site: Wetlands: Shadetooth [dungeon] | 54.8 ranged_attack_power points (5.48 DPS) | yes | Dusky Leather Armor (7374, -0.65 DPS, sim-verified) [crafted]; Green Leather Armor (4255, -1.57 DPS) [crafted]; Trapper's Leather Tunic (252509, -1.93 DPS) [crafted] |
| wrist | Hawkeye's Bracers (14590) (or Insignia Bracers (6410)) | World drop [world_drop] | 18.5 ranged_attack_power points (1.85 DPS) | yes | Insignia Bracers (6410, +0.00 DPS) [world_drop]; Forest Leather Bracers (3202, -0.31 DPS) [world_drop]; Loamflake Bracers (15462, -0.31 DPS) [quest] |
| hands | Cartilage Shapers (273054) | Lyn the Ignored [world] | 27.7 ranged_attack_power points (2.77 DPS) | yes | Hotshot Pilot's Gloves (9491, -0.10 DPS) [dungeon]; Pilferer's Gloves (7358, -0.31 DPS) [crafted]; Braced Handguards (6784, -0.62 DPS) [quest] |
| waist | Stalker's Leather Belt (252521) | Leatherworking [crafted] | 38.5 ranged_attack_power points (3.85 DPS) | yes | Green Leather Belt (4257, -0.97 DPS, sim-verified) [crafted]; Skulker's Leather Belt (252520, -1.08 DPS) [crafted]; Prowler's Leather Belt (252459, -1.28 DPS) [crafted] |
| legs | Ferine Leggings (6690) | Razorfen Kraul: Agathelos the Raging [dungeon] | 47.6 ranged_attack_power points (4.77 DPS) | yes | Petrolspill Leggings (9509, -0.45 DPS, sim-verified) [dungeon]; Troll's Bane Leggings (13114, -0.46 DPS) [world_drop]; Trapper's Leather Legguards (252517, -0.73 DPS) [crafted] |
| feet | Insignia Boots (4055) (or Warsong Boots (16977), Feet of the Lynx (1121)) | World drop [world_drop] | 24.6 ranged_attack_power points (2.46 DPS) | yes | Feet of the Lynx (1121, +0.00 DPS) [world_drop]; Warsong Boots (16977, +0.00 DPS) [quest]; Trapper's Leather Boots (252440, -0.20 DPS) [crafted] |
| finger1 | Ring of Precision (1491) (or Legionnaire's Band (19513)) | Blackfathom Deeps [dungeon] | 18.5 ranged_attack_power points (1.85 DPS) | yes | Lavishly Jeweled Ring (1156, -0.15 DPS) [dungeon]; Monkey Ring (6748, -0.31 DPS) [quest]; Band of the Fist (17694, -0.62 DPS) [quest] |
| finger2 | Legionnaire's Band (19513) | Warsong Outriders [rep] | 18.5 ranged_attack_power points (1.85 DPS) | yes | Lavishly Jeweled Ring (1156, -0.15 DPS) [dungeon]; Monkey Ring (6748, -0.31 DPS) [quest]; Band of the Fist (17694, -0.62 DPS) [quest] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Vendetta (776) | Razorfen Kraul [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Scout's Blade (212587, -0.31 DPS) [vendor]; Outlaw Sabre (16886, -0.55 DPS) [quest]; Felbough Arm (273037, -0.77 DPS, sim-verified) [world] |
| off_hand | Jade Serpentblade (3850) | Blacksmithing [crafted] | 16.3 ranged_attack_power points (1.63 DPS) | yes | Outlaw Sabre (16886, +0.00 DPS) [quest] |
| ranged | Golemsight Long Gun (273029) | Excavation Site: Wetlands: Relic Guardian [dungeon] | 250.9 ranged_attack_power points (25.09 DPS) | yes | Crystalpine Stinger (13037, -0.88 DPS) [world_drop]; Ironweaver (13137, -1.34 DPS, sim-verified) [world_drop]; Harpyclaw Short Bow (13019, -1.81 DPS) [world_drop] |

**New at 30:** head: Enduring Cap; neck: Scout's Medallion; shoulder: Forest Tracker Epaulets; back: Tigerstrike Mantle; chest: Garb of Florid Feathers; wrist: Hawkeye's Bracers; hands: Cartilage Shapers; waist: Stalker's Leather Belt; legs: Ferine Leggings; feet: Insignia Boots; finger1: Ring of Precision; finger2: Legionnaire's Band; main_hand: Vendetta; off_hand: Jade Serpentblade; ranged: Golemsight Long Gun

No-known-source sample (15 of 492, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 5000 Coral Band

### Band 40 (orc, 5420001505001251-0000000000000000-000000000000000000)

Set DPS (verified): 215.2. Weights run: 5.7s. Verify run: 20.1s. 783 eligible items had no known source.

Race sweep: orc 215.2 ± 0.1, windshaper-skyborne 215.1 ± 0.1, troll 213.5 ± 0.1, tauren 209.6 ± 0.1 (dps); the guide race orc is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.221 ± 0.030, crit=1.513 ± 0.049 per rating point (14 rating = 1%, 21.185 per %), hit=2.093 ± 0.052 per rating point (10 rating = 1%, 20.928 per %), melee_haste=8.137 ± 0.974, intellect=1.983 ± 0.031, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | War Handler's Gaze (275002) | Krol'dok Stronghold: War Handler Ashka [dungeon] | 55.3 ranged_attack_power points (6.13 DPS) | yes | Warden's Wizard Hat (14604, -0.82 DPS) [world_drop]; Corpseshroud (10574, -0.90 DPS, sim-verified) [dungeon]; Nightscape Headband (8176, -1.84 DPS) [crafted] |
| neck | Scout's Medallion (19536) | Warsong Outriders [rep] | 35.4 ranged_attack_power points (3.93 DPS) | yes | Archmagister's Faceted Pendant (273049, -1.28 DPS) [world]; Kaleidoscope Chain (13084, -1.62 DPS) [world_drop]; Glowing Eye of Mordresh (10769, -2.17 DPS) [dungeon] |
| shoulder | Windchaser Amice (14432) | World drop [world_drop] | 35.4 ranged_attack_power points (3.93 DPS) | yes | Forest Tracker Epaulets (2278, -0.00 DPS) [world_drop]; Resistance Breaker Spaulder (274996, -0.36 DPS) [dungeon]; Nightscape Shoulders (8192, -1.08 DPS, sim-verified) [crafted] |
| back | Parachute Cloak (10518) | Engineering [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Imperial Cloak (6432, +0.00 DPS) [dungeon]; Tigerstrike Mantle (13108, +0.00 DPS) [world_drop]; Waterlogged Burial Shroud (274612, -0.35 DPS) [dungeon] |
| chest | Icemail Jerkin (1981) | World drop [world_drop] | 98.2 ranged_attack_power points (10.90 DPS) | yes | Quillward Harness (10583, -4.11 DPS) [dungeon]; Tough Scorpid Breastplate (8203, -4.35 DPS, sim-verified) [crafted]; Garb of Florid Feathers (273026, -4.38 DPS) [dungeon] |
| wrist | Oathbound Bracers (274599) | The Drowned City: Zul'Alai [dungeon] | 38.2 ranged_attack_power points (4.23 DPS) | yes | Tough Scorpid Bracers (8205, -0.78 DPS, sim-verified) [crafted]; Green Leather Bracers (4259, -0.99 DPS) [crafted]; Dusky Bracers (7378, -1.37 DPS) [crafted] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Stalker's Leather Gloves (252526, +0.00 DPS) [crafted]; Outrider's Gloves (287010, +0.00 DPS) [dungeon]; Tough Scorpid Gloves (8204, -3.42 DPS, sim-verified) [crafted] |
| waist | Stalker's Leather Belt (252521) | Leatherworking [crafted] | 40.9 ranged_attack_power points (4.54 DPS) | yes | Scorpashi Sash (14652, -0.96 DPS) [world_drop]; Umbral Scaled Belt (286658, -1.01 DPS, sim-verified) [dungeon]; Green Leather Belt (4257, -1.07 DPS) [crafted] |
| legs | Basilisk Hide Pants (1718) | World drop [world_drop] | 67.6 ranged_attack_power points (7.50 DPS) | yes | Triprunner Dungarees (9624, -1.52 DPS, sim-verified) [quest]; Ferine Leggings (6690, -1.98 DPS) [dungeon]; Brinebelly Leggings (274602, -2.14 DPS) [dungeon] |
| feet | Stalker's Mail Boots (252562) | Leatherworking [crafted] | 49.3 ranged_attack_power points (5.47 DPS) | yes | Swampwalker Boots (2276, -0.82 DPS) [world_drop]; Imperial Leather Boots (6431, -1.54 DPS) [dungeon]; Worn Running Boots (9398, -1.80 DPS, sim-verified) [dungeon] |
| finger1 | Ring of the Underwood (2951) | World drop [world_drop] | 32.2 ranged_attack_power points (3.57 DPS) | yes | Legionnaire's Band (19512, -0.71 DPS) [rep]; Field Researcher's Loop (281634, -1.07 DPS) [quest]; Falcon's Hook (7552, -3.61 DPS, sim-verified) [dungeon] |
| finger2 | Disengagement Ring (276202) | Friz Frazzlespark [vendor] | sim-verified (+0.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Legionnaire's Band (19512, +0.00 DPS) [rep]; Falcon's Hook (7552, -0.34 DPS, sim-verified) [dungeon]; Field Researcher's Loop (281634, -0.36 DPS) [quest] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+2.1 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Gill's Gills (286646) | The Drowned City: Gill [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Felbough Arm (273037, -1.99 DPS) [world]; Steel Spear (250605, -2.13 DPS) [crafted]; Gut Ripper (2164, -7.58 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Bow of Searing Arrows (2825) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Swiftwind (13038, -3.32 DPS) [world_drop]; Shadowforge Bushmaster (9422, -3.48 DPS) [dungeon]; The Silencer (13138, -4.98 DPS, sim-verified) [world_drop] |

**New at 40:** head: War Handler's Gaze; neck: Scout's Medallion; shoulder: Windchaser Amice; back: Parachute Cloak; chest: Icemail Jerkin; wrist: Oathbound Bracers; hands: Gloves of Holy Might; legs: Basilisk Hide Pants; feet: Stalker's Mail Boots; finger1: Ring of the Underwood; finger2: Disengagement Ring; trinket1: Ankh of Life; trinket2: Gill's Gills; main_hand: Staff of Jordan; ranged: Bow of Searing Arrows

No-known-source sample (15 of 783, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 50 (orc, 5420001505001251-0050500000000000-000000000000000000)

Set DPS (verified): 303.6. Weights run: 5.4s. Verify run: 25.0s. 1001 eligible items had no known source.

Race sweep: orc 303.6 ± 0.2, windshaper-skyborne 302.5 ± 0.2, troll 300.3 ± 0.2, tauren 296.0 ± 0.2 (dps); the guide race orc is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.017 ± 0.028, crit=1.562 ± 0.049 per rating point (14 rating = 1%, 21.874 per %), hit=2.139 ± 0.093 per rating point (10 rating = 1%, 21.389 per %), melee_haste=10.136 ± 1.012, intellect=1.542 ± 0.039, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Helm of Exile (11124) | Jammal'an the Prophet [quest] | sim-verified (+1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Blood Guard's Chain Helmet (220821, +0.00 DPS) [vendor]; Chief Architect's Monocle (11839, -0.27 DPS) [dungeon]; Tough Scorpid Helm (8208, -1.65 DPS, sim-verified) [crafted] |
| neck | Skibi's Pendant (13089) | World drop [world_drop] | 39.2 ranged_attack_power points (4.22 DPS) | yes | Scout's Medallion (19535, -0.32 DPS) [rep]; Woven Ivy Necklace (19159, -1.30 DPS) [quest] |
| shoulder | Tough Scorpid Shoulders (8207) | Leatherworking [crafted] | 45.6 ranged_attack_power points (4.91 DPS) | yes | Blood Guard's Chain Epaulets (220824, +0.00 DPS) [vendor]; Phytoskin Spaulders (17749, -0.04 DPS) [dungeon]; Stalker's Mail Shoulders (252566, -0.17 DPS) [crafted] |
| back | Dark Phantom Cape (13122) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blisterbane Wrap (12552, +0.00 DPS) [dungeon]; Blackveil Cape (11626, -0.32 DPS) [dungeon]; Blackmetal Cape (9512, -0.97 DPS) [dungeon] |
| chest | Icemail Jerkin (1981) | World drop [world_drop] | 93.8 ranged_attack_power points (10.10 DPS) | yes | Stone Guard's Chain Armor (220827, -1.20 DPS, sim-verified) [vendor]; Blazewind Breastplate (11193, -2.63 DPS) [quest]; Quillward Harness (10583, -3.93 DPS) [dungeon] |
| wrist | Deepfury Bracers (13120) | World drop [world_drop] | 45.3 ranged_attack_power points (4.87 DPS) | yes | Stalker's Mail Bracers (252570, -0.95 DPS) [crafted]; Oathbound Bracers (274599, -1.02 DPS, sim-verified) [dungeon]; Bracers of the Stone Princess (17714, -1.03 DPS) [dungeon] |
| hands | Stalker's Mail Gauntlets (252584) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Holy Might (867, +0.00 DPS) [world_drop]; First Sergeant's Chain Gauntlets (220830, -0.84 DPS) [vendor]; Hibernal Gloves (8110, -1.13 DPS) [world_drop] |
| waist | Stalker's Mail Belt (252588) | Leatherworking [crafted] | 57.7 ranged_attack_power points (6.21 DPS) | yes | Sagebrush Girdle (17778, -1.26 DPS, sim-verified) [quest]; Skulker's Leather Waistguard (252474, -1.66 DPS) [crafted]; Defiler's Chain Girdle (20151, -1.70 DPS) [rep] |
| legs | Infernal Trickster Leggings (17754) | Maraudon: Lord Vyletongue [dungeon] | 94.1 ranged_attack_power points (10.13 DPS) | yes | Stone Guard's Chain Legplates (220833, -1.56 DPS) [vendor]; Imperial Red Pants (8251, -2.76 DPS) [world_drop]; Defias Enforcer's Legguards (276746, -4.93 DPS, sim-verified) [dungeon] |
| feet | Fleetfoot Greaves (11627) | Blackrock Depths: Houndmaster Grebmar [dungeon] | 66.6 ranged_attack_power points (7.17 DPS) | yes | Albino Crocscale Boots (17728, -0.67 DPS) [dungeon]; Elven Chain Boots (13125, -1.32 DPS) [world_drop]; Stalker's Mail Sabatons (252576, -1.45 DPS) [crafted] |
| finger1 | Masons Fraternity Ring (9533) | Divino-matic Rod [quest] | 42.2 ranged_attack_power points (4.55 DPS) | yes | Wrex's Pinky Ring (276734, -0.97 DPS) [dungeon]; Ring of the Underwood (2951, -1.30 DPS) [world_drop]; Mindseye Circle (10634, -1.40 DPS) [dungeon] |
| finger2 | Blackstone Ring (17713) | Maraudon: Princess Theradras [dungeon] | 41.4 ranged_attack_power points (4.46 DPS) | yes | Ring of the Underwood (2951, -1.21 DPS) [world_drop]; Wrex's Pinky Ring (276734, -1.22 DPS, sim-verified) [dungeon]; Mindseye Circle (10634, -1.31 DPS) [dungeon] |
| trinket1 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -1.20 DPS, sim-verified) [crafted]; Devilsaur Eye (19991, -1.40 DPS) [quest]; Emblem of Slamming (275009, -1.61 DPS) [dungeon] |
| trinket2 | Devilsaur Tooth (19992) | The Green Drake [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -0.20 DPS) [crafted]; Devilsaur Eye (19991, -0.55 DPS) [quest]; Emblem of Slamming (275009, -0.77 DPS) [dungeon] |
| main_hand | Eyegouger (9480) | Zul'Farrak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shadowblade (2163, -0.44 DPS, sim-verified) [world_drop]; Warmonger (13052, -0.56 DPS) [world_drop]; Staff of Jordan (873, -0.70 DPS) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-verified (+1.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Gryphonwing Long Bow (13022, -0.02 DPS) [dungeon]; Hurricane (2824, -1.31 DPS, sim-verified) [world_drop]; Houndmaster's Rifle (11629, -1.77 DPS) [dungeon] |

**New at 50:** head: Helm of Exile; neck: Skibi's Pendant; shoulder: Tough Scorpid Shoulders; back: Dark Phantom Cape; wrist: Deepfury Bracers; hands: Stalker's Mail Gauntlets; waist: Stalker's Mail Belt; legs: Infernal Trickster Leggings; feet: Fleetfoot Greaves; finger1: Masons Fraternity Ring; finger2: Blackstone Ring; trinket1: Rune of the Guard Captain; trinket2: Devilsaur Tooth; main_hand: Eyegouger; ranged: Precisely Calibrated Boomstick

No-known-source sample (15 of 1001, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60 (orc, 5420001505001251-0050550001000000-400000000000000000)

Set DPS (verified): 464.1. Weights run: 5.8s. Verify run: 67.1s. 2428 eligible items had no known source.

Race sweep: orc 464.1 ± 0.3, windshaper-skyborne 461.6 ± 0.3, troll 459.2 ± 0.2, tauren 452.8 ± 0.2 (dps); the guide race orc is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.106 ± 0.028, crit=2.067 ± 0.055 per rating point (14 rating = 1%, 28.932 per %), hit=3.333 ± 0.123 per rating point (10 rating = 1%, 33.326 per %), melee_haste=15.135 ± 1.373, intellect=1.442 ± 0.015, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 148.9 ranged_attack_power points (20.46 DPS) | yes | Warlord's Chain Helmet (16566, +0.00 DPS) [vendor]; Warlord's Chain Helm (231571, +0.00 DPS) [vendor]; Beastmaster's Cap (226887, -8.81 DPS, sim-verified) [quest] |
| neck | Pendant of Celerity (22340) | Blackrock Spire: Lord Valthalak [dungeon] | 64.4 ranged_attack_power points (8.85 DPS) | yes | Beads of Ogre Might (22150, -0.97 DPS) [quest]; Mark of Fordring (15411, -1.30 DPS) [quest]; Star of Mystaria (12103, -1.51 DPS) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 112.8 ranged_attack_power points (15.50 DPS) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, +0.00 DPS) [pvp]; Darkspear Epaulets (272106, +0.00 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Howler's Furs (272414, -0.72 DPS) [vendor]; Shadow Prowler's Cloak (22269, -2.32 DPS) [dungeon]; Deathguard's Cloak (20068, -2.34 DPS) [rep] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 177.2 ranged_attack_power points (24.34 DPS) | yes | Warlord's Chain Chestpiece (16565, -3.48 DPS) [vendor]; Warlord's Chain Hauberk (231573, -3.48 DPS) [vendor]; Beastmaster's Tunic (226886, -4.78 DPS, sim-verified) [quest] |
| wrist | Beastmaster's Bindings (226885) | An Earnest Proposition [quest] | 59.8 ranged_attack_power points (8.21 DPS) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Slashclaw Bracers (13211, -0.65 DPS) [dungeon]; Forest Stalker's Bracers (19587, -2.77 DPS, sim-verified) [rep] |
| hands | Raider Gloves (272099) | Creeg Bothunk [vendor] | sim-verified (+1.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; General's Chain Gloves (16571, +0.00 DPS) [vendor]; Gloves of Holy Might (867, -1.51 DPS, sim-verified) [world_drop] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | sim-verified (+0.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Sash of the Grand Hunt (22207, -0.85 DPS) [dungeon]; Marksman's Girdle (22232, -0.93 DPS, sim-verified) [dungeon]; General's Chain Girdle (16572, -1.77 DPS) [pvp] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 171.0 ranged_attack_power points (23.49 DPS) | yes | General's Chain Legguards (231574, -2.63 DPS) [pvp]; General's Chain Legplates (231567, -4.94 DPS) [vendor]; Plaguehound Leggings (18736, -6.71 DPS, sim-verified) [dungeon] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 101.2 ranged_attack_power points (13.90 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Shadowcraft Boots (16711, -4.75 DPS, sim-verified) [dungeon] |
| finger1 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -3.20 DPS) [vendor]; Blackstone Ring (17713, -3.23 DPS) [dungeon]; Naglering (11669, -10.71 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -1.43 DPS, sim-verified) [vendor]; Blackstone Ring (17713, -3.15 DPS) [dungeon]; Innervating Band (18701, -4.08 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Second Wind (11819, -3.82 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, -2.17 DPS, sim-verified) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; Warmonger (13052, -5.09 DPS) [world_drop]; Shadowblade (2163, -6.44 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; Bloodseeker (19107, -3.72 DPS, sim-verified) [quest] |

**New at 60:** head: Black Dragonscale Helm; neck: Pendant of Celerity; shoulder: Darkspear Pauldrons; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Beastmaster's Bindings; hands: Raider Gloves; waist: Ranger's Belt; legs: Outrider's Chain Leggings; feet: Windreaver Greaves; finger1: Cutthroat's Signet; finger2: Don Julio's Band; trinket1: Burst of Knowledge; trinket2: Blackhand's Breadth; main_hand: Legionite Glaive; ranged: Eaglehorn Long Bow

No-known-source sample (15 of 2428, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60, raid preset (orc, 5420001505001251-0052350001400000-000000000000000000)

Set DPS (verified): 948.6. Weights run: 5.9s. Verify run: 66.9s. 2428 eligible items had no known source.

Race sweep: orc 948.6 ± 0.5, windshaper-skyborne 944.7 ± 0.5, troll 941.2 ± 0.5, tauren 928.7 ± 0.5 (dps); the guide race orc is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.603 ± 0.053, crit=3.573 ± 0.115 per rating point (14 rating = 1%, 50.016 per %), hit=5.063 ± 0.235 per rating point (10 rating = 1%, 50.628 per %), melee_haste=not significant (4.415 ± 2.990), intellect=1.710 ± 0.033, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 190.7 ranged_attack_power points (31.57 DPS) | yes | Warlord's Chain Helmet (16566, +0.00 DPS) [vendor]; Warlord's Chain Helm (231571, +0.00 DPS) [vendor]; Beastmaster's Cap (226887, -13.16 DPS, sim-verified) [quest] |
| neck | Pendant of Celerity (22340) | Blackrock Spire: Lord Valthalak [dungeon] | 86.7 ranged_attack_power points (14.35 DPS) | yes | Mark of Fordring (15411, -1.76 DPS) [quest]; Beads of Ogre Might (22150, -1.99 DPS) [quest]; Star of Mystaria (12103, -4.96 DPS, sim-verified) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 147.3 ranged_attack_power points (24.39 DPS) | yes | Warlord's Chain Shoulders (231572, +0.00 DPS) [pvp]; Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Pauldrons (231565, -0.78 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-verified (+10.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Arcanoweave Cloak (272411, -1.61 DPS) [vendor]; Shadow Prowler's Cloak (22269, -2.71 DPS) [dungeon]; Howler's Furs (272414, -10.46 DPS, sim-verified) [vendor] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 234.0 ranged_attack_power points (38.74 DPS) | yes | Beastmaster's Tunic (226886, -5.26 DPS, sim-verified) [quest]; Warlord's Chain Chestpiece (16565, -6.78 DPS) [vendor]; Warlord's Chain Hauberk (231573, -6.78 DPS) [vendor] |
| wrist | Beastmaster's Bindings (226885) | An Earnest Proposition [quest] | sim-verified (+8.9 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19587, -0.19 DPS) [rep]; Slashclaw Bracers (13211, -8.92 DPS, sim-verified) [dungeon] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; General's Chain Gloves (16571, +0.00 DPS) [vendor]; Voone's Vice Grips (13963, -7.90 DPS, sim-verified) [quest] |
| waist | Marksman's Girdle (22232) | Blackrock Spire: Urok Doomhowl [dungeon] | 126.3 ranged_attack_power points (20.91 DPS) | yes | Ranger's Belt (272397, -2.63 DPS) [vendor]; Sash of the Grand Hunt (22207, -3.32 DPS, sim-verified) [dungeon]; General's Chain Girdle (16572, -5.08 DPS) [pvp] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 226.8 ranged_attack_power points (37.54 DPS) | yes | General's Chain Legguards (231574, -5.58 DPS) [pvp]; Legionnaire's Chain Legguards (227073, -9.74 DPS) [pvp]; Plaguehound Leggings (18736, -11.96 DPS, sim-verified) [dungeon] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 129.5 ranged_attack_power points (21.45 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Bloodmail Boots (14616, -7.33 DPS, sim-verified) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -6.64 DPS) [vendor]; Blackstone Ring (17713, -7.29 DPS) [dungeon]; Naglering (11669, -11.48 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -5.04 DPS) [dungeon]; Channeler's Ring (272406, -6.44 DPS, sim-verified) [vendor]; Painweaver Band (13098, -6.47 DPS) [dungeon] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+5.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-verified (+4.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Heart of Wyrmthalak (22321, -4.86 DPS, sim-verified) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; Warmonger (13052, -1.72 DPS) [world_drop]; Shadowblade (2163, -9.47 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; Blackcrow (12651, -24.29 DPS, sim-verified) [dungeon] |

**New at 60:** head: Black Dragonscale Helm; neck: Pendant of Celerity; shoulder: Darkspear Pauldrons; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Beastmaster's Bindings; hands: Gloves of Holy Might; waist: Marksman's Girdle; legs: Outrider's Chain Leggings; feet: Windreaver Greaves; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Blackhand's Breadth; trinket2: Behemoth Bones; main_hand: Legionite Glaive; ranged: Eaglehorn Long Bow

No-known-source sample (15 of 2428, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

