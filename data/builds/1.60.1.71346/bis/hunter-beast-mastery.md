# Raid BiS: Beast Mastery

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 5420001505001251-0052350001400000-000000000000000000)

Set DPS (verified): 466.1. Weights run: 6.8s. Verify run: 71.4s. 2431 eligible items had no known source.

Race sweep: night-elf 466.1 ± 0.3, human 464.1 ± 0.3, high-order-skyborne 463.7 ± 0.3, dwarf 460.4 ± 0.3 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.457 ± 0.048, crit=3.047 ± 0.094 per rating point (14 rating = 1%, 42.660 per %), hit=3.590 ± 0.160 per rating point (10 rating = 1%, 35.896 per %), melee_haste=13.419 ± 1.883, intellect=3.599 ± 0.069, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 252.0 ranged_attack_power points (26.90 DPS) | yes | Field Marshal's Chain Helm (231580, -5.19 DPS) [pvp]; Field Marshal's Chain Greathelm (231562, -7.62 DPS) [vendor]; Beastmaster's Cap (226887, -8.68 DPS, sim-verified) [quest] |
| neck | Star of Mystaria (12103) | Stratholme: Balnazzar [dungeon] | 71.9 ranged_attack_power points (7.67 DPS) | yes | Pendant of Celerity (22340, -0.15 DPS) [dungeon]; Mark of Fordring (15411, -0.34 DPS) [quest]; Lady Maye's Pendant (14558, -0.37 DPS) [world_drop] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 136.0 ranged_attack_power points (14.52 DPS) | yes | Field Marshal's Chain Spaulders (16468, +0.00 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Howler's Furs (272414, -0.85 DPS) [vendor]; Expeditionary's Cape (271907, -1.52 DPS) [rep]; Arcanoweave Cloak (272411, -3.71 DPS, sim-verified) [vendor] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 206.5 ranged_attack_power points (22.04 DPS) | yes | Field Marshal's Chain Breastplate (16466, -0.33 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, -0.33 DPS) [vendor]; Beastmaster's Tunic (226886, -6.83 DPS, sim-verified) [quest] |
| wrist | Beastmaster's Bindings (226885) | An Earnest Proposition [quest] | 80.5 ranged_attack_power points (8.59 DPS) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19587, -1.58 DPS) [rep]; Windtalker's Wristguards (19582, -1.73 DPS, sim-verified) [rep] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Chain Grips (231560, +0.00 DPS) [pvp]; Marshal's Chain Vices (231578, +0.00 DPS) [vendor]; Trueaim Gauntlets (13255, -3.21 DPS, sim-verified) [dungeon] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 133.4 ranged_attack_power points (14.24 DPS) | yes | Marshal's Chain Girdle (16464, -0.68 DPS) [pvp]; Marksman's Girdle (22232, -2.65 DPS) [dungeon]; Sash of the Grand Hunt (22207, -3.32 DPS, sim-verified) [dungeon] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 242.2 ranged_attack_power points (25.85 DPS) | yes | Marshal's Chain Legguards (231577, -4.14 DPS) [pvp]; Marshal's Chain Legplates (231558, -6.57 DPS) [vendor]; Sentinel's Leather Pants (237818, -6.78 DPS) [vendor] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 119.4 ranged_attack_power points (12.75 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor]; Kayser's Boots of Precision (22231, -5.68 DPS, sim-verified) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.67 DPS) [vendor]; Amalgam's Band (22326, -3.02 DPS) [dungeon]; Naglering (11669, -11.51 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-verified (+1.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Channeler's Ring (272406, -1.76 DPS, sim-verified) [vendor]; Amalgam's Band (22326, -2.14 DPS) [dungeon]; Seal of Rivendare (13345, -2.47 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Behemoth Bones (280065, +0.00 DPS) [dungeon]; Second Wind (11819, -2.60 DPS, sim-verified) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Behemoth Bones (280065, -3.37 DPS, sim-verified) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Shadowblade (2163, -7.59 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Bloodseeker (19107, -5.20 DPS, sim-verified) [quest] |

No-known-source sample (15 of 2431, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (night-elf, 5420001505001251-0052350001400000-000000000000000000)

Set DPS (verified): 955.5. Weights run: 6.8s. Verify run: 69.3s. 2431 eligible items had no known source.

Race sweep: night-elf 955.5 ± 0.5, high-order-skyborne 953.5 ± 0.5, human 950.4 ± 0.5, dwarf 938.4 ± 0.5 (dps); the guide race night-elf is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.603 ± 0.053, crit=3.573 ± 0.115 per rating point (14 rating = 1%, 50.016 per %), hit=5.063 ± 0.235 per rating point (10 rating = 1%, 50.628 per %), melee_haste=not significant (4.415 ± 2.990), intellect=1.710 ± 0.033, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 190.7 ranged_attack_power points (31.57 DPS) | yes | Field Marshal's Chain Helm (231580, +0.00 DPS) [pvp]; Lieutenant Commander's Chain Helm (227066, -1.72 DPS) [pvp]; Beastmaster's Cap (226887, -14.14 DPS, sim-verified) [quest] |
| neck | Pendant of Celerity (22340) | Blackrock Spire: Lord Valthalak [dungeon] | 86.7 ranged_attack_power points (14.35 DPS) | yes | Mark of Fordring (15411, -1.76 DPS) [quest]; Beads of Ogre Might (22150, -1.99 DPS) [quest]; Star of Mystaria (12103, -5.22 DPS, sim-verified) [dungeon] |
| shoulder | Theramore Pauldrons (271955) (or Theramore Epaulets (271956)) | Theramore Expeditionary Force [rep] | 147.3 ranged_attack_power points (24.39 DPS) | yes | Field Marshal's Chain Spaulders (16468, +0.00 DPS) [vendor]; Field Marshal's Chain Shoulders (231576, +0.00 DPS) [vendor]; Theramore Epaulets (271956, +0.00 DPS) [rep] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -1.61 DPS) [vendor]; Shadow Prowler's Cloak (22269, -2.71 DPS) [dungeon]; Howler's Furs (272414, -9.95 DPS, sim-verified) [vendor] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 234.0 ranged_attack_power points (38.74 DPS) | yes | Field Marshal's Chain Breastplate (16466, -6.78 DPS) [vendor]; Field Marshal's Chain Hauberk (231581, -6.78 DPS) [vendor]; Beastmaster's Tunic (226886, -13.51 DPS, sim-verified) [quest] |
| wrist | Slashclaw Bracers (13211) | Blackrock Spire: Halycon [dungeon] | 75.9 ranged_attack_power points (12.56 DPS) | yes | Marshal's Chain Bracers (16461, +0.00 DPS) [pvp]; Beastmaster's Bindings (226885, -1.03 DPS) [quest]; Forest Stalker's Bracers (19587, -1.22 DPS) [rep] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; Marshal's Chain Vices (231578, +0.00 DPS) [vendor]; Voone's Vice Grips (13963, -10.09 DPS, sim-verified) [quest] |
| waist | Marksman's Girdle (22232) | Blackrock Spire: Urok Doomhowl [dungeon] | 126.3 ranged_attack_power points (20.91 DPS) | yes | Ranger's Belt (272397, -2.63 DPS) [vendor]; Sash of the Grand Hunt (22207, -4.54 DPS, sim-verified) [dungeon]; Marshal's Chain Girdle (16464, -5.08 DPS) [pvp] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 276.8 ranged_attack_power points (45.82 DPS) | yes | Sentinel's Leather Pants (237818, -13.15 DPS) [vendor]; Marshal's Chain Legguards (231577, -13.86 DPS) [pvp]; Knight-Captain's Chain Legguards (227072, -18.02 DPS) [pvp] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 129.5 ranged_attack_power points (21.45 DPS) | yes | Marshal's Chain Boots (16462, +0.00 DPS) [vendor]; Marshal's Chain Greaves (231579, +0.00 DPS) [vendor]; Bloodmail Boots (14616, -7.98 DPS, sim-verified) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -6.64 DPS) [vendor]; Blackstone Ring (17713, -7.29 DPS) [dungeon]; Naglering (11669, -19.27 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -5.04 DPS) [dungeon]; Painweaver Band (13098, -6.47 DPS) [dungeon]; Channeler's Ring (272406, -7.24 DPS, sim-verified) [vendor] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+6.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Cannonball Runner (13382, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-verified (+4.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Heart of Wyrmthalak (22321, -4.27 DPS, sim-verified) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Warmonger (13052, -1.72 DPS) [world_drop]; Shadowblade (2163, -10.06 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Blackcrow (12651, -23.84 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 2431, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

## Horde

### Band 60 (orc, 5420001505001251-0052350001400000-000000000000000000)

Set DPS (verified): 462.0. Weights run: 6.8s. Verify run: 72.4s. 2430 eligible items had no known source.

Race sweep: orc 462.0 ± 0.3, windshaper-skyborne 459.4 ± 0.3, troll 457.0 ± 0.3, tauren 450.3 ± 0.3 (dps); the guide race orc is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.457 ± 0.048, crit=3.047 ± 0.094 per rating point (14 rating = 1%, 42.660 per %), hit=3.590 ± 0.160 per rating point (10 rating = 1%, 35.896 per %), melee_haste=13.419 ± 1.883, intellect=3.599 ± 0.069, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 252.0 ranged_attack_power points (26.90 DPS) | yes | Warlord's Chain Helmet (16566, -5.19 DPS) [vendor]; Warlord's Chain Helm (231571, -5.19 DPS) [vendor]; Warlord's Chain Greathelm (231568, -7.62 DPS) [vendor] |
| neck | Pendant of Celerity (22340) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Star of Mystaria (12103, +0.00 DPS) [dungeon]; Mark of Fordring (15411, -0.19 DPS) [quest]; Lady Maye's Pendant (14558, -0.22 DPS) [world_drop] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 136.0 ranged_attack_power points (14.52 DPS) | yes | Warlord's Chain Pauldrons (231565, +0.00 DPS) [vendor]; Warlord's Chain Shoulders (231572, +0.00 DPS) [pvp]; Darkspear Epaulets (272106, +0.00 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -0.76 DPS) [vendor]; Howler's Furs (272414, -0.85 DPS) [vendor]; Darkspear Raider's Cloak (272063, -1.52 DPS) [vendor] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 206.5 ranged_attack_power points (22.04 DPS) | yes | Warlord's Chain Chestpiece (16565, -0.33 DPS) [vendor]; Warlord's Chain Hauberk (231573, -0.33 DPS) [vendor]; Warlord's Chain Armor (231566, -2.76 DPS) [vendor] |
| wrist | Beastmaster's Bindings (226885) | An Earnest Proposition [quest] | 80.5 ranged_attack_power points (8.59 DPS) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Windtalker's Wristguards (19582, -1.46 DPS) [rep]; Forest Stalker's Bracers (19587, -1.58 DPS) [rep] |
| hands | Raider Gloves (272099) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Chain Gloves (16571, +0.00 DPS) [vendor]; General's Chain Grips (231569, +0.00 DPS) [vendor]; General's Chain Vices (231575, +0.00 DPS) [vendor] |
| waist | Ranger's Belt (272397) | Pix Xizzix [vendor] | 133.4 ranged_attack_power points (14.24 DPS) | yes | General's Chain Girdle (16572, -0.68 DPS) [pvp]; Sash of the Grand Hunt (22207, -2.56 DPS) [dungeon]; Marksman's Girdle (22232, -2.65 DPS) [dungeon] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 199.6 ranged_attack_power points (21.30 DPS) | yes | General's Chain Legguards (231574, +0.00 DPS) [pvp]; General's Chain Legplates (231567, -2.02 DPS) [vendor]; Legionnaire's Chain Legguards (227073, -3.98 DPS) [pvp] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 119.4 ranged_attack_power points (12.75 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Kayser's Boots of Precision (22231, -2.00 DPS) [dungeon] |
| finger1 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, +0.00 DPS) [vendor]; Amalgam's Band (22326, -2.14 DPS) [dungeon]; Seal of Rivendare (13345, -2.47 DPS) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.67 DPS) [vendor]; Amalgam's Band (22326, -3.02 DPS) [dungeon]; Seal of Rivendare (13345, -3.35 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Ironbark Staff (20220, -0.63 DPS) [rep] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; High Warlord's Street Sweeper (234561, +0.00 DPS) [pvp] |

No-known-source sample (15 of 2430, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

### Band 60, raid preset (orc, 5420001505001251-0052350001400000-000000000000000000)

Set DPS (verified): 948.6. Weights run: 6.8s. Verify run: 70.1s. 2430 eligible items had no known source.

Race sweep: orc 948.6 ± 0.5, windshaper-skyborne 944.7 ± 0.5, troll 941.2 ± 0.5, tauren 928.7 ± 0.5 (dps); the guide race orc is best.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.001, agility=3.603 ± 0.053, crit=3.573 ± 0.115 per rating point (14 rating = 1%, 50.016 per %), hit=5.063 ± 0.235 per rating point (10 rating = 1%, 50.628 per %), melee_haste=not significant (4.415 ± 2.990), intellect=1.710 ± 0.033, spell_power=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Black Dragonscale Helm (252605) | Leatherworking [crafted] | 190.7 ranged_attack_power points (31.57 DPS) | yes | Warlord's Chain Helmet (16566, +0.00 DPS) [vendor]; Warlord's Chain Helm (231571, +0.00 DPS) [vendor]; Beastmaster's Cap (226887, -13.16 DPS, sim-verified) [quest] |
| neck | Pendant of Celerity (22340) | Blackrock Spire: Lord Valthalak [dungeon] | 86.7 ranged_attack_power points (14.35 DPS) | yes | Mark of Fordring (15411, -1.76 DPS) [quest]; Beads of Ogre Might (22150, -1.99 DPS) [quest]; Star of Mystaria (12103, -4.96 DPS, sim-verified) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 147.3 ranged_attack_power points (24.39 DPS) | yes | Warlord's Chain Shoulders (231572, +0.00 DPS) [pvp]; Darkspear Epaulets (272106, +0.00 DPS) [vendor]; Warlord's Chain Pauldrons (231565, -0.78 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | sim-verified (+10.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Arcanoweave Cloak (272411, -1.61 DPS) [vendor]; Shadow Prowler's Cloak (22269, -2.71 DPS) [dungeon]; Howler's Furs (272414, -10.46 DPS, sim-verified) [vendor] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 234.0 ranged_attack_power points (38.74 DPS) | yes | Beastmaster's Tunic (226886, -5.26 DPS, sim-verified) [quest]; Warlord's Chain Chestpiece (16565, -6.78 DPS) [vendor]; Warlord's Chain Hauberk (231573, -6.78 DPS) [vendor] |
| wrist | Beastmaster's Bindings (226885) | An Earnest Proposition [quest] | sim-verified (+8.9 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Chain Wristguards (16570, +0.00 DPS) [pvp]; Forest Stalker's Bracers (19587, -0.19 DPS) [rep]; Slashclaw Bracers (13211, -8.92 DPS, sim-verified) [dungeon] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; General's Chain Gloves (16571, +0.00 DPS) [vendor]; Voone's Vice Grips (13963, -7.90 DPS, sim-verified) [quest] |
| waist | Marksman's Girdle (22232) | Blackrock Spire: Urok Doomhowl [dungeon] | 126.3 ranged_attack_power points (20.91 DPS) | yes | Ranger's Belt (272397, -2.63 DPS) [vendor]; Sash of the Grand Hunt (22207, -3.32 DPS, sim-verified) [dungeon]; General's Chain Girdle (16572, -5.08 DPS) [pvp] |
| legs | Outrider's Chain Leggings (22673) | Warsong Outriders [rep] | 226.8 ranged_attack_power points (37.54 DPS) | yes | General's Chain Legguards (231574, -5.58 DPS) [pvp]; Legionnaire's Chain Legguards (227073, -9.74 DPS) [pvp]; Plaguehound Leggings (18736, -11.96 DPS, sim-verified) [dungeon] |
| feet | Windreaver Greaves (13967) | Scholomance: Kirtonos the Herald [dungeon] | 129.5 ranged_attack_power points (21.45 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; General's Chain Greaves (231570, +0.00 DPS) [vendor]; Bloodmail Boots (14616, -7.33 DPS, sim-verified) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -6.64 DPS) [vendor]; Blackstone Ring (17713, -7.29 DPS) [dungeon]; Naglering (11669, -11.48 DPS, sim-verified) [dungeon] |
| finger2 | Cutthroat's Signet (272408) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -5.04 DPS) [dungeon]; Channeler's Ring (272406, -6.44 DPS, sim-verified) [vendor]; Painweaver Band (13098, -6.47 DPS) [dungeon] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+5.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-verified (+4.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Heart of Wyrmthalak (22321, -4.86 DPS, sim-verified) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; Warmonger (13052, -1.72 DPS) [world_drop]; Shadowblade (2163, -9.47 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Eaglehorn Long Bow (13023) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; Blackcrow (12651, -24.29 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 2430, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod

