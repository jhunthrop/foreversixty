# Raid BiS: Assassination

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 00530311251051031-3023030202012200000-000000000000000000)

Set DPS (verified): 373.9. Weights run: 5.5s. Verify run: 66.6s. 2002 eligible items had no known source.

Race sweep: gnome 374.4 ± 0.3, night-elf 373.9 ± 0.3, human 372.4 ± 0.3, high-order-skyborne 372.1 ± 0.3, dwarf 370.7 ± 0.3 (dps); gnome beats the guide race night-elf by 0.5 (0.12%) ± 0.5, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.585 ± 0.031, crit=1.436 ± 0.057 per rating point (14 rating = 1%, 20.100 per %), hit=1.188 ± 0.089 per rating point (10 rating = 1%, 11.884 per %), melee_haste=9.179 ± 1.748

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | 59.7 attack_power points (8.69 DPS) | yes | Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp]; Ebon Mask (19984, -10.42 DPS, sim-verified) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 46.1 attack_power points (6.70 DPS) | yes | Beads of Ogre Might (22150, -1.49 DPS) [quest]; Imperial Jewel (11933, -2.05 DPS) [dungeon]; Will of the Martyr (17044, -2.34 DPS) [quest] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | 62.9 attack_power points (9.15 DPS) | yes | Highlander's Leather Shoulders (20059, -0.64 DPS) [rep]; Lieutenant Commander's Leather Shoulders (227054, -1.30 DPS) [pvp]; Highlander's Lizardhide Shoulders (20060, -2.02 DPS) [rep] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Honor Guard (20073, -0.27 DPS) [rep]; Howler's Furs (272414, -0.57 DPS) [vendor]; Blackveil Cape (11626, -2.27 DPS) [dungeon] |
| chest | Darkmantle Tunic (226825) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Breastplate of Bloodthirst (12757, +0.00 DPS) [quest]; Timbermaw Tunic (252484, +0.00 DPS) [crafted]; Dawn Armor (252483, -6.44 DPS, sim-verified) [crafted] |
| wrist | Darkmantle Bracers (226830) | An Earnest Proposition [quest] | sim-verified (+8.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Leather Armsplints (16460, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19589, +0.00 DPS) [rep] |
| hands | Darkmantle Gloves (226850) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devilsaur Gauntlets (15063, +0.00 DPS) [crafted]; Marshal's Leather Handgrips (231544, +0.00 DPS) [pvp]; Theramore Gloves (271948, -9.12 DPS, sim-verified) [rep] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 57.1 attack_power points (8.30 DPS) | yes | Marshal's Leather Cinch (16458, -1.06 DPS) [pvp]; Might of the Timbermaw (19044, -2.02 DPS) [crafted]; Highlander's Leather Girdle (20045, -3.93 DPS, sim-verified) [rep] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 83.0 attack_power points (12.07 DPS) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Knight-Captain's Leather Legguards (23299, -2.48 DPS) [vendor]; Devilsaur Leggings (15062, -2.76 DPS, sim-verified) [crafted] |
| feet | Pads of the Dread Wolf (13210) | Blackrock Spire: Halycon [dungeon] | 40.0 attack_power points (5.82 DPS) | yes | Swiftwalker Boots (12553, -0.25 DPS) [dungeon]; Apprentice's Protective Treads (280078, -0.36 DPS) [dungeon]; Shadowcraft Boots (16711, -0.46 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -2.02 DPS) [dungeon]; Blackstone Ring (17713, -2.05 DPS) [dungeon]; Naglering (11669, -9.41 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -0.32 DPS) [dungeon]; Protector's Band (19514, -0.67 DPS) [rep]; Painweaver Band (13098, -2.56 DPS, sim-verified) [dungeon] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Hand of Justice (11815, +0.00 DPS) [dungeon]; Emblem of Slamming (275009, +0.00 DPS) [dungeon]; Thunderbrew's Boot Flask (744, -0.76 DPS, sim-verified) [quest] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackhand's Breadth (13965, +0.00 DPS) [quest]; Emblem of Slamming (275009, -2.91 DPS) [dungeon]; Hand of Justice (11815, -3.20 DPS) [dungeon] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Darrowspike (13984, -14.68 DPS, sim-verified) [quest] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (92.40 DPS) | yes | Electrified Dagger (19100, +0.00 DPS) [rep] |
| ranged | Riphook (12653) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, -0.12 DPS) [world_drop]; Bloodseeker (19107, -0.42 DPS) [quest]; Truesight Rifle (280083, -0.57 DPS) [dungeon] |

No-known-source sample (15 of 2002, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 60, raid preset (night-elf, 00530311251051031-3023030202012200000-000000000000000000)

Set DPS (verified): 936.1. Weights run: 5.7s. Verify run: 60.6s. 2002 eligible items had no known source.

Race sweep: gnome 940.7 ± 0.8, high-order-skyborne 937.8 ± 0.8, night-elf 936.1 ± 0.8, human 934.7 ± 0.8, dwarf 932.9 ± 0.8 (dps); gnome beats the guide race night-elf by 4.5 (0.48%) ± 1.1, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=1.100 ± 0.002, agility=2.251 ± 0.028, crit=2.448 ± 0.047 per rating point (14 rating = 1%, 34.272 per %), hit=5.417 ± 0.247 per rating point (10 rating = 1%, 54.167 per %), melee_haste=41.723 ± 1.612

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mask of the Unforgiven (13404, +0.00 DPS) [dungeon]; Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp] |
| neck | Beads of Ogre Might (22150) | Falrin's Vendetta [quest] | 78.2 attack_power points (8.90 DPS) | yes | Pendant of Celerity (22340, -0.17 DPS) [dungeon]; Star of Mystaria (12103, -0.88 DPS) [dungeon]; Sentimental Locket (276740, -1.86 DPS) [dungeon] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Truestrike Shoulders (12927, +0.00 DPS) [dungeon]; Lieutenant Commander's Leather Shoulders (227054, +0.00 DPS) [pvp]; Field Marshal's Leather Epaulets (231547, +0.00 DPS) [pvp] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of Flames (3475, -3.19 DPS) [world_drop]; Arcanoweave Cloak (272411, -3.19 DPS) [vendor]; Stalwart Cloak (272415, -3.19 DPS) [vendor] |
| chest | Darkmantle Tunic (226825) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dawn Armor (252483, +0.00 DPS) [crafted]; Field Marshal's Leather Chestpiece (231543, -0.46 DPS) [pvp]; Breastplate of Bloodthirst (12757, -1.47 DPS) [quest] |
| wrist | Darkmantle Bracers (226830) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackmist Armguards (12966, +0.00 DPS) [dungeon]; Forest Stalker's Bracers (19587, +0.00 DPS) [rep]; Oathbound Bracers (274599, +0.00 DPS) [dungeon] |
| hands | Darkmantle Gloves (226850) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Leather Handgrips (231544, +0.00 DPS) [pvp]; Theramore Gloves (271948, +0.00 DPS) [rep] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 155.6 attack_power points (17.72 DPS) | yes | Highlander's Leather Girdle (20045, -9.94 DPS) [rep]; Marshal's Leather Cinch (16458, -10.62 DPS) [pvp]; Might of the Timbermaw (19044, -11.50 DPS) [crafted] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 129.3 attack_power points (14.72 DPS) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Knight-Captain's Leather Legguards (23299, -0.78 DPS) [vendor] |
| feet | Shadowcraft Boots (16711) | Scholomance: Rattlegore [dungeon] | 63.5 attack_power points (7.23 DPS) | yes | Apprentice's Protective Treads (280078, -0.51 DPS) [dungeon]; Kayser's Boots of Precision (22231, -1.06 DPS) [dungeon]; Swiftwalker Boots (12553, -1.22 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -3.22 DPS) [dungeon]; Rune Band of Wizardry (22339, -5.50 DPS) [dungeon]; Channeler's Ring (272406, -5.50 DPS) [vendor] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -1.31 DPS) [dungeon]; Rune Band of Wizardry (22339, -3.59 DPS) [dungeon]; Channeler's Ring (272406, -3.59 DPS) [vendor] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Alcor's Sunrazor (14555, -0.32 DPS) [world_drop] |
| off_hand | Heartseeker (12783) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| ranged | Precisely Calibrated Boomstick (2100) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackcrow (12651, +0.00 DPS) [dungeon]; Truesight Rifle (280083, -0.88 DPS) [dungeon]; Ancient Bone Bow (18680, -0.93 DPS) [dungeon] |

No-known-source sample (15 of 2002, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

## Horde

### Band 60 (undead, 00530311251051031-3023030202012200000-000000000000000000)

Set DPS (verified): 374.9. Weights run: 5.5s. Verify run: 57.5s. 2005 eligible items had no known source.

Race sweep: undead 374.9 ± 0.3, windshaper-skyborne 369.4 ± 0.3, troll 368.9 ± 0.3, orc 368.0 ± 0.3 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.585 ± 0.031, crit=1.436 ± 0.057 per rating point (14 rating = 1%, 20.100 per %), hit=1.188 ± 0.089 per rating point (10 rating = 1%, 11.884 per %), melee_haste=9.179 ± 1.748

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | 59.7 attack_power points (8.69 DPS) | yes | Champion's Leather Helm (227057, +0.00 DPS) [pvp]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp]; Ebon Mask (19984, -0.53 DPS) [quest] |
| neck | Mark of Fordring (15411) | In Dreams [quest] | 46.1 attack_power points (6.70 DPS) | yes | Beads of Ogre Might (22150, -2.00 DPS, sim-verified) [quest]; Imperial Jewel (11933, -2.05 DPS) [dungeon]; Will of the Martyr (17044, -2.34 DPS) [quest] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | 62.9 attack_power points (9.15 DPS) | yes | Defiler's Leather Shoulders (20194, -0.64 DPS) [rep]; Champion's Leather Shoulders (227056, -1.30 DPS) [pvp]; Defiler's Lizardhide Shoulders (20175, -2.02 DPS) [rep] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deathguard's Cloak (20068, -0.27 DPS) [rep]; Howler's Furs (272414, -0.57 DPS) [vendor]; Blackveil Cape (11626, -2.27 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 90.6 attack_power points (13.18 DPS) | yes | Breastplate of Bloodthirst (12757, -2.30 DPS) [quest]; Warlord's Leather Breastplate (231549, -2.54 DPS) [pvp]; Timbermaw Tunic (252484, -4.52 DPS, sim-verified) [crafted] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 41.1 attack_power points (5.98 DPS) | yes | General's Leather Armsplints (16559, -0.15 DPS) [pvp]; Deepfury Bracers (13120, -1.94 DPS) [world_drop]; Wristguards of Renown (22204, -2.37 DPS) [dungeon] |
| hands | Devilsaur Gauntlets (15063) | Leatherworking [crafted] | sim-verified (+1.2 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Leather Mitts (231555, +0.00 DPS) [pvp]; Raider Gloves (272099, +0.00 DPS) [vendor]; Gloves of Holy Might (867, -1.22 DPS, sim-verified) [world_drop] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 57.1 attack_power points (8.30 DPS) | yes | General's Leather Girdle (16557, -1.06 DPS) [pvp]; Might of the Timbermaw (19044, -2.02 DPS) [crafted]; Defiler's Leather Girdle (20190, -4.45 DPS, sim-verified) [rep] |
| legs | Devilsaur Leggings (15062) | Leatherworking [crafted] | 66.1 attack_power points (9.61 DPS) | yes | General's Leather Legguards (231554, +0.00 DPS) [pvp]; Legionnaire's Leather Legguards (227059, -0.02 DPS) [pvp]; Outrider's Leather Pants (22740, -0.23 DPS) [rep] |
| feet | Pads of the Dread Wolf (13210) | Blackrock Spire: Halycon [dungeon] | 40.0 attack_power points (5.82 DPS) | yes | Swiftwalker Boots (12553, -0.25 DPS) [dungeon]; Apprentice's Protective Treads (280078, -0.36 DPS) [dungeon]; Shadowcraft Boots (16711, -0.46 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Painweaver Band (13098, -2.02 DPS) [dungeon]; Blackstone Ring (17713, -2.05 DPS) [dungeon]; Naglering (11669, -9.57 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -0.32 DPS) [dungeon]; Legionnaire's Band (19510, -0.67 DPS) [rep]; Painweaver Band (13098, -4.07 DPS, sim-verified) [dungeon] |
| trinket1 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-verified (+0.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Blackhand's Breadth (13965, -0.72 DPS, sim-verified) [quest]; Emblem of Slamming (275009, -2.91 DPS) [dungeon]; Hand of Justice (11815, -3.20 DPS) [dungeon] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Emblem of Slamming (275009, -1.21 DPS) [dungeon]; Gill's Gills (286646, -1.50 DPS) [dungeon]; Hand of Justice (11815, -2.89 DPS, sim-verified) [dungeon] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; Glacial Blade (19099, -17.13 DPS, sim-verified) [rep] |
| off_hand | Alcor's Sunrazor (14555) | World drop [world_drop] | 635.4 attack_power points (92.40 DPS) | yes | Glacial Blade (19099, +0.00 DPS) [rep] |
| ranged | Riphook (12653) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, -0.12 DPS) [world_drop]; Bloodseeker (19107, -0.42 DPS) [quest]; Truesight Rifle (280083, -0.57 DPS) [dungeon] |

No-known-source sample (15 of 2005, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

### Band 60, raid preset (undead, 00530311251051031-3023030202012200000-000000000000000000)

Set DPS (verified): 925.0. Weights run: 5.7s. Verify run: 58.2s. 2005 eligible items had no known source.

Race sweep: undead 925.0 ± 0.8, windshaper-skyborne 923.1 ± 0.8, orc 921.7 ± 0.8, troll 921.2 ± 0.8 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=1.100 ± 0.002, agility=2.251 ± 0.028, crit=2.448 ± 0.047 per rating point (14 rating = 1%, 34.272 per %), hit=5.417 ± 0.247 per rating point (10 rating = 1%, 54.167 per %), melee_haste=41.723 ± 1.612

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shadowcraft Cap (16707) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mask of the Unforgiven (13404, +0.00 DPS) [dungeon]; Champion's Leather Helm (227057, +0.00 DPS) [pvp]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp] |
| neck | Beads of Ogre Might (22150) | Falrin's Vendetta [quest] | 78.2 attack_power points (8.90 DPS) | yes | Pendant of Celerity (22340, -0.17 DPS) [dungeon]; Star of Mystaria (12103, -0.88 DPS) [dungeon]; Sentimental Locket (276740, -1.86 DPS) [dungeon] |
| shoulder | Shadowcraft Spaulders (16708) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Truestrike Shoulders (12927, +0.00 DPS) [dungeon]; Champion's Leather Shoulders (227056, +0.00 DPS) [pvp]; Warlord's Leather Spaulders (231551, +0.00 DPS) [pvp] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of Flames (3475, -3.19 DPS) [world_drop]; Arcanoweave Cloak (272411, -3.19 DPS) [vendor]; Stalwart Cloak (272415, -3.19 DPS) [vendor] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 171.7 attack_power points (19.55 DPS) | yes | Darkmantle Tunic (226825, -2.36 DPS) [quest]; Warlord's Leather Breastplate (231549, -2.82 DPS) [pvp]; Breastplate of Bloodthirst (12757, -3.82 DPS) [quest] |
| wrist | Shadowcraft Bracers (16710) | Scholomance: Scholomance Occultist [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackmist Armguards (12966, +0.00 DPS) [dungeon]; Forest Stalker's Bracers (19587, +0.00 DPS) [rep]; Oathbound Bracers (274599, +0.00 DPS) [dungeon] |
| hands | Shadowcraft Gloves (16712) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Leather Mitts (231555, +0.00 DPS) [pvp]; Raider Gloves (272099, +0.00 DPS) [vendor] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 155.6 attack_power points (17.72 DPS) | yes | Defiler's Leather Girdle (20190, -9.94 DPS) [rep]; General's Leather Girdle (16557, -10.62 DPS) [pvp]; Might of the Timbermaw (19044, -11.50 DPS) [crafted] |
| legs | Plaguehound Leggings (18736) | Stratholme: Fleshflayer Ghoul [dungeon] | 121.7 attack_power points (13.86 DPS) | yes | Legionnaire's Leather Legguards (227059, +0.00 DPS) [pvp]; General's Leather Legguards (231554, +0.00 DPS) [pvp]; Blademaster Leggings (12963, -1.05 DPS) [dungeon] |
| feet | Shadowcraft Boots (16711) | Scholomance: Rattlegore [dungeon] | 63.5 attack_power points (7.23 DPS) | yes | Apprentice's Protective Treads (280078, -0.51 DPS) [dungeon]; Kayser's Boots of Precision (22231, -1.06 DPS) [dungeon]; Swiftwalker Boots (12553, -1.22 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -3.22 DPS) [dungeon]; Rune Band of Wizardry (22339, -5.50 DPS) [dungeon]; Channeler's Ring (272406, -5.50 DPS) [vendor] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -1.31 DPS) [dungeon]; Rune Band of Wizardry (22339, -3.59 DPS) [dungeon]; Channeler's Ring (272406, -3.59 DPS) [vendor] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| main_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; Alcor's Sunrazor (14555, -0.32 DPS) [world_drop] |
| off_hand | Heartseeker (12783) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| ranged | Blackcrow (12651) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Precisely Calibrated Boomstick (2100, -2.57 DPS) [world_drop]; Truesight Rifle (280083, -3.46 DPS) [dungeon]; Ancient Bone Bow (18680, -3.50 DPS) [dungeon] |

No-known-source sample (15 of 2005, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

