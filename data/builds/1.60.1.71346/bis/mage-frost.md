# Raid BiS: Frost

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (gnome, 230005203000000000-50000000000000000-253510130101301221)

Set DPS (verified): 419.4. Weights run: 2.9s. Verify run: 21.8s. 1498 eligible items had no known source.

Race sweep: gnome 419.4 ± 0.4, high-order-skyborne 418.5 ± 0.5, human 418.4 ± 0.5 (dps); the guide race gnome is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.288 ± 0.019, crit=0.551 ± 0.016 per rating point (14 rating = 1%, 7.714 per %), hit=1.065 ± 0.058 per rating point (10 rating = 1%, 10.652 per %), spell_haste=6.367 ± 0.264, spell_penetration=not significant (0.000 ± 0.000), frost_power=0.810 ± 0.002, spirit=not significant (0.265 ± 0.124), mp5=not significant (0.173 ± 0.161)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 47.1 spell_power points (19.77 DPS) | yes | Field Marshal's Coronet (231604, +0.00 DPS) [pvp]; Crimson Felt Hat (18727, -4.85 DPS) [dungeon]; Sorcerer's Crown (226935, -7.33 DPS, sim-verified) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 22.0 spell_power points (9.21 DPS) | yes | Arcane Crystal Pendant (20037, -1.77 DPS) [quest]; Star of Mystaria (12103, -1.78 DPS) [dungeon]; Lady Maye's Pendant (14558, -2.30 DPS) [world_drop] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 28.5 spell_power points (11.94 DPS) | yes | Field Marshal's Silk Spaulders (231602, +0.00 DPS) [pvp]; Lieutenant Commander's Silk Mantle (227102, -0.64 DPS) [pvp]; Argent Shoulders (19059, -0.67 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -3.27 DPS) [world]; Spritecaster Cape (11623, -4.88 DPS) [dungeon]; Cloak of Flames (3475, -7.90 DPS, sim-verified) [world_drop] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Vestments (231603, -1.67 DPS) [pvp]; Robe of Winter Night (14136, -6.43 DPS) [crafted]; Robes of Dark Summons (280057, -6.47 DPS, sim-verified) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 26.2 spell_power points (10.98 DPS) | yes | Runecloth Cuffs (254123, -5.15 DPS) [crafted]; Netherfroth Cuffs (254063, -5.16 DPS) [crafted]; Manacle Cuffs (11962, -6.23 DPS) [quest] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 29.3 spell_power points (12.31 DPS) | yes | Marshal's Silk Gloves (16440, +0.00 DPS) [vendor]; Sorcerer's Gauntlets (226930, +0.00 DPS) [quest]; Marshal's Silk Gauntlets (231608, +0.00 DPS) [vendor] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | sim-verified (+1.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Highlander's Cloth Girdle (20047, -0.88 DPS) [rep]; Magician's Cord (272393, -1.33 DPS, sim-verified) [vendor]; Stormpike Cloth Girdle (19094, -1.95 DPS) [rep] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 50.3 spell_power points (21.11 DPS) | yes | Marshal's Silk Leggings (231605, -1.75 DPS) [pvp]; Knight-Captain's Silk Legguards (227109, -6.45 DPS) [pvp]; Skyshroud Leggings (13170, -7.07 DPS) [dungeon] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 24.1 spell_power points (10.12 DPS) | yes | Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Knight-Lieutenant's Silk Walkers (227112, -0.10 DPS) [pvp]; Omnicast Boots (11822, -0.28 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.87 DPS) [world_drop]; Songstone of Ironforge (12543, -1.54 DPS) [quest]; Naglering (11669, -10.08 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.86 DPS) [world_drop]; Songstone of Ironforge (12543, -1.53 DPS) [quest]; Band of the Damned (276073, -1.63 DPS) [dungeon] |
| trinket1 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-verified (+5.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -3.00 DPS, sim-verified) [dungeon]; Smolderweb's Eye (13213, -3.08 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -3.53 DPS) [crafted] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20069, +0.00 DPS) [rep]; Grand Marshal's Stave (234571, -1.40 DPS) [pvp]; Blade of Eternal Darkness (17780, -9.76 DPS, sim-verified) [dungeon] |
| off_hand | Therazane's Touch (19315) | Stormpike Guard [rep] | 29.0 spell_power points (12.17 DPS) | yes | Grand Marshal's Tome of Power (234589, -0.11 DPS) [pvp]; Tome of the Ice Lord (19310, -0.67 DPS) [rep]; Spirit of Aquementas (11904, -3.36 DPS) [quest] |
| ranged | Wand of Biting Cold (19108) | Korrak the Bloodrager [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -0.26 DPS) [dungeon]; Ritssyn's Wand of Bad Mojo (22408, -0.83 DPS) [dungeon]; Oblivion's Touch (18761, -0.86 DPS) [dungeon] |

No-known-source sample (15 of 1498, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (gnome, 230005203000000000-50000000000000000-253510130101301221)

Set DPS (verified): 699.4. Weights run: 3.1s. Verify run: 23.2s. 1498 eligible items had no known source.

Race sweep: high-order-skyborne 704.6 ± 0.7, gnome 699.4 ± 0.6, human 698.3 ± 0.6 (dps); high-order-skyborne beats the guide race gnome by 5.2 (0.74%) ± 0.9, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.169 ± 0.008, crit=0.677 ± 0.019 per rating point (14 rating = 1%, 9.483 per %), hit=1.393 ± 0.068 per rating point (10 rating = 1%, 13.933 per %), spell_haste=10.125 ± 0.297, spell_penetration=not significant (0.000 ± 0.000), frost_power=0.815 ± 0.002, spirit=not significant (-0.002 ± 0.002), mp5=not significant (-0.002 ± 0.003)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 46.9 spell_power points (24.58 DPS) | yes | Field Marshal's Coronet (231604, -0.83 DPS) [pvp]; Sorcerer's Crown (226935, -6.25 DPS, sim-verified) [quest]; Lieutenant Commander's Silk Cowl (227103, -7.02 DPS) [pvp] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 24.3 spell_power points (12.72 DPS) | yes | Star of Mystaria (12103, -2.61 DPS) [dungeon]; Arcane Crystal Pendant (20037, -3.81 DPS) [quest]; Emberfury Talisman (12929, -4.61 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 28.7 spell_power points (15.02 DPS) | yes | Field Marshal's Silk Spaulders (231602, -0.60 DPS) [pvp]; Lieutenant Commander's Silk Mantle (227102, -1.22 DPS) [pvp]; Argent Shoulders (19059, -1.93 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -4.38 DPS, sim-verified) [world]; Spritecaster Cape (11623, -8.52 DPS) [dungeon]; Stormpike Sage's Cloak (19086, -9.05 DPS) [rep] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Vestments (231603, -3.22 DPS) [pvp]; Robes of Dark Summons (280057, -5.13 DPS, sim-verified) [dungeon]; Robe of Winter Night (14136, -8.84 DPS) [crafted] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 23.4 spell_power points (12.23 DPS) | yes | Runecloth Cuffs (254123, -5.58 DPS) [crafted]; Netherfroth Cuffs (254063, -6.06 DPS) [crafted]; Manacle Cuffs (11962, -7.24 DPS) [quest] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 29.7 spell_power points (15.53 DPS) | yes | Sorcerer's Gauntlets (226930, +0.00 DPS) [quest]; Marshal's Silk Gloves (16440, -0.33 DPS) [vendor]; Marshal's Silk Gauntlets (231608, -0.33 DPS) [vendor] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 27.6 spell_power points (14.47 DPS) | yes | Highlander's Cloth Girdle (20047, -1.64 DPS) [rep]; Magician's Cord (272393, -2.39 DPS) [vendor]; Stormpike Cloth Girdle (19094, -4.15 DPS) [rep] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 52.7 spell_power points (27.58 DPS) | yes | Marshal's Silk Leggings (231605, -5.13 DPS) [pvp]; Knight-Captain's Silk Legguards (227109, -10.11 DPS) [pvp]; Skyshroud Leggings (13170, -10.48 DPS, sim-verified) [dungeon] |
| feet | Sergeant Major's Dreadweave Boots (220891) | PvP rank 5 · Sergeant Major · Alliance [vendor] | 23.5 spell_power points (12.28 DPS) | yes | Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Knight-Lieutenant's Silk Walkers (227112, -0.40 DPS) [pvp]; Omnicast Boots (11822, -0.75 DPS) [dungeon] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.84 DPS) [rep]; Don Mauricio's Band of Domination (22433, -3.38 DPS) [dungeon]; Naglering (11669, -13.25 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -0.98 DPS) [rep]; Don Mauricio's Band of Domination (22433, -2.52 DPS) [dungeon]; Maiden's Circle (13001, -3.20 DPS) [world_drop] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -2.55 DPS, sim-verified) [crafted]; Zarla's Snack Pouch (276744, -3.67 DPS) [dungeon]; Serenity Field (272439, -5.76 DPS) [vendor] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-verified (-2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -0.73 DPS) [crafted]; Zarla's Snack Pouch (276744, -1.54 DPS) [dungeon]; Cannonball Runner (13382, -3.65 DPS) [dungeon] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -2.96 DPS) [pvp]; Headmaster's Charge (13937, -8.51 DPS, sim-verified) [dungeon]; Lord Valthalak's Staff of Command (22335, -10.49 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Biting Cold (19108) | Korrak the Bloodrager [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -0.63 DPS) [dungeon]; Ritssyn's Wand of Bad Mojo (22408, -1.07 DPS) [dungeon]; Oblivion's Touch (18761, -1.50 DPS) [dungeon] |

No-known-source sample (15 of 1498, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 60 (undead, 230005203000000000-50000000000000000-253510130101301221)

Set DPS (verified): 415.6. Weights run: 2.9s. Verify run: 22.0s. 1492 eligible items had no known source.

Race sweep: undead 415.6 ± 0.4, orc 410.6 ± 0.4, troll 410.2 ± 0.5 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.288 ± 0.019, crit=0.551 ± 0.016 per rating point (14 rating = 1%, 7.714 per %), hit=1.065 ± 0.058 per rating point (10 rating = 1%, 10.652 per %), spell_haste=6.367 ± 0.264, spell_penetration=not significant (0.000 ± 0.000), frost_power=0.810 ± 0.002, spirit=not significant (0.265 ± 0.124), mp5=not significant (0.173 ± 0.161)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 47.1 spell_power points (19.77 DPS) | yes | Warlord's Silk Cowl (231601, +0.00 DPS) [pvp]; Crimson Felt Hat (18727, -4.85 DPS) [dungeon]; Sorcerer's Crown (226935, -5.04 DPS, sim-verified) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 22.0 spell_power points (9.21 DPS) | yes | Star of Mystaria (12103, -1.78 DPS) [dungeon]; Lady Maye's Pendant (14558, -2.30 DPS) [world_drop]; Arcane Crystal Pendant (20037, -2.55 DPS, sim-verified) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 28.5 spell_power points (11.94 DPS) | yes | Warlord's Silk Amice (231594, +0.00 DPS) [pvp]; Champion's Silk Mantle (227104, -0.64 DPS) [pvp]; Argent Shoulders (19059, -0.67 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -4.18 DPS, sim-verified) [world]; Spritecaster Cape (11623, -4.88 DPS) [dungeon]; Shroud of the Exile (15421, -5.13 DPS) [quest] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Silk Raiment (231596, -1.67 DPS) [pvp]; Robe of Winter Night (14136, -6.43 DPS) [crafted]; Robes of Dark Summons (280057, -11.00 DPS, sim-verified) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 26.2 spell_power points (10.98 DPS) | yes | Runecloth Cuffs (254123, -5.15 DPS) [crafted]; Netherfroth Cuffs (254063, -5.16 DPS) [crafted]; Manacle Cuffs (11962, -6.23 DPS) [quest] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 29.3 spell_power points (12.31 DPS) | yes | General's Silk Handguards (16540, +0.00 DPS) [vendor]; Sorcerer's Gauntlets (226930, +0.00 DPS) [quest]; General's Silk Gauntlets (231599, +0.00 DPS) [vendor] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 25.9 spell_power points (10.87 DPS) | yes | Defiler's Cloth Girdle (20163, -1.04 DPS) [rep]; Ban'thok Sash (11662, -2.03 DPS, sim-verified) [dungeon]; Frostwolf Cloth Belt (19090, -2.11 DPS) [rep] |
| legs | Outrider's Silk Leggings (22747) | Warsong Outriders [rep] | 36.1 spell_power points (15.16 DPS) | yes | General's Silk Trousers (231595, +0.00 DPS) [pvp]; Legionnaire's Silk Legguards (227107, -0.50 DPS) [pvp]; Skyshroud Leggings (13170, -1.12 DPS) [dungeon] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 24.1 spell_power points (10.12 DPS) | yes | General's Silk Boots (231597, +0.00 DPS) [pvp]; Blood Guard's Silk Walkers (227110, -0.10 DPS) [pvp]; Omnicast Boots (11822, -0.28 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.87 DPS) [world_drop]; Eye of Orgrimmar (12545, -1.54 DPS) [quest]; Naglering (11669, -9.86 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.86 DPS) [world_drop]; Eye of Orgrimmar (12545, -1.53 DPS) [quest]; Band of the Damned (276073, -1.63 DPS) [dungeon] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+2.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -2.84 DPS, sim-verified) [crafted]; Zarla's Snack Pouch (276744, -2.94 DPS) [dungeon]; Rune of the Guard Captain (19120, -4.42 DPS) [quest] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-verified (-3.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -0.45 DPS) [crafted]; Rune of the Guard Captain (19120, -1.34 DPS) [quest] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -1.40 DPS) [pvp]; Mindfang (20214, -4.48 DPS) [rep]; Ironbark Staff (20220, -11.56 DPS, sim-verified) [rep] |
| off_hand | Therazane's Touch (19315) | Frostwolf Clan [rep] | 29.0 spell_power points (12.17 DPS) | yes | High Warlord's Tome of Destruction (234563, -0.11 DPS) [pvp]; Tome of the Ice Lord (19310, -0.67 DPS) [rep]; Spirit of Aquementas (11904, -3.36 DPS) [quest] |
| ranged | Wand of Biting Cold (19108) | The Legend of Korrak [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -0.25 DPS) [dungeon]; Ritssyn's Wand of Bad Mojo (22408, -0.82 DPS) [dungeon]; Oblivion's Touch (18761, -0.85 DPS) [dungeon] |

No-known-source sample (15 of 1492, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

### Band 60, raid preset (undead, 230005203000000000-50000000000000000-253510130101301221)

Set DPS (verified): 690.6. Weights run: 3.1s. Verify run: 23.0s. 1492 eligible items had no known source.

Race sweep: undead 690.6 ± 0.7, troll 687.7 ± 0.6, orc 687.6 ± 0.6 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.169 ± 0.008, crit=0.677 ± 0.019 per rating point (14 rating = 1%, 9.483 per %), hit=1.393 ± 0.068 per rating point (10 rating = 1%, 13.933 per %), spell_haste=10.125 ± 0.297, spell_penetration=not significant (0.000 ± 0.000), frost_power=0.815 ± 0.002, spirit=not significant (-0.002 ± 0.002), mp5=not significant (-0.002 ± 0.003)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 46.9 spell_power points (24.58 DPS) | yes | Warlord's Silk Cowl (231601, -0.83 DPS) [pvp]; Sorcerer's Crown (226935, -5.08 DPS, sim-verified) [quest]; Champion's Silk Cowl (227105, -7.02 DPS) [pvp] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 24.3 spell_power points (12.72 DPS) | yes | Star of Mystaria (12103, -3.39 DPS, sim-verified) [dungeon]; Arcane Crystal Pendant (20037, -3.81 DPS) [quest]; Emberfury Talisman (12929, -4.61 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 28.7 spell_power points (15.02 DPS) | yes | Warlord's Silk Amice (231594, -0.60 DPS) [pvp]; Champion's Silk Mantle (227104, -1.22 DPS) [pvp]; Argent Shoulders (19059, -1.93 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -4.10 DPS, sim-verified) [world]; Spritecaster Cape (11623, -8.52 DPS) [dungeon]; Frostwolf Advisor's Cloak (19085, -9.05 DPS) [rep] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Robes of Dark Summons (280057, -2.76 DPS, sim-verified) [dungeon]; Warlord's Silk Raiment (231596, -3.22 DPS) [pvp]; Robe of Winter Night (14136, -8.84 DPS) [crafted] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 23.4 spell_power points (12.23 DPS) | yes | Runecloth Cuffs (254123, -5.58 DPS) [crafted]; Netherfroth Cuffs (254063, -6.06 DPS) [crafted]; Manacle Cuffs (11962, -7.24 DPS) [quest] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 29.7 spell_power points (15.53 DPS) | yes | Sorcerer's Gauntlets (226930, +0.00 DPS) [quest]; General's Silk Handguards (16540, -0.33 DPS) [vendor]; General's Silk Gauntlets (231599, -0.33 DPS) [vendor] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 27.6 spell_power points (14.47 DPS) | yes | Defiler's Cloth Girdle (20163, -1.64 DPS) [rep]; Magician's Cord (272393, -2.39 DPS) [vendor]; Frostwolf Cloth Belt (19090, -4.15 DPS) [rep] |
| legs | Skyshroud Leggings (13170) | Blackrock Spire: Highlord Omokk [dungeon] | 32.0 spell_power points (16.77 DPS) | yes | Legionnaire's Silk Legguards (227107, +0.00 DPS) [pvp]; General's Silk Trousers (231595, +0.00 DPS) [pvp]; Outrider's Silk Leggings (22747, -0.43 DPS) [rep] |
| feet | First Sergeant's Dreadweave Boots (220909) | PvP rank 5 · First Sergeant · Horde [vendor] | 23.5 spell_power points (12.28 DPS) | yes | General's Silk Boots (231597, +0.00 DPS) [pvp]; Blood Guard's Silk Walkers (227110, -0.40 DPS) [pvp]; Omnicast Boots (11822, -0.75 DPS) [dungeon] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.84 DPS) [rep]; Don Mauricio's Band of Domination (22433, -3.38 DPS) [dungeon]; Naglering (11669, -12.77 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -0.98 DPS) [rep]; Don Mauricio's Band of Domination (22433, -2.52 DPS) [dungeon]; Maiden's Circle (13001, -3.20 DPS) [world_drop] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -7.09 DPS, sim-verified) [crafted] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+3.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, -2.13 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -3.62 DPS, sim-verified) [crafted]; Zarla's Snack Pouch (276744, -3.67 DPS) [dungeon] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -2.96 DPS) [pvp]; Lord Valthalak's Staff of Command (22335, -10.49 DPS) [dungeon]; Headmaster's Charge (13937, -10.70 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Biting Cold (19108) | The Legend of Korrak [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -0.63 DPS) [dungeon]; Ritssyn's Wand of Bad Mojo (22408, -1.07 DPS) [dungeon]; Oblivion's Touch (18761, -1.50 DPS) [dungeon] |

No-known-source sample (15 of 1492, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

