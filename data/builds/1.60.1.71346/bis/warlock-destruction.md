# Raid BiS: Destruction

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 25500000033000000-0000000000000000000-0050355103101351)

Set DPS (verified): 517.8. Weights run: 9.3s. Verify run: 33.2s. 1502 eligible items had no known source.

Race sweep: human 517.8 ± 0.4, gnome 513.3 ± 0.4 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.239 ± 0.041, crit=0.518 ± 0.015 per rating point (14 rating = 1%, 7.258 per %), hit=0.902 ± 0.047 per rating point (10 rating = 1%, 9.019 per %), spell_haste=not significant (-0.437 ± 0.633), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.391 ± 0.001, fire_power=0.609 ± 0.001, spirit=not significant (0.241 ± 0.261)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 45.2 spell_power points (25.49 DPS) | yes | Field Marshal's Coronal (231584, -4.18 DPS) [pvp]; Crimson Felt Hat (18727, -5.84 DPS) [dungeon]; Deathmist Mask (226909, -7.00 DPS) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 19.9 spell_power points (11.25 DPS) | yes | Beads of Ogre Mojo (22149, -2.29 DPS) [quest]; Lady Maye's Pendant (14558, -2.48 DPS) [world_drop]; Star of Mystaria (12103, -2.73 DPS) [dungeon] |
| shoulder | Argent Shoulders (19059) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mantle of the Timbermaw (19050, +0.00 DPS) [crafted]; Field Marshal's Dreadweave Shoulders (231583, +0.00 DPS) [pvp]; Burial Shawl (18681, -1.61 DPS) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -3.37 DPS) [world]; Spritecaster Cape (11623, -5.67 DPS) [dungeon]; Shroud of the Exile (15421, -6.12 DPS) [quest] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 48.2 spell_power points (27.18 DPS) | yes | Field Marshal's Dreadweave Robe (231582, -5.88 DPS) [pvp]; Robes of Dark Summons (280057, -6.16 DPS) [dungeon]; Knight-Captain's Dreadweave Tunic (227096, -10.37 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 25.6 spell_power points (14.45 DPS) | yes | Runecloth Cuffs (254123, -6.89 DPS) [crafted]; Netherflame Cuffs (254065, -8.36 DPS) [crafted]; Wyrmthalak's Shackles (13958, -8.46 DPS) [quest] |
| hands | Hands of Power (13253) | Blackrock Spire: Quartermaster Zigris [dungeon] | 27.1 spell_power points (15.29 DPS) | yes | Marshal's Dreadweave Gloves (231586, +0.00 DPS) [pvp]; Gloves of Spell Mastery (14146, -0.66 DPS) [crafted]; Deathmist Wraps (226911, -1.10 DPS) [quest] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 24.7 spell_power points (13.96 DPS) | yes | Ban'thok Sash (11662, -0.75 DPS) [dungeon]; Highlander's Cloth Girdle (20047, -1.16 DPS) [rep]; Stormpike Cloth Girdle (19094, -2.45 DPS) [rep] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 48.9 spell_power points (27.60 DPS) | yes | Marshal's Dreadweave Leggings (231587, -4.16 DPS) [pvp]; Skyshroud Leggings (13170, -9.05 DPS) [dungeon]; Knight-Captain's Dreadweave Legguards (227095, -10.04 DPS) [pvp] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Dreadweave Boots (231585, +0.00 DPS) [pvp]; Omnicast Boots (11822, -0.60 DPS) [dungeon]; Knight-Lieutenant's Dreadweave Boots (17562, -0.76 DPS) [pvp] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.37 DPS) [vendor]; Songstone of Ironforge (12543, -1.32 DPS) [quest]; Band of the Damned (276073, -1.66 DPS) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, +0.00 DPS) [vendor]; Songstone of Ironforge (12543, -0.82 DPS) [quest]; Band of the Damned (276073, -1.15 DPS) [dungeon] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -3.95 DPS) [dungeon]; Smolderweb's Eye (13213, -5.07 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -5.58 DPS) [crafted] |
| trinket2 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20069, +0.00 DPS) [rep]; Grand Marshal's Stave (234571, -1.94 DPS) [pvp]; Sageclaw (20070, -5.19 DPS) [rep] |
| off_hand | Therazane's Touch (19315) | Stormpike Guard [rep] | 29.0 spell_power points (16.37 DPS) | yes | Grand Marshal's Tome of Power (234589, -0.50 DPS) [pvp]; Tome of Fiery Arcana (19311, -3.65 DPS) [rep]; Spirit of Aquementas (11904, -4.52 DPS) [quest] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ritssyn's Wand of Bad Mojo (22408, -0.68 DPS) [dungeon]; Oblivion's Touch (18761, -0.86 DPS) [dungeon]; Brilliant Wand (249385, -0.86 DPS) [crafted] |

No-known-source sample (15 of 1502, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (human, 25500000033000000-0000000000000000000-0050355103101351)

Set DPS (verified): 892.2. Weights run: 5.5s. Verify run: 33.5s. 1502 eligible items had no known source.

Race sweep: human 892.2 ± 0.7, gnome 888.9 ± 0.7 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.319 ± 0.048, crit=0.704 ± 0.018 per rating point (14 rating = 1%, 9.858 per %), hit=1.175 ± 0.073 per rating point (10 rating = 1%, 11.753 per %), spell_haste=not significant (2.546 ± 1.000), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.367 ± 0.001, fire_power=0.633 ± 0.001, spirit=not significant (0.431 ± 0.273)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 50.3 spell_power points (34.48 DPS) | yes | Field Marshal's Coronal (231584, -7.33 DPS) [pvp]; Deathmist Mask (226909, -8.87 DPS) [quest]; Crimson Felt Hat (18727, -9.54 DPS, sim-verified) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 23.3 spell_power points (15.96 DPS) | yes | Star of Mystaria (12103, -1.90 DPS) [dungeon]; Lady Maye's Pendant (14558, -4.28 DPS) [world_drop]; Beads of Ogre Mojo (22149, -4.44 DPS) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 31.0 spell_power points (21.23 DPS) | yes | Field Marshal's Dreadweave Shoulders (231583, -0.40 DPS) [pvp]; Lieutenant Commander's Dreadweave Spaulders (227091, -3.42 DPS) [pvp]; Argent Shoulders (19059, -5.73 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -4.92 DPS, sim-verified) [world]; Spritecaster Cape (11623, -8.08 DPS) [dungeon]; Shroud of the Exile (15421, -8.29 DPS) [quest] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 48.9 spell_power points (33.46 DPS) | yes | Field Marshal's Dreadweave Robe (231582, -6.31 DPS) [pvp]; Robes of Dark Summons (280057, -6.41 DPS, sim-verified) [dungeon]; Knight-Captain's Dreadweave Tunic (227096, -11.98 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 27.6 spell_power points (18.87 DPS) | yes | Runecloth Cuffs (254123, -9.16 DPS) [crafted]; Wyrmthalak's Shackles (13958, -9.66 DPS) [quest]; Netherflame Cuffs (254065, -10.23 DPS) [crafted] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 31.9 spell_power points (21.85 DPS) | yes | Marshal's Dreadweave Gloves (231586, +0.00 DPS) [pvp]; Deathmist Wraps (226911, -2.06 DPS) [quest]; Hands of Power (13253, -4.28 DPS, sim-verified) [dungeon] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 26.9 spell_power points (18.45 DPS) | yes | Magician's Cord (272393, -0.20 DPS) [vendor]; Highlander's Cloth Girdle (20047, -0.80 DPS) [rep]; Stormpike Cloth Girdle (19094, -3.94 DPS) [rep] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 54.9 spell_power points (37.60 DPS) | yes | Marshal's Dreadweave Leggings (231587, -8.11 DPS) [pvp]; Ghostweave Pants (14144, -13.90 DPS) [crafted]; Skyshroud Leggings (13170, -14.43 DPS) [dungeon] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 25.4 spell_power points (17.42 DPS) | yes | Marshal's Dreadweave Boots (231585, +0.00 DPS) [pvp]; Omnicast Boots (11822, -1.11 DPS) [dungeon]; Knight-Lieutenant's Dreadweave Boots (17562, -1.14 DPS) [pvp] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -1.64 DPS) [world_drop]; Don Julio's Band (19325, -2.47 DPS) [rep]; Naglering (11669, -16.11 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -2.15 DPS) [rep]; Band of the Damned (276073, -2.51 DPS) [dungeon]; Maiden's Circle (13001, -5.43 DPS, sim-verified) [world_drop] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, -4.28 DPS) [dungeon]; Zarla's Snack Pouch (276744, -5.08 DPS, sim-verified) [dungeon]; Frozen Heart of the Mountain (249469, -5.08 DPS) [crafted] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -3.05 DPS) [pvp]; Staff of Sorrow (280082, -10.30 DPS) [dungeon]; Headmaster's Charge (13937, -16.82 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Brilliant Wand (249385, -0.93 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -1.09 DPS) [dungeon]; Oblivion's Touch (18761, -3.81 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1502, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 60 (orc, 25500000033000000-0000000000000000000-0050355103101351)

Set DPS (verified): 510.6. Weights run: 9.3s. Verify run: 32.3s. 1496 eligible items had no known source.

Race sweep: orc 510.6 ± 0.4, undead 509.5 ± 0.4, troll 503.7 ± 0.4 (dps); the guide race orc is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.239 ± 0.041, crit=0.518 ± 0.015 per rating point (14 rating = 1%, 7.258 per %), hit=0.902 ± 0.047 per rating point (10 rating = 1%, 9.019 per %), spell_haste=not significant (-0.437 ± 0.633), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.391 ± 0.001, fire_power=0.609 ± 0.001, spirit=not significant (0.241 ± 0.261)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 45.2 spell_power points (25.49 DPS) | yes | Warlord's Dreadweave Hood (231590, -4.18 DPS) [pvp]; Crimson Felt Hat (18727, -6.60 DPS, sim-verified) [dungeon]; Deathmist Mask (226909, -7.00 DPS) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 19.9 spell_power points (11.25 DPS) | yes | Beads of Ogre Mojo (22149, -2.07 DPS, sim-verified) [quest]; Lady Maye's Pendant (14558, -2.48 DPS) [world_drop]; Star of Mystaria (12103, -2.73 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 27.4 spell_power points (15.45 DPS) | yes | Warlord's Dreadweave Mantle (231592, +0.00 DPS) [pvp]; Burial Shawl (18681, -2.00 DPS) [dungeon]; Argent Shoulders (19059, -4.67 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -3.91 DPS, sim-verified) [world]; Spritecaster Cape (11623, -5.67 DPS) [dungeon]; Shroud of the Exile (15421, -6.12 DPS) [quest] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 48.2 spell_power points (27.18 DPS) | yes | Warlord's Dreadweave Robe (231591, -5.88 DPS) [pvp]; Legionnaire's Dreadweave Tunic (227094, -10.37 DPS) [pvp]; Robes of Dark Summons (280057, -12.14 DPS, sim-verified) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 25.6 spell_power points (14.45 DPS) | yes | Runecloth Cuffs (254123, -6.89 DPS) [crafted]; Netherflame Cuffs (254065, -8.36 DPS) [crafted]; Wyrmthalak's Shackles (13958, -8.46 DPS) [quest] |
| hands | Hands of Power (13253) | Blackrock Spire: Quartermaster Zigris [dungeon] | 27.1 spell_power points (15.29 DPS) | yes | General's Dreadweave Gloves (231589, +0.00 DPS) [pvp]; Deathmist Wraps (226911, -1.10 DPS) [quest]; Gloves of Spell Mastery (14146, -1.85 DPS, sim-verified) [crafted] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 24.7 spell_power points (13.96 DPS) | yes | Defiler's Cloth Girdle (20163, -1.16 DPS) [rep]; Frostwolf Cloth Belt (19090, -2.45 DPS) [rep]; Ban'thok Sash (11662, -5.66 DPS, sim-verified) [dungeon] |
| legs | Outrider's Silk Leggings (22747) | Warsong Outriders [rep] | 35.0 spell_power points (19.73 DPS) | yes | General's Dreadweave Pants (231588, +0.00 DPS) [pvp]; Legionnaire's Dreadweave Legguards (227097, -2.17 DPS) [pvp]; Skyshroud Leggings (13170, -3.70 DPS, sim-verified) [dungeon] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-verified (+1.0 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Dreadweave Boots (231593, +0.00 DPS) [pvp]; Dragonrider Boots (18102, -0.59 DPS) [dungeon]; Venomspew Footpads (275606, -0.98 DPS, sim-verified) [crafted] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.51 DPS) [world_drop]; Eye of Orgrimmar (12545, -1.32 DPS) [quest]; Naglering (11669, -11.92 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of Orgrimmar (12545, -0.96 DPS) [quest]; Band of the Damned (276073, -1.29 DPS) [dungeon]; Maiden's Circle (13001, -2.46 DPS, sim-verified) [world_drop] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -4.12 DPS, sim-verified) [dungeon]; Smolderweb's Eye (13213, -5.07 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -5.58 DPS) [crafted] |
| trinket2 | Eye of the Beast (13968) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, -3.31 DPS, sim-verified) [dungeon] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -1.94 DPS) [pvp]; Mindfang (20214, -5.19 DPS) [rep]; Ironbark Staff (20220, -15.29 DPS, sim-verified) [rep] |
| off_hand | Therazane's Touch (19315) | Frostwolf Clan [rep] | 29.0 spell_power points (16.37 DPS) | yes | High Warlord's Tome of Destruction (234563, -0.50 DPS) [pvp]; Tome of Fiery Arcana (19311, -3.52 DPS, sim-verified) [rep]; Spirit of Aquementas (11904, -4.52 DPS) [quest] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ritssyn's Wand of Bad Mojo (22408, -0.68 DPS) [dungeon]; Brilliant Wand (249385, -0.86 DPS) [crafted]; Oblivion's Touch (18761, -1.97 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1496, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (orc, 25500000033000000-0000000000000000000-0050355103101351)

Set DPS (verified): 877.0. Weights run: 5.5s. Verify run: 30.6s. 1496 eligible items had no known source.

Race sweep: orc 877.0 ± 0.7, undead 872.3 ± 0.7, troll 865.5 ± 0.7 (dps); the guide race orc is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.319 ± 0.048, crit=0.704 ± 0.018 per rating point (14 rating = 1%, 9.858 per %), hit=1.175 ± 0.073 per rating point (10 rating = 1%, 11.753 per %), spell_haste=not significant (2.546 ± 1.000), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.367 ± 0.001, fire_power=0.633 ± 0.001, spirit=not significant (0.431 ± 0.273)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 50.3 spell_power points (34.48 DPS) | yes | Warlord's Dreadweave Hood (231590, -7.33 DPS) [pvp]; Deathmist Mask (226909, -8.87 DPS) [quest]; Crimson Felt Hat (18727, -12.26 DPS, sim-verified) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 23.3 spell_power points (15.96 DPS) | yes | Lady Maye's Pendant (14558, -4.28 DPS) [world_drop]; Beads of Ogre Mojo (22149, -4.44 DPS) [quest]; Star of Mystaria (12103, -5.31 DPS, sim-verified) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 31.0 spell_power points (21.23 DPS) | yes | Warlord's Dreadweave Mantle (231592, -0.40 DPS) [pvp]; Champion's Dreadweave Spaulders (227092, -3.42 DPS) [pvp]; Argent Shoulders (19059, -4.54 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Spritecaster Cape (11623, -8.08 DPS) [dungeon]; Shroud of the Exile (15421, -8.29 DPS) [quest]; Crystalline Threaded Cape (20697, -9.28 DPS, sim-verified) [world] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 48.9 spell_power points (33.46 DPS) | yes | Robes of Dark Summons (280057, -4.21 DPS, sim-verified) [dungeon]; Warlord's Dreadweave Robe (231591, -6.31 DPS) [pvp]; Legionnaire's Dreadweave Tunic (227094, -11.98 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 27.6 spell_power points (18.87 DPS) | yes | Runecloth Cuffs (254123, -9.16 DPS) [crafted]; Wyrmthalak's Shackles (13958, -9.66 DPS) [quest]; Netherflame Cuffs (254065, -10.23 DPS) [crafted] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 31.9 spell_power points (21.85 DPS) | yes | General's Dreadweave Gloves (231589, +0.00 DPS) [pvp]; Hands of Power (13253, -1.77 DPS) [dungeon]; Deathmist Wraps (226911, -2.06 DPS) [quest] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 26.9 spell_power points (18.45 DPS) | yes | Defiler's Cloth Girdle (20163, -0.80 DPS) [rep]; Magician's Cord (272393, -3.64 DPS, sim-verified) [vendor]; Frostwolf Cloth Belt (19090, -3.94 DPS) [rep] |
| legs | Outrider's Silk Leggings (22747) | Warsong Outriders [rep] | 38.4 spell_power points (26.27 DPS) | yes | General's Dreadweave Pants (231588, +0.00 DPS) [pvp]; Skyshroud Leggings (13170, -3.11 DPS) [dungeon]; Ghostweave Pants (14144, -7.85 DPS, sim-verified) [crafted] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 25.4 spell_power points (17.42 DPS) | yes | General's Dreadweave Boots (231593, +0.00 DPS) [pvp]; Omnicast Boots (11822, -1.11 DPS) [dungeon]; Dragonrider Boots (18102, -1.61 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -1.64 DPS) [world_drop]; Don Julio's Band (19325, -2.47 DPS) [rep]; Naglering (11669, -16.19 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -2.15 DPS) [rep]; Band of the Damned (276073, -2.51 DPS) [dungeon]; Maiden's Circle (13001, -4.46 DPS, sim-verified) [world_drop] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, -0.52 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -0.80 DPS) [crafted] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -3.05 DPS) [pvp]; Staff of Sorrow (280082, -10.30 DPS) [dungeon]; Headmaster's Charge (13937, -13.85 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Brilliant Wand (249385, -0.93 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -1.09 DPS) [dungeon]; Oblivion's Touch (18761, -1.50 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1496, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

