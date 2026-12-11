# Raid BiS: Holy

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 50320215012101251-50322000000000000-05030000000000000)

Set DPS (verified): 276.1. Weights run: 13.9s. Verify run: 690.9s. 2588 eligible items had no known source.

Race sweep: human 275.8 ± 0.3, dwarf 267.9 ± 0.3 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.014, intellect=1.981 ± 0.028, spirit=1.421 ± 0.016, mp5=5.093 ± 0.021, crit=0.580 ± 0.029 per rating point (14 rating = 1%, 8.113 per %), spell_haste=not significant (-0.272 ± 0.189)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | 128.6 healing_power points (13.46 DPS) | yes | Field Marshal's Lamellar Helmet (231640, -1.84 DPS) [vendor]; Lieutenant Commander's Lamellar Helmet (227149, -2.04 DPS) [vendor]; Field Marshal's Lamellar Faceguard (16474, -3.18 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 67.9 healing_power points (7.11 DPS) | yes | Tooth of Gnarr (13141, -1.65 DPS) [dungeon]; Lady Maye's Pendant (14558, -2.01 DPS) [world_drop]; Amulet of the Redeemed (22327, -2.27 DPS) [dungeon] |
| shoulder | Devout Mantle (16695) | Blackrock Spire: Solakar Flamewreath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lieutenant Commander's Lamellar Pauldrons (227148, +0.00 DPS) [vendor]; Field Marshal's Lamellar Pauldrons (231645, +0.00 DPS) [pvp]; Theramore Shoulderguards (272957, +0.00 DPS) [rep] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gracious Cape (18743, +0.00 DPS) [dungeon]; Priestess Cloak (274613, -0.23 DPS) [dungeon]; Shroud of the Exile (15421, -1.01 DPS) [quest] |
| chest | Devout Robe (16690) | Blackrock Spire: General Drakkisath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Knight-Captain's Lamellar Chestplate (227151, +0.00 DPS) [vendor]; Field Marshal's Lamellar Chestplate (231641, +0.00 DPS) [pvp]; Breastplate of Salvation (250601, +0.00 DPS) [crafted] |
| wrist | Devout Bracers (16697) | Stratholme: Crimson Priest [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bleak Howler Armguards (13208, +0.00 DPS) [dungeon]; Loomguard Armbraces (13969, +0.00 DPS) [dungeon]; Morlune's Bracer (18741, +0.00 DPS) [dungeon] |
| hands | Devout Gloves (16692) | Stratholme: Archivist Galford [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of the Exalted Herald (12554, +0.00 DPS) [dungeon]; Marshal's Lamellar Gloves (231643, +0.00 DPS) [pvp]; Theramore Handwraps (271945, +0.00 DPS) [rep] |
| waist | Devout Belt (16696) | Blackrock Spire: Blackhand Summoner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sash of Mercy (14553, +0.00 DPS) [world_drop]; Wisdom of the Timbermaw (19047, +0.00 DPS) [crafted]; Feralsurge Girdle (18104, -0.09 DPS) [dungeon] |
| legs | Martyr's Legplates (250600) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Knight-Captain's Lamellar Legguards (227150, -2.01 DPS) [vendor]; Leggings of Arcana (12756, -2.38 DPS) [quest]; Legplates of the Chromatic Defier (12945, -2.47 DPS) [quest] |
| feet | Devout Sandals (16691) | Stratholme: Maleki the Pallid [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mooncloth Boots (15802, +0.00 DPS) [crafted]; Marshal's Lamellar Boots (16472, +0.00 DPS) [vendor]; Knight-Lieutenant's Lamellar Greaves (227153, +0.00 DPS) [vendor] |
| finger1 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fordring's Seal (16058, -0.59 DPS) [quest]; Band of the Damned (276073, -0.97 DPS) [dungeon]; Blessed Band of Light (272407, -1.28 DPS) [vendor] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fordring's Seal (16058, -0.47 DPS) [quest]; Band of the Damned (276073, -0.85 DPS) [dungeon]; Blessed Band of Light (272407, -1.15 DPS) [vendor] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Enriched Seal (271903, -1.60 DPS) [rep]; Serenity Field (272439, -2.07 DPS) [vendor]; Weakness Analyzer (272438, -2.38 DPS) [vendor] |
| trinket2 | Shard of the Splithooves (10659) | Heroes of Old [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Enriched Seal (271903, -0.53 DPS) [rep]; Serenity Field (272439, -1.00 DPS) [vendor]; Weakness Analyzer (272438, -1.32 DPS) [vendor] |
| main_hand | The Hammer of Grace (11923) | Blackrock Depths: Chest of The Seven [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hammer of the Grand Crusader (18717, +0.00 DPS) [dungeon]; Grand Marshal's Warhammer (23454, +0.00 DPS) [vendor]; Gravetoll Gavel (276069, +0.00 DPS) [dungeon] |
| off_hand | Lei of the Lifegiver (19312) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Tome of Restoration (234590, +0.00 DPS) [pvp]; Grand Marshal's Barricade (235473, +0.00 DPS) [vendor]; Tome of Divine Right (22319, -0.44 DPS) [dungeon] |
| ranged | - | - |  |  |  |

No-known-source sample (15 of 2588, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak

### Band 60, raid preset (human, 50320215012101251-50322000000000000-05030000000000000)

Set DPS (verified): 722.7. Weights run: 7.7s. Verify run: 369.1s. 2588 eligible items had no known source.

Race sweep: human 723.9 ± 0.7, dwarf 707.9 ± 0.7 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.577, intellect=1.347 ± 0.063, spirit=0.409 ± 0.057, mp5=2.624 ± 0.071, crit=1.246 ± 0.075 per rating point (14 rating = 1%, 17.438 per %), spell_haste=not significant (1.802 ± 1.280)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | 103.0 healing_power points (46.17 DPS) | yes | Field Marshal's Lamellar Helmet (231640, -1.52 DPS) [vendor]; Lieutenant Commander's Lamellar Helmet (227149, -7.90 DPS) [vendor]; Field Marshal's Lamellar Faceguard (16474, -9.18 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 46.3 healing_power points (20.78 DPS) | yes | Tooth of Gnarr (13141, -3.88 DPS) [dungeon]; Lady Maye's Pendant (14558, -4.37 DPS) [world_drop]; Animated Chain Necklace (18723, -4.70 DPS) [dungeon] |
| shoulder | Devout Mantle (16695) | Blackrock Spire: Solakar Flamewreath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lieutenant Commander's Lamellar Pauldrons (227148, +0.00 DPS) [vendor]; Field Marshal's Lamellar Pauldrons (231645, +0.00 DPS) [pvp]; Theramore Mantle (271957, +0.00 DPS) [rep] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Priestess Cloak (274613, -3.53 DPS) [dungeon]; Gracious Cape (18743, -4.18 DPS) [dungeon]; Caretaker's Cape (19530, -5.48 DPS) [rep] |
| chest | Devout Robe (16690) | Blackrock Spire: General Drakkisath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Knight-Captain's Lamellar Chestplate (227151, +0.00 DPS) [vendor]; Field Marshal's Lamellar Chestplate (231641, +0.00 DPS) [pvp]; Breastplate of Salvation (250601, +0.00 DPS) [crafted] |
| wrist | Devout Bracers (16697) | Stratholme: Crimson Priest [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Funeral Cuffs (12626, +0.00 DPS) [dungeon]; Loomguard Armbraces (13969, +0.00 DPS) [dungeon]; Morlune's Bracer (18741, +0.00 DPS) [dungeon] |
| hands | Theramore Handwraps (271945) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Lamellar Gloves (231643, +0.00 DPS) [pvp]; Hands of the Exalted Herald (12554, -3.11 DPS) [dungeon]; Prefect's Gloves (250554, -4.73 DPS) [crafted] |
| waist | Devout Belt (16696) | Blackrock Spire: Blackhand Summoner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sash of Mercy (14553, +0.00 DPS) [world_drop]; Belt of the Ordained (18702, +0.00 DPS) [dungeon]; Wisdom of the Timbermaw (19047, +0.00 DPS) [crafted] |
| legs | Martyr's Legplates (250600) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Lamellar Legguards (231639, -1.73 DPS) [vendor]; Knight-Captain's Lamellar Legguards (227150, -7.11 DPS) [vendor]; Sentinel's Silk Leggings (237815, -8.47 DPS) [vendor] |
| feet | Devout Sandals (16691) | Stratholme: Maleki the Pallid [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Lamellar Boots (16472, +0.00 DPS) [vendor]; Knight-Lieutenant's Lamellar Greaves (227153, +0.00 DPS) [vendor]; Marshal's Lamellar Greaves (231646, +0.00 DPS) [vendor] |
| finger1 | Fordring's Seal (16058) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -2.39 DPS) [dungeon]; Blessed Band of Light (272407, -4.85 DPS) [vendor]; Amalgam's Band (22326, -5.24 DPS) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -1.41 DPS) [dungeon]; Blessed Band of Light (272407, -3.86 DPS) [vendor]; Amalgam's Band (22326, -4.26 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Serenity Field (272439, +0.00 DPS) [vendor]; Uther's Strength (11302, -1.34 DPS) [world_drop]; Weakness Analyzer (272438, -1.34 DPS) [vendor] |
| trinket2 | Dormant Heart of the Mountain (249473) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| main_hand | Hammer of the Grand Crusader (18717) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hammer of Divine Might (22333, -3.12 DPS) [dungeon]; Gravetoll Gavel (276069, -7.34 DPS) [dungeon]; Grand Marshal's Warhammer (23454, -23.08 DPS) [vendor] |
| off_hand | - | - |  |  |  |
| ranged | - | - |  |  |  |

No-known-source sample (15 of 2588, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak

## Horde

### Band 60 (undead, 50320215012101251-50322000000000000-05030000000000000)

Set DPS (verified): 267.9. Weights run: 13.9s. Verify run: 640.8s. 2621 eligible items had no known source.

Race sweep: undead 267.9 ± 0.3 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.138, intellect=1.376 ± 0.029, spirit=0.925 ± 0.015, mp5=5.577 ± 0.025, crit=0.846 ± 0.044 per rating point (14 rating = 1%, 11.840 per %), spell_haste=not significant (1.491 ± 0.558)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | 110.7 healing_power points (26.08 DPS) | yes | Crown of the Penitent (13216, -7.18 DPS, sim-verified) [quest]; Whitesoul Helm (12633, -9.71 DPS) [crafted]; Devout Crown (16693, -10.32 DPS) [dungeon] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 52.0 healing_power points (12.25 DPS) | yes | Tooth of Gnarr (13141, -0.93 DPS, sim-verified) [dungeon]; Animated Chain Necklace (18723, -2.96 DPS) [dungeon]; Lady Maye's Pendant (14558, -3.50 DPS) [world_drop] |
| shoulder | Devout Mantle (16695) | Blackrock Spire: Solakar Flamewreath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dawnbringer Shoulders (12625, +0.00 DPS) [crafted]; Defiler's Epaulets (20176, +0.00 DPS) [rep]; Mantle of Lost Hope (22234, -7.81 DPS, sim-verified) [dungeon] |
| back | Gracious Cape (18743) | Stratholme: Ghostly Citizen [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Recovery (272413, +0.00 DPS) [vendor]; Priestess Cloak (274613, -1.04 DPS) [dungeon]; Battle Healer's Cloak (19526, -3.93 DPS) [rep] |
| chest | Devout Robe (16690) | Blackrock Spire: General Drakkisath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Embrace of the Wind Serpent (12462, +0.00 DPS) [world]; Robes of the Exalted (13346, +0.00 DPS) [dungeon]; Breastplate of Salvation (250601, -6.47 DPS, sim-verified) [crafted] |
| wrist | Devout Bracers (16697) | Stratholme: Crimson Priest [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Brazecore Armguards (13179, +0.00 DPS) [dungeon]; Morlune's Bracer (18741, +0.00 DPS) [dungeon]; Loomguard Armbraces (13969, -6.25 DPS, sim-verified) [dungeon] |
| hands | Devout Gloves (16692) | Stratholme: Archivist Galford [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of the Exalted Herald (12554, +0.00 DPS) [dungeon]; Gilded Gauntlets (13244, +0.00 DPS) [dungeon]; Raider Handwraps (272097, -8.37 DPS, sim-verified) [vendor] |
| waist | Devout Belt (16696) | Blackrock Spire: Blackhand Summoner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sash of Mercy (14553, +0.00 DPS) [world_drop]; Wisdom of the Timbermaw (19047, +0.00 DPS) [crafted]; Feralsurge Girdle (18104, -7.15 DPS, sim-verified) [dungeon] |
| legs | Martyr's Legplates (250600) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ghostloom Leggings (14545, -3.51 DPS, sim-verified) [dungeon]; Legplates of the Chromatic Defier (12945, -5.96 DPS) [quest]; Leggings of Arcana (12756, -7.15 DPS) [quest] |
| feet | Devout Sandals (16691) | Stratholme: Maleki the Pallid [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Faith Healer's Boots (22247, +0.00 DPS) [dungeon]; Firemoss Boots (22275, +0.00 DPS) [dungeon]; Mooncloth Boots (15802, -8.65 DPS, sim-verified) [crafted] |
| finger1 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fordring's Seal (16058, -2.88 DPS) [quest]; Band of Rumination (18103, -4.18 DPS) [dungeon]; Naglering (11669, -13.33 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fordring's Seal (16058, -0.22 DPS) [quest]; Band of Rumination (18103, -1.52 DPS) [dungeon]; Blessed Band of Light (272407, -1.83 DPS) [vendor] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+11.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Darkspear Voodoo Seal (272061, -3.94 DPS) [vendor]; Serenity Field (272439, -5.56 DPS) [vendor]; Weakness Analyzer (272438, -6.27 DPS) [vendor] |
| trinket2 | Shard of the Splithooves (10659) | Heroes of Old [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkspear Voodoo Seal (272061, -1.76 DPS, sim-verified) [vendor]; Serenity Field (272439, -2.94 DPS) [vendor]; Weakness Analyzer (272438, -3.64 DPS) [vendor] |
| main_hand | Hammer of the Grand Crusader (18717) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hand of Edward the Odd (2243, +0.00 DPS) [world_drop]; High Warlord's Battle Mace (23464, +0.00 DPS) [vendor]; Hammer of Divine Might (22333, -3.70 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | - | - |  |  |  |

No-known-source sample (15 of 2621, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh

### Band 60, raid preset (undead, 50320215012101251-50322000000000000-05030000000000000)

Set DPS (verified): 706.7. Weights run: 7.7s. Verify run: 376.1s. 2621 eligible items had no known source.

Race sweep: undead 707.4 ± 0.7 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.577, intellect=1.347 ± 0.063, spirit=0.409 ± 0.057, mp5=2.624 ± 0.071, crit=1.246 ± 0.075 per rating point (14 rating = 1%, 17.438 per %), spell_haste=not significant (1.802 ± 1.280)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | 103.0 healing_power points (46.17 DPS) | yes | Black Dragonscale Helm (252605, -15.40 DPS) [crafted]; Whitesoul Helm (12633, -18.67 DPS) [crafted]; Devout Crown (16693, -19.96 DPS) [dungeon] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 46.3 healing_power points (20.78 DPS) | yes | Tooth of Gnarr (13141, -3.88 DPS) [dungeon]; Lady Maye's Pendant (14558, -4.37 DPS) [world_drop]; Animated Chain Necklace (18723, -4.70 DPS) [dungeon] |
| shoulder | Devout Mantle (16695) | Blackrock Spire: Solakar Flamewreath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mantle of the Timbermaw (19050, +0.00 DPS) [crafted]; Darkspear Mantle (272107, +0.00 DPS) [vendor]; Darkspear Shoulderguards (272958, +0.00 DPS) [vendor] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Priestess Cloak (274613, -3.53 DPS) [dungeon]; Gracious Cape (18743, -4.18 DPS) [dungeon]; Battle Healer's Cloak (19526, -5.48 DPS) [rep] |
| chest | Devout Robe (16690) | Blackrock Spire: General Drakkisath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Robes of Insight (940, +0.00 DPS) [world_drop]; Stormcloth Vest (10020, +0.00 DPS) [crafted]; Breastplate of Salvation (250601, +0.00 DPS) [crafted] |
| wrist | Devout Bracers (16697) | Stratholme: Crimson Priest [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Funeral Cuffs (12626, +0.00 DPS) [dungeon]; Loomguard Armbraces (13969, +0.00 DPS) [dungeon]; Morlune's Bracer (18741, +0.00 DPS) [dungeon] |
| hands | Raider Handwraps (272097) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of the Exalted Herald (12554, -3.11 DPS) [dungeon]; Prefect's Gloves (250554, -4.73 DPS) [crafted]; Mender's Leather Gauntlets (252551, -6.08 DPS) [crafted] |
| waist | Devout Belt (16696) | Blackrock Spire: Blackhand Summoner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sash of Mercy (14553, +0.00 DPS) [world_drop]; Belt of the Ordained (18702, +0.00 DPS) [dungeon]; Wisdom of the Timbermaw (19047, +0.00 DPS) [crafted] |
| legs | Martyr's Legplates (250600) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironfeather Leggings (252486, -8.76 DPS) [crafted]; Legplates of the Chromatic Defier (12945, -11.61 DPS) [quest]; Leggings of Arcana (12756, -15.53 DPS) [quest] |
| feet | Devout Sandals (16691) | Stratholme: Maleki the Pallid [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mooncloth Boots (15802, +0.00 DPS) [crafted]; Faith Healer's Boots (22247, +0.00 DPS) [dungeon]; Firemoss Boots (22275, +0.00 DPS) [dungeon] |
| finger1 | Fordring's Seal (16058) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -0.98 DPS) [dungeon]; Blessed Band of Light (272407, -4.85 DPS) [vendor]; Amalgam's Band (22326, -5.24 DPS) [dungeon] |
| finger2 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, +0.00 DPS) [dungeon]; Blessed Band of Light (272407, -2.45 DPS) [vendor]; Amalgam's Band (22326, -2.85 DPS) [dungeon] |
| trinket1 | Dormant Heart of the Mountain (249473) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Serenity Field (272439, +0.00 DPS) [vendor]; Uther's Strength (11302, -1.34 DPS) [world_drop]; Weakness Analyzer (272438, -1.34 DPS) [vendor] |
| main_hand | Hammer of the Grand Crusader (18717) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hammer of Divine Might (22333, -3.12 DPS) [dungeon]; Gravetoll Gavel (276069, -7.34 DPS) [dungeon]; High Warlord's Battle Mace (23464, -23.08 DPS) [vendor] |
| off_hand | - | - |  |  |  |
| ranged | - | - |  |  |  |

No-known-source sample (15 of 2621, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh

