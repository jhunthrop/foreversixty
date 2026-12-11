# Raid BiS: Demonology

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 05000000000000000-2035103021220001351-0550005000000000)

Set DPS (verified): 451.7. Weights run: 5.2s. Verify run: 28.7s. 1502 eligible items had no known source.

Race sweep: human 451.7 ± 0.5, gnome 444.9 ± 0.4 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.204 ± 0.040, crit=0.621 ± 0.020 per rating point (14 rating = 1%, 8.689 per %), hit=0.827 ± 0.051 per rating point (10 rating = 1%, 8.273 per %), spell_haste=4.482 ± 0.553, spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.873 ± 0.001, fire_power=0.127 ± 0.000, spirit=not significant (-0.020 ± 0.218)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 41.3 spell_power points (19.65 DPS) | yes | Field Marshal's Coronal (231584, -2.09 DPS) [pvp]; Lieutenant Commander's Dreadweave Cowl (227093, -3.77 DPS) [pvp]; Crimson Felt Hat (18727, -4.40 DPS) [dungeon] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | 19.1 spell_power points (9.09 DPS) | yes | Nacreous Shell Necklace (22403, -1.46 DPS, sim-verified) [dungeon]; Beads of Ogre Mojo (22149, -1.74 DPS) [quest]; Lady Maye's Pendant (14558, -2.01 DPS) [world_drop] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 28.3 spell_power points (13.49 DPS) | yes | Field Marshal's Dreadweave Shoulders (231583, +0.00 DPS) [pvp]; Argent Shoulders (19059, -1.59 DPS) [crafted]; Lieutenant Commander's Dreadweave Spaulders (227091, -2.38 DPS) [pvp] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -2.42 DPS) [world]; Spritecaster Cape (11623, -5.09 DPS) [dungeon]; Shroud of the Exile (15421, -5.65 DPS) [quest] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 47.8 spell_power points (22.78 DPS) | yes | Robe of Winter Night (14136, -2.56 DPS, sim-verified) [crafted]; Field Marshal's Dreadweave Robe (231582, -5.21 DPS) [pvp]; Robes of Dark Summons (280057, -5.69 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 23.6 spell_power points (11.25 DPS) | yes | Runecloth Cuffs (254123, -5.04 DPS) [crafted]; Netherpearl Cuffs (254067, -5.17 DPS) [crafted]; Manacle Cuffs (11962, -6.46 DPS) [quest] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 28.4 spell_power points (13.53 DPS) | yes | Marshal's Dreadweave Gloves (231586, +0.00 DPS) [pvp]; Hands of Power (13253, -1.71 DPS) [dungeon]; Deathmist Wraps (226911, -2.14 DPS) [quest] |
| waist | Highlander's Cloth Girdle (20047) | The League of Arathor [rep] | 23.9 spell_power points (11.39 DPS) | yes | Magician's Cord (272393, -0.01 DPS) [vendor]; Ban'thok Sash (11662, -0.76 DPS) [dungeon]; Stormpike Cloth Girdle (19094, -1.85 DPS) [rep] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 51.4 spell_power points (24.48 DPS) | yes | Marshal's Dreadweave Leggings (231587, -5.02 DPS) [pvp]; Leggings of Torment (22342, -8.10 DPS, sim-verified) [dungeon]; Skyshroud Leggings (13170, -9.03 DPS) [dungeon] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | 22.4 spell_power points (10.69 DPS) | yes | Marshal's Dreadweave Boots (231585, +0.00 DPS) [pvp]; Knight-Lieutenant's Dreadweave Boots (17562, -0.19 DPS) [pvp]; Venomspew Footpads (275606, -0.21 DPS) [crafted] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -0.75 DPS) [dungeon]; Maiden's Circle (13001, -0.88 DPS) [world_drop]; Naglering (11669, -9.63 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -0.21 DPS) [dungeon]; Songstone of Ironforge (12543, -0.33 DPS) [quest]; Maiden's Circle (13001, -0.33 DPS) [world_drop] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+8.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Zarla's Snack Pouch (276744, -3.33 DPS) [dungeon]; Smolderweb's Eye (13213, -4.63 DPS) [dungeon]; Burst of Knowledge (11832, -8.06 DPS, sim-verified) [dungeon] |
| trinket2 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (-1.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -0.21 DPS) [pvp]; Sageclaw (20070, -3.24 DPS) [rep]; Ironbark Staff (20069, -9.76 DPS, sim-verified) [rep] |
| off_hand | Therazane's Touch (19315) | Stormpike Guard [rep] | 29.0 spell_power points (13.81 DPS) | yes | Grand Marshal's Tome of Power (234589, -0.64 DPS) [pvp]; Tome of Shadow Force (19309, -0.92 DPS) [rep]; Spirit of Aquementas (11904, -3.81 DPS) [quest] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ritssyn's Wand of Bad Mojo (22408, -0.48 DPS) [dungeon]; Oblivion's Touch (18761, -0.76 DPS) [dungeon]; Brilliant Wand (249385, -0.76 DPS) [crafted] |

No-known-source sample (15 of 1502, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (human, 05000000000000000-2035103021220001351-0550005000000000)

Set DPS (verified): 814.4. Weights run: 5.3s. Verify run: 30.6s. 1502 eligible items had no known source.

Race sweep: human 814.4 ± 0.8, gnome 812.3 ± 0.8 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.416 ± 0.043, crit=0.925 ± 0.027 per rating point (14 rating = 1%, 12.954 per %), hit=1.394 ± 0.088 per rating point (10 rating = 1%, 13.939 per %), spell_haste=8.898 ± 1.087, spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.888 ± 0.002, fire_power=0.112 ± 0.000, spirit=not significant (0.564 ± 0.197)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 54.3 spell_power points (32.58 DPS) | yes | Deathmist Mask (226909, -6.64 DPS, sim-verified) [quest]; Field Marshal's Coronal (231584, -7.38 DPS) [pvp]; Lieutenant Commander's Dreadweave Cowl (227093, -7.71 DPS) [pvp] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 26.3 spell_power points (15.76 DPS) | yes | Star of Mystaria (12103, -0.77 DPS) [dungeon]; Dark Advisor's Pendant (18691, -3.11 DPS) [dungeon]; Jeweled Amulet of Cainwyn (1443, -4.28 DPS) [world_drop] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 35.4 spell_power points (21.22 DPS) | yes | Field Marshal's Dreadweave Shoulders (231583, -1.98 DPS) [pvp]; Lieutenant Commander's Dreadweave Spaulders (227091, -3.00 DPS) [pvp]; Shroud of the Nathrezim (18720, -5.30 DPS, sim-verified) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -5.71 DPS, sim-verified) [world]; Shroud of the Exile (15421, -7.90 DPS) [quest]; Spritecaster Cape (11623, -8.03 DPS) [dungeon] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 49.7 spell_power points (29.86 DPS) | yes | Robes of Dark Summons (280057, -2.19 DPS) [dungeon]; Field Marshal's Dreadweave Robe (231582, -4.66 DPS) [pvp]; Robe of Winter Night (14136, -5.54 DPS) [crafted] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 29.3 spell_power points (17.57 DPS) | yes | Netherpearl Cuffs (254067, -7.20 DPS) [crafted]; Arena Wristguards (18709, -7.76 DPS) [world]; Wyrmthalak's Shackles (13958, -8.29 DPS) [quest] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 39.1 spell_power points (23.45 DPS) | yes | Marshal's Dreadweave Gloves (231586, -3.94 DPS) [pvp]; Hands of Power (13253, -4.69 DPS) [dungeon]; Deathmist Wraps (226911, -8.96 DPS, sim-verified) [quest] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 30.1 spell_power points (18.06 DPS) | yes | Highlander's Cloth Girdle (20047, -0.39 DPS) [rep]; Magician's Cord (272393, -0.67 DPS) [vendor] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 62.1 spell_power points (37.25 DPS) | yes | Marshal's Dreadweave Leggings (231587, -10.30 DPS) [pvp]; Magister's Leggings (16687, -14.67 DPS) [dungeon]; Ghostweave Pants (14144, -14.87 DPS) [crafted] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 26.5 spell_power points (15.91 DPS) | yes | Marshal's Dreadweave Boots (231585, +0.00 DPS) [pvp]; Sergeant Major's Dreadweave Boots (220891, -0.50 DPS) [vendor]; Kayser's Boots of Precision (22231, -0.66 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.12 DPS) [rep]; Maiden's Circle (13001, -2.68 DPS) [world_drop]; Naglering (11669, -17.91 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -0.03 DPS) [rep]; Maiden's Circle (13001, -1.59 DPS) [world_drop]; Don Mauricio's Band of Domination (22433, -1.79 DPS) [dungeon] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (+10.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, -2.44 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -3.27 DPS) [crafted]; Zarla's Snack Pouch (276744, -4.50 DPS, sim-verified) [dungeon] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -2.21 DPS) [pvp]; Headmaster's Charge (13937, -11.32 DPS) [dungeon]; Staff of Sorrow (280082, -17.88 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, -0.70 DPS) [dungeon]; Brilliant Wand (249385, -0.70 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -1.25 DPS) [dungeon] |

No-known-source sample (15 of 1502, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 60 (orc, 05000000000000000-2035103021220001351-0550005000000000)

Set DPS (verified): 443.3. Weights run: 5.2s. Verify run: 31.9s. 1496 eligible items had no known source.

Race sweep: orc 443.3 ± 0.4, undead 442.4 ± 0.4, troll 439.4 ± 0.4 (dps); the guide race orc is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=-0.683 ± 0.032, crit=0.324 ± 0.011 per rating point (14 rating = 1%, 4.532 per %), hit=0.546 ± 0.031 per rating point (10 rating = 1%, 5.458 per %), spell_haste=not significant (1.506 ± 0.462), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.847 ± 0.002, fire_power=0.153 ± 0.000, spirit=not significant (0.312 ± 0.523)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 42.5 spell_power points (16.88 DPS) | yes | Warlord's Dreadweave Hood (231590, -4.17 DPS) [pvp]; Spellpower Goggles Xtreme Plus (15999, -6.16 DPS) [crafted]; Crimson Felt Hat (18727, -6.76 DPS, sim-verified) [dungeon] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | 16.9 spell_power points (6.72 DPS) | yes | Nacreous Shell Necklace (22403, -0.98 DPS) [dungeon]; Animated Chain Necklace (18723, -1.49 DPS) [dungeon]; Beads of Ogre Mojo (22149, -1.56 DPS) [quest] |
| shoulder | Argent Shoulders (19059) | Tailoring [crafted] | 27.2 spell_power points (10.79 DPS) | yes | Warlord's Dreadweave Mantle (231592, -0.87 DPS) [pvp]; Mantle of the Timbermaw (19050, -2.24 DPS) [crafted]; Felcloth Shoulders (14112, -3.92 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -1.89 DPS, sim-verified) [world]; Spritecaster Cape (11623, -2.22 DPS) [dungeon]; Shroud of the Exile (15421, -2.89 DPS) [quest] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 46.0 spell_power points (18.26 DPS) | yes | Robe of Winter Night (14136, -5.33 DPS, sim-verified) [crafted]; Warlord's Dreadweave Robe (231591, -5.56 DPS) [pvp]; Robes of Dark Summons (280057, -6.02 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 24.2 spell_power points (9.60 DPS) | yes | Netherpearl Cuffs (254067, -4.61 DPS) [crafted]; Wyrmthalak's Shackles (13958, -4.96 DPS) [quest]; Earthenweave Cuffs (254131, -5.19 DPS) [crafted] |
| hands | Hands of Power (13253) | Blackrock Spire: Quartermaster Zigris [dungeon] | 25.5 spell_power points (10.12 DPS) | yes | General's Dreadweave Gloves (231589, +0.00 DPS) [pvp]; Blood Guard's Dreadweave Gloves (17577, -1.78 DPS) [pvp]; Earth Warder's Gloves (21318, -3.74 DPS, sim-verified) [quest] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 19.0 spell_power points (7.54 DPS) | yes | Frostwolf Cloth Belt (19090, -0.40 DPS) [rep]; Ban'thok Sash (11662, -0.61 DPS) [dungeon]; Defiler's Cloth Girdle (20163, -3.14 DPS, sim-verified) [rep] |
| legs | Outrider's Silk Leggings (22747) | Warsong Outriders [rep] | sim-verified (443.2 DPS) | yes | General's Dreadweave Pants (231588, +0.00 DPS) [pvp]; Skyshroud Leggings (13170, -0.44 DPS) [dungeon]; Ghostweave Pants (14144, -1.57 DPS, sim-verified) [crafted] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 24.5 spell_power points (9.72 DPS) | yes | General's Dreadweave Boots (231593, +0.00 DPS) [pvp]; Omnicast Boots (11822, -1.78 DPS) [dungeon]; Ghostweave Boots (254129, -2.44 DPS, sim-verified) [crafted] |
| finger1 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of Orgrimmar (12545, -0.74 DPS) [quest]; Band of the Damned (276073, -1.19 DPS) [dungeon]; Naglering (11669, -12.05 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -0.63 DPS) [dungeon]; The Postmaster's Seal (13392, -0.68 DPS) [dungeon]; Eye of Orgrimmar (12545, -3.15 DPS, sim-verified) [quest] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (+8.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -3.36 DPS, sim-verified) [dungeon]; Serenity Field (272439, -4.37 DPS) [vendor]; Uther's Strength (11302, -4.76 DPS) [world_drop] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20220, -0.95 DPS) [rep]; Headmaster's Charge (13937, -1.28 DPS) [dungeon]; Blade of Eternal Darkness (17780, -15.97 DPS, sim-verified) [dungeon] |
| off_hand | Therazane's Touch (19315) | Frostwolf Clan [rep] | 29.0 spell_power points (11.51 DPS) | yes | Tome of Shadow Force (19309, -1.09 DPS) [rep]; High Warlord's Tome of Destruction (234563, -1.59 DPS) [pvp]; Spirit of Aquementas (11904, -3.18 DPS) [quest] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ritssyn's Wand of Bad Mojo (22408, +0.00 DPS) [dungeon]; Oblivion's Touch (18761, -0.79 DPS) [dungeon]; Greater Eternal Wand (249237, -0.79 DPS) [crafted] |

No-known-source sample (15 of 1496, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (orc, 05000000000000000-2035103021220001351-0550005000000000)

Set DPS (verified): 803.6. Weights run: 5.3s. Verify run: 30.5s. 1496 eligible items had no known source.

Race sweep: orc 803.6 ± 0.8, undead 798.7 ± 0.8, troll 798.2 ± 0.8 (dps); the guide race orc is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.416 ± 0.043, crit=0.925 ± 0.027 per rating point (14 rating = 1%, 12.954 per %), hit=1.394 ± 0.088 per rating point (10 rating = 1%, 13.939 per %), spell_haste=8.898 ± 1.087, spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.888 ± 0.002, fire_power=0.112 ± 0.000, spirit=not significant (0.564 ± 0.197)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 54.3 spell_power points (32.58 DPS) | yes | Deathmist Mask (226909, -7.11 DPS, sim-verified) [quest]; Warlord's Dreadweave Hood (231590, -7.38 DPS) [pvp]; Champion's Dreadweave Cowl (227090, -7.71 DPS) [pvp] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 26.3 spell_power points (15.76 DPS) | yes | Dark Advisor's Pendant (18691, -3.11 DPS) [dungeon]; Jeweled Amulet of Cainwyn (1443, -4.28 DPS) [world_drop]; Star of Mystaria (12103, -6.36 DPS, sim-verified) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 35.4 spell_power points (21.22 DPS) | yes | Warlord's Dreadweave Mantle (231592, -1.98 DPS) [pvp]; Champion's Dreadweave Spaulders (227092, -3.00 DPS) [pvp]; Shroud of the Nathrezim (18720, -10.89 DPS, sim-verified) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -5.14 DPS, sim-verified) [world]; Shroud of the Exile (15421, -7.90 DPS) [quest]; Spritecaster Cape (11623, -8.03 DPS) [dungeon] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 49.7 spell_power points (29.86 DPS) | yes | Warlord's Dreadweave Robe (231591, -4.66 DPS) [pvp]; Robe of Winter Night (14136, -5.54 DPS) [crafted]; Robes of Dark Summons (280057, -8.91 DPS, sim-verified) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 29.3 spell_power points (17.57 DPS) | yes | Netherpearl Cuffs (254067, -7.20 DPS) [crafted]; Arena Wristguards (18709, -7.76 DPS) [world]; Wyrmthalak's Shackles (13958, -8.29 DPS) [quest] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 39.1 spell_power points (23.45 DPS) | yes | General's Dreadweave Gloves (231589, -3.94 DPS) [pvp]; Hands of Power (13253, -4.69 DPS) [dungeon]; Deathmist Wraps (226911, -9.57 DPS, sim-verified) [quest] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 30.1 spell_power points (18.06 DPS) | yes | Defiler's Cloth Girdle (20163, -0.39 DPS) [rep]; Magician's Cord (272393, -0.67 DPS) [vendor] |
| legs | Outrider's Silk Leggings (22747) | Warsong Outriders [rep] | 41.5 spell_power points (24.93 DPS) | yes | General's Dreadweave Pants (231588, +0.00 DPS) [pvp]; Ghostweave Pants (14144, -2.55 DPS) [crafted]; Magister's Leggings (16687, -7.23 DPS, sim-verified) [dungeon] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 26.5 spell_power points (15.91 DPS) | yes | General's Dreadweave Boots (231593, +0.00 DPS) [pvp]; Kayser's Boots of Precision (22231, -0.66 DPS) [dungeon]; First Sergeant's Dreadweave Boots (220909, -4.22 DPS, sim-verified) [vendor] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.12 DPS) [rep]; Maiden's Circle (13001, -2.68 DPS) [world_drop]; Naglering (11669, -14.98 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -0.03 DPS) [rep]; Maiden's Circle (13001, -1.59 DPS) [world_drop]; Don Mauricio's Band of Domination (22433, -1.79 DPS) [dungeon] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (+13.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, -2.44 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -3.27 DPS) [crafted]; Zarla's Snack Pouch (276744, -4.20 DPS) [dungeon] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -2.21 DPS) [pvp]; Headmaster's Charge (13937, -11.32 DPS) [dungeon]; Staff of Sorrow (280082, -19.92 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, -0.70 DPS) [dungeon]; Brilliant Wand (249385, -0.70 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -1.25 DPS) [dungeon] |

No-known-source sample (15 of 1496, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

