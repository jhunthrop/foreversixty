# Raid BiS: Affliction

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 05520020135201351-0050203001000000000-0500000000000000)

Set DPS (verified): 460.1. Weights run: 4.6s. Verify run: 28.1s. 1388 eligible items had no known source.

Race sweep: human 460.1 ± 0.3, gnome 457.5 ± 0.3 (dps); the guide race human is best.

4 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.253 ± 0.015, crit=0.530 ± 0.009 per rating point (14 rating = 1%, 7.414 per %), hit=0.526 ± 0.026 per rating point (10 rating = 1%, 5.262 per %), spell_haste=not significant (0.000 ± 0.000), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, fire_power=not significant (0.000 ± 0.000), spirit=not significant (0.095 ± 0.098)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shawl of the Seventh Vision (279484) | Hyjal Summit: Ancient of Decay [raid] | 43.7 spell_power points (23.61 DPS) | yes | Spellweaver's Turban (22267, -1.61 DPS, sim-verified) [dungeon]; Field Marshal's Coronal (231584, -3.04 DPS) [pvp]; Nemesis Skullcap (16929, -3.82 DPS) [raid] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nacreous Shell Necklace (22403, -2.51 DPS, sim-verified) [dungeon]; Beads of Ogre Mojo (22149, -3.24 DPS) [quest]; Lady Maye's Pendant (14558, -3.36 DPS) [world_drop] |
| shoulder | Demonheart Spaulders (273942) | Tailoring [crafted] | 27.9 spell_power points (15.09 DPS) | yes | Field Marshal's Dreadweave Shoulders (231583, +0.00 DPS) [pvp]; Mantle of the Timbermaw (19050, -0.12 DPS) [crafted]; Felcloth Shoulders (14112, -0.79 DPS) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -1.28 DPS, sim-verified) [vendor]; Sapphiron Drape (17078, -2.07 DPS) [raid]; Fel Cape (279269, -2.11 DPS) [crafted] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Robe of Winter Night (14136, -2.83 DPS) [crafted]; Field Marshal's Dreadweave Robe (231582, -5.52 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -3.25 DPS) [raid]; Netherpearl Cuffs (254067, -5.10 DPS) [crafted] |
| hands | Mirewoven Mitts (278413) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, +0.00 DPS) [world]; Marshal's Dreadweave Gloves (231586, +0.00 DPS) [pvp]; Gloves of Spell Mastery (14146, -2.06 DPS) [crafted] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 25.1 spell_power points (13.55 DPS) | yes | Belt of Restorative Gales (278272, -0.65 DPS) [raid]; Highlander's Cloth Girdle (20047, -1.16 DPS) [rep]; Black Waistcord (254087, -2.05 DPS) [crafted] |
| legs | Leggings of Overwhelming Power (279495) | The Barrow Deeps: Well of Sorrow [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fel Infused Leggings (19133, +0.00 DPS) [world]; Sentinel's Silk Leggings (237815, -4.97 DPS) [vendor]; Marshal's Dreadweave Leggings (231587, -9.05 DPS) [pvp] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 34.5 spell_power points (18.66 DPS) | yes | Marshal's Dreadweave Boots (231585, -2.83 DPS) [pvp]; Knight-Lieutenant's Dreadweave Boots (17562, -6.34 DPS) [pvp]; Omnicast Boots (11822, -6.72 DPS, sim-verified) [dungeon] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Songstone of Ironforge (12543, -6.03 DPS) [quest]; Ring of Violet Diamonds (278921, -6.45 DPS) [raid]; Naglering (11669, -17.03 DPS, sim-verified) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Songstone of Ironforge (12543, -0.31 DPS) [quest]; Ring of Violet Diamonds (278921, -0.73 DPS) [raid]; Don Mauricio's Band of Domination (22433, -1.04 DPS) [dungeon] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (+5.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -3.88 DPS, sim-verified) [dungeon]; Serenity Field (272439, -5.94 DPS) [vendor]; Prism of Duality (278304, -6.31 DPS) [raid] |
| main_hand | Eventide Blade (278221) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Sageblade (22383, -0.34 DPS) [crafted]; Ironbark Staff (20069, -12.88 DPS, sim-verified) [rep] |
| off_hand | Tome of Shadow Force (19309) | Stormpike Guard [rep] | 31.0 spell_power points (16.75 DPS) | yes | Therazane's Touch (19315, -1.08 DPS) [rep]; Grand Marshal's Tome of Power (234589, -1.47 DPS) [pvp]; Trance Stone (20582, -1.74 DPS) [world] |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -1.35 DPS) [dungeon]; Ritssyn's Wand of Bad Mojo (22408, -2.04 DPS) [dungeon]; Oblivion's Touch (18761, -2.16 DPS) [dungeon] |

No-known-source sample (15 of 1388, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (human, 05520020135201351-0050203001000000000-0500000000000000)

Set DPS (verified): 797.2. Weights run: 5.1s. Verify run: 33.4s. 1388 eligible items had no known source.

Race sweep: human 797.2 ± 0.5, gnome 795.4 ± 0.5 (dps); the guide race human is best.

4 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.213 ± 0.010, crit=0.394 ± 0.006 per rating point (14 rating = 1%, 5.516 per %), hit=0.378 ± 0.019 per rating point (10 rating = 1%, 3.783 per %), spell_haste=not significant (0.000 ± 0.000), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, fire_power=not significant (0.000 ± 0.000), spirit=not significant (0.064 ± 0.035)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shawl of the Seventh Vision (279484) | Hyjal Summit: Ancient of Decay [raid] | 41.7 spell_power points (25.03 DPS) | yes | Field Marshal's Coronal (231584, -2.77 DPS) [pvp]; Spellweaver's Turban (22267, -3.01 DPS, sim-verified) [dungeon]; Nemesis Skullcap (16929, -3.57 DPS) [raid] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Beads of Ogre Mojo (22149, -3.50 DPS, sim-verified) [quest]; Lady Maye's Pendant (14558, -3.99 DPS) [world_drop]; Nacreous Shell Necklace (22403, -4.33 DPS) [dungeon] |
| shoulder | Felcloth Shoulders (14112) | Tailoring [crafted] | 26.3 spell_power points (15.78 DPS) | yes | Field Marshal's Dreadweave Shoulders (231583, +0.00 DPS) [pvp]; Argent Shoulders (19059, -0.52 DPS) [crafted]; Mantle of the Timbermaw (19050, -0.62 DPS) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sapphiron Drape (17078, -1.91 DPS) [raid]; Crystalline Threaded Cape (20697, -2.06 DPS) [world]; Arcanoweave Cloak (272411, -3.65 DPS, sim-verified) [vendor] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Robe of Winter Night (14136, -3.21 DPS) [crafted]; Field Marshal's Dreadweave Robe (231582, -6.48 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -3.75 DPS) [raid]; Shackles of Lost Sisters (278505, -5.59 DPS) [raid] |
| hands | Mirewoven Mitts (278413) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, +0.00 DPS) [world]; Marshal's Dreadweave Gloves (231586, +0.00 DPS) [pvp]; Hands of Power (13253, -2.34 DPS) [dungeon] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 24.1 spell_power points (14.46 DPS) | yes | Black Waistcord (254087, -1.92 DPS) [crafted]; Highlander's Cloth Girdle (20047, -1.99 DPS) [rep]; Belt of Restorative Gales (278272, -3.07 DPS, sim-verified) [raid] |
| legs | Leggings of Overwhelming Power (279495) | The Barrow Deeps: Well of Sorrow [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fel Infused Leggings (19133, +0.00 DPS) [world]; Sentinel's Silk Leggings (237815, -7.60 DPS) [vendor]; Marshal's Dreadweave Leggings (231587, -10.07 DPS) [pvp] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 34.1 spell_power points (20.47 DPS) | yes | Marshal's Dreadweave Boots (231585, -3.21 DPS) [pvp]; Venomspew Footpads (275606, -6.97 DPS) [crafted]; Omnicast Boots (11822, -8.60 DPS, sim-verified) [dungeon] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Songstone of Ironforge (12543, -5.58 DPS) [quest]; Ring of Violet Diamonds (278921, -5.87 DPS) [raid]; Naglering (11669, -22.90 DPS, sim-verified) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Songstone of Ironforge (12543, -0.23 DPS) [quest]; Ring of Violet Diamonds (278921, -0.53 DPS) [raid]; Band of the Damned (276073, -1.29 DPS) [dungeon] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (+13.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Second Wind (11819, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -4.66 DPS, sim-verified) [dungeon]; Serenity Field (272439, -6.60 DPS) [vendor]; Uther's Strength (11302, -7.20 DPS) [world_drop] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -3.17 DPS) [pvp]; Headmaster's Charge (13937, -6.57 DPS) [dungeon]; Soulrip Staff (278229, -8.70 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ritssyn's Wand of Bad Mojo (22408, -2.09 DPS) [dungeon]; Oblivion's Touch (18761, -2.40 DPS) [dungeon]; Bonecreeper Stylus (13938, -2.64 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1388, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 60 (orc, 05520020135201351-0050203001000000000-0500000000000000)

Set DPS (verified): 457.3. Weights run: 4.6s. Verify run: 29.3s. 1382 eligible items had no known source.

Race sweep: undead 460.6 ± 0.3, orc 457.3 ± 0.3, troll 453.2 ± 0.3 (dps); undead beats the guide race orc by 3.2 (0.71%) ± 0.4, beyond error.

4 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.253 ± 0.015, crit=0.530 ± 0.009 per rating point (14 rating = 1%, 7.414 per %), hit=0.526 ± 0.026 per rating point (10 rating = 1%, 5.262 per %), spell_haste=not significant (0.000 ± 0.000), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, fire_power=not significant (0.000 ± 0.000), spirit=not significant (0.095 ± 0.098)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shawl of the Seventh Vision (279484) | Hyjal Summit: Ancient of Decay [raid] | 43.7 spell_power points (23.61 DPS) | yes | Spellweaver's Turban (22267, -1.80 DPS, sim-verified) [dungeon]; Warlord's Dreadweave Hood (231590, -3.04 DPS) [pvp]; Nemesis Skullcap (16929, -3.82 DPS) [raid] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nacreous Shell Necklace (22403, -2.57 DPS, sim-verified) [dungeon]; Beads of Ogre Mojo (22149, -3.24 DPS) [quest]; Lady Maye's Pendant (14558, -3.36 DPS) [world_drop] |
| shoulder | Demonheart Spaulders (273942) | Tailoring [crafted] | 27.9 spell_power points (15.09 DPS) | yes | Warlord's Dreadweave Mantle (231592, +0.00 DPS) [pvp]; Mantle of the Timbermaw (19050, -0.12 DPS) [crafted]; Felcloth Shoulders (14112, -0.79 DPS) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sapphiron Drape (17078, -2.07 DPS) [raid]; Arcanoweave Cloak (272411, -2.10 DPS, sim-verified) [vendor]; Fel Cape (279269, -2.11 DPS) [crafted] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Robe of Winter Night (14136, -2.83 DPS) [crafted]; Warlord's Dreadweave Robe (231591, -5.52 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -3.25 DPS) [raid]; Netherpearl Cuffs (254067, -5.10 DPS) [crafted] |
| hands | Mirewoven Mitts (278413) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, +0.00 DPS) [world]; General's Dreadweave Gloves (231589, +0.00 DPS) [pvp]; Gloves of Spell Mastery (14146, -2.06 DPS) [crafted] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 25.1 spell_power points (13.55 DPS) | yes | Belt of Restorative Gales (278272, -0.65 DPS) [raid]; Defiler's Cloth Girdle (20163, -1.16 DPS) [rep]; Black Waistcord (254087, -2.05 DPS) [crafted] |
| legs | Leggings of Overwhelming Power (279495) | The Barrow Deeps: Well of Sorrow [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fel Infused Leggings (19133, +0.00 DPS) [world]; General's Dreadweave Pants (231588, -9.05 DPS) [pvp]; Leggings of Torment (22342, -11.08 DPS) [dungeon] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 34.5 spell_power points (18.66 DPS) | yes | General's Dreadweave Boots (231593, -2.83 DPS) [pvp]; Venomspew Footpads (275606, -6.36 DPS) [crafted]; Omnicast Boots (11822, -8.13 DPS, sim-verified) [dungeon] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of Orgrimmar (12545, -6.03 DPS) [quest]; Ring of Violet Diamonds (278921, -6.45 DPS) [raid]; Naglering (11669, -18.16 DPS, sim-verified) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of Orgrimmar (12545, -0.31 DPS) [quest]; Ring of Violet Diamonds (278921, -0.73 DPS) [raid]; Don Mauricio's Band of Domination (22433, -1.04 DPS) [dungeon] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -3.87 DPS, sim-verified) [dungeon]; Serenity Field (272439, -5.94 DPS) [vendor]; Prism of Duality (278304, -6.31 DPS) [raid] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid] |
| main_hand | Eventide Blade (278221) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Sageblade (22383, -0.34 DPS) [crafted]; Ironbark Staff (20220, -13.77 DPS, sim-verified) [rep] |
| off_hand | Tome of Shadow Force (19309) | Frostwolf Clan [rep] | 31.0 spell_power points (16.75 DPS) | yes | Therazane's Touch (19315, -1.08 DPS) [rep]; High Warlord's Tome of Destruction (234563, -1.47 DPS) [pvp]; Trance Stone (20582, -1.74 DPS) [world] |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -1.88 DPS, sim-verified) [dungeon]; Ritssyn's Wand of Bad Mojo (22408, -2.04 DPS) [dungeon]; Oblivion's Touch (18761, -2.16 DPS) [dungeon] |

No-known-source sample (15 of 1382, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (orc, 05520020135201351-0050203001000000000-0500000000000000)

Set DPS (verified): 796.0. Weights run: 5.1s. Verify run: 32.6s. 1382 eligible items had no known source.

Race sweep: undead 796.8 ± 0.5, orc 796.0 ± 0.5, troll 787.2 ± 0.5 (dps); undead beats the guide race orc by 0.8 (0.10%) ± 0.7, beyond error.

5 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.383 ± 0.016, crit=0.746 ± 0.013 per rating point (14 rating = 1%, 10.447 per %), hit=0.765 ± 0.038 per rating point (10 rating = 1%, 7.645 per %), spell_haste=not significant (0.000 ± 0.000), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, fire_power=not significant (0.000 ± 0.000), spirit=not significant (0.024 ± 0.032)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shawl of the Seventh Vision (279484) | Hyjal Summit: Ancient of Decay [raid] | 45.0 spell_power points (29.57 DPS) | yes | Warlord's Dreadweave Hood (231590, -2.51 DPS) [pvp]; Spellweaver's Turban (22267, -2.79 DPS, sim-verified) [dungeon]; Champion's Dreadweave Cowl (227090, -4.38 DPS) [pvp] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lady Maye's Pendant (14558, -3.15 DPS) [world_drop]; Onyxia Tooth Pendant (18404, -3.27 DPS) [quest]; Nacreous Shell Necklace (22403, -4.98 DPS, sim-verified) [dungeon] |
| shoulder | Demonheart Spaulders (273942) | Tailoring [crafted] | 34.5 spell_power points (22.69 DPS) | yes | Mantle of the Timbermaw (19050, -1.39 DPS) [crafted]; Warlord's Dreadweave Mantle (231592, -1.99 DPS) [pvp]; Champion's Dreadweave Spaulders (227092, -4.67 DPS) [pvp] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -2.24 DPS, sim-verified) [vendor]; Fel Cape (279269, -3.15 DPS) [crafted]; Sapphiron Drape (17078, -3.16 DPS) [raid] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Robe of Winter Night (14136, -3.19 DPS) [crafted]; Warlord's Dreadweave Robe (231591, -5.42 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -4.02 DPS) [raid]; Netherpearl Cuffs (254067, -6.20 DPS) [crafted] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, -0.39 DPS) [world]; General's Dreadweave Gloves (231589, -0.94 DPS) [pvp]; Mirewoven Mitts (278413, -1.86 DPS) [raid] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 28.2 spell_power points (18.52 DPS) | yes | Defiler's Cloth Girdle (20163, -0.95 DPS) [rep]; Belt of Restorative Gales (278272, -2.29 DPS) [raid]; Ban'thok Sash (11662, -3.10 DPS) [dungeon] |
| legs | Leggings of Overwhelming Power (279495) | The Barrow Deeps: Well of Sorrow [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fel Infused Leggings (19133, +0.00 DPS) [world]; General's Dreadweave Pants (231588, -10.92 DPS) [pvp]; Wildweave Pants (278389, -12.11 DPS) [raid] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; General's Dreadweave Boots (231593, +0.00 DPS) [pvp]; Dragonrider Boots (18102, -0.31 DPS) [dungeon] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragonslayer's Signet (18403, -8.60 DPS) [quest]; Don Mauricio's Band of Domination (22433, -8.74 DPS) [dungeon]; Naglering (11669, -23.17 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragonslayer's Signet (18403, -0.23 DPS) [quest]; Don Mauricio's Band of Domination (22433, -0.37 DPS) [dungeon]; Maiden's Circle (13001, -0.77 DPS) [world_drop] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+8.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Zarla's Snack Pouch (276744, -4.60 DPS) [dungeon]; Prism of Duality (278304, -5.80 DPS) [raid]; Draconic Infused Emblem (22268, -8.30 DPS, sim-verified) [dungeon] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -2.59 DPS) [pvp]; Soulrip Staff (278229, -9.15 DPS, sim-verified) [raid]; Headmaster's Charge (13937, -15.87 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -1.82 DPS) [dungeon]; Sorrow's Reflection (278667, -2.27 DPS) [raid]; Oblivion's Touch (18761, -2.63 DPS) [dungeon] |

No-known-source sample (15 of 1382, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

