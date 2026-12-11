# Raid BiS: Holy

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 476.2. Weights run: 31.0s. Verify run: 866.5s. 1441 eligible items had no known source.

Race sweep: human 476.4 ± 0.3, gnome 455.9 ± 0.3, night-elf 444.0 ± 0.3, dwarf 441.2 ± 0.3 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.107, intellect=1.156 ± 0.057, spirit=3.420 ± 0.079, mp5=5.941 ± 0.096, crit=0.329 ± 0.019 per rating point (14 rating = 1%, 4.612 per %), spell_haste=not significant (0.573 ± 0.393)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Halo of Transcendence (16921, -0.83 DPS, sim-verified) [raid]; Headdress of Enduring Faith (278318, -0.93 DPS) [raid]; Field Marshal's Satin Hood (231622, -5.00 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Animated Chain Necklace (18723, -2.92 DPS) [dungeon]; Heart of the Fiend (13960, -3.06 DPS) [dungeon]; Dragon's Eye (10829, -4.54 DPS, sim-verified) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | 89.2 healing_power points (16.22 DPS) | yes | Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Mooncloth Shoulders (14139, -2.65 DPS) [crafted]; Mantle of the Scarlet Crusade (22405, -10.21 DPS, sim-verified) [dungeon] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -4.68 DPS, sim-verified) [world]; Soulwoven Drape (276072, -5.44 DPS) [dungeon]; Featherskin Cape (10843, -5.58 DPS) [world] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 147.2 healing_power points (26.76 DPS) | yes | Robes of the Exalted (13346, -2.54 DPS, sim-verified) [dungeon]; Truefaith Vestments (14154, -3.54 DPS) [crafted]; Robe of Unseen Whispers (278420, -3.89 DPS) [raid] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 86.5 healing_power points (15.72 DPS) | yes | Specterskin Bracers (278434, -2.91 DPS) [raid]; Moonwake Bands (278210, -3.43 DPS) [raid]; Wyrmthalak's Shackles (13958, -4.75 DPS, sim-verified) [quest] |
| hands | Handguards of Conviction (273925) | Tailoring [crafted] | 101.2 healing_power points (18.40 DPS) | yes | Last Seer's Handwraps (278508, -1.77 DPS) [raid]; Hands of the Exalted Herald (12554, -2.57 DPS) [dungeon]; Virtuous Mitts (226950, -7.74 DPS, sim-verified) [quest] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 121.1 healing_power points (22.01 DPS) | yes | Penitent's Cinch (272394, -2.91 DPS) [vendor]; Stagspeaker Sash (279491, -4.58 DPS, sim-verified) [raid]; Webwoven Sash (278659, -4.72 DPS) [raid] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | 120.0 healing_power points (21.82 DPS) | yes | Leggings of Conviction (273924, -0.02 DPS) [crafted]; Marshal's Satin Legguards (231626, -1.08 DPS) [vendor]; Wolfshear Leggings (13206, -1.55 DPS) [dungeon] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 88.5 healing_power points (16.09 DPS) | yes | Mooncloth Boots (15802, -0.70 DPS) [crafted]; Devout Sandals (16691, -1.42 DPS) [dungeon]; Mendicant's Slippers (20631, -4.18 DPS, sim-verified) [world] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -4.10 DPS) [dungeon]; Blessed Band of Light (272407, -4.33 DPS) [vendor]; Naglering (11669, -20.12 DPS, sim-verified) [dungeon] |
| finger2 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -0.23 DPS) [vendor]; The Postmaster's Seal (13392, -0.39 DPS) [dungeon]; Band of Mending (22334, -1.17 DPS, sim-verified) [dungeon] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-verified (+2.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Burst of Knowledge (11832, -2.02 DPS, sim-verified) [dungeon]; Lucky Shovelnose Tuft (280060, -3.96 DPS) [dungeon]; Shard of the Splithooves (10659, -4.32 DPS) [quest] |
| trinket2 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Lucky Shovelnose Tuft (280060, -0.62 DPS) [dungeon]; Shard of the Splithooves (10659, -0.98 DPS) [quest] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Warhammer (23454, -7.23 DPS) [vendor]; Staff of Metanoia (22394, -10.20 DPS) [dungeon]; Redemption (22406, -19.15 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 54.6 healing_power points (9.93 DPS) | yes | Sorrow's Reflection (278667, -5.51 DPS) [raid]; Cairnstone Sliver (9654, -5.77 DPS) [quest]; Wand of Eternal Light (22254, -7.01 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1441, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (human, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 955.6. Weights run: 18.8s. Verify run: 465.2s. 1441 eligible items had no known source.

Race sweep: human 955.3 ± 0.5, gnome 941.6 ± 0.5, night-elf 926.5 ± 0.5, dwarf 925.7 ± 0.5 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.206, intellect=0.820 ± 0.052, spirit=0.922 ± 0.053, mp5=1.989 ± 0.054, crit=0.469 ± 0.037 per rating point (14 rating = 1%, 6.569 per %), spell_haste=not significant (0.961 ± 0.901)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | 115.5 healing_power points (37.56 DPS) | yes | Halo of Transcendence (16921, -4.17 DPS, sim-verified) [raid]; Field Marshal's Satin Hood (231622, -7.23 DPS) [vendor]; Headdress of Enduring Faith (278318, -14.78 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Animated Chain Necklace (18723, -1.94 DPS, sim-verified) [dungeon]; Heart of the Fiend (13960, -3.50 DPS) [dungeon]; Amulet of the Redeemed (22327, -3.71 DPS) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | 53.0 healing_power points (17.24 DPS) | yes | Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Field Marshal's Satin Mantle (231628, +0.00 DPS) [pvp]; Mooncloth Shoulders (14139, -10.47 DPS, sim-verified) [crafted] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -1.07 DPS, sim-verified) [world]; Drape of Recovery (272413, -4.78 DPS) [vendor]; Caretaker's Cape (19530, -6.59 DPS) [rep] |
| chest | Truefaith Vestments (14154) | Tailoring [crafted] | 87.8 healing_power points (28.54 DPS) | yes | Field Marshal's Satin Tunic (231624, +0.00 DPS) [vendor]; Robe of Unseen Whispers (278420, -2.77 DPS, sim-verified) [raid]; Virtuous Robe (226945, -5.61 DPS) [quest] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 54.0 healing_power points (17.56 DPS) | yes | Specterskin Bracers (278434, -5.34 DPS, sim-verified) [raid]; Virtuous Bracers (226949, -6.01 DPS) [quest]; Dryad's Wrist Bindings (19595, -6.17 DPS) [rep] |
| hands | Last Seer's Handwraps (278508) | Hyjal Summit: Old Gloomlurker [raid] | 59.4 healing_power points (19.33 DPS) | yes | Marshal's Satin Handwraps (231623, -1.55 DPS) [vendor]; Gloves of Delusional Power (20618, -3.05 DPS) [world]; Hands of the Exalted Herald (12554, -4.48 DPS, sim-verified) [dungeon] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 81.4 healing_power points (26.47 DPS) | yes | Stagspeaker Sash (279491, -4.44 DPS, sim-verified) [raid]; Wisdom of the Timbermaw (19047, -9.96 DPS) [crafted]; Virtuous Belt (226948, -11.61 DPS) [quest] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | 64.6 healing_power points (21.00 DPS) | yes | Knight-Captain's Satin Legguards (227125, +0.00 DPS) [pvp]; Marshal's Satin Legguards (231626, +0.00 DPS) [vendor]; Senior Designer's Pantaloons (11841, -9.28 DPS, sim-verified) [dungeon] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 57.0 healing_power points (18.53 DPS) | yes | Marshal's Satin Walkers (231627, +0.00 DPS) [vendor]; Snowblind Shoes (19131, -1.95 DPS, sim-verified) [world]; Mooncloth Boots (15802, -3.10 DPS) [crafted] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -2.53 DPS) [raid]; Fordring's Seal (16058, -3.06 DPS) [quest]; Naglering (11669, -21.76 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-verified (+1.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Fordring's Seal (16058, -0.11 DPS) [quest]; Blessed Band of Light (272407, -1.27 DPS) [vendor]; Darkened Apotheosis Signet (280213, -1.91 DPS, sim-verified) [raid] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+9.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| trinket2 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, -0.61 DPS) [world_drop]; Weakness Analyzer (272438, -0.61 DPS) [vendor]; Serenity Field (272439, -2.66 DPS, sim-verified) [vendor] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Argent Crusader (13249, -16.90 DPS) [quest]; Glowing Brightwood Staff (812, -17.12 DPS, sim-verified) [world_drop]; Staff of Metanoia (22394, -17.30 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 27.1 healing_power points (8.83 DPS) | yes | Wand of Pale Light (278305, -1.67 DPS) [raid]; Sorrow's Reflection (278667, -1.82 DPS, sim-verified) [raid]; Wand of Forgotten Wails (278226, -2.73 DPS) [raid] |

No-known-source sample (15 of 1441, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

## Horde

### Band 60 (undead, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 489.3. Weights run: 31.0s. Verify run: 835.6s. 1436 eligible items had no known source.

Race sweep: undead 488.6 ± 0.3, troll 444.9 ± 0.3 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.107, intellect=1.156 ± 0.057, spirit=3.420 ± 0.079, mp5=5.941 ± 0.096, crit=0.329 ± 0.019 per rating point (14 rating = 1%, 4.612 per %), spell_haste=not significant (0.573 ± 0.393)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Headdress of Enduring Faith (278318, -0.93 DPS) [raid]; Halo of Transcendence (16921, -1.37 DPS, sim-verified) [raid]; Warlord's Satin Hood (231635, -5.00 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Animated Chain Necklace (18723, -2.92 DPS) [dungeon]; Heart of the Fiend (13960, -3.06 DPS) [dungeon]; Dragon's Eye (10829, -4.06 DPS, sim-verified) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | 89.2 healing_power points (16.22 DPS) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Mooncloth Shoulders (14139, -2.65 DPS) [crafted]; Mantle of the Scarlet Crusade (22405, -10.55 DPS, sim-verified) [dungeon] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -4.15 DPS, sim-verified) [world]; Soulwoven Drape (276072, -5.44 DPS) [dungeon]; Featherskin Cape (10843, -5.58 DPS) [world] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 147.2 healing_power points (26.76 DPS) | yes | Robes of the Exalted (13346, -2.72 DPS, sim-verified) [dungeon]; Truefaith Vestments (14154, -3.54 DPS) [crafted]; Robe of Unseen Whispers (278420, -3.89 DPS) [raid] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 86.5 healing_power points (15.72 DPS) | yes | Specterskin Bracers (278434, -2.91 DPS) [raid]; Moonwake Bands (278210, -3.43 DPS) [raid]; Wyrmthalak's Shackles (13958, -4.48 DPS, sim-verified) [quest] |
| hands | Handguards of Conviction (273925) | Tailoring [crafted] | 101.2 healing_power points (18.40 DPS) | yes | Last Seer's Handwraps (278508, -1.77 DPS) [raid]; Hands of the Exalted Herald (12554, -2.57 DPS) [dungeon]; Virtuous Mitts (226950, -10.62 DPS, sim-verified) [quest] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 121.1 healing_power points (22.01 DPS) | yes | Penitent's Cinch (272394, -2.91 DPS) [vendor]; Stagspeaker Sash (279491, -4.60 DPS, sim-verified) [raid]; Webwoven Sash (278659, -4.72 DPS) [raid] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | sim-verified (+0.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Devout Skirt (16694, -0.73 DPS, sim-verified) [dungeon]; General's Satin Legguards (231634, -1.06 DPS) [vendor]; Wolfshear Leggings (13206, -1.53 DPS) [dungeon] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 88.5 healing_power points (16.09 DPS) | yes | Mooncloth Boots (15802, -0.70 DPS) [crafted]; Devout Sandals (16691, -1.42 DPS) [dungeon]; Mendicant's Slippers (20631, -1.92 DPS, sim-verified) [world] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -4.10 DPS) [dungeon]; Blessed Band of Light (272407, -4.33 DPS) [vendor]; Naglering (11669, -19.31 DPS, sim-verified) [dungeon] |
| finger2 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -0.01 DPS) [dungeon]; Blessed Band of Light (272407, -0.23 DPS) [vendor]; The Postmaster's Seal (13392, -0.39 DPS) [dungeon] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-verified (+20.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, -3.34 DPS) [world_drop]; Lucky Shovelnose Tuft (280060, -3.96 DPS) [dungeon]; Shard of the Splithooves (10659, -4.32 DPS) [quest] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, -1.53 DPS, sim-verified) [world_drop]; Lucky Shovelnose Tuft (280060, -1.80 DPS) [dungeon]; Shard of the Splithooves (10659, -2.16 DPS) [quest] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Mace (23464, -7.23 DPS) [vendor]; Staff of Metanoia (22394, -10.20 DPS) [dungeon]; Redemption (22406, -13.91 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 54.6 healing_power points (9.93 DPS) | yes | Wand of Eternal Light (22254, -5.26 DPS, sim-verified) [dungeon]; Sorrow's Reflection (278667, -5.51 DPS) [raid]; Wand of Pale Light (278305, -5.93 DPS) [raid] |

No-known-source sample (15 of 1436, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 60, raid preset (undead, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 968.6. Weights run: 18.8s. Verify run: 458.2s. 1436 eligible items had no known source.

Race sweep: undead 968.5 ± 0.5, troll 923.8 ± 0.5 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.206, intellect=0.820 ± 0.052, spirit=0.922 ± 0.053, mp5=1.989 ± 0.054, crit=0.469 ± 0.037 per rating point (14 rating = 1%, 6.569 per %), spell_haste=not significant (0.961 ± 0.901)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | 115.5 healing_power points (37.56 DPS) | yes | Warlord's Satin Hood (231635, -7.23 DPS) [vendor]; Halo of Transcendence (16921, -8.29 DPS, sim-verified) [raid]; Headdress of Enduring Faith (278318, -14.78 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Heart of the Fiend (13960, -3.50 DPS) [dungeon]; Animated Chain Necklace (18723, -3.69 DPS, sim-verified) [dungeon]; Amulet of the Redeemed (22327, -3.71 DPS) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | 53.0 healing_power points (17.24 DPS) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Warlord's Satin Mantle (231631, +0.00 DPS) [pvp]; Mooncloth Shoulders (14139, -9.70 DPS, sim-verified) [crafted] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -2.79 DPS, sim-verified) [world]; Drape of Recovery (272413, -4.78 DPS) [vendor]; Battle Healer's Cloak (19526, -6.59 DPS) [rep] |
| chest | Truefaith Vestments (14154) | Tailoring [crafted] | 87.8 healing_power points (28.54 DPS) | yes | Warlord's Satin Tunic (231632, +0.00 DPS) [vendor]; Robe of Unseen Whispers (278420, -4.87 DPS, sim-verified) [raid]; Virtuous Robe (226945, -5.61 DPS) [quest] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 54.0 healing_power points (17.56 DPS) | yes | Specterskin Bracers (278434, -5.96 DPS, sim-verified) [raid]; Virtuous Bracers (226949, -6.01 DPS) [quest]; Dryad's Wrist Bindings (19595, -6.17 DPS) [rep] |
| hands | Last Seer's Handwraps (278508) | Hyjal Summit: Old Gloomlurker [raid] | 59.4 healing_power points (19.33 DPS) | yes | General's Satin Handwraps (231633, -1.55 DPS) [vendor]; Gloves of Delusional Power (20618, -3.05 DPS) [world]; Hands of the Exalted Herald (12554, -3.79 DPS, sim-verified) [dungeon] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 81.4 healing_power points (26.47 DPS) | yes | Stagspeaker Sash (279491, -8.06 DPS, sim-verified) [raid]; Wisdom of the Timbermaw (19047, -9.96 DPS) [crafted]; Virtuous Belt (226948, -11.61 DPS) [quest] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | 64.6 healing_power points (21.00 DPS) | yes | Legionnaire's Satin Legguards (227123, +0.00 DPS) [pvp]; General's Satin Legguards (231634, +0.00 DPS) [vendor]; Senior Designer's Pantaloons (11841, -9.09 DPS, sim-verified) [dungeon] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 57.0 healing_power points (18.53 DPS) | yes | General's Satin Walkers (231630, +0.00 DPS) [vendor]; Mooncloth Boots (15802, -3.10 DPS) [crafted]; Snowblind Shoes (19131, -3.73 DPS, sim-verified) [world] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -2.95 DPS) [dungeon]; Fordring's Seal (16058, -3.06 DPS) [quest]; Naglering (11669, -21.97 DPS, sim-verified) [dungeon] |
| finger2 | Darkened Apotheosis Signet (280213) | Hyjal Summit: The Wild King [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fordring's Seal (16058, -0.53 DPS) [quest]; Blessed Band of Light (272407, -1.69 DPS) [vendor]; Band of Mending (22334, -1.98 DPS, sim-verified) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+10.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| trinket2 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, -0.61 DPS) [world_drop]; Weakness Analyzer (272438, -0.61 DPS) [vendor]; Serenity Field (272439, -6.08 DPS, sim-verified) [vendor] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, -16.68 DPS, sim-verified) [world_drop]; Argent Crusader (13249, -16.90 DPS) [quest]; Staff of Metanoia (22394, -17.30 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 27.1 healing_power points (8.83 DPS) | yes | Wand of Pale Light (278305, -1.67 DPS) [raid]; Wand of Forgotten Wails (278226, -2.73 DPS) [raid]; Sorrow's Reflection (278667, -2.94 DPS, sim-verified) [raid] |

No-known-source sample (15 of 1436, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

