# Leveling BiS: Combat

Prototype output of `sim/cmd/leveling-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 20 (gnome, 00000000000000000-3113030000000000000-000000000000000000)

Set DPS (verified): 46.4. Weights run: 6.2s. Verify run: 16.8s. 276 eligible items had no known source.

Race sweep: night-elf 46.9 ± 0.0, gnome 46.4 ± 0.0, high-order-skyborne 46.3 ± 0.0, human 46.3 ± 0.0, dwarf 45.9 ± 0.0 (dps); night-elf beats the guide race gnome by 0.5 (1.10%) ± 0.1, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.770 ± 0.009, crit=0.461 ± 0.008 per rating point (14 rating = 1%, 6.450 per %), hit=0.592 ± 0.013 per rating point (10 rating = 1%, 5.917 per %), melee_haste=3.347 ± 0.298

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Hood (252504) | Leatherworking [crafted] | 14.2 attack_power points (1.07 DPS) | yes | Defender's Leather Hood (252447, -0.45 DPS, sim-verified) [crafted] |
| neck | Sentinel's Medallion (20444) | Silverwing Sentinels [rep] | 10.6 attack_power points (0.80 DPS) | yes | Erudite's Amulet (277204, -0.52 DPS, sim-verified) [quest]; Tarnished Locket (279870, -1.03 DPS) [quest] |
| shoulder | Serpent's Shoulders (5404) | Wailing Caverns: Lady Anacondra [dungeon] | 8.8 attack_power points (0.67 DPS) | yes | Slime-encrusted Pads (6461, -0.65 DPS, sim-verified) [dungeon] |
| back | Glowing Lizardscale Cloak (6449) | Wailing Caverns: Skum [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Brotherhood (5193, -0.13 DPS) [dungeon]; Dark Leather Cloak (2316, -0.25 DPS) [crafted]; Bristlebark Cape (14571, -0.27 DPS) [world_drop] |
| chest | Tunic of Westfall (2041) | The Defias Brotherhood [quest] | 19.5 attack_power points (1.47 DPS) | yes | Brawler's Leather Armor (252490, -0.16 DPS) [crafted]; Prospector's Chestpiece (14562, -0.52 DPS) [world_drop]; Trapper's Leather Armor (252491, -0.53 DPS) [crafted] |
| wrist | Forest Leather Bracers (3202) | World drop [world_drop] | 8.8 attack_power points (0.67 DPS) | yes | Bravo's Armbands (270015, -0.04 DPS) [quest]; Bristlebark Bindings (14569, -0.12 DPS) [world_drop]; Wolf Bracers (4794, -0.13 DPS) [vendor] |
| hands | Blackened Defias Gloves (10401) | The Deadmines: Defias Overseer [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bristlebark Gloves (14572, +0.00 DPS) [world_drop]; Brawler's Leather Gloves (252494, +0.00 DPS) [crafted]; Gloves of the Fang (10413, -2.61 DPS, sim-verified) [dungeon] |
| waist | Blackened Defias Belt (10403) | The Deadmines: Captain Greenskin [dungeon] | 18.0 attack_power points (1.36 DPS) | yes | Brawler's Leather Belt (252428, -0.52 DPS) [crafted]; Murloc Scale Belt (5780, -0.81 DPS) [crafted]; Deviate Scale Belt (6468, -3.71 DPS, sim-verified) [crafted] |
| legs | Blackened Defias Leggings (10400) | The Deadmines: Defias Overseer [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Leggings of the Fang (10410, +0.00 DPS) [dungeon]; Trapper's Leather Pants (252501, +0.00 DPS) [crafted]; Brawler's Leather Pants (252500, -2.87 DPS, sim-verified) [crafted] |
| feet | Blackened Defias Boots (10402) | The Deadmines: Defias Strip Miner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Footpads of the Fang (10411, +0.00 DPS) [dungeon]; Brawler's Leather Boots (252439, +0.00 DPS) [crafted]; Feet of the Lynx (1121, -2.77 DPS, sim-verified) [world_drop] |
| finger1 | Protector's Band (20439) | Silverwing Sentinels [rep] | 11.1 attack_power points (0.84 DPS) | yes | Demon Band (12054, -0.53 DPS) [world_drop]; Lavishly Jeweled Ring (1156, -0.57 DPS) [dungeon]; Ring of the Moon (12052, -0.76 DPS) [world_drop] |
| finger2 | Pyrewood Signet Ring (277210) | The Horn of Xelthos [quest] | 9.4 attack_power points (0.71 DPS) | yes | Lavishly Jeweled Ring (1156, -0.45 DPS) [dungeon]; Demon Band (12054, -0.55 DPS, sim-verified) [world_drop]; Ring of the Moon (12052, -0.64 DPS) [world_drop] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Blackfang (2236) | World drop [world_drop] | 228.7 attack_power points (17.25 DPS) | yes | Tail Spike (6448, -1.95 DPS) [dungeon]; Deadly Bronze Poniard (3490, -3.22 DPS) [crafted]; Goblin Screwdriver (1936, -3.89 DPS) [dungeon] |
| off_hand | Assassin's Blade (1935) | Shadowfang Keep [dungeon] | 227.4 attack_power points (17.16 DPS) | yes | Tail Spike (6448, -0.52 DPS, sim-verified) [dungeon] |
| ranged | Lil Timmy's Peashooter (13136) | World drop [world_drop] | 7.1 attack_power points (0.53 DPS) | yes | Fine Longbow (11304, -0.22 DPS, sim-verified) [vendor]; Deadly Blunderbuss (4369, -0.27 DPS) [crafted]; Light Bow (4576, -0.27 DPS) [world_drop] |

**New at 20:** head: Brawler's Leather Hood; neck: Sentinel's Medallion; shoulder: Serpent's Shoulders; back: Glowing Lizardscale Cloak; chest: Tunic of Westfall; wrist: Forest Leather Bracers; hands: Blackened Defias Gloves; waist: Blackened Defias Belt; legs: Blackened Defias Leggings; feet: Blackened Defias Boots; finger1: Protector's Band; finger2: Pyrewood Signet Ring; main_hand: Blackfang; off_hand: Assassin's Blade; ranged: Lil Timmy's Peashooter

No-known-source sample (15 of 276, see the JSON for more): 1189 Overseer's Ring; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5255 Quilboar Tomahawk; 5748 Centaur Longbow; 5821 Darkstalker Boots; 5968 Rugged Boots; 6360 Steelscale Crushfish

### Band 30 (gnome, 00000000000000000-3153030000012300000-000000000000000000)

Set DPS (verified): 76.8. Weights run: 6.6s. Verify run: 12.2s. 461 eligible items had no known source.

Race sweep: night-elf 77.5 ± 0.1, gnome 76.8 ± 0.1, human 76.8 ± 0.1, high-order-skyborne 76.6 ± 0.1, dwarf 76.3 ± 0.1 (dps); night-elf beats the guide race gnome by 0.7 (0.91%) ± 0.1, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.648 ± 0.010, crit=0.633 ± 0.012 per rating point (14 rating = 1%, 8.864 per %), hit=0.886 ± 0.041 per rating point (10 rating = 1%, 8.858 per %), melee_haste=4.807 ± 0.541

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Helm (252512) | Leatherworking [crafted] | 16.5 attack_power points (1.44 DPS) | yes | Brawler's Leather Hood (252504, -0.30 DPS, sim-verified) [crafted]; Defender's Leather Helm (252455, -0.39 DPS) [crafted]; Humbert's Helm (4724, -0.43 DPS) [world] |
| neck | Sentinel's Medallion (19541) | Silverwing Sentinels [rep] | 13.2 attack_power points (1.16 DPS) | yes | Archmagister's Faceted Pendant (273049, -0.10 DPS) [world]; Kaleidoscope Chain (13084, -0.23 DPS) [world_drop]; River Pride Choker (13087, -0.81 DPS) [world_drop] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 23.1 attack_power points (2.03 DPS) | yes | Mantle of Thieves (2264, -0.59 DPS, sim-verified) [dungeon]; Barbaric Shoulders (5964, -0.87 DPS) [crafted]; Bristlebark Amice (14573, -0.90 DPS) [world_drop] |
| back | Hawkeye's Cloak (14593) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tigerstrike Mantle (13108, -0.12 DPS) [world_drop]; Sergeant Major's Cape (16315, -0.35 DPS) [pvp]; Wolfmaster Cape (6314, -0.40 DPS) [dungeon] |
| chest | Dusky Leather Armor (7374) | Leatherworking [crafted] | 23.1 attack_power points (2.02 DPS) | yes | Brawler's Leather Tunic (252508, -0.36 DPS, sim-verified) [crafted]; Tunic of Westfall (2041, -0.43 DPS) [quest]; Brawler's Leather Armor (252490, -0.57 DPS) [crafted] |
| wrist | Hawkeye's Bracers (14590) | World drop [world_drop] | 13.9 attack_power points (1.22 DPS) | yes | Barbaric Bracers (18948, -0.30 DPS, sim-verified) [crafted]; Cultist's Armguards (270032, -0.34 DPS) [quest]; Insignia Bracers (6410, -0.35 DPS) [world_drop] |
| hands | Insignia Gloves (6408) | World drop [world_drop] | 16.9 attack_power points (1.48 DPS) | yes | Heavy Earthen Gloves (7359, -0.08 DPS) [crafted]; Toughened Leather Gloves (4253, -0.09 DPS) [crafted]; Wolfclaw Gloves (1978, -0.18 DPS) [dungeon] |
| waist | Highlander's Chain Girdle (20090) (or Highlander's Leather Girdle (20117)) | The League of Arathor [rep] | 24.0 attack_power points (2.10 DPS) | yes | Highlander's Leather Girdle (20117, +0.00 DPS) [rep]; Skulker's Leather Belt (252520, -0.28 DPS) [crafted]; Prowler's Leather Belt (252459, -0.45 DPS) [crafted] |
| legs | Ferine Leggings (6690) | Razorfen Kraul: Agathelos the Raging [dungeon] | 26.0 attack_power points (2.28 DPS) | yes | Petrolspill Leggings (9509, -0.26 DPS) [dungeon]; Troll's Bane Leggings (13114, -0.26 DPS) [world_drop]; Brawler's Leather Legguards (252516, -0.37 DPS) [crafted] |
| feet | Feet of the Lynx (1121) | World drop [world_drop] | 16.2 attack_power points (1.42 DPS) | yes | Brawler's Leather Boots (252439, -0.26 DPS) [crafted]; Insignia Boots (4055, -0.26 DPS) [world_drop]; Disjointed Shoes (277226, -0.37 DPS) [quest] |
| finger1 | Protector's Band (19517) | Silverwing Sentinels [rep] | 15.9 attack_power points (1.39 DPS) | yes | Pyrewood Signet Ring (277210, -0.50 DPS) [quest]; Ring of Precision (1491, -0.53 DPS) [dungeon]; Theramore Signet (271911, -0.60 DPS) [rep] |
| finger2 | Thunderbrow Ring (13097) | World drop [world_drop] | 12.9 attack_power points (1.14 DPS) | yes | Pyrewood Signet Ring (277210, -0.25 DPS) [quest]; Ring of Precision (1491, -0.27 DPS) [dungeon]; Theramore Signet (271911, -0.35 DPS) [rep] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Toxic Revenger (9453) | Gnomeregan: Viscous Fallout [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Thornspike (6681, +0.00 DPS) [dungeon]; Vendetta (776, -0.58 DPS) [dungeon]; Torturing Poker (7682, -1.01 DPS) [dungeon] |
| off_hand | Claw of the Shadowmancer (2912) (or Toxic Revenger (9453)) | World drop [world_drop] | 287.4 attack_power points (25.20 DPS) | yes | - |
| ranged | Golemsight Long Gun (273029) | Excavation Site: Wetlands: Relic Guardian [dungeon] | 9.9 attack_power points (0.87 DPS) | yes | Gravespike Repeater (273033, -0.17 DPS) [world]; Double-barreled Shotgun (2098, -0.17 DPS) [world_drop]; Silver Star (3463, -0.29 DPS) [quest] |

**New at 30:** head: Brawler's Leather Helm; neck: Sentinel's Medallion; shoulder: Forest Tracker Epaulets; back: Hawkeye's Cloak; chest: Dusky Leather Armor; wrist: Hawkeye's Bracers; hands: Insignia Gloves; waist: Highlander's Chain Girdle; legs: Ferine Leggings; feet: Feet of the Lynx; finger1: Protector's Band; finger2: Thunderbrow Ring; main_hand: Toxic Revenger; off_hand: Claw of the Shadowmancer; ranged: Golemsight Long Gun

No-known-source sample (15 of 461, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 40 (gnome, 00000000000000000-3153030000012321511-000000000000000000)

Set DPS (verified): 141.5. Weights run: 7.1s. Verify run: 27.6s. 664 eligible items had no known source.

Race sweep: night-elf 142.3 ± 0.1, gnome 141.5 ± 0.1, human 141.0 ± 0.1, high-order-skyborne 140.9 ± 0.1, dwarf 140.2 ± 0.1 (dps); night-elf beats the guide race gnome by 0.9 (0.61%) ± 0.2, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.708 ± 0.013, crit=0.943 ± 0.017 per rating point (14 rating = 1%, 13.204 per %), hit=1.326 ± 0.063 per rating point (10 rating = 1%, 13.262 per %), melee_haste=6.809 ± 0.775

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | White Bandit Mask (10008) | Tailoring [crafted] | 29.8 attack_power points (3.06 DPS) | yes | Hawkeye's Helm (14591, -0.73 DPS, sim-verified) [world_drop]; Warden's Wizard Hat (14604, -0.78 DPS) [world_drop]; Nightscape Headband (8176, -0.95 DPS) [crafted] |
| neck | Sentinel's Medallion (19540) | Silverwing Sentinels [rep] | 18.8 attack_power points (1.93 DPS) | yes | Zealous Shadowshard Pendant (17772, -0.49 DPS) [quest]; Archmagister's Faceted Pendant (273049, -0.70 DPS) [world]; Kaleidoscope Chain (13084, -0.82 DPS) [world_drop] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 23.8 attack_power points (2.44 DPS) | yes | Flintrock Shoulders (7755, -0.18 DPS) [dungeon]; Nightscape Shoulders (8192, -0.51 DPS) [crafted]; Mantle of Thieves (2264, -0.69 DPS) [dungeon] |
| back | Sergeant Major's Cape (16336) | PvP rank 5 · Sergeant Major · Alliance [pvp] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hawkeye's Cloak (14593, -0.13 DPS) [world_drop]; Imperial Cloak (6432, -0.27 DPS) [dungeon]; Parachute Cloak (10518, -0.27 DPS) [crafted] |
| chest | Quillward Harness (10583) | Razorfen Downs [dungeon] | 40.5 attack_power points (4.15 DPS) | yes | Wolffear Harness (13110, -1.18 DPS, sim-verified) [world_drop]; Nightscape Tunic (8175, -1.52 DPS) [crafted]; Dusky Leather Armor (7374, -1.70 DPS) [crafted] |
| wrist | Branded Leather Bracers (19508) | Scarlet Monastery: High Inquisitor Fairbanks [dungeon] | 20.0 attack_power points (2.05 DPS) | yes | Hawkeye's Bracers (14590, -0.61 DPS, sim-verified) [world_drop]; Imperial Leather Bracers (4061, -0.65 DPS) [dungeon]; Dusky Bracers (7378, -0.65 DPS) [crafted] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Imperial Leather Gloves (4063, +0.00 DPS) [dungeon]; Prowler's Leather Gloves (252524, +0.00 DPS) [crafted]; Skulker's Leather Gloves (252525, -3.84 DPS, sim-verified) [crafted] |
| waist | Highlander's Leather Girdle (20116) | The League of Arathor [rep] | 30.0 attack_power points (3.08 DPS) | yes | Highlander's Chain Girdle (20090, -0.62 DPS) [rep]; Ogron's Sash (13117, -0.62 DPS, sim-verified) [world_drop]; Skulker's Leather Belt (252520, -0.89 DPS) [crafted] |
| legs | Basilisk Hide Pants (1718) | World drop [world_drop] | 35.9 attack_power points (3.68 DPS) | yes | Triprunner Dungarees (9624, -0.22 DPS) [quest]; Ferine Leggings (6690, -1.01 DPS) [dungeon]; Hawkeye's Breeches (14595, -1.23 DPS) [world_drop] |
| feet | Skulker's Leather Shoes (252531) | Leatherworking [crafted] | 25.8 attack_power points (2.65 DPS) | yes | Imperial Leather Boots (6431, -0.21 DPS) [dungeon]; Prowler's Leather Shoes (252465, -0.29 DPS) [crafted]; Excelsior Boots (4109, -0.35 DPS) [quest] |
| finger1 | Protector's Band (19515) | Silverwing Sentinels [rep] | 21.7 attack_power points (2.23 DPS) | yes | Assault Band (13095, -0.17 DPS) [world_drop]; Ring of the Underwood (2951, -0.27 DPS) [world_drop]; Falcon's Hook (7552, -0.34 DPS) [dungeon] |
| finger2 | Mark of Kern (2262) (or Assault Band (13095)) | Scarlet Monastery [dungeon] | 20.0 attack_power points (2.05 DPS) | yes | Assault Band (13095, +0.00 DPS) [world_drop]; Ring of the Underwood (2951, -0.09 DPS) [world_drop]; Falcon's Hook (7552, -0.17 DPS) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| trinket2 | - | - |  |  |  |
| main_hand | Gut Ripper (2164) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Coldrage Dagger (10761, -5.17 DPS, sim-verified) [dungeon]; The Ziggler (8006, -10.66 DPS) [world_drop]; Sacrificial Kris (3187, -11.75 DPS) [dungeon] |
| off_hand | Black Menace (6831) | In the Name of the Light [quest] | 415.3 attack_power points (42.65 DPS) | yes | Coldrage Dagger (10761, +0.00 DPS) [dungeon] |
| ranged | The Silencer (13138) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Swiftwind (13038, -0.21 DPS) [world_drop]; Monolithic Bow (9426, -0.30 DPS) [dungeon]; Master Hunter's Rifle (17687, -0.33 DPS) [quest] |

**New at 40:** head: White Bandit Mask; neck: Sentinel's Medallion; back: Sergeant Major's Cape; chest: Quillward Harness; wrist: Branded Leather Bracers; hands: Gloves of Holy Might; waist: Highlander's Leather Girdle; legs: Basilisk Hide Pants; feet: Skulker's Leather Shoes; finger1: Protector's Band; finger2: Mark of Kern; trinket1: Ankh of Life; main_hand: Gut Ripper; off_hand: Black Menace; ranged: The Silencer

No-known-source sample (15 of 664, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 50 (gnome, 32200000000000000-3153030000012321541-000000000000000000)

Set DPS (verified): 220.8. Weights run: 6.8s. Verify run: 22.1s. 853 eligible items had no known source.

Race sweep: night-elf 221.3 ± 0.2, gnome 220.8 ± 0.2, human 219.6 ± 0.2, high-order-skyborne 219.2 ± 0.2, dwarf 218.8 ± 0.2 (dps); night-elf beats the guide race gnome by 0.5 (0.23%) ± 0.2, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.611 ± 0.013, crit=1.107 ± 0.021 per rating point (14 rating = 1%, 15.500 per %), hit=1.422 ± 0.063 per rating point (10 rating = 1%, 14.223 per %), melee_haste=5.642 ± 0.917

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Ebon Mask (19984) | The Azure Key [quest] | 51.5 attack_power points (6.18 DPS) | yes | Knight-Lieutenant's Leather Headband (220850, -0.69 DPS) [vendor]; Embrace of the Lycan (9479, -1.38 DPS) [dungeon]; White Bandit Mask (10008, -2.73 DPS) [crafted] |
| neck | Skibi's Pendant (13089) | World drop [world_drop] | 25.9 attack_power points (3.12 DPS) | yes | Sentinel's Medallion (19539, -0.79 DPS) [rep]; Zealous Shadowshard Pendant (17772, -1.43 DPS) [quest] |
| shoulder | Skulker's Leather Shoulder (252535) | Leatherworking [crafted] | 26.7 attack_power points (3.21 DPS) | yes | Knight-Lieutenant's Leather Shoulders (220852, +0.00 DPS) [vendor]; Failed Flying Experiment (9647, -0.07 DPS) [quest]; Prowler's Leather Shoulders (252534, -0.15 DPS) [crafted] |
| back | Blackveil Cape (11626) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blisterbane Wrap (12552, -0.53 DPS) [dungeon]; Dark Phantom Cape (13122, -0.53 DPS) [world_drop]; Duskbat Drape (19982, -0.72 DPS) [quest] |
| chest | Knight's Leather Armor (220854) | PvP rank 6 · Knight · Alliance [vendor] | 47.7 attack_power points (5.73 DPS) | yes | Blazewind Breastplate (11193, -0.92 DPS) [quest]; Warbear Harness (15064, -0.93 DPS) [crafted]; Quillward Harness (10583, -1.09 DPS) [dungeon] |
| wrist | Deepfury Bracers (13120) | World drop [world_drop] | 28.2 attack_power points (3.38 DPS) | yes | Skulker's Leather Bracers (252540, -0.80 DPS) [crafted]; Pridelord Bands (14672, -0.85 DPS) [world_drop]; Prowler's Leather Bracers (252539, -0.95 DPS) [crafted] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Serpentskin Gloves (8260, +0.00 DPS) [world_drop]; Sergeant Major's Leather Gauntlets (220856, +0.00 DPS) [vendor]; Skulker's Leather Gauntlets (252548, +0.00 DPS) [crafted] |
| waist | Girdle of Beastial Fury (11686) | Blackrock Depths: Eviscerator [dungeon] | 38.0 attack_power points (4.56 DPS) | yes | Highlander's Leather Girdle (20115, -0.30 DPS) [rep]; Skulker's Leather Waistguard (252474, -0.41 DPS) [crafted]; Prowler's Leather Waistguard (252473, -0.56 DPS) [crafted] |
| legs | Knight's Leather Pants (220858) | PvP rank 6 · Knight · Alliance [vendor] | 47.7 attack_power points (5.73 DPS) | yes | Gryphon Rider's Leggings (9652, -1.03 DPS) [quest]; Serpentskin Leggings (8262, -1.07 DPS) [world_drop]; Basilisk Hide Pants (1718, -1.67 DPS) [world_drop] |
| feet | Skulker's Leather Boots (252469) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Albino Crocscale Boots (17728, +0.00 DPS) [dungeon]; Prowler's Leather Boots (252468, -0.15 DPS) [crafted]; Shadefiend Boots (11675, -0.51 DPS) [dungeon] |
| finger1 | Blackstone Ring (17713) | Maraudon: Princess Theradras [dungeon] | 34.2 attack_power points (4.11 DPS) | yes | Masons Fraternity Ring (9533, -1.40 DPS) [quest]; Mark of Kern (2262, -1.71 DPS) [dungeon]; Assault Band (13095, -1.71 DPS) [world_drop] |
| finger2 | Protector's Band (19516) | Silverwing Sentinels [rep] | 24.5 attack_power points (2.94 DPS) | yes | Masons Fraternity Ring (9533, -0.23 DPS) [quest]; Mark of Kern (2262, -0.54 DPS) [dungeon]; Assault Band (13095, -0.54 DPS) [world_drop] |
| trinket1 | Molten Heart of the Mountain (249470) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Thunderbrew's Boot Flask (744) | Sweet Amber [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| main_hand | Shadowblade (2163) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Barman Shanker (12791, -6.69 DPS) [dungeon]; Lifeforce Dirk (10750, -7.64 DPS) [quest]; Hookfang Shanker (11635, -8.01 DPS) [dungeon] |
| off_hand | Julie's Dagger (6660) | World drop [world_drop] | 511.5 attack_power points (61.42 DPS) | yes | - |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Stinging Bow (10624, -0.24 DPS) [dungeon]; Skull Splitting Crossbow (13039, -0.24 DPS) [world_drop]; Houndmaster's Rifle (11629, -0.26 DPS) [dungeon] |

**New at 50:** head: Ebon Mask; neck: Skibi's Pendant; shoulder: Skulker's Leather Shoulder; back: Blackveil Cape; chest: Knight's Leather Armor; wrist: Deepfury Bracers; waist: Girdle of Beastial Fury; legs: Knight's Leather Pants; feet: Skulker's Leather Boots; finger1: Blackstone Ring; finger2: Protector's Band; trinket1: Molten Heart of the Mountain; trinket2: Thunderbrew's Boot Flask; main_hand: Shadowblade; off_hand: Julie's Dagger; ranged: Precisely Calibrated Boomstick

No-known-source sample (15 of 853, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 60 (gnome, 32530100000000000-3153030000012321541-030000000000000000)

Set DPS (verified): 313.6. Weights run: 8.0s. Verify run: 78.2s. 1912 eligible items had no known source.

Race sweep: gnome 313.6 ± 0.2, night-elf 313.5 ± 0.2, high-order-skyborne 312.9 ± 0.2, human 312.3 ± 0.2, dwarf 311.6 ± 0.2 (dps); the guide race gnome is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.472 ± 0.011, crit=1.082 ± 0.019 per rating point (14 rating = 1%, 15.145 per %), hit=1.289 ± 0.048 per rating point (10 rating = 1%, 12.889 per %), melee_haste=10.786 ± 1.087

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | 51.9 attack_power points (7.79 DPS) | yes | Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp]; Ebon Mask (19984, -0.12 DPS) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 41.1 attack_power points (6.17 DPS) | yes | Beads of Ogre Might (22150, -0.64 DPS) [quest]; Imperial Jewel (11933, -1.37 DPS) [dungeon]; Will of the Martyr (17044, -1.67 DPS) [quest] |
| shoulder | Highlander's Leather Shoulders (20059) | The League of Arathor [rep] | 56.5 attack_power points (8.47 DPS) | yes | Theramore Pauldrons (271955, -0.24 DPS) [rep]; Lieutenant Commander's Leather Shoulders (227054, -0.97 DPS) [pvp]; Highlander's Lizardhide Shoulders (20060, -1.32 DPS) [rep] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Honor Guard (20073, -0.11 DPS) [rep]; Howler's Furs (272414, -0.18 DPS) [vendor]; Blackveil Cape (11626, -2.32 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 82.5 attack_power points (12.37 DPS) | yes | Timbermaw Tunic (252484, -2.19 DPS, sim-verified) [crafted]; Field Marshal's Leather Chestpiece (231543, -2.43 DPS) [pvp]; Darkmantle Tunic (226825, -2.63 DPS) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 39.0 attack_power points (5.84 DPS) | yes | Marshal's Leather Armsplints (16460, -0.15 DPS) [pvp]; Deepfury Bracers (13120, -1.93 DPS) [world_drop]; Wristguards of Renown (22204, -2.29 DPS) [dungeon] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-verified (+2.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Knight-Lieutenant's Leather Gauntlets (16396, +0.00 DPS) [pvp]; Marshal's Leather Handgrips (231544, +0.00 DPS) [pvp]; Theramore Gloves (271948, -2.24 DPS, sim-verified) [rep] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 56.7 attack_power points (8.50 DPS) | yes | Marshal's Leather Cinch (16458, -1.29 DPS) [pvp]; Highlander's Leather Girdle (20045, -2.13 DPS, sim-verified) [rep]; Might of the Timbermaw (19044, -2.26 DPS) [crafted] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 70.0 attack_power points (10.50 DPS) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Knight-Captain's Leather Legguards (23299, -1.20 DPS) [vendor]; Devilsaur Leggings (15062, -1.49 DPS, sim-verified) [crafted] |
| feet | Pads of the Dread Wolf (13210) | Blackrock Spire: Halycon [dungeon] | 40.0 attack_power points (6.00 DPS) | yes | Swiftwalker Boots (12553, -0.61 DPS) [dungeon]; Shadowcraft Boots (16711, -0.78 DPS) [dungeon]; Highlander's Leather Boots (20052, -0.95 DPS) [rep] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -1.37 DPS) [dungeon]; Protector's Band (19514, -2.08 DPS) [rep]; Naglering (11669, -7.22 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -0.09 DPS) [dungeon]; Protector's Band (19514, -0.80 DPS) [rep]; Painweaver Band (13098, -0.95 DPS) [dungeon] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -0.06 DPS) [crafted]; Heart of Wyrmthalak (22321, -2.02 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Molten Heart of the Mountain (249470, +0.00 DPS) [crafted] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; The Lobotomizer (19324, -10.68 DPS, sim-verified) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (95.25 DPS) | yes | Electrified Dagger (19100, -2.56 DPS, sim-verified) [rep] |
| ranged | Riphook (12653) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -0.55 DPS) [quest]; Malgen's Long Bow (22318, -0.60 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -0.62 DPS) [world_drop] |

**New at 60:** head: Darkmantle Cap; neck: Mark of Fordring; shoulder: Highlander's Leather Shoulders; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Forest Stalker's Bracers; waist: Assassin's Waistguard; legs: Sentinel's Leather Pants; feet: Pads of the Dread Wolf; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Hand of Justice; trinket2: Blackhand's Breadth; main_hand: Felstriker; off_hand: Alcor's Sunrazor; ranged: Riphook

No-known-source sample (15 of 1912, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 60, raid preset (gnome, 00520300200000000-3043030002012321451-005000000000000000)

Set DPS (verified): 922.4. Weights run: 8.5s. Verify run: 95.3s. 1912 eligible items had no known source.

Race sweep: gnome 922.4 ± 0.7, high-order-skyborne 921.3 ± 0.7, night-elf 916.5 ± 0.6, dwarf 915.2 ± 0.6, human 913.7 ± 0.6 (dps); the guide race gnome is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.100 ± 0.001, agility=1.829 ± 0.014, crit=1.427 ± 0.023 per rating point (14 rating = 1%, 19.980 per %), hit=1.425 ± 0.101 per rating point (10 rating = 1%, 14.251 per %), melee_haste=13.198 ± 1.568

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | 65.7 attack_power points (20.06 DPS) | yes | Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp]; Ebon Mask (19984, -27.20 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | sim-verified (+1.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Beads of Ogre Might (22150, -1.69 DPS, sim-verified) [quest]; Pendant of Celerity (22340, -4.11 DPS) [dungeon]; Imperial Jewel (11933, -4.27 DPS) [dungeon] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Highlander's Leather Shoulders (20059, -2.58 DPS, sim-verified) [rep]; Lieutenant Commander's Leather Shoulders (227054, -4.01 DPS) [pvp]; Field Marshal's Leather Epaulets (231547, -5.10 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Honor Guard (20073, -1.31 DPS) [rep]; Howler's Furs (272414, -1.58 DPS) [vendor]; Blackveil Cape (11626, -4.65 DPS) [dungeon] |
| chest | Darkmantle Tunic (226825) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Leather Chestpiece (231543, +0.00 DPS) [pvp]; Timbermaw Tunic (252484, +0.00 DPS) [crafted]; Dawn Armor (252483, -18.03 DPS, sim-verified) [crafted] |
| wrist | Darkmantle Bracers (226830) | An Earnest Proposition [quest] | sim-verified (+21.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Leather Armsplints (16460, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19589, +0.00 DPS) [rep] |
| hands | Darkmantle Gloves (226850) | Just Compensation [quest] | sim-verified (+21.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Leather Handgrips (231544, +0.00 DPS) [pvp]; Theramore Gloves (271949, -0.11 DPS) [rep] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 66.9 attack_power points (20.43 DPS) | yes | Marshal's Leather Cinch (16458, -3.32 DPS) [pvp]; Might of the Timbermaw (19044, -5.56 DPS) [crafted]; Highlander's Leather Girdle (20045, -8.84 DPS, sim-verified) [rep] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 89.3 attack_power points (27.28 DPS) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Plaguehound Leggings (18736, -6.18 DPS) [dungeon]; Knight-Captain's Leather Legguards (23299, -6.44 DPS) [vendor] |
| feet | Swiftwalker Boots (12553) | Blackrock Depths: Princess Moira Bronzebeard  [dungeon] | 43.9 attack_power points (13.41 DPS) | yes | Marshal's Leather Footguards (231546, -1.12 DPS) [pvp]; Pads of the Dread Wolf (13210, -1.19 DPS) [dungeon]; Shadowcraft Boots (16711, -4.55 DPS, sim-verified) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -4.27 DPS) [dungeon]; Protector's Band (19514, -4.56 DPS) [rep]; Naglering (11669, -16.88 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -1.71 DPS) [dungeon]; Protector's Band (19514, -2.00 DPS) [rep]; Painweaver Band (13098, -2.40 DPS) [dungeon] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -0.44 DPS) [crafted]; Hand of Justice (11815, -0.69 DPS) [dungeon]; Cannonball Runner (13382, -2.18 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+2.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Hand of Justice (11815, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Molten Heart of the Mountain (249470, -2.21 DPS, sim-verified) [crafted] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Electrified Dagger (19100, -30.49 DPS, sim-verified) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (194.04 DPS) | yes | Electrified Dagger (19100, -2.97 DPS, sim-verified) [rep] |
| ranged | Riphook (12653) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, +0.00 DPS) [world_drop]; Bloodseeker (19107, -0.12 DPS) [quest]; Ancient Bone Bow (18680, -0.58 DPS) [dungeon] |

**New at 60:** head: Darkmantle Cap; neck: Mark of Fordring; shoulder: Theramore Pauldrons; back: Cape of the Black Baron; chest: Darkmantle Tunic; wrist: Darkmantle Bracers; hands: Darkmantle Gloves; waist: Assassin's Waistguard; legs: Sentinel's Leather Pants; feet: Swiftwalker Boots; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Smolderweb's Eye; trinket2: Blackhand's Breadth; main_hand: Felstriker; off_hand: Alcor's Sunrazor; ranged: Riphook

No-known-source sample (15 of 1912, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

## Horde

### Band 20 (undead, 00000000000000000-3113030000000000000-000000000000000000)

Set DPS (verified): 47.0. Weights run: 6.2s. Verify run: 15.8s. 274 eligible items had no known source.

Race sweep: undead 47.0 ± 0.0, troll 46.3 ± 0.0, windshaper-skyborne 46.2 ± 0.0, orc 45.8 ± 0.0 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.770 ± 0.009, crit=0.461 ± 0.008 per rating point (14 rating = 1%, 6.450 per %), hit=0.592 ± 0.013 per rating point (10 rating = 1%, 5.917 per %), melee_haste=3.347 ± 0.298

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Hood (252504) | Leatherworking [crafted] | 14.2 attack_power points (1.07 DPS) | yes | Defender's Leather Hood (252447, -0.49 DPS, sim-verified) [crafted] |
| neck | Scout's Medallion (20442) | Warsong Outriders [rep] | 10.6 attack_power points (0.80 DPS) | yes | Erudite's Amulet (277204, -0.49 DPS, sim-verified) [quest] |
| shoulder | Serpent's Shoulders (5404) | Wailing Caverns: Lady Anacondra [dungeon] | 8.8 attack_power points (0.67 DPS) | yes | Slime-encrusted Pads (6461, -0.64 DPS, sim-verified) [dungeon] |
| back | Glowing Lizardscale Cloak (6449) | Wailing Caverns: Skum [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Brotherhood (5193, -0.13 DPS) [dungeon]; Dark Leather Cloak (2316, -0.25 DPS) [crafted]; Bristlebark Cape (14571, -0.27 DPS) [world_drop] |
| chest | Blackened Defias Armor (10399) | The Deadmines: Edwin VanCleef [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prospector's Chestpiece (14562, +0.00 DPS) [world_drop]; Trapper's Leather Armor (252491, +0.00 DPS) [crafted]; Brawler's Leather Armor (252490, -2.54 DPS, sim-verified) [crafted] |
| wrist | Forest Leather Bracers (3202) | World drop [world_drop] | 8.8 attack_power points (0.67 DPS) | yes | Bristlebark Bindings (14569, -0.12 DPS) [world_drop]; Wolf Bracers (4794, -0.13 DPS) [vendor]; Spare Part Bindings (279875, -0.27 DPS) [quest] |
| hands | Gloves of the Fang (10413) | Wailing Caverns: Druid of the Fang [dungeon] | 14.6 attack_power points (1.10 DPS) | yes | Bristlebark Gloves (14572, -0.25 DPS, sim-verified) [world_drop]; Brawler's Leather Gloves (252494, -0.27 DPS) [crafted]; Serpent Gloves (5970, -0.30 DPS) [dungeon] |
| waist | Blackened Defias Belt (10403) | The Deadmines: Captain Greenskin [dungeon] | 18.0 attack_power points (1.36 DPS) | yes | Brawler's Leather Belt (252428, -0.52 DPS) [crafted]; Murloc Scale Belt (5780, -0.81 DPS) [crafted]; Deviate Scale Belt (6468, -3.27 DPS, sim-verified) [crafted] |
| legs | Blackened Defias Leggings (10400) | The Deadmines: Defias Overseer [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Leggings of the Fang (10410, +0.00 DPS) [dungeon]; Trapper's Leather Pants (252501, +0.00 DPS) [crafted]; Brawler's Leather Pants (252500, -2.47 DPS, sim-verified) [crafted] |
| feet | Blackened Defias Boots (10402) | The Deadmines: Defias Strip Miner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Footpads of the Fang (10411, +0.00 DPS) [dungeon]; Brawler's Leather Boots (252439, +0.00 DPS) [crafted]; Feet of the Lynx (1121, -2.58 DPS, sim-verified) [world_drop] |
| finger1 | Legionnaire's Band (20429) | Warsong Outriders [rep] | 11.1 attack_power points (0.84 DPS) | yes | Bounty Hunter's Ring (5351, -0.44 DPS) [quest]; Demon Band (12054, -0.53 DPS) [world_drop]; Lavishly Jeweled Ring (1156, -0.57 DPS) [dungeon] |
| finger2 | Pyrewood Signet Ring (277210) | The Horn of Xelthos [quest] | 9.4 attack_power points (0.71 DPS) | yes | Demon Band (12054, -0.41 DPS) [world_drop]; Lavishly Jeweled Ring (1156, -0.45 DPS) [dungeon]; Bounty Hunter's Ring (5351, -0.54 DPS, sim-verified) [quest] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Blackfang (2236) | World drop [world_drop] | 228.7 attack_power points (17.25 DPS) | yes | Tail Spike (6448, -1.95 DPS) [dungeon]; Deadly Bronze Poniard (3490, -3.22 DPS) [crafted]; Goblin Screwdriver (1936, -3.89 DPS) [dungeon] |
| off_hand | Assassin's Blade (1935) | Shadowfang Keep [dungeon] | 227.4 attack_power points (17.16 DPS) | yes | Tail Spike (6448, -0.43 DPS, sim-verified) [dungeon] |
| ranged | Lil Timmy's Peashooter (13136) | World drop [world_drop] | 7.1 attack_power points (0.53 DPS) | yes | Fine Longbow (11304, -0.23 DPS, sim-verified) [vendor]; Deadly Blunderbuss (4369, -0.27 DPS) [crafted]; Light Bow (4576, -0.27 DPS) [world_drop] |

**New at 20:** head: Brawler's Leather Hood; neck: Scout's Medallion; shoulder: Serpent's Shoulders; back: Glowing Lizardscale Cloak; chest: Blackened Defias Armor; wrist: Forest Leather Bracers; hands: Gloves of the Fang; waist: Blackened Defias Belt; legs: Blackened Defias Leggings; feet: Blackened Defias Boots; finger1: Legionnaire's Band; finger2: Pyrewood Signet Ring; main_hand: Blackfang; off_hand: Assassin's Blade; ranged: Lil Timmy's Peashooter

No-known-source sample (15 of 274, see the JSON for more): 1189 Overseer's Ring; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 5255 Quilboar Tomahawk; 5748 Centaur Longbow; 5821 Darkstalker Boots; 5968 Rugged Boots; 6360 Steelscale Crushfish; 6478 Rat Stompers; 7187 VanCleef's Boots

### Band 30 (undead, 00000000000000000-3153030000012300000-000000000000000000)

Set DPS (verified): 77.5. Weights run: 6.6s. Verify run: 13.3s. 461 eligible items had no known source.

Race sweep: undead 77.5 ± 0.1, troll 76.7 ± 0.1, windshaper-skyborne 76.6 ± 0.1, orc 76.3 ± 0.1 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.648 ± 0.010, crit=0.633 ± 0.012 per rating point (14 rating = 1%, 8.864 per %), hit=0.886 ± 0.041 per rating point (10 rating = 1%, 8.858 per %), melee_haste=4.807 ± 0.541

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Brawler's Leather Helm (252512) | Leatherworking [crafted] | 16.5 attack_power points (1.44 DPS) | yes | Brawler's Leather Hood (252504, -0.35 DPS, sim-verified) [crafted]; Defender's Leather Helm (252455, -0.39 DPS) [crafted]; Humbert's Helm (4724, -0.43 DPS) [world] |
| neck | Scout's Medallion (19537) | Warsong Outriders [rep] | 13.2 attack_power points (1.16 DPS) | yes | Archmagister's Faceted Pendant (273049, -0.10 DPS) [world]; Kaleidoscope Chain (13084, -0.23 DPS) [world_drop]; River Pride Choker (13087, -0.81 DPS) [world_drop] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 23.1 attack_power points (2.03 DPS) | yes | Mantle of Thieves (2264, -0.47 DPS, sim-verified) [dungeon]; Barbaric Shoulders (5964, -0.87 DPS) [crafted]; Bristlebark Amice (14573, -0.90 DPS) [world_drop] |
| back | Hawkeye's Cloak (14593) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tigerstrike Mantle (13108, -0.12 DPS) [world_drop]; Wolfmaster Cape (6314, -0.40 DPS) [dungeon]; Wildhunter Cloak (16658, -0.40 DPS) [quest] |
| chest | Dusky Leather Armor (7374) | Leatherworking [crafted] | 23.1 attack_power points (2.02 DPS) | yes | Brawler's Leather Tunic (252508, -0.34 DPS) [crafted]; Panther Armor (6670, -0.55 DPS) [quest]; Brawler's Leather Armor (252490, -0.57 DPS) [crafted] |
| wrist | Hawkeye's Bracers (14590) | World drop [world_drop] | 13.9 attack_power points (1.22 DPS) | yes | Barbaric Bracers (18948, -0.29 DPS) [crafted]; Cultist's Armguards (270032, -0.34 DPS) [quest]; Insignia Bracers (6410, -0.35 DPS) [world_drop] |
| hands | Insignia Gloves (6408) | World drop [world_drop] | 16.9 attack_power points (1.48 DPS) | yes | Heavy Earthen Gloves (7359, -0.08 DPS) [crafted]; Toughened Leather Gloves (4253, -0.09 DPS) [crafted]; Wolfclaw Gloves (1978, -0.18 DPS) [dungeon] |
| waist | Defiler's Chain Girdle (20152) (or Defiler's Leather Girdle (20191)) | The Defilers [rep] | 24.0 attack_power points (2.10 DPS) | yes | Defiler's Leather Girdle (20191, +0.00 DPS) [rep]; Skulker's Leather Belt (252520, -0.28 DPS) [crafted]; Prowler's Leather Belt (252459, -0.45 DPS) [crafted] |
| legs | Ferine Leggings (6690) | Razorfen Kraul: Agathelos the Raging [dungeon] | 26.0 attack_power points (2.28 DPS) | yes | Petrolspill Leggings (9509, -0.26 DPS) [dungeon]; Troll's Bane Leggings (13114, -0.26 DPS) [world_drop]; Brawler's Leather Legguards (252516, -0.37 DPS) [crafted] |
| feet | Feet of the Lynx (1121) | World drop [world_drop] | 16.2 attack_power points (1.42 DPS) | yes | Brawler's Leather Boots (252439, -0.26 DPS) [crafted]; Insignia Boots (4055, -0.26 DPS) [world_drop]; Warsong Boots (16977, -0.26 DPS) [quest] |
| finger1 | Legionnaire's Band (19513) | Warsong Outriders [rep] | 15.9 attack_power points (1.39 DPS) | yes | Band of the Fist (17694, -0.46 DPS) [quest]; Pyrewood Signet Ring (277210, -0.50 DPS) [quest]; Ring of Precision (1491, -0.53 DPS) [dungeon] |
| finger2 | Thunderbrow Ring (13097) | World drop [world_drop] | 12.9 attack_power points (1.14 DPS) | yes | Band of the Fist (17694, -0.21 DPS) [quest]; Pyrewood Signet Ring (277210, -0.25 DPS) [quest]; Ring of Precision (1491, -0.27 DPS) [dungeon] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Toxic Revenger (9453) | Gnomeregan: Viscous Fallout [dungeon] | sim-verified (+0.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Thornspike (6681, -0.20 DPS, sim-verified) [dungeon]; Vendetta (776, -0.58 DPS) [dungeon]; Torturing Poker (7682, -1.01 DPS) [dungeon] |
| off_hand | Claw of the Shadowmancer (2912) (or Toxic Revenger (9453)) | World drop [world_drop] | 287.4 attack_power points (25.20 DPS) | yes | - |
| ranged | Golemsight Long Gun (273029) | Excavation Site: Wetlands: Relic Guardian [dungeon] | 9.9 attack_power points (0.87 DPS) | yes | Gravespike Repeater (273033, -0.17 DPS) [world]; Double-barreled Shotgun (2098, -0.17 DPS) [world_drop]; Silver Star (3463, -0.29 DPS) [quest] |

**New at 30:** head: Brawler's Leather Helm; neck: Scout's Medallion; shoulder: Forest Tracker Epaulets; back: Hawkeye's Cloak; chest: Dusky Leather Armor; wrist: Hawkeye's Bracers; hands: Insignia Gloves; waist: Defiler's Chain Girdle; legs: Ferine Leggings; feet: Feet of the Lynx; finger1: Legionnaire's Band; finger2: Thunderbrow Ring; main_hand: Toxic Revenger; off_hand: Claw of the Shadowmancer; ranged: Golemsight Long Gun

No-known-source sample (15 of 461, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5255 Quilboar Tomahawk

### Band 40 (undead, 00000000000000000-3153030000012321511-000000000000000000)

Set DPS (verified): 142.2. Weights run: 7.1s. Verify run: 27.9s. 662 eligible items had no known source.

Race sweep: undead 142.2 ± 0.1, windshaper-skyborne 140.7 ± 0.1, troll 140.6 ± 0.1, orc 140.0 ± 0.1 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.708 ± 0.013, crit=0.943 ± 0.017 per rating point (14 rating = 1%, 13.204 per %), hit=1.326 ± 0.063 per rating point (10 rating = 1%, 13.262 per %), melee_haste=6.809 ± 0.775

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | White Bandit Mask (10008) | Tailoring [crafted] | 29.8 attack_power points (3.06 DPS) | yes | Hawkeye's Helm (14591, -0.53 DPS, sim-verified) [world_drop]; Warden's Wizard Hat (14604, -0.78 DPS) [world_drop]; Nightscape Headband (8176, -0.95 DPS) [crafted] |
| neck | Scout's Medallion (19536) | Warsong Outriders [rep] | 18.8 attack_power points (1.93 DPS) | yes | Zealous Shadowshard Pendant (17772, -0.69 DPS, sim-verified) [quest]; Archmagister's Faceted Pendant (273049, -0.70 DPS) [world]; Ethereal Talisman (4430, -0.71 DPS) [quest] |
| shoulder | Forest Tracker Epaulets (2278) | World drop [world_drop] | 23.8 attack_power points (2.44 DPS) | yes | Flintrock Shoulders (7755, -0.18 DPS) [dungeon]; Nightscape Shoulders (8192, -0.51 DPS) [crafted]; Mantle of Thieves (2264, -0.69 DPS) [dungeon] |
| back | Hawkeye's Cloak (14593) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Imperial Cloak (6432, -0.13 DPS) [dungeon]; Parachute Cloak (10518, -0.13 DPS) [crafted]; Tigerstrike Mantle (13108, -0.13 DPS) [world_drop] |
| chest | Quillward Harness (10583) | Razorfen Downs [dungeon] | 40.5 attack_power points (4.15 DPS) | yes | Wolffear Harness (13110, -1.06 DPS, sim-verified) [world_drop]; Nightscape Tunic (8175, -1.52 DPS) [crafted]; Dusky Leather Armor (7374, -1.70 DPS) [crafted] |
| wrist | Branded Leather Bracers (19508) | Scarlet Monastery: High Inquisitor Fairbanks [dungeon] | 20.0 attack_power points (2.05 DPS) | yes | Imperial Leather Bracers (4061, -0.65 DPS) [dungeon]; Dusky Bracers (7378, -0.65 DPS) [crafted]; Hawkeye's Bracers (14590, -0.70 DPS, sim-verified) [world_drop] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Imperial Leather Gloves (4063, +0.00 DPS) [dungeon]; Prowler's Leather Gloves (252524, +0.00 DPS) [crafted]; Skulker's Leather Gloves (252525, -4.37 DPS, sim-verified) [crafted] |
| waist | Defiler's Leather Girdle (20192) | The Defilers [rep] | 30.0 attack_power points (3.08 DPS) | yes | Ogron's Sash (13117, -0.58 DPS) [world_drop]; Defiler's Chain Girdle (20152, -0.62 DPS) [rep]; Skulker's Leather Belt (252520, -0.89 DPS) [crafted] |
| legs | Basilisk Hide Pants (1718) | World drop [world_drop] | 35.9 attack_power points (3.68 DPS) | yes | Triprunner Dungarees (9624, -0.22 DPS) [quest]; Ferine Leggings (6690, -1.01 DPS) [dungeon]; Hawkeye's Breeches (14595, -1.23 DPS) [world_drop] |
| feet | Skulker's Leather Shoes (252531) | Leatherworking [crafted] | 25.8 attack_power points (2.65 DPS) | yes | Imperial Leather Boots (6431, -0.21 DPS) [dungeon]; Prowler's Leather Shoes (252465, -0.29 DPS) [crafted]; Excelsior Boots (4109, -0.35 DPS) [quest] |
| finger1 | Legionnaire's Band (19512) | Warsong Outriders [rep] | 21.7 attack_power points (2.23 DPS) | yes | Assault Band (13095, -0.17 DPS) [world_drop]; Ring of the Underwood (2951, -0.27 DPS) [world_drop]; Falcon's Hook (7552, -0.34 DPS) [dungeon] |
| finger2 | Mark of Kern (2262) (or Assault Band (13095)) | Scarlet Monastery [dungeon] | 20.0 attack_power points (2.05 DPS) | yes | Assault Band (13095, +0.00 DPS) [world_drop]; Ring of the Underwood (2951, -0.09 DPS) [world_drop]; Falcon's Hook (7552, -0.17 DPS) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| trinket2 | - | - |  |  |  |
| main_hand | Gut Ripper (2164) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Ziggler (8006, -10.66 DPS) [world_drop]; Tok'kar's Murloc Shanker (9680, -11.73 DPS) [quest]; Toxic Revenger (9453, -12.81 DPS, sim-verified) [dungeon] |
| off_hand | Coldrage Dagger (10761) | Razorfen Downs: Amnennar the Coldbringer [dungeon] | 406.0 attack_power points (41.69 DPS) | yes | The Ziggler (8006, -2.60 DPS, sim-verified) [world_drop] |
| ranged | The Silencer (13138) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Swiftwind (13038, -0.21 DPS) [world_drop]; Monolithic Bow (9426, -0.30 DPS) [dungeon]; Master Hunter's Rifle (17687, -0.33 DPS) [quest] |

**New at 40:** head: White Bandit Mask; neck: Scout's Medallion; chest: Quillward Harness; wrist: Branded Leather Bracers; hands: Gloves of Holy Might; waist: Defiler's Leather Girdle; legs: Basilisk Hide Pants; feet: Skulker's Leather Shoes; finger1: Legionnaire's Band; finger2: Mark of Kern; trinket1: Ankh of Life; main_hand: Gut Ripper; off_hand: Coldrage Dagger; ranged: The Silencer

No-known-source sample (15 of 662, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 5000 Coral Band

### Band 50 (undead, 32200000000000000-3153030000012321541-000000000000000000)

Set DPS (verified): 224.5. Weights run: 6.8s. Verify run: 22.5s. 851 eligible items had no known source.

Race sweep: undead 224.5 ± 0.2, troll 220.4 ± 0.2, windshaper-skyborne 220.4 ± 0.2, orc 219.7 ± 0.2 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.611 ± 0.013, crit=1.107 ± 0.021 per rating point (14 rating = 1%, 15.500 per %), hit=1.422 ± 0.063 per rating point (10 rating = 1%, 14.223 per %), melee_haste=5.642 ± 0.917

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Ebon Mask (19984) | The Azure Key [quest] | 51.5 attack_power points (6.18 DPS) | yes | Blood Guard's Leather Headband (220851, -0.69 DPS) [vendor]; Embrace of the Lycan (9479, -1.61 DPS, sim-verified) [dungeon]; White Bandit Mask (10008, -2.73 DPS) [crafted] |
| neck | Skibi's Pendant (13089) | World drop [world_drop] | 25.9 attack_power points (3.12 DPS) | yes | Woven Ivy Necklace (19159, -0.65 DPS) [quest]; Scout's Medallion (19535, -0.79 DPS) [rep] |
| shoulder | Skulker's Leather Shoulder (252535) | Leatherworking [crafted] | 26.7 attack_power points (3.21 DPS) | yes | Blood Guard's Leather Shoulders (220853, +0.00 DPS) [vendor]; Failed Flying Experiment (9647, -0.07 DPS) [quest]; Prowler's Leather Shoulders (252534, -0.15 DPS) [crafted] |
| back | Blackveil Cape (11626) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blisterbane Wrap (12552, -0.53 DPS) [dungeon]; Dark Phantom Cape (13122, -0.53 DPS) [world_drop]; Duskbat Drape (19982, -0.72 DPS) [quest] |
| chest | Stone Guard's Leather Armor (220855) | PvP rank 6 · Stone Guard · Horde [vendor] | 47.7 attack_power points (5.73 DPS) | yes | Warbear Harness (15064, -0.93 DPS) [crafted]; Quillward Harness (10583, -1.09 DPS) [dungeon]; Blazewind Breastplate (11193, -1.52 DPS, sim-verified) [quest] |
| wrist | Deepfury Bracers (13120) | World drop [world_drop] | 28.2 attack_power points (3.38 DPS) | yes | Skulker's Leather Bracers (252540, -0.79 DPS, sim-verified) [crafted]; Pridelord Bands (14672, -0.85 DPS) [world_drop]; Prowler's Leather Bracers (252539, -0.95 DPS) [crafted] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Serpentskin Gloves (8260, +0.00 DPS) [world_drop]; Skulker's Leather Gauntlets (252548, +0.00 DPS) [crafted]; First Sergeant's Leather Gauntlets (220857, -3.80 DPS, sim-verified) [vendor] |
| waist | Girdle of Beastial Fury (11686) | Blackrock Depths: Eviscerator [dungeon] | 38.0 attack_power points (4.56 DPS) | yes | Defiler's Leather Girdle (20193, -0.30 DPS) [rep]; Skulker's Leather Waistguard (252474, -0.41 DPS) [crafted]; Prowler's Leather Waistguard (252473, -0.56 DPS) [crafted] |
| legs | Stone Guard's Leather Pants (220859) | PvP rank 6 · Stone Guard · Horde [vendor] | 47.7 attack_power points (5.73 DPS) | yes | Basilisk Hide Pants (1718, -1.67 DPS) [world_drop]; Serpentskin Leggings (8262, -1.70 DPS, sim-verified) [world_drop]; Triprunner Dungarees (9624, -1.89 DPS) [quest] |
| feet | Albino Crocscale Boots (17728) | Maraudon: Rotgrip [dungeon] | 32.2 attack_power points (3.87 DPS) | yes | Skulker's Leather Boots (252469, -0.03 DPS) [crafted]; Prowler's Leather Boots (252468, -0.18 DPS) [crafted]; Shadefiend Boots (11675, -0.54 DPS) [dungeon] |
| finger1 | Blackstone Ring (17713) | Maraudon: Princess Theradras [dungeon] | 34.2 attack_power points (4.11 DPS) | yes | White Bone Band (11862, -1.23 DPS) [quest]; Masons Fraternity Ring (9533, -1.40 DPS) [quest]; Mark of Kern (2262, -1.71 DPS) [dungeon] |
| finger2 | Legionnaire's Band (19511) | Warsong Outriders [rep] | 24.5 attack_power points (2.94 DPS) | yes | White Bone Band (11862, -0.06 DPS) [quest]; Masons Fraternity Ring (9533, -0.23 DPS) [quest]; Mark of Kern (2262, -0.54 DPS) [dungeon] |
| trinket1 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-verified (+3.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -1.34 DPS) [crafted] |
| trinket2 | Molten Heart of the Mountain (249470) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -1.16 DPS, sim-verified) [crafted] |
| main_hand | Shadowblade (2163) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Barman Shanker (12791, -2.81 DPS, sim-verified) [dungeon]; Lifeforce Dirk (10750, -7.64 DPS) [quest]; Hookfang Shanker (11635, -8.01 DPS) [dungeon] |
| off_hand | Julie's Dagger (6660) | World drop [world_drop] | 511.5 attack_power points (61.42 DPS) | yes | Lifeforce Dirk (10750, +0.00 DPS) [quest] |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Stinging Bow (10624, -0.24 DPS) [dungeon]; Skull Splitting Crossbow (13039, -0.24 DPS) [world_drop]; Houndmaster's Rifle (11629, -0.26 DPS) [dungeon] |

**New at 50:** head: Ebon Mask; neck: Skibi's Pendant; shoulder: Skulker's Leather Shoulder; back: Blackveil Cape; chest: Stone Guard's Leather Armor; wrist: Deepfury Bracers; waist: Girdle of Beastial Fury; legs: Stone Guard's Leather Pants; feet: Albino Crocscale Boots; finger1: Blackstone Ring; finger2: Legionnaire's Band; trinket1: Rune of the Guard Captain; trinket2: Molten Heart of the Mountain; main_hand: Shadowblade; off_hand: Julie's Dagger; ranged: Precisely Calibrated Boomstick

No-known-source sample (15 of 851, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

### Band 60 (undead, 32530100000000000-3153030000012321541-030000000000000000)

Set DPS (verified): 315.1. Weights run: 8.0s. Verify run: 77.6s. 1915 eligible items had no known source.

Race sweep: undead 315.1 ± 0.2, windshaper-skyborne 310.5 ± 0.2, troll 309.7 ± 0.2, orc 308.8 ± 0.2 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.472 ± 0.011, crit=1.082 ± 0.019 per rating point (14 rating = 1%, 15.145 per %), hit=1.289 ± 0.048 per rating point (10 rating = 1%, 12.889 per %), melee_haste=10.786 ± 1.087

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | 51.9 attack_power points (7.79 DPS) | yes | Champion's Leather Helm (227057, +0.00 DPS) [pvp]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp]; Ebon Mask (19984, -0.12 DPS) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 41.1 attack_power points (6.17 DPS) | yes | Imperial Jewel (11933, -1.37 DPS) [dungeon]; Beads of Ogre Might (22150, -1.42 DPS, sim-verified) [quest]; Will of the Martyr (17044, -1.67 DPS) [quest] |
| shoulder | Defiler's Leather Shoulders (20194) | The Defilers [rep] | 56.5 attack_power points (8.47 DPS) | yes | Darkspear Pauldrons (272105, -0.24 DPS) [vendor]; Champion's Leather Shoulders (227056, -0.97 DPS) [pvp]; Defiler's Lizardhide Shoulders (20175, -1.32 DPS) [rep] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deathguard's Cloak (20068, -0.11 DPS) [rep]; Howler's Furs (272414, -0.18 DPS) [vendor]; Blackveil Cape (11626, -2.32 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 82.5 attack_power points (12.37 DPS) | yes | Timbermaw Tunic (252484, -2.24 DPS, sim-verified) [crafted]; Warlord's Leather Breastplate (231549, -2.43 DPS) [pvp]; Darkmantle Tunic (226825, -2.63 DPS) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 39.0 attack_power points (5.84 DPS) | yes | General's Leather Armsplints (16559, -0.15 DPS) [pvp]; Deepfury Bracers (13120, -1.93 DPS) [world_drop]; Wristguards of Renown (22204, -2.29 DPS) [dungeon] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-verified (+1.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Blood Guard's Leather Vices (16499, +0.00 DPS) [pvp]; General's Leather Mitts (231555, +0.00 DPS) [pvp]; Raider Gloves (272099, -1.85 DPS, sim-verified) [vendor] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 56.7 attack_power points (8.50 DPS) | yes | General's Leather Girdle (16557, -1.29 DPS) [pvp]; Might of the Timbermaw (19044, -2.26 DPS) [crafted]; Defiler's Leather Girdle (20190, -3.50 DPS, sim-verified) [rep] |
| legs | Devilsaur Leggings (15062) | Leatherworking [crafted] | 61.1 attack_power points (9.17 DPS) | yes | Legionnaire's Leather Legguards (227059, +0.00 DPS) [pvp]; General's Leather Legguards (231554, +0.00 DPS) [pvp]; Plaguehound Leggings (18736, -1.55 DPS, sim-verified) [dungeon] |
| feet | Pads of the Dread Wolf (13210) | Blackrock Spire: Halycon [dungeon] | 40.0 attack_power points (6.00 DPS) | yes | Swiftwalker Boots (12553, -0.61 DPS) [dungeon]; Shadowcraft Boots (16711, -0.78 DPS) [dungeon]; Defiler's Leather Boots (20186, -0.95 DPS) [rep] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -1.37 DPS) [dungeon]; Legionnaire's Band (19510, -2.08 DPS) [rep]; Naglering (11669, -7.12 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -0.09 DPS) [dungeon]; Legionnaire's Band (19510, -0.80 DPS) [rep]; Painweaver Band (13098, -0.95 DPS) [dungeon] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-verified (+2.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Hand of Justice (11815, -0.13 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -0.19 DPS) [crafted]; Cannonball Runner (13382, -0.97 DPS) [dungeon] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Molten Heart of the Mountain (249470, +0.00 DPS) [crafted]; Hand of Justice (11815, -1.65 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -1.71 DPS) [crafted] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; The Lobotomizer (19324, -11.47 DPS, sim-verified) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (95.25 DPS) | yes | Glacial Blade (19099, -4.37 DPS, sim-verified) [rep] |
| ranged | Riphook (12653) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodseeker (19107, -0.55 DPS) [quest]; Malgen's Long Bow (22318, -0.60 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -0.62 DPS) [world_drop] |

**New at 60:** head: Darkmantle Cap; neck: Mark of Fordring; shoulder: Defiler's Leather Shoulders; back: Cape of the Black Baron; chest: Dawn Armor; wrist: Forest Stalker's Bracers; waist: Assassin's Waistguard; legs: Devilsaur Leggings; feet: Pads of the Dread Wolf; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Smolderweb's Eye; trinket2: Rune of the Guard Captain; main_hand: Felstriker; off_hand: Alcor's Sunrazor; ranged: Riphook

No-known-source sample (15 of 1915, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

### Band 60, raid preset (undead, 00520300200000000-3043030002012321451-005000000000000000)

Set DPS (verified): 918.9. Weights run: 8.5s. Verify run: 94.2s. 1915 eligible items had no known source.

Race sweep: undead 918.9 ± 0.7, windshaper-skyborne 917.4 ± 0.7, orc 915.7 ± 0.7, troll 914.5 ± 0.7 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.100 ± 0.001, agility=1.829 ± 0.014, crit=1.427 ± 0.023 per rating point (14 rating = 1%, 19.980 per %), hit=1.425 ± 0.101 per rating point (10 rating = 1%, 14.251 per %), melee_haste=13.198 ± 1.568

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | 65.7 attack_power points (20.06 DPS) | yes | Champion's Leather Helm (227057, +0.00 DPS) [pvp]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp]; Ebon Mask (19984, -28.94 DPS, sim-verified) [quest] |
| neck | Beads of Ogre Might (22150) | Falrin's Vendetta [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Pendant of Celerity (22340, -1.75 DPS) [dungeon]; Imperial Jewel (11933, -1.91 DPS) [dungeon]; Mark of Fordring (15411, -3.46 DPS, sim-verified) [quest] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | sim-verified (+2.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Defiler's Leather Shoulders (20194, -2.71 DPS, sim-verified) [rep]; Champion's Leather Shoulders (227056, -4.01 DPS) [pvp]; Warlord's Leather Spaulders (231551, -5.10 DPS) [pvp] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deathguard's Cloak (20068, -1.31 DPS) [rep]; Howler's Furs (272414, -1.58 DPS) [vendor]; Blackveil Cape (11626, -4.65 DPS) [dungeon] |
| chest | Darkmantle Tunic (226825) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Leather Breastplate (231549, +0.00 DPS) [pvp]; Timbermaw Tunic (252484, +0.00 DPS) [crafted]; Dawn Armor (252483, -18.81 DPS, sim-verified) [crafted] |
| wrist | Darkmantle Bracers (226830) | An Earnest Proposition [quest] | sim-verified (+22.6 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Leather Armsplints (16559, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19589, +0.00 DPS) [rep] |
| hands | Darkmantle Gloves (226850) | Just Compensation [quest] | sim-verified (+22.7 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Leather Mitts (231555, +0.00 DPS) [pvp]; Raider Gloves (272100, -0.11 DPS) [vendor] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 66.9 attack_power points (20.43 DPS) | yes | General's Leather Girdle (16557, -3.32 DPS) [pvp]; Might of the Timbermaw (19044, -5.56 DPS) [crafted]; Defiler's Leather Girdle (20190, -10.79 DPS, sim-verified) [rep] |
| legs | Plaguehound Leggings (18736) | Stratholme: Fleshflayer Ghoul [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Leather Legguards (231554, +0.00 DPS) [pvp]; Legionnaire's Leather Legguards (227059, -0.27 DPS) [pvp]; Outrider's Leather Pants (22740, -4.41 DPS, sim-verified) [rep] |
| feet | Shadowcraft Boots (16711) | Scholomance: Rattlegore [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Swiftwalker Boots (12553, +0.00 DPS) [dungeon]; General's Leather Treads (231552, -0.75 DPS) [pvp]; Pads of the Dread Wolf (13210, -0.82 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -4.27 DPS) [dungeon]; Legionnaire's Band (19510, -4.56 DPS) [rep]; Naglering (11669, -20.91 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -1.71 DPS) [dungeon]; Legionnaire's Band (19510, -2.00 DPS) [rep]; Painweaver Band (13098, -2.40 DPS) [dungeon] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Rune of the Guard Captain (19120, -3.83 DPS, sim-verified) [quest] |
| trinket2 | Molten Heart of the Mountain (249470) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Smolderweb's Eye (13213, -8.63 DPS, sim-verified) [dungeon] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; The Lobotomizer (19324, -32.89 DPS, sim-verified) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (194.04 DPS) | yes | Glacial Blade (19099, -6.76 DPS, sim-verified) [rep] |
| ranged | Riphook (12653) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, +0.00 DPS) [world_drop]; Bloodseeker (19107, -0.12 DPS) [quest]; Ancient Bone Bow (18680, -0.58 DPS) [dungeon] |

**New at 60:** head: Darkmantle Cap; neck: Beads of Ogre Might; shoulder: Darkspear Pauldrons; back: Cape of the Black Baron; chest: Darkmantle Tunic; wrist: Darkmantle Bracers; hands: Darkmantle Gloves; waist: Assassin's Waistguard; legs: Plaguehound Leggings; feet: Shadowcraft Boots; finger1: Don Julio's Band; finger2: Cutthroat's Signet; trinket1: Hand of Justice; main_hand: Felstriker; off_hand: Alcor's Sunrazor; ranged: Riphook

No-known-source sample (15 of 1915, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

