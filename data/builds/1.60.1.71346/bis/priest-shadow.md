# Raid BiS: Shadow

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 005105031030000000-00000000000000000-50052201211312251)

Set DPS (verified): 456.4. Weights run: 2.4s. Verify run: 20.6s. 1557 eligible items had no known source.

Race sweep: human 456.4 ± 0.3, gnome 454.7 ± 0.3, dwarf 453.6 ± 0.3, night-elf 453.5 ± 0.3 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=1.853 ± 0.030, crit=0.762 ± 0.015 per rating point (14 rating = 1%, 10.662 per %), hit=1.157 ± 0.051 per rating point (10 rating = 1%, 11.566 per %), spell_haste=not significant (0.143 ± 0.331), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.002, spirit=not significant (0.785 ± 0.415), mp5=3.118 ± 0.494

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Headdress (17602, +0.00 DPS) [vendor]; Field Marshal's Satin Crown (231616, +0.00 DPS) [vendor]; Field Marshal's Satin Hood (231622, +0.00 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 47.2 spell_power points (16.08 DPS) | yes | Lady Maye's Pendant (14558, -0.34 DPS) [world_drop]; Nacreous Shell Necklace (22403, -4.02 DPS) [dungeon]; Beads of Ogre Mojo (22149, -4.08 DPS) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lieutenant Commander's Satin Epaulets (227136, +0.00 DPS) [vendor]; Field Marshal's Satin Epaulets (231621, +0.00 DPS) [vendor]; Theramore Shoulderpads (271953, +0.00 DPS) [rep] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -2.17 DPS) [quest]; Gracious Cape (18743, -2.63 DPS) [dungeon]; Royal Tribunal Cloak (13376, -2.64 DPS) [dungeon] |
| chest | Virtuous Robe (226945) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Satin Vestments (17605, +0.00 DPS) [vendor]; Field Marshal's Satin Robe (231618, +0.00 DPS) [vendor]; Field Marshal's Satin Tunic (231624, +0.00 DPS) [vendor] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Satin Bracers (17606, +0.00 DPS) [pvp]; Dryad's Wrist Bindings (19595, +0.00 DPS) [rep] |
| hands | Virtuous Gloves (226966) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Spell Mastery (14146, +0.00 DPS) [crafted]; Theramore Handwraps (271945, +0.00 DPS) [rep] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 63.5 spell_power points (21.62 DPS) | yes | Marshal's Satin Sash (17609, -3.09 DPS) [pvp]; Devout Belt (16696, -5.23 DPS) [dungeon]; Clutch of Andros (13956, -5.69 DPS) [dungeon] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 71.9 spell_power points (24.47 DPS) | yes | Marshal's Satin Pants (17603, +0.00 DPS) [vendor]; Marshal's Satin Leggings (231619, +0.00 DPS) [vendor]; Knight-Captain's Satin Leggings (227137, -1.48 DPS) [pvp] |
| feet | Dragonrider Boots (18102) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Satin Sandals (17607, +0.00 DPS) [vendor]; Kayser's Boots of Precision (22231, +0.00 DPS) [dungeon]; Marshal's Satin Treads (231620, +0.00 DPS) [vendor] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Seal of Rivendare (13345, -2.39 DPS) [dungeon]; Maiden's Circle (13001, -3.69 DPS) [world_drop]; Brainlash (6440, -4.45 DPS) [dungeon] |
| finger2 | Band of the Damned (276073) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Seal of Rivendare (13345, -0.20 DPS) [dungeon]; Maiden's Circle (13001, -1.50 DPS) [world_drop]; Brainlash (6440, -2.26 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, -2.12 DPS) [quest]; Weakness Analyzer (272438, -2.36 DPS) [vendor]; Enriched Seal (271903, -3.19 DPS) [rep] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, +0.00 DPS) [quest]; Enriched Seal (271903, +0.00 DPS) [rep]; Weakness Analyzer (272438, +0.00 DPS) [vendor] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trindlehaven Staff (13161, +0.00 DPS) [dungeon]; Ironbark Staff (20069, +0.00 DPS) [rep]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp] |
| off_hand | Book of the Dead (13353) | Stratholme: Balnazzar [dungeon] | 51.6 spell_power points (17.59 DPS) | yes | Grand Marshal's Tome of Power (234589, -0.87 DPS) [pvp]; Grand Marshal's Tome of Restoration (234590, -3.64 DPS) [pvp]; Scepter of Interminable Focus (22329, -4.80 DPS) [dungeon] |
| ranged | Oblivion's Touch (18761) | Scholomance: Death Knight Darkreaver [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Brilliant Wand (249385, -0.23 DPS) [crafted]; Bonecreeper Stylus (13938, -0.57 DPS) [dungeon]; Wand of Eternal Light (22254, -1.08 DPS) [dungeon] |

No-known-source sample (15 of 1557, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (human, 005105031030000000-00000000000000000-50052201211312251)

Set DPS (verified): 798.2. Weights run: 2.5s. Verify run: 20.4s. 1557 eligible items had no known source.

Race sweep: human 798.2 ± 0.5, night-elf 797.8 ± 0.5, dwarf 796.5 ± 0.5, gnome 795.2 ± 0.5 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.269 ± 0.008, crit=0.948 ± 0.017 per rating point (14 rating = 1%, 13.268 per %), hit=1.154 ± 0.049 per rating point (10 rating = 1%, 11.544 per %), spell_haste=1.526 ± 0.266, spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, spirit=not significant (0.000 ± 0.000), mp5=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 44.5 spell_power points (21.47 DPS) | yes | Field Marshal's Headdress (17602, -1.94 DPS) [vendor]; Field Marshal's Satin Crown (231616, -1.94 DPS) [vendor]; Felcloth Hood (14111, -3.94 DPS, sim-verified) [crafted] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | sim-verified (+1.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Nacreous Shell Necklace (22403, -1.07 DPS, sim-verified) [dungeon]; Emberfury Talisman (12929, -1.39 DPS) [dungeon]; Star of Mystaria (12103, -2.54 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 33.8 spell_power points (16.27 DPS) | yes | Field Marshal's Satin Epaulets (231621, -1.63 DPS) [vendor]; Felcloth Shoulders (14112, -3.83 DPS, sim-verified) [crafted]; Argent Shoulders (19059, -4.22 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -2.22 DPS, sim-verified) [world]; Spritecaster Cape (11623, -6.79 DPS) [dungeon]; Shroud of the Exile (15421, -7.23 DPS) [quest] |
| chest | Robe of Winter Night (14136) | Tailoring [crafted] | 43.2 spell_power points (20.83 DPS) | yes | Robes of Dark Summons (280057, -0.70 DPS) [dungeon]; Field Marshal's Satin Vestments (17605, -1.30 DPS) [vendor]; Field Marshal's Satin Robe (231618, -1.30 DPS) [vendor] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 24.2 spell_power points (11.64 DPS) | yes | Netherpearl Cuffs (254067, -4.47 DPS) [crafted]; Runecloth Cuffs (254123, -5.04 DPS) [crafted]; Arena Wristguards (18709, -5.24 DPS) [world] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 38.2 spell_power points (18.42 DPS) | yes | Marshal's Satin Gloves (17608, -5.65 DPS) [vendor]; Marshal's Satin Grips (231617, -5.65 DPS) [vendor]; Hands of Power (13253, -6.16 DPS, sim-verified) [dungeon] |
| waist | Highlander's Cloth Girdle (20047) | The League of Arathor [rep] | 28.9 spell_power points (13.92 DPS) | yes | Ban'thok Sash (11662, -1.28 DPS) [dungeon]; Magician's Cord (272393, -1.65 DPS) [vendor]; Black Waistcord (254087, -3.60 DPS) [crafted] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 61.2 spell_power points (29.51 DPS) | yes | Leggings of Torment (22342, -11.25 DPS, sim-verified) [dungeon]; Marshal's Satin Pants (17603, -11.36 DPS) [vendor]; Marshal's Satin Leggings (231619, -11.36 DPS) [vendor] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | 23.2 spell_power points (11.19 DPS) | yes | Marshal's Satin Sandals (17607, +0.00 DPS) [vendor]; Marshal's Satin Treads (231620, +0.00 DPS) [vendor]; Black Sandals (254113, -0.39 DPS) [crafted] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.24 DPS) [vendor]; Don Mauricio's Band of Domination (22433, -0.26 DPS) [dungeon]; Naglering (11669, -10.09 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.11 DPS) [vendor]; Don Mauricio's Band of Domination (22433, -0.13 DPS) [dungeon]; Maiden's Circle (13001, -2.25 DPS) [world_drop] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Thunderbrew's Boot Flask (744, -6.37 DPS, sim-verified) [quest] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+4.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, -3.11 DPS) [dungeon]; Zarla's Snack Pouch (276744, -3.37 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -4.20 DPS, sim-verified) [crafted] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -2.34 DPS) [pvp]; Headmaster's Charge (13937, -13.31 DPS, sim-verified) [dungeon]; Lord Valthalak's Staff of Command (22335, -14.16 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Woestave (20082, -0.65 DPS) [quest]; Ritssyn's Wand of Bad Mojo (22408, -0.65 DPS) [dungeon]; Oblivion's Touch (18761, -0.70 DPS) [dungeon] |

No-known-source sample (15 of 1557, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

## Horde

### Band 60 (undead, 005105031030000000-00000000000000000-50052201211312251)

Set DPS (verified): 477.1. Weights run: 2.4s. Verify run: 20.9s. 1552 eligible items had no known source.

Race sweep: undead 477.1 ± 0.3, troll 421.5 ± 0.4 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=1.189 ± 0.041, crit=0.707 ± 0.015 per rating point (14 rating = 1%, 9.894 per %), hit=1.175 ± 0.051 per rating point (10 rating = 1%, 11.755 per %), spell_haste=not significant (0.158 ± 0.252), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.002, spirit=not significant (0.880 ± 0.561), mp5=not significant (1.845 ± 0.616)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 56.2 spell_power points (11.64 DPS) | yes | Warlord's Satin Cowl (17623, +0.00 DPS) [vendor]; Warlord's Satin Crown (231615, +0.00 DPS) [vendor]; Virtuous Crown (226947, -3.35 DPS, sim-verified) [quest] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Nacreous Shell Necklace (22403, -0.69 DPS) [dungeon]; Star of Mystaria (12103, -0.79 DPS) [dungeon]; Jeweled Amulet of Cainwyn (1443, -1.41 DPS, sim-verified) [world_drop] |
| shoulder | Shroud of the Nathrezim (18720) | Stratholme: Balnazzar [dungeon] | sim-verified (+0.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Warlord's Satin Epaulets (231611, +0.00 DPS) [vendor]; Mantle of the Timbermaw (19050, -0.13 DPS) [crafted]; Darkspear Shoulderpads (272103, -0.69 DPS, sim-verified) [vendor] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Spritecaster Cape (11623, -2.25 DPS) [dungeon]; Crystalline Threaded Cape (20697, -2.59 DPS) [world]; Shroud of the Exile (15421, -3.85 DPS, sim-verified) [quest] |
| chest | Robe of Winter Night (14136) | Tailoring [crafted] | 54.3 spell_power points (11.24 DPS) | yes | Warlord's Satin Robes (231612, +0.00 DPS) [pvp]; Warlord's Satin Tunic (231632, +0.00 DPS) [vendor]; Virtuous Robe (226945, -3.66 DPS, sim-verified) [quest] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 37.7 spell_power points (7.80 DPS) | yes | General's Satin Bracers (17619, -1.30 DPS) [pvp]; Virtuous Bracers (226949, -2.34 DPS) [quest]; Netherpearl Cuffs (254067, -2.47 DPS) [crafted] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | sim-verified (+2.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Raider Handwraps (272097, -0.12 DPS) [vendor]; Virtuous Gloves (226966, -0.26 DPS) [quest]; Hands of Power (13253, -2.34 DPS, sim-verified) [dungeon] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 47.5 spell_power points (9.85 DPS) | yes | General's Satin Cinch (17621, -1.45 DPS) [pvp]; Thuzadin Sash (18740, -2.40 DPS) [dungeon]; Virtuous Belt (226948, -5.61 DPS, sim-verified) [quest] |
| legs | Outrider's Silk Leggings (22747) | Warsong Outriders [rep] | 59.4 spell_power points (12.30 DPS) | yes | General's Satin Leggings (231614, +0.00 DPS) [pvp]; Leggings of Torment (22342, -1.32 DPS) [dungeon]; Magister's Leggings (16687, -4.78 DPS, sim-verified) [dungeon] |
| feet | Dragonrider Boots (18102) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | sim-verified (+0.7 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Satin Boots (17618, +0.00 DPS) [vendor]; General's Satin Treads (231610, +0.00 DPS) [vendor]; Kayser's Boots of Precision (22231, -0.67 DPS, sim-verified) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -1.20 DPS) [world_drop]; Seal of Rivendare (13345, -1.90 DPS) [dungeon]; Naglering (11669, -11.24 DPS, sim-verified) [dungeon] |
| finger2 | Band of the Damned (276073) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.36 DPS) [world_drop]; Seal of Rivendare (13345, -1.07 DPS) [dungeon]; Brainlash (6440, -1.26 DPS) [dungeon] |
| trinket1 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Burst of Knowledge (11832, -2.51 DPS, sim-verified) [dungeon] |
| trinket2 | Eye of the Beast (13968) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, +0.00 DPS) [vendor] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-verified (+3.0 DPS vs the runner-up, not corroborated against the finished set) | yes | High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Staff of Sorrow (280082, +0.00 DPS) [dungeon]; Ironbark Staff (20220, -2.98 DPS, sim-verified) [rep] |
| off_hand | Book of the Dead (13353) | Stratholme: Balnazzar [dungeon] | 42.6 spell_power points (8.83 DPS) | yes | High Warlord's Tome of Destruction (234563, -0.45 DPS) [pvp]; Scepter of Interminable Focus (22329, -2.14 DPS) [dungeon]; High Warlord's Tome of Mending (234564, -2.28 DPS) [pvp] |
| ranged | Oblivion's Touch (18761) | Scholomance: Death Knight Darkreaver [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -0.07 DPS) [dungeon]; Brilliant Wand (249385, -0.08 DPS) [crafted]; Wand of Eternal Light (22254, -0.92 DPS) [dungeon] |

No-known-source sample (15 of 1552, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 60, raid preset (undead, 005105031030000000-00000000000000000-50052201211312251)

Set DPS (verified): 787.3. Weights run: 2.5s. Verify run: 19.7s. 1552 eligible items had no known source.

Race sweep: undead 787.3 ± 0.5, troll 779.5 ± 0.5 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.269 ± 0.008, crit=0.948 ± 0.017 per rating point (14 rating = 1%, 13.268 per %), hit=1.154 ± 0.049 per rating point (10 rating = 1%, 11.544 per %), spell_haste=1.526 ± 0.266, spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, spirit=not significant (0.000 ± 0.000), mp5=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 44.5 spell_power points (21.47 DPS) | yes | Warlord's Satin Cowl (17623, -1.94 DPS) [vendor]; Warlord's Satin Crown (231615, -1.94 DPS) [vendor]; Felcloth Hood (14111, -3.32 DPS, sim-verified) [crafted] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 22.7 spell_power points (10.94 DPS) | yes | Dark Advisor's Pendant (18691, -0.26 DPS) [dungeon]; Emberfury Talisman (12929, -1.65 DPS) [dungeon]; Star of Mystaria (12103, -2.80 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 33.8 spell_power points (16.27 DPS) | yes | Warlord's Satin Epaulets (231611, -1.63 DPS) [vendor]; Felcloth Shoulders (14112, -3.54 DPS, sim-verified) [crafted]; Argent Shoulders (19059, -4.22 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -2.92 DPS, sim-verified) [world]; Spritecaster Cape (11623, -6.79 DPS) [dungeon]; Shroud of the Exile (15421, -7.23 DPS) [quest] |
| chest | Robe of Winter Night (14136) | Tailoring [crafted] | 43.2 spell_power points (20.83 DPS) | yes | Robes of Dark Summons (280057, -0.70 DPS) [dungeon]; Warlord's Satin Robes (231612, -1.30 DPS) [pvp]; Felcloth Robe (14106, -3.48 DPS) [crafted] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 24.2 spell_power points (11.64 DPS) | yes | Netherpearl Cuffs (254067, -4.47 DPS) [crafted]; Runecloth Cuffs (254123, -5.04 DPS) [crafted]; Arena Wristguards (18709, -5.24 DPS) [world] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 38.2 spell_power points (18.42 DPS) | yes | General's Satin Gloves (17620, -5.65 DPS) [vendor]; General's Satin Grips (231613, -5.65 DPS) [vendor]; Hands of Power (13253, -6.22 DPS, sim-verified) [dungeon] |
| waist | Defiler's Cloth Girdle (20163) | The Defilers [rep] | 28.9 spell_power points (13.92 DPS) | yes | Ban'thok Sash (11662, -1.28 DPS) [dungeon]; Magician's Cord (272393, -1.65 DPS) [vendor]; Black Waistcord (254087, -3.60 DPS) [crafted] |
| legs | Leggings of Torment (22342) | Blackrock Spire: Lord Valthalak [dungeon] | 38.3 spell_power points (18.46 DPS) | yes | General's Satin Leggings (231614, -0.32 DPS) [pvp]; Outrider's Silk Leggings (22747, -2.50 DPS) [rep]; Skyshroud Leggings (13170, -2.56 DPS, sim-verified) [dungeon] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | 23.2 spell_power points (11.19 DPS) | yes | General's Satin Boots (17618, +0.00 DPS) [vendor]; General's Satin Treads (231610, +0.00 DPS) [vendor]; Black Sandals (254113, -0.39 DPS) [crafted] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.24 DPS) [vendor]; Don Mauricio's Band of Domination (22433, -0.26 DPS) [dungeon]; Naglering (11669, -10.78 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.11 DPS) [vendor]; Don Mauricio's Band of Domination (22433, -0.13 DPS) [dungeon]; Maiden's Circle (13001, -2.25 DPS) [world_drop] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Smolderweb's Eye (13213, -4.70 DPS, sim-verified) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+3.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, -3.11 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -3.27 DPS, sim-verified) [crafted]; Zarla's Snack Pouch (276744, -3.37 DPS) [dungeon] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -2.34 DPS) [pvp]; Headmaster's Charge (13937, -13.84 DPS, sim-verified) [dungeon]; Lord Valthalak's Staff of Command (22335, -14.16 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Woestave (20082, -0.65 DPS) [quest]; Ritssyn's Wand of Bad Mojo (22408, -0.65 DPS) [dungeon]; Oblivion's Touch (18761, -0.70 DPS) [dungeon] |

No-known-source sample (15 of 1552, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

