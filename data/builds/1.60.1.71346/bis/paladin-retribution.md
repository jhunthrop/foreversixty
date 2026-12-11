# Raid BiS: Retribution

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 05005000200000000-50300000000000000-05233301001301351)

Set DPS (verified): 348.6. Weights run: 8.9s. Verify run: 113.2s. 2588 eligible items had no known source.

Race sweep: human 348.6 ± 0.4, dwarf 348.3 ± 0.4 (dps); the guide race human is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.200 ± 0.005, agility=1.228 ± 0.027, crit=1.734 ± 0.039 per rating point (14 rating = 1%, 24.281 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=15.555 ± 2.335, intellect=3.764 ± 0.130, spell_power=2.117 ± 0.004

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 193.1 attack_power points (19.87 DPS) | yes | Field Marshal's Lamellar Faceguard (16474, +0.00 DPS) [vendor]; Field Marshal's Lamellar Headguard (231648, -2.01 DPS) [vendor]; Soulforge Greathelm (226976, -6.28 DPS, sim-verified) [quest] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | 94.8 attack_power points (9.76 DPS) | yes | Jeweled Amulet of Cainwyn (1443, -1.83 DPS, sim-verified) [world_drop]; Beads of Ogre Mojo (22149, -2.28 DPS) [quest]; Archlight Talisman (15856, -3.27 DPS) [quest] |
| shoulder | Theramore Shoulderguards (272957) | Theramore Expeditionary Force [rep] | 135.5 attack_power points (13.94 DPS) | yes | Field Marshal's Lamellar Shoulders (231651, -0.77 DPS) [vendor]; Theramore Shoulderpads (271953, -0.87 DPS) [rep]; Theramore Shoulders (271954, -0.87 DPS) [rep] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -0.10 DPS) [quest]; Expeditionary's Cape (271907, -0.39 DPS) [rep]; Royal Tribunal Cloak (13376, -6.88 DPS, sim-verified) [dungeon] |
| chest | Soulforge Breastplate (226973) | Saving the Best for Last [quest] | 161.6 attack_power points (16.63 DPS) | yes | Field Marshal's Lamellar Breastplate (231649, +0.00 DPS) [vendor]; Field Marshal's Lamellar Chestplate (231641, -2.51 DPS) [pvp]; Magister's Robes (16688, -9.41 DPS, sim-verified) [dungeon] |
| wrist | Soulforge Bracers (226970) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Manacle Cuffs (11962, -0.15 DPS) [quest]; Windtalker's Wristguards (19582, -0.47 DPS) [rep]; Dryad's Wrist Bindings (19595, -3.51 DPS, sim-verified) [rep] |
| hands | Storm Gauntlets (12632) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Lamellar Gloves (231643, +0.00 DPS) [pvp]; Theramore Handguards (271950, +0.00 DPS) [rep]; Theramore Handwraps (271945, -7.56 DPS, sim-verified) [rep] |
| waist | Soulforge Belt (226971) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Magister's Belt (16685, +0.00 DPS) [dungeon]; Highlander's Lamellar Girdle (20042, +0.00 DPS) [rep]; Crystallized Girdle (12606, -8.84 DPS, sim-verified) [dungeon] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Lamellar Legplates (16475, +0.00 DPS) [vendor]; Marshal's Lamellar Leggings (231647, +0.00 DPS) [vendor]; Sentinel's Lizardhide Pants (22750, -4.84 DPS, sim-verified) [rep] |
| feet | Dragonrider Boots (18102) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 98.3 attack_power points (10.12 DPS) | yes | Marshal's Lamellar Boots (16472, +0.00 DPS) [vendor]; Death Knight Sabatons (18692, +0.00 DPS) [dungeon]; Marshal's Lamellar Sabatons (231652, +0.00 DPS) [vendor] |
| finger1 | Seal of Rivendare (13345) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -0.80 DPS) [dungeon]; Maiden's Circle (13001, -1.70 DPS) [world_drop]; Naglering (11669, -9.92 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Songstone of Ironforge (12543, -0.75 DPS) [quest]; Maiden's Circle (13001, -0.75 DPS) [world_drop]; Band of the Damned (276073, -6.59 DPS, sim-verified) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Second Wind (11819, -4.36 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sanctified Orb (20512, +0.00 DPS) [quest]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | The Unstoppable Force (19323) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Claymore (234565, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Stormcarver (250617, -3.64 DPS, sim-verified) [crafted] |
| off_hand | - | - |  |  |  |
| ranged | Libram of Fervor (23203) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Libram of Law (272435, -5.55 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 2588, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak

### Band 60, raid preset (human, 05005000200000000-50300000000000000-05233301001301351)

Set DPS (verified): 838.2. Weights run: 7.9s. Verify run: 107.4s. 2588 eligible items had no known source.

Race sweep: human 838.2 ± 0.9, dwarf 830.9 ± 0.9 (dps); the guide race human is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.420 ± 0.005, agility=2.312 ± 0.048, crit=3.085 ± 0.065 per rating point (14 rating = 1%, 43.196 per %), hit=5.961 ± 0.280 per rating point (10 rating = 1%, 59.612 per %), melee_haste=26.935 ± 3.578, intellect=1.699 ± 0.062, spell_power=1.911 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Soulforge Greathelm (226976) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lionheart Helm (12640, +0.00 DPS) [crafted]; Field Marshal's Lamellar Faceguard (16474, +0.00 DPS) [vendor]; Stalwart Helm (250599, +0.00 DPS) [crafted] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 90.4 attack_power points (13.90 DPS) | yes | Star of Mystaria (12103, -0.16 DPS) [dungeon]; Beads of Ogre Might (22150, -1.04 DPS) [quest]; Pendant of Celerity (22340, -1.18 DPS) [dungeon] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Truestrike Shoulders (12927, +0.00 DPS) [dungeon]; Theramore Epaulets (271956, +0.00 DPS) [rep]; Lightforge Spaulders (16729, -0.25 DPS) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Howler's Furs (272414, -2.49 DPS) [vendor]; Cloak of Flames (3475, -6.79 DPS) [world_drop]; Stalwart Cloak (272415, -6.79 DPS) [vendor] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Breastplate of Bloodthirst (12757, +0.00 DPS) [quest]; Dawn Armor (252483, +0.00 DPS) [crafted]; Field Marshal's Lamellar Breastplate (231649, -0.08 DPS) [vendor] |
| wrist | Soulforge Bracers (226970) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battleborn Armbraces (12936, +0.00 DPS) [dungeon]; Slashclaw Bracers (13211, +0.00 DPS) [dungeon]; Spike Crested Bracers (280061, +0.00 DPS) [dungeon] |
| hands | Soulforge Gauntlets (226975) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; Voone's Vice Grips (13963, +0.00 DPS) [quest]; Marshal's Lamellar Gauntlets (231650, +0.00 DPS) [vendor] |
| waist | Soulforge Belt (226971) | Just Compensation [quest] | 117.8 attack_power points (18.11 DPS) | yes | Marksman's Girdle (22232, -1.48 DPS) [dungeon]; Sash of the Grand Hunt (22207, -2.04 DPS) [dungeon]; Ban'thok Sash (11662, -2.81 DPS) [dungeon] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sentinel's Plate Legguards (237825, -2.40 DPS) [vendor]; Sentinel's Lamellar Legguards (22753, -3.93 DPS) [rep] |
| feet | Bloodmail Boots (14616) | Scholomance [dungeon] | 116.9 attack_power points (17.97 DPS) | yes | Windreaver Greaves (13967, -0.65 DPS) [dungeon]; Kayser's Boots of Precision (22231, -2.93 DPS) [dungeon]; Greaves of Withering Despair (22240, -2.96 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -3.82 DPS) [vendor]; Rune Band of Wizardry (22339, -4.98 DPS) [dungeon]; Blackstone Ring (17713, -5.72 DPS) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -1.32 DPS) [vendor]; Rune Band of Wizardry (22339, -2.48 DPS) [dungeon]; Blackstone Ring (17713, -3.23 DPS) [dungeon] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Weakness Analyzer (272438, +0.00 DPS) [vendor] |
| trinket2 | Sanctified Orb (20512) | Forging the Mightstone [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Weakness Analyzer (272438, +0.00 DPS) [vendor] |
| main_hand | The Unstoppable Force (19323) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Claymore (234565, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Grand Marshal's Polearm (234570, +0.00 DPS) [vendor] |
| off_hand | - | - |  |  |  |
| ranged | Libram of Law (272435) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

No-known-source sample (15 of 2588, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak

## Horde

### Band 60 (undead, 05005000200000000-50300000000000000-05233301001301351)

Set DPS (verified): 339.2. Weights run: 8.9s. Verify run: 105.7s. 2621 eligible items had no known source.

Race sweep: undead 339.2 ± 0.4 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.200 ± 0.005, agility=1.228 ± 0.027, crit=1.734 ± 0.039 per rating point (14 rating = 1%, 24.281 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=15.555 ± 2.335, intellect=3.764 ± 0.130, spell_power=2.117 ± 0.004

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 193.1 attack_power points (19.87 DPS) | yes | Coif of Elements (16667, -6.76 DPS) [dungeon]; The Postmaster's Band (13390, -6.92 DPS) [dungeon]; Magister's Crown (16686, -11.17 DPS, sim-verified) [dungeon] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | 94.8 attack_power points (9.76 DPS) | yes | Jeweled Amulet of Cainwyn (1443, -1.48 DPS) [world_drop]; Beads of Ogre Mojo (22149, -2.28 DPS) [quest]; Archlight Talisman (15856, -3.27 DPS) [quest] |
| shoulder | Darkspear Shoulderguards (272958) | Creeg Bothunk [vendor] | 135.5 attack_power points (13.94 DPS) | yes | Darkspear Shoulderpads (272103, -0.87 DPS) [vendor]; Darkspear Shoulders (272104, -0.87 DPS) [vendor]; Mantle of the Timbermaw (19050, -2.71 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-verified (+2.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Shroud of the Exile (15421, -0.10 DPS) [quest]; Darkspear Raider's Cloak (272063, -0.39 DPS) [vendor]; Royal Tribunal Cloak (13376, -2.08 DPS, sim-verified) [dungeon] |
| chest | Magister's Robes (16688) | Blackrock Spire: General Drakkisath [dungeon] | 130.8 attack_power points (13.46 DPS) | yes | Alanna's Embrace (13314, -0.70 DPS) [dungeon]; Vest of Elements (16666, -0.70 DPS) [dungeon]; Blue Dragonscale Breastplate (15048, -0.87 DPS) [crafted] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 76.7 attack_power points (7.89 DPS) | yes | Windtalker's Wristguards (19582, -0.88 DPS) [rep]; Funeral Cuffs (12626, -1.16 DPS) [dungeon]; Manacle Cuffs (11962, -1.93 DPS, sim-verified) [quest] |
| hands | Storm Gauntlets (12632) | Blacksmithing [crafted] | sim-verified (+3.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Raider Handwraps (272098, +0.00 DPS) [vendor]; Raider Handguards (272101, +0.00 DPS) [vendor] |
| waist | Defiler's Lamellar Girdle (20177) | The Defilers [rep] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Magister's Belt (16685, -0.11 DPS) [dungeon]; Lightforge Belt (16723, -0.17 DPS) [dungeon]; Crystallized Girdle (12606, -0.77 DPS, sim-verified) [dungeon] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Red Dragonscale Leggings (252603, -1.00 DPS) [crafted]; Outrider's Lizardhide Pants (22741, -2.47 DPS, sim-verified) [rep]; Champion's Legplates (250598, -2.90 DPS) [crafted] |
| feet | Dragonrider Boots (18102) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 98.3 attack_power points (10.12 DPS) | yes | Omnicast Boots (11822, -1.11 DPS) [dungeon]; Firemoss Boots (22275, -1.62 DPS) [dungeon]; Death Knight Sabatons (18692, -3.60 DPS, sim-verified) [dungeon] |
| finger1 | Seal of Rivendare (13345) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -0.80 DPS) [dungeon]; Maiden's Circle (13001, -1.70 DPS) [world_drop]; Naglering (11669, -9.08 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-verified (+2.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Eye of Orgrimmar (12545, -0.75 DPS) [quest]; Maiden's Circle (13001, -0.75 DPS) [world_drop]; Band of the Damned (276073, -2.17 DPS, sim-verified) [dungeon] |
| trinket1 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, -3.59 DPS, sim-verified) [vendor] |
| main_hand | The Unstoppable Force (19323) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Greatsword (234542, +0.00 DPS) [pvp]; High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; Stormcarver (250617, -6.74 DPS, sim-verified) [crafted] |
| off_hand | - | - |  |  |  |
| ranged | Libram of Fervor (23203) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Libram of Invocation (249442, -5.13 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 2621, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh

### Band 60, raid preset (undead, 05005000200000000-50300000000000000-05233301001301351)

Set DPS (verified): 842.9. Weights run: 7.9s. Verify run: 103.2s. 2621 eligible items had no known source.

Race sweep: undead 842.9 ± 1.0 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.420 ± 0.005, agility=1.683 ± 0.034, crit=2.279 ± 0.045 per rating point (14 rating = 1%, 31.907 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=26.130 ± 2.460, intellect=1.338 ± 0.018, spell_power=1.798 ± 0.002

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | sim-verified (+28.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Stalwart Helm (250599, -1.95 DPS) [crafted]; Eye of Rend (12587, -4.52 DPS) [dungeon]; Black Dragonscale Helm (252605, -28.07 DPS, sim-verified) [crafted] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 57.9 attack_power points (11.26 DPS) | yes | Lady Maye's Pendant (14558, -2.47 DPS) [world_drop]; Emberfury Talisman (12929, -2.96 DPS) [dungeon]; Beads of Ogre Mojo (22149, -3.60 DPS) [quest] |
| shoulder | Defiler's Lamellar Spaulders (20184) | The Defilers [rep] | 85.6 attack_power points (16.64 DPS) | yes | Mantle of the Timbermaw (19050, -1.11 DPS) [crafted]; Darkspear Pauldrons (272105, -1.59 DPS) [vendor]; Darkspear Epaulets (272106, -1.59 DPS) [vendor] |
| back | Cloak of Flames (3475) | World drop [world_drop] | sim-verified (+3.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Deathguard's Cloak (20068, +0.00 DPS) [rep]; Crystalline Threaded Cape (20697, +0.00 DPS) [world]; Cape of the Black Baron (13340, -3.44 DPS, sim-verified) [dungeon] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 142.1 attack_power points (27.64 DPS) | yes | Savage Gladiator Chain (11726, -5.35 DPS, sim-verified) [dungeon]; Dawn Armor (252483, -9.31 DPS) [crafted]; Tombstone Breastplate (13944, -9.57 DPS) [dungeon] |
| wrist | Berserker Bracers (19578) | Warsong Outriders [rep] | 59.4 attack_power points (11.56 DPS) | yes | Forest Stalker's Bracers (19587, -0.16 DPS) [rep]; Dryad's Wrist Bindings (19595, -1.79 DPS) [rep] |
| hands | Storm Gauntlets (12632) | Blacksmithing [crafted] | sim-verified (+5.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Stonerender Gauntlets (17007, +0.00 DPS) [world_drop]; Timbermaw Brawlers (19049, +0.00 DPS) [crafted]; Raider Gauntlets (272095, -5.54 DPS, sim-verified) [vendor] |
| waist | Vindicator's Belt (272404) | Pix Xizzix [vendor] | 86.8 attack_power points (16.89 DPS) | yes | Defiler's Lamellar Girdle (20177, -1.02 DPS) [rep]; Might of the Timbermaw (19044, -2.42 DPS) [crafted]; Defiler's Plate Girdle (20204, -2.68 DPS) [rep] |
| legs | Champion's Legplates (250598) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Pristine Scorpid Leggings (252606, +0.00 DPS) [crafted]; Ironfeather Leggings (252486, -3.79 DPS) [crafted]; Outrider's Lizardhide Pants (22741, -4.77 DPS) [rep] |
| feet | Defiler's Lamellar Greaves (20181) | The Defilers [rep] | 64.8 attack_power points (12.60 DPS) | yes | Death Knight Sabatons (18692, -0.71 DPS) [dungeon]; Battlechaser's Greaves (12555, -1.75 DPS) [dungeon]; Skirmisher's Mail Sabatons (252578, -1.94 DPS) [crafted] |
| finger1 | Don Mauricio's Band of Domination (22433) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Band (19510, -0.80 DPS) [rep]; Painweaver Band (13098, -1.51 DPS) [dungeon]; Naglering (11669, -10.22 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -0.39 DPS) [dungeon]; Maiden's Circle (13001, -0.81 DPS) [world_drop]; Legionnaire's Band (19510, -11.44 DPS, sim-verified) [rep] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-verified (+8.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | The Unstoppable Force (19323) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Destroyer (234546, +0.00 DPS) [pvp]; High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; Stormcarver (250617, -10.49 DPS, sim-verified) [crafted] |
| off_hand | - | - |  |  |  |
| ranged | Libram of Law (272435) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Libram of Fervor (23203, +0.00 DPS) [world_drop] |

No-known-source sample (15 of 2621, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3579 Ornate Copper Shoulders; 4081 Blackforge Leggings; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh

