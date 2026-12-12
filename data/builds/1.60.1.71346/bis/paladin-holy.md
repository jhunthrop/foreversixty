# Raid BiS: Holy

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 50320215012101251-50322000000000000-05030000000000000)

Set DPS (verified): 311.6. Weights run: 13.4s. Verify run: 712.9s. 2306 eligible items had no known source.

Race sweep: human 311.4 ± 0.3, dwarf 302.8 ± 0.3 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.188, intellect=1.491 ± 0.032, spirit=1.030 ± 0.018, mp5=6.236 ± 0.029, crit=1.083 ± 0.045 per rating point (14 rating = 1%, 15.156 per %), spell_haste=not significant (1.524 ± 0.639)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Deviate Growth Cap (20628) | Lethon [world] | 149.9 healing_power points (35.36 DPS) | yes | Crystal Adorned Crown (19132, -6.07 DPS, sim-verified) [world]; Crystalheart Skullcap (278914, -8.36 DPS) [raid]; Living Crown (252561, -8.41 DPS) [crafted] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tooth of Gnarr (13141, -1.01 DPS, sim-verified) [dungeon]; Animated Chain Necklace (18723, -3.52 DPS) [dungeon]; Stormpike Sage's Pendant (19098, -3.60 DPS) [rep] |
| shoulder | Gravesilk Mantle (278942) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 80.3 healing_power points (18.94 DPS) | yes | Lieutenant Commander's Lamellar Pauldrons (227148, -0.88 DPS) [vendor]; Mantle of Lost Hope (22234, -2.66 DPS, sim-verified) [dungeon]; Field Marshal's Lamellar Pauldrons (231645, -3.41 DPS) [pvp] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -0.29 DPS) [world]; Drape of Recovery (272413, -0.92 DPS) [vendor]; Gracious Cape (18743, -1.18 DPS) [dungeon] |
| chest | Gloomhide Chestguard (278422) | Hyjal Summit: Old Gloomlurker [raid] | 115.4 healing_power points (27.23 DPS) | yes | Field Marshal's Lamellar Chestplate (231641, -1.01 DPS) [pvp]; Knight-Captain's Lamellar Chestplate (227151, -3.05 DPS) [vendor]; Breastplate of Salvation (250601, -5.09 DPS, sim-verified) [crafted] |
| wrist | Deepwell Armguards (278657) | The Barrow Deeps: Chillhowl [raid] | 65.9 healing_power points (15.53 DPS) | yes | Loomguard Armbraces (13969, -2.07 DPS, sim-verified) [dungeon]; Shackles of Lost Sisters (278505, -2.47 DPS) [raid]; Vambraces of Echoing Stone (279494, -3.96 DPS) [raid] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, -2.74 DPS, sim-verified) [world]; Last Seer's Handwraps (278508, -4.42 DPS) [raid]; Marshal's Lamellar Gloves (231643, -5.98 DPS) [pvp] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 92.3 healing_power points (21.77 DPS) | yes | Stagspeaker Sash (279491, -5.27 DPS, sim-verified) [raid]; Feralsurge Girdle (18104, -6.13 DPS) [dungeon]; Girdle of Soothing Winds (278295, -6.21 DPS) [raid] |
| legs | Moonwoven Leggings (278203) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legplates of Mourning (278474, -0.62 DPS, sim-verified) [raid]; Martyr's Legplates (250600, -1.60 DPS) [crafted]; Knight-Captain's Lamellar Legguards (227150, -3.58 DPS) [vendor] |
| feet | Fallen Grove Sabatons (278253) | Hyjal Summit: Ancient of Decay [raid] | 104.8 healing_power points (24.70 DPS) | yes | Boots of Gentle Rain (279492, -2.47 DPS) [raid]; Mendicant's Slippers (20631, -2.61 DPS, sim-verified) [world]; Broodweaver's Sabatons (279496, -4.22 DPS) [raid] |
| finger1 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -2.95 DPS) [raid]; Band of Mending (22334, -3.26 DPS) [dungeon]; Naglering (11669, -13.95 DPS, sim-verified) [dungeon] |
| finger2 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -2.70 DPS, sim-verified) [raid]; Band of Mending (22334, -2.74 DPS) [dungeon]; Band of Rumination (18103, -3.04 DPS) [dungeon] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-verified (+14.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Shard of the Splithooves (10659, -5.88 DPS) [quest]; Enriched Seal (271903, -7.35 DPS) [rep]; Serenity Field (272439, -9.75 DPS) [vendor] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, -3.20 DPS, sim-verified) [quest]; Enriched Seal (271903, -4.41 DPS) [rep]; Serenity Field (272439, -6.81 DPS) [vendor] |
| main_hand | Hammer of the Grand Crusader (18717) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Warhammer (23454, +0.00 DPS) [vendor]; Hand of Edward the Odd (2243, -0.87 DPS, sim-verified) [world_drop]; Hammer of Divine Might (22333, -4.13 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Libram of Infusion (279248) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Libram of Fervor (23203, +0.00 DPS) [world_drop] |

No-known-source sample (15 of 2306, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak

### Band 60, raid preset (human, 50320215012101251-50322000000000000-05030000000000000)

Set DPS (verified): 781.0. Weights run: 7.3s. Verify run: 342.8s. 2306 eligible items had no known source.

Race sweep: human 780.4 ± 0.6, dwarf 766.5 ± 0.6 (heal_score); the guide race human is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.573, intellect=1.534 ± 0.068, spirit=0.502 ± 0.063, mp5=2.516 ± 0.074, crit=1.314 ± 0.080 per rating point (14 rating = 1%, 18.395 per %), spell_haste=not significant (5.120 ± 1.348)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Deviate Growth Cap (20628) | Lethon [world] | 124.0 healing_power points (52.21 DPS) | yes | Crystal Adorned Crown (19132, -6.08 DPS, sim-verified) [world]; Living Crown (252561, -6.89 DPS) [crafted]; Field Marshal's Lamellar Helmet (231640, -8.36 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tooth of Gnarr (13141, -4.72 DPS) [dungeon]; Whisperchain Amulet (278453, -5.15 DPS) [raid]; Lady Maye's Pendant (14558, -7.99 DPS, sim-verified) [world_drop] |
| shoulder | Gravesilk Mantle (278942) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 66.1 healing_power points (27.82 DPS) | yes | Field Marshal's Lamellar Pauldrons (231645, +0.00 DPS) [pvp]; Lieutenant Commander's Lamellar Pauldrons (227148, -0.02 DPS) [vendor]; Spritewing Mantle (278263, -3.55 DPS, sim-verified) [raid] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, +0.00 DPS) [world]; Sapphiron Drape (17078, -4.51 DPS) [raid]; Drape of Recovery (272413, -4.93 DPS) [vendor] |
| chest | Gloomhide Chestguard (278422) | Hyjal Summit: Old Gloomlurker [raid] | 103.0 healing_power points (43.36 DPS) | yes | Field Marshal's Lamellar Chestplate (231641, +0.00 DPS) [pvp]; Knight-Captain's Lamellar Chestplate (227151, -7.72 DPS) [vendor]; Starshaper Vestments (278307, -8.99 DPS, sim-verified) [raid] |
| wrist | Vambraces of Echoing Stone (279494) | The Barrow Deeps: Amethrax [raid] | 52.8 healing_power points (22.23 DPS) | yes | Shackles of Lost Sisters (278505, -1.80 DPS) [raid]; Loomguard Armbraces (13969, -2.32 DPS) [dungeon]; Deepwell Armguards (278657, -3.64 DPS, sim-verified) [raid] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Lamellar Gloves (231643, -5.72 DPS) [pvp]; Last Seer's Handwraps (278508, -7.97 DPS, sim-verified) [raid]; Theramore Handwraps (271945, -8.49 DPS) [rep] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 85.5 healing_power points (36.01 DPS) | yes | Girdle of Soothing Winds (278295, -6.91 DPS, sim-verified) [raid]; Girdle of Living Granite (278268, -10.74 DPS) [raid]; Flayed Doomguard Belt (19134, -10.74 DPS) [world] |
| legs | Martyr's Legplates (250600) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Lamellar Legguards (231639, -1.45 DPS) [vendor]; Miststalker Leggings (278414, -4.91 DPS, sim-verified) [raid]; Legplates of Mourning (278474, -5.92 DPS) [raid] |
| feet | Broodweaver's Sabatons (279496) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 87.5 healing_power points (36.83 DPS) | yes | Boots of Gentle Rain (279492, -7.59 DPS, sim-verified) [raid]; Justice Treads (273915, -9.11 DPS) [crafted]; Blackthorne Boots (278501, -11.18 DPS) [raid] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -1.93 DPS) [raid]; Fordring's Seal (16058, -3.23 DPS) [quest]; Naglering (11669, -24.39 DPS, sim-verified) [dungeon] |
| finger2 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fordring's Seal (16058, -1.43 DPS) [quest]; Band of Mending (22334, -2.04 DPS) [dungeon]; Darkened Apotheosis Signet (280213, -2.40 DPS, sim-verified) [raid] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (+9.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| trinket2 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, -2.12 DPS) [dungeon]; Weakness Analyzer (272438, -3.01 DPS) [vendor]; Serenity Field (272439, -5.69 DPS, sim-verified) [vendor] |
| main_hand | Hammer of the Grand Crusader (18717) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hammer of Divine Might (22333, -4.92 DPS, sim-verified) [dungeon]; Gravetoll Gavel (276069, -7.44 DPS) [dungeon]; Grand Marshal's Warhammer (23454, -24.02 DPS) [vendor] |
| off_hand | - | - |  |  |  |
| ranged | Libram of Infusion (279248) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Libram of Fervor (23203, -2.53 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2306, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak

## Horde

### Band 60 (undead, 50320215012101251-50322000000000000-05030000000000000)

Set DPS (verified): 303.7. Weights run: 13.4s. Verify run: 704.4s. 2339 eligible items had no known source.

Race sweep: undead 303.7 ± 0.3 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.188, intellect=1.491 ± 0.032, spirit=1.030 ± 0.018, mp5=6.236 ± 0.029, crit=1.083 ± 0.045 per rating point (14 rating = 1%, 15.156 per %), spell_haste=not significant (1.524 ± 0.639)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Deviate Growth Cap (20628) | Lethon [world] | 149.9 healing_power points (35.36 DPS) | yes | Crystal Adorned Crown (19132, -6.08 DPS, sim-verified) [world]; Crystalheart Skullcap (278914, -8.36 DPS) [raid]; Living Crown (252561, -8.41 DPS) [crafted] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tooth of Gnarr (13141, -0.97 DPS, sim-verified) [dungeon]; Animated Chain Necklace (18723, -3.52 DPS) [dungeon]; Frostwolf Advisor's Pendant (19096, -3.60 DPS) [rep] |
| shoulder | Gravesilk Mantle (278942) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 80.3 healing_power points (18.94 DPS) | yes | Mantle of Lost Hope (22234, -3.17 DPS, sim-verified) [dungeon]; Defiler's Epaulets (20176, -4.25 DPS) [rep]; Patient Terror Pauldrons (278425, -4.47 DPS) [raid] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -0.29 DPS) [world]; Drape of Recovery (272413, -0.92 DPS) [vendor]; Gracious Cape (18743, -1.18 DPS) [dungeon] |
| chest | Gloomhide Chestguard (278422) | Hyjal Summit: Old Gloomlurker [raid] | 115.4 healing_power points (27.23 DPS) | yes | Breastplate of Salvation (250601, -4.88 DPS, sim-verified) [crafted]; Robe of Unseen Whispers (278420, -6.85 DPS) [raid]; Aerieguard Breastplate (278296, -7.01 DPS) [raid] |
| wrist | Deepwell Armguards (278657) | The Barrow Deeps: Chillhowl [raid] | 65.9 healing_power points (15.53 DPS) | yes | Loomguard Armbraces (13969, -1.54 DPS, sim-verified) [dungeon]; Shackles of Lost Sisters (278505, -2.47 DPS) [raid]; Vambraces of Echoing Stone (279494, -3.96 DPS) [raid] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, -2.00 DPS, sim-verified) [world]; Last Seer's Handwraps (278508, -4.42 DPS) [raid]; Gauntlets of Lunar Resolve (278310, -6.25 DPS) [raid] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 92.3 healing_power points (21.77 DPS) | yes | Stagspeaker Sash (279491, -5.20 DPS, sim-verified) [raid]; Feralsurge Girdle (18104, -6.13 DPS) [dungeon]; Girdle of Soothing Winds (278295, -6.21 DPS) [raid] |
| legs | Moonwoven Leggings (278203) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legplates of Mourning (278474, -0.57 DPS, sim-verified) [raid]; Martyr's Legplates (250600, -1.60 DPS) [crafted]; Leggings of the Demented Mind (20638, -5.65 DPS) [world] |
| feet | Fallen Grove Sabatons (278253) | Hyjal Summit: Ancient of Decay [raid] | 104.8 healing_power points (24.70 DPS) | yes | Mendicant's Slippers (20631, -1.78 DPS, sim-verified) [world]; Boots of Gentle Rain (279492, -2.47 DPS) [raid]; Broodweaver's Sabatons (279496, -4.22 DPS) [raid] |
| finger1 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -2.95 DPS) [raid]; Band of Mending (22334, -3.26 DPS) [dungeon]; Naglering (11669, -13.50 DPS, sim-verified) [dungeon] |
| finger2 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -2.58 DPS, sim-verified) [raid]; Band of Mending (22334, -2.74 DPS) [dungeon]; Band of Rumination (18103, -3.04 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+11.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Shard of the Splithooves (10659, -2.94 DPS) [quest]; Darkspear Voodoo Seal (272061, -4.41 DPS) [vendor]; Serenity Field (272439, -6.81 DPS) [vendor] |
| trinket2 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, -5.56 DPS, sim-verified) [quest]; Darkspear Voodoo Seal (272061, -7.35 DPS) [vendor]; Serenity Field (272439, -9.75 DPS) [vendor] |
| main_hand | Hammer of the Grand Crusader (18717) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Mace (23464, +0.00 DPS) [vendor]; Hand of Edward the Odd (2243, -1.03 DPS, sim-verified) [world_drop]; Hammer of Divine Might (22333, -4.13 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Libram of Infusion (279248) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Libram of Fervor (23203, +0.00 DPS) [world_drop] |

No-known-source sample (15 of 2339, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh

### Band 60, raid preset (undead, 50320215012101251-50322000000000000-05030000000000000)

Set DPS (verified): 768.0. Weights run: 7.3s. Verify run: 332.0s. 2339 eligible items had no known source.

Race sweep: undead 767.8 ± 0.6 (heal_score); the guide race undead is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.296, intellect=1.827 ± 0.081, spirit=0.811 ± 0.070, mp5=4.525 ± 0.091, crit=1.512 ± 0.090 per rating point (14 rating = 1%, 21.172 per %), spell_haste=not significant (0.442 ± 1.387)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Deviate Growth Cap (20628) | Lethon [world] | 146.9 healing_power points (26.88 DPS) | yes | Crystal Adorned Crown (19132, -3.62 DPS, sim-verified) [world]; Crystalheart Skullcap (278914, -5.39 DPS) [raid]; Living Crown (252561, -5.43 DPS) [crafted] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lady Maye's Pendant (14558, -2.43 DPS) [world_drop]; Whisperchain Amulet (278453, -3.26 DPS) [raid]; Tooth of Gnarr (13141, -4.54 DPS, sim-verified) [dungeon] |
| shoulder | Gravesilk Mantle (278942) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 78.5 healing_power points (14.36 DPS) | yes | Justice Epaulets (273914, -2.15 DPS) [crafted]; Darkspear Shoulderguards (272958, -2.41 DPS) [vendor]; Spritewing Mantle (278263, -3.08 DPS, sim-verified) [raid] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, +0.00 DPS) [world]; Drape of Recovery (272413, -1.84 DPS) [vendor]; Gracious Cape (18743, -2.23 DPS) [dungeon] |
| chest | Gloomhide Chestguard (278422) | Hyjal Summit: Old Gloomlurker [raid] | 119.7 healing_power points (21.90 DPS) | yes | Aerieguard Breastplate (278296, -4.99 DPS) [raid]; Breastplate of Salvation (250601, -5.01 DPS) [crafted]; Starshaper Vestments (278307, -6.99 DPS, sim-verified) [raid] |
| wrist | Deepwell Armguards (278657) | The Barrow Deeps: Chillhowl [raid] | 62.4 healing_power points (11.41 DPS) | yes | Vambraces of Echoing Stone (279494, -0.60 DPS) [raid]; Loomguard Armbraces (13969, -1.28 DPS) [dungeon]; Shackles of Lost Sisters (278505, -1.80 DPS) [raid] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, -2.99 DPS) [world]; Raider Handwraps (272097, -4.00 DPS) [vendor]; Last Seer's Handwraps (278508, -7.17 DPS, sim-verified) [raid] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 93.9 healing_power points (17.18 DPS) | yes | Flayed Doomguard Belt (19134, -4.73 DPS) [world]; Stagspeaker Sash (279491, -4.75 DPS) [raid]; Girdle of Soothing Winds (278295, -5.05 DPS, sim-verified) [raid] |
| legs | Martyr's Legplates (250600) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Miststalker Leggings (278414, -1.56 DPS) [raid]; Moonwoven Leggings (278203, -1.73 DPS) [raid]; Legplates of Mourning (278474, -4.77 DPS, sim-verified) [raid] |
| feet | Broodweaver's Sabatons (279496) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 91.6 healing_power points (16.75 DPS) | yes | Mendicant's Slippers (20631, -0.79 DPS) [world]; Fallen Grove Sabatons (278253, -1.24 DPS) [raid]; Boots of Gentle Rain (279492, -5.78 DPS, sim-verified) [raid] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -1.57 DPS) [raid]; Ring of Entropy (18543, -1.61 DPS) [world]; Naglering (11669, -23.27 DPS, sim-verified) [dungeon] |
| finger2 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -0.46 DPS) [raid]; Ring of Entropy (18543, -0.50 DPS) [world]; Rosewine Circle (13178, -0.55 DPS) [dungeon] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (+7.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Shard of the Splithooves (10659, +0.00 DPS) [quest]; Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Darkspear Voodoo Seal (272061, +0.00 DPS) [vendor] |
| trinket2 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, -1.66 DPS) [dungeon]; Shard of the Splithooves (10659, -3.31 DPS) [quest]; Serenity Field (272439, -3.71 DPS, sim-verified) [vendor] |
| main_hand | Hammer of the Grand Crusader (18717) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gravetoll Gavel (276069, -3.73 DPS) [dungeon]; Hammer of Divine Might (22333, -4.21 DPS, sim-verified) [dungeon]; High Warlord's Battle Mace (23464, -10.16 DPS) [vendor] |
| off_hand | - | - |  |  |  |
| ranged | Libram of Infusion (279248) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Libram of Fervor (23203, -2.24 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 2339, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh

