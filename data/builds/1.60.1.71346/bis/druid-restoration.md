# Raid BiS: Restoration

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 0530200100000000-00000000000000000000-5553005153113210)

Set DPS (verified): 531.6. Weights run: 12.9s. Verify run: 349.0s. 1887 eligible items had no known source.

Race sweep: high-order-skyborne 539.0 ± 0.3, night-elf 531.7 ± 0.3 (heal_score); high-order-skyborne beats the guide race night-elf by 7.3 (1.37%) ± 0.4, beyond error.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.139, intellect=1.463 ± 0.107, spirit=4.617 ± 0.115, mp5=5.389 ± 0.128, crit=0.943 ± 0.062 per rating point (14 rating = 1%, 13.201 per %), spell_haste=not significant (1.296 ± 1.678)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Headdress of Enduring Faith (278318) | Hyjal Summit: Elder Minderel [raid] | 186.8 healing_power points (33.76 DPS) | yes | Moonmist Mask (278929, -0.97 DPS) [raid]; Crystal Adorned Crown (19132, -2.59 DPS) [world]; Living Crown (252561, -4.13 DPS) [crafted] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragon's Eye (10829, -0.89 DPS, sim-verified) [dungeon]; Lei of Lilies (1315, -3.84 DPS) [world_drop]; Lady Alizabeth's Pendant (13002, -3.84 DPS) [world_drop] |
| shoulder | Shoulders of the First Priestess (279487) | Hyjal Summit: Anara Chillwind [raid] | 145.8 healing_power points (26.34 DPS) | yes | Sunken Spaulders (278442, -1.74 DPS, sim-verified) [raid]; Lieutenant Commander's Dragonhide Pauldrons (227201, -5.63 DPS) [vendor]; Grovekeeper Pauldrons (273894, -5.77 DPS) [crafted] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -4.29 DPS, sim-verified) [world]; Featherskin Cape (10843, -5.71 DPS) [world]; Soulwoven Drape (276072, -6.23 DPS) [dungeon] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 186.2 healing_power points (33.63 DPS) | yes | Ironfeather Breastplate (15066, -2.98 DPS, sim-verified) [crafted]; Robes of the Exalted (13346, -3.43 DPS) [dungeon]; Robe of Unseen Whispers (278420, -5.80 DPS) [raid] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 102.0 healing_power points (18.43 DPS) | yes | Bleak Howler Armguards (13208, -0.88 DPS, sim-verified) [dungeon]; Wyrmthalak's Shackles (13958, -2.31 DPS) [quest]; Specterskin Bracers (278434, -2.89 DPS) [raid] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wildheart Gloves (16717, -4.41 DPS, sim-verified) [dungeon]; Last Seer's Handwraps (278508, -7.30 DPS) [raid]; Swarmtender's Gloves (275607, -7.58 DPS) [crafted] |
| waist | Stagspeaker Sash (279491) | Hyjal Summit: Gharalis the Abyssal [raid] | 143.5 healing_power points (25.93 DPS) | yes | Belt of Restorative Gales (278272, -0.93 DPS, sim-verified) [raid]; Caretaker's Cord (272398, -1.75 DPS) [vendor]; Webwoven Sash (278659, -3.56 DPS) [raid] |
| legs | Leggings of Arcana (12756) | Leggings of Arcana [quest] | 176.3 healing_power points (31.85 DPS) | yes | Devout Skirt (16694, -4.22 DPS, sim-verified) [dungeon]; Elderwild Pants (279254, -4.61 DPS) [crafted]; Wolfshear Leggings (13206, -6.30 DPS) [dungeon] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Devout Sandals (16691, -0.07 DPS) [dungeon]; Sandals of the Insurgent (13111, -0.08 DPS) [world_drop]; Blackthorne Boots (278501, -0.83 DPS, sim-verified) [raid] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -5.29 DPS) [world]; Band of Mending (22334, -5.33 DPS) [dungeon]; Naglering (11669, -17.16 DPS, sim-verified) [dungeon] |
| finger2 | The Postmaster's Seal (13392) | Stratholme: Postmaster Malown [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -0.66 DPS) [world]; Band of Mending (22334, -0.70 DPS) [dungeon]; Blessed Band of Light (272407, -0.88 DPS) [vendor] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+12.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Shard of the Scale (17064, -0.27 DPS) [raid]; Evonice's Landin' Pilla (18951, -1.67 DPS) [quest]; Burst of Knowledge (11832, -2.22 DPS) [dungeon] |
| trinket2 | Lucky Shovelnose Tuft (280060) | Blackmaw Hold: Bonesnout the Unbroken [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Scale (17064, +0.00 DPS) [raid]; Evonice's Landin' Pilla (18951, -0.89 DPS, sim-verified) [quest]; Burst of Knowledge (11832, -1.39 DPS) [dungeon] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Soulrip Staff (278229, -9.64 DPS, sim-verified) [raid]; Staff of Metanoia (22394, -10.80 DPS) [dungeon]; Hammer of the Grand Crusader (18717, -12.07 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Swiftness (279250) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Synthesis (272429, -0.76 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 1887, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

### Band 60, raid preset (night-elf, 0530200100000000-00000000000000000000-5553005153113210)

Set DPS (verified): 1110.0. Weights run: 11.5s. Verify run: 251.0s. 1887 eligible items had no known source.

Race sweep: high-order-skyborne 1118.1 ± 0.3, night-elf 1110.5 ± 0.5 (heal_score); high-order-skyborne beats the guide race night-elf by 7.6 (0.68%) ± 0.6, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.703, intellect=1.781 ± 0.097, spirit=2.998 ± 0.097, mp5=4.142 ± 0.100, crit=0.945 ± 0.103 per rating point (14 rating = 1%, 13.234 per %), spell_haste=not significant (-0.765 ± 1.854)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystal Adorned Crown (19132, +0.00 DPS) [world]; Stormrage Cover (16900, -0.46 DPS) [raid]; Headdress of Enduring Faith (278318, -0.55 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragon's Eye (10829, -4.85 DPS, sim-verified) [dungeon]; Amulet of the Redeemed (22327, -5.35 DPS) [dungeon]; Animated Chain Necklace (18723, -5.99 DPS) [dungeon] |
| shoulder | Shoulders of the First Priestess (279487) | Hyjal Summit: Anara Chillwind [raid] | 107.0 healing_power points (24.61 DPS) | yes | Sunken Spaulders (278442, -1.57 DPS, sim-verified) [raid]; Field Marshal's Dragonhide Pauldrons (231705, -1.92 DPS) [vendor]; Lieutenant Commander's Dragonhide Pauldrons (227201, -2.49 DPS) [vendor] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -3.23 DPS, sim-verified) [world]; Soulwoven Drape (276072, -7.70 DPS) [dungeon]; Featherskin Cape (10843, -8.16 DPS) [world] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 140.8 healing_power points (32.39 DPS) | yes | Robes of the Exalted (13346, -2.66 DPS) [dungeon]; Robe of Unseen Whispers (278420, -2.70 DPS) [raid]; Echoesworn Brigandine (278255, -3.26 DPS) [raid] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 81.0 healing_power points (18.63 DPS) | yes | Moonwake Bands (278210, -2.81 DPS) [raid]; Specterskin Bracers (278434, -3.68 DPS) [raid]; Bleak Howler Armguards (13208, -4.45 DPS, sim-verified) [dungeon] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Last Seer's Handwraps (278508, -7.53 DPS, sim-verified) [raid]; Hands of the Exalted Herald (12554, -9.05 DPS) [dungeon]; Wildheart Gloves (16717, -9.08 DPS) [dungeon] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 123.9 healing_power points (28.51 DPS) | yes | Stagspeaker Sash (279491, -4.68 DPS, sim-verified) [raid]; Caretaker's Cord (272398, -6.66 DPS) [vendor]; Sash of Mercy (14553, -8.04 DPS) [world_drop] |
| legs | Leggings of Arcana (12756) | Leggings of Arcana [quest] | 140.6 healing_power points (32.35 DPS) | yes | Devout Skirt (16694, -3.90 DPS, sim-verified) [dungeon]; Knight-Captain's Dragonhide Legguards (227200, -4.86 DPS) [vendor]; Grovekeeper Legguards (273892, -5.93 DPS) [crafted] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 91.3 healing_power points (21.02 DPS) | yes | Boots of Fright (20634, -1.38 DPS) [world]; Mendicant's Slippers (20631, -2.06 DPS) [world]; Mooncloth Boots (15802, -3.03 DPS, sim-verified) [crafted] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -5.39 DPS) [world]; Blessed Band of Light (272407, -6.63 DPS) [vendor]; Naglering (11669, -20.82 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -1.49 DPS) [vendor]; The Postmaster's Seal (13392, -1.64 DPS) [dungeon]; Ring of Entropy (18543, -2.68 DPS, sim-verified) [world] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, -1.25 DPS) [world_drop]; Lucky Shovelnose Tuft (280060, -1.51 DPS, sim-verified) [dungeon]; Evonice's Landin' Pilla (18951, -2.63 DPS) [quest] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Lucky Shovelnose Tuft (280060, -0.04 DPS) [dungeon]; Evonice's Landin' Pilla (18951, -0.73 DPS) [quest] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, -15.08 DPS) [world_drop]; Staff of Metanoia (22394, -15.30 DPS) [dungeon]; Hammer of the Grand Crusader (18717, -17.09 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Swiftness (279250) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Synthesis (272429, -5.61 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 1887, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

## Horde

### Band 60 (tauren, 0530200100000000-00000000000000000000-5553005153113210)

Set DPS (verified): 529.5. Weights run: 12.9s. Verify run: 353.9s. 1891 eligible items had no known source.

Race sweep: windshaper-skyborne 529.7 ± 0.3, tauren 529.3 ± 0.3 (heal_score); windshaper-skyborne beats the guide race tauren by 0.4 (0.08%) ± 0.4, beyond error.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.147, intellect=2.924 ± 0.120, spirit=10.015 ± 0.121, mp5=10.704 ± 0.145, crit=0.602 ± 0.037 per rating point (14 rating = 1%, 8.430 per %), spell_haste=not significant (1.084 ± 1.204)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Headdress of Enduring Faith (278318) | Hyjal Summit: Elder Minderel [raid] | 365.3 healing_power points (30.96 DPS) | yes | Moonmist Mask (278929, -0.56 DPS, sim-verified) [raid]; Stormrage Cover (16900, -5.19 DPS) [raid]; Hood of Twisted Renewal (278247, -6.50 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragon's Eye (10829, -1.33 DPS, sim-verified) [dungeon]; Lei of Lilies (1315, -1.74 DPS) [world_drop]; Lady Alizabeth's Pendant (13002, -1.74 DPS) [world_drop] |
| shoulder | Shoulders of the First Priestess (279487) | Hyjal Summit: Anara Chillwind [raid] | 275.4 healing_power points (23.34 DPS) | yes | Sunken Spaulders (278442, -1.67 DPS, sim-verified) [raid]; Grovekeeper Pauldrons (273894, -5.36 DPS) [crafted]; Champion's Dragonhide Pauldrons (227207, -5.61 DPS) [vendor] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -3.94 DPS) [world]; Cloak of Earth and Sky (279270, -4.70 DPS) [crafted]; Featherskin Cape (10843, -5.61 DPS, sim-verified) [world] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 362.7 healing_power points (30.74 DPS) | yes | Ironfeather Breastplate (15066, -3.36 DPS, sim-verified) [crafted]; Robes of the Exalted (13346, -4.15 DPS) [dungeon]; Ghostweave Vest (14141, -5.74 DPS) [crafted] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | sim-verified (+1.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Wyrmthalak's Shackles (13958, -0.17 DPS) [quest]; Moonwake Bands (278210, -0.66 DPS) [raid]; Bleak Howler Armguards (13208, -1.86 DPS, sim-verified) [dungeon] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Swarmtender's Gloves (275607, -3.71 DPS) [crafted]; Devout Gloves (16692, -3.86 DPS) [dungeon]; Wildheart Gloves (16717, -4.39 DPS, sim-verified) [dungeon] |
| waist | Stagspeaker Sash (279491) | Hyjal Summit: Gharalis the Abyssal [raid] | 274.4 healing_power points (23.26 DPS) | yes | Caretaker's Cord (272398, -1.17 DPS, sim-verified) [vendor]; Webwoven Sash (278659, -1.78 DPS) [raid]; Belt of Restorative Gales (278272, -3.07 DPS) [raid] |
| legs | Leggings of Arcana (12756) | Leggings of Arcana [quest] | 345.9 healing_power points (29.31 DPS) | yes | Devout Skirt (16694, -4.23 DPS, sim-verified) [dungeon]; Haunting Specter Leggings (11929, -4.27 DPS) [dungeon]; Earthborn Kilt (9402, -4.70 DPS) [world_drop] |
| feet | Sandals of the Insurgent (13111) | World drop [world_drop] | 223.7 healing_power points (18.96 DPS) | yes | Devout Sandals (16691, -1.12 DPS) [dungeon]; Wildheart Boots (16715, -1.37 DPS) [dungeon]; Mooncloth Boots (15802, -2.42 DPS) [crafted] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Hierophant (13096, -2.80 DPS) [world_drop]; Eye of Adaegus (5266, -2.94 DPS) [world_drop]; Naglering (11669, -16.34 DPS, sim-verified) [dungeon] |
| finger2 | The Postmaster's Seal (13392) | Stratholme: Postmaster Malown [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of Adaegus (5266, -0.36 DPS) [world_drop]; Band of the Hierophant (13096, -1.09 DPS, sim-verified) [world_drop]; Ring of Entropy (18543, -1.30 DPS) [world] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+12.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Shard of the Scale (17064, -1.11 DPS) [raid]; Evonice's Landin' Pilla (18951, -1.70 DPS) [quest]; Burst of Knowledge (11832, -2.93 DPS) [dungeon] |
| trinket2 | Lucky Shovelnose Tuft (280060) | Blackmaw Hold: Bonesnout the Unbroken [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Scale (17064, -0.27 DPS) [raid]; Evonice's Landin' Pilla (18951, -0.85 DPS) [quest]; Burst of Knowledge (11832, -2.08 DPS) [dungeon] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Staff of Metanoia (22394, -6.59 DPS) [dungeon]; Dancing Sliver (15854, -7.07 DPS) [quest]; Soulrip Staff (278229, -10.35 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Swiftness (279250) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Synthesis (272429, -1.19 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 1891, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (tauren, 0530200100000000-00000000000000000000-5553005153113210)

Set DPS (verified): 1109.2. Weights run: 11.5s. Verify run: 247.9s. 1891 eligible items had no known source.

Race sweep: windshaper-skyborne 1109.7 ± 0.3, tauren 1109.0 ± 0.5 (heal_score); windshaper-skyborne beats the guide race tauren by 0.7 (0.07%) ± 0.6, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.703, intellect=1.781 ± 0.097, spirit=2.998 ± 0.097, mp5=4.142 ± 0.100, crit=0.945 ± 0.103 per rating point (14 rating = 1%, 13.234 per %), spell_haste=not significant (-0.765 ± 1.854)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystal Adorned Crown (19132, +0.00 DPS) [world]; Stormrage Cover (16900, -0.46 DPS) [raid]; Headdress of Enduring Faith (278318, -0.55 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Amulet of the Redeemed (22327, -5.35 DPS) [dungeon]; Dragon's Eye (10829, -5.79 DPS, sim-verified) [dungeon]; Animated Chain Necklace (18723, -5.99 DPS) [dungeon] |
| shoulder | Shoulders of the First Priestess (279487) | Hyjal Summit: Anara Chillwind [raid] | 107.0 healing_power points (24.61 DPS) | yes | Sunken Spaulders (278442, -1.47 DPS, sim-verified) [raid]; Warlord's Dragonhide Pauldrons (231672, -1.92 DPS) [vendor]; Champion's Dragonhide Pauldrons (227207, -2.49 DPS) [vendor] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -2.47 DPS, sim-verified) [world]; Soulwoven Drape (276072, -7.70 DPS) [dungeon]; Featherskin Cape (10843, -8.16 DPS) [world] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 140.8 healing_power points (32.39 DPS) | yes | Robes of the Exalted (13346, -1.71 DPS, sim-verified) [dungeon]; Robe of Unseen Whispers (278420, -2.70 DPS) [raid]; Echoesworn Brigandine (278255, -3.26 DPS) [raid] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 81.0 healing_power points (18.63 DPS) | yes | Moonwake Bands (278210, -2.81 DPS) [raid]; Specterskin Bracers (278434, -3.68 DPS) [raid]; Bleak Howler Armguards (13208, -4.29 DPS, sim-verified) [dungeon] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Last Seer's Handwraps (278508, -7.79 DPS, sim-verified) [raid]; Hands of the Exalted Herald (12554, -9.05 DPS) [dungeon]; Wildheart Gloves (16717, -9.08 DPS) [dungeon] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 123.9 healing_power points (28.51 DPS) | yes | Stagspeaker Sash (279491, -4.13 DPS, sim-verified) [raid]; Caretaker's Cord (272398, -6.66 DPS) [vendor]; Sash of Mercy (14553, -8.04 DPS) [world_drop] |
| legs | Leggings of Arcana (12756) | Leggings of Arcana [quest] | 140.6 healing_power points (32.35 DPS) | yes | Devout Skirt (16694, -4.85 DPS, sim-verified) [dungeon]; Legionnaire's Dragonhide Legguards (227206, -4.86 DPS) [vendor]; Grovekeeper Legguards (273892, -5.93 DPS) [crafted] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 91.3 healing_power points (21.02 DPS) | yes | Boots of Fright (20634, -1.38 DPS) [world]; Mooncloth Boots (15802, -1.95 DPS, sim-verified) [crafted]; Mendicant's Slippers (20631, -2.06 DPS) [world] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -5.39 DPS) [world]; Blessed Band of Light (272407, -6.63 DPS) [vendor]; Naglering (11669, -21.36 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -1.49 DPS) [vendor]; The Postmaster's Seal (13392, -1.64 DPS) [dungeon]; Ring of Entropy (18543, -1.87 DPS, sim-verified) [world] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-verified (+9.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, -1.25 DPS) [world_drop]; Burst of Knowledge (11832, -1.91 DPS) [dungeon]; Evonice's Landin' Pilla (18951, -2.63 DPS) [quest] |
| trinket2 | Lucky Shovelnose Tuft (280060) | Blackmaw Hold: Bonesnout the Unbroken [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Evonice's Landin' Pilla (18951, -0.69 DPS) [quest] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, -15.08 DPS) [world_drop]; Staff of Metanoia (22394, -15.30 DPS) [dungeon]; Hammer of the Grand Crusader (18717, -16.73 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of Swiftness (279250) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Synthesis (272429, -5.38 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 1891, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

