# Raid BiS: Restoration

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 0530200100000000-00000000000000000000-5553005153113210)

Set DPS (verified): 529.3. Weights run: 10.1s. Verify run: 322.1s. 1893 eligible items had no known source.

Race sweep: high-order-skyborne 537.4 ± 0.3, night-elf 529.3 ± 0.3 (heal_score); high-order-skyborne beats the guide race night-elf by 8.1 (1.53%) ± 0.4, beyond error.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.147, intellect=2.924 ± 0.120, spirit=10.015 ± 0.121, mp5=10.704 ± 0.145, crit=0.602 ± 0.037 per rating point (14 rating = 1%, 8.430 per %), spell_haste=not significant (1.084 ± 1.204)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Headdress of Enduring Faith (278318) | Hyjal Summit: Elder Minderel [raid] | 365.3 healing_power points (30.96 DPS) | yes | Moonmist Mask (278929, -1.13 DPS, sim-verified) [raid]; Stormrage Cover (16900, -5.19 DPS) [raid]; Hood of Twisted Renewal (278247, -6.50 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragon's Eye (10829, -1.32 DPS, sim-verified) [dungeon]; Lei of Lilies (1315, -1.74 DPS) [world_drop]; Lady Alizabeth's Pendant (13002, -1.74 DPS) [world_drop] |
| shoulder | Sunken Spaulders (278442) | Hyjal Summit: Gharalis the Abyssal [raid] | 242.7 healing_power points (20.57 DPS) | yes | Lieutenant Commander's Dragonhide Pauldrons (227201, -2.84 DPS) [vendor]; Grovekeeper Pauldrons (273894, -3.62 DPS, sim-verified) [crafted]; Field Marshal's Dragonhide Pauldrons (231705, -4.33 DPS) [vendor] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -3.94 DPS) [world]; Cloak of Earth and Sky (279270, -4.70 DPS) [crafted]; Featherskin Cape (10843, -5.37 DPS, sim-verified) [world] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 362.7 healing_power points (30.74 DPS) | yes | Ironfeather Breastplate (15066, -3.33 DPS, sim-verified) [crafted]; Robes of the Exalted (13346, -4.15 DPS) [dungeon]; Ghostweave Vest (14141, -5.74 DPS) [crafted] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | sim-verified (+1.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Wyrmthalak's Shackles (13958, -0.17 DPS) [quest]; Moonwake Bands (278210, -0.66 DPS) [raid]; Bleak Howler Armguards (13208, -1.05 DPS, sim-verified) [dungeon] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Swarmtender's Gloves (275607, -3.71 DPS) [crafted]; Devout Gloves (16692, -3.86 DPS) [dungeon]; Wildheart Gloves (16717, -5.15 DPS, sim-verified) [dungeon] |
| waist | Stagspeaker Sash (279491) | Hyjal Summit: Gharalis the Abyssal [raid] | 274.4 healing_power points (23.26 DPS) | yes | Webwoven Sash (278659, -1.78 DPS) [raid]; Caretaker's Cord (272398, -1.98 DPS, sim-verified) [vendor]; Belt of Restorative Gales (278272, -3.07 DPS) [raid] |
| legs | Leggings of Arcana (12756) | Leggings of Arcana [quest] | 345.9 healing_power points (29.31 DPS) | yes | Haunting Specter Leggings (11929, -4.27 DPS) [dungeon]; Devout Skirt (16694, -4.44 DPS, sim-verified) [dungeon]; Earthborn Kilt (9402, -4.70 DPS) [world_drop] |
| feet | Sandals of the Insurgent (13111) | World drop [world_drop] | 223.7 healing_power points (18.96 DPS) | yes | Devout Sandals (16691, -1.12 DPS) [dungeon]; Wildheart Boots (16715, -1.37 DPS) [dungeon]; Mooncloth Boots (15802, -2.42 DPS) [crafted] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Hierophant (13096, -2.80 DPS) [world_drop]; Eye of Adaegus (5266, -2.94 DPS) [world_drop]; Naglering (11669, -16.90 DPS, sim-verified) [dungeon] |
| finger2 | The Postmaster's Seal (13392) | Stratholme: Postmaster Malown [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of Adaegus (5266, -0.36 DPS) [world_drop]; Choking Band (11868, -1.00 DPS) [quest]; Band of the Hierophant (13096, -1.96 DPS, sim-verified) [world_drop] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+12.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Shard of the Scale (17064, -1.11 DPS) [raid]; Evonice's Landin' Pilla (18951, -1.70 DPS) [quest]; Burst of Knowledge (11832, -2.93 DPS) [dungeon] |
| trinket2 | Lucky Shovelnose Tuft (280060) | Blackmaw Hold: Bonesnout the Unbroken [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Scale (17064, -0.76 DPS, sim-verified) [raid]; Evonice's Landin' Pilla (18951, -0.85 DPS) [quest]; Burst of Knowledge (11832, -2.08 DPS) [dungeon] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Staff of Metanoia (22394, -6.59 DPS) [dungeon]; Dancing Sliver (15854, -7.07 DPS) [quest]; Soulrip Staff (278229, -10.13 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Swiftness (279250) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Synthesis (272429, -1.43 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 1893, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

### Band 60, raid preset (night-elf, 0530200100000000-00000000000000000000-5553005153113210)

Set DPS (verified): 1108.1. Weights run: 9.8s. Verify run: 238.3s. 1893 eligible items had no known source.

Race sweep: high-order-skyborne 1115.3 ± 0.3, night-elf 1108.2 ± 0.5 (heal_score); high-order-skyborne beats the guide race night-elf by 7.1 (0.64%) ± 0.6, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.053, intellect=0.933 ± 0.040, spirit=2.126 ± 0.034, mp5=2.063 ± 0.041, crit=0.420 ± 0.014 per rating point (14 rating = 1%, 5.874 per %), spell_haste=not significant (0.034 ± 0.417)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystal Adorned Crown (19132, +0.00 DPS) [world]; Headdress of Enduring Faith (278318, -4.98 DPS) [raid]; Moonmist Mask (278929, -5.95 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragon's Eye (10829, -4.31 DPS) [dungeon]; Animated Chain Necklace (18723, -4.68 DPS, sim-verified) [dungeon]; Heart of the Fiend (13960, -4.94 DPS) [dungeon] |
| shoulder | Sunken Spaulders (278442) | Hyjal Summit: Gharalis the Abyssal [raid] | 74.5 healing_power points (28.76 DPS) | yes | Field Marshal's Dragonhide Pauldrons (231705, -0.62 DPS) [vendor]; Lieutenant Commander's Dragonhide Pauldrons (227201, -0.63 DPS) [vendor]; Grovekeeper Pauldrons (273894, -2.18 DPS, sim-verified) [crafted] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -3.72 DPS, sim-verified) [world]; Soulwoven Drape (276072, -9.95 DPS) [dungeon]; Caretaker's Cape (19530, -10.92 DPS) [rep] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 106.1 healing_power points (40.96 DPS) | yes | Robes of the Exalted (13346, -2.14 DPS, sim-verified) [dungeon]; Robe of Unseen Whispers (278420, -3.44 DPS) [raid]; Echoesworn Brigandine (278255, -4.70 DPS) [raid] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 69.6 healing_power points (26.88 DPS) | yes | Specterskin Bracers (278434, -5.03 DPS, sim-verified) [raid]; Bleak Howler Armguards (13208, -6.36 DPS) [dungeon]; Wyrmthalak's Shackles (13958, -6.85 DPS) [quest] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Last Seer's Handwraps (278508, -7.90 DPS, sim-verified) [raid]; Hands of the Exalted Herald (12554, -12.85 DPS) [dungeon]; Marshal's Dragonhide Gauntlets (231706, -14.55 DPS) [pvp] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 99.8 healing_power points (38.53 DPS) | yes | Stagspeaker Sash (279491, -4.54 DPS, sim-verified) [raid]; Sash of Mercy (14553, -8.23 DPS) [world_drop]; Caretaker's Cord (272398, -9.96 DPS) [vendor] |
| legs | Leggings of Arcana (12756) | Leggings of Arcana [quest] | 101.0 healing_power points (38.96 DPS) | yes | Knight-Captain's Dragonhide Legguards (227200, -3.13 DPS) [vendor]; Marshal's Dragonhide Legguards (231703, -4.73 DPS) [pvp]; Elderwild Pants (279254, -5.68 DPS, sim-verified) [crafted] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 71.6 healing_power points (27.63 DPS) | yes | Mooncloth Boots (15802, -2.66 DPS) [crafted]; Boots of Fright (20634, -2.75 DPS, sim-verified) [world]; Faith Healer's Boots (22247, -4.20 DPS) [dungeon] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -6.84 DPS) [vendor]; Darkened Apotheosis Signet (280213, -8.20 DPS) [raid]; Naglering (11669, -22.30 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -2.25 DPS) [raid]; Blessed Band of Light (272407, -2.30 DPS, sim-verified) [vendor]; Fordring's Seal (16058, -2.97 DPS) [quest] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+7.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon] |
| trinket2 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest]; Lucky Shovelnose Tuft (280060, -2.33 DPS, sim-verified) [dungeon] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, -17.77 DPS, sim-verified) [world_drop]; Staff of Metanoia (22394, -20.77 DPS) [dungeon]; Hammer of the Grand Crusader (18717, -20.91 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Swiftness (279250) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Synthesis (272429, -5.68 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 1893, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

## Horde

### Band 60 (tauren, 0530200100000000-00000000000000000000-5553005153113210)

Set DPS (verified): 527.5. Weights run: 10.1s. Verify run: 334.6s. 1897 eligible items had no known source.

Race sweep: windshaper-skyborne 527.8 ± 0.2, tauren 527.5 ± 0.3 (heal_score); windshaper-skyborne beats the guide race tauren by 0.3 (0.06%) ± 0.4, inside error.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.147, intellect=2.924 ± 0.120, spirit=10.015 ± 0.121, mp5=10.704 ± 0.145, crit=0.602 ± 0.037 per rating point (14 rating = 1%, 8.430 per %), spell_haste=not significant (1.084 ± 1.204)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Headdress of Enduring Faith (278318) | Hyjal Summit: Elder Minderel [raid] | 365.3 healing_power points (30.96 DPS) | yes | Moonmist Mask (278929, -0.91 DPS, sim-verified) [raid]; Stormrage Cover (16900, -5.19 DPS) [raid]; Hood of Twisted Renewal (278247, -6.50 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragon's Eye (10829, -1.22 DPS, sim-verified) [dungeon]; Lei of Lilies (1315, -1.74 DPS) [world_drop]; Lady Alizabeth's Pendant (13002, -1.74 DPS) [world_drop] |
| shoulder | Sunken Spaulders (278442) | Hyjal Summit: Gharalis the Abyssal [raid] | 242.7 healing_power points (20.57 DPS) | yes | Champion's Dragonhide Pauldrons (227207, -2.84 DPS) [vendor]; Grovekeeper Pauldrons (273894, -3.97 DPS, sim-verified) [crafted]; Warlord's Dragonhide Pauldrons (231672, -4.33 DPS) [vendor] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -3.94 DPS) [world]; Cloak of Earth and Sky (279270, -4.70 DPS) [crafted]; Featherskin Cape (10843, -5.29 DPS, sim-verified) [world] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 362.7 healing_power points (30.74 DPS) | yes | Ironfeather Breastplate (15066, -3.45 DPS, sim-verified) [crafted]; Robes of the Exalted (13346, -4.15 DPS) [dungeon]; Ghostweave Vest (14141, -5.74 DPS) [crafted] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | sim-verified (+1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Wyrmthalak's Shackles (13958, -0.17 DPS) [quest]; Moonwake Bands (278210, -0.66 DPS) [raid]; Bleak Howler Armguards (13208, -1.63 DPS, sim-verified) [dungeon] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Swarmtender's Gloves (275607, -3.71 DPS) [crafted]; Devout Gloves (16692, -3.86 DPS) [dungeon]; Wildheart Gloves (16717, -4.83 DPS, sim-verified) [dungeon] |
| waist | Stagspeaker Sash (279491) | Hyjal Summit: Gharalis the Abyssal [raid] | 274.4 healing_power points (23.26 DPS) | yes | Caretaker's Cord (272398, -1.16 DPS, sim-verified) [vendor]; Webwoven Sash (278659, -1.78 DPS) [raid]; Belt of Restorative Gales (278272, -3.07 DPS) [raid] |
| legs | Leggings of Arcana (12756) | Leggings of Arcana [quest] | 345.9 healing_power points (29.31 DPS) | yes | Devout Skirt (16694, -4.16 DPS, sim-verified) [dungeon]; Haunting Specter Leggings (11929, -4.27 DPS) [dungeon]; Earthborn Kilt (9402, -4.70 DPS) [world_drop] |
| feet | Sandals of the Insurgent (13111) | World drop [world_drop] | 223.7 healing_power points (18.96 DPS) | yes | Devout Sandals (16691, -1.12 DPS) [dungeon]; Wildheart Boots (16715, -1.37 DPS) [dungeon]; Mooncloth Boots (15802, -2.42 DPS) [crafted] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Hierophant (13096, -2.80 DPS) [world_drop]; Eye of Adaegus (5266, -2.94 DPS) [world_drop]; Naglering (11669, -16.72 DPS, sim-verified) [dungeon] |
| finger2 | The Postmaster's Seal (13392) | Stratholme: Postmaster Malown [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of Adaegus (5266, -0.36 DPS) [world_drop]; Ring of Entropy (18543, -1.30 DPS) [world]; Band of the Hierophant (13096, -1.39 DPS, sim-verified) [world_drop] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+12.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Shard of the Scale (17064, -1.11 DPS) [raid]; Evonice's Landin' Pilla (18951, -1.70 DPS) [quest]; Burst of Knowledge (11832, -2.93 DPS) [dungeon] |
| trinket2 | Lucky Shovelnose Tuft (280060) | Blackmaw Hold: Bonesnout the Unbroken [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Scale (17064, -0.27 DPS) [raid]; Evonice's Landin' Pilla (18951, -0.85 DPS) [quest]; Burst of Knowledge (11832, -2.08 DPS) [dungeon] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Staff of Metanoia (22394, -6.59 DPS) [dungeon]; Dancing Sliver (15854, -7.07 DPS) [quest]; Soulrip Staff (278229, -10.40 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Swiftness (279250) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Synthesis (272429, -0.72 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 1897, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (tauren, 0530200100000000-00000000000000000000-5553005153113210)

Set DPS (verified): 1106.5. Weights run: 9.8s. Verify run: 232.1s. 1897 eligible items had no known source.

Race sweep: windshaper-skyborne 1107.0 ± 0.4, tauren 1106.5 ± 0.5 (heal_score); windshaper-skyborne beats the guide race tauren by 0.5 (0.04%) ± 0.6, inside error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.053, intellect=0.933 ± 0.040, spirit=2.126 ± 0.034, mp5=2.063 ± 0.041, crit=0.420 ± 0.014 per rating point (14 rating = 1%, 5.874 per %), spell_haste=not significant (0.034 ± 0.417)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystal Adorned Crown (19132, +0.00 DPS) [world]; Headdress of Enduring Faith (278318, -4.98 DPS) [raid]; Moonmist Mask (278929, -5.95 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Animated Chain Necklace (18723, -3.82 DPS, sim-verified) [dungeon]; Dragon's Eye (10829, -4.31 DPS) [dungeon]; Heart of the Fiend (13960, -4.94 DPS) [dungeon] |
| shoulder | Sunken Spaulders (278442) | Hyjal Summit: Gharalis the Abyssal [raid] | 74.5 healing_power points (28.76 DPS) | yes | Warlord's Dragonhide Pauldrons (231672, -0.62 DPS) [vendor]; Champion's Dragonhide Pauldrons (227207, -0.63 DPS) [vendor]; Grovekeeper Pauldrons (273894, -2.96 DPS) [crafted] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -2.65 DPS, sim-verified) [world]; Soulwoven Drape (276072, -9.95 DPS) [dungeon]; Battle Healer's Cloak (19526, -10.92 DPS) [rep] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 106.1 healing_power points (40.96 DPS) | yes | Robes of the Exalted (13346, -2.06 DPS, sim-verified) [dungeon]; Robe of Unseen Whispers (278420, -3.44 DPS) [raid]; Echoesworn Brigandine (278255, -4.70 DPS) [raid] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 69.6 healing_power points (26.88 DPS) | yes | Specterskin Bracers (278434, -5.01 DPS, sim-verified) [raid]; Bleak Howler Armguards (13208, -6.36 DPS) [dungeon]; Wyrmthalak's Shackles (13958, -6.85 DPS) [quest] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Last Seer's Handwraps (278508, -7.92 DPS, sim-verified) [raid]; Hands of the Exalted Herald (12554, -12.85 DPS) [dungeon]; General's Dragonhide Gauntlets (231676, -14.55 DPS) [vendor] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 99.8 healing_power points (38.53 DPS) | yes | Stagspeaker Sash (279491, -4.50 DPS, sim-verified) [raid]; Sash of Mercy (14553, -8.23 DPS) [world_drop]; Caretaker's Cord (272398, -9.96 DPS) [vendor] |
| legs | Leggings of Arcana (12756) | Leggings of Arcana [quest] | 101.0 healing_power points (38.96 DPS) | yes | Legionnaire's Dragonhide Legguards (227206, -3.13 DPS) [vendor]; Elderwild Pants (279254, -4.13 DPS, sim-verified) [crafted]; General's Dragonhide Legguards (231673, -4.73 DPS) [vendor] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 71.6 healing_power points (27.63 DPS) | yes | Boots of Fright (20634, -1.03 DPS, sim-verified) [world]; Mooncloth Boots (15802, -2.66 DPS) [crafted]; Faith Healer's Boots (22247, -4.20 DPS) [dungeon] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -6.84 DPS) [vendor]; Darkened Apotheosis Signet (280213, -8.20 DPS) [raid]; Naglering (11669, -22.46 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -1.88 DPS, sim-verified) [vendor]; Darkened Apotheosis Signet (280213, -2.25 DPS) [raid]; Fordring's Seal (16058, -2.97 DPS) [quest] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+7.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon] |
| trinket2 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest]; Lucky Shovelnose Tuft (280060, -1.41 DPS, sim-verified) [dungeon] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, -17.18 DPS, sim-verified) [world_drop]; Staff of Metanoia (22394, -20.77 DPS) [dungeon]; Hammer of the Grand Crusader (18717, -20.91 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Swiftness (279250) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Synthesis (272429, -5.36 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 1897, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

