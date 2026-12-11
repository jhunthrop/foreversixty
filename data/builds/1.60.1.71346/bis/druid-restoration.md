# Raid BiS: Restoration

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 0530200100000000-00000000000000000000-5553005153113210)

Set DPS (verified): 498.5. Weights run: 8.5s. Verify run: 304.3s. 2073 eligible items had no known source.

Race sweep: high-order-skyborne 505.1 ± 0.3, night-elf 498.6 ± 0.3 (heal_score); high-order-skyborne beats the guide race night-elf by 6.5 (1.30%) ± 0.4, beyond error.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.147, intellect=2.924 ± 0.120, spirit=10.015 ± 0.121, mp5=10.704 ± 0.145, crit=0.602 ± 0.037 per rating point (14 rating = 1%, 8.430 per %), spell_haste=not significant (1.084 ± 1.204)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Devout Crown (16693) | Scholomance: Darkmaster Gandling [dungeon] | sim-verified (498.6 DPS) | yes | Feathermoon Headdress (13113, +0.00 DPS) [world_drop]; Living Crown (252561, +0.00 DPS) [crafted]; Wildheart Cowl (16720, -5.49 DPS, sim-verified) [dungeon] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 170.8 healing_power points (14.47 DPS) | yes | Dragon's Eye (10829, -1.70 DPS, sim-verified) [dungeon]; Lei of Lilies (1315, -1.74 DPS) [world_drop]; Lady Alizabeth's Pendant (13002, -1.74 DPS) [world_drop] |
| shoulder | Devout Mantle (16695) | Blackrock Spire: Solakar Flamewreath [dungeon] | sim-verified (498.6 DPS) | yes | Lieutenant Commander's Dragonhide Pauldrons (227201, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Pauldrons (231705, +0.00 DPS) [vendor]; Mantle of the Scarlet Crusade (22405, -5.90 DPS, sim-verified) [dungeon] |
| back | Featherskin Cape (10843) | Avatar of Hakkar [world] | sim-verified (498.6 DPS) | yes | Soulwoven Drape (276072, -1.61 DPS) [dungeon]; Indomitable Cloak (14683, -2.46 DPS) [world_drop]; Ethereal Mist Cape (11873, -2.57 DPS) [quest] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 362.7 healing_power points (30.74 DPS) | yes | Ironfeather Breastplate (15066, -3.46 DPS, sim-verified) [crafted]; Robes of the Exalted (13346, -4.15 DPS) [dungeon]; Ghostweave Vest (14141, -5.74 DPS) [crafted] |
| wrist | Devout Bracers (16697) | Stratholme: Crimson Priest [dungeon] | sim-verified (498.6 DPS) | yes | Wyrmthalak's Shackles (13958, +0.00 DPS) [quest]; Marshal's Dragonhide Bracers (16445, +0.00 DPS) [pvp]; Bleak Howler Armguards (13208, -3.16 DPS, sim-verified) [dungeon] |
| hands | Devout Gloves (16692) | Stratholme: Archivist Galford [dungeon] | sim-verified (498.6 DPS) | yes | Swarmtender's Gloves (275607, +0.00 DPS) [crafted]; Gloves of the Atal'ai Prophet (10808, -0.10 DPS) [dungeon]; Wildheart Gloves (16717, -5.23 DPS, sim-verified) [dungeon] |
| waist | Caretaker's Cord (272398) | Pix Xizzix [vendor] | 263.4 healing_power points (22.32 DPS) | yes | Sash of Mercy (14553, -5.07 DPS, sim-verified) [world_drop]; Marshal's Dragonhide Waistguard (16447, -7.64 DPS) [pvp]; Grimgore Noose (13403, -8.44 DPS) [dungeon] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | sim-verified (498.6 DPS) | yes | Haunting Specter Leggings (11929, -0.23 DPS) [dungeon]; Earthborn Kilt (9402, -0.66 DPS) [world_drop]; Leggings of Arcana (12756, -2.92 DPS, sim-verified) [quest] |
| feet | Devout Sandals (16691) | Stratholme: Maleki the Pallid [dungeon] | sim-verified (498.6 DPS) | yes | Wildheart Boots (16715, -0.25 DPS) [dungeon]; Mooncloth Boots (15802, -1.30 DPS) [crafted]; Sandals of the Insurgent (13111, -7.60 DPS, sim-verified) [world_drop] |
| finger1 | The Postmaster's Seal (13392) | Stratholme: Postmaster Malown [dungeon] | sim-verified (498.6 DPS) | yes | Eye of Adaegus (5266, -0.36 DPS) [world_drop]; Choking Band (11868, -1.00 DPS) [quest]; Naglering (11669, -13.04 DPS, sim-verified) [dungeon] |
| finger2 | Band of the Hierophant (13096) | World drop [world_drop] | sim-verified (498.6 DPS) | yes | Eye of Adaegus (5266, -0.14 DPS) [world_drop]; Choking Band (11868, -0.78 DPS) [quest]; Band of Mending (22334, -2.36 DPS) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (498.6 DPS) | yes | Evonice's Landin' Pilla (18951, -1.70 DPS) [quest]; Burst of Knowledge (11832, -2.93 DPS) [dungeon]; Thunderbrew's Boot Flask (744, -3.40 DPS) [quest] |
| trinket2 | Lucky Shovelnose Tuft (280060) | Blackmaw Hold: Bonesnout the Unbroken [dungeon] | sim-verified (498.6 DPS) | yes | Evonice's Landin' Pilla (18951, -0.67 DPS, sim-verified) [quest]; Burst of Knowledge (11832, -2.08 DPS) [dungeon]; Thunderbrew's Boot Flask (744, -2.55 DPS) [quest] |
| main_hand | Staff of Metanoia (22394) | Scholomance: Jandice Barov [dungeon] | sim-verified (498.6 DPS) | yes | Dancing Sliver (15854, -0.48 DPS) [quest]; Hammer of the Grand Crusader (18717, -1.52 DPS) [dungeon]; Hand of Edward the Odd (2243, -4.25 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Synthesis (272429) | Pix Xizzix [vendor] | sim-verified (498.6 DPS) | yes | Idol of the Moon (23197, -0.82 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2073, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

### Band 60, raid preset (night-elf, 0530200100000000-00000000000000000000-5553005153113210)

Set DPS (verified): 1031.3. Weights run: 20.2s. Verify run: 261.6s. 2073 eligible items had no known source.

Race sweep: high-order-skyborne 1040.1 ± 0.4, night-elf 1031.5 ± 0.5 (heal_score); high-order-skyborne beats the guide race night-elf by 8.6 (0.83%) ± 0.7, beyond error.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.053, intellect=0.933 ± 0.040, spirit=2.126 ± 0.034, mp5=2.063 ± 0.041, crit=0.420 ± 0.014 per rating point (14 rating = 1%, 5.874 per %), spell_haste=not significant (0.034 ± 0.417)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | 119.6 healing_power points (46.15 DPS) | yes | Field Marshal's Dragonhide Headdress (231701, -11.09 DPS) [vendor]; Lieutenant Commander's Dragonhide Headdress (227199, -11.56 DPS) [vendor]; Mooncloth Circlet (14140, -15.86 DPS, sim-verified) [crafted] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 56.1 healing_power points (21.64 DPS) | yes | Dragon's Eye (10829, -4.31 DPS) [dungeon]; Heart of the Fiend (13960, -4.94 DPS) [dungeon]; Animated Chain Necklace (18723, -5.94 DPS, sim-verified) [dungeon] |
| shoulder | Mooncloth Shoulders (14139) | Tailoring [crafted] | 60.4 healing_power points (23.31 DPS) | yes | Lieutenant Commander's Dragonhide Pauldrons (227201, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Pauldrons (231705, +0.00 DPS) [vendor]; Living Shoulders (15061, -0.67 DPS) [crafted] |
| back | Soulwoven Drape (276072) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Caretaker's Cape (19530, -0.97 DPS) [rep]; Featherskin Cape (10843, -1.78 DPS) [world]; Drape of Recovery (272413, -2.42 DPS) [vendor] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 106.1 healing_power points (40.96 DPS) | yes | Robes of the Exalted (13346, -2.37 DPS, sim-verified) [dungeon]; Field Marshal's Dragonhide Tunic (231702, -5.28 DPS) [vendor]; Ironfeather Breastplate (15066, -5.55 DPS) [crafted] |
| wrist | Bleak Howler Armguards (13208) | Blackrock Spire: Gizrul the Slavener [dungeon] | 53.2 healing_power points (20.52 DPS) | yes | Wyrmthalak's Shackles (13958, -1.84 DPS, sim-verified) [quest]; Dryad's Wrist Bindings (19595, -3.40 DPS) [rep]; Earthenweave Cuffs (254131, -3.82 DPS) [crafted] |
| hands | Hands of the Exalted Herald (12554) | Blackrock Depths: Princess Moira Bronzebeard  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wildheart Gloves (16717, -1.50 DPS, sim-verified) [dungeon]; Marshal's Dragonhide Gauntlets (231706, -1.69 DPS) [pvp]; Devout Gloves (16692, -3.15 DPS) [dungeon] |
| waist | Sash of Mercy (14553) | World drop [world_drop] | 78.5 healing_power points (30.30 DPS) | yes | Caretaker's Cord (272398, -1.73 DPS) [vendor]; Wisdom of the Timbermaw (19047, -5.91 DPS) [crafted]; Earthenweave Cord (254077, -11.24 DPS) [crafted] |
| legs | Leggings of Arcana (12756) | Leggings of Arcana [quest] | 101.0 healing_power points (38.96 DPS) | yes | Knight-Captain's Dragonhide Legguards (227200, -3.13 DPS) [vendor]; Marshal's Dragonhide Legguards (231703, -4.73 DPS) [pvp]; Devout Skirt (16694, -6.24 DPS, sim-verified) [dungeon] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 64.7 healing_power points (24.97 DPS) | yes | Faith Healer's Boots (22247, -1.40 DPS, sim-verified) [dungeon]; Marshal's Dragonhide Boots (231698, -1.98 DPS) [pvp]; Devout Sandals (16691, -3.18 DPS) [dungeon] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fordring's Seal (16058, -2.97 DPS) [quest]; The Postmaster's Seal (13392, -3.46 DPS) [dungeon]; Naglering (11669, -18.96 DPS, sim-verified) [dungeon] |
| finger2 | Blessed Band of Light (272407) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fordring's Seal (16058, -2.09 DPS) [quest]; The Postmaster's Seal (13392, -2.58 DPS) [dungeon]; Band of the Damned (276073, -3.85 DPS) [dungeon] |
| trinket1 | Lucky Shovelnose Tuft (280060) | Blackmaw Hold: Bonesnout the Unbroken [dungeon] | sim-verified (+1.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, -0.82 DPS) [quest]; Burst of Knowledge (11832, -0.97 DPS, sim-verified) [dungeon] |
| trinket2 | Serenity Field (272439) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest]; Weakness Analyzer (272438, -1.16 DPS) [vendor] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hammer of the Grand Crusader (18717, -0.31 DPS) [dungeon]; Staff of Metanoia (22394, -1.82 DPS, sim-verified) [dungeon]; Argent Crusader (13249, -4.61 DPS) [quest] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Synthesis (272429) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of the Moon (23197, -2.29 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2073, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

## Horde

### Band 60 (tauren, 0530200100000000-00000000000000000000-5553005153113210)

Set DPS (verified): 496.2. Weights run: 8.5s. Verify run: 303.3s. 2077 eligible items had no known source.

Race sweep: windshaper-skyborne 496.6 ± 0.3, tauren 496.3 ± 0.3 (heal_score); windshaper-skyborne beats the guide race tauren by 0.3 (0.06%) ± 0.4, inside error.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.084, intellect=1.739 ± 0.106, spirit=4.650 ± 0.092, mp5=5.373 ± 0.093, crit=0.800 ± 0.029 per rating point (14 rating = 1%, 11.198 per %), spell_haste=not significant (-0.057 ± 1.286)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | 169.4 healing_power points (31.62 DPS) | yes | Wildheart Cowl (16720, -4.79 DPS, sim-verified) [dungeon]; Champion's Dragonhide Headdress (227205, -4.97 DPS) [vendor]; Warlord's Dragonhide Headdress (231675, -5.19 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 95.8 healing_power points (17.88 DPS) | yes | Dragon's Eye (10829, -1.37 DPS, sim-verified) [dungeon]; Lei of Lilies (1315, -4.86 DPS) [world_drop]; Lady Alizabeth's Pendant (13002, -4.86 DPS) [world_drop] |
| shoulder | Devout Mantle (16695) | Blackrock Spire: Solakar Flamewreath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Champion's Dragonhide Pauldrons (227207, +0.00 DPS) [vendor]; Warlord's Dragonhide Pauldrons (231672, +0.00 DPS) [vendor]; Mantle of the Scarlet Crusade (22405, -18.47 DPS, sim-verified) [dungeon] |
| back | Featherskin Cape (10843) | Avatar of Hakkar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Soulwoven Drape (276072, -0.87 DPS, sim-verified) [dungeon]; Battle Healer's Cloak (19526, -2.90 DPS) [rep]; Shroud of the Exile (15421, -3.14 DPS) [quest] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 189.9 healing_power points (35.45 DPS) | yes | Ironfeather Breastplate (15066, -3.61 DPS, sim-verified) [crafted]; Robes of the Exalted (13346, -3.68 DPS) [dungeon]; Mooncloth Vest (14138, -7.61 DPS) [crafted] |
| wrist | Devout Bracers (16697) | Stratholme: Crimson Priest [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wyrmthalak's Shackles (13958, +0.00 DPS) [quest]; General's Dragonhide Bracers (16553, +0.00 DPS) [pvp]; Bleak Howler Armguards (13208, -15.40 DPS, sim-verified) [dungeon] |
| hands | Devout Gloves (16692) | Stratholme: Archivist Galford [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of the Exalted Herald (12554, -0.38 DPS) [dungeon]; Swarmtender's Gloves (275607, -0.46 DPS) [crafted]; Wildheart Gloves (16717, -17.67 DPS, sim-verified) [dungeon] |
| waist | Caretaker's Cord (272398) | Pix Xizzix [vendor] | 134.6 healing_power points (25.13 DPS) | yes | Sash of Mercy (14553, -5.75 DPS, sim-verified) [world_drop]; Wisdom of the Timbermaw (19047, -6.98 DPS) [crafted]; General's Dragonhide Belt (16556, -8.33 DPS) [pvp] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Dragonhide Legguards (227206, -2.51 DPS) [vendor]; Wolfshear Leggings (13206, -2.76 DPS) [dungeon]; Leggings of Arcana (12756, -15.60 DPS, sim-verified) [quest] |
| feet | Devout Sandals (16691) | Stratholme: Maleki the Pallid [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sandals of the Insurgent (13111, -0.10 DPS) [world_drop]; Wildheart Boots (16715, -0.32 DPS) [dungeon]; Mooncloth Boots (15802, -20.22 DPS, sim-verified) [crafted] |
| finger1 | The Postmaster's Seal (13392) | Stratholme: Postmaster Malown [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -0.55 DPS) [dungeon]; Blessed Band of Light (272407, -1.09 DPS) [vendor]; Naglering (11669, -14.13 DPS, sim-verified) [dungeon] |
| finger2 | Band of the Hierophant (13096) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, +0.00 DPS) [dungeon]; Blessed Band of Light (272407, -0.06 DPS) [vendor]; Eye of Adaegus (5266, -0.43 DPS) [world_drop] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+13.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Evonice's Landin' Pilla (18951, -1.74 DPS) [quest]; Burst of Knowledge (11832, -2.39 DPS) [dungeon]; Shard of the Splithooves (10659, -4.40 DPS) [quest] |
| trinket2 | Lucky Shovelnose Tuft (280060) | Blackmaw Hold: Bonesnout the Unbroken [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Evonice's Landin' Pilla (18951, -1.28 DPS, sim-verified) [quest]; Burst of Knowledge (11832, -1.52 DPS) [dungeon]; Shard of the Splithooves (10659, -3.53 DPS) [quest] |
| main_hand | Staff of Metanoia (22394) | Scholomance: Jandice Barov [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Redemption (22406, -2.26 DPS) [dungeon]; Hammer of the Grand Crusader (18717, -2.63 DPS, sim-verified) [dungeon]; High Warlord's Battle Mace (23464, -3.40 DPS) [vendor] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Synthesis (272429) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of the Moon (23197, -0.95 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2077, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (tauren, 0530200100000000-00000000000000000000-5553005153113210)

Set DPS (verified): 1029.3. Weights run: 20.2s. Verify run: 261.5s. 2077 eligible items had no known source.

Race sweep: tauren 1029.8 ± 0.5, windshaper-skyborne 1029.6 ± 0.4 (heal_score); the guide race tauren is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.053, intellect=0.933 ± 0.040, spirit=2.126 ± 0.034, mp5=2.063 ± 0.041, crit=0.420 ± 0.014 per rating point (14 rating = 1%, 5.874 per %), spell_haste=not significant (0.034 ± 0.417)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | 119.6 healing_power points (46.15 DPS) | yes | Warlord's Dragonhide Headdress (231675, -11.09 DPS) [vendor]; Champion's Dragonhide Headdress (227205, -11.56 DPS) [vendor]; Mooncloth Circlet (14140, -17.00 DPS, sim-verified) [crafted] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 56.1 healing_power points (21.64 DPS) | yes | Dragon's Eye (10829, -4.31 DPS) [dungeon]; Heart of the Fiend (13960, -4.94 DPS) [dungeon]; Animated Chain Necklace (18723, -6.90 DPS, sim-verified) [dungeon] |
| shoulder | Mooncloth Shoulders (14139) | Tailoring [crafted] | 60.4 healing_power points (23.31 DPS) | yes | Champion's Dragonhide Pauldrons (227207, +0.00 DPS) [vendor]; Warlord's Dragonhide Pauldrons (231672, +0.00 DPS) [vendor]; Living Shoulders (15061, -1.91 DPS, sim-verified) [crafted] |
| back | Soulwoven Drape (276072) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battle Healer's Cloak (19526, -0.97 DPS) [rep]; Featherskin Cape (10843, -1.78 DPS) [world]; Drape of Recovery (272413, -2.42 DPS) [vendor] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 106.1 healing_power points (40.96 DPS) | yes | Robes of the Exalted (13346, -2.55 DPS, sim-verified) [dungeon]; Warlord's Dragonhide Tunic (231674, -5.28 DPS) [vendor]; Ironfeather Breastplate (15066, -5.55 DPS) [crafted] |
| wrist | Bleak Howler Armguards (13208) | Blackrock Spire: Gizrul the Slavener [dungeon] | 53.2 healing_power points (20.52 DPS) | yes | Wyrmthalak's Shackles (13958, -1.87 DPS, sim-verified) [quest]; Dryad's Wrist Bindings (19595, -3.40 DPS) [rep]; Earthenweave Cuffs (254131, -3.82 DPS) [crafted] |
| hands | Hands of the Exalted Herald (12554) | Blackrock Depths: Princess Moira Bronzebeard  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Dragonhide Gauntlets (231676, -1.69 DPS) [vendor]; Wildheart Gloves (16717, -2.79 DPS, sim-verified) [dungeon]; Devout Gloves (16692, -3.15 DPS) [dungeon] |
| waist | Sash of Mercy (14553) | World drop [world_drop] | 78.5 healing_power points (30.30 DPS) | yes | Caretaker's Cord (272398, -2.45 DPS, sim-verified) [vendor]; Wisdom of the Timbermaw (19047, -5.91 DPS) [crafted]; Earthenweave Cord (254077, -11.24 DPS) [crafted] |
| legs | Leggings of Arcana (12756) | Leggings of Arcana [quest] | 101.0 healing_power points (38.96 DPS) | yes | Legionnaire's Dragonhide Legguards (227206, -3.13 DPS) [vendor]; General's Dragonhide Legguards (231673, -4.73 DPS) [vendor]; Devout Skirt (16694, -6.24 DPS, sim-verified) [dungeon] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 64.7 healing_power points (24.97 DPS) | yes | Faith Healer's Boots (22247, -1.91 DPS, sim-verified) [dungeon]; General's Dragonhide Boots (231682, -1.98 DPS) [pvp]; Devout Sandals (16691, -3.18 DPS) [dungeon] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fordring's Seal (16058, -2.97 DPS) [quest]; The Postmaster's Seal (13392, -3.46 DPS) [dungeon]; Naglering (11669, -20.55 DPS, sim-verified) [dungeon] |
| finger2 | Blessed Band of Light (272407) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fordring's Seal (16058, -1.92 DPS, sim-verified) [quest]; The Postmaster's Seal (13392, -2.58 DPS) [dungeon]; Royal Seal of Alexis (18022, -3.47 DPS) [quest] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+9.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest]; Serenity Field (272439, +0.00 DPS) [vendor] |
| trinket2 | Lucky Shovelnose Tuft (280060) | Blackmaw Hold: Bonesnout the Unbroken [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, -0.82 DPS) [quest]; Serenity Field (272439, -0.92 DPS) [vendor] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hammer of the Grand Crusader (18717, -0.31 DPS) [dungeon]; Staff of Metanoia (22394, -2.09 DPS, sim-verified) [dungeon]; Argent Crusader (13249, -4.61 DPS) [quest] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Synthesis (272429) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of the Moon (23197, -4.33 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2077, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

