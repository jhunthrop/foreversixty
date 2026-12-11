# Raid BiS: Restoration

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (dwarf, 0000000000000000-055000000000000000-5530003315513151)

Set DPS (verified): 374.1. Weights run: 11.9s. Verify run: 422.4s. 2493 eligible items had no known source.

Race sweep: dwarf 374.0 ± 0.2 (heal_score); the guide race dwarf is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.181, intellect=1.666 ± 0.043, spirit=0.803 ± 0.031, mp5=2.593 ± 0.039, crit=0.514 ± 0.031 per rating point (14 rating = 1%, 7.194 per %), spell_haste=not significant (1.192 ± 0.760)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | 114.2 healing_power points (30.77 DPS) | yes | Devout Crown (16693, -9.33 DPS, sim-verified) [dungeon]; Black Dragonscale Helm (252605, -11.78 DPS) [crafted]; The Postmaster's Band (13390, -13.35 DPS) [dungeon] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 56.0 healing_power points (15.09 DPS) | yes | Lady Maye's Pendant (14558, -3.45 DPS, sim-verified) [world_drop]; Tooth of Gnarr (13141, -4.02 DPS) [dungeon]; Animated Chain Necklace (18723, -4.69 DPS) [dungeon] |
| shoulder | Theramore Shoulderguards (272957) | Theramore Expeditionary Force [rep] | 61.0 healing_power points (16.43 DPS) | yes | Theramore Shoulderpads (271953, -0.69 DPS, sim-verified) [rep]; Theramore Shoulders (271954, -1.08 DPS) [rep]; Ironfeather Shoulders (15067, -1.68 DPS) [crafted] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Priestess Cloak (274613, -0.53 DPS, sim-verified) [dungeon]; Shroud of the Exile (15421, -1.91 DPS) [quest]; Gracious Cape (18743, -1.93 DPS) [dungeon] |
| chest | Mooncloth Vest (14138) | Tailoring [crafted] | 74.6 healing_power points (20.09 DPS) | yes | Robes of the Exalted (13346, -0.32 DPS) [dungeon]; Robes of Insight (940, -0.43 DPS) [world_drop]; Embrace of the Wind Serpent (12462, -0.89 DPS, sim-verified) [world] |
| wrist | Loomguard Armbraces (13969) | Scholomance: Kirtonos the Herald [dungeon] | 48.4 healing_power points (13.05 DPS) | yes | Funeral Cuffs (12626, -1.25 DPS, sim-verified) [dungeon]; Bleak Howler Armguards (13208, -1.94 DPS) [dungeon]; Dryad's Wrist Bindings (19595, -2.02 DPS) [rep] |
| hands | Theramore Handwraps (271945) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of the Exalted Herald (12554, -2.41 DPS, sim-verified) [dungeon]; Mender's Leather Gauntlets (252551, -4.24 DPS) [crafted]; Mender's Mail Gauntlets (252587, -4.24 DPS) [crafted] |
| waist | Wisdom of the Timbermaw (19047) | Tailoring [crafted] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Sash of Mercy (14553, -0.83 DPS, sim-verified) [world_drop]; Stormseeker's Girdle (272399, -1.50 DPS) [vendor]; Devout Belt (16696, -2.70 DPS) [dungeon] |
| legs | Legplates of the Chromatic Defier (12945) | Legplates of the Chromatic Defier [quest] | 85.9 healing_power points (23.15 DPS) | yes | Leggings of Arcana (12756, -0.52 DPS, sim-verified) [quest]; Ironfeather Leggings (252486, -2.89 DPS) [crafted]; Red Dragonscale Leggings (252603, -3.40 DPS) [crafted] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 57.8 healing_power points (15.56 DPS) | yes | Faith Healer's Boots (22247, -0.99 DPS, sim-verified) [dungeon]; Firemoss Boots (22275, -2.10 DPS) [dungeon]; Mender's Leather Boots (252472, -3.08 DPS) [crafted] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -2.13 DPS) [dungeon]; Band of the Damned (276073, -2.52 DPS) [dungeon]; Naglering (11669, -11.78 DPS, sim-verified) [dungeon] |
| finger2 | Fordring's Seal (16058) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -1.60 DPS, sim-verified) [dungeon]; Band of the Damned (276073, -2.38 DPS) [dungeon]; Blessed Band of Light (272407, -2.58 DPS) [vendor] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+6.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, -0.74 DPS) [world_drop]; Weakness Analyzer (272438, -0.74 DPS) [vendor]; Serenity Field (272439, -1.03 DPS, sim-verified) [vendor] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Warhammer (23454, +0.00 DPS) [vendor]; Argent Crusader (13249, -2.69 DPS, sim-verified) [quest]; Hammer of the Grand Crusader (18717, -3.66 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Tidal Totem (272431) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Sustaining (23200, -5.95 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 2493, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

### Band 60, raid preset (dwarf, 0000000000000000-055000000000000000-5530003315513151)

Set DPS (verified): 897.5. Weights run: 7.6s. Verify run: 265.0s. 2493 eligible items had no known source.

Race sweep: dwarf 897.5 ± 0.6 (heal_score); the guide race dwarf is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.657, intellect=1.739 ± 0.083, spirit=0.784 ± 0.068, mp5=2.183 ± 0.082, crit=0.935 ± 0.090 per rating point (14 rating = 1%, 13.084 per %), spell_haste=9.889 ± 1.938

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | 115.3 healing_power points (49.76 DPS) | yes | Black Dragonscale Helm (252605, -15.59 DPS) [crafted]; Devout Crown (16693, -18.03 DPS) [dungeon]; The Postmaster's Band (13390, -21.13 DPS) [dungeon] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 57.1 healing_power points (24.67 DPS) | yes | Lady Maye's Pendant (14558, -5.66 DPS) [world_drop]; Tooth of Gnarr (13141, -7.11 DPS) [dungeon]; Amulet of the Redeemed (22327, -7.98 DPS) [dungeon] |
| shoulder | Theramore Shoulderguards (272957) | Theramore Expeditionary Force [rep] | 63.0 healing_power points (27.17 DPS) | yes | Theramore Shoulderpads (271953, -1.73 DPS) [rep]; Theramore Shoulders (271954, -1.73 DPS) [rep]; Ironfeather Shoulders (15067, -2.98 DPS) [crafted] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Priestess Cloak (274613, -1.88 DPS) [dungeon]; Shroud of the Exile (15421, -2.09 DPS) [quest]; Royal Tribunal Cloak (13376, -2.98 DPS) [dungeon] |
| chest | Robes of Insight (940) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mooncloth Vest (14138, +0.00 DPS) [crafted]; Embrace of the Wind Serpent (12462, -0.35 DPS) [world]; Robes of the Exalted (13346, -0.53 DPS) [dungeon] |
| wrist | Loomguard Armbraces (13969) | Scholomance: Kirtonos the Herald [dungeon] | 47.7 healing_power points (20.60 DPS) | yes | Funeral Cuffs (12626, -2.32 DPS) [dungeon]; Bleak Howler Armguards (13208, -2.63 DPS) [dungeon]; Dryad's Wrist Bindings (19595, -2.73 DPS) [rep] |
| hands | Theramore Handwraps (271945) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of the Exalted Herald (12554, -3.43 DPS) [dungeon]; Mender's Leather Gauntlets (252551, -7.44 DPS) [crafted]; Mender's Mail Gauntlets (252587, -7.44 DPS) [crafted] |
| waist | Sash of Mercy (14553) | World drop [world_drop] | 62.4 healing_power points (26.94 DPS) | yes | Wisdom of the Timbermaw (19047, -0.00 DPS) [crafted]; Stormseeker's Girdle (272399, -2.02 DPS) [vendor]; Devout Belt (16696, -4.13 DPS) [dungeon] |
| legs | Legplates of the Chromatic Defier (12945) | Legplates of the Chromatic Defier [quest] | 86.7 healing_power points (37.43 DPS) | yes | Ironfeather Leggings (252486, -1.87 DPS) [crafted]; Leggings of Arcana (12756, -1.97 DPS) [quest]; Red Dragonscale Leggings (252603, -4.78 DPS) [crafted] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 58.5 healing_power points (25.27 DPS) | yes | Faith Healer's Boots (22247, -1.84 DPS) [dungeon]; Firemoss Boots (22275, -3.12 DPS) [dungeon]; Mender's Leather Boots (252472, -4.93 DPS) [crafted] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -3.90 DPS) [dungeon]; Seal of Rivendare (13345, -4.45 DPS) [dungeon]; Blessed Band of Light (272407, -4.58 DPS) [vendor] |
| finger2 | Fordring's Seal (16058) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -3.71 DPS) [dungeon]; Seal of Rivendare (13345, -4.26 DPS) [dungeon]; Blessed Band of Light (272407, -4.39 DPS) [vendor] |
| trinket1 | Serenity Field (272439) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, -1.29 DPS) [world_drop]; Weakness Analyzer (272438, -1.29 DPS) [vendor]; Burst of Knowledge (11832, -1.53 DPS) [dungeon] |
| trinket2 | Dormant Heart of the Mountain (249473) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Second Wind (11819, +0.00 DPS) [dungeon]; Burst of Knowledge (11832, +0.00 DPS) [dungeon] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Argent Crusader (13249, -5.39 DPS) [quest]; Hammer of the Grand Crusader (18717, -6.02 DPS) [dungeon]; Hammer of Divine Might (22333, -11.77 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Tidal Totem (272431) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

No-known-source sample (15 of 2493, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

## Horde

### Band 60 (orc, 0000000000000000-055000000000000000-5530003315513151)

Set DPS (verified): 376.1. Weights run: 11.9s. Verify run: 412.5s. 2444 eligible items had no known source.

Race sweep: orc 376.0 ± 0.2, windshaper-skyborne 375.9 ± 0.2, troll 374.0 ± 0.2, tauren 372.8 ± 0.2 (heal_score); the guide race orc is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.181, intellect=1.666 ± 0.043, spirit=0.803 ± 0.031, mp5=2.593 ± 0.039, crit=0.514 ± 0.031 per rating point (14 rating = 1%, 7.194 per %), spell_haste=not significant (1.192 ± 0.760)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | 114.2 healing_power points (30.77 DPS) | yes | Warlord's Mail Skullcap (231669, -9.35 DPS) [vendor]; Devout Crown (16693, -9.61 DPS, sim-verified) [dungeon]; Black Dragonscale Helm (252605, -11.78 DPS) [crafted] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 56.0 healing_power points (15.09 DPS) | yes | Lady Maye's Pendant (14558, -3.57 DPS, sim-verified) [world_drop]; Tooth of Gnarr (13141, -4.02 DPS) [dungeon]; Animated Chain Necklace (18723, -4.69 DPS) [dungeon] |
| shoulder | Darkspear Shoulderguards (272958) | Creeg Bothunk [vendor] | 61.0 healing_power points (16.43 DPS) | yes | Warlord's Mail Epaulets (231665, +0.00 DPS) [vendor]; Champion's Mail Epaulets (227166, -0.79 DPS) [vendor]; Darkspear Shoulderpads (272103, -0.96 DPS, sim-verified) [vendor] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Priestess Cloak (274613, -0.46 DPS, sim-verified) [dungeon]; Shroud of the Exile (15421, -1.91 DPS) [quest]; Gracious Cape (18743, -1.93 DPS) [dungeon] |
| chest | Mooncloth Vest (14138) | Tailoring [crafted] | 74.6 healing_power points (20.09 DPS) | yes | Warlord's Mail Chestguard (231668, +0.00 DPS) [vendor]; Legionnaire's Mail Chestguard (227171, -0.11 DPS) [vendor]; Embrace of the Wind Serpent (12462, -0.97 DPS, sim-verified) [world] |
| wrist | Loomguard Armbraces (13969) | Scholomance: Kirtonos the Herald [dungeon] | 48.4 healing_power points (13.05 DPS) | yes | Funeral Cuffs (12626, -1.75 DPS, sim-verified) [dungeon]; Bleak Howler Armguards (13208, -1.94 DPS) [dungeon]; Dryad's Wrist Bindings (19595, -2.02 DPS) [rep] |
| hands | Raider Handwraps (272097) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Mail Gloves (231666, +0.00 DPS) [vendor]; Hands of the Exalted Herald (12554, -2.45 DPS, sim-verified) [dungeon]; Mender's Leather Gauntlets (252551, -4.24 DPS) [crafted] |
| waist | Wisdom of the Timbermaw (19047) | Tailoring [crafted] | sim-verified (+0.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Sash of Mercy (14553, -0.48 DPS, sim-verified) [world_drop]; Stormseeker's Girdle (272399, -1.50 DPS) [vendor]; Devout Belt (16696, -2.70 DPS) [dungeon] |
| legs | Legplates of the Chromatic Defier (12945) | Legplates of the Chromatic Defier [quest] | 85.9 healing_power points (23.15 DPS) | yes | General's Mail Pants (231670, +0.00 DPS) [vendor]; Leggings of Arcana (12756, -0.67 DPS, sim-verified) [quest]; Legionnaire's Mail Pants (227167, -2.80 DPS) [vendor] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 57.8 healing_power points (15.56 DPS) | yes | General's Mail Boots (231667, +0.00 DPS) [pvp]; Faith Healer's Boots (22247, -1.15 DPS, sim-verified) [dungeon]; Firemoss Boots (22275, -2.10 DPS) [dungeon] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -2.13 DPS) [dungeon]; Band of the Damned (276073, -2.52 DPS) [dungeon]; Naglering (11669, -11.88 DPS, sim-verified) [dungeon] |
| finger2 | Fordring's Seal (16058) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -1.90 DPS, sim-verified) [dungeon]; Band of the Damned (276073, -2.38 DPS) [dungeon]; Blessed Band of Light (272407, -2.58 DPS) [vendor] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+6.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, -0.74 DPS) [world_drop]; Weakness Analyzer (272438, -0.74 DPS) [vendor]; Serenity Field (272439, -0.91 DPS, sim-verified) [vendor] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Mace (23464, +0.00 DPS) [vendor]; Argent Crusader (13249, -3.11 DPS, sim-verified) [quest]; Hammer of the Grand Crusader (18717, -3.66 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Tidal Totem (272431) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Sustaining (23200, -6.24 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 2444, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

### Band 60, raid preset (orc, 0000000000000000-055000000000000000-5530003315513151)

Set DPS (verified): 901.5. Weights run: 7.6s. Verify run: 278.9s. 2444 eligible items had no known source.

Race sweep: windshaper-skyborne 904.2 ± 0.6, orc 901.2 ± 0.6, troll 901.0 ± 0.6, tauren 895.5 ± 0.6 (heal_score); windshaper-skyborne beats the guide race orc by 3.0 (0.33%) ± 0.8, beyond error.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.144, intellect=1.276 ± 0.050, spirit=0.682 ± 0.041, mp5=2.234 ± 0.046, crit=0.696 ± 0.035 per rating point (14 rating = 1%, 9.737 per %), spell_haste=not significant (3.980 ± 1.007)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | 105.5 healing_power points (25.90 DPS) | yes | Warlord's Mail Skullcap (231669, -7.39 DPS) [vendor]; Champion's Mail Skullcap (227168, -9.79 DPS) [vendor]; Coif of The Five Thunders (227002, -10.53 DPS) [quest] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 47.8 healing_power points (11.73 DPS) | yes | Animated Chain Necklace (18723, -2.46 DPS) [dungeon]; Tooth of Gnarr (13141, -2.96 DPS) [dungeon]; Lady Maye's Pendant (14558, -3.08 DPS) [world_drop] |
| shoulder | Darkspear Shoulderguards (272958) | Creeg Bothunk [vendor] | 50.4 healing_power points (12.38 DPS) | yes | Champion's Mail Epaulets (227166, +0.00 DPS) [vendor]; Warlord's Mail Spaulders (231659, +0.00 DPS) [pvp]; Warlord's Mail Epaulets (231665, +0.00 DPS) [vendor] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battle Healer's Cloak (19526, -2.08 DPS) [rep]; Priestess Cloak (274613, -2.09 DPS) [dungeon]; Shroud of the Exile (15421, -2.55 DPS) [quest] |
| chest | Robes of Insight (940) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Robes of the Exalted (13346, +0.00 DPS) [dungeon]; Legionnaire's Mail Chestguard (227171, +0.00 DPS) [vendor]; Warlord's Mail Chestguard (231668, +0.00 DPS) [vendor] |
| wrist | Loomguard Armbraces (13969) | Scholomance: Kirtonos the Herald [dungeon] | 44.6 healing_power points (10.96 DPS) | yes | Dryad's Wrist Bindings (19595, -1.88 DPS) [rep]; Bleak Howler Armguards (13208, -2.11 DPS) [dungeon]; Funeral Cuffs (12626, -2.15 DPS) [dungeon] |
| hands | Raider Handwraps (272097) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Mail Gloves (231666, +0.00 DPS) [vendor]; Hands of the Exalted Herald (12554, -0.66 DPS) [dungeon]; Blood Guard's Mail Gloves (227169, -2.02 DPS) [vendor] |
| waist | Sash of Mercy (14553) | World drop [world_drop] | 61.2 healing_power points (15.02 DPS) | yes | Wisdom of the Timbermaw (19047, -1.52 DPS) [crafted]; Stormseeker's Girdle (272399, -3.57 DPS) [vendor]; Mender's Leather Waistguard (252477, -3.90 DPS) [crafted] |
| legs | Legplates of the Chromatic Defier (12945) | Legplates of the Chromatic Defier [quest] | 77.4 healing_power points (18.99 DPS) | yes | General's Mail Pants (231670, +0.00 DPS) [vendor]; Legionnaire's Mail Pants (227167, -1.46 DPS) [vendor]; Ironfeather Leggings (252486, -1.64 DPS) [crafted] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 50.7 healing_power points (12.45 DPS) | yes | General's Mail Boots (231667, +0.00 DPS) [pvp]; Faith Healer's Boots (22247, -0.79 DPS) [dungeon]; Blood Guard's Mail Boots (227170, -1.58 DPS) [vendor] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -1.62 DPS) [dungeon]; Blessed Band of Light (272407, -1.86 DPS) [vendor]; Band of the Damned (276073, -2.67 DPS) [dungeon] |
| finger2 | Fordring's Seal (16058) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -1.78 DPS) [dungeon]; Blessed Band of Light (272407, -2.01 DPS) [vendor]; Band of the Damned (276073, -2.83 DPS) [dungeon] |
| trinket1 | Dormant Heart of the Mountain (249473) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Second Wind (11819, +0.00 DPS) [dungeon]; Burst of Knowledge (11832, +0.00 DPS) [dungeon] |
| trinket2 | Serenity Field (272439) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, -0.74 DPS) [world_drop]; Weakness Analyzer (272438, -0.74 DPS) [vendor]; Burst of Knowledge (11832, -0.77 DPS) [dungeon] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Argent Crusader (13249, -3.20 DPS) [quest]; Hammer of the Grand Crusader (18717, -3.28 DPS) [dungeon]; Staff of Metanoia (22394, -5.89 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Tidal Totem (272431) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

No-known-source sample (15 of 2444, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

