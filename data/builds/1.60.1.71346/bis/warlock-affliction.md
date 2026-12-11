# Raid BiS: Affliction

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 05520020135201351-0050203001000000000-0500000000000000)

Set DPS (verified): 432.9. Weights run: 4.9s. Verify run: 28.6s. 1502 eligible items had no known source.

Race sweep: human 432.9 ± 0.3, gnome 430.2 ± 0.3 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.181 ± 0.009, crit=0.236 ± 0.004 per rating point (14 rating = 1%, 3.308 per %), hit=0.224 ± 0.013 per rating point (10 rating = 1%, 2.244 per %), spell_haste=not significant (0.000 ± 0.000), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, fire_power=not significant (0.000 ± 0.000), spirit=not significant (0.095 ± 0.101)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 36.5 spell_power points (18.18 DPS) | yes | Field Marshal's Coronal (231584, -0.07 DPS) [pvp]; Felcloth Hood (14111, -2.33 DPS) [crafted]; Crimson Felt Hat (18727, -3.93 DPS, sim-verified) [dungeon] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | 21.4 spell_power points (10.69 DPS) | yes | Beads of Ogre Mojo (22149, -3.04 DPS, sim-verified) [quest]; Lady Maye's Pendant (14558, -3.49 DPS) [world_drop]; Archlight Talisman (15856, -3.81 DPS) [quest] |
| shoulder | Felcloth Shoulders (14112) | Tailoring [crafted] | 26.5 spell_power points (13.19 DPS) | yes | Field Marshal's Dreadweave Shoulders (231583, +0.00 DPS) [pvp]; Argent Shoulders (19059, -0.40 DPS) [crafted]; Burial Shawl (18681, -1.78 DPS) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Crystalline Threaded Cape (20697, -1.43 DPS, sim-verified) [world]; Spritecaster Cape (11623, -2.01 DPS) [dungeon]; Shroud of the Exile (15421, -2.60 DPS) [quest] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 47.6 spell_power points (23.74 DPS) | yes | Robe of Winter Night (14136, -2.02 DPS, sim-verified) [crafted]; Field Marshal's Dreadweave Robe (231582, -5.62 DPS) [pvp]; Felcloth Robe (14106, -5.79 DPS) [crafted] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 24.1 spell_power points (12.02 DPS) | yes | Netherpearl Cuffs (254067, -4.67 DPS) [crafted]; Runecloth Cuffs (254123, -5.63 DPS) [crafted]; Manacle Cuffs (11962, -7.17 DPS) [quest] |
| hands | Hands of Power (13253) | Blackrock Spire: Quartermaster Zigris [dungeon] | 25.4 spell_power points (12.65 DPS) | yes | Marshal's Dreadweave Gloves (231586, +0.00 DPS) [pvp]; Knight-Lieutenant's Dreadweave Handwraps (227100, -1.83 DPS) [pvp]; Earth Warder's Gloves (21318, -3.70 DPS, sim-verified) [quest] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 23.3 spell_power points (11.63 DPS) | yes | Stormpike Cloth Girdle (19094, -1.76 DPS) [rep]; Highlander's Cloth Girdle (20047, -2.47 DPS) [rep]; Black Waistcord (254087, -3.02 DPS, sim-verified) [crafted] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 40.4 spell_power points (20.15 DPS) | yes | Marshal's Dreadweave Leggings (231587, +0.00 DPS) [pvp]; Skyshroud Leggings (13170, -4.11 DPS) [dungeon]; Leggings of Torment (22342, -5.53 DPS, sim-verified) [dungeon] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 22.8 spell_power points (11.34 DPS) | yes | Marshal's Dreadweave Boots (231585, +0.00 DPS) [pvp]; Omnicast Boots (11822, -0.29 DPS) [dungeon]; Knight-Lieutenant's Dreadweave Boots (17562, -0.52 DPS) [pvp] |
| finger1 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -1.13 DPS) [dungeon]; Rune Band of Wizardry (22339, -2.29 DPS) [dungeon]; Naglering (11669, -11.68 DPS, sim-verified) [dungeon] |
| finger2 | Songstone of Ironforge (12543) | The Princess's Surprise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -0.85 DPS) [dungeon]; Rune Band of Wizardry (22339, -2.00 DPS) [dungeon]; Underworld Band (1980, -2.17 DPS) [world_drop] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (+6.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Second Wind (11819, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -3.80 DPS, sim-verified) [dungeon]; Serenity Field (272439, -5.48 DPS) [vendor]; Uther's Strength (11302, -5.98 DPS) [world_drop] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Headmaster's Charge (13937, -2.71 DPS) [dungeon]; Grand Marshal's Stave (234571, -2.77 DPS) [pvp]; Ironbark Staff (20069, -13.97 DPS, sim-verified) [rep] |
| off_hand | Tome of Shadow Force (19309) | Stormpike Guard [rep] | 31.0 spell_power points (15.45 DPS) | yes | Therazane's Touch (19315, -1.00 DPS) [rep]; Grand Marshal's Tome of Power (234589, -1.82 DPS) [pvp]; Spirit of Aquementas (11904, -4.98 DPS) [quest] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ritssyn's Wand of Bad Mojo (22408, -0.45 DPS) [dungeon]; Oblivion's Touch (18761, -0.82 DPS) [dungeon]; Brilliant Wand (249385, -0.82 DPS) [crafted] |

No-known-source sample (15 of 1502, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (human, 05520020135201351-0050203001000000000-0500000000000000)

Set DPS (verified): 774.0. Weights run: 5.3s. Verify run: 28.3s. 1502 eligible items had no known source.

Race sweep: human 774.0 ± 0.5, gnome 772.4 ± 0.5 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.371 ± 0.016, crit=0.697 ± 0.012 per rating point (14 rating = 1%, 9.758 per %), hit=0.722 ± 0.036 per rating point (10 rating = 1%, 7.224 per %), spell_haste=not significant (0.000 ± 0.000), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, fire_power=not significant (0.000 ± 0.000), spirit=not significant (0.004 ± 0.035)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 40.3 spell_power points (26.52 DPS) | yes | Field Marshal's Coronal (231584, +0.00 DPS) [pvp]; Lieutenant Commander's Dreadweave Cowl (227093, -1.87 DPS) [pvp]; Deathmist Mask (226909, -6.01 DPS, sim-verified) [quest] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | 23.0 spell_power points (15.12 DPS) | yes | Lady Maye's Pendant (14558, -3.24 DPS) [world_drop]; Beads of Ogre Mojo (22149, -3.63 DPS) [quest]; Nacreous Shell Necklace (22403, -5.49 DPS, sim-verified) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 31.6 spell_power points (20.80 DPS) | yes | Field Marshal's Dreadweave Shoulders (231583, -0.18 DPS) [pvp]; Lieutenant Commander's Dreadweave Spaulders (227091, -3.29 DPS) [pvp]; Felcloth Shoulders (14112, -4.31 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -2.71 DPS, sim-verified) [world]; Spritecaster Cape (11623, -6.55 DPS) [dungeon]; Shroud of the Exile (15421, -6.88 DPS) [quest] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 49.3 spell_power points (32.49 DPS) | yes | Robe of Winter Night (14136, -4.92 DPS, sim-verified) [crafted]; Field Marshal's Dreadweave Robe (231582, -5.55 DPS) [pvp]; Felcloth Robe (14106, -8.79 DPS) [crafted] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 25.0 spell_power points (16.46 DPS) | yes | Netherpearl Cuffs (254067, -6.18 DPS) [crafted]; Runecloth Cuffs (254123, -6.77 DPS) [crafted]; Manacle Cuffs (11962, -8.18 DPS) [quest] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 32.2 spell_power points (21.22 DPS) | yes | Marshal's Dreadweave Gloves (231586, -0.00 DPS) [pvp]; Hands of Power (13253, -3.58 DPS, sim-verified) [dungeon]; Deathmist Wraps (226911, -4.73 DPS) [quest] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 27.9 spell_power points (18.38 DPS) | yes | Highlander's Cloth Girdle (20047, -2.59 DPS, sim-verified) [rep]; Ban'thok Sash (11662, -3.28 DPS) [dungeon]; Black Waistcord (254087, -3.67 DPS) [crafted] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 55.2 spell_power points (36.36 DPS) | yes | Marshal's Dreadweave Leggings (231587, -7.36 DPS) [pvp]; Leggings of Torment (22342, -12.04 DPS, sim-verified) [dungeon]; Skyshroud Leggings (13170, -13.68 DPS) [dungeon] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | 24.5 spell_power points (16.10 DPS) | yes | Knight-Lieutenant's Dreadweave Boots (17562, +0.00 DPS) [pvp]; Marshal's Dreadweave Boots (231585, +0.00 DPS) [pvp]; Dragonrider Boots (18102, -0.34 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.53 DPS) [world_drop]; Songstone of Ironforge (12543, -0.54 DPS) [quest]; Naglering (11669, -15.55 DPS, sim-verified) [dungeon] |
| finger2 | Don Mauricio's Band of Domination (22433) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.09 DPS) [world_drop]; Songstone of Ironforge (12543, -0.10 DPS) [quest]; Rune Band of Wizardry (22339, -0.35 DPS) [dungeon] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (+11.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -4.90 DPS, sim-verified) [dungeon]; Smolderweb's Eye (13213, -7.09 DPS) [dungeon]; Serenity Field (272439, -7.24 DPS) [vendor] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -2.65 DPS) [pvp]; Headmaster's Charge (13937, -16.21 DPS, sim-verified) [dungeon]; Lord Valthalak's Staff of Command (22335, -17.16 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, -0.83 DPS) [dungeon]; Brilliant Wand (249385, -0.83 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -1.22 DPS) [dungeon] |

No-known-source sample (15 of 1502, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 60 (orc, 05520020135201351-0050203001000000000-0500000000000000)

Set DPS (verified): 425.6. Weights run: 4.9s. Verify run: 26.8s. 1496 eligible items had no known source.

Race sweep: undead 427.4 ± 0.3, orc 425.6 ± 0.3, troll 421.3 ± 0.3 (dps); undead beats the guide race orc by 1.8 (0.42%) ± 0.4, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.270 ± 0.015, crit=0.513 ± 0.009 per rating point (14 rating = 1%, 7.180 per %), hit=0.457 ± 0.025 per rating point (10 rating = 1%, 4.567 per %), spell_haste=not significant (0.000 ± 0.000), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, fire_power=not significant (0.000 ± 0.000), spirit=not significant (0.106 ± 0.106)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 38.9 spell_power points (20.78 DPS) | yes | Warlord's Dreadweave Hood (231590, -0.24 DPS) [pvp]; Champion's Dreadweave Cowl (227090, -3.14 DPS) [pvp]; Crimson Felt Hat (18727, -4.67 DPS, sim-verified) [dungeon] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | 22.2 spell_power points (11.83 DPS) | yes | Lady Maye's Pendant (14558, -3.21 DPS) [world_drop]; Beads of Ogre Mojo (22149, -3.40 DPS, sim-verified) [quest]; Nacreous Shell Necklace (22403, -3.43 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 27.7 spell_power points (14.78 DPS) | yes | Warlord's Dreadweave Mantle (231592, +0.00 DPS) [pvp]; Argent Shoulders (19059, -1.04 DPS) [crafted]; Felcloth Shoulders (14112, -2.29 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -0.88 DPS) [world]; Spritecaster Cape (11623, -3.45 DPS) [dungeon]; Shroud of the Exile (15421, -3.89 DPS) [quest] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 48.4 spell_power points (25.84 DPS) | yes | Robe of Winter Night (14136, -3.34 DPS, sim-verified) [crafted]; Warlord's Dreadweave Robe (231591, -5.31 DPS) [pvp]; Felcloth Robe (14106, -6.63 DPS) [crafted] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 24.9 spell_power points (13.29 DPS) | yes | Netherpearl Cuffs (254067, -5.06 DPS) [crafted]; Runecloth Cuffs (254123, -5.98 DPS) [crafted]; Manacle Cuffs (11962, -7.39 DPS) [quest] |
| hands | Hands of Power (13253) | Blackrock Spire: Quartermaster Zigris [dungeon] | 26.3 spell_power points (14.02 DPS) | yes | General's Dreadweave Gloves (231589, +0.00 DPS) [pvp]; Gloves of Spell Mastery (14146, -0.11 DPS) [crafted]; Black Gloves (254101, -1.99 DPS) [crafted] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 25.5 spell_power points (13.60 DPS) | yes | Black Waistcord (254087, -2.16 DPS) [crafted]; Defiler's Cloth Girdle (20163, -2.18 DPS, sim-verified) [rep]; Frostwolf Cloth Belt (19090, -2.55 DPS) [rep] |
| legs | Leggings of Torment (22342) | Blackrock Spire: Lord Valthalak [dungeon] | 38.3 spell_power points (20.45 DPS) | yes | General's Dreadweave Pants (231588, +0.00 DPS) [pvp]; Outrider's Silk Leggings (22747, -2.45 DPS, sim-verified) [rep]; Skyshroud Leggings (13170, -2.71 DPS) [dungeon] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | 23.2 spell_power points (12.40 DPS) | yes | General's Dreadweave Boots (231593, +0.00 DPS) [pvp]; Venomspew Footpads (275606, -0.21 DPS) [crafted]; Black Sandals (254113, -0.43 DPS) [crafted] |
| finger1 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -1.02 DPS) [dungeon]; Don Mauricio's Band of Domination (22433, -1.25 DPS) [dungeon]; Naglering (11669, -12.41 DPS, sim-verified) [dungeon] |
| finger2 | Eye of Orgrimmar (12545) | The Princess Saved? [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -0.91 DPS) [dungeon]; Band of the Damned (276073, -1.13 DPS, sim-verified) [dungeon]; Rune Band of Wizardry (22339, -1.24 DPS) [dungeon] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (+6.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Second Wind (11819, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -3.83 DPS, sim-verified) [dungeon]; Serenity Field (272439, -5.87 DPS) [vendor]; Uther's Strength (11302, -6.40 DPS) [world_drop] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Mindfang (20214, -2.67 DPS) [rep]; Ironbark Staff (20220, -15.00 DPS, sim-verified) [rep] |
| off_hand | Tome of Shadow Force (19309) | Frostwolf Clan [rep] | 31.0 spell_power points (16.54 DPS) | yes | Therazane's Touch (19315, -1.09 DPS, sim-verified) [rep]; High Warlord's Tome of Destruction (234563, -1.33 DPS) [pvp]; Book of the Dead (13353, -5.28 DPS) [dungeon] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ritssyn's Wand of Bad Mojo (22408, -0.72 DPS) [dungeon]; Oblivion's Touch (18761, -0.78 DPS) [dungeon]; Brilliant Wand (249385, -0.78 DPS) [crafted] |

No-known-source sample (15 of 1496, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (orc, 05520020135201351-0050203001000000000-0500000000000000)

Set DPS (verified): 763.9. Weights run: 5.3s. Verify run: 29.0s. 1496 eligible items had no known source.

Race sweep: undead 764.4 ± 0.5, orc 763.9 ± 0.5, troll 755.7 ± 0.5 (dps); undead beats the guide race orc by 0.5 (0.06%) ± 0.7, inside error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.371 ± 0.016, crit=0.697 ± 0.012 per rating point (14 rating = 1%, 9.758 per %), hit=0.722 ± 0.036 per rating point (10 rating = 1%, 7.224 per %), spell_haste=not significant (0.000 ± 0.000), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, fire_power=not significant (0.000 ± 0.000), spirit=not significant (0.004 ± 0.035)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 40.3 spell_power points (26.52 DPS) | yes | Warlord's Dreadweave Hood (231590, +0.00 DPS) [pvp]; Champion's Dreadweave Cowl (227090, -1.87 DPS) [pvp]; Deathmist Mask (226909, -5.02 DPS, sim-verified) [quest] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | 23.0 spell_power points (15.12 DPS) | yes | Lady Maye's Pendant (14558, -3.24 DPS) [world_drop]; Beads of Ogre Mojo (22149, -3.63 DPS) [quest]; Nacreous Shell Necklace (22403, -5.05 DPS, sim-verified) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 31.6 spell_power points (20.80 DPS) | yes | Warlord's Dreadweave Mantle (231592, -0.18 DPS) [pvp]; Champion's Dreadweave Spaulders (227092, -3.29 DPS) [pvp]; Felcloth Shoulders (14112, -4.65 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -2.90 DPS, sim-verified) [world]; Spritecaster Cape (11623, -6.55 DPS) [dungeon]; Shroud of the Exile (15421, -6.88 DPS) [quest] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 49.3 spell_power points (32.49 DPS) | yes | Robe of Winter Night (14136, -5.40 DPS, sim-verified) [crafted]; Warlord's Dreadweave Robe (231591, -5.55 DPS) [pvp]; Felcloth Robe (14106, -8.79 DPS) [crafted] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 25.0 spell_power points (16.46 DPS) | yes | Netherpearl Cuffs (254067, -6.18 DPS) [crafted]; Runecloth Cuffs (254123, -6.77 DPS) [crafted]; Manacle Cuffs (11962, -8.18 DPS) [quest] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 32.2 spell_power points (21.22 DPS) | yes | General's Dreadweave Gloves (231589, -0.00 DPS) [pvp]; Hands of Power (13253, -3.20 DPS, sim-verified) [dungeon]; Deathmist Wraps (226911, -4.73 DPS) [quest] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 27.9 spell_power points (18.38 DPS) | yes | Defiler's Cloth Girdle (20163, -1.27 DPS) [rep]; Ban'thok Sash (11662, -3.28 DPS) [dungeon]; Black Waistcord (254087, -3.67 DPS) [crafted] |
| legs | Leggings of Torment (22342) | Blackrock Spire: Lord Valthalak [dungeon] | 39.9 spell_power points (26.30 DPS) | yes | General's Dreadweave Pants (231588, +0.00 DPS) [pvp]; Skyshroud Leggings (13170, -3.61 DPS) [dungeon]; Outrider's Silk Leggings (22747, -4.53 DPS, sim-verified) [rep] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | 24.5 spell_power points (16.10 DPS) | yes | General's Dreadweave Boots (231593, +0.00 DPS) [pvp]; Black Sandals (254113, -0.73 DPS) [crafted]; Dragonrider Boots (18102, -2.28 DPS, sim-verified) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.53 DPS) [world_drop]; Eye of Orgrimmar (12545, -0.54 DPS) [quest]; Naglering (11669, -15.01 DPS, sim-verified) [dungeon] |
| finger2 | Don Mauricio's Band of Domination (22433) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.09 DPS) [world_drop]; Eye of Orgrimmar (12545, -0.10 DPS) [quest]; Rune Band of Wizardry (22339, -0.35 DPS) [dungeon] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (+10.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -4.84 DPS, sim-verified) [dungeon]; Smolderweb's Eye (13213, -7.09 DPS) [dungeon]; Serenity Field (272439, -7.24 DPS) [vendor] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -2.65 DPS) [pvp]; Headmaster's Charge (13937, -15.55 DPS, sim-verified) [dungeon]; Lord Valthalak's Staff of Command (22335, -17.16 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, -0.83 DPS) [dungeon]; Brilliant Wand (249385, -0.83 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -1.22 DPS) [dungeon] |

No-known-source sample (15 of 1496, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

