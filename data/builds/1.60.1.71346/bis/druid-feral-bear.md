# Raid BiS: Feral Bear

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 0000000000000000-51230332023102125510-0550000000000000)

Set DPS (verified): 250.7. Weights run: 9.5s. Verify run: 63.7s. 1893 eligible items had no known source.

Race sweep: high-order-skyborne 1002.2 ± 0.9, night-elf 999.9 ± 0.9 (threat_per_second); high-order-skyborne beats the guide race night-elf by 2.2 (0.22%) ± 1.3, beyond error.

Stat weights (normalized to stamina = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): stamina=1.000 ± 0.000, armor=0.153 ± 0.000, defense=1.519 ± 0.192 per rating point (1 rating = 1%, 1.519 per %), dodge=0.723 ± 0.043 per rating point (12 rating = 1%, 8.674 per %), strength=0.117 ± 0.000, agility=0.598 ± 0.027, attack_power=0.058 ± 0.000, feral_attack_power=0.058 ± 0.000, hit=0.150 ± 0.032 per rating point (10 rating = 1%, 1.503 per %), crit=0.137 ± 0.015 per rating point (14 rating = 1%, 1.913 per %), expertise=4.683 ± 0.293

| Slot | Item | Source | Score (stamina points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Roostkeeper's Visage (278273) | Hyjal Summit: Sylvestris Dusksong [raid] | 77.3 stamina points (11663.33 DPS) | yes | Field Marshal's Dragonhide Headguard (231689, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Headdress (231701, +0.00 DPS) [vendor]; Circlet of Restless Dreams (20623, -1.02 DPS) [world] |
| neck | Oath of Elune (278538) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eskhandar's Collar (18205, -727.90 DPS, sim-verified) [raid]; Talisman of Evasion (13177, -1906.36 DPS) [dungeon]; Dragonheart Necklace (20622, -1931.55 DPS) [world] |
| shoulder | Grovekeeper Spaulders (273898) | Leatherworking [crafted] | sim-verified (+409.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Field Marshal's Dragonhide Shoulders (231693, +0.00 DPS) [vendor]; Spaulders of Lost Paths (278421, -70.38 DPS) [raid]; Mantle of the Greatstag (278212, -409.75 DPS, sim-verified) [raid] |
| back | Omenfur Pelt (278962) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodmoon Cloak (12967, -460.11 DPS, sim-verified) [dungeon]; Drape of the Black Thorn (278215, -1024.01 DPS) [raid]; Shroud of Bygone Thrones (278514, -1154.69 DPS) [raid] |
| chest | Dreambound Husk (278429) | Hyjal Summit: Nythus the Dreambound [raid] | 75.4 stamina points (11380.11 DPS) | yes | Field Marshal's Dragonhide Chestpiece (231690, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Tunic (231702, +0.00 DPS) [vendor]; Tunic of the Restless (278449, -528.04 DPS, sim-verified) [raid] |
| wrist | Astral Bindings (278300) | Hyjal Summit: Anara Chillwind [raid] | 45.6 stamina points (6885.54 DPS) | yes | Magistrate's Cuffs (18726, -954.09 DPS, sim-verified) [dungeon]; Bands of the Abyss (278435, -1356.76 DPS) [raid]; Forest Stalker's Bracers (19587, -1787.58 DPS) [rep] |
| hands | Grovekeeper Gauntlets (273897) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Dragonhide Grips (231694, +0.00 DPS) [vendor]; Marshal's Dragonhide Gloves (231700, -279.35 DPS) [vendor]; Theramore Gloves (271948, -520.65 DPS, sim-verified) [rep] |
| waist | Cord of Ancient Burden (278497) | Hyjal Summit: Ancient of Decay [raid] | 73.1 stamina points (11031.47 DPS) | yes | Veilpiercer Girdle (280070, -2132.17 DPS, sim-verified) [dungeon]; Winterhide Cinch (278616, -4304.62 DPS) [raid]; Shifter's Belt (272396, -4561.77 DPS) [vendor] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 89.7 stamina points (13531.22 DPS) | yes | Marshal's Dragonhide Leggings (231691, -232.09 DPS) [vendor]; Greatbear Legguards (278958, -873.00 DPS) [raid]; Leggings of Forgotten Duty (278248, -2449.92 DPS, sim-verified) [raid] |
| feet | Boots of Hidden Tracks (278503) | Hyjal Summit: Old Gloomlurker [raid] | 61.3 stamina points (9254.21 DPS) | yes | Marshal's Dragonhide Treads (231692, +0.00 DPS) [vendor]; Foreststalker Treads (278480, -635.73 DPS, sim-verified) [raid]; Marshal's Dragonhide Greaves (231704, -1362.85 DPS) [vendor] |
| finger1 | Naglering (11669) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-verified (+312.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Band of the Steadfast Hero (22331, +0.00 DPS) [dungeon]; Ring of Awareness (272409, +0.00 DPS) [vendor]; Ring of the Unliving (20624, -312.03 DPS, sim-verified) [world] |
| finger2 | Basaltus' Seal (278269) | Hyjal Summit: Vaelorian [raid] | sim-verified (-533.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Ring of the Unliving (20624, +0.00 DPS) [world]; Ring of Awareness (272409, -378.53 DPS) [vendor]; Band of the Steadfast Hero (22331, -552.72 DPS) [dungeon] |
| trinket1 | Seed of Eternity (278208) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-verified (+1687.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Stormpike Insignia Rank 6 (17904, -1182.90 DPS) [quest]; The Lion Horn of Stormwind (14557, -1967.47 DPS) [world_drop]; Onyxia Blood Talisman (18406, -1967.47 DPS) [quest] |
| trinket2 | Defender's Grip Stabilizer (272440) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Stormpike Insignia Rank 6 (17904, -714.43 DPS, sim-verified) [quest]; The Lion Horn of Stormwind (14557, -1145.89 DPS) [world_drop]; Onyxia Blood Talisman (18406, -1145.89 DPS) [quest] |
| main_hand | Ancient Verdict (278991) | The Barrow Deeps: Enslaved Felhunter [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Battle Hammer (234567, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Sorlandris, Branch of a Thousand Shapes (278477, -767.16 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Brutality (23198) | Stratholme: Magistrate Barthilas [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of the Moon (23197, +0.00 DPS) [world_drop] |

No-known-source sample (15 of 1893, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

### Band 60, raid preset (night-elf, 0000000000000000-51230332023102125510-0550000000000000)

Set DPS (verified): 565.7. Weights run: 10.3s. Verify run: 71.4s. 1893 eligible items had no known source.

Race sweep: high-order-skyborne 2097.0 ± 2.1, night-elf 2097.0 ± 2.1 (threat_per_second); high-order-skyborne beats the guide race night-elf by 0.1 (0.00%) ± 3.0, inside error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to stamina = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): stamina=1.000 ± 0.000, armor=0.181 ± 0.000, defense=1.537 ± 0.230 per rating point (1 rating = 1%, 1.537 per %), dodge=0.976 ± 0.059 per rating point (12 rating = 1%, 11.707 per %), strength=0.124 ± 0.000, agility=0.866 ± 0.039, attack_power=0.056 ± 0.000, feral_attack_power=0.056 ± 0.000, hit=0.220 ± 0.047 per rating point (10 rating = 1%, 2.202 per %), crit=0.153 ± 0.023 per rating point (14 rating = 1%, 2.142 per %), expertise=8.238 ± 0.437

| Slot | Item | Source | Score (stamina points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Mask of the Dreadmother (278936) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Circlet of Restless Dreams (20623, +0.00 DPS) [world]; Field Marshal's Dragonhide Headguard (231689, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Headdress (231701, +0.00 DPS) [vendor] |
| neck | Oath of Elune (278538) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eskhandar's Collar (18205, -2658.63 DPS) [raid]; Talisman of Evasion (13177, -3092.81 DPS, sim-verified) [dungeon]; Blazefury Medallion (17111, -3311.87 DPS) [world] |
| shoulder | Grovekeeper Spaulders (273898) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Dragonhide Shoulders (231693, +0.00 DPS) [vendor]; Mantle of the Greatstag (278212, +0.00 DPS) [raid]; Spaulders of Lost Paths (278421, -2556.46 DPS, sim-verified) [raid] |
| back | Omenfur Pelt (278962) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of Bygone Thrones (278514, -1730.97 DPS, sim-verified) [raid]; Cloak of the Unerring (278412, -2668.70 DPS) [raid]; Shadow Prowler's Cloak (22269, -2710.86 DPS) [dungeon] |
| chest | Tunic of the Restless (278449) | Hyjal Summit: Kathris [raid] | 85.9 stamina points (21681.24 DPS) | yes | Breastplate of Bloodthirst (12757, +0.00 DPS) [quest]; Field Marshal's Dragonhide Chestpiece (231690, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Tunic (231702, +0.00 DPS) [vendor] |
| wrist | Astral Bindings (278300) | Hyjal Summit: Anara Chillwind [raid] | 51.4 stamina points (12961.07 DPS) | yes | Forest Stalker's Bracers (19587, -2509.58 DPS) [rep]; Bands of the Abyss (278435, -2522.49 DPS, sim-verified) [raid]; Magistrate's Cuffs (18726, -3119.12 DPS) [dungeon] |
| hands | Grovekeeper Gauntlets (273897) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Dragonhide Grips (231694, +0.00 DPS) [vendor]; Vaelorian's Clutches (278264, -365.57 DPS) [raid]; Theramore Gloves (271948, -2502.75 DPS, sim-verified) [rep] |
| waist | Cord of Ancient Burden (278497) | Hyjal Summit: Ancient of Decay [raid] | 81.0 stamina points (20435.77 DPS) | yes | Winterhide Cinch (278616, -5175.17 DPS, sim-verified) [raid]; Shifter's Belt (272396, -7216.66 DPS) [vendor]; Veilpiercer Girdle (280070, -7475.37 DPS) [dungeon] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 103.1 stamina points (26024.76 DPS) | yes | Marshal's Dragonhide Leggings (231691, -1156.29 DPS) [vendor]; Leggings of Forgotten Duty (278248, -2299.07 DPS) [raid]; Greatbear Legguards (278958, -5257.26 DPS, sim-verified) [raid] |
| feet | Boots of Hidden Tracks (278503) | Hyjal Summit: Old Gloomlurker [raid] | 71.1 stamina points (17935.41 DPS) | yes | Marshal's Dragonhide Treads (231692, -519.47 DPS) [vendor]; Ash Covered Boots (18716, -2294.08 DPS) [dungeon]; Foreststalker Treads (278480, -2498.32 DPS, sim-verified) [raid] |
| finger1 | Ring of the Unliving (20624) | Emeriss [world] | sim-verified (+5452.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Gloomrunner's Ring (278426, -1672.58 DPS) [raid]; Basaltus' Seal (278269, -1758.82 DPS) [raid]; Ring of Awareness (272409, -2364.35 DPS) [vendor] |
| finger2 | Naglering (11669) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Awareness (272409, +0.00 DPS) [vendor]; Basaltus' Seal (278269, +0.00 DPS) [raid]; Gloomrunner's Ring (278426, -1718.23 DPS, sim-verified) [raid] |
| trinket1 | Stormpike Insignia Rank 6 (17904) | The Eye of Command [quest] | sim-verified (+3041.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Defender's Grip Stabilizer (272440, -865.82 DPS) [vendor]; The Lion Horn of Stormwind (14557, -2805.88 DPS) [world_drop]; Onyxia Blood Talisman (18406, -2805.88 DPS) [quest] |
| trinket2 | Seed of Eternity (278208) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Defender's Grip Stabilizer (272440, -1443.97 DPS, sim-verified) [vendor]; The Lion Horn of Stormwind (14557, -3300.09 DPS) [world_drop]; Onyxia Blood Talisman (18406, -3300.09 DPS) [quest] |
| main_hand | Ancient Verdict (278991) | The Barrow Deeps: Enslaved Felhunter [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Battle Hammer (234567, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Sorlandris, Branch of a Thousand Shapes (278477, -1496.96 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Brutality (23198) | Stratholme: Magistrate Barthilas [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of the Moon (23197, -2229.76 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 1893, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

## Horde

### Band 60 (tauren, 0000000000000000-51230332023102125510-0550000000000000)

Set DPS (verified): 231.8. Weights run: 9.5s. Verify run: 68.3s. 1897 eligible items had no known source.

Race sweep: windshaper-skyborne 917.6 ± 0.8, tauren 914.0 ± 0.8 (threat_per_second); windshaper-skyborne beats the guide race tauren by 3.6 (0.39%) ± 1.1, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to stamina = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): stamina=1.000 ± 0.020, armor=0.201 ± 0.004, defense=0.962 ± 0.154 per rating point (1 rating = 1%, 0.962 per %), dodge=0.551 ± 0.047 per rating point (12 rating = 1%, 6.609 per %), strength=0.117 ± 0.000, agility=0.485 ± 0.029, attack_power=0.058 ± 0.000, feral_attack_power=0.058 ± 0.000, hit=not significant (0.102 ± 0.033) per rating point (10 rating = 1%, 1.019 per %), crit=0.095 ± 0.014 per rating point (14 rating = 1%, 1.332 per %), expertise=5.868 ± 0.374

| Slot | Item | Source | Score (stamina points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Roostkeeper's Visage (278273) | Hyjal Summit: Sylvestris Dusksong [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Circlet of Restless Dreams (20623, +0.00 DPS) [world]; Warlord's Dragonhide Headdress (231675, +0.00 DPS) [vendor]; Warlord's Dragonhide Headguard (231687, +0.00 DPS) [vendor] |
| neck | Oath of Elune (278538) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eskhandar's Collar (18205, -693.00 DPS) [raid]; Dragonheart Necklace (20622, -799.41 DPS, sim-verified) [world]; Blazefury Medallion (17111, -827.23 DPS) [world] |
| shoulder | Mantle of the Greatstag (278212) | Hyjal Summit: Bandalar, Summit Guardian [raid] | 65.9 stamina points (5426.97 DPS) | yes | Warlord's Dragonhide Shoulders (231684, +0.00 DPS) [vendor]; Warlord's Dragonhide Spaulders (231681, -108.71 DPS) [vendor]; Spaulders of Lost Paths (278421, -464.27 DPS, sim-verified) [raid] |
| back | Omenfur Pelt (278962) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of the Black Thorn (278215, -420.07 DPS) [raid]; Bloodmoon Cloak (12967, -524.65 DPS) [dungeon]; Shroud of Bygone Thrones (278514, -545.63 DPS) [raid] |
| chest | Dreambound Husk (278429) | Hyjal Summit: Nythus the Dreambound [raid] | 78.9 stamina points (6497.42 DPS) | yes | Warlord's Dragonhide Tunic (231674, +0.00 DPS) [vendor]; Warlord's Dragonhide Chestpiece (231686, +0.00 DPS) [vendor]; Tunic of the Restless (278449, -422.20 DPS, sim-verified) [raid] |
| wrist | Astral Bindings (278300) | Hyjal Summit: Anara Chillwind [raid] | 47.5 stamina points (3916.19 DPS) | yes | Bands of the Abyss (278435, -602.81 DPS, sim-verified) [raid]; Dragonspur Wraps (20615, -819.09 DPS) [world]; Magistrate's Cuffs (18726, -914.75 DPS) [dungeon] |
| hands | Grovekeeper Gauntlets (273897) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Dragonhide Gauntlets (231676, +0.00 DPS) [vendor]; General's Dragonhide Grips (231688, +0.00 DPS) [vendor]; Raider Gloves (272099, +0.00 DPS) [vendor] |
| waist | Cord of Ancient Burden (278497) | Hyjal Summit: Ancient of Decay [raid] | 70.8 stamina points (5833.71 DPS) | yes | Shifter's Belt (272396, -2107.78 DPS) [vendor]; Veilpiercer Girdle (280070, -2120.42 DPS) [dungeon]; Winterhide Cinch (278616, -2360.95 DPS, sim-verified) [raid] |
| legs | Leggings of Forgotten Duty (278248) | Hyjal Summit: Ancient of Decay [raid] | 88.2 stamina points (7269.12 DPS) | yes | General's Dragonhide Legguards (231673, +0.00 DPS) [vendor]; General's Dragonhide Leggings (231685, +0.00 DPS) [pvp]; Greatbear Legguards (278958, -420.17 DPS, sim-verified) [raid] |
| feet | Boots of Hidden Tracks (278503) | Hyjal Summit: Old Gloomlurker [raid] | 66.5 stamina points (5479.86 DPS) | yes | General's Dragonhide Treads (231683, +0.00 DPS) [vendor]; General's Dragonhide Greaves (231671, -586.49 DPS) [vendor]; Foreststalker Treads (278480, -806.09 DPS, sim-verified) [raid] |
| finger1 | Naglering (11669) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Myrmidon's Signet (2246, +0.00 DPS) [world_drop]; Gloomrunner's Ring (278426, +0.00 DPS) [raid]; Ring of the Unliving (20624, -543.76 DPS, sim-verified) [world] |
| finger2 | Basaltus' Seal (278269) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of the Unliving (20624, +0.00 DPS) [world]; Myrmidon's Signet (2246, -172.15 DPS) [world_drop]; Gloomrunner's Ring (278426, -241.62 DPS) [raid] |
| trinket1 | Seed of Eternity (278208) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-verified (+903.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Frostwolf Insignia Rank 6 (17909, -527.36 DPS) [quest]; Defiler's Talisman (21115, -792.51 DPS) [rep] |
| trinket2 | Defender's Grip Stabilizer (272440) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Defiler's Talisman (20072, -41.74 DPS) [rep]; Frostwolf Insignia Rank 6 (17909, -413.76 DPS, sim-verified) [quest] |
| main_hand | Ancient Verdict (278991) | The Barrow Deeps: Enslaved Felhunter [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pulverizer (234545, +0.00 DPS) [pvp]; High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; Sorlandris, Branch of a Thousand Shapes (278477, -529.86 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | - | - |  |  |  |

No-known-source sample (15 of 1897, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (tauren, 0000000000000000-51230332023102125510-0550000000000000)

Set DPS (verified): 555.1. Weights run: 10.3s. Verify run: 73.4s. 1897 eligible items had no known source.

Race sweep: windshaper-skyborne 2029.1 ± 2.0, tauren 2013.3 ± 2.0 (threat_per_second); windshaper-skyborne beats the guide race tauren by 15.9 (0.79%) ± 2.8, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to stamina = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): stamina=1.000 ± 0.000, armor=0.230 ± 0.001, defense=1.084 ± 0.195 per rating point (1 rating = 1%, 1.084 per %), dodge=0.619 ± 0.058 per rating point (12 rating = 1%, 7.430 per %), strength=0.129 ± 0.000, agility=0.630 ± 0.038, attack_power=0.059 ± 0.000, feral_attack_power=0.059 ± 0.000, hit=0.221 ± 0.045 per rating point (10 rating = 1%, 2.212 per %), crit=0.133 ± 0.019 per rating point (14 rating = 1%, 1.862 per %), expertise=9.553 ± 0.499

| Slot | Item | Source | Score (stamina points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Roostkeeper's Visage (278273) | Hyjal Summit: Sylvestris Dusksong [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Circlet of Restless Dreams (20623, +0.00 DPS) [world]; Warlord's Dragonhide Headdress (231675, +0.00 DPS) [vendor]; Warlord's Dragonhide Headguard (231687, +0.00 DPS) [vendor] |
| neck | Oath of Elune (278538) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragonheart Necklace (20622, -1319.44 DPS) [world]; Blazefury Medallion (17111, -1350.77 DPS) [world]; Eskhandar's Collar (18205, -1575.72 DPS, sim-verified) [raid] |
| shoulder | Grovekeeper Spaulders (273898) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Dragonhide Shoulders (231684, +0.00 DPS) [vendor]; Spaulders of Lost Paths (278421, +0.00 DPS) [raid]; Mantle of the Greatstag (278212, -950.63 DPS, sim-verified) [raid] |
| back | Omenfur Pelt (278962) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of the Black Thorn (278215, -1071.07 DPS, sim-verified) [raid]; Cloak of the Unerring (278412, -1097.77 DPS) [raid]; Shroud of Bygone Thrones (278514, -1127.12 DPS) [raid] |
| chest | Tunic of the Restless (278449) | Hyjal Summit: Kathris [raid] | 88.4 stamina points (12307.57 DPS) | yes | Warlord's Dragonhide Tunic (231674, +0.00 DPS) [vendor]; Warlord's Dragonhide Chestpiece (231686, +0.00 DPS) [vendor]; Breastplate of Bloodthirst (12757, -1030.32 DPS, sim-verified) [quest] |
| wrist | Astral Bindings (278300) | Hyjal Summit: Anara Chillwind [raid] | 54.0 stamina points (7526.22 DPS) | yes | Forest Stalker's Bracers (19587, -1795.76 DPS) [rep]; Dragonspur Wraps (20615, -1920.42 DPS) [world]; Bands of the Abyss (278435, -2584.33 DPS, sim-verified) [raid] |
| hands | Grovekeeper Gauntlets (273897) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Dragonhide Grips (231688, +0.00 DPS) [vendor]; General's Dragonhide Gauntlets (231676, -276.62 DPS) [vendor]; Raider Gloves (272099, -2056.44 DPS, sim-verified) [vendor] |
| waist | Cord of Ancient Burden (278497) | Hyjal Summit: Ancient of Decay [raid] | 78.1 stamina points (10874.49 DPS) | yes | Shifter's Belt (272396, -3657.73 DPS) [vendor]; Veilpiercer Girdle (280070, -3899.39 DPS) [dungeon]; Winterhide Cinch (278616, -3982.78 DPS, sim-verified) [raid] |
| legs | Greatbear Legguards (278958) | The Barrow Deeps: Elder Tangleclaw [raid] | 98.4 stamina points (13706.79 DPS) | yes | General's Dragonhide Leggings (231685, +0.00 DPS) [pvp]; Leggings of Forgotten Duty (278248, -238.02 DPS) [raid]; General's Dragonhide Legguards (231673, -511.42 DPS) [vendor] |
| feet | Boots of Hidden Tracks (278503) | Hyjal Summit: Old Gloomlurker [raid] | 73.7 stamina points (10271.58 DPS) | yes | General's Dragonhide Treads (231683, -32.53 DPS) [vendor]; General's Dragonhide Greaves (231671, -1420.59 DPS) [vendor]; Foreststalker Treads (278480, -1643.58 DPS, sim-verified) [raid] |
| finger1 | Ring of the Unliving (20624) | Emeriss [world] | sim-verified (+4276.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Basaltus' Seal (278269, -657.08 DPS) [raid]; Gloomrunner's Ring (278426, -657.13 DPS) [raid]; Myrmidon's Signet (2246, -890.43 DPS) [world_drop] |
| finger2 | Naglering (11669) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Myrmidon's Signet (2246, +0.00 DPS) [world_drop]; Gloomrunner's Ring (278426, +0.00 DPS) [raid]; Basaltus' Seal (278269, -1681.03 DPS, sim-verified) [raid] |
| trinket1 | Defender's Grip Stabilizer (272440) | Pix Xizzix [vendor] | sim-verified (+3568.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Frostwolf Insignia Rank 6 (17909, +0.00 DPS) [quest]; Defiler's Talisman (20072, -291.03 DPS) [rep]; Adaptive Combat Assistant (272437, -498.79 DPS) [vendor] |
| trinket2 | Seed of Eternity (278208) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frostwolf Insignia Rank 6 (17909, -832.75 DPS) [quest]; Defiler's Talisman (20072, -1231.01 DPS) [rep]; Fingerbreaker Stamp (276743, -1981.74 DPS, sim-verified) [dungeon] |
| main_hand | Ancient Verdict (278991) | The Barrow Deeps: Enslaved Felhunter [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pulverizer (234545, +0.00 DPS) [pvp]; High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; Sorlandris, Branch of a Thousand Shapes (278477, +0.00 DPS) [raid] |
| off_hand | - | - |  |  |  |
| ranged | - | - |  |  |  |

No-known-source sample (15 of 1897, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

