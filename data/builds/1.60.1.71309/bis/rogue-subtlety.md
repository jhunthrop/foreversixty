# Leveling BiS: Subtlety

Prototype output of `sim/cmd/leveling-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 20 (night-elf, 00000000000000000-0000000000000000000-035200001000000000)

Set DPS (verified): 46.6. Weights run: 7.3s. Verify run: 18.8s. 276 eligible items had no known source.

Race sweep: night-elf 46.6 ± 0.0, human 45.9 ± 0.0, high-order-skyborne 45.9 ± 0.0, gnome 45.7 ± 0.0, dwarf 45.2 ± 0.0 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.780 ± 0.009, crit=0.455 ± 0.008 per rating point (14 rating = 1%, 6.373 per %), hit=0.587 ± 0.019 per rating point (10 rating = 1%, 5.867 per %), melee_haste=2.510 ± 0.296

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Hood (252504) | Leatherworking [crafted] | 14.2 attack_power points (1.12 DPS) | yes | Defender's Leather Hood (252447, -0.51 DPS, sim-verified) [crafted] |
| neck | Sentinel's Medallion (20444) | Silverwing Sentinels [rep] | 10.7 attack_power points (0.84 DPS) | yes | Erudite's Amulet (277204, -0.57 DPS, sim-verified) [quest]; Tarnished Locket (279870, -1.07 DPS) [quest] |
| shoulder | Serpent's Shoulders (5404) | Wailing Caverns: Lady Anacondra [dungeon] | 8.9 attack_power points (0.70 DPS) | yes | Slime-encrusted Pads (6461, -0.72 DPS, sim-verified) [dungeon] |
| back | Glowing Lizardscale Cloak (6449) | Wailing Caverns: Skum [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Brotherhood (5193, -0.14 DPS) [dungeon]; Dark Leather Cloak (2316, -0.26 DPS) [crafted]; Bristlebark Cape (14571, -0.28 DPS) [world_drop] |
| chest | Tunic of Westfall (2041) | The Defias Brotherhood [quest] | 19.6 attack_power points (1.54 DPS) | yes | Brawler's Leather Armor (252490, -0.18 DPS, sim-verified) [crafted]; Prospector's Chestpiece (14562, -0.54 DPS) [world_drop]; Trapper's Leather Armor (252491, -0.56 DPS) [crafted] |
| wrist | Forest Leather Bracers (3202) | World drop [world_drop] | 8.9 attack_power points (0.70 DPS) | yes | Bravo's Armbands (270015, -0.04 DPS) [quest]; Bristlebark Bindings (14569, -0.12 DPS) [world_drop]; Wolf Bracers (4794, -0.14 DPS) [vendor] |
| hands | Blackened Defias Gloves (10401) | The Deadmines: Defias Overseer [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bristlebark Gloves (14572, +0.00 DPS) [world_drop]; Brawler's Leather Gloves (252494, +0.00 DPS) [crafted]; Gloves of the Fang (10413, -2.26 DPS, sim-verified) [dungeon] |
| waist | Blackened Defias Belt (10403) | The Deadmines: Captain Greenskin [dungeon] | 18.0 attack_power points (1.41 DPS) | yes | Brawler's Leather Belt (252428, -0.54 DPS) [crafted]; Murloc Scale Belt (5780, -0.84 DPS) [crafted]; Deviate Scale Belt (6468, -3.41 DPS, sim-verified) [crafted] |
| legs | Blackened Defias Leggings (10400) | The Deadmines: Defias Overseer [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Leggings of the Fang (10410, +0.00 DPS) [dungeon]; Trapper's Leather Pants (252501, +0.00 DPS) [crafted]; Brawler's Leather Pants (252500, -2.53 DPS, sim-verified) [crafted] |
| feet | Blackened Defias Boots (10402) | The Deadmines: Defias Strip Miner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Footpads of the Fang (10411, +0.00 DPS) [dungeon]; Brawler's Leather Boots (252439, +0.00 DPS) [crafted]; Feet of the Lynx (1121, -2.43 DPS, sim-verified) [world_drop] |
| finger1 | Protector's Band (20439) | Silverwing Sentinels [rep] | 11.1 attack_power points (0.87 DPS) | yes | Demon Band (12054, -0.56 DPS) [world_drop]; Lavishly Jeweled Ring (1156, -0.59 DPS) [dungeon]; Ring of the Moon (12052, -0.79 DPS) [world_drop] |
| finger2 | Pyrewood Signet Ring (277210) | The Horn of Xelthos [quest] | 9.5 attack_power points (0.74 DPS) | yes | Demon Band (12054, -0.29 DPS, sim-verified) [world_drop]; Lavishly Jeweled Ring (1156, -0.46 DPS) [dungeon]; Ring of the Moon (12052, -0.66 DPS) [world_drop] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Blackfang (2236) | World drop [world_drop] | 228.7 attack_power points (17.96 DPS) | yes | Tail Spike (6448, -2.03 DPS) [dungeon]; Deadly Bronze Poniard (3490, -3.35 DPS) [crafted]; Goblin Screwdriver (1936, -4.05 DPS) [dungeon] |
| off_hand | Assassin's Blade (1935) | Shadowfang Keep [dungeon] | 227.5 attack_power points (17.87 DPS) | yes | Tail Spike (6448, -0.43 DPS, sim-verified) [dungeon] |
| ranged | Lil Timmy's Peashooter (13136) | World drop [world_drop] | 7.1 attack_power points (0.56 DPS) | yes | Fine Longbow (11304, -0.26 DPS, sim-verified) [vendor]; Deadly Blunderbuss (4369, -0.28 DPS) [crafted]; Light Bow (4576, -0.28 DPS) [world_drop] |

**New at 20:** head: Brawler's Leather Hood; neck: Sentinel's Medallion; shoulder: Serpent's Shoulders; back: Glowing Lizardscale Cloak; chest: Tunic of Westfall; wrist: Forest Leather Bracers; hands: Blackened Defias Gloves; waist: Blackened Defias Belt; legs: Blackened Defias Leggings; feet: Blackened Defias Boots; finger1: Protector's Band; finger2: Pyrewood Signet Ring; main_hand: Blackfang; off_hand: Assassin's Blade; ranged: Lil Timmy's Peashooter

No-known-source sample (15 of 276, see the JSON for more): 1189 Overseer's Ring; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5255 Quilboar Tomahawk; 5748 Centaur Longbow; 5821 Darkstalker Boots; 5968 Rugged Boots; 6360 Steelscale Crushfish

### Band 30 (night-elf, 00000000000000000-0000000000000000000-035220031301000100)

Set DPS (verified): 93.9. Weights run: 8.3s. Verify run: 18.8s. 461 eligible items had no known source.

Race sweep: night-elf 93.9 ± 0.1, human 93.1 ± 0.1, high-order-skyborne 92.7 ± 0.1, gnome 92.2 ± 0.1, dwarf 91.6 ± 0.1 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.672 ± 0.008, crit=0.644 ± 0.009 per rating point (14 rating = 1%, 9.017 per %), hit=0.977 ± 0.066 per rating point (10 rating = 1%, 9.771 per %), melee_haste=not significant (3.286 ± 1.035)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Helm (252512) | Leatherworking [crafted] | 16.7 attack_power points (1.86 DPS) | yes | Brawler's Leather Hood (252504, -0.39 DPS, sim-verified) [crafted]; Defender's Leather Helm (252455, -0.53 DPS) [crafted]; Humbert's Helm (4724, -0.56 DPS) [world] |
| neck | Sentinel's Medallion (19541) | Silverwing Sentinels [rep] | 13.4 attack_power points (1.49 DPS) | yes | Archmagister's Faceted Pendant (273049, -0.15 DPS) [world]; Kaleidoscope Chain (13084, -0.30 DPS) [world_drop]; River Pride Choker (13087, -1.05 DPS) [world_drop] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 23.4 attack_power points (2.61 DPS) | yes | Mantle of Thieves (2264, -0.77 DPS, sim-verified) [dungeon]; Barbaric Shoulders (5964, -1.12 DPS) [crafted]; Bristlebark Amice (14573, -1.15 DPS) [world_drop] |
| back | Hawkeye's Cloak (14593) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tigerstrike Mantle (13108, -0.15 DPS) [world_drop]; Sergeant Major's Cape (16315, -0.45 DPS) [pvp]; Glowing Lizardscale Cloak (6449, -0.52 DPS) [dungeon] |
| chest | Dusky Leather Armor (7374) | Leatherworking [crafted] | 23.4 attack_power points (2.61 DPS) | yes | Brawler's Leather Tunic (252508, -0.47 DPS, sim-verified) [crafted]; Tunic of Westfall (2041, -0.56 DPS) [quest]; Brawler's Leather Armor (252490, -0.75 DPS) [crafted] |
| wrist | Hawkeye's Bracers (14590) | World drop [world_drop] | 14.0 attack_power points (1.56 DPS) | yes | Barbaric Bracers (18948, -0.39 DPS, sim-verified) [crafted]; Insignia Bracers (6410, -0.45 DPS) [world_drop]; Cultist's Armguards (270032, -0.45 DPS) [quest] |
| hands | Insignia Gloves (6408) | World drop [world_drop] | 17.0 attack_power points (1.90 DPS) | yes | Toughened Leather Gloves (4253, -0.11 DPS) [crafted]; Heavy Earthen Gloves (7359, -0.12 DPS) [crafted]; Cartilage Shapers (273054, -0.22 DPS) [world] |
| waist | Highlander's Chain Girdle (20090) (or Highlander's Leather Girdle (20117)) | The League of Arathor [rep] | 24.0 attack_power points (2.67 DPS) | yes | Highlander's Leather Girdle (20117, +0.00 DPS) [rep]; Skulker's Leather Belt (252520, -0.33 DPS) [crafted]; Prowler's Leather Belt (252459, -0.55 DPS) [crafted] |
| legs | Ferine Leggings (6690) | Razorfen Kraul: Agathelos the Raging [dungeon] | 26.0 attack_power points (2.90 DPS) | yes | Petrolspill Leggings (9509, -0.29 DPS) [dungeon]; Troll's Bane Leggings (13114, -0.29 DPS) [world_drop]; Brawler's Leather Legguards (252516, -0.44 DPS) [crafted] |
| feet | Feet of the Lynx (1121) | World drop [world_drop] | 16.4 attack_power points (1.83 DPS) | yes | Insignia Boots (4055, -0.33 DPS) [world_drop]; Brawler's Leather Boots (252439, -0.34 DPS) [crafted]; Disjointed Shoes (277226, -0.49 DPS) [quest] |
| finger1 | Protector's Band (19517) | Silverwing Sentinels [rep] | 16.0 attack_power points (1.79 DPS) | yes | Pyrewood Signet Ring (277210, -0.61 DPS) [quest]; Ring of Precision (1491, -0.67 DPS) [dungeon]; Theramore Signet (271911, -0.78 DPS) [rep] |
| finger2 | Thunderbrow Ring (13097) | World drop [world_drop] | 13.0 attack_power points (1.45 DPS) | yes | Ring of Precision (1491, -0.33 DPS) [dungeon]; Theramore Signet (271911, -0.45 DPS) [rep]; Pyrewood Signet Ring (277210, -0.59 DPS, sim-verified) [quest] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Thornspike (6681) | Razorfen Kraul: Aggem Thorncurse [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Claw of the Shadowmancer (2912, -0.10 DPS) [world_drop]; Vendetta (776, -0.81 DPS) [dungeon]; Torturing Poker (7682, -1.38 DPS) [dungeon] |
| off_hand | Toxic Revenger (9453) | Gnomeregan: Viscous Fallout [dungeon] | sim-verified (+0.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Claw of the Shadowmancer (2912, -0.29 DPS, sim-verified) [world_drop] |
| ranged | Golemsight Long Gun (273029) | Excavation Site: Wetlands: Relic Guardian [dungeon] | 10.0 attack_power points (1.12 DPS) | yes | Double-barreled Shotgun (2098, -0.22 DPS) [world_drop]; Gravespike Repeater (273033, -0.23 DPS) [world]; Silver Star (3463, -0.37 DPS) [quest] |

**New at 30:** head: Brawler's Leather Helm; neck: Sentinel's Medallion; shoulder: Forest Tracker Epaulets; back: Hawkeye's Cloak; chest: Dusky Leather Armor; wrist: Hawkeye's Bracers; hands: Insignia Gloves; waist: Highlander's Chain Girdle; legs: Ferine Leggings; feet: Feet of the Lynx; finger1: Protector's Band; finger2: Thunderbrow Ring; main_hand: Thornspike; off_hand: Toxic Revenger; ranged: Golemsight Long Gun

No-known-source sample (15 of 461, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 40 (night-elf, 00000000000000000-0000000000000000000-035230031321001151)

Set DPS (verified): 161.3. Weights run: 8.5s. Verify run: 26.4s. 664 eligible items had no known source.

Race sweep: night-elf 161.3 ± 0.2, human 160.1 ± 0.2, high-order-skyborne 159.8 ± 0.2, gnome 159.5 ± 0.1, dwarf 158.1 ± 0.2 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.740 ± 0.010, crit=0.982 ± 0.013 per rating point (14 rating = 1%, 13.743 per %), hit=1.654 ± 0.100 per rating point (10 rating = 1%, 16.543 per %), melee_haste=not significant (5.844 ± 1.715)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | White Bandit Mask (10008) | Tailoring [crafted] | 30.1 attack_power points (3.64 DPS) | yes | Hawkeye's Helm (14591, -0.86 DPS, sim-verified) [world_drop]; Warden's Wizard Hat (14604, -0.91 DPS) [world_drop]; Nightscape Headband (8176, -1.12 DPS) [crafted] |
| neck | Sentinel's Medallion (19540) | Silverwing Sentinels [rep] | 19.1 attack_power points (2.31 DPS) | yes | Zealous Shadowshard Pendant (17772, -0.62 DPS) [quest]; Archmagister's Faceted Pendant (273049, -0.86 DPS) [world]; Kaleidoscope Chain (13084, -0.99 DPS) [world_drop] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 24.1 attack_power points (2.91 DPS) | yes | Flintrock Shoulders (7755, -0.21 DPS) [dungeon]; Nightscape Shoulders (8192, -0.60 DPS) [crafted]; Mantle of Thieves (2264, -0.81 DPS) [dungeon] |
| back | Sergeant Major's Cape (16336) | PvP rank 5 · Sergeant Major · Alliance [pvp] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hawkeye's Cloak (14593, -0.15 DPS) [world_drop]; Imperial Cloak (6432, -0.30 DPS) [dungeon]; Parachute Cloak (10518, -0.30 DPS) [crafted] |
| chest | Quillward Harness (10583) | Razorfen Downs [dungeon] | 41.1 attack_power points (4.95 DPS) | yes | Wolffear Harness (13110, -1.38 DPS, sim-verified) [world_drop]; Nightscape Tunic (8175, -1.80 DPS) [crafted]; Dusky Leather Armor (7374, -2.01 DPS) [crafted] |
| wrist | Branded Leather Bracers (19508) | Scarlet Monastery: High Inquisitor Fairbanks [dungeon] | 20.0 attack_power points (2.41 DPS) | yes | Hawkeye's Bracers (14590, -0.69 DPS, sim-verified) [world_drop]; Imperial Leather Bracers (4061, -0.73 DPS) [dungeon]; Dusky Bracers (7378, -0.73 DPS) [crafted] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Imperial Leather Gloves (4063, +0.00 DPS) [dungeon]; Prowler's Leather Gloves (252524, +0.00 DPS) [crafted]; Skulker's Leather Gloves (252525, -4.09 DPS, sim-verified) [crafted] |
| waist | Highlander's Leather Girdle (20116) | The League of Arathor [rep] | 30.0 attack_power points (3.62 DPS) | yes | Ogron's Sash (13117, -0.64 DPS) [world_drop]; Highlander's Chain Girdle (20090, -0.72 DPS) [rep]; Skulker's Leather Belt (252520, -1.01 DPS) [crafted] |
| legs | Basilisk Hide Pants (1718) | World drop [world_drop] | 36.5 attack_power points (4.41 DPS) | yes | Triprunner Dungarees (9624, -0.27 DPS) [quest]; Ferine Leggings (6690, -1.27 DPS) [dungeon]; Hawkeye's Breeches (14595, -1.47 DPS) [world_drop] |
| feet | Skulker's Leather Shoes (252531) | Leatherworking [crafted] | 26.1 attack_power points (3.15 DPS) | yes | Imperial Leather Boots (6431, -0.24 DPS) [dungeon]; Prowler's Leather Shoes (252465, -0.36 DPS) [crafted]; Excelsior Boots (4109, -0.42 DPS) [quest] |
| finger1 | Protector's Band (19515) | Silverwing Sentinels [rep] | 21.9 attack_power points (2.64 DPS) | yes | Assault Band (13095, -0.23 DPS) [world_drop]; Ring of the Underwood (2951, -0.30 DPS) [world_drop]; Falcon's Hook (7552, -0.39 DPS) [dungeon] |
| finger2 | Mark of Kern (2262) (or Assault Band (13095)) | Scarlet Monastery [dungeon] | 20.0 attack_power points (2.41 DPS) | yes | Assault Band (13095, +0.00 DPS) [world_drop]; Ring of the Underwood (2951, -0.07 DPS) [world_drop]; Falcon's Hook (7552, -0.16 DPS) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| trinket2 | - | - |  |  |  |
| main_hand | Gut Ripper (2164) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Coldrage Dagger (10761, -6.61 DPS, sim-verified) [dungeon]; The Ziggler (8006, -12.53 DPS) [world_drop]; Sacrificial Kris (3187, -13.81 DPS) [dungeon] |
| off_hand | Black Menace (6831) | In the Name of the Light [quest] | 415.3 attack_power points (50.10 DPS) | yes | Coldrage Dagger (10761, +0.00 DPS) [dungeon] |
| ranged | The Silencer (13138) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Swiftwind (13038, -0.22 DPS) [world_drop]; Monolithic Bow (9426, -0.34 DPS) [dungeon]; Master Hunter's Rifle (17687, -0.37 DPS) [quest] |

**New at 40:** head: White Bandit Mask; neck: Sentinel's Medallion; back: Sergeant Major's Cape; chest: Quillward Harness; wrist: Branded Leather Bracers; hands: Gloves of Holy Might; waist: Highlander's Leather Girdle; legs: Basilisk Hide Pants; feet: Skulker's Leather Shoes; finger1: Protector's Band; finger2: Mark of Kern; trinket1: Ankh of Life; main_hand: Gut Ripper; off_hand: Black Menace; ranged: The Silencer

No-known-source sample (15 of 664, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 50 (night-elf, 00530200000000000-0000000000000000000-035230031321001151)

Set DPS (verified): 246.9. Weights run: 8.8s. Verify run: 31.1s. 853 eligible items had no known source.

Race sweep: night-elf 246.9 ± 0.2, dwarf 245.7 ± 0.2, human 245.6 ± 0.2, high-order-skyborne 245.5 ± 0.2, gnome 244.5 ± 0.2 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.593 ± 0.009, crit=1.088 ± 0.014 per rating point (14 rating = 1%, 15.236 per %), hit=1.956 ± 0.104 per rating point (10 rating = 1%, 19.563 per %), melee_haste=not significant (5.353 ± 1.665)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Ebon Mask (19984) | The Azure Key [quest] | 51.2 attack_power points (7.75 DPS) | yes | Knight-Lieutenant's Leather Headband (220850, -0.07 DPS) [vendor]; Embrace of the Lycan (9479, -1.66 DPS, sim-verified) [dungeon]; White Bandit Mask (10008, -3.43 DPS) [crafted] |
| neck | Skibi's Pendant (13089) | World drop [world_drop] | 25.7 attack_power points (3.89 DPS) | yes | Sentinel's Medallion (19539, -0.99 DPS, sim-verified) [rep]; Zealous Shadowshard Pendant (17772, -1.77 DPS) [quest] |
| shoulder | Skulker's Leather Shoulder (252535) | Leatherworking [crafted] | 26.5 attack_power points (4.01 DPS) | yes | Knight-Lieutenant's Leather Shoulders (220852, +0.00 DPS) [vendor]; Failed Flying Experiment (9647, -0.09 DPS) [quest]; Prowler's Leather Shoulders (252534, -0.18 DPS) [crafted] |
| back | Blackveil Cape (11626) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blisterbane Wrap (12552, -0.67 DPS) [dungeon]; Dark Phantom Cape (13122, -0.67 DPS) [world_drop]; Duskbat Drape (19982, -0.91 DPS) [quest] |
| chest | Knight's Leather Armor (220854) | PvP rank 6 · Knight · Alliance [vendor] | 52.8 attack_power points (7.98 DPS) | yes | Blazewind Breastplate (11193, -1.99 DPS) [quest]; Warbear Harness (15064, -2.02 DPS, sim-verified) [crafted]; Quillward Harness (10583, -2.20 DPS) [dungeon] |
| wrist | Deepfury Bracers (13120) | World drop [world_drop] | 27.9 attack_power points (4.22 DPS) | yes | Skulker's Leather Bracers (252540, -1.00 DPS, sim-verified) [crafted]; Pridelord Bands (14672, -1.05 DPS) [world_drop]; Prowler's Leather Bracers (252539, -1.17 DPS) [crafted] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-verified (+2.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Serpentskin Gloves (8260, +0.00 DPS) [world_drop]; Sergeant Major's Leather Gauntlets (220856, +0.00 DPS) [vendor]; Skulker's Leather Gauntlets (252548, -2.93 DPS, sim-verified) [crafted] |
| waist | Girdle of Beastial Fury (11686) | Blackrock Depths: Eviscerator [dungeon] | 38.0 attack_power points (5.74 DPS) | yes | Highlander's Leather Girdle (20115, -0.42 DPS) [rep]; Skulker's Leather Waistguard (252474, -0.56 DPS) [crafted]; Prowler's Leather Waistguard (252473, -0.74 DPS) [crafted] |
| legs | Knight's Leather Pants (220858) | PvP rank 6 · Knight · Alliance [vendor] | 52.8 attack_power points (7.98 DPS) | yes | Serpentskin Leggings (8262, -2.16 DPS) [world_drop]; Gryphon Rider's Leggings (9652, -2.17 DPS, sim-verified) [quest]; Basilisk Hide Pants (1718, -2.92 DPS) [world_drop] |
| feet | Albino Crocscale Boots (17728) | Maraudon: Rotgrip [dungeon] | 31.9 attack_power points (4.82 DPS) | yes | Skulker's Leather Boots (252469, -0.02 DPS) [crafted]; Prowler's Leather Boots (252468, -0.20 DPS) [crafted]; Shadefiend Boots (11675, -0.66 DPS) [dungeon] |
| finger1 | Blackstone Ring (17713) | Maraudon: Princess Theradras [dungeon] | 39.6 attack_power points (5.98 DPS) | yes | Masons Fraternity Ring (9533, -2.61 DPS) [quest]; Mark of Kern (2262, -2.96 DPS) [dungeon]; Assault Band (13095, -2.96 DPS) [world_drop] |
| finger2 | Protector's Band (19516) | Silverwing Sentinels [rep] | 24.3 attack_power points (3.68 DPS) | yes | Masons Fraternity Ring (9533, -0.31 DPS) [quest]; Mark of Kern (2262, -0.66 DPS) [dungeon]; Assault Band (13095, -0.66 DPS) [world_drop] |
| trinket1 | Molten Heart of the Mountain (249470) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Thunderbrew's Boot Flask (744, -3.10 DPS, sim-verified) [quest] |
| trinket2 | Frozen Heart of the Mountain (249469) | Enchanting [crafted] | sim-verified (+1.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Thunderbrew's Boot Flask (744, -1.18 DPS, sim-verified) [quest] |
| main_hand | Shadowblade (2163) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Barman Shanker (12791, -4.20 DPS, sim-verified) [dungeon]; Lifeforce Dirk (10750, -10.41 DPS) [quest]; Hookfang Shanker (11635, -10.88 DPS) [dungeon] |
| off_hand | Julie's Dagger (6660) | World drop [world_drop] | 511.5 attack_power points (77.33 DPS) | yes | Lifeforce Dirk (10750, -1.94 DPS, sim-verified) [quest] |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Stinging Bow (10624, -0.27 DPS) [dungeon]; Skull Splitting Crossbow (13039, -0.27 DPS) [world_drop]; Houndmaster's Rifle (11629, -0.30 DPS) [dungeon] |

**New at 50:** head: Ebon Mask; neck: Skibi's Pendant; shoulder: Skulker's Leather Shoulder; back: Blackveil Cape; chest: Knight's Leather Armor; wrist: Deepfury Bracers; waist: Girdle of Beastial Fury; legs: Knight's Leather Pants; feet: Albino Crocscale Boots; finger1: Blackstone Ring; finger2: Protector's Band; trinket1: Molten Heart of the Mountain; trinket2: Frozen Heart of the Mountain; main_hand: Shadowblade; off_hand: Julie's Dagger; ranged: Precisely Calibrated Boomstick

No-known-source sample (15 of 853, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 60 (night-elf, 00530201100000000-3200030000000000000-035230031321001151)

Set DPS (verified): 425.8. Weights run: 9.1s. Verify run: 85.0s. 1912 eligible items had no known source.

Race sweep: night-elf 425.8 ± 0.3, human 424.8 ± 0.3, dwarf 423.9 ± 0.3, high-order-skyborne 423.7 ± 0.3, gnome 421.5 ± 0.3 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.526 ± 0.009, crit=1.189 ± 0.015 per rating point (14 rating = 1%, 16.646 per %), hit=0.948 ± 0.038 per rating point (10 rating = 1%, 9.482 per %), melee_haste=6.914 ± 1.420

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | 54.8 attack_power points (10.96 DPS) | yes | Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp]; Ebon Mask (19984, -0.43 DPS) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 42.6 attack_power points (8.53 DPS) | yes | Beads of Ogre Might (22150, -0.66 DPS, sim-verified) [quest]; Imperial Jewel (11933, -2.13 DPS) [dungeon]; Will of the Martyr (17044, -2.53 DPS) [quest] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | 57.8 attack_power points (11.57 DPS) | yes | Highlander's Leather Shoulders (20059, -0.08 DPS) [rep]; Highlander's Lizardhide Shoulders (20060, -1.91 DPS) [rep]; Lieutenant Commander's Leather Shoulders (227054, -1.94 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Honor Guard (20073, -0.25 DPS) [rep]; Howler's Furs (272414, -1.08 DPS) [vendor]; Blackveil Cape (11626, -3.10 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 82.6 attack_power points (16.52 DPS) | yes | Timbermaw Tunic (252484, -1.09 DPS) [crafted]; Field Marshal's Leather Chestpiece (231543, -3.36 DPS) [pvp]; Darkmantle Tunic (226825, -4.21 DPS) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 40.0 attack_power points (8.00 DPS) | yes | Marshal's Leather Armsplints (16460, -0.20 DPS) [pvp]; Deepfury Bracers (13120, -2.62 DPS) [world_drop]; Wristguards of Renown (22204, -3.15 DPS) [dungeon] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-verified (+1.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Knight-Lieutenant's Leather Gauntlets (16396, +0.00 DPS) [pvp]; Marshal's Leather Handgrips (231544, +0.00 DPS) [pvp]; Theramore Gloves (271948, -1.02 DPS, sim-verified) [rep] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 51.0 attack_power points (10.20 DPS) | yes | Marshal's Leather Cinch (16458, -0.42 DPS) [pvp]; Might of the Timbermaw (19044, -1.73 DPS) [crafted]; Highlander's Leather Girdle (20045, -3.09 DPS, sim-verified) [rep] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 74.5 attack_power points (14.90 DPS) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Devilsaur Leggings (15062, -2.42 DPS, sim-verified) [crafted]; Knight-Captain's Leather Legguards (23299, -2.87 DPS) [vendor] |
| feet | Pads of the Dread Wolf (13210) | Blackrock Spire: Halycon [dungeon] | 40.0 attack_power points (8.00 DPS) | yes | Swiftwalker Boots (12553, -0.59 DPS) [dungeon]; Shadowcraft Boots (16711, -1.02 DPS) [dungeon]; Highlander's Leather Boots (20052, -1.14 DPS) [rep] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -2.13 DPS) [dungeon]; Protector's Band (19514, -2.27 DPS) [rep]; Naglering (11669, -8.07 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -0.27 DPS) [dungeon]; Protector's Band (19514, -0.41 DPS) [rep]; Painweaver Band (13098, -0.44 DPS) [dungeon] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+4.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Hand of Justice (11815, +0.00 DPS) [dungeon]; Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Molten Heart of the Mountain (249470) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hand of Justice (11815, +0.00 DPS) [dungeon]; Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Heart of Wyrmthalak (22321, -2.66 DPS, sim-verified) [dungeon] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; The Lobotomizer (19324, -14.82 DPS, sim-verified) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (127.07 DPS) | yes | Electrified Dagger (19100, -4.21 DPS, sim-verified) [rep] |
| ranged | Riphook (12653) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, -0.60 DPS) [world_drop]; Bloodseeker (19107, -0.66 DPS) [quest]; Malgen's Long Bow (22318, -0.80 DPS) [dungeon] |

**New at 60:** head: Darkmantle Cap; neck: Mark of Fordring; shoulder: Theramore Pauldrons; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Forest Stalker's Bracers; waist: Assassin's Waistguard; legs: Sentinel's Leather Pants; feet: Pads of the Dread Wolf; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Blackhand's Breadth; trinket2: Molten Heart of the Mountain; main_hand: Felstriker; off_hand: Alcor's Sunrazor; ranged: Riphook

No-known-source sample (15 of 1912, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 60, raid preset (night-elf, 00530201100000000-3200030000000000000-035230031321001151)

Set DPS (verified): 936.1. Weights run: 10.0s. Verify run: 103.6s. 1912 eligible items had no known source.

Race sweep: night-elf 936.1 ± 0.6, high-order-skyborne 935.9 ± 0.6, human 935.2 ± 0.6, gnome 933.3 ± 0.6, dwarf 931.8 ± 0.6 (dps); the guide race night-elf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.100 ± 0.001, agility=2.413 ± 0.019, crit=2.553 ± 0.031 per rating point (14 rating = 1%, 35.744 per %), hit=3.625 ± 0.201 per rating point (10 rating = 1%, 36.252 per %), melee_haste=15.216 ± 2.775

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp]; Mask of the Unforgiven (13404, -27.72 DPS, sim-verified) [dungeon] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 61.7 attack_power points (14.56 DPS) | yes | Beads of Ogre Might (22150, -0.35 DPS) [quest]; Star of Mystaria (12103, -3.45 DPS) [dungeon]; Pendant of Celerity (22340, -6.26 DPS, sim-verified) [dungeon] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | 100.9 attack_power points (23.80 DPS) | yes | Lieutenant Commander's Leather Shoulders (227054, -1.63 DPS) [pvp]; Field Marshal's Leather Epaulets (231547, -3.29 DPS) [pvp]; Truestrike Shoulders (12927, -11.15 DPS, sim-verified) [dungeon] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Howler's Furs (272414, -1.42 DPS, sim-verified) [vendor]; Cloak of the Honor Guard (20073, -2.39 DPS) [rep]; Blackveil Cape (11626, -3.73 DPS) [dungeon] |
| chest | Darkmantle Tunic (226825) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Leather Chestpiece (231543, +0.00 DPS) [pvp]; Timbermaw Tunic (252484, -3.23 DPS) [crafted]; Dawn Armor (252483, -16.37 DPS, sim-verified) [crafted] |
| wrist | Darkmantle Bracers (226830) | An Earnest Proposition [quest] | sim-verified (+21.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Leather Armsplints (16460, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19589, +0.00 DPS) [rep] |
| hands | Darkmantle Gloves (226850) | Just Compensation [quest] | sim-verified (+22.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Leather Handgrips (231544, +0.00 DPS) [pvp]; Theramore Gloves (271949, +0.00 DPS) [rep] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 123.2 attack_power points (29.06 DPS) | yes | Highlander's Leather Girdle (20045, -9.63 DPS, sim-verified) [rep]; Marshal's Leather Cinch (16458, -13.77 DPS) [pvp]; Might of the Timbermaw (19044, -15.64 DPS) [crafted] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 136.6 attack_power points (32.23 DPS) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Knight-Captain's Leather Legguards (23299, -7.23 DPS) [vendor]; Plaguehound Leggings (18736, -8.41 DPS, sim-verified) [dungeon] |
| feet | Shadowcraft Boots (16711) | Scholomance: Rattlegore [dungeon] | 61.5 attack_power points (14.52 DPS) | yes | Swiftwalker Boots (12553, -1.27 DPS) [dungeon]; Marshal's Leather Footguards (231546, -2.00 DPS) [pvp]; Albino Crocscale Boots (17728, -3.13 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -7.02 DPS) [dungeon]; Painweaver Band (13098, -9.02 DPS) [dungeon]; Naglering (11669, -15.87 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -3.25 DPS) [dungeon]; Painweaver Band (13098, -5.26 DPS) [dungeon]; Magni's Will (12548, -6.27 DPS) [quest] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cannonball Runner (13382, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Smolderweb's Eye (13213, -6.07 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Molten Heart of the Mountain (249470, -2.87 DPS, sim-verified) [crafted] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Shadowblade (2163, -42.34 DPS, sim-verified) [world_drop] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (149.88 DPS) | yes | Heartseeker (12783, -3.66 DPS, sim-verified) [crafted] |
| ranged | Blackcrow (12651) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, -1.20 DPS) [world_drop]; Ancient Bone Bow (18680, -3.14 DPS) [dungeon]; Bloodseeker (19107, -3.34 DPS) [quest] |

**New at 60:** head: Darkmantle Cap; neck: Mark of Fordring; shoulder: Theramore Pauldrons; back: Cape of the Black Baron; chest: Darkmantle Tunic; wrist: Darkmantle Bracers; hands: Darkmantle Gloves; waist: Assassin's Waistguard; legs: Sentinel's Leather Pants; feet: Shadowcraft Boots; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Hand of Justice; trinket2: Blackhand's Breadth; main_hand: Felstriker; off_hand: Alcor's Sunrazor; ranged: Blackcrow

No-known-source sample (15 of 1912, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

## Horde

### Band 20 (undead, 00000000000000000-0000000000000000000-035200001000000000)

Set DPS (verified): 46.5. Weights run: 7.3s. Verify run: 17.5s. 274 eligible items had no known source.

Race sweep: undead 46.5 ± 0.0, troll 45.9 ± 0.0, windshaper-skyborne 45.8 ± 0.0, orc 45.3 ± 0.0 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.780 ± 0.009, crit=0.455 ± 0.008 per rating point (14 rating = 1%, 6.373 per %), hit=0.587 ± 0.019 per rating point (10 rating = 1%, 5.867 per %), melee_haste=2.510 ± 0.296

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Hood (252504) | Leatherworking [crafted] | 14.2 attack_power points (1.12 DPS) | yes | Defender's Leather Hood (252447, -0.50 DPS, sim-verified) [crafted] |
| neck | Scout's Medallion (20442) | Warsong Outriders [rep] | 10.7 attack_power points (0.84 DPS) | yes | Erudite's Amulet (277204, -0.54 DPS, sim-verified) [quest] |
| shoulder | Serpent's Shoulders (5404) | Wailing Caverns: Lady Anacondra [dungeon] | 8.9 attack_power points (0.70 DPS) | yes | Slime-encrusted Pads (6461, -0.69 DPS, sim-verified) [dungeon] |
| back | Glowing Lizardscale Cloak (6449) | Wailing Caverns: Skum [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Brotherhood (5193, -0.14 DPS) [dungeon]; Dark Leather Cloak (2316, -0.26 DPS) [crafted]; Bristlebark Cape (14571, -0.28 DPS) [world_drop] |
| chest | Blackened Defias Armor (10399) | The Deadmines: Edwin VanCleef [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prospector's Chestpiece (14562, +0.00 DPS) [world_drop]; Trapper's Leather Armor (252491, +0.00 DPS) [crafted]; Brawler's Leather Armor (252490, -2.51 DPS, sim-verified) [crafted] |
| wrist | Forest Leather Bracers (3202) | World drop [world_drop] | 8.9 attack_power points (0.70 DPS) | yes | Bristlebark Bindings (14569, -0.12 DPS) [world_drop]; Wolf Bracers (4794, -0.14 DPS) [vendor]; Spare Part Bindings (279875, -0.28 DPS) [quest] |
| hands | Gloves of the Fang (10413) | Wailing Caverns: Druid of the Fang [dungeon] | 14.7 attack_power points (1.15 DPS) | yes | Brawler's Leather Gloves (252494, -0.28 DPS) [crafted]; Bristlebark Gloves (14572, -0.28 DPS, sim-verified) [world_drop]; Serpent Gloves (5970, -0.31 DPS) [dungeon] |
| waist | Blackened Defias Belt (10403) | The Deadmines: Captain Greenskin [dungeon] | 18.0 attack_power points (1.41 DPS) | yes | Brawler's Leather Belt (252428, -0.54 DPS) [crafted]; Murloc Scale Belt (5780, -0.84 DPS) [crafted]; Deviate Scale Belt (6468, -3.30 DPS, sim-verified) [crafted] |
| legs | Blackened Defias Leggings (10400) | The Deadmines: Defias Overseer [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Leggings of the Fang (10410, +0.00 DPS) [dungeon]; Trapper's Leather Pants (252501, +0.00 DPS) [crafted]; Brawler's Leather Pants (252500, -2.48 DPS, sim-verified) [crafted] |
| feet | Blackened Defias Boots (10402) | The Deadmines: Defias Strip Miner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Footpads of the Fang (10411, +0.00 DPS) [dungeon]; Brawler's Leather Boots (252439, +0.00 DPS) [crafted]; Feet of the Lynx (1121, -2.57 DPS, sim-verified) [world_drop] |
| finger1 | Legionnaire's Band (20429) | Warsong Outriders [rep] | 11.1 attack_power points (0.87 DPS) | yes | Bounty Hunter's Ring (5351, -0.45 DPS) [quest]; Demon Band (12054, -0.56 DPS) [world_drop]; Lavishly Jeweled Ring (1156, -0.59 DPS) [dungeon] |
| finger2 | Pyrewood Signet Ring (277210) | The Horn of Xelthos [quest] | 9.5 attack_power points (0.74 DPS) | yes | Bounty Hunter's Ring (5351, -0.24 DPS, sim-verified) [quest]; Demon Band (12054, -0.43 DPS) [world_drop]; Lavishly Jeweled Ring (1156, -0.46 DPS) [dungeon] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Blackfang (2236) | World drop [world_drop] | 228.7 attack_power points (17.96 DPS) | yes | Tail Spike (6448, -2.03 DPS) [dungeon]; Deadly Bronze Poniard (3490, -3.35 DPS) [crafted]; Goblin Screwdriver (1936, -4.05 DPS) [dungeon] |
| off_hand | Assassin's Blade (1935) | Shadowfang Keep [dungeon] | 227.5 attack_power points (17.87 DPS) | yes | Tail Spike (6448, -0.41 DPS, sim-verified) [dungeon] |
| ranged | Lil Timmy's Peashooter (13136) | World drop [world_drop] | 7.1 attack_power points (0.56 DPS) | yes | Fine Longbow (11304, -0.27 DPS, sim-verified) [vendor]; Deadly Blunderbuss (4369, -0.28 DPS) [crafted]; Light Bow (4576, -0.28 DPS) [world_drop] |

**New at 20:** head: Brawler's Leather Hood; neck: Scout's Medallion; shoulder: Serpent's Shoulders; back: Glowing Lizardscale Cloak; chest: Blackened Defias Armor; wrist: Forest Leather Bracers; hands: Gloves of the Fang; waist: Blackened Defias Belt; legs: Blackened Defias Leggings; feet: Blackened Defias Boots; finger1: Legionnaire's Band; finger2: Pyrewood Signet Ring; main_hand: Blackfang; off_hand: Assassin's Blade; ranged: Lil Timmy's Peashooter

No-known-source sample (15 of 274, see the JSON for more): 1189 Overseer's Ring; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 5255 Quilboar Tomahawk; 5748 Centaur Longbow; 5821 Darkstalker Boots; 5968 Rugged Boots; 6360 Steelscale Crushfish; 6478 Rat Stompers; 7187 VanCleef's Boots

### Band 30 (undead, 00000000000000000-0000000000000000000-035220031301000100)

Set DPS (verified): 94.1. Weights run: 8.3s. Verify run: 18.9s. 461 eligible items had no known source.

Race sweep: undead 94.1 ± 0.1, troll 93.4 ± 0.1, windshaper-skyborne 93.4 ± 0.1, orc 92.8 ± 0.1 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.672 ± 0.008, crit=0.644 ± 0.009 per rating point (14 rating = 1%, 9.017 per %), hit=0.977 ± 0.066 per rating point (10 rating = 1%, 9.771 per %), melee_haste=not significant (3.286 ± 1.035)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Helm (252512) | Leatherworking [crafted] | 16.7 attack_power points (1.86 DPS) | yes | Brawler's Leather Hood (252504, -0.43 DPS, sim-verified) [crafted]; Defender's Leather Helm (252455, -0.53 DPS) [crafted]; Humbert's Helm (4724, -0.56 DPS) [world] |
| neck | Scout's Medallion (19537) | Warsong Outriders [rep] | 13.4 attack_power points (1.49 DPS) | yes | Archmagister's Faceted Pendant (273049, -0.15 DPS) [world]; Kaleidoscope Chain (13084, -0.30 DPS) [world_drop]; River Pride Choker (13087, -1.05 DPS) [world_drop] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 23.4 attack_power points (2.61 DPS) | yes | Mantle of Thieves (2264, -0.64 DPS, sim-verified) [dungeon]; Barbaric Shoulders (5964, -1.12 DPS) [crafted]; Bristlebark Amice (14573, -1.15 DPS) [world_drop] |
| back | Hawkeye's Cloak (14593) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tigerstrike Mantle (13108, -0.15 DPS) [world_drop]; Glowing Lizardscale Cloak (6449, -0.52 DPS) [dungeon]; Swiftrunner Cape (6745, -0.52 DPS) [quest] |
| chest | Dusky Leather Armor (7374) | Leatherworking [crafted] | 23.4 attack_power points (2.61 DPS) | yes | Brawler's Leather Tunic (252508, -0.45 DPS) [crafted]; Panther Armor (6670, -0.71 DPS) [quest]; Brawler's Leather Armor (252490, -0.75 DPS) [crafted] |
| wrist | Hawkeye's Bracers (14590) | World drop [world_drop] | 14.0 attack_power points (1.56 DPS) | yes | Barbaric Bracers (18948, -0.37 DPS) [crafted]; Insignia Bracers (6410, -0.45 DPS) [world_drop]; Cultist's Armguards (270032, -0.45 DPS) [quest] |
| hands | Insignia Gloves (6408) | World drop [world_drop] | 17.0 attack_power points (1.90 DPS) | yes | Toughened Leather Gloves (4253, -0.11 DPS) [crafted]; Heavy Earthen Gloves (7359, -0.12 DPS) [crafted]; Cartilage Shapers (273054, -0.22 DPS) [world] |
| waist | Defiler's Chain Girdle (20152) (or Defiler's Leather Girdle (20191)) | The Defilers [rep] | 24.0 attack_power points (2.67 DPS) | yes | Defiler's Leather Girdle (20191, +0.00 DPS) [rep]; Skulker's Leather Belt (252520, -0.33 DPS) [crafted]; Prowler's Leather Belt (252459, -0.55 DPS) [crafted] |
| legs | Ferine Leggings (6690) | Razorfen Kraul: Agathelos the Raging [dungeon] | 26.0 attack_power points (2.90 DPS) | yes | Petrolspill Leggings (9509, -0.29 DPS) [dungeon]; Troll's Bane Leggings (13114, -0.29 DPS) [world_drop]; Brawler's Leather Legguards (252516, -0.44 DPS) [crafted] |
| feet | Feet of the Lynx (1121) | World drop [world_drop] | 16.4 attack_power points (1.83 DPS) | yes | Insignia Boots (4055, -0.33 DPS) [world_drop]; Warsong Boots (16977, -0.33 DPS) [quest]; Brawler's Leather Boots (252439, -0.34 DPS) [crafted] |
| finger1 | Legionnaire's Band (19513) | Warsong Outriders [rep] | 16.0 attack_power points (1.79 DPS) | yes | Band of the Fist (17694, -0.60 DPS) [quest]; Pyrewood Signet Ring (277210, -0.61 DPS) [quest]; Ring of Precision (1491, -0.67 DPS) [dungeon] |
| finger2 | Thunderbrow Ring (13097) | World drop [world_drop] | 13.0 attack_power points (1.45 DPS) | yes | Band of the Fist (17694, -0.26 DPS) [quest]; Pyrewood Signet Ring (277210, -0.27 DPS) [quest]; Ring of Precision (1491, -0.33 DPS) [dungeon] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Toxic Revenger (9453) | Gnomeregan: Viscous Fallout [dungeon] | sim-verified (+0.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Thornspike (6681, -0.56 DPS, sim-verified) [dungeon]; Vendetta (776, -0.72 DPS) [dungeon]; Torturing Poker (7682, -1.28 DPS) [dungeon] |
| off_hand | Claw of the Shadowmancer (2912) (or Toxic Revenger (9453)) | World drop [world_drop] | 287.4 attack_power points (32.03 DPS) | yes | - |
| ranged | Golemsight Long Gun (273029) | Excavation Site: Wetlands: Relic Guardian [dungeon] | 10.0 attack_power points (1.12 DPS) | yes | Double-barreled Shotgun (2098, -0.22 DPS) [world_drop]; Gravespike Repeater (273033, -0.23 DPS) [world]; Silver Star (3463, -0.37 DPS) [quest] |

**New at 30:** head: Brawler's Leather Helm; neck: Scout's Medallion; shoulder: Forest Tracker Epaulets; back: Hawkeye's Cloak; chest: Dusky Leather Armor; wrist: Hawkeye's Bracers; hands: Insignia Gloves; waist: Defiler's Chain Girdle; legs: Ferine Leggings; feet: Feet of the Lynx; finger1: Legionnaire's Band; finger2: Thunderbrow Ring; main_hand: Toxic Revenger; off_hand: Claw of the Shadowmancer; ranged: Golemsight Long Gun

No-known-source sample (15 of 461, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5255 Quilboar Tomahawk

### Band 40 (undead, 00000000000000000-0000000000000000000-035230031321001151)

Set DPS (verified): 161.1. Weights run: 8.5s. Verify run: 29.7s. 662 eligible items had no known source.

Race sweep: undead 161.1 ± 0.2, troll 159.4 ± 0.2, windshaper-skyborne 159.3 ± 0.2, orc 159.0 ± 0.2 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.740 ± 0.010, crit=0.982 ± 0.013 per rating point (14 rating = 1%, 13.743 per %), hit=1.654 ± 0.100 per rating point (10 rating = 1%, 16.543 per %), melee_haste=not significant (5.844 ± 1.715)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | White Bandit Mask (10008) | Tailoring [crafted] | 30.1 attack_power points (3.64 DPS) | yes | Hawkeye's Helm (14591, -0.84 DPS) [world_drop]; Warden's Wizard Hat (14604, -0.91 DPS) [world_drop]; Nightscape Headband (8176, -1.12 DPS) [crafted] |
| neck | Scout's Medallion (19536) | Warsong Outriders [rep] | 19.1 attack_power points (2.31 DPS) | yes | Zealous Shadowshard Pendant (17772, -0.79 DPS, sim-verified) [quest]; Archmagister's Faceted Pendant (273049, -0.86 DPS) [world]; Ethereal Talisman (4430, -0.87 DPS) [quest] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 24.1 attack_power points (2.91 DPS) | yes | Flintrock Shoulders (7755, -0.21 DPS) [dungeon]; Nightscape Shoulders (8192, -0.60 DPS) [crafted]; Mantle of Thieves (2264, -0.81 DPS) [dungeon] |
| back | Hawkeye's Cloak (14593) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Imperial Cloak (6432, -0.15 DPS) [dungeon]; Parachute Cloak (10518, -0.15 DPS) [crafted]; Tigerstrike Mantle (13108, -0.15 DPS) [world_drop] |
| chest | Quillward Harness (10583) | Razorfen Downs [dungeon] | 41.1 attack_power points (4.95 DPS) | yes | Wolffear Harness (13110, -1.22 DPS, sim-verified) [world_drop]; Nightscape Tunic (8175, -1.80 DPS) [crafted]; Dusky Leather Armor (7374, -2.01 DPS) [crafted] |
| wrist | Branded Leather Bracers (19508) | Scarlet Monastery: High Inquisitor Fairbanks [dungeon] | 20.0 attack_power points (2.41 DPS) | yes | Imperial Leather Bracers (4061, -0.73 DPS) [dungeon]; Dusky Bracers (7378, -0.73 DPS) [crafted]; Hawkeye's Bracers (14590, -0.84 DPS, sim-verified) [world_drop] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Imperial Leather Gloves (4063, +0.00 DPS) [dungeon]; Prowler's Leather Gloves (252524, +0.00 DPS) [crafted]; Skulker's Leather Gloves (252525, -3.74 DPS, sim-verified) [crafted] |
| waist | Defiler's Leather Girdle (20192) | The Defilers [rep] | 30.0 attack_power points (3.62 DPS) | yes | Ogron's Sash (13117, -0.64 DPS) [world_drop]; Defiler's Chain Girdle (20152, -0.72 DPS) [rep]; Skulker's Leather Belt (252520, -1.01 DPS) [crafted] |
| legs | Basilisk Hide Pants (1718) | World drop [world_drop] | 36.5 attack_power points (4.41 DPS) | yes | Triprunner Dungarees (9624, -0.27 DPS) [quest]; Ferine Leggings (6690, -1.27 DPS) [dungeon]; Hawkeye's Breeches (14595, -1.47 DPS) [world_drop] |
| feet | Skulker's Leather Shoes (252531) | Leatherworking [crafted] | 26.1 attack_power points (3.15 DPS) | yes | Imperial Leather Boots (6431, -0.24 DPS) [dungeon]; Prowler's Leather Shoes (252465, -0.36 DPS) [crafted]; Excelsior Boots (4109, -0.42 DPS) [quest] |
| finger1 | Legionnaire's Band (19512) | Warsong Outriders [rep] | 21.9 attack_power points (2.64 DPS) | yes | Assault Band (13095, -0.23 DPS) [world_drop]; Ring of the Underwood (2951, -0.30 DPS) [world_drop]; Falcon's Hook (7552, -0.39 DPS) [dungeon] |
| finger2 | Mark of Kern (2262) (or Assault Band (13095)) | Scarlet Monastery [dungeon] | 20.0 attack_power points (2.41 DPS) | yes | Assault Band (13095, +0.00 DPS) [world_drop]; Ring of the Underwood (2951, -0.07 DPS) [world_drop]; Falcon's Hook (7552, -0.16 DPS) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| trinket2 | - | - |  |  |  |
| main_hand | Gut Ripper (2164) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Ziggler (8006, -12.53 DPS) [world_drop]; Toxic Revenger (9453, -12.54 DPS, sim-verified) [dungeon]; Tok'kar's Murloc Shanker (9680, -13.75 DPS) [quest] |
| off_hand | Coldrage Dagger (10761) | Razorfen Downs: Amnennar the Coldbringer [dungeon] | 406.0 attack_power points (48.98 DPS) | yes | The Ziggler (8006, -2.35 DPS, sim-verified) [world_drop] |
| ranged | The Silencer (13138) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Swiftwind (13038, -0.22 DPS) [world_drop]; Monolithic Bow (9426, -0.34 DPS) [dungeon]; Master Hunter's Rifle (17687, -0.37 DPS) [quest] |

**New at 40:** head: White Bandit Mask; neck: Scout's Medallion; chest: Quillward Harness; wrist: Branded Leather Bracers; hands: Gloves of Holy Might; waist: Defiler's Leather Girdle; legs: Basilisk Hide Pants; feet: Skulker's Leather Shoes; finger1: Legionnaire's Band; finger2: Mark of Kern; trinket1: Ankh of Life; main_hand: Gut Ripper; off_hand: Coldrage Dagger; ranged: The Silencer

No-known-source sample (15 of 662, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 5000 Coral Band

### Band 50 (undead, 00530200000000000-0000000000000000000-035230031321001151)

Set DPS (verified): 249.7. Weights run: 8.8s. Verify run: 30.4s. 851 eligible items had no known source.

Race sweep: undead 249.7 ± 0.2, windshaper-skyborne 247.0 ± 0.2, troll 246.8 ± 0.2, orc 246.1 ± 0.2 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.593 ± 0.009, crit=1.088 ± 0.014 per rating point (14 rating = 1%, 15.236 per %), hit=1.956 ± 0.104 per rating point (10 rating = 1%, 19.563 per %), melee_haste=not significant (5.353 ± 1.665)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Ebon Mask (19984) | The Azure Key [quest] | 51.2 attack_power points (7.75 DPS) | yes | Blood Guard's Leather Headband (220851, -0.07 DPS) [vendor]; Embrace of the Lycan (9479, -1.50 DPS, sim-verified) [dungeon]; White Bandit Mask (10008, -3.43 DPS) [crafted] |
| neck | Skibi's Pendant (13089) | World drop [world_drop] | 25.7 attack_power points (3.89 DPS) | yes | Woven Ivy Necklace (19159, -0.81 DPS) [quest]; Scout's Medallion (19535, -1.00 DPS) [rep] |
| shoulder | Skulker's Leather Shoulder (252535) | Leatherworking [crafted] | 26.5 attack_power points (4.01 DPS) | yes | Blood Guard's Leather Shoulders (220853, +0.00 DPS) [vendor]; Failed Flying Experiment (9647, -0.09 DPS) [quest]; Prowler's Leather Shoulders (252534, -0.18 DPS) [crafted] |
| back | Blackveil Cape (11626) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blisterbane Wrap (12552, -0.67 DPS) [dungeon]; Dark Phantom Cape (13122, -0.67 DPS) [world_drop]; Duskbat Drape (19982, -0.91 DPS) [quest] |
| chest | Stone Guard's Leather Armor (220855) | PvP rank 6 · Stone Guard · Horde [vendor] | 52.8 attack_power points (7.98 DPS) | yes | Warbear Harness (15064, -1.73 DPS, sim-verified) [crafted]; Blazewind Breastplate (11193, -1.99 DPS) [quest]; Quillward Harness (10583, -2.20 DPS) [dungeon] |
| wrist | Deepfury Bracers (13120) | World drop [world_drop] | 27.9 attack_power points (4.22 DPS) | yes | Skulker's Leather Bracers (252540, -0.93 DPS, sim-verified) [crafted]; Pridelord Bands (14672, -1.05 DPS) [world_drop]; Prowler's Leather Bracers (252539, -1.17 DPS) [crafted] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Serpentskin Gloves (8260, +0.00 DPS) [world_drop]; Skulker's Leather Gauntlets (252548, +0.00 DPS) [crafted]; First Sergeant's Leather Gauntlets (220857, -3.21 DPS, sim-verified) [vendor] |
| waist | Girdle of Beastial Fury (11686) | Blackrock Depths: Eviscerator [dungeon] | 38.0 attack_power points (5.74 DPS) | yes | Defiler's Leather Girdle (20193, -0.42 DPS) [rep]; Skulker's Leather Waistguard (252474, -0.56 DPS) [crafted]; Prowler's Leather Waistguard (252473, -0.74 DPS) [crafted] |
| legs | Stone Guard's Leather Pants (220859) | PvP rank 6 · Stone Guard · Horde [vendor] | 52.8 attack_power points (7.98 DPS) | yes | Serpentskin Leggings (8262, -2.49 DPS, sim-verified) [world_drop]; Basilisk Hide Pants (1718, -2.92 DPS) [world_drop]; Triprunner Dungarees (9624, -3.19 DPS) [quest] |
| feet | Albino Crocscale Boots (17728) | Maraudon: Rotgrip [dungeon] | 31.9 attack_power points (4.82 DPS) | yes | Skulker's Leather Boots (252469, -0.02 DPS) [crafted]; Prowler's Leather Boots (252468, -0.20 DPS) [crafted]; Shadefiend Boots (11675, -0.66 DPS) [dungeon] |
| finger1 | Blackstone Ring (17713) | Maraudon: Princess Theradras [dungeon] | 39.6 attack_power points (5.98 DPS) | yes | White Bone Band (11862, -2.35 DPS) [quest]; Masons Fraternity Ring (9533, -2.61 DPS) [quest]; Mark of Kern (2262, -2.96 DPS) [dungeon] |
| finger2 | Legionnaire's Band (19511) | Warsong Outriders [rep] | 24.3 attack_power points (3.68 DPS) | yes | White Bone Band (11862, -0.05 DPS) [quest]; Masons Fraternity Ring (9533, -0.31 DPS) [quest]; Mark of Kern (2262, -0.66 DPS) [dungeon] |
| trinket1 | Molten Heart of the Mountain (249470) | Enchanting [crafted] | sim-verified (+3.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -1.52 DPS) [crafted] |
| main_hand | Shadowblade (2163) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Barman Shanker (12791, -3.03 DPS, sim-verified) [dungeon]; Lifeforce Dirk (10750, -10.41 DPS) [quest]; Hookfang Shanker (11635, -10.88 DPS) [dungeon] |
| off_hand | Julie's Dagger (6660) | World drop [world_drop] | 511.5 attack_power points (77.33 DPS) | yes | Lifeforce Dirk (10750, +0.00 DPS) [quest] |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Stinging Bow (10624, -0.27 DPS) [dungeon]; Skull Splitting Crossbow (13039, -0.27 DPS) [world_drop]; Houndmaster's Rifle (11629, -0.30 DPS) [dungeon] |

**New at 50:** head: Ebon Mask; neck: Skibi's Pendant; shoulder: Skulker's Leather Shoulder; back: Blackveil Cape; chest: Stone Guard's Leather Armor; wrist: Deepfury Bracers; waist: Girdle of Beastial Fury; legs: Stone Guard's Leather Pants; feet: Albino Crocscale Boots; finger1: Blackstone Ring; finger2: Legionnaire's Band; trinket1: Molten Heart of the Mountain; trinket2: Rune of the Guard Captain; main_hand: Shadowblade; off_hand: Julie's Dagger; ranged: Precisely Calibrated Boomstick

No-known-source sample (15 of 851, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

### Band 60 (undead, 00530201100000000-3200030000000000000-035230031321001151)

Set DPS (verified): 429.1. Weights run: 9.1s. Verify run: 84.8s. 1915 eligible items had no known source.

Race sweep: undead 429.1 ± 0.3, windshaper-skyborne 424.2 ± 0.3, orc 423.6 ± 0.3, troll 423.3 ± 0.3 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=2.001 ± 0.017, crit=2.176 ± 0.030 per rating point (14 rating = 1%, 30.469 per %), hit=2.775 ± 0.148 per rating point (10 rating = 1%, 27.750 per %), melee_haste=not significant (7.575 ± 2.440)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Champion's Leather Helm (227057, +0.00 DPS) [pvp]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp]; Mask of the Unforgiven (13404, -5.82 DPS, sim-verified) [dungeon] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 56.5 attack_power points (8.52 DPS) | yes | Pendant of Celerity (22340, -1.32 DPS) [dungeon]; Beads of Ogre Might (22150, -2.25 DPS, sim-verified) [quest]; Star of Mystaria (12103, -3.08 DPS) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | 84.5 attack_power points (12.75 DPS) | yes | Defiler's Leather Shoulders (20194, +0.00 DPS) [rep]; Champion's Leather Shoulders (227056, -0.64 DPS) [pvp]; Warlord's Leather Spaulders (231551, -2.22 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deathguard's Cloak (20068, -0.91 DPS) [rep]; Howler's Furs (272414, -1.44 DPS, sim-verified) [vendor]; Blackveil Cape (11626, -2.42 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 132.2 attack_power points (19.96 DPS) | yes | Warlord's Leather Breastplate (231549, -3.32 DPS) [pvp]; Darkmantle Tunic (226825, -4.50 DPS, sim-verified) [quest]; Timbermaw Tunic (252484, -4.95 DPS) [crafted] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 49.0 attack_power points (7.40 DPS) | yes | General's Leather Armsplints (16559, -0.15 DPS) [pvp]; Deepfury Bracers (13120, -2.26 DPS) [world_drop]; Blackmist Armguards (12966, -2.45 DPS) [dungeon] |
| hands | Devilsaur Gauntlets (15063) | Leatherworking [crafted] | sim-verified (+6.6 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Leather Mitts (231555, +0.00 DPS) [pvp]; Raider Gloves (272100, -0.37 DPS) [vendor] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 97.5 attack_power points (14.72 DPS) | yes | Defiler's Leather Girdle (20190, -4.76 DPS, sim-verified) [rep]; General's Leather Girdle (16557, -6.27 DPS) [pvp] |
| legs | Devilsaur Leggings (15062) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Leather Legguards (227059, +0.00 DPS) [pvp]; General's Leather Legguards (231554, +0.00 DPS) [pvp]; Outrider's Leather Pants (22740, -8.46 DPS, sim-verified) [rep] |
| feet | Swiftwalker Boots (12553) | Blackrock Depths: Princess Moira Bronzebeard  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shadowcraft Boots (16711, +0.00 DPS) [dungeon]; General's Leather Treads (231552, -0.45 DPS) [pvp]; Albino Crocscale Boots (17728, -1.06 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -3.69 DPS) [dungeon]; Painweaver Band (13098, -4.49 DPS) [dungeon]; Naglering (11669, -9.46 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -1.21 DPS) [dungeon]; Painweaver Band (13098, -2.01 DPS) [dungeon]; Legionnaire's Band (19510, -3.28 DPS) [rep] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Hand of Justice (11815, -2.44 DPS, sim-verified) [dungeon] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hand of Justice (11815, +0.00 DPS) [dungeon]; Smolderweb's Eye (13213, -0.86 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -1.28 DPS) [crafted] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; Glacial Blade (19099, -17.43 DPS, sim-verified) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (95.91 DPS) | yes | Heartseeker (12783, -6.22 DPS, sim-verified) [crafted] |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ancient Bone Bow (18680, -1.09 DPS) [dungeon]; Bloodseeker (19107, -1.09 DPS) [quest]; Blackcrow (12651, -1.78 DPS, sim-verified) [dungeon] |

**New at 60:** head: Darkmantle Cap; neck: Mark of Fordring; shoulder: Darkspear Pauldrons; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Forest Stalker's Bracers; hands: Devilsaur Gauntlets; waist: Assassin's Waistguard; legs: Devilsaur Leggings; feet: Swiftwalker Boots; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Blackhand's Breadth; main_hand: Felstriker; off_hand: Alcor's Sunrazor

No-known-source sample (15 of 1915, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

### Band 60, raid preset (undead, 00530201100000000-3200030000000000000-035230031321001151)

Set DPS (verified): 935.3. Weights run: 10.0s. Verify run: 101.5s. 1915 eligible items had no known source.

Race sweep: undead 935.3 ± 0.6, orc 930.2 ± 0.6, windshaper-skyborne 930.0 ± 0.6, troll 928.1 ± 0.6 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.100 ± 0.001, agility=2.413 ± 0.019, crit=2.553 ± 0.031 per rating point (14 rating = 1%, 35.744 per %), hit=3.625 ± 0.201 per rating point (10 rating = 1%, 36.252 per %), melee_haste=15.216 ± 2.775

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Champion's Leather Helm (227057, +0.00 DPS) [pvp]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp]; Mask of the Unforgiven (13404, -25.16 DPS, sim-verified) [dungeon] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 61.7 attack_power points (14.56 DPS) | yes | Beads of Ogre Might (22150, -0.35 DPS) [quest]; Star of Mystaria (12103, -3.45 DPS) [dungeon]; Pendant of Celerity (22340, -5.60 DPS, sim-verified) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | 100.9 attack_power points (23.80 DPS) | yes | Champion's Leather Shoulders (227056, -1.63 DPS) [pvp]; Warlord's Leather Spaulders (231551, -3.29 DPS) [pvp]; Truestrike Shoulders (12927, -5.89 DPS, sim-verified) [dungeon] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deathguard's Cloak (20068, -2.39 DPS) [rep]; Howler's Furs (272414, -2.82 DPS, sim-verified) [vendor]; Blackveil Cape (11626, -3.73 DPS) [dungeon] |
| chest | Darkmantle Tunic (226825) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Leather Breastplate (231549, +0.00 DPS) [pvp]; Timbermaw Tunic (252484, -3.23 DPS) [crafted]; Dawn Armor (252483, -18.00 DPS, sim-verified) [crafted] |
| wrist | Darkmantle Bracers (226830) | An Earnest Proposition [quest] | sim-verified (+18.6 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Leather Armsplints (16559, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19589, +0.00 DPS) [rep] |
| hands | Darkmantle Gloves (226850) | Just Compensation [quest] | sim-verified (+19.6 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Leather Mitts (231555, +0.00 DPS) [pvp]; Raider Gloves (272100, +0.00 DPS) [vendor] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 123.2 attack_power points (29.06 DPS) | yes | General's Leather Girdle (16557, -13.77 DPS) [pvp]; Might of the Timbermaw (19044, -15.64 DPS) [crafted]; Defiler's Leather Girdle (20190, -17.41 DPS, sim-verified) [rep] |
| legs | Outrider's Leather Pants (22740) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Leather Legguards (227059, +0.00 DPS) [pvp]; General's Leather Legguards (231554, +0.00 DPS) [pvp]; Plaguehound Leggings (18736, -2.81 DPS, sim-verified) [dungeon] |
| feet | Shadowcraft Boots (16711) | Scholomance: Rattlegore [dungeon] | 61.5 attack_power points (14.52 DPS) | yes | Swiftwalker Boots (12553, -1.27 DPS) [dungeon]; General's Leather Treads (231552, -2.00 DPS) [pvp]; Albino Crocscale Boots (17728, -3.13 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -7.02 DPS) [dungeon]; Painweaver Band (13098, -9.02 DPS) [dungeon]; Naglering (11669, -20.93 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -3.25 DPS) [dungeon]; Painweaver Band (13098, -5.26 DPS) [dungeon]; Legionnaire's Band (19510, -7.15 DPS) [rep] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Rune of the Guard Captain (19120, -6.05 DPS, sim-verified) [quest] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; Glacial Blade (19099, -36.60 DPS, sim-verified) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (149.88 DPS) | yes | Heartseeker (12783, +0.00 DPS) [crafted] |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackcrow (12651, +0.00 DPS) [dungeon]; Ancient Bone Bow (18680, -1.94 DPS) [dungeon]; Bloodseeker (19107, -2.14 DPS) [quest] |

**New at 60:** head: Darkmantle Cap; neck: Mark of Fordring; shoulder: Darkspear Pauldrons; back: Cape of the Black Baron; chest: Darkmantle Tunic; wrist: Darkmantle Bracers; hands: Darkmantle Gloves; waist: Assassin's Waistguard; legs: Outrider's Leather Pants; feet: Shadowcraft Boots; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Hand of Justice; trinket2: Blackhand's Breadth; main_hand: Felstriker; off_hand: Alcor's Sunrazor

No-known-source sample (15 of 1915, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

