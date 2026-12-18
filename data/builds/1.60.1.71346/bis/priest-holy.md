# Raid BiS: Holy

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 476.4. Weights run: 49.3s. Verify run: 1395.0s. 1439 eligible items had no known source.

Race sweep: human 476.6 ± 0.3, gnome 454.4 ± 0.3, night-elf 441.6 ± 0.3, dwarf 438.0 ± 0.3 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.107, intellect=1.156 ± 0.057, spirit=3.420 ± 0.079, mp5=5.941 ± 0.096, crit=0.329 ± 0.019 per rating point (14 rating = 1%, 4.612 per %), spell_haste=not significant (0.573 ± 0.393)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | sim-verified (+1.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Headdress of Enduring Faith (278318, -0.93 DPS) [raid]; Halo of Transcendence (16921, -1.20 DPS, sim-verified) [raid]; Field Marshal's Satin Hood (231622, -5.00 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Animated Chain Necklace (18723, -2.92 DPS) [dungeon]; Dragon's Eye (10829, -3.03 DPS, sim-verified) [dungeon]; Heart of the Fiend (13960, -3.06 DPS) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Mantle of the Scarlet Crusade (22405, -2.59 DPS) [dungeon]; Shoulders of the First Priestess (279487, -2.61 DPS, sim-verified) [raid] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -3.18 DPS, sim-verified) [world]; Soulwoven Drape (276072, -5.44 DPS) [dungeon]; Featherskin Cape (10843, -5.58 DPS) [world] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 147.2 healing_power points (26.76 DPS) | yes | Robes of the Exalted (13346, -2.05 DPS, sim-verified) [dungeon]; Truefaith Vestments (14154, -3.54 DPS) [crafted]; Robe of Unseen Whispers (278420, -3.89 DPS) [raid] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 86.5 healing_power points (15.72 DPS) | yes | Specterskin Bracers (278434, -2.91 DPS) [raid]; Moonwake Bands (278210, -3.43 DPS) [raid]; Wyrmthalak's Shackles (13958, -5.05 DPS, sim-verified) [quest] |
| hands | Handguards of Conviction (273925) | Tailoring [crafted] | 101.2 healing_power points (18.40 DPS) | yes | Virtuous Mitts (226950, -1.07 DPS, sim-verified) [quest]; Last Seer's Handwraps (278508, -1.77 DPS) [raid]; Hands of the Exalted Herald (12554, -2.57 DPS) [dungeon] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 121.1 healing_power points (22.01 DPS) | yes | Penitent's Cinch (272394, -2.91 DPS) [vendor]; Webwoven Sash (278659, -4.72 DPS) [raid]; Stagspeaker Sash (279491, -5.11 DPS, sim-verified) [raid] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | sim-verified (+6.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Satin Legguards (231626, -1.06 DPS) [vendor]; Wolfshear Leggings (13206, -1.53 DPS) [dungeon]; Devout Skirt (16694, -6.20 DPS, sim-verified) [dungeon] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 88.5 healing_power points (16.09 DPS) | yes | Mooncloth Boots (15802, -0.70 DPS) [crafted]; Devout Sandals (16691, -1.42 DPS) [dungeon]; Mendicant's Slippers (20631, -4.02 DPS, sim-verified) [world] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -4.10 DPS) [dungeon]; Blessed Band of Light (272407, -4.33 DPS) [vendor]; Naglering (11669, -19.01 DPS, sim-verified) [dungeon] |
| finger2 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -0.23 DPS) [vendor]; The Postmaster's Seal (13392, -0.39 DPS) [dungeon]; Band of Mending (22334, -1.09 DPS, sim-verified) [dungeon] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-verified (+1.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Burst of Knowledge (11832, -1.83 DPS, sim-verified) [dungeon]; Lucky Shovelnose Tuft (280060, -3.96 DPS) [dungeon]; Shard of the Splithooves (10659, -4.32 DPS) [quest] |
| trinket2 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+1.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Lucky Shovelnose Tuft (280060, -0.62 DPS) [dungeon]; Shard of the Splithooves (10659, -0.98 DPS) [quest] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Warhammer (23454, -7.23 DPS) [vendor]; Staff of Metanoia (22394, -10.20 DPS) [dungeon]; Redemption (22406, -18.87 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 54.6 healing_power points (9.93 DPS) | yes | Sorrow's Reflection (278667, -5.51 DPS) [raid]; Cairnstone Sliver (9654, -5.77 DPS) [quest]; Wand of Eternal Light (22254, -5.78 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1439, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (human, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 955.6. Weights run: 73.5s. Verify run: 373.5s. 1439 eligible items had no known source.

Race sweep: human 955.3 ± 0.5, gnome 941.6 ± 0.5, night-elf 926.5 ± 0.5, dwarf 925.7 ± 0.5 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.258, intellect=0.790 ± 0.035, spirit=0.981 ± 0.036, mp5=1.991 ± 0.038, crit=0.559 ± 0.034 per rating point (14 rating = 1%, 7.827 per %), spell_haste=not significant (-0.684 ± 0.647)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | 115.8 healing_power points (60.19 DPS) | yes | Field Marshal's Satin Hood (231622, -11.89 DPS) [vendor]; Halo of Transcendence (16921, -12.95 DPS) [raid]; Headdress of Enduring Faith (278318, -23.14 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Animated Chain Necklace (18723, -1.12 DPS) [dungeon]; Heart of the Fiend (13960, -5.31 DPS) [dungeon]; Amulet of the Redeemed (22327, -5.86 DPS) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Field Marshal's Satin Mantle (231628, +0.00 DPS) [pvp]; Shoulders of the First Priestess (279487, +0.00 DPS) [raid] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -2.67 DPS) [world]; Drape of Recovery (272413, -7.95 DPS) [vendor]; Caretaker's Cape (19530, -10.61 DPS) [rep] |
| chest | Truefaith Vestments (14154) | Tailoring [crafted] | 88.7 healing_power points (46.10 DPS) | yes | Field Marshal's Satin Tunic (231624, +0.00 DPS) [vendor]; Robe of Unseen Whispers (278420, -8.24 DPS) [raid]; Virtuous Robe (226945, -8.59 DPS) [quest] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 54.7 healing_power points (28.46 DPS) | yes | Specterskin Bracers (278434, -8.32 DPS) [raid]; Virtuous Bracers (226949, -9.80 DPS) [quest]; Dryad's Wrist Bindings (19595, -10.17 DPS) [rep] |
| hands | Last Seer's Handwraps (278508) | Hyjal Summit: Old Gloomlurker [raid] | 59.4 healing_power points (30.87 DPS) | yes | Marshal's Satin Handwraps (231623, -2.66 DPS) [vendor]; Hands of the Exalted Herald (12554, -3.30 DPS) [dungeon]; Virtuous Mitts (226950, -4.70 DPS) [quest] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 81.8 healing_power points (42.51 DPS) | yes | Stagspeaker Sash (279491, -11.81 DPS) [raid]; Wisdom of the Timbermaw (19047, -16.06 DPS) [crafted]; Penitent's Cinch (272394, -18.32 DPS) [vendor] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | 65.2 healing_power points (33.91 DPS) | yes | Knight-Captain's Satin Legguards (227125, +0.00 DPS) [pvp]; Marshal's Satin Legguards (231626, +0.00 DPS) [vendor]; Senior Designer's Pantaloons (11841, -2.63 DPS) [dungeon] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 57.3 healing_power points (29.76 DPS) | yes | Marshal's Satin Walkers (231627, +0.00 DPS) [vendor]; Snowblind Shoes (19131, -3.85 DPS) [world]; Mooncloth Boots (15802, -4.92 DPS) [crafted] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -4.35 DPS) [raid]; Fordring's Seal (16058, -5.17 DPS) [quest]; Blessed Band of Light (272407, -6.67 DPS) [vendor] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, +0.00 DPS) [raid]; Fordring's Seal (16058, -0.35 DPS) [quest]; Blessed Band of Light (272407, -1.85 DPS) [vendor] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| trinket2 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Serenity Field (272439, +0.00 DPS) [vendor]; Uther's Strength (11302, -0.99 DPS) [world_drop]; Weakness Analyzer (272438, -0.99 DPS) [vendor] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, -20.45 DPS) [world_drop]; Argent Crusader (13249, -27.33 DPS) [quest]; Staff of Metanoia (22394, -27.37 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 27.8 healing_power points (14.44 DPS) | yes | Sorrow's Reflection (278667, -0.97 DPS) [raid]; Wand of Pale Light (278305, -3.01 DPS) [raid]; Wand of Forgotten Wails (278226, -4.81 DPS) [raid] |

No-known-source sample (15 of 1439, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

## Horde

### Band 60 (undead, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 489.3. Weights run: 49.3s. Verify run: 1345.5s. 1434 eligible items had no known source.

Race sweep: undead 488.6 ± 0.3, troll 444.9 ± 0.3 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.107, intellect=1.156 ± 0.057, spirit=3.420 ± 0.079, mp5=5.941 ± 0.096, crit=0.329 ± 0.019 per rating point (14 rating = 1%, 4.612 per %), spell_haste=not significant (0.573 ± 0.393)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | sim-verified (+2.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Headdress of Enduring Faith (278318, -0.93 DPS) [raid]; Halo of Transcendence (16921, -2.08 DPS, sim-verified) [raid]; Warlord's Satin Hood (231635, -5.00 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Animated Chain Necklace (18723, -2.92 DPS) [dungeon]; Heart of the Fiend (13960, -3.06 DPS) [dungeon]; Dragon's Eye (10829, -5.20 DPS, sim-verified) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | sim-verified (+1.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Shoulders of the First Priestess (279487, -1.35 DPS, sim-verified) [raid]; Mantle of the Scarlet Crusade (22405, -2.59 DPS) [dungeon] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -4.25 DPS, sim-verified) [world]; Soulwoven Drape (276072, -5.44 DPS) [dungeon]; Featherskin Cape (10843, -5.58 DPS) [world] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 147.2 healing_power points (26.76 DPS) | yes | Robes of the Exalted (13346, -2.61 DPS, sim-verified) [dungeon]; Truefaith Vestments (14154, -3.54 DPS) [crafted]; Robe of Unseen Whispers (278420, -3.89 DPS) [raid] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 86.5 healing_power points (15.72 DPS) | yes | Specterskin Bracers (278434, -2.91 DPS) [raid]; Moonwake Bands (278210, -3.43 DPS) [raid]; Wyrmthalak's Shackles (13958, -5.02 DPS, sim-verified) [quest] |
| hands | Handguards of Conviction (273925) | Tailoring [crafted] | 101.2 healing_power points (18.40 DPS) | yes | Last Seer's Handwraps (278508, -1.77 DPS) [raid]; Virtuous Mitts (226950, -2.40 DPS, sim-verified) [quest]; Hands of the Exalted Herald (12554, -2.57 DPS) [dungeon] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 121.1 healing_power points (22.01 DPS) | yes | Penitent's Cinch (272394, -2.91 DPS) [vendor]; Stagspeaker Sash (279491, -3.80 DPS, sim-verified) [raid]; Webwoven Sash (278659, -4.72 DPS) [raid] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | sim-verified (+6.9 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Satin Legguards (231634, -1.06 DPS) [vendor]; Wolfshear Leggings (13206, -1.53 DPS) [dungeon]; Devout Skirt (16694, -6.92 DPS, sim-verified) [dungeon] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 88.5 healing_power points (16.09 DPS) | yes | Mooncloth Boots (15802, -0.70 DPS) [crafted]; Devout Sandals (16691, -1.42 DPS) [dungeon]; Mendicant's Slippers (20631, -2.29 DPS, sim-verified) [world] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -4.10 DPS) [dungeon]; Blessed Band of Light (272407, -4.33 DPS) [vendor]; Naglering (11669, -19.93 DPS, sim-verified) [dungeon] |
| finger2 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -0.23 DPS) [vendor]; The Postmaster's Seal (13392, -0.39 DPS) [dungeon]; Band of Mending (22334, -1.00 DPS, sim-verified) [dungeon] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-verified (+19.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, -3.34 DPS) [world_drop]; Lucky Shovelnose Tuft (280060, -3.96 DPS) [dungeon]; Shard of the Splithooves (10659, -4.32 DPS) [quest] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, -1.80 DPS) [dungeon]; Shard of the Splithooves (10659, -2.16 DPS) [quest]; Ankh of Life (1713, -2.34 DPS, sim-verified) [world_drop] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Mace (23464, -7.23 DPS) [vendor]; Staff of Metanoia (22394, -10.20 DPS) [dungeon]; Redemption (22406, -14.13 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 54.6 healing_power points (9.93 DPS) | yes | Sorrow's Reflection (278667, -5.51 DPS) [raid]; Wand of Pale Light (278305, -5.93 DPS) [raid]; Wand of Eternal Light (22254, -6.03 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1434, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 60, raid preset (undead, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 968.6. Weights run: 73.5s. Verify run: 363.8s. 1434 eligible items had no known source.

Race sweep: undead 968.5 ± 0.5, troll 923.8 ± 0.5 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.258, intellect=0.790 ± 0.035, spirit=0.981 ± 0.036, mp5=1.991 ± 0.038, crit=0.559 ± 0.034 per rating point (14 rating = 1%, 7.827 per %), spell_haste=not significant (-0.684 ± 0.647)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | 115.8 healing_power points (60.19 DPS) | yes | Halo of Transcendence (16921, -5.37 DPS, sim-verified) [raid]; Warlord's Satin Hood (231635, -11.89 DPS) [vendor]; Headdress of Enduring Faith (278318, -23.14 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Animated Chain Necklace (18723, -3.90 DPS, sim-verified) [dungeon]; Heart of the Fiend (13960, -5.31 DPS) [dungeon]; Amulet of the Redeemed (22327, -5.86 DPS) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | sim-verified (+2.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Warlord's Satin Mantle (231631, +0.00 DPS) [pvp]; Shoulders of the First Priestess (279487, -2.04 DPS, sim-verified) [raid] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -2.46 DPS, sim-verified) [world]; Drape of Recovery (272413, -7.95 DPS) [vendor]; Battle Healer's Cloak (19526, -10.61 DPS) [rep] |
| chest | Truefaith Vestments (14154) | Tailoring [crafted] | 88.7 healing_power points (46.10 DPS) | yes | Warlord's Satin Tunic (231632, +0.00 DPS) [vendor]; Robe of Unseen Whispers (278420, -2.62 DPS, sim-verified) [raid]; Virtuous Robe (226945, -8.59 DPS) [quest] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 54.7 healing_power points (28.46 DPS) | yes | Specterskin Bracers (278434, -5.87 DPS, sim-verified) [raid]; Virtuous Bracers (226949, -9.80 DPS) [quest]; Dryad's Wrist Bindings (19595, -10.17 DPS) [rep] |
| hands | Last Seer's Handwraps (278508) | Hyjal Summit: Old Gloomlurker [raid] | 59.4 healing_power points (30.87 DPS) | yes | General's Satin Handwraps (231633, -2.66 DPS) [vendor]; Hands of the Exalted Herald (12554, -3.28 DPS, sim-verified) [dungeon]; Virtuous Mitts (226950, -4.70 DPS) [quest] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 81.8 healing_power points (42.51 DPS) | yes | Stagspeaker Sash (279491, -6.85 DPS, sim-verified) [raid]; Wisdom of the Timbermaw (19047, -16.06 DPS) [crafted]; Penitent's Cinch (272394, -18.32 DPS) [vendor] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | 65.2 healing_power points (33.91 DPS) | yes | Legionnaire's Satin Legguards (227123, +0.00 DPS) [pvp]; General's Satin Legguards (231634, +0.00 DPS) [vendor]; Senior Designer's Pantaloons (11841, -4.47 DPS, sim-verified) [dungeon] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 57.3 healing_power points (29.76 DPS) | yes | General's Satin Walkers (231630, +0.00 DPS) [vendor]; Snowblind Shoes (19131, -2.47 DPS, sim-verified) [world]; Mooncloth Boots (15802, -4.92 DPS) [crafted] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -4.82 DPS) [dungeon]; Fordring's Seal (16058, -5.17 DPS) [quest]; Naglering (11669, -21.57 DPS, sim-verified) [dungeon] |
| finger2 | Darkened Apotheosis Signet (280213) | Hyjal Summit: The Wild King [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -0.47 DPS) [dungeon]; Fordring's Seal (16058, -0.82 DPS) [quest]; Blessed Band of Light (272407, -2.32 DPS) [vendor] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-verified (+4.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Serenity Field (272439, +0.00 DPS) [vendor]; Weakness Analyzer (272438, -0.99 DPS) [vendor]; Darkspear Voodoo Seal (272061, -4.36 DPS, sim-verified) [vendor] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (-1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, -17.83 DPS, sim-verified) [world_drop]; Argent Crusader (13249, -27.33 DPS) [quest]; Staff of Metanoia (22394, -27.37 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 27.8 healing_power points (14.44 DPS) | yes | Wand of Pale Light (278305, -3.01 DPS) [raid]; Sorrow's Reflection (278667, -3.09 DPS, sim-verified) [raid]; Wand of Forgotten Wails (278226, -4.81 DPS) [raid] |

No-known-source sample (15 of 1434, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

