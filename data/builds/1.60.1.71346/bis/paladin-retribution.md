# Raid BiS: Retribution

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 05005000200000000-50300000000000000-05233301001301351)

Set DPS (verified): 380.0. Weights run: 8.6s. Verify run: 109.4s. 2312 eligible items had no known source.

Race sweep: human 380.0 ± 0.5, dwarf 378.8 ± 0.5 (dps); the guide race human is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.200 ± 0.005, agility=1.344 ± 0.031, crit=1.923 ± 0.044 per rating point (14 rating = 1%, 26.927 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=14.286 ± 2.714, intellect=4.182 ± 0.149, spell_power=2.107 ± 0.004

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 214.1 attack_power points (22.92 DPS) | yes | Field Marshal's Lamellar Faceguard (16474, -0.49 DPS) [vendor]; Field Marshal's Lamellar Headguard (231648, -3.40 DPS) [vendor]; Judgement Crown (16955, -3.62 DPS, sim-verified) [raid] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jeweled Amulet of Cainwyn (1443, -1.58 DPS) [world_drop]; Beads of Ogre Mojo (22149, -2.68 DPS) [quest]; Shockseed Amulet (278546, -3.63 DPS) [raid] |
| shoulder | Auroral Epaulets (278607) | The Barrow Deeps: Chillhowl [raid] | sim-verified (+4.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Pauldrons of Zin-Azshari (278526, -0.44 DPS) [raid]; Theramore Shoulderpads (271953, -0.47 DPS) [rep]; Theramore Shoulderguards (272957, -4.57 DPS, sim-verified) [rep] |
| back | Sapphiron Drape (17078) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of Bygone Thrones (278514, -0.88 DPS) [raid]; Astral Veil (278539, -1.44 DPS) [raid]; Royal Tribunal Cloak (13376, -1.68 DPS) [dungeon] |
| chest | Starshaper Vestments (278307) | Hyjal Summit: Anara Chillwind [raid] | 194.5 attack_power points (20.83 DPS) | yes | Field Marshal's Lamellar Breastplate (231649, -1.30 DPS) [vendor]; Soulforge Breastplate (226973, -2.59 DPS, sim-verified) [quest]; Jade Inlaid Vestments (20635, -2.84 DPS) [world] |
| wrist | Vambraces of Echoing Stone (279494) | The Barrow Deeps: Amethrax [raid] | 110.8 attack_power points (11.87 DPS) | yes | Blacklight Bracer (19135, -2.64 DPS, sim-verified) [world]; Dryad's Wrist Bindings (19595, -3.32 DPS) [rep]; Dawnbloom Bracers (278545, -3.35 DPS) [raid] |
| hands | Gloves of Unbound Thought (279485) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Storm Gauntlets (12632, +0.00 DPS) [crafted]; Huntmaster's Gauntlets (278277, -1.54 DPS) [raid]; Theramore Handwraps (271945, -1.90 DPS) [rep] |
| waist | Girdle of Soothing Winds (278295) | Hyjal Summit: Sylvestris Dusksong [raid] | 137.8 attack_power points (14.76 DPS) | yes | Flayed Doomguard Belt (19134, -0.66 DPS) [world]; Warbelt of the Wildlord (279497, -1.29 DPS) [raid]; Starcaller Cord (279489, -1.74 DPS) [raid] |
| legs | Miststalker Leggings (278414) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Lamellar Leggings (231647, -0.01 DPS) [vendor]; Marshal's Lamellar Legplates (16475, -1.35 DPS) [vendor]; Ironfeather Leggings (252486, -2.31 DPS, sim-verified) [crafted] |
| feet | Phasewalkers (278301) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Lamellar Boots (16472, +0.00 DPS) [vendor]; Malignant Footguards (20629, +0.00 DPS) [world]; Marshal's Lamellar Sabatons (231652, -0.49 DPS) [vendor] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nighthunt Signet (278547, -0.39 DPS) [raid]; Seal of Rivendare (13345, -1.12 DPS) [dungeon]; Naglering (11669, -11.29 DPS, sim-verified) [dungeon] |
| finger2 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nighthunt Signet (278547, -0.18 DPS) [raid]; Seal of Rivendare (13345, -0.90 DPS) [dungeon]; Dragonslayer's Signet (18403, -0.93 DPS) [quest] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Blackhand's Breadth (13965, -6.23 DPS, sim-verified) [quest] |
| trinket2 | Sanctified Orb (20512) | Forging the Mightstone [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackhand's Breadth (13965, +0.00 DPS) [quest]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Strataspike (278614) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Hexcalibur (278661, -14.40 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Libram of Fervor (23203) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Libram of Invocation (249442, -3.62 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 2312, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak

### Band 60, raid preset (human, 05005000200000000-50300000000000000-05233301001301351)

Set DPS (verified): 873.2. Weights run: 7.6s. Verify run: 115.6s. 2312 eligible items had no known source.

Race sweep: human 873.2 ± 1.0, dwarf 865.8 ± 1.0 (dps); the guide race human is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.420 ± 0.005, agility=2.312 ± 0.048, crit=3.085 ± 0.065 per rating point (14 rating = 1%, 43.196 per %), hit=5.961 ± 0.280 per rating point (10 rating = 1%, 59.612 per %), melee_haste=26.935 ± 3.578, intellect=1.699 ± 0.062, spell_power=1.911 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Soulforge Greathelm (226976) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lionheart Helm (12640, +0.00 DPS) [crafted]; Field Marshal's Lamellar Faceguard (16474, +0.00 DPS) [vendor]; Stalwart Helm (250599, +0.00 DPS) [crafted] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nacreous Shell Necklace (22403, -4.28 DPS, sim-verified) [dungeon]; Skywarden Pendant (278298, -4.51 DPS) [raid]; Star of Mystaria (12103, -4.55 DPS) [dungeon] |
| shoulder | Justice Spaulders (273910) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Thundercrest Pauldrons (278297, +0.00 DPS) [raid]; Pauldrons of the Hollow God (278431, +0.00 DPS) [raid]; Auroral Epaulets (278607, -8.41 DPS, sim-verified) [raid] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Unerring (278412, -0.75 DPS) [raid]; Arcanoweave Cloak (272411, -2.03 DPS) [vendor]; Eskhandar's Pelt (18204, -2.18 DPS) [raid] |
| chest | Soulforge Breastplate (226973) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Breastplate of Bloodthirst (12757, +0.00 DPS) [quest]; Scarletfang Vest (278935, +0.00 DPS) [raid]; Dawn Armor (252483, -6.49 DPS, sim-verified) [crafted] |
| wrist | Soulforge Bracers (226970) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dreamsap Wristguards (278542, +0.00 DPS) [raid]; Vambraces of Echoing Stone (279494, +0.00 DPS) [raid]; Battleborn Armbraces (12936, -4.24 DPS, sim-verified) [dungeon] |
| hands | Soulforge Gauntlets (226975) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; Vaelorian's Clutches (278264, +0.00 DPS) [raid]; Gloves of Holy Might (867, -5.52 DPS, sim-verified) [world_drop] |
| waist | Girdle of the Drowned (278424) | Hyjal Summit: Old Gloomlurker [raid] | 147.2 attack_power points (22.63 DPS) | yes | Warbelt of the Wildlord (279497, -3.95 DPS) [raid]; Soulforge Belt (226971, -4.52 DPS) [quest]; Waistband of Ala'ro (278320, -5.44 DPS, sim-verified) [raid] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sentinel's Plate Legguards (237825, -2.40 DPS) [vendor]; Sentinel's Lamellar Legguards (22753, -3.93 DPS) [rep] |
| feet | Justice Greaves (273911) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Summitrider Footpads (278274, +0.00 DPS) [raid]; Windreaver Greaves (13967, -0.11 DPS) [dungeon]; Bloodmail Boots (14616, -19.37 DPS, sim-verified) [dungeon] |
| finger1 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -2.90 DPS) [vendor]; Mindtear Band (20632, -3.70 DPS) [world]; Naglering (11669, -5.02 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -2.49 DPS) [vendor]; Mindtear Band (20632, -3.29 DPS) [world]; Loop of Lingering Echoes (278433, -3.69 DPS) [raid] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; Heart of Wyrmthalak (22321, -7.57 DPS, sim-verified) [dungeon] |
| trinket2 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; Weakness Analyzer (272438, -9.24 DPS, sim-verified) [vendor] |
| main_hand | Strataspike (278614) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Blackblade of Shahram (12592, -22.23 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Libram of Law (272435) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Libram of Fervor (23203, +0.00 DPS) [world_drop] |

No-known-source sample (15 of 2312, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak

## Horde

### Band 60 (undead, 05005000200000000-50300000000000000-05233301001301351)

Set DPS (verified): 377.7. Weights run: 8.6s. Verify run: 103.9s. 2345 eligible items had no known source.

Race sweep: undead 377.7 ± 0.5 (dps); the guide race undead is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.200 ± 0.005, agility=1.344 ± 0.031, crit=1.923 ± 0.044 per rating point (14 rating = 1%, 26.927 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=14.286 ± 2.714, intellect=4.182 ± 0.149, spell_power=2.107 ± 0.004

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 214.1 attack_power points (22.92 DPS) | yes | Judgement Crown (16955, -3.41 DPS, sim-verified) [raid]; Tempestwing Circlet (278280, -4.48 DPS) [raid]; Helm of the Empty Vessel (278432, -5.26 DPS) [raid] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jeweled Amulet of Cainwyn (1443, -2.61 DPS, sim-verified) [world_drop]; Beads of Ogre Mojo (22149, -2.68 DPS) [quest]; Shockseed Amulet (278546, -3.63 DPS) [raid] |
| shoulder | Auroral Epaulets (278607) | The Barrow Deeps: Chillhowl [raid] | sim-verified (+3.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Pauldrons of Zin-Azshari (278526, -0.44 DPS) [raid]; Darkspear Shoulderpads (272103, -0.47 DPS) [vendor]; Darkspear Shoulderguards (272958, -3.72 DPS, sim-verified) [vendor] |
| back | Sapphiron Drape (17078) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of Bygone Thrones (278514, -0.88 DPS) [raid]; Astral Veil (278539, -1.44 DPS) [raid]; Royal Tribunal Cloak (13376, -1.68 DPS) [dungeon] |
| chest | Starshaper Vestments (278307) | Hyjal Summit: Anara Chillwind [raid] | 194.5 attack_power points (20.83 DPS) | yes | Breastplate of the Drowned Moon (278931, -2.99 DPS) [raid]; Jade Inlaid Vestments (20635, -3.47 DPS, sim-verified) [world]; Aerieguard Breastplate (278296, -5.37 DPS) [raid] |
| wrist | Vambraces of Echoing Stone (279494) | The Barrow Deeps: Amethrax [raid] | 110.8 attack_power points (11.87 DPS) | yes | Dryad's Wrist Bindings (19595, -3.32 DPS) [rep]; Dawnbloom Bracers (278545, -3.35 DPS) [raid]; Blacklight Bracer (19135, -4.43 DPS, sim-verified) [world] |
| hands | Gloves of Unbound Thought (279485) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Raider Handwraps (272097, -1.90 DPS) [vendor]; Gloves of Delusional Power (20618, -2.54 DPS) [world]; Huntmaster's Gauntlets (278277, -3.56 DPS, sim-verified) [raid] |
| waist | Girdle of Soothing Winds (278295) | Hyjal Summit: Sylvestris Dusksong [raid] | 137.8 attack_power points (14.76 DPS) | yes | Flayed Doomguard Belt (19134, -0.66 DPS) [world]; Warbelt of the Wildlord (279497, -1.29 DPS) [raid]; Starcaller Cord (279489, -1.74 DPS) [raid] |
| legs | Miststalker Leggings (278414) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironfeather Leggings (252486, -3.13 DPS) [crafted]; Outrider's Lizardhide Pants (22741, -3.69 DPS) [rep]; Red Dragonscale Leggings (252603, -3.81 DPS) [crafted] |
| feet | Phasewalkers (278301) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Malignant Footguards (20629, +0.00 DPS) [world]; Boots of Fright (20634, -0.89 DPS) [world]; Justice Greaves (273911, -1.24 DPS) [crafted] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nighthunt Signet (278547, -0.39 DPS) [raid]; Seal of Rivendare (13345, -1.12 DPS) [dungeon]; Naglering (11669, -11.92 DPS, sim-verified) [dungeon] |
| finger2 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nighthunt Signet (278547, -0.18 DPS) [raid]; Seal of Rivendare (13345, -0.90 DPS) [dungeon]; Dragonslayer's Signet (18403, -0.93 DPS) [quest] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Second Wind (11819, -2.96 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, -3.30 DPS, sim-verified) [dungeon] |
| main_hand | Strataspike (278614) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; Hexcalibur (278661, -10.61 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Libram of Fervor (23203) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Libram of Invocation (249442, -4.21 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 2345, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh

### Band 60, raid preset (undead, 05005000200000000-50300000000000000-05233301001301351)

Set DPS (verified): 871.8. Weights run: 7.6s. Verify run: 118.6s. 2345 eligible items had no known source.

Race sweep: undead 871.8 ± 1.0 (dps); the guide race undead is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.420 ± 0.005, agility=1.683 ± 0.033, crit=2.257 ± 0.045 per rating point (14 rating = 1%, 31.600 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=21.386 ± 3.043, intellect=1.401 ± 0.005, spell_power=1.886 ± 0.002

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Helm of the Empty Vessel (278432) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Judgement Crown (16955, +0.00 DPS) [raid]; Black Dragonscale Helm (252605, -0.00 DPS) [crafted]; Lionheart Helm (12640, -2.53 DPS) [crafted] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Riptide Pendant (278933, -0.85 DPS) [raid]; Mark of Fordring (15411, -1.88 DPS) [quest]; Lady Maye's Pendant (14558, -3.80 DPS) [world_drop] |
| shoulder | Justice Spaulders (273910) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mantle of the Timbermaw (19050, +0.00 DPS) [crafted]; Defiler's Lamellar Spaulders (20184, +0.00 DPS) [rep]; Pauldrons of Zin-Azshari (278526, -16.39 DPS, sim-verified) [raid] |
| back | Sapphiron Drape (17078) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of Bygone Thrones (278514, -0.16 DPS) [raid]; Cloak of the Unerring (278412, -2.50 DPS) [raid]; Astral Veil (278539, -2.52 DPS) [raid] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 141.8 attack_power points (26.64 DPS) | yes | Vest of the Lightless Sky (278509, -4.55 DPS) [raid]; Onyxia Scale Breastplate (15141, -5.45 DPS) [crafted]; Savage Gladiator Chain (11726, -6.03 DPS) [dungeon] |
| wrist | Vambraces of Echoing Stone (279494) | The Barrow Deeps: Amethrax [raid] | 78.6 attack_power points (14.77 DPS) | yes | Bearclaw Bracers (278322, -2.92 DPS) [raid]; Berserker Bracers (19578, -3.60 DPS) [rep]; Forest Stalker's Bracers (19587, -3.76 DPS) [rep] |
| hands | Grips of Fading Life (278239) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Huntmaster's Gauntlets (278277, -0.41 DPS) [raid]; Longwatch Handguards (278205, -2.83 DPS) [raid]; Starbreaker Gauntlets (278496, -4.33 DPS) [raid] |
| waist | Warbelt of the Wildlord (279497) | The Barrow Deeps: Elder Tangleclaw [raid] | 111.3 attack_power points (20.92 DPS) | yes | Belt of Faded Steps (278416, -4.92 DPS) [raid]; Girdle of the Drowned (278424, -5.26 DPS) [raid]; Vindicator's Belt (272404, -5.69 DPS, sim-verified) [vendor] |
| legs | Champion's Legplates (250598) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Pristine Scorpid Leggings (252606, +0.00 DPS) [crafted]; Miststalker Leggings (278414, -2.05 DPS) [raid]; Undertow Legplates (278932, -3.24 DPS) [raid] |
| feet | Justice Greaves (273911) | Blacksmithing [crafted] | 98.8 attack_power points (18.57 DPS) | yes | Boots of Fright (20634, -3.36 DPS) [world]; Phasewalkers (278301, -4.17 DPS) [raid]; Malignant Footguards (20629, -13.93 DPS, sim-verified) [world] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Loop of Lingering Echoes (278433, -0.50 DPS) [raid]; Ring of Last Light (278311, -2.56 DPS) [raid]; Naglering (11669, -16.53 DPS, sim-verified) [dungeon] |
| finger2 | Ring of Violet Diamonds (278921) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Last Light (278311, -1.25 DPS) [raid]; Nighthunt Signet (278547, -1.78 DPS) [raid]; Loop of Lingering Echoes (278433, -7.62 DPS, sim-verified) [raid] |
| trinket1 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, -5.29 DPS, sim-verified) [vendor] |
| main_hand | Strataspike (278614) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; Blackblade of Shahram (12592, -20.44 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Libram of Invocation (249442) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Libram of Law (272435, +0.00 DPS) [vendor] |

No-known-source sample (15 of 2345, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh

