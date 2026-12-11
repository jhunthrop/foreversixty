# Raid BiS: Enhancement

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (dwarf, 0535001000000000-054030310051202051-0500000000000000)

Set DPS (verified): 307.0. Weights run: 4.7s. Verify run: 48.9s. 2493 eligible items had no known source.

Race sweep: dwarf 307.0 ± 0.5 (dps); the guide race dwarf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.000 ± 0.005, agility=1.733 ± 0.079, crit=2.799 ± 0.117 per rating point (14 rating = 1%, 39.187 per %), hit=4.188 ± 0.233 per rating point (10 rating = 1%, 41.877 per %), melee_haste=19.721 ± 1.977, intellect=4.319 ± 0.118, spell_power=0.773 ± 0.003

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 239.7 attack_power points (18.50 DPS) | yes | Chief Architect's Monocle (11839, -7.27 DPS) [dungeon]; Blue Dragonscale Helm (252604, -7.78 DPS) [crafted]; Cap of the Scarlet Savant (12752, -8.49 DPS, sim-verified) [quest] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | 90.6 attack_power points (6.99 DPS) | yes | Nacreous Shell Necklace (22403, -0.55 DPS) [dungeon]; Jeweled Amulet of Cainwyn (1443, -0.63 DPS) [world_drop]; Star of Mystaria (12103, -6.49 DPS, sim-verified) [dungeon] |
| shoulder | Theramore Shoulderguards (272957) | Theramore Expeditionary Force [rep] | sim-verified (+1.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Theramore Shoulderpads (271953, -0.24 DPS) [rep]; Theramore Shoulders (271954, -0.24 DPS) [rep]; Soulstealer Mantle (13374, -1.80 DPS, sim-verified) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Royal Tribunal Cloak (13376, -1.22 DPS) [dungeon]; Howler's Furs (272414, -1.46 DPS) [vendor]; Expeditionary's Cape (271907, -1.52 DPS) [rep] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-verified (+3.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Magister's Robes (16688, -0.48 DPS) [dungeon]; Blue Dragonscale Breastplate (15048, -0.72 DPS) [crafted]; Dawn Armor (252483, -3.19 DPS, sim-verified) [crafted] |
| wrist | Magiskull Cuffs (13107) | World drop [world_drop] | 73.4 attack_power points (5.67 DPS) | yes | Windtalker's Wristguards (19582, -0.07 DPS) [rep]; Manacle Cuffs (11962, -0.25 DPS) [quest]; Aristocratic Cuffs (12546, -0.43 DPS) [dungeon] |
| hands | Theramore Handwraps (271945) | Theramore Expeditionary Force [rep] | sim-verified (+2.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; Bloodmail Gauntlets (14615, -1.42 DPS) [dungeon]; Gloves of Holy Might (867, -2.71 DPS, sim-verified) [world_drop] |
| waist | Stormseeker's Girdle (272399) | Pix Xizzix [vendor] | sim-verified (+1.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Highlander's Mail Girdle (20044, -0.26 DPS) [vendor]; Highlander's Lizardhide Girdle (20046, -0.26 DPS) [rep]; Clutch of Andros (13956, -1.80 DPS, sim-verified) [dungeon] |
| legs | Sentinel's Lizardhide Pants (22750) | Silverwing Sentinels [rep] | sim-verified (+4.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Red Dragonscale Leggings (252603, -0.86 DPS) [crafted]; Ironfeather Leggings (252486, -1.43 DPS) [crafted]; Sentinel's Chain Leggings (237819, -4.85 DPS, sim-verified) [vendor] |
| feet | Kayser's Boots of Precision (22231) | Blackrock Spire: War Master Voone [dungeon] | 122.7 attack_power points (9.47 DPS) | yes | Windreaver Greaves (13967, -2.23 DPS) [dungeon]; Greaves of Withering Despair (22240, -2.25 DPS) [dungeon]; Bloodmail Boots (14616, -2.61 DPS, sim-verified) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.10 DPS) [rep]; Mindseye Circle (10634, -2.82 DPS) [dungeon]; Naglering (11669, -8.74 DPS, sim-verified) [dungeon] |
| finger2 | Seal of Rivendare (13345) | Stratholme: Baron Rivendare [dungeon] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Mindseye Circle (10634, -0.53 DPS) [dungeon]; Don Julio's Band (19325, -0.79 DPS, sim-verified) [rep]; Cutthroat's Signet (272408, -1.04 DPS) [vendor] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+15.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Blackhand's Breadth (13965, -7.26 DPS, sim-verified) [quest] |
| main_hand | The Unstoppable Force (19323) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Sunderer (234566, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp]; Flameslash Crescent (280056, -8.51 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Rage (22395, +0.00 DPS) [dungeon] |

No-known-source sample (15 of 2493, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

### Band 60, raid preset (dwarf, 0535001000000000-054030310051202051-0500000000000000)

Set DPS (verified): 910.4. Weights run: 4.2s. Verify run: 51.8s. 2493 eligible items had no known source.

Race sweep: dwarf 910.4 ± 1.3 (dps); the guide race dwarf is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.200 ± 0.005, agility=1.412 ± 0.053, crit=2.377 ± 0.079 per rating point (14 rating = 1%, 33.281 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=20.899 ± 2.049, intellect=1.694 ± 0.021, spell_power=0.891 ± 0.001

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 127.3 attack_power points (28.15 DPS) | yes | Cap of the Scarlet Savant (12752, -5.94 DPS) [quest]; Eye of Rend (12587, -9.81 DPS) [dungeon]; Ragefury Eyepatch (11735, -10.51 DPS) [dungeon] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 59.3 attack_power points (13.11 DPS) | yes | Lady Maye's Pendant (14558, -3.82 DPS) [world_drop]; Emberfury Talisman (12929, -4.57 DPS) [dungeon]; Jeweled Amulet of Cainwyn (1443, -5.18 DPS) [world_drop] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 71.4 attack_power points (15.79 DPS) | yes | Theramore Epaulets (271956, +0.00 DPS) [rep]; Mantle of the Timbermaw (19050, -0.21 DPS) [crafted]; Highlander's Lizardhide Shoulders (20060, -0.91 DPS) [rep] |
| back | Sergeant Major's Cape (16337) | PvP rank 5 · Sergeant Major · Alliance [pvp] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cape of the Black Baron (13340, -0.28 DPS) [dungeon]; Cloak of the Honor Guard (20073, -0.31 DPS) [rep]; Shroud of Domination (22337, -1.12 DPS) [dungeon] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 131.3 attack_power points (29.04 DPS) | yes | Savage Gladiator Chain (11726, -5.84 DPS) [dungeon]; Tombstone Breastplate (13944, -8.48 DPS) [dungeon]; Dawn Armor (252483, -10.12 DPS) [crafted] |
| wrist | Windtalker's Wristguards (19582) | Silverwing Sentinels [rep] | 51.6 attack_power points (11.40 DPS) | yes | Forest Stalker's Bracers (19587, -0.12 DPS) [rep]; Prowler's Leather Bracers (252539, -2.96 DPS) [crafted] |
| hands | Bloodmail Gauntlets (14615) | Scholomance [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Timbermaw Brawlers (19049, -1.87 DPS) [crafted]; Stonerender Gauntlets (17007, -2.33 DPS) [world_drop]; Theramore Gloves (271948, -2.68 DPS) [rep] |
| waist | Windseeker's Belt (272410) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Highlander's Chain Girdle (20043, +0.00 DPS) [rep]; Highlander's Leather Girdle (20045, +0.00 DPS) [rep]; Might of the Timbermaw (19044, -0.24 DPS) [crafted] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 116.0 attack_power points (25.65 DPS) | yes | Sentinel's Silk Leggings (237815, -0.87 DPS) [vendor]; Sentinel's Lizardhide Pants (237817, -0.87 DPS) [vendor] |
| feet | Bloodmail Boots (14616) | Scholomance [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Scalegut Treaders (275618, +0.00 DPS) [crafted]; Apprentice's Protective Treads (280078, +0.00 DPS) [dungeon]; Prowler's Leather Boots (252468, -0.86 DPS) [crafted] |
| finger1 | Magni's Will (12548) | The Princess's Surprise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -0.75 DPS) [dungeon]; Amalgam's Band (22326, -1.16 DPS) [dungeon]; Don Mauricio's Band of Domination (22433, -1.24 DPS) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -0.44 DPS) [dungeon]; Amalgam's Band (22326, -0.85 DPS) [dungeon]; Don Mauricio's Band of Domination (22433, -0.93 DPS) [dungeon] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | The Unstoppable Force (19323) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Sunderer (234566, +0.00 DPS) [pvp]; Grand Marshal's Battle Hammer (234567, +0.00 DPS) [pvp]; Grand Marshal's Demolisher (234568, +0.00 DPS) [pvp] |
| off_hand | - | - |  |  |  |
| ranged | Totem of Rage (22395) | Blackrock Depths: Magmus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

No-known-source sample (15 of 2493, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

## Horde

### Band 60 (orc, 0535001000000000-054030310051202051-0500000000000000)

Set DPS (verified): 305.7. Weights run: 4.7s. Verify run: 52.3s. 2444 eligible items had no known source.

Race sweep: windshaper-skyborne 307.7 ± 0.4, orc 305.7 ± 0.5, troll 305.2 ± 0.4, tauren 303.1 ± 0.4 (dps); windshaper-skyborne beats the guide race orc by 2.0 (0.64%) ± 0.6, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.000 ± 0.005, agility=1.082 ± 0.063, crit=2.050 ± 0.095 per rating point (14 rating = 1%, 28.706 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=12.586 ± 1.759, intellect=4.490 ± 0.093, spell_power=0.975 ± 0.002

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 222.0 attack_power points (22.10 DPS) | yes | Warlord's Mail Headguard (231657, -4.84 DPS) [vendor]; Coif of The Five Thunders (227002, -6.03 DPS) [quest]; Cap of the Scarlet Savant (12752, -7.45 DPS) [quest] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | 96.0 attack_power points (9.56 DPS) | yes | Jeweled Amulet of Cainwyn (1443, -0.93 DPS) [world_drop]; Beads of Ogre Mojo (22149, -2.93 DPS) [quest]; Horizon Choker (13085, -3.30 DPS) [world_drop] |
| shoulder | Darkspear Shoulderguards (272958) | Creeg Bothunk [vendor] | 136.8 attack_power points (13.62 DPS) | yes | Darkspear Shoulderpads (272103, -0.39 DPS) [vendor]; Darkspear Shoulders (272104, -0.39 DPS) [vendor]; Warlord's Mail Spaulders (231659, -1.57 DPS) [pvp] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Royal Tribunal Cloak (13376, +0.00 DPS) [dungeon]; Darkspear Raider's Cloak (272063, +0.00 DPS) [vendor] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Mail Armor (16577, +0.00 DPS) [vendor]; Magister's Robes (16688, +0.00 DPS) [dungeon]; Warlord's Mail Breastplate (231662, +0.00 DPS) [vendor] |
| wrist | Windtalker's Wristguards (19582) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Manacle Cuffs (11962, +0.00 DPS) [quest]; Magiskull Cuffs (13107, +0.00 DPS) [world_drop]; Aristocratic Cuffs (12546, -0.27 DPS) [dungeon] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Mail Gauntlets (231660, +0.00 DPS) [pvp]; Raider Handwraps (272097, +0.00 DPS) [vendor] |
| waist | Stormseeker's Girdle (272399) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Mail Waistband (16575, -0.11 DPS) [pvp]; Defiler's Lizardhide Girdle (20171, -1.82 DPS) [rep]; Defiler's Mail Girdle (20195, -1.82 DPS) [rep] |
| legs | Outrider's Lizardhide Pants (22741) | Warsong Outriders [rep] | 164.3 attack_power points (16.35 DPS) | yes | General's Mail Leggings (231664, -0.06 DPS) [pvp]; Red Dragonscale Leggings (252603, -0.11 DPS) [crafted]; Outrider's Mail Leggings (22676, -0.88 DPS) [rep] |
| feet | Kayser's Boots of Precision (22231) | Blackrock Spire: War Master Voone [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragonrider Boots (18102, +0.00 DPS) [dungeon]; General's Mail Greaves (231656, +0.00 DPS) [vendor]; General's Mail Sabatons (231661, +0.00 DPS) [vendor] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Seal of Rivendare (13345, +0.00 DPS) [dungeon]; Band of the Damned (276073, -0.76 DPS) [dungeon]; Deep Rooted Ring (19109, -1.50 DPS) [world] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Seal of Rivendare (13345, +0.00 DPS) [dungeon]; Deep Rooted Ring (19109, +0.00 DPS) [world]; Band of the Damned (276073, +0.00 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | The Unstoppable Force (19323) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Axe (234543, +0.00 DPS) [pvp]; High Warlord's Pulverizer (234545, +0.00 DPS) [pvp]; High Warlord's Destroyer (234546, +0.00 DPS) [pvp] |
| off_hand | - | - |  |  |  |
| ranged | Totem of Rage (22395) | Blackrock Depths: Magmus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

No-known-source sample (15 of 2444, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

### Band 60, raid preset (orc, 0535001000000000-054030310051202051-0500000000000000)

Set DPS (verified): 898.3. Weights run: 4.2s. Verify run: 53.8s. 2444 eligible items had no known source.

Race sweep: windshaper-skyborne 901.5 ± 1.3, troll 898.6 ± 1.3, orc 898.3 ± 1.3, tauren 889.1 ± 1.3 (dps); windshaper-skyborne beats the guide race orc by 3.1 (0.35%) ± 1.8, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=2.200 ± 0.005, agility=1.412 ± 0.053, crit=2.377 ± 0.079 per rating point (14 rating = 1%, 33.281 per %), hit=not significant (0.000 ± 0.000) per rating point (10 rating = 1%, 0.000 per %), melee_haste=20.899 ± 2.049, intellect=1.694 ± 0.021, spell_power=0.891 ± 0.001

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 127.3 attack_power points (28.15 DPS) | yes | Skyfury Helm (20134, -3.86 DPS) [quest]; Warlord's Mail Headguard (231657, -4.24 DPS) [vendor]; Cap of the Scarlet Savant (12752, -5.94 DPS) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 59.3 attack_power points (13.11 DPS) | yes | Lady Maye's Pendant (14558, -3.82 DPS) [world_drop]; Emberfury Talisman (12929, -4.57 DPS) [dungeon]; Jeweled Amulet of Cainwyn (1443, -5.18 DPS) [world_drop] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 71.4 attack_power points (15.79 DPS) | yes | Warlord's Mail Pauldrons (231654, +0.00 DPS) [vendor]; Warlord's Mail Spaulders (231659, +0.00 DPS) [pvp]; Darkspear Epaulets (272106, +0.00 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deathguard's Cloak (20068, -0.03 DPS) [rep]; Shroud of Domination (22337, -0.83 DPS) [dungeon]; Blackveil Cape (11626, -1.82 DPS) [dungeon] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | 131.3 attack_power points (29.04 DPS) | yes | Savage Gladiator Chain (11726, -5.84 DPS) [dungeon]; Warlord's Mail Hauberk (231653, -6.10 DPS) [vendor]; Warlord's Mail Armor (16577, -8.03 DPS) [vendor] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Windtalker's Wristguards (19582, +0.00 DPS) [rep] |
| hands | Devilsaur Gauntlets (15063) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodmail Gauntlets (14615, +0.00 DPS) [dungeon]; General's Mail Vices (231655, +0.00 DPS) [vendor]; General's Mail Gauntlets (231660, +0.00 DPS) [pvp] |
| waist | Defiler's Chain Girdle (20150) (or Defiler's Leather Girdle (20190)) | The Defilers [rep] | 67.3 attack_power points (14.88 DPS) | yes | Defiler's Leather Girdle (20190, +0.00 DPS) [rep]; Windseeker's Belt (272410, -0.05 DPS) [vendor]; Cord of The Five Thunders (227008, -0.11 DPS) [quest] |
| legs | Devilsaur Leggings (15062) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Outrider's Lizardhide Pants (22741, +0.00 DPS) [rep]; General's Mail Legguards (231658, +0.00 DPS) [vendor]; Pristine Scorpid Leggings (252606, +0.00 DPS) [crafted] |
| feet | Bloodmail Boots (14616) | Scholomance [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Mail Greaves (231656, +0.00 DPS) [vendor]; Scalegut Treaders (275618, +0.00 DPS) [crafted]; Apprentice's Protective Treads (280078, +0.00 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Amalgam's Band (22326, -0.85 DPS) [dungeon]; Don Mauricio's Band of Domination (22433, -0.93 DPS) [dungeon]; Legionnaire's Band (19510, -1.18 DPS) [rep] |
| finger2 | Painweaver Band (13098) | Blackrock Spire: General Drakkisath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Amalgam's Band (22326, -0.41 DPS) [dungeon]; Don Mauricio's Band of Domination (22433, -0.49 DPS) [dungeon]; Legionnaire's Band (19510, -0.74 DPS) [rep] |
| trinket1 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Scalding Flamehoof (280074, +0.00 DPS) [dungeon] |
| main_hand | The Unstoppable Force (19323) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Axe (234543, +0.00 DPS) [pvp]; High Warlord's Pulverizer (234545, +0.00 DPS) [pvp]; High Warlord's Destroyer (234546, +0.00 DPS) [pvp] |
| off_hand | - | - |  |  |  |
| ranged | Totem of Rage (22395) | Blackrock Depths: Magmus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

No-known-source sample (15 of 2444, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

