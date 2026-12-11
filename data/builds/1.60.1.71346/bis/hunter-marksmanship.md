# Leveling BiS: Marksmanship

Prototype output of `sim/cmd/leveling-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 20 (night-elf, 0000000000000000-0050150000000000-000000000000000000)

Set DPS (verified): 93.9. Weights run: 5.4s. Verify run: 11.8s. 298 eligible items had no known source.

Race sweep: night-elf 93.9 ± 0.1, human 92.5 ± 0.1, high-order-skyborne 92.3 ± 0.1, dwarf 89.9 ± 0.1 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.201 ± 0.011, crit=0.695 ± 0.012 per rating point (14 rating = 1%, 9.736 per %), hit=1.072 ± 0.034 per rating point (10 rating = 1%, 10.725 per %), melee_haste=3.927 ± 0.580, intellect=3.021 ± 0.025, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Hood (252504) | Leatherworking [crafted] | 25.6 ranged_attack_power points (2.34 DPS) | yes | Trapper's Leather Hood (252505, -0.13 DPS) [crafted]; Shadow Goggles (4373, -0.96 DPS) [crafted] |
| neck | Sentinel's Medallion (20444) | Silverwing Sentinels [rep] | 19.2 ranged_attack_power points (1.75 DPS) | yes | Erudite's Amulet (277204, -1.16 DPS, sim-verified) [quest] |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 27.2 ranged_attack_power points (2.48 DPS) | yes | Serpent's Shoulders (5404, -0.56 DPS, sim-verified) [dungeon]; Reinforced Woolen Shoulders (4315, -1.38 DPS) [crafted] |
| back | Glowing Lizardscale Cloak (6449) | Wailing Caverns: Skum [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Brotherhood (5193, -0.29 DPS) [dungeon]; Sentry Cloak (2059, -0.58 DPS) [world_drop]; Bristlebark Cape (14571, -0.58 DPS) [world_drop] |
| chest | Tunic of Westfall (2041) | The Defias Brotherhood [quest] | 35.2 ranged_attack_power points (3.22 DPS) | yes | Trapper's Leather Armor (252491, -0.34 DPS) [crafted]; Mystic's Wrap (14369, -0.41 DPS) [world_drop]; Mystic's Robe (14371, -0.41 DPS) [world_drop] |
| wrist | Owl Bracers (4796) | Bernard Brubaker [vendor] | sim-verified (+0.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Mindthrust Bracers (1974, +0.00 DPS) [dungeon]; Wolf Bracers (4794, -0.21 DPS) [vendor]; Forest Leather Bracers (3202, -0.21 DPS, sim-verified) [world_drop] |
| hands | Gloves of the Fang (10413) | Wailing Caverns: Druid of the Fang [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Serpent Gloves (5970, +0.00 DPS) [dungeon]; Riding Gloves (1304, -0.05 DPS) [quest]; Trapper's Leather Gloves (252495, -2.26 DPS, sim-verified) [crafted] |
| waist | Keller's Girdle (2911) | World drop [world_drop] | 24.2 ranged_attack_power points (2.21 DPS) | yes | Trapper's Leather Belt (252429, -0.21 DPS) [crafted]; Blackened Defias Belt (10403, -0.56 DPS) [dungeon]; Deviate Scale Belt (6468, -0.75 DPS) [crafted] |
| legs | Trapper's Leather Pants (252501) | Leatherworking [crafted] | 40.9 ranged_attack_power points (3.74 DPS) | yes | Leggings of the Fang (10410, -1.10 DPS) [dungeon]; Brawler's Leather Pants (252500, -1.10 DPS) [crafted]; Duty Bound Leggings (279868, -1.21 DPS, sim-verified) [quest] |
| feet | Footpads of the Fang (10411) | Wailing Caverns: Lord Serpentis [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Feet of the Lynx (1121, +0.00 DPS) [world_drop]; Blackened Defias Boots (10402, +0.00 DPS) [dungeon]; Trapper's Leather Boots (252440, -1.77 DPS, sim-verified) [crafted] |
| finger1 | Lavishly Jeweled Ring (1156) | The Deadmines: Gilnid [dungeon] | 24.5 ranged_attack_power points (2.24 DPS) | yes | Volcanic Rock Ring (12053, -1.41 DPS) [world_drop]; Minor Channeling Ring (1449, -1.69 DPS) [quest] |
| finger2 | Protector's Band (20439) | Silverwing Sentinels [rep] | 12.8 ranged_attack_power points (1.17 DPS) | yes | Volcanic Rock Ring (12053, -0.14 DPS, sim-verified) [world_drop]; Minor Channeling Ring (1449, -0.62 DPS) [quest] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Impaling Harpoon (5200) | The Deadmines: Captain Greenskin [dungeon] | 43.9 ranged_attack_power points (4.01 DPS) | yes | Bronze Dory (250603, -1.01 DPS, sim-verified) [crafted]; Twisted Chanter's Staff (890, -1.25 DPS) [world_drop]; Sword of the Fallen (286977, -1.53 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Ranger Bow (3021) | World drop [world_drop] | 179.5 ranged_attack_power points (16.40 DPS) | yes | Venomstrike (6469, -0.82 DPS, sim-verified) [dungeon]; Lil Timmy's Peashooter (13136, -1.21 DPS) [world_drop]; Lovingly Crafted Boomstick (4372, -3.96 DPS) [crafted] |

**New at 20:** head: Brawler's Leather Hood; neck: Sentinel's Medallion; shoulder: Magician's Mantle; back: Glowing Lizardscale Cloak; chest: Tunic of Westfall; wrist: Owl Bracers; hands: Gloves of the Fang; waist: Keller's Girdle; legs: Trapper's Leather Pants; feet: Footpads of the Fang; finger1: Lavishly Jeweled Ring; finger2: Protector's Band; main_hand: Impaling Harpoon; ranged: Ranger Bow

No-known-source sample (15 of 298, see the JSON for more): 1189 Overseer's Ring; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5255 Quilboar Tomahawk; 5748 Centaur Longbow; 5821 Darkstalker Boots

### Band 30 (night-elf, 0000000000000000-0050552001300000-000000000000000000)

Set DPS (verified): 142.6. Weights run: 4.9s. Verify run: 17.6s. 493 eligible items had no known source.

Race sweep: night-elf 142.6 ± 0.1, high-order-skyborne 141.0 ± 0.1, human 141.0 ± 0.1, dwarf 137.6 ± 0.1 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.129 ± 0.012, crit=1.001 ± 0.016 per rating point (14 rating = 1%, 14.017 per %), hit=1.317 ± 0.036 per rating point (10 rating = 1%, 13.170 per %), melee_haste=6.853 ± 0.628, intellect=3.137 ± 0.028, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Enduring Cap (3020) | World drop [world_drop] | 50.2 ranged_attack_power points (4.28 DPS) | yes | Resilient Cap (14401, -0.51 DPS, sim-verified) [world_drop]; Nightsky Cowl (4039, -1.07 DPS) [world_drop]; Insignia Cap (4052, -1.34 DPS) [world_drop] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 30.8 ranged_attack_power points (2.63 DPS) | yes | Kaleidoscope Chain (13084, -0.49 DPS) [world_drop]; Sentinel's Medallion (19541, -0.49 DPS) [rep] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | sim-verified (+1.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Feline Mantle (3748, -0.26 DPS) [dungeon]; Mantle of Thieves (2264, -0.27 DPS) [dungeon]; Death Speaker Mantle (6685, -1.21 DPS, sim-verified) [dungeon] |
| back | Sergeant Major's Cape (16315) | PvP rank 5 · Sergeant Major · Alliance [pvp] | sim-verified (+0.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Tigerstrike Mantle (13108, -0.00 DPS) [world_drop]; Hawkeye's Cloak (14593, -0.27 DPS) [world_drop]; Expeditionary's Cape (271923, -0.51 DPS, sim-verified) [rep] |
| chest | Garb of Florid Feathers (273026) | Excavation Site: Wetlands: Shadetooth [dungeon] | 75.2 ranged_attack_power points (6.42 DPS) | yes | Green Leather Armor (4255, -1.89 DPS, sim-verified) [crafted]; Resilient Tunic (14398, -2.41 DPS) [world_drop]; Resilient Robe (14405, -2.41 DPS) [world_drop] |
| wrist | Glowing Magical Bracelets (13106) | World drop [world_drop] | 25.1 ranged_attack_power points (2.14 DPS) | yes | Nightsky Wristbands (6407, -0.40 DPS, sim-verified) [world_drop]; Insignia Bracers (6410, -0.54 DPS) [world_drop]; Hawkeye's Bracers (14590, -0.54 DPS) [world_drop] |
| hands | Hotshot Pilot's Gloves (9491) | Gnomeregan [dungeon] | 37.6 ranged_attack_power points (3.21 DPS) | yes | Cartilage Shapers (273054, -0.81 DPS) [world]; Resilient Handgrips (14403, -0.95 DPS, sim-verified) [world_drop]; Pilferer's Gloves (7358, -1.07 DPS) [crafted] |
| waist | Stalker's Leather Belt (252521) | Leatherworking [crafted] | 47.0 ranged_attack_power points (4.01 DPS) | yes | Highlander's Mail Girdle (20120, -0.80 DPS) [vendor]; Green Leather Belt (4257, -0.80 DPS) [crafted]; Highlander's Lizardhide Girdle (20105, -1.86 DPS, sim-verified) [rep] |
| legs | Ferine Leggings (6690) | Razorfen Kraul: Agathelos the Raging [dungeon] | 63.6 ranged_attack_power points (5.43 DPS) | yes | Trapper's Leather Legguards (252517, -0.67 DPS, sim-verified) [crafted]; Petrolspill Leggings (9509, -1.69 DPS) [dungeon]; Troll's Bane Leggings (13114, -1.69 DPS) [world_drop] |
| feet | Trapper's Leather Boots (252440) | Leatherworking [crafted] | 28.2 ranged_attack_power points (2.41 DPS) | yes | Feet of the Lynx (1121, -0.27 DPS) [world_drop]; Insignia Boots (4055, -0.27 DPS) [world_drop]; Acidic Walkers (9454, -0.80 DPS, sim-verified) [dungeon] |
| finger1 | Lavishly Jeweled Ring (1156) | The Deadmines: Gilnid [dungeon] | 25.1 ranged_attack_power points (2.14 DPS) | yes | Runemender's Seal (273031, -0.53 DPS) [world]; Ring of Precision (1491, -0.54 DPS) [dungeon]; Protector's Band (19517, -0.54 DPS) [rep] |
| finger2 | Seal of Wrynn (2933) | An Audience with the King [quest] | 21.9 ranged_attack_power points (1.87 DPS) | yes | Ring of Precision (1491, -0.27 DPS) [dungeon]; Protector's Band (19517, -0.27 DPS) [rep]; Runemender's Seal (273031, -0.53 DPS, sim-verified) [world] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Vendetta (776) | Razorfen Kraul [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Serpentblade (3850, -0.46 DPS) [crafted]; Zealot Blade (13033, -0.53 DPS) [world_drop]; Felbough Arm (273037, -1.02 DPS, sim-verified) [world] |
| off_hand | Sentinel's Blade (212583) | Illiyana Moonblaze [vendor] | 18.8 ranged_attack_power points (1.60 DPS) | yes | Jade Serpentblade (3850, +0.00 DPS) [crafted] |
| ranged | Crystalpine Stinger (13037) | World drop [world_drop] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Ironweaver (13137, -0.45 DPS) [world_drop]; Golemsight Long Gun (273029, -0.79 DPS, sim-verified) [dungeon]; Harpyclaw Short Bow (13019, -0.81 DPS) [world_drop] |

**New at 30:** head: Enduring Cap; neck: Archmagister's Faceted Pendant; shoulder: Forest Tracker Epaulets; back: Sergeant Major's Cape; chest: Garb of Florid Feathers; wrist: Glowing Magical Bracelets; hands: Hotshot Pilot's Gloves; waist: Stalker's Leather Belt; legs: Ferine Leggings; feet: Trapper's Leather Boots; finger2: Seal of Wrynn; main_hand: Vendetta; off_hand: Sentinel's Blade; ranged: Crystalpine Stinger

No-known-source sample (15 of 493, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 40 (night-elf, 0000000000000000-0050552001521050-000000000000000000)

Set DPS (verified): 226.5. Weights run: 5.1s. Verify run: 20.9s. 793 eligible items had no known source.

Race sweep: night-elf 226.5 ± 0.1, human 225.8 ± 0.1, high-order-skyborne 225.5 ± 0.2, dwarf 222.4 ± 0.1 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.154 ± 0.015, crit=1.432 ± 0.024 per rating point (14 rating = 1%, 20.042 per %), hit=1.865 ± 0.046 per rating point (10 rating = 1%, 18.650 per %), melee_haste=6.944 ± 0.789, intellect=4.205 ± 0.034, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | War Handler's Gaze (275002) | Krol'dok Stronghold: War Handler Ashka [dungeon] | sim-verified (+0.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Corpseshroud (10574, -0.29 DPS, sim-verified) [dungeon]; Thinking Cap (2624, -0.46 DPS) [world]; Miner's Hat of the Deep (9429, -0.46 DPS) [dungeon] |
| neck | Sentinel's Medallion (19540) | Silverwing Sentinels [rep] | sim-verified (+1.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Glowing Eye of Mordresh (10769, -0.09 DPS) [dungeon]; Kaleidoscope Chain (13084, -0.46 DPS) [world_drop]; Archmagister's Faceted Pendant (273049, -1.49 DPS, sim-verified) [world] |
| shoulder | Sheepshear Mantle (13115) | World drop [world_drop] | 67.3 ranged_attack_power points (5.84 DPS) | yes | Windchaser Amice (14432, -0.27 DPS) [world_drop]; Inquisitor's Shawl (19507, -1.10 DPS) [dungeon]; Mistscape Mantle (4734, -1.83 DPS) [dungeon] |
| back | Sergeant Major's Cape (16336) | PvP rank 5 · Sergeant Major · Alliance [pvp] | sim-verified (+1.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Priestess Cloak (274613, -0.55 DPS) [dungeon]; Blackforge Cape (6424, -0.91 DPS) [dungeon]; Expeditionary's Cape (271922, -1.30 DPS, sim-verified) [rep] |
| chest | Icemail Jerkin (1981) | World drop [world_drop] | 94.4 ranged_attack_power points (8.19 DPS) | yes | Tough Scorpid Breastplate (8203, -1.53 DPS) [crafted]; Red Mageweave Vest (10007, -1.62 DPS) [crafted]; Garb of Florid Feathers (273026, -5.36 DPS, sim-verified) [dungeon] |
| wrist | Tough Scorpid Bracers (8205) | Leatherworking [crafted] | 47.3 ranged_attack_power points (4.11 DPS) | yes | Warden's Wristbands (14600, -0.37 DPS) [world_drop]; Green Leather Bracers (4259, -0.64 DPS) [crafted]; Windchaser Cuffs (14429, -1.24 DPS, sim-verified) [world_drop] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Aurora Gloves (4042, +0.00 DPS) [world_drop]; Stalker's Leather Gloves (252526, +0.00 DPS) [crafted]; Tough Scorpid Gloves (8204, -2.63 DPS, sim-verified) [crafted] |
| waist | Umbral Scaled Belt (286658) | The Drowned City: Umbra [dungeon] | 64.5 ranged_attack_power points (5.60 DPS) | yes | Deathmage Sash (10771, -0.12 DPS) [dungeon]; Highlander's Mail Girdle (20119, -0.12 DPS) [vendor]; Highlander's Lizardhide Girdle (20104, -0.99 DPS, sim-verified) [rep] |
| legs | Basilisk Hide Pants (1718) | World drop [world_drop] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Trapper's Leather Legguards (252517, -0.73 DPS) [crafted]; Triprunner Dungarees (9624, -0.82 DPS) [quest]; Ferine Leggings (6690, -2.64 DPS, sim-verified) [dungeon] |
| feet | Stalker's Mail Boots (252562) | Leatherworking [crafted] | 64.1 ranged_attack_power points (5.57 DPS) | yes | Briar Tredders (10582, -1.73 DPS, sim-verified) [dungeon]; Prowler's Leather Shoes (252465, -1.83 DPS) [crafted]; Worn Running Boots (9398, -2.01 DPS) [dungeon] |
| finger1 | Flamestarter's Signet (286651) | The Drowned City: "Pyromancer" Braxton [dungeon] | 42.0 ranged_attack_power points (3.65 DPS) | yes | Lavishly Jeweled Ring (1156, -0.91 DPS) [dungeon]; Ogremind Ring (1993, -1.10 DPS) [world_drop]; Voodoo Band (1996, -1.10 DPS) [world] |
| finger2 | Ring of the Underwood (2951) | World drop [world_drop] | 31.5 ranged_attack_power points (2.74 DPS) | yes | Ogremind Ring (1993, -0.18 DPS) [world_drop]; Voodoo Band (1996, -0.18 DPS) [world]; Lavishly Jeweled Ring (1156, -1.91 DPS, sim-verified) [dungeon] |
| trinket1 | Gill's Gills (286646) | The Drowned City: Gill [dungeon] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Steel Spear (250605, -5.30 DPS) [crafted]; Felbough Arm (273037, -5.37 DPS) [world]; Claw of the Shadowmancer (2912, -7.34 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Bow of Searing Arrows (2825) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Silencer (13138, -2.04 DPS) [world_drop]; Swiftwind (13038, -2.64 DPS) [world_drop]; Skystriker Bow (13020, -4.31 DPS, sim-verified) [world_drop] |

**New at 40:** head: War Handler's Gaze; neck: Sentinel's Medallion; shoulder: Sheepshear Mantle; back: Sergeant Major's Cape; chest: Icemail Jerkin; wrist: Tough Scorpid Bracers; hands: Gloves of Holy Might; waist: Umbral Scaled Belt; legs: Basilisk Hide Pants; feet: Stalker's Mail Boots; finger1: Flamestarter's Signet; finger2: Ring of the Underwood; trinket1: Gill's Gills; trinket2: Ankh of Life; main_hand: Staff of Jordan; ranged: Bow of Searing Arrows

No-known-source sample (15 of 793, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 50 (night-elf, 5320000000000000-0050552001521050-000000000000000000)

Set DPS (verified): 308.5. Weights run: 5.4s. Verify run: 25.0s. 1010 eligible items had no known source.

Race sweep: night-elf 308.5 ± 0.2, human 307.6 ± 0.2, high-order-skyborne 307.3 ± 0.2, dwarf 303.9 ± 0.2 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.182 ± 0.018, crit=1.913 ± 0.032 per rating point (14 rating = 1%, 26.783 per %), hit=2.296 ± 0.081 per rating point (10 rating = 1%, 22.958 per %), melee_haste=10.669 ± 0.991, intellect=1.213 ± 0.002, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Helm of Exile (11124) | Jammal'an the Prophet [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tough Scorpid Helm (8208, +0.00 DPS) [crafted]; Knight-Lieutenant's Chain Helmet (220822, +0.00 DPS) [vendor]; Helm of Fire (8348, -0.35 DPS) [crafted] |
| neck | Skibi's Pendant (13089) | World drop [world_drop] | 41.4 ranged_attack_power points (5.29 DPS) | yes | Sentinel's Medallion (19539, -0.41 DPS) [rep] |
| shoulder | Tough Scorpid Shoulders (8207) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Phytoskin Spaulders (17749, +0.00 DPS) [dungeon]; Knight-Lieutenant's Chain Epaulets (220825, +0.00 DPS) [vendor]; Stalker's Mail Shoulders (252566, -0.06 DPS) [crafted] |
| back | Dark Phantom Cape (13122) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blisterbane Wrap (12552, +0.00 DPS) [dungeon]; Blackveil Cape (11626, -0.41 DPS) [dungeon]; Blackmetal Cape (9512, -1.22 DPS) [dungeon] |
| chest | Knight's Chain Armor (220828) | PvP rank 6 · Knight · Alliance [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Icemail Jerkin (1981, +0.00 DPS) [world_drop]; Blazewind Breastplate (11193, -1.72 DPS) [quest]; Quillward Harness (10583, -3.35 DPS) [dungeon] |
| wrist | Stalker's Mail Bracers (252570) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deepfury Bracers (13120, +0.00 DPS) [world_drop]; Oathbound Bracers (274599, +0.00 DPS) [dungeon]; Bloodlust Bracelets (14807, -0.12 DPS) [world_drop] |
| hands | Stalker's Mail Gauntlets (252584) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sergeant Major's Chain Gauntlets (220829, -0.58 DPS) [vendor]; Dragonscale Gauntlets (8347, -1.23 DPS) [crafted]; Skulker's Leather Gauntlets (252548, -1.40 DPS) [crafted] |
| waist | Stalker's Mail Belt (252588) | Leatherworking [crafted] | 56.7 ranged_attack_power points (7.24 DPS) | yes | Highlander's Chain Girdle (20088, -1.26 DPS) [rep]; Highlander's Leather Girdle (20115, -1.26 DPS) [rep]; Sagebrush Girdle (17778, -1.37 DPS) [quest] |
| legs | Infernal Trickster Leggings (17754) | Maraudon: Lord Vyletongue [dungeon] | 96.3 ranged_attack_power points (12.30 DPS) | yes | Defias Enforcer's Legguards (276746, -1.24 DPS) [dungeon]; Knight's Chain Legplates (220832, -1.64 DPS) [vendor]; Basilisk Hide Pants (1718, -3.77 DPS) [world_drop] |
| feet | Fleetfoot Greaves (11627) | Blackrock Depths: Houndmaster Grebmar [dungeon] | 67.7 ranged_attack_power points (8.65 DPS) | yes | Albino Crocscale Boots (17728, -0.52 DPS) [dungeon]; Elven Chain Boots (13125, -1.34 DPS) [world_drop]; Stalker's Mail Sabatons (252576, -1.97 DPS) [crafted] |
| finger1 | Blackstone Ring (17713) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wrex's Pinky Ring (276734, -1.02 DPS) [dungeon]; Ring of the Underwood (2951, -1.42 DPS) [world_drop]; Falcon's Hook (7552, -1.83 DPS) [dungeon] |
| finger2 | Masons Fraternity Ring (9533) | Divino-matic Rod [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wrex's Pinky Ring (276734, -1.22 DPS) [dungeon]; Ring of the Underwood (2951, -1.63 DPS) [world_drop]; Falcon's Hook (7552, -2.03 DPS) [dungeon] |
| trinket1 | Devilsaur Eye (19991) | The Green Drake [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Emblem of Slamming (275009, -0.26 DPS) [dungeon] |
| trinket2 | Thunderbrew's Boot Flask (744) | Sweet Amber [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Emblem of Slamming (275009, +0.00 DPS) [dungeon] |
| main_hand | Warmonger (13052) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eyegouger (9480, +0.00 DPS) [dungeon]; Staff of Jordan (873, -1.30 DPS) [world_drop]; Felbough Arm (273037, -1.80 DPS) [world] |
| off_hand | - | - |  |  |  |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hurricane (2824, +0.00 DPS) [world_drop]; Gryphonwing Long Bow (13022, -0.31 DPS) [dungeon]; Houndmaster's Rifle (11629, -2.50 DPS) [dungeon] |

**New at 50:** head: Helm of Exile; neck: Skibi's Pendant; shoulder: Tough Scorpid Shoulders; back: Dark Phantom Cape; chest: Knight's Chain Armor; wrist: Stalker's Mail Bracers; hands: Stalker's Mail Gauntlets; waist: Stalker's Mail Belt; legs: Infernal Trickster Leggings; feet: Fleetfoot Greaves; finger1: Blackstone Ring; finger2: Masons Fraternity Ring; trinket1: Devilsaur Eye; trinket2: Thunderbrew's Boot Flask; main_hand: Warmonger; ranged: Precisely Calibrated Boomstick

No-known-source sample (15 of 1010, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60 (night-elf, 5320000500000000-0050552001521050-500000000000000000)

Set DPS (verified): 456.6. Weights run: 5.3s. Verify run: 62.0s. 2431 eligible items had no known source.

Race sweep: night-elf 456.6 ± 0.3, high-order-skyborne 456.1 ± 0.3, human 454.8 ± 0.3, dwarf 446.8 ± 0.2 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.282 ± 0.023, crit=2.665 ± 0.047 per rating point (14 rating = 1%, 37.309 per %), hit=3.842 ± 0.137 per rating point (10 rating = 1%, 38.418 per %), melee_haste=11.315 ± 1.764, intellect=3.915 ± 0.064, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 255.0 ranged_attack_power points (29.23 DPS) | yes | Field Marshal's Chain Helm (231580, -6.77 DPS) [pvp]; Field Marshal's Chain Greathelm (231562, -9.04 DPS) [vendor]; Lieutenant Commander's Chain Helm (227066, -9.86 DPS) [pvp] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Star of Mystaria (12103, +0.00 DPS) [dungeon]; Lady Maye's Pendant (14558, +0.00 DPS) [world_drop]; Pendant of Celerity (22340, +0.00 DPS) [dungeon] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Chain Spaulders (16468, +0.00 DPS) [vendor]; Field Marshal's Chain Pauldrons (231557, +0.00 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, +0.00 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, +0.00 DPS) [vendor]; Howler's Furs (272414, -0.32 DPS) [vendor]; Expeditionary's Cape (271907, -0.76 DPS) [rep] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 197.2 ranged_attack_power points (22.60 DPS) | yes | Field Marshal's Chain Breastplate (16466, -0.15 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, -0.15 DPS) [vendor]; Field Marshal's Chain Armor (231563, -2.42 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Windtalker's Wristguards (19582, +0.00 DPS) [rep]; Beastmaster's Bindings (226885, +0.00 DPS) [quest] |
| hands | Trueaim Gauntlets (13255) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Vices (231578, +0.00 DPS) [vendor]; Marshal's Chain Grips (231560, -0.86 DPS) [pvp]; Theramore Handwraps (271945, -1.10 DPS) [rep] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 133.6 ranged_attack_power points (15.31 DPS) | yes | Marshal's Chain Girdle (16464, -0.46 DPS) [pvp]; Clutch of Andros (13956, -2.38 DPS) [dungeon]; Sash of the Grand Hunt (22207, -2.57 DPS) [dungeon] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 227.9 ranged_attack_power points (26.12 DPS) | yes | Marshal's Chain Legguards (231577, -3.67 DPS) [pvp]; Marshal's Chain Legplates (231558, -5.94 DPS) [vendor]; Sentinel's Leather Pants (237818, -7.41 DPS) [vendor] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 119.7 ranged_attack_power points (13.72 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Sabatons (231561, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, +0.00 DPS) [vendor]; Seal of Rivendare (13345, -2.66 DPS) [dungeon]; Mindseye Circle (10634, -2.70 DPS) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, +0.00 DPS) [vendor]; Seal of Rivendare (13345, -2.04 DPS) [dungeon]; Mindseye Circle (10634, -2.08 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Devilsaur Eye (19991) | The Green Drake [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Staff of Jordan (873, -1.03 DPS) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Grand Marshal's Hand Cannon (234587, +0.00 DPS) [pvp] |

**New at 60:** head: Black Dragonscale Helm; neck: Mark of Fordring; shoulder: Theramore Pauldrons; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Forest Stalker's Bracers; hands: Trueaim Gauntlets; waist: Ranger's Belt; legs: Sentinel's Chain Leggings; feet: Windreaver Greaves; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Burst of Knowledge; trinket2: Devilsaur Eye; main_hand: Legionite Glaive; ranged: Eaglehorn Long Bow

No-known-source sample (15 of 2431, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (night-elf, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 1015.6. Weights run: 3.7s. Verify run: 53.5s. 2431 eligible items had no known source.

Race sweep: high-order-skyborne 1018.5 ± 0.7, night-elf 1015.6 ± 0.7, human 1010.4 ± 0.7, dwarf 1006.8 ± 0.7 (dps); high-order-skyborne beats the guide race night-elf by 2.9 (0.29%) ± 1.1, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.224 ± 0.022, crit=2.523 ± 0.047 per rating point (14 rating = 1%, 35.326 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=23.348 ± 1.737, intellect=1.208 ± 0.006, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 149.0 ranged_attack_power points (39.97 DPS) | yes | Field Marshal's Chain Helm (231580, +0.00 DPS) [pvp]; Field Marshal's Chain Greathelm (231562, -2.23 DPS) [vendor]; Beastmaster's Cap (226887, -8.05 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 61.3 ranged_attack_power points (16.46 DPS) | yes | Sentinel's Medallion (19538, -3.49 DPS, sim-verified) [rep]; Skibi's Pendant (13089, -5.21 DPS) [world_drop]; Sunprism Pendant (20649, -6.07 DPS) [quest] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 122.4 ranged_attack_power points (32.84 DPS) | yes | Theramore Epaulets (271956, +0.00 DPS) [rep]; Field Marshal's Chain Spaulders (16468, -7.10 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, -7.10 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shadow Prowler's Cloak (22269, -4.61 DPS, sim-verified) [dungeon]; Cloak of the Honor Guard (20073, -4.90 DPS) [rep]; Dark Phantom Cape (13122, -5.37 DPS) [world_drop] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 154.6 ranged_attack_power points (41.50 DPS) | yes | Field Marshal's Chain Breastplate (16466, +0.00 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, +0.00 DPS) [vendor]; Beastmaster's Tunic (226886, -16.57 DPS, sim-verified) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 61.3 ranged_attack_power points (16.44 DPS) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Beastmaster's Bindings (226885, -0.33 DPS) [quest]; Knight-Captain's Chain Armguards (16402, -1.73 DPS) [pvp] |
| hands | Theramore Gloves (271948) | Theramore Expeditionary Force [rep] | sim-verified (+3.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Chain Grips (231560, +0.00 DPS) [pvp]; Marshal's Chain Vices (231578, +0.00 DPS) [vendor]; Gauntlets of Deftness (22410, -4.11 DPS) [dungeon] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 94.3 ranged_attack_power points (25.31 DPS) | yes | Marshal's Chain Girdle (16464, -3.89 DPS) [pvp]; Highlander's Chain Girdle (20043, -6.70 DPS) [rep]; Belt of the Trickster (22325, -7.85 DPS, sim-verified) [dungeon] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 183.5 ranged_attack_power points (49.25 DPS) | yes | Marshal's Chain Legguards (231577, -6.45 DPS) [pvp]; Marshal's Chain Legplates (231558, -11.50 DPS) [vendor]; Sentinel's Leather Pants (237818, -17.59 DPS, sim-verified) [vendor] |
| feet | Beaststalker's Boots (16675) | Stratholme: Nerub'enkan [dungeon] | 71.3 ranged_attack_power points (19.14 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor]; Apprentice's Protective Treads (280078, +0.00 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -0.54 DPS) [dungeon]; Masons Fraternity Ring (9533, -1.12 DPS) [quest]; Naglering (11669, -24.10 DPS, sim-verified) [dungeon] |
| finger2 | Innervating Band (18701) | Scholomance: Scholomance Handler [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -0.28 DPS) [dungeon]; Masons Fraternity Ring (9533, -0.87 DPS) [quest]; Cutthroat's Signet (272408, -0.87 DPS) [vendor] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+15.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Grand Marshal's Stave (234571, -1.92 DPS) [pvp]; Electrified Dagger (19100, -17.17 DPS, sim-verified) [rep] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Bloodseeker (19107, -37.83 DPS, sim-verified) [quest] |

**New at 60:** head: Black Dragonscale Helm; neck: Mark of Fordring; shoulder: Theramore Pauldrons; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Forest Stalker's Bracers; hands: Theramore Gloves; waist: Ranger's Belt; legs: Sentinel's Chain Leggings; feet: Beaststalker's Boots; finger1: Don Julio's Band; finger2: Innervating Band; trinket1: Blackhand's Breadth; trinket2: Smolderweb's Eye; main_hand: Legionite Glaive; ranged: Eaglehorn Long Bow

No-known-source sample (15 of 2431, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

## Horde

### Band 20 (troll, 0000000000000000-0050150000000000-000000000000000000)

Set DPS (verified): 91.0. Weights run: 5.4s. Verify run: 9.2s. 294 eligible items had no known source.

Race sweep: windshaper-skyborne 92.5 ± 0.1, orc 91.6 ± 0.1, troll 91.0 ± 0.1, tauren 88.7 ± 0.1 (dps); windshaper-skyborne beats the guide race troll by 1.5 (1.61%) ± 0.1, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.201 ± 0.011, crit=0.695 ± 0.012 per rating point (14 rating = 1%, 9.736 per %), hit=1.072 ± 0.034 per rating point (10 rating = 1%, 10.725 per %), melee_haste=3.927 ± 0.580, intellect=3.021 ± 0.025, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Hood (252504) | Leatherworking [crafted] | 25.6 ranged_attack_power points (2.34 DPS) | yes | Trapper's Leather Hood (252505, -0.13 DPS) [crafted]; Shadow Goggles (4373, -0.96 DPS) [crafted] |
| neck | Scout's Medallion (20442) | Warsong Outriders [rep] | 19.2 ranged_attack_power points (1.75 DPS) | yes | Erudite's Amulet (277204, -1.17 DPS, sim-verified) [quest] |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 27.2 ranged_attack_power points (2.48 DPS) | yes | Serpent's Shoulders (5404, -0.85 DPS, sim-verified) [dungeon]; Reinforced Woolen Shoulders (4315, -1.38 DPS) [crafted] |
| back | Glowing Lizardscale Cloak (6449) | Wailing Caverns: Skum [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Brotherhood (5193, -0.28 DPS, sim-verified) [dungeon]; Sentry Cloak (2059, -0.58 DPS) [world_drop]; Bristlebark Cape (14571, -0.58 DPS) [world_drop] |
| chest | Trapper's Leather Armor (252491) | Leatherworking [crafted] | 31.5 ranged_attack_power points (2.87 DPS) | yes | Mystic's Robe (14371, -0.07 DPS) [world_drop]; Mystic's Wrap (14369, -0.34 DPS, sim-verified) [world_drop]; Brawler's Leather Armor (252490, -0.83 DPS) [crafted] |
| wrist | Forest Leather Bracers (3202) | World drop [world_drop] | 16.0 ranged_attack_power points (1.46 DPS) | yes | Mindthrust Bracers (1974, -0.08 DPS) [dungeon]; Owl Bracers (4796, -0.29 DPS, sim-verified) [vendor]; Wolf Bracers (4794, -0.29 DPS) [vendor] |
| hands | Gloves of the Fang (10413) | Wailing Caverns: Druid of the Fang [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Serpent Gloves (5970, +0.00 DPS) [dungeon]; Magefist Gloves (12977, -0.37 DPS) [world_drop]; Trapper's Leather Gloves (252495, -2.51 DPS, sim-verified) [crafted] |
| waist | Keller's Girdle (2911) | World drop [world_drop] | 24.2 ranged_attack_power points (2.21 DPS) | yes | Trapper's Leather Belt (252429, -0.37 DPS, sim-verified) [crafted]; Blackened Defias Belt (10403, -0.56 DPS) [dungeon]; Deviate Scale Belt (6468, -0.75 DPS) [crafted] |
| legs | Trapper's Leather Pants (252501) | Leatherworking [crafted] | 40.9 ranged_attack_power points (3.74 DPS) | yes | Leggings of the Fang (10410, -0.44 DPS, sim-verified) [dungeon]; Brawler's Leather Pants (252500, -1.10 DPS) [crafted]; Bluegill Breeches (3022, -1.40 DPS) [world] |
| feet | Footpads of the Fang (10411) | Wailing Caverns: Lord Serpentis [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Feet of the Lynx (1121, +0.00 DPS) [world_drop]; Blackened Defias Boots (10402, +0.00 DPS) [dungeon]; Trapper's Leather Boots (252440, -2.02 DPS, sim-verified) [crafted] |
| finger1 | Lavishly Jeweled Ring (1156) | The Deadmines: Gilnid [dungeon] | 24.5 ranged_attack_power points (2.24 DPS) | yes | Legionnaire's Band (20429, -1.07 DPS) [rep]; Bounty Hunter's Ring (5351, -1.36 DPS) [quest]; Volcanic Rock Ring (12053, -1.41 DPS) [world_drop] |
| finger2 | Loop of Sacrifice (281673) | The Offering of Blood [quest] | 15.1 ranged_attack_power points (1.38 DPS) | yes | Legionnaire's Band (20429, -0.37 DPS, sim-verified) [rep]; Bounty Hunter's Ring (5351, -0.50 DPS) [quest]; Volcanic Rock Ring (12053, -0.55 DPS) [world_drop] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Impaling Harpoon (5200) | The Deadmines: Captain Greenskin [dungeon] | 43.9 ranged_attack_power points (4.01 DPS) | yes | Crescent Staff (6505, -0.03 DPS) [quest]; Staff of Orgrimmar (15444, -0.60 DPS) [quest]; Bronze Dory (250603, -1.12 DPS) [crafted] |
| off_hand | - | - |  |  |  |
| ranged | Ranger Bow (3021) | World drop [world_drop] | 179.5 ranged_attack_power points (16.40 DPS) | yes | Venomstrike (6469, -1.01 DPS, sim-verified) [dungeon]; Lil Timmy's Peashooter (13136, -1.21 DPS) [world_drop]; Lovingly Crafted Boomstick (4372, -3.96 DPS) [crafted] |

**New at 20:** head: Brawler's Leather Hood; neck: Scout's Medallion; shoulder: Magician's Mantle; back: Glowing Lizardscale Cloak; chest: Trapper's Leather Armor; wrist: Forest Leather Bracers; hands: Gloves of the Fang; waist: Keller's Girdle; legs: Trapper's Leather Pants; feet: Footpads of the Fang; finger1: Lavishly Jeweled Ring; finger2: Loop of Sacrifice; main_hand: Impaling Harpoon; ranged: Ranger Bow

No-known-source sample (15 of 294, see the JSON for more): 1189 Overseer's Ring; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 5255 Quilboar Tomahawk; 5748 Centaur Longbow; 5821 Darkstalker Boots; 5968 Rugged Boots; 6478 Rat Stompers

### Band 30 (troll, 0000000000000000-0050552001300000-000000000000000000)

Set DPS (verified): 139.5. Weights run: 4.9s. Verify run: 18.7s. 492 eligible items had no known source.

Race sweep: windshaper-skyborne 141.0 ± 0.1, orc 140.3 ± 0.1, troll 139.5 ± 0.1, tauren 136.3 ± 0.1 (dps); windshaper-skyborne beats the guide race troll by 1.5 (1.08%) ± 0.1, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.129 ± 0.012, crit=1.001 ± 0.016 per rating point (14 rating = 1%, 14.017 per %), hit=1.317 ± 0.036 per rating point (10 rating = 1%, 13.170 per %), melee_haste=6.853 ± 0.628, intellect=3.137 ± 0.028, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Enduring Cap (3020) | World drop [world_drop] | 50.2 ranged_attack_power points (4.28 DPS) | yes | Resilient Cap (14401, -0.80 DPS) [world_drop]; Nightsky Cowl (4039, -1.07 DPS) [world_drop]; Insignia Cap (4052, -1.34 DPS) [world_drop] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 30.8 ranged_attack_power points (2.63 DPS) | yes | Kaleidoscope Chain (13084, -0.49 DPS) [world_drop]; Scout's Medallion (19537, -0.49 DPS) [rep] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Death Speaker Mantle (6685, +0.00 DPS) [dungeon]; Feline Mantle (3748, -0.26 DPS) [dungeon]; Mantle of Thieves (2264, -0.27 DPS) [dungeon] |
| back | Tigerstrike Mantle (13108) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkspear Raider's Cloak (272078, +0.00 DPS) [vendor]; Hawkeye's Cloak (14593, -0.27 DPS) [world_drop]; Resilient Cape (14400, -0.53 DPS) [world_drop] |
| chest | Garb of Florid Feathers (273026) | Excavation Site: Wetlands: Shadetooth [dungeon] | 75.2 ranged_attack_power points (6.42 DPS) | yes | Green Leather Armor (4255, -2.14 DPS) [crafted]; Resilient Tunic (14398, -2.41 DPS) [world_drop]; Resilient Robe (14405, -2.41 DPS) [world_drop] |
| wrist | Glowing Magical Bracelets (13106) | World drop [world_drop] | 25.1 ranged_attack_power points (2.14 DPS) | yes | Nightsky Wristbands (6407, -0.54 DPS) [world_drop]; Insignia Bracers (6410, -0.54 DPS) [world_drop]; Hawkeye's Bracers (14590, -0.54 DPS) [world_drop] |
| hands | Hotshot Pilot's Gloves (9491) | Gnomeregan [dungeon] | 37.6 ranged_attack_power points (3.21 DPS) | yes | Resilient Handgrips (14403, -0.80 DPS) [world_drop]; Cartilage Shapers (273054, -0.81 DPS) [world]; Shredder Operating Gloves (16740, -1.07 DPS) [quest] |
| waist | Stalker's Leather Belt (252521) | Leatherworking [crafted] | 47.0 ranged_attack_power points (4.01 DPS) | yes | Defiler's Lizardhide Girdle (20172, -0.80 DPS) [rep]; Defiler's Mail Girdle (20197, -0.80 DPS) [rep]; Green Leather Belt (4257, -0.80 DPS) [crafted] |
| legs | Ferine Leggings (6690) | Razorfen Kraul: Agathelos the Raging [dungeon] | 63.6 ranged_attack_power points (5.43 DPS) | yes | Trapper's Leather Legguards (252517, -1.15 DPS) [crafted]; Petrolspill Leggings (9509, -1.69 DPS) [dungeon]; Troll's Bane Leggings (13114, -1.69 DPS) [world_drop] |
| feet | Trapper's Leather Boots (252440) | Leatherworking [crafted] | 28.2 ranged_attack_power points (2.41 DPS) | yes | Acidic Walkers (9454, -0.26 DPS) [dungeon]; Insignia Boots (4055, -0.27 DPS) [world_drop]; Warsong Boots (16977, -0.27 DPS) [quest] |
| finger1 | Lavishly Jeweled Ring (1156) | The Deadmines: Gilnid [dungeon] | 25.1 ranged_attack_power points (2.14 DPS) | yes | Runemender's Seal (273031, -0.53 DPS) [world]; Legionnaire's Band (19513, -0.54 DPS) [rep]; Azora's Will (4999, -0.80 DPS) [world_drop] |
| finger2 | Ring of Precision (1491) | Blackfathom Deeps [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Band (19513, +0.00 DPS) [rep]; Runemender's Seal (273031, +0.00 DPS) [world]; Azora's Will (4999, -0.26 DPS) [world_drop] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Crescent Staff (6505) | Leaders of the Fang [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Felbough Arm (273037, +0.00 DPS) [world]; Impaling Harpoon (5200, -0.00 DPS) [dungeon]; Kam's Walking Stick (2280, -0.27 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Crystalpine Stinger (13037) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Golemsight Long Gun (273029, +0.00 DPS) [dungeon]; Ironweaver (13137, -0.45 DPS) [world_drop]; Harpyclaw Short Bow (13019, -0.81 DPS) [world_drop] |

**New at 30:** head: Enduring Cap; neck: Archmagister's Faceted Pendant; shoulder: Forest Tracker Epaulets; back: Tigerstrike Mantle; chest: Garb of Florid Feathers; wrist: Glowing Magical Bracelets; hands: Hotshot Pilot's Gloves; waist: Stalker's Leather Belt; legs: Ferine Leggings; feet: Trapper's Leather Boots; finger2: Ring of Precision; main_hand: Crescent Staff; ranged: Crystalpine Stinger

No-known-source sample (15 of 492, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 5000 Coral Band

### Band 40 (troll, 0000000000000000-0050552001521050-000000000000000000)

Set DPS (verified): 221.4. Weights run: 5.1s. Verify run: 21.5s. 783 eligible items had no known source.

Race sweep: windshaper-skyborne 223.9 ± 0.2, orc 222.5 ± 0.2, troll 221.4 ± 0.2, tauren 217.1 ± 0.2 (dps); windshaper-skyborne beats the guide race troll by 2.4 (1.10%) ± 0.2, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.154 ± 0.015, crit=1.432 ± 0.024 per rating point (14 rating = 1%, 20.042 per %), hit=1.865 ± 0.046 per rating point (10 rating = 1%, 18.650 per %), melee_haste=6.944 ± 0.789, intellect=4.205 ± 0.034, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | War Handler's Gaze (275002) | Krol'dok Stronghold: War Handler Ashka [dungeon] | sim-verified (+0.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Thinking Cap (2624, -0.46 DPS) [world]; Miner's Hat of the Deep (9429, -0.46 DPS) [dungeon]; Corpseshroud (10574, -0.50 DPS, sim-verified) [dungeon] |
| neck | Scout's Medallion (19536) | Warsong Outriders [rep] | sim-verified (+1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Glowing Eye of Mordresh (10769, -0.09 DPS) [dungeon]; Kaleidoscope Chain (13084, -0.46 DPS) [world_drop]; Archmagister's Faceted Pendant (273049, -1.61 DPS, sim-verified) [world] |
| shoulder | Windchaser Amice (14432) | World drop [world_drop] | sim-verified (+0.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Sheepshear Mantle (13115, -0.33 DPS, sim-verified) [world_drop]; Inquisitor's Shawl (19507, -0.82 DPS) [dungeon]; Mistscape Mantle (4734, -1.55 DPS) [dungeon] |
| back | Darkspear Raider's Cloak (272077) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Priestess Cloak (274613, -0.73 DPS) [dungeon]; Blackforge Cape (6424, -1.10 DPS) [dungeon]; Glyphed Cloak (4732, -1.46 DPS) [world_drop] |
| chest | Icemail Jerkin (1981) | World drop [world_drop] | 94.4 ranged_attack_power points (8.19 DPS) | yes | Tough Scorpid Breastplate (8203, -1.53 DPS) [crafted]; Red Mageweave Vest (10007, -1.62 DPS) [crafted]; Garb of Florid Feathers (273026, -5.07 DPS, sim-verified) [dungeon] |
| wrist | Tough Scorpid Bracers (8205) | Leatherworking [crafted] | 47.3 ranged_attack_power points (4.11 DPS) | yes | Warden's Wristbands (14600, -0.37 DPS) [world_drop]; Green Leather Bracers (4259, -0.64 DPS) [crafted]; Windchaser Cuffs (14429, -1.24 DPS, sim-verified) [world_drop] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-verified (+2.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Aurora Gloves (4042, +0.00 DPS) [world_drop]; Stalker's Leather Gloves (252526, +0.00 DPS) [crafted]; Tough Scorpid Gloves (8204, -2.19 DPS, sim-verified) [crafted] |
| waist | Umbral Scaled Belt (286658) | The Drowned City: Umbra [dungeon] | 64.5 ranged_attack_power points (5.60 DPS) | yes | Deathmage Sash (10771, -0.12 DPS) [dungeon]; Defiler's Mail Girdle (20198, -0.12 DPS) [rep]; Defiler's Lizardhide Girdle (20173, -0.99 DPS, sim-verified) [rep] |
| legs | Basilisk Hide Pants (1718) | World drop [world_drop] | sim-verified (+2.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Trapper's Leather Legguards (252517, -0.73 DPS) [crafted]; Triprunner Dungarees (9624, -0.82 DPS) [quest]; Ferine Leggings (6690, -2.76 DPS, sim-verified) [dungeon] |
| feet | Stalker's Mail Boots (252562) | Leatherworking [crafted] | 64.1 ranged_attack_power points (5.57 DPS) | yes | Boots of the Maharishi (9658, -1.19 DPS) [quest]; Briar Tredders (10582, -1.70 DPS, sim-verified) [dungeon]; Prowler's Leather Shoes (252465, -1.83 DPS) [crafted] |
| finger1 | Flamestarter's Signet (286651) | The Drowned City: "Pyromancer" Braxton [dungeon] | 42.0 ranged_attack_power points (3.65 DPS) | yes | Lavishly Jeweled Ring (1156, -0.91 DPS) [dungeon]; Ogremind Ring (1993, -1.10 DPS) [world_drop]; Voodoo Band (1996, -1.10 DPS) [world] |
| finger2 | Ring of the Underwood (2951) | World drop [world_drop] | 31.5 ranged_attack_power points (2.74 DPS) | yes | Ogremind Ring (1993, -0.18 DPS) [world_drop]; Voodoo Band (1996, -0.18 DPS) [world]; Lavishly Jeweled Ring (1156, -1.81 DPS, sim-verified) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| trinket2 | Gill's Gills (286646) | The Drowned City: Gill [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crescent Staff (6505, -5.26 DPS) [quest]; Steel Spear (250605, -5.30 DPS) [crafted]; Claw of the Shadowmancer (2912, -6.49 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Bow of Searing Arrows (2825) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Silencer (13138, -2.04 DPS) [world_drop]; Swiftwind (13038, -2.64 DPS) [world_drop]; Skystriker Bow (13020, -5.50 DPS, sim-verified) [world_drop] |

**New at 40:** head: War Handler's Gaze; neck: Scout's Medallion; shoulder: Windchaser Amice; back: Darkspear Raider's Cloak; chest: Icemail Jerkin; wrist: Tough Scorpid Bracers; hands: Gloves of Holy Might; waist: Umbral Scaled Belt; legs: Basilisk Hide Pants; feet: Stalker's Mail Boots; finger1: Flamestarter's Signet; finger2: Ring of the Underwood; trinket1: Ankh of Life; trinket2: Gill's Gills; main_hand: Staff of Jordan; ranged: Bow of Searing Arrows

No-known-source sample (15 of 783, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 50 (troll, 5320000000000000-0050552001521050-000000000000000000)

Set DPS (verified): 306.0. Weights run: 5.4s. Verify run: 24.2s. 1001 eligible items had no known source.

Race sweep: windshaper-skyborne 309.2 ± 0.2, orc 308.3 ± 0.2, troll 306.0 ± 0.2, tauren 301.2 ± 0.2 (dps); windshaper-skyborne beats the guide race troll by 3.2 (1.05%) ± 0.3, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.182 ± 0.018, crit=1.913 ± 0.032 per rating point (14 rating = 1%, 26.783 per %), hit=2.296 ± 0.081 per rating point (10 rating = 1%, 22.958 per %), melee_haste=10.669 ± 0.991, intellect=1.213 ± 0.002, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Helm of Exile (11124) | Jammal'an the Prophet [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tough Scorpid Helm (8208, +0.00 DPS) [crafted]; Blood Guard's Chain Helmet (220821, +0.00 DPS) [vendor]; Helm of Fire (8348, -0.35 DPS) [crafted] |
| neck | Skibi's Pendant (13089) | World drop [world_drop] | 41.4 ranged_attack_power points (5.29 DPS) | yes | Scout's Medallion (19535, -0.41 DPS) [rep]; Woven Ivy Necklace (19159, -1.63 DPS) [quest] |
| shoulder | Tough Scorpid Shoulders (8207) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Phytoskin Spaulders (17749, +0.00 DPS) [dungeon]; Blood Guard's Chain Epaulets (220824, +0.00 DPS) [vendor]; Stalker's Mail Shoulders (252566, -0.06 DPS) [crafted] |
| back | Dark Phantom Cape (13122) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blisterbane Wrap (12552, +0.00 DPS) [dungeon]; Blackveil Cape (11626, -0.41 DPS) [dungeon]; Blackmetal Cape (9512, -1.22 DPS) [dungeon] |
| chest | Stone Guard's Chain Armor (220827) | PvP rank 6 · Stone Guard · Horde [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Icemail Jerkin (1981, +0.00 DPS) [world_drop]; Blazewind Breastplate (11193, -1.72 DPS) [quest]; Quillward Harness (10583, -3.35 DPS) [dungeon] |
| wrist | Stalker's Mail Bracers (252570) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deepfury Bracers (13120, +0.00 DPS) [world_drop]; Oathbound Bracers (274599, +0.00 DPS) [dungeon]; Bloodlust Bracelets (14807, -0.12 DPS) [world_drop] |
| hands | Stalker's Mail Gauntlets (252584) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | First Sergeant's Chain Gauntlets (220830, -0.58 DPS) [vendor]; Dragonscale Gauntlets (8347, -1.23 DPS) [crafted]; Skulker's Leather Gauntlets (252548, -1.40 DPS) [crafted] |
| waist | Stalker's Mail Belt (252588) | Leatherworking [crafted] | 56.7 ranged_attack_power points (7.24 DPS) | yes | Defiler's Chain Girdle (20151, -1.26 DPS) [rep]; Defiler's Leather Girdle (20193, -1.26 DPS) [rep]; Sagebrush Girdle (17778, -1.37 DPS) [quest] |
| legs | Infernal Trickster Leggings (17754) | Maraudon: Lord Vyletongue [dungeon] | 96.3 ranged_attack_power points (12.30 DPS) | yes | Defias Enforcer's Legguards (276746, -1.24 DPS) [dungeon]; Stone Guard's Chain Legplates (220833, -1.64 DPS) [vendor]; Basilisk Hide Pants (1718, -3.77 DPS) [world_drop] |
| feet | Fleetfoot Greaves (11627) | Blackrock Depths: Houndmaster Grebmar [dungeon] | 67.7 ranged_attack_power points (8.65 DPS) | yes | Albino Crocscale Boots (17728, -0.52 DPS) [dungeon]; Elven Chain Boots (13125, -1.34 DPS) [world_drop]; Stalker's Mail Sabatons (252576, -1.97 DPS) [crafted] |
| finger1 | Blackstone Ring (17713) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wrex's Pinky Ring (276734, -1.02 DPS) [dungeon]; Ring of the Underwood (2951, -1.42 DPS) [world_drop]; Falcon's Hook (7552, -1.83 DPS) [dungeon] |
| finger2 | Masons Fraternity Ring (9533) | Divino-matic Rod [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wrex's Pinky Ring (276734, -1.22 DPS) [dungeon]; Ring of the Underwood (2951, -1.63 DPS) [world_drop]; Falcon's Hook (7552, -2.03 DPS) [dungeon] |
| trinket1 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Tooth (19992, -1.00 DPS) [quest]; Devilsaur Eye (19991, -1.80 DPS) [quest]; Emblem of Slamming (275009, -2.05 DPS) [dungeon] |
| trinket2 | Frozen Heart of the Mountain (249469) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; Devilsaur Eye (19991, -0.60 DPS) [quest]; Emblem of Slamming (275009, -0.85 DPS) [dungeon] |
| main_hand | Warmonger (13052) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eyegouger (9480, +0.00 DPS) [dungeon]; Staff of Jordan (873, -1.30 DPS) [world_drop]; Felbough Arm (273037, -1.80 DPS) [world] |
| off_hand | - | - |  |  |  |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hurricane (2824, +0.00 DPS) [world_drop]; Gryphonwing Long Bow (13022, -0.31 DPS) [dungeon]; Houndmaster's Rifle (11629, -2.50 DPS) [dungeon] |

**New at 50:** head: Helm of Exile; neck: Skibi's Pendant; shoulder: Tough Scorpid Shoulders; back: Dark Phantom Cape; chest: Stone Guard's Chain Armor; wrist: Stalker's Mail Bracers; hands: Stalker's Mail Gauntlets; waist: Stalker's Mail Belt; legs: Infernal Trickster Leggings; feet: Fleetfoot Greaves; finger1: Blackstone Ring; finger2: Masons Fraternity Ring; trinket1: Rune of the Guard Captain; trinket2: Frozen Heart of the Mountain; main_hand: Warmonger; ranged: Precisely Calibrated Boomstick

No-known-source sample (15 of 1001, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60 (troll, 5320000500000000-0050552001521050-500000000000000000)

Set DPS (verified): 449.1. Weights run: 5.3s. Verify run: 60.5s. 2430 eligible items had no known source.

Race sweep: windshaper-skyborne 452.5 ± 0.3, orc 452.1 ± 0.3, troll 449.1 ± 0.3, tauren 442.4 ± 0.3 (dps); windshaper-skyborne beats the guide race troll by 3.5 (0.77%) ± 0.4, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.282 ± 0.023, crit=2.665 ± 0.047 per rating point (14 rating = 1%, 37.309 per %), hit=3.842 ± 0.137 per rating point (10 rating = 1%, 38.418 per %), melee_haste=11.315 ± 1.764, intellect=3.915 ± 0.064, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 255.0 ranged_attack_power points (29.23 DPS) | yes | Warlord's Chain Helmet (16566, -6.77 DPS) [vendor]; Warlord's Chain Helm (231571, -6.77 DPS) [vendor]; Beastmaster's Cap (226887, -9.09 DPS, sim-verified) [quest] |
| neck | Star of Mystaria (12103) | Stratholme: Balnazzar [dungeon] | 77.3 ranged_attack_power points (8.86 DPS) | yes | Pendant of Celerity (22340, -0.70 DPS) [dungeon]; Jeweled Amulet of Cainwyn (1443, -0.79 DPS) [world_drop]; Lady Maye's Pendant (14558, -4.63 DPS, sim-verified) [world_drop] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | sim-verified (+2.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, +0.00 DPS) [pvp]; Defiler's Chain Pauldrons (20158, -2.68 DPS, sim-verified) [rep] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Howler's Furs (272414, -0.32 DPS) [vendor]; Darkspear Raider's Cloak (272063, -0.76 DPS) [vendor]; Arcanoweave Cloak (272411, -4.42 DPS, sim-verified) [vendor] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 197.2 ranged_attack_power points (22.60 DPS) | yes | Warlord's Chain Chestpiece (16565, -0.15 DPS) [vendor]; Warlord's Chain Hauberk (231573, -0.15 DPS) [vendor]; Beastmaster's Tunic (226886, -7.58 DPS, sim-verified) [quest] |
| wrist | Beastmaster's Bindings (226885) | An Earnest Proposition [quest] | 79.9 ranged_attack_power points (9.16 DPS) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Windtalker's Wristguards (19582, -1.14 DPS, sim-verified) [rep]; Magiskull Cuffs (13107, -1.53 DPS) [world_drop] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Gloves (16571, +0.00 DPS) [vendor]; General's Chain Vices (231575, +0.00 DPS) [vendor]; Raider Handwraps (272097, -4.86 DPS, sim-verified) [vendor] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 133.6 ranged_attack_power points (15.31 DPS) | yes | General's Chain Girdle (16572, -0.46 DPS) [pvp]; Sash of the Grand Hunt (22207, -2.57 DPS) [dungeon]; Clutch of Andros (13956, -6.72 DPS, sim-verified) [dungeon] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 190.6 ranged_attack_power points (21.85 DPS) | yes | General's Chain Legguards (231574, +0.00 DPS) [pvp]; General's Chain Legplates (231567, -1.66 DPS) [vendor]; Plaguehound Leggings (18736, -7.12 DPS, sim-verified) [dungeon] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 119.7 ranged_attack_power points (13.72 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Kayser's Boots of Precision (22231, -5.62 DPS, sim-verified) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -1.01 DPS) [vendor]; Seal of Rivendare (13345, -3.06 DPS) [dungeon]; Naglering (11669, -10.71 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -0.61 DPS) [vendor]; Seal of Rivendare (13345, -2.66 DPS) [dungeon]; Mindseye Circle (10634, -2.70 DPS) [dungeon] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+7.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Heart of Wyrmthalak (22321, -4.68 DPS, sim-verified) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Shadowblade (2163, -8.27 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; Bloodseeker (19107, -5.35 DPS, sim-verified) [quest] |

**New at 60:** head: Black Dragonscale Helm; neck: Star of Mystaria; shoulder: Darkspear Pauldrons; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Beastmaster's Bindings; hands: Gloves of Holy Might; waist: Ranger's Belt; legs: Outrider's Chain Leggings; feet: Windreaver Greaves; finger1: Channeler's Ring; finger2: Don Julio's Band; trinket1: Blackhand's Breadth; trinket2: Behemoth Bones; main_hand: Legionite Glaive; ranged: Eaglehorn Long Bow

No-known-source sample (15 of 2430, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60, raid preset (troll, 5000000000000000-0052550011503051-500050030000000000)

Set DPS (verified): 997.5. Weights run: 3.7s. Verify run: 54.3s. 2430 eligible items had no known source.

Race sweep: windshaper-skyborne 1009.3 ± 0.7, orc 997.8 ± 0.7, troll 997.5 ± 0.7, tauren 985.0 ± 0.7 (dps); windshaper-skyborne beats the guide race troll by 11.9 (1.19%) ± 1.0, beyond error.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.224 ± 0.022, crit=2.523 ± 0.047 per rating point (14 rating = 1%, 35.326 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=23.348 ± 1.737, intellect=1.208 ± 0.006, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 149.0 ranged_attack_power points (39.97 DPS) | yes | Warlord's Chain Helmet (16566, +0.00 DPS) [vendor]; Warlord's Chain Helm (231571, +0.00 DPS) [vendor]; Beastmaster's Cap (226887, -9.44 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 61.3 ranged_attack_power points (16.46 DPS) | yes | Scout's Medallion (19534, -3.97 DPS, sim-verified) [rep]; Skibi's Pendant (13089, -5.21 DPS) [world_drop]; Sunprism Pendant (20649, -6.07 DPS) [quest] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 122.4 ranged_attack_power points (32.84 DPS) | yes | Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, -7.10 DPS) [pvp]; Champion's Chain Shoulders (227069, -7.79 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shadow Prowler's Cloak (22269, -4.63 DPS, sim-verified) [dungeon]; Deathguard's Cloak (20068, -4.90 DPS) [rep]; Dark Phantom Cape (13122, -5.37 DPS) [world_drop] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 154.6 ranged_attack_power points (41.50 DPS) | yes | Warlord's Chain Chestpiece (16565, +0.00 DPS) [vendor]; Warlord's Chain Hauberk (231573, +0.00 DPS) [vendor]; Beastmaster's Tunic (226886, -14.49 DPS, sim-verified) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 61.3 ranged_attack_power points (16.44 DPS) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Beastmaster's Bindings (226885, -0.33 DPS) [quest]; Legionnaire's Chain Bracers (16517, -1.73 DPS) [pvp] |
| hands | Raider Gloves (272099) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Holy Might (867, +0.00 DPS) [world_drop]; General's Chain Gloves (16571, +0.00 DPS) [vendor]; General's Chain Vices (231575, +0.00 DPS) [vendor] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 94.3 ranged_attack_power points (25.31 DPS) | yes | General's Chain Girdle (16572, -3.89 DPS) [pvp]; Defiler's Chain Girdle (20150, -6.70 DPS) [rep]; Belt of the Trickster (22325, -8.29 DPS, sim-verified) [dungeon] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 148.2 ranged_attack_power points (39.77 DPS) | yes | General's Chain Legguards (231574, +0.00 DPS) [pvp]; General's Chain Legplates (231567, -2.02 DPS) [vendor]; Outrider's Leather Pants (22740, -14.41 DPS, sim-verified) [rep] |
| feet | Beaststalker's Boots (16675) | Stratholme: Nerub'enkan [dungeon] | 71.3 ranged_attack_power points (19.14 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Apprentice's Protective Treads (280078, -0.15 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -0.54 DPS) [dungeon]; Masons Fraternity Ring (9533, -1.12 DPS) [quest]; Naglering (11669, -22.03 DPS, sim-verified) [dungeon] |
| finger2 | Innervating Band (18701) | Scholomance: Scholomance Handler [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -0.28 DPS) [dungeon]; Masons Fraternity Ring (9533, -0.87 DPS) [quest]; Cutthroat's Signet (272408, -0.87 DPS) [vendor] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+15.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Tooth (19992, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; High Warlord's War Staff (234549, -1.92 DPS) [pvp]; Glacial Blade (19099, -14.36 DPS, sim-verified) [rep] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; Dark Iron Rifle (16004, -39.92 DPS, sim-verified) [crafted] |

**New at 60:** head: Black Dragonscale Helm; neck: Mark of Fordring; shoulder: Darkspear Pauldrons; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Forest Stalker's Bracers; hands: Raider Gloves; waist: Ranger's Belt; legs: Outrider's Chain Leggings; feet: Beaststalker's Boots; finger1: Don Julio's Band; finger2: Innervating Band; trinket1: Blackhand's Breadth; trinket2: Rune of the Guard Captain; main_hand: Legionite Glaive; ranged: Eaglehorn Long Bow

No-known-source sample (15 of 2430, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

