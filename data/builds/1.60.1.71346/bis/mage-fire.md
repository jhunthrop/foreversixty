# Raid BiS: Fire

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 050105200100000000-55500201230133031-003000000000000000)

Set DPS (verified): 398.0. Weights run: 3.8s. Verify run: 29.2s. 1498 eligible items had no known source.

Race sweep: human 398.0 ± 0.7, gnome 395.5 ± 0.7, high-order-skyborne 385.4 ± 0.6 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.677 ± 0.050, crit=0.422 ± 0.035 per rating point (14 rating = 1%, 5.913 per %), hit=1.132 ± 0.073 per rating point (10 rating = 1%, 11.319 per %), spell_haste=not significant (-3.010 ± 0.971), spell_penetration=not significant (0.000 ± 0.000), fire_power=0.836 ± 0.003, spirit=not significant (1.429 ± 0.628), mp5=not significant (1.165 ± 0.657)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 62.9 spell_power points (14.65 DPS) | yes | Field Marshal's Coronet (231604, -0.91 DPS) [pvp]; Eye of Flame (3075, -1.37 DPS) [world_drop]; Crimson Felt Hat (18727, -2.76 DPS) [dungeon] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 32.5 spell_power points (7.57 DPS) | yes | Star of Mystaria (12103, -0.70 DPS) [dungeon]; Nacreous Shell Necklace (22403, -1.57 DPS) [dungeon]; Dragon's Eye (10829, -1.64 DPS) [dungeon] |
| shoulder | Devout Mantle (16695) | Blackrock Spire: Solakar Flamewreath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Argent Shoulders (19059, +0.00 DPS) [crafted]; Field Marshal's Silk Spaulders (231602, +0.00 DPS) [pvp]; Shroud of the Nathrezim (18720, -9.56 DPS, sim-verified) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Spritecaster Cape (11623, -1.42 DPS) [dungeon]; Featherskin Cape (10843, -1.94 DPS) [world]; Shroud of the Exile (15421, -4.74 DPS, sim-verified) [quest] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Robes of the Exalted (13346, +0.00 DPS) [dungeon]; Field Marshal's Silk Vestments (231603, +0.00 DPS) [pvp]; Embrace of the Wind Serpent (12462, -13.90 DPS, sim-verified) [world] |
| wrist | Devout Bracers (16697) | Stratholme: Crimson Priest [dungeon] | sim-verified (+6.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Wyrmthalak's Shackles (13958, +0.00 DPS) [quest]; Dryad's Wrist Bindings (19596, +0.00 DPS) [rep] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 47.1 spell_power points (10.97 DPS) | yes | Sorcerer's Gauntlets (226930, -0.33 DPS) [quest]; Marshal's Silk Gloves (16440, -1.12 DPS) [vendor]; Marshal's Silk Gauntlets (231608, -1.12 DPS) [vendor] |
| waist | Devout Belt (16696) | Blackrock Spire: Blackhand Summoner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Silk Sash (16439, +0.00 DPS) [pvp]; Magician's Cord (272393, +0.00 DPS) [vendor]; Thuzadin Sash (18740, -10.73 DPS, sim-verified) [dungeon] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sentinel's Silk Leggings (22752, +0.00 DPS) [rep]; Marshal's Silk Leggings (231605, +0.00 DPS) [pvp]; Magister's Leggings (16687, -9.76 DPS, sim-verified) [dungeon] |
| feet | Devout Sandals (16691) | Stratholme: Maleki the Pallid [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mooncloth Boots (15802, +0.00 DPS) [crafted]; Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Wolfrunner Shoes (13101, -10.37 DPS, sim-verified) [world_drop] |
| finger1 | The Postmaster's Seal (13392) | Stratholme: Postmaster Malown [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -0.27 DPS) [dungeon]; Channeler's Ring (272406, -0.55 DPS) [vendor]; Naglering (11669, -9.11 DPS, sim-verified) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -0.07 DPS) [dungeon]; Channeler's Ring (272406, -0.35 DPS) [vendor]; Brainlash (6440, -1.49 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Draconic Infused Emblem (22268, -9.62 DPS, sim-verified) [dungeon] |
| trinket2 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Shard of the Splithooves (10659, -4.76 DPS, sim-verified) [quest] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Headmaster's Charge (13937, +0.00 DPS) [dungeon]; Dancing Sliver (15854, +0.00 DPS) [quest]; Staff of Sorrow (280082, -7.57 DPS, sim-verified) [dungeon] |
| off_hand | Tome of Fiery Arcana (19311) | Stormpike Guard [rep] | 30.9 spell_power points (7.21 DPS) | yes | Grand Marshal's Tome of Power (234589, +0.00 DPS) [pvp]; Therazane's Touch (19315, -0.45 DPS) [rep]; Penelope's Rose (15805, -0.51 DPS) [quest] |
| ranged | Oblivion's Touch (18761) | Scholomance: Death Knight Darkreaver [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, +0.00 DPS) [dungeon]; Ritssyn's Wand of Bad Mojo (22408, -0.35 DPS) [dungeon]; Brilliant Wand (249385, -0.62 DPS) [crafted] |

No-known-source sample (15 of 1498, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (human, 050105200100000000-55500201230133031-003000000000000000)

Set DPS (verified): 818.7. Weights run: 4.0s. Verify run: 24.8s. 1498 eligible items had no known source.

Race sweep: gnome 820.5 ± 0.8, human 818.7 ± 0.8, high-order-skyborne 799.2 ± 0.8 (dps); gnome beats the guide race human by 1.8 (0.22%) ± 1.2, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.458 ± 0.046, crit=0.813 ± 0.056 per rating point (14 rating = 1%, 11.388 per %), hit=1.641 ± 0.112 per rating point (10 rating = 1%, 16.412 per %), spell_haste=-5.778 ± 1.338, spell_penetration=not significant (0.000 ± 0.000), fire_power=0.864 ± 0.002, spirit=not significant (0.325 ± 0.230), mp5=not significant (0.085 ± 0.374)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 53.6 spell_power points (31.71 DPS) | yes | Field Marshal's Coronet (231604, +0.00 DPS) [pvp]; Eye of Flame (3075, -5.11 DPS) [world_drop]; Sorcerer's Crown (226935, -5.79 DPS) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 29.1 spell_power points (17.19 DPS) | yes | Star of Mystaria (12103, -1.34 DPS) [dungeon]; Lady Maye's Pendant (14558, -5.54 DPS) [world_drop]; Arcane Crystal Pendant (20037, -6.11 DPS) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 34.3 spell_power points (20.30 DPS) | yes | Field Marshal's Silk Spaulders (231602, -0.50 DPS) [pvp]; Lieutenant Commander's Silk Mantle (227102, -0.96 DPS) [pvp]; Shroud of the Nathrezim (18720, -3.56 DPS) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -8.42 DPS) [world]; Shroud of the Exile (15421, -10.18 DPS) [quest]; Spritecaster Cape (11623, -10.27 DPS) [dungeon] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Vestments (231603, -1.63 DPS) [pvp]; Robes of Dark Summons (280057, -3.75 DPS) [dungeon]; Knight-Captain's Silk Tunic (227108, -8.92 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 27.9 spell_power points (16.51 DPS) | yes | Netherflame Cuffs (254065, -7.02 DPS) [crafted]; Runecloth Cuffs (254123, -7.31 DPS) [crafted]; Manacle Cuffs (11962, -8.32 DPS) [quest] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 38.1 spell_power points (22.51 DPS) | yes | Sorcerer's Gauntlets (226930, -0.19 DPS) [quest]; Gloves of Spell Mastery (14146, -1.01 DPS) [crafted]; Marshal's Silk Gloves (16440, -2.34 DPS) [vendor] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 33.0 spell_power points (19.50 DPS) | yes | Magician's Cord (272393, -1.77 DPS) [vendor]; Highlander's Cloth Girdle (20047, -2.87 DPS) [rep]; Clutch of Andros (13956, -4.66 DPS) [dungeon] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 59.4 spell_power points (35.09 DPS) | yes | Marshal's Silk Leggings (231605, -3.29 DPS) [pvp]; Knight-Captain's Silk Legguards (227109, -10.38 DPS) [pvp]; Skyshroud Leggings (13170, -14.10 DPS) [dungeon] |
| feet | Kayser's Boots of Precision (22231) | Blackrock Spire: War Master Voone [dungeon] | 28.7 spell_power points (16.94 DPS) | yes | Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Sergeant Major's Dreadweave Boots (220891, -0.07 DPS) [vendor]; Fire Striders (13369, -1.16 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -2.38 DPS) [rep]; Maiden's Circle (13001, -5.12 DPS) [world_drop]; Don Mauricio's Band of Domination (22433, -5.58 DPS) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -0.95 DPS) [rep]; Maiden's Circle (13001, -3.70 DPS) [world_drop]; Don Mauricio's Band of Domination (22433, -4.15 DPS) [dungeon] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -1.91 DPS) [crafted]; Fire Ruby (20036, -3.49 DPS) [quest]; Zarla's Snack Pouch (276744, -4.14 DPS) [dungeon] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -0.97 DPS) [crafted]; Fire Ruby (20036, -2.55 DPS) [quest]; Zarla's Snack Pouch (276744, -3.20 DPS) [dungeon] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -1.97 DPS) [pvp]; Staff of Sorrow (280082, -7.88 DPS) [dungeon]; Elemental Mage Staff (944, -11.41 DPS) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, -0.64 DPS) [dungeon]; Brilliant Wand (249385, -0.67 DPS) [crafted]; Pyric Caduceus (11748, -0.73 DPS) [dungeon] |

No-known-source sample (15 of 1498, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 60 (undead, 050105200100000000-55500201230133031-003000000000000000)

Set DPS (verified): 395.5. Weights run: 3.8s. Verify run: 29.3s. 1492 eligible items had no known source.

Race sweep: undead 395.5 ± 0.7, orc 390.7 ± 0.7, troll 388.0 ± 0.7 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.677 ± 0.050, crit=0.422 ± 0.035 per rating point (14 rating = 1%, 5.913 per %), hit=1.132 ± 0.073 per rating point (10 rating = 1%, 11.319 per %), spell_haste=not significant (-3.010 ± 0.971), spell_penetration=not significant (0.000 ± 0.000), fire_power=0.836 ± 0.003, spirit=not significant (1.429 ± 0.628), mp5=not significant (1.165 ± 0.657)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 62.9 spell_power points (14.65 DPS) | yes | Warlord's Silk Cowl (231601, -0.91 DPS) [pvp]; Eye of Flame (3075, -1.37 DPS) [world_drop]; Crimson Felt Hat (18727, -2.76 DPS) [dungeon] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 32.5 spell_power points (7.57 DPS) | yes | Star of Mystaria (12103, -0.70 DPS) [dungeon]; Nacreous Shell Necklace (22403, -1.57 DPS) [dungeon]; Dragon's Eye (10829, -1.64 DPS) [dungeon] |
| shoulder | Devout Mantle (16695) | Blackrock Spire: Solakar Flamewreath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Nathrezim (18720, +0.00 DPS) [dungeon]; Argent Shoulders (19059, +0.00 DPS) [crafted]; Warlord's Silk Amice (231594, +0.00 DPS) [pvp] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -0.92 DPS) [quest]; Spritecaster Cape (11623, -1.42 DPS) [dungeon]; Featherskin Cape (10843, -1.94 DPS) [world] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Embrace of the Wind Serpent (12462, +0.00 DPS) [world]; Robes of the Exalted (13346, +0.00 DPS) [dungeon]; Warlord's Silk Raiment (231596, +0.00 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wyrmthalak's Shackles (13958, -2.09 DPS) [quest]; General's Silk Cuffs (16538, -2.39 DPS) [pvp]; Devout Bracers (16697, -3.20 DPS) [dungeon] |
| hands | Devout Gloves (16692) | Stratholme: Archivist Galford [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Silk Handguards (16540, +0.00 DPS) [vendor]; Sorcerer's Gauntlets (226930, +0.00 DPS) [quest]; Sorcerer's Gloves (226942, +0.00 DPS) [quest] |
| waist | Devout Belt (16696) | Blackrock Spire: Blackhand Summoner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Silk Sash (16537, +0.00 DPS) [pvp]; Thuzadin Sash (18740, +0.00 DPS) [dungeon]; Magician's Cord (272393, +0.00 DPS) [vendor] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Magister's Leggings (16687, +0.00 DPS) [dungeon]; Outrider's Silk Leggings (22747, +0.00 DPS) [rep]; General's Silk Trousers (231595, +0.00 DPS) [pvp] |
| feet | Devout Sandals (16691) | Stratholme: Maleki the Pallid [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wolfrunner Shoes (13101, +0.00 DPS) [world_drop]; Mooncloth Boots (15802, +0.00 DPS) [crafted]; General's Silk Boots (231597, +0.00 DPS) [pvp] |
| finger1 | The Postmaster's Seal (13392) | Stratholme: Postmaster Malown [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.20 DPS) [world_drop]; Band of the Damned (276073, -0.27 DPS) [dungeon]; Brainlash (6440, -1.69 DPS) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, +0.00 DPS) [world_drop]; Band of the Damned (276073, +0.00 DPS) [dungeon]; Brainlash (6440, -1.14 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, -0.20 DPS) [world_drop]; Lucky Shovelnose Tuft (280060, -0.53 DPS) [dungeon]; Evonice's Landin' Pilla (18951, -0.87 DPS) [quest] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Headmaster's Charge (13937, +0.00 DPS) [dungeon]; Dancing Sliver (15854, +0.00 DPS) [quest]; Staff of Sorrow (280082, +0.00 DPS) [dungeon] |
| off_hand | Tome of Fiery Arcana (19311) | Frostwolf Clan [rep] | 30.9 spell_power points (7.21 DPS) | yes | High Warlord's Tome of Destruction (234563, +0.00 DPS) [pvp]; Therazane's Touch (19315, -0.45 DPS) [rep]; Penelope's Rose (15805, -0.51 DPS) [quest] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, -0.18 DPS) [dungeon]; Ritssyn's Wand of Bad Mojo (22408, -0.52 DPS) [dungeon]; Brilliant Wand (249385, -0.83 DPS) [crafted] |

No-known-source sample (15 of 1492, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

### Band 60, raid preset (undead, 050105200100000000-55500201230133031-003000000000000000)

Set DPS (verified): 806.2. Weights run: 4.0s. Verify run: 24.2s. 1492 eligible items had no known source.

Race sweep: undead 806.2 ± 0.8, orc 802.3 ± 0.8, troll 796.1 ± 0.8 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.458 ± 0.046, crit=0.813 ± 0.056 per rating point (14 rating = 1%, 11.388 per %), hit=1.641 ± 0.112 per rating point (10 rating = 1%, 16.412 per %), spell_haste=-5.778 ± 1.338, spell_penetration=not significant (0.000 ± 0.000), fire_power=0.864 ± 0.002, spirit=not significant (0.325 ± 0.230), mp5=not significant (0.085 ± 0.374)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 53.6 spell_power points (31.71 DPS) | yes | Warlord's Silk Cowl (231601, +0.00 DPS) [pvp]; Eye of Flame (3075, -4.97 DPS, sim-verified) [world_drop]; Sorcerer's Crown (226935, -5.79 DPS) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 29.1 spell_power points (17.19 DPS) | yes | Star of Mystaria (12103, -1.34 DPS) [dungeon]; Lady Maye's Pendant (14558, -5.54 DPS) [world_drop]; Arcane Crystal Pendant (20037, -6.11 DPS) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 34.3 spell_power points (20.30 DPS) | yes | Warlord's Silk Amice (231594, -0.50 DPS) [pvp]; Champion's Silk Mantle (227104, -0.96 DPS) [pvp]; Shroud of the Nathrezim (18720, -4.15 DPS, sim-verified) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -10.18 DPS) [quest]; Spritecaster Cape (11623, -10.27 DPS) [dungeon]; Crystalline Threaded Cape (20697, -12.27 DPS, sim-verified) [world] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Silk Raiment (231596, -1.63 DPS) [pvp]; Legionnaire's Silk Tunic (227106, -8.92 DPS) [pvp]; Robes of Dark Summons (280057, -16.76 DPS, sim-verified) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 27.9 spell_power points (16.51 DPS) | yes | Netherflame Cuffs (254065, -7.02 DPS) [crafted]; Runecloth Cuffs (254123, -7.31 DPS) [crafted]; Manacle Cuffs (11962, -8.32 DPS) [quest] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 38.1 spell_power points (22.51 DPS) | yes | Sorcerer's Gauntlets (226930, -0.19 DPS) [quest]; Gloves of Spell Mastery (14146, -1.01 DPS) [crafted]; General's Silk Handguards (16540, -2.34 DPS) [vendor] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 33.0 spell_power points (19.50 DPS) | yes | Magician's Cord (272393, -1.77 DPS) [vendor]; Defiler's Cloth Girdle (20163, -2.87 DPS) [rep]; Clutch of Andros (13956, -4.66 DPS) [dungeon] |
| legs | Outrider's Silk Leggings (22747) | Warsong Outriders [rep] | 39.9 spell_power points (23.62 DPS) | yes | Legionnaire's Silk Legguards (227107, +0.00 DPS) [pvp]; General's Silk Trousers (231595, +0.00 DPS) [pvp]; Skyshroud Leggings (13170, -2.63 DPS) [dungeon] |
| feet | Kayser's Boots of Precision (22231) | Blackrock Spire: War Master Voone [dungeon] | 28.7 spell_power points (16.94 DPS) | yes | General's Silk Boots (231597, +0.00 DPS) [pvp]; First Sergeant's Dreadweave Boots (220909, -0.07 DPS) [vendor]; Fire Striders (13369, -1.16 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -2.38 DPS) [rep]; Maiden's Circle (13001, -5.12 DPS) [world_drop]; Naglering (11669, -21.00 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -0.95 DPS) [rep]; Maiden's Circle (13001, -3.70 DPS) [world_drop]; Don Mauricio's Band of Domination (22433, -4.15 DPS) [dungeon] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -0.97 DPS) [crafted]; Fire Ruby (20036, -2.55 DPS) [quest]; Rune of the Guard Captain (19120, -2.91 DPS) [quest] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -1.91 DPS) [crafted]; Fire Ruby (20036, -3.54 DPS, sim-verified) [quest]; Rune of the Guard Captain (19120, -3.85 DPS) [quest] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -1.97 DPS) [pvp]; Elemental Mage Staff (944, -11.41 DPS) [world_drop]; Staff of Sorrow (280082, -18.93 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, -0.64 DPS) [dungeon]; Brilliant Wand (249385, -0.68 DPS) [crafted]; Pyric Caduceus (11748, -0.76 DPS) [dungeon] |

No-known-source sample (15 of 1492, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

