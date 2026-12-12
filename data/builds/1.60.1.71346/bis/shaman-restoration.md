# Raid BiS: Restoration

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (dwarf, 0000000000000000-055000000000000000-5530003315513151)

Set DPS (verified): 421.0. Weights run: 19.1s. Verify run: 907.2s. 2257 eligible items had no known source.

Race sweep: dwarf 420.9 ± 0.2 (heal_score); the guide race dwarf is best.

3 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.222, intellect=2.332 ± 0.057, spirit=1.040 ± 0.045, mp5=3.460 ± 0.054, crit=0.673 ± 0.039 per rating point (14 rating = 1%, 9.425 per %), spell_haste=not significant (0.783 ± 1.045)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystalheart Skullcap (278914) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystal Adorned Crown (19132, +0.00 DPS) [world]; Deviate Growth Cap (20628, -0.25 DPS) [world]; Living Crown (252561, -1.15 DPS) [crafted] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lady Maye's Pendant (14558, -3.19 DPS, sim-verified) [world_drop]; Tooth of Gnarr (13141, -4.15 DPS) [dungeon]; Amulet of the Redeemed (22327, -5.09 DPS) [dungeon] |
| shoulder | Gravesilk Mantle (278942) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 81.8 healing_power points (17.53 DPS) | yes | Theramore Shoulderguards (272957, -0.61 DPS) [rep]; Auroral Epaulets (278607, -1.47 DPS) [raid]; Theramore Shoulderpads (271953, -1.47 DPS) [rep] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, +0.00 DPS) [world]; Sapphiron Drape (17078, -4.18 DPS) [raid]; Priestess Cloak (274613, -4.30 DPS) [dungeon] |
| chest | Gloomhide Chestguard (278422) | Hyjal Summit: Old Gloomlurker [raid] | 122.7 healing_power points (26.28 DPS) | yes | Echoesworn Brigandine (278255, -4.45 DPS, sim-verified) [raid]; Robe of Unseen Whispers (278420, -4.48 DPS) [raid]; Starshaper Vestments (278307, -4.91 DPS) [raid] |
| wrist | Loomguard Armbraces (13969) | Scholomance: Kirtonos the Herald [dungeon] | 55.7 healing_power points (11.94 DPS) | yes | Shackles of Lost Sisters (278505, -0.04 DPS) [raid]; Vambraces of Echoing Stone (279494, -0.49 DPS) [raid]; Moonwake Bands (278210, -1.05 DPS) [raid] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Last Seer's Handwraps (278508, -3.24 DPS, sim-verified) [raid]; Theramore Handwraps (271945, -4.28 DPS) [rep]; Gloves of Delusional Power (20618, -5.43 DPS) [world] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 104.2 healing_power points (22.33 DPS) | yes | Stagspeaker Sash (279491, -5.44 DPS) [raid]; Girdle of Soothing Winds (278295, -5.71 DPS, sim-verified) [raid]; Wisdom of the Timbermaw (19047, -6.69 DPS) [crafted] |
| legs | Miststalker Leggings (278414) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Leggings of the Demented Mind (20638, +0.00 DPS) [world]; Legplates of the Chromatic Defier (12945, -1.07 DPS) [quest]; Leggings of Arcana (12756, -1.15 DPS) [quest] |
| feet | Boots of Gentle Rain (279492) | Hyjal Summit: Gharalis the Abyssal [raid] | 91.1 healing_power points (19.51 DPS) | yes | Mendicant's Slippers (20631, -1.16 DPS, sim-verified) [world]; Blackthorne Boots (278501, -3.14 DPS) [raid]; Spiritcaller Greaves (273939, -3.78 DPS) [crafted] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -3.04 DPS) [dungeon]; Fordring's Seal (16058, -3.59 DPS) [quest]; Naglering (11669, -15.59 DPS, sim-verified) [dungeon] |
| finger2 | Darkened Apotheosis Signet (280213) | Hyjal Summit: The Wild King [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -0.73 DPS, sim-verified) [dungeon]; Fordring's Seal (16058, -1.00 DPS) [quest]; Ring of Entropy (18543, -1.63 DPS) [world] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-verified (+1.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Burst of Knowledge (11832, -1.66 DPS, sim-verified) [dungeon]; Serenity Field (272439, -2.91 DPS) [vendor]; Shard of the Splithooves (10659, -2.97 DPS) [quest] |
| trinket2 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (-2.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Shard of the Splithooves (10659, +0.00 DPS) [quest]; Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Serenity Field (272439, +0.00 DPS) [vendor] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Warhammer (23454, -6.80 DPS) [vendor]; Glowing Brightwood Staff (812, -9.66 DPS, sim-verified) [world_drop]; Argent Crusader (13249, -11.74 DPS) [quest] |
| off_hand | - | - |  |  |  |
| ranged | Tidal Totem (272431) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Urgency (279249, -5.95 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 2257, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

### Band 60, raid preset (dwarf, 0000000000000000-055000000000000000-5530003315513151)

Set DPS (verified): 1004.9. Weights run: 25.8s. Verify run: 429.4s. 2257 eligible items had no known source.

Race sweep: dwarf 1004.5 ± 0.7 (heal_score); the guide race dwarf is best.

3 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.144, intellect=1.276 ± 0.050, spirit=0.682 ± 0.041, mp5=2.234 ± 0.046, crit=0.696 ± 0.035 per rating point (14 rating = 1%, 9.737 per %), spell_haste=not significant (3.980 ± 1.007)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystal Adorned Crown (19132, +0.00 DPS) [world]; Deviate Growth Cap (20628, +0.00 DPS) [world]; Crystalheart Skullcap (278914, -1.03 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tooth of Gnarr (13141, -2.96 DPS) [dungeon]; Lady Maye's Pendant (14558, -3.08 DPS) [world_drop]; Animated Chain Necklace (18723, -7.74 DPS, sim-verified) [dungeon] |
| shoulder | Gravesilk Mantle (278942) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 61.1 healing_power points (14.99 DPS) | yes | Spritewing Mantle (278263, -2.33 DPS) [raid]; Shoulders of the First Priestess (279487, -2.38 DPS) [raid]; Auroral Epaulets (278607, -5.19 DPS, sim-verified) [raid] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -0.11 DPS) [world]; Drape of Recovery (272413, -3.32 DPS) [vendor]; Sapphiron Drape (17078, -4.56 DPS) [raid] |
| chest | Gloomhide Chestguard (278422) | Hyjal Summit: Old Gloomlurker [raid] | 96.0 healing_power points (23.57 DPS) | yes | Echoesworn Brigandine (278255, -5.21 DPS) [raid]; Jade Inlaid Vestments (20635, -5.79 DPS) [world]; Robe of Unseen Whispers (278420, -13.12 DPS, sim-verified) [raid] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 50.9 healing_power points (12.49 DPS) | yes | Spiritbound Wristguards (278257, -2.35 DPS) [raid]; Vambraces of Echoing Stone (279494, -2.41 DPS) [raid]; Loomguard Armbraces (13969, -5.12 DPS, sim-verified) [dungeon] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, -6.32 DPS) [world]; Theramore Handwraps (271945, -6.35 DPS) [rep]; Last Seer's Handwraps (278508, -11.87 DPS, sim-verified) [raid] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 84.4 healing_power points (20.72 DPS) | yes | Stagspeaker Sash (279491, -6.33 DPS) [raid]; Girdle of Soothing Winds (278295, -7.13 DPS) [raid]; Sash of Mercy (14553, -19.06 DPS, sim-verified) [world_drop] |
| legs | Miststalker Leggings (278414) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Leggings of the Demented Mind (20638, +0.00 DPS) [world]; Legplates of the Chromatic Defier (12945, -0.38 DPS) [quest]; Ironfeather Leggings (252486, -2.01 DPS) [crafted] |
| feet | Boots of Gentle Rain (279492) | Hyjal Summit: Gharalis the Abyssal [raid] | 66.8 healing_power points (16.40 DPS) | yes | Spiritcaller Greaves (273939, -2.46 DPS) [crafted]; Boots of Fright (20634, -2.62 DPS) [world]; Blackthorne Boots (278501, -4.70 DPS, sim-verified) [raid] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fordring's Seal (16058, -2.11 DPS) [quest]; Band of Mending (22334, -2.27 DPS) [dungeon]; Naglering (11669, -37.22 DPS, sim-verified) [dungeon] |
| finger2 | Darkened Apotheosis Signet (280213) | Hyjal Summit: The Wild King [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -0.78 DPS) [dungeon]; Mindtear Band (20632, -1.92 DPS) [world]; Fordring's Seal (16058, -2.11 DPS, sim-verified) [quest] |
| trinket1 | Serenity Field (272439) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, -0.74 DPS) [vendor]; Burst of Knowledge (11832, -0.77 DPS) [dungeon]; Shard of the Scale (17064, -4.38 DPS, sim-verified) [raid] |
| trinket2 | Uther's Strength (11302) | World drop [world_drop] | sim-verified (+1.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Shard of the Scale (17064, +0.00 DPS) [raid]; Burst of Knowledge (11832, -0.03 DPS) [dungeon]; Second Wind (11819, -1.90 DPS, sim-verified) [dungeon] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Argent Crusader (13249, -12.22 DPS) [quest]; Hammer of the Grand Crusader (18717, -12.30 DPS) [dungeon]; Glowing Brightwood Staff (812, -24.70 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Tidal Totem (272431) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Sustaining (23200, -7.34 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 2257, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

## Horde

### Band 60 (orc, 0000000000000000-055000000000000000-5530003315513151)

Set DPS (verified): 424.4. Weights run: 19.1s. Verify run: 938.7s. 2208 eligible items had no known source.

Race sweep: orc 424.1 ± 0.2, windshaper-skyborne 423.1 ± 0.2, troll 420.6 ± 0.2, tauren 419.6 ± 0.2 (heal_score); the guide race orc is best.

3 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.222, intellect=2.332 ± 0.057, spirit=1.040 ± 0.045, mp5=3.460 ± 0.054, crit=0.673 ± 0.039 per rating point (14 rating = 1%, 9.425 per %), spell_haste=not significant (0.783 ± 1.045)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystalheart Skullcap (278914) | The Barrow Deeps: Amethrax [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystal Adorned Crown (19132, +0.00 DPS) [world]; Deviate Growth Cap (20628, -0.25 DPS) [world]; Living Crown (252561, -1.15 DPS) [crafted] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lady Maye's Pendant (14558, -3.87 DPS, sim-verified) [world_drop]; Tooth of Gnarr (13141, -4.15 DPS) [dungeon]; Amulet of the Redeemed (22327, -5.09 DPS) [dungeon] |
| shoulder | Gravesilk Mantle (278942) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 81.8 healing_power points (17.53 DPS) | yes | Warlord's Mail Epaulets (231665, +0.00 DPS) [vendor]; Darkspear Shoulderguards (272958, -1.47 DPS, sim-verified) [vendor]; Auroral Epaulets (278607, -1.47 DPS) [raid] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, +0.00 DPS) [world]; Sapphiron Drape (17078, -4.18 DPS) [raid]; Priestess Cloak (274613, -4.30 DPS) [dungeon] |
| chest | Gloomhide Chestguard (278422) | Hyjal Summit: Old Gloomlurker [raid] | 122.7 healing_power points (26.28 DPS) | yes | Robe of Unseen Whispers (278420, -4.48 DPS) [raid]; Warlord's Mail Chestguard (231668, -4.84 DPS) [vendor]; Echoesworn Brigandine (278255, -5.53 DPS, sim-verified) [raid] |
| wrist | Loomguard Armbraces (13969) | Scholomance: Kirtonos the Herald [dungeon] | 55.7 healing_power points (11.94 DPS) | yes | Shackles of Lost Sisters (278505, -0.39 DPS, sim-verified) [raid]; Vambraces of Echoing Stone (279494, -0.49 DPS) [raid]; Moonwake Bands (278210, -1.05 DPS) [raid] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Last Seer's Handwraps (278508, -4.18 DPS, sim-verified) [raid]; Raider Handwraps (272097, -4.28 DPS) [vendor]; General's Mail Gloves (231666, -4.83 DPS) [vendor] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 104.2 healing_power points (22.33 DPS) | yes | Stagspeaker Sash (279491, -5.44 DPS) [raid]; Girdle of Soothing Winds (278295, -6.26 DPS, sim-verified) [raid]; Wisdom of the Timbermaw (19047, -6.69 DPS) [crafted] |
| legs | Miststalker Leggings (278414) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Leggings of the Demented Mind (20638, +0.00 DPS) [world]; General's Mail Pants (231670, -0.36 DPS) [vendor]; Legplates of the Chromatic Defier (12945, -1.07 DPS) [quest] |
| feet | Boots of Gentle Rain (279492) | Hyjal Summit: Gharalis the Abyssal [raid] | 91.1 healing_power points (19.51 DPS) | yes | Mendicant's Slippers (20631, -1.71 DPS, sim-verified) [world]; General's Mail Boots (231667, -2.95 DPS) [pvp]; Blackthorne Boots (278501, -3.14 DPS) [raid] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -3.04 DPS) [dungeon]; Fordring's Seal (16058, -3.59 DPS) [quest]; Naglering (11669, -16.53 DPS, sim-verified) [dungeon] |
| finger2 | Darkened Apotheosis Signet (280213) | Hyjal Summit: The Wild King [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -0.93 DPS, sim-verified) [dungeon]; Fordring's Seal (16058, -1.00 DPS) [quest]; Ring of Entropy (18543, -1.63 DPS) [world] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-verified (+1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, -1.59 DPS, sim-verified) [world_drop]; Serenity Field (272439, -2.91 DPS) [vendor]; Shard of the Splithooves (10659, -2.97 DPS) [quest] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (-1.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Serenity Field (272439, -1.43 DPS) [vendor]; Shard of the Splithooves (10659, -1.48 DPS) [quest]; Weakness Analyzer (272438, -2.07 DPS) [vendor] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Mace (23464, -6.80 DPS) [vendor]; Glowing Brightwood Staff (812, -10.60 DPS, sim-verified) [world_drop]; Argent Crusader (13249, -11.74 DPS) [quest] |
| off_hand | - | - |  |  |  |
| ranged | Tidal Totem (272431) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Urgency (279249, -6.19 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 2208, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

### Band 60, raid preset (orc, 0000000000000000-055000000000000000-5530003315513151)

Set DPS (verified): 1020.4. Weights run: 25.8s. Verify run: 437.0s. 2208 eligible items had no known source.

Race sweep: windshaper-skyborne 1023.5 ± 0.7, orc 1019.7 ± 0.7, troll 1016.2 ± 0.7, tauren 1008.8 ± 0.7 (heal_score); windshaper-skyborne beats the guide race orc by 3.8 (0.37%) ± 1.0, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.144, intellect=1.276 ± 0.050, spirit=0.682 ± 0.041, mp5=2.234 ± 0.046, crit=0.696 ± 0.035 per rating point (14 rating = 1%, 9.737 per %), spell_haste=not significant (3.980 ± 1.007)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | 118.7 healing_power points (29.14 DPS) | yes | Living Crown (252561, -3.24 DPS) [crafted]; Crystalheart Skullcap (278914, -4.28 DPS) [raid]; Deviate Growth Cap (20628, -8.09 DPS, sim-verified) [world] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tooth of Gnarr (13141, -2.96 DPS) [dungeon]; Lady Maye's Pendant (14558, -3.08 DPS) [world_drop]; Animated Chain Necklace (18723, -9.05 DPS, sim-verified) [dungeon] |
| shoulder | Gravesilk Mantle (278942) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 61.1 healing_power points (14.99 DPS) | yes | Warlord's Mail Epaulets (231665, +0.00 DPS) [vendor]; Champion's Mail Epaulets (227166, -1.25 DPS) [vendor]; Auroral Epaulets (278607, -4.42 DPS, sim-verified) [raid] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -0.11 DPS) [world]; Drape of Recovery (272413, -3.32 DPS) [vendor]; Sapphiron Drape (17078, -4.56 DPS) [raid] |
| chest | Gloomhide Chestguard (278422) | Hyjal Summit: Old Gloomlurker [raid] | 96.0 healing_power points (23.57 DPS) | yes | Warlord's Mail Chestguard (231668, -4.11 DPS) [vendor]; Echoesworn Brigandine (278255, -5.21 DPS) [raid]; Robe of Unseen Whispers (278420, -13.14 DPS, sim-verified) [raid] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 50.9 healing_power points (12.49 DPS) | yes | Spiritbound Wristguards (278257, -2.35 DPS) [raid]; Vambraces of Echoing Stone (279494, -2.41 DPS) [raid]; Loomguard Armbraces (13969, -3.53 DPS, sim-verified) [dungeon] |
| hands | Hands of the Ancestors (278947) | The Barrow Deeps: Elder Tangleclaw [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Mail Gloves (231666, -3.79 DPS) [vendor]; Gloves of Delusional Power (20618, -6.32 DPS) [world]; Last Seer's Handwraps (278508, -13.92 DPS, sim-verified) [raid] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 84.4 healing_power points (20.72 DPS) | yes | Stagspeaker Sash (279491, -6.33 DPS) [raid]; Girdle of Soothing Winds (278295, -7.13 DPS) [raid]; Sash of Mercy (14553, -19.65 DPS, sim-verified) [world_drop] |
| legs | Miststalker Leggings (278414) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Leggings of the Demented Mind (20638, +0.00 DPS) [world]; General's Mail Pants (231670, +0.00 DPS) [vendor]; Legplates of the Chromatic Defier (12945, -0.38 DPS) [quest] |
| feet | Boots of Gentle Rain (279492) | Hyjal Summit: Gharalis the Abyssal [raid] | 66.8 healing_power points (16.40 DPS) | yes | General's Mail Boots (231667, -1.57 DPS) [pvp]; Spiritcaller Greaves (273939, -2.46 DPS) [crafted]; Blackthorne Boots (278501, -5.24 DPS, sim-verified) [raid] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fordring's Seal (16058, -2.11 DPS) [quest]; Band of Mending (22334, -2.27 DPS) [dungeon]; Naglering (11669, -38.01 DPS, sim-verified) [dungeon] |
| finger2 | Darkened Apotheosis Signet (280213) | Hyjal Summit: The Wild King [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -0.78 DPS) [dungeon]; Mindtear Band (20632, -1.92 DPS) [world]; Fordring's Seal (16058, -2.40 DPS, sim-verified) [quest] |
| trinket1 | Serenity Field (272439) | Pix Xizzix [vendor] | sim-verified (+4.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, -0.74 DPS) [world_drop]; Weakness Analyzer (272438, -0.74 DPS) [vendor]; Burst of Knowledge (11832, -0.77 DPS) [dungeon] |
| trinket2 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-verified (+1.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, -1.07 DPS) [world_drop]; Burst of Knowledge (11832, -1.10 DPS) [dungeon]; Second Wind (11819, -1.47 DPS, sim-verified) [dungeon] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Argent Crusader (13249, -12.22 DPS) [quest]; Hammer of the Grand Crusader (18717, -12.30 DPS) [dungeon]; Glowing Brightwood Staff (812, -25.75 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Tidal Totem (272431) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Sustaining (23200, -9.48 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 2208, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

