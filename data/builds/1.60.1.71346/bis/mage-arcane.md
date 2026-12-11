# Raid BiS: Arcane

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (gnome, 131205203100311531-52500001200100000-003000000000000000)

Set DPS (verified): 405.8. Weights run: 3.7s. Verify run: 31.3s. 1498 eligible items had no known source.

Race sweep: human 406.8 ± 0.6, gnome 405.8 ± 0.6, high-order-skyborne 398.9 ± 0.6 (dps); human beats the guide race gnome by 1.0 (0.25%) ± 0.9, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=1.134 ± 0.058, crit=0.555 ± 0.026 per rating point (14 rating = 1%, 7.767 per %), hit=1.305 ± 0.100 per rating point (10 rating = 1%, 13.048 per %), spell_haste=not significant (2.379 ± 0.888), spell_penetration=not significant (0.000 ± 0.000), arcane_power=0.528 ± 0.002, spirit=not significant (1.426 ± 0.722), mp5=not significant (1.107 ± 0.688)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Devout Crown (16693) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lieutenant Commander's Silk Cowl (227103, +0.00 DPS) [pvp]; Field Marshal's Coronet (231604, +0.00 DPS) [pvp]; Spellweaver's Turban (22267, -7.67 DPS, sim-verified) [dungeon] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 40.7 spell_power points (12.91 DPS) | yes | Star of Mystaria (12103, -1.84 DPS) [dungeon]; Lady Maye's Pendant (14558, -2.58 DPS) [world_drop]; Nacreous Shell Necklace (22403, -3.03 DPS) [dungeon] |
| shoulder | Devout Mantle (16695) | Blackrock Spire: Solakar Flamewreath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Spaulders (231602, +0.00 DPS) [pvp]; Theramore Shoulderpads (271953, +0.00 DPS) [rep]; Shroud of the Nathrezim (18720, -9.58 DPS, sim-verified) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Spritecaster Cape (11623, -2.78 DPS) [dungeon]; Expeditionary's Cape (271907, -3.62 DPS) [rep]; Shroud of the Exile (15421, -5.60 DPS, sim-verified) [quest] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Vestments (231603, +0.00 DPS) [pvp]; Sorcerer's Robes (226932, -0.42 DPS) [quest]; Embrace of the Wind Serpent (12462, -7.65 DPS, sim-verified) [world] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 41.1 spell_power points (13.03 DPS) | yes | Marshal's Silk Bracers (16438, -1.66 DPS) [pvp]; Wyrmthalak's Shackles (13958, -4.02 DPS) [quest]; Devout Bracers (16697, -4.35 DPS) [dungeon] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 55.2 spell_power points (17.51 DPS) | yes | Sorcerer's Gauntlets (226930, -0.45 DPS) [quest]; Marshal's Silk Gloves (16440, -2.36 DPS) [vendor]; Marshal's Silk Gauntlets (231608, -2.36 DPS) [vendor] |
| waist | Devout Belt (16696) | Blackrock Spire: Blackhand Summoner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Silk Sash (16439, +0.00 DPS) [pvp]; Thuzadin Sash (18740, +0.00 DPS) [dungeon]; Magician's Cord (272393, -7.45 DPS, sim-verified) [vendor] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sentinel's Silk Leggings (22752, +0.00 DPS) [rep]; Marshal's Silk Leggings (231605, +0.00 DPS) [pvp]; Magister's Leggings (16687, -6.77 DPS, sim-verified) [dungeon] |
| feet | Devout Sandals (16691) | Stratholme: Maleki the Pallid [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wolfrunner Shoes (13101, +0.00 DPS) [world_drop]; Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Mooncloth Boots (15802, -9.99 DPS, sim-verified) [crafted] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -1.09 DPS) [world_drop]; The Postmaster's Seal (13392, -1.40 DPS) [dungeon]; Naglering (11669, -13.35 DPS, sim-verified) [dungeon] |
| finger2 | Band of the Damned (276073) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.49 DPS) [world_drop]; The Postmaster's Seal (13392, -0.80 DPS) [dungeon]; Brainlash (6440, -2.08 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+9.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dancing Sliver (15854, +0.00 DPS) [quest]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Staff of Sorrow (280082, -6.11 DPS, sim-verified) [dungeon] |
| off_hand | Scepter of Interminable Focus (22329) | Stratholme: Sothos and Jarien's Heirlooms [dungeon] | 34.8 spell_power points (11.04 DPS) | yes | Grand Marshal's Tome of Power (234589, +0.00 DPS) [pvp]; Penelope's Rose (15805, -0.33 DPS) [quest]; Book of the Dead (13353, -1.11 DPS) [dungeon] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, +0.00 DPS) [dungeon]; Brilliant Wand (249385, -0.53 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -1.56 DPS) [dungeon] |

No-known-source sample (15 of 1498, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (gnome, 131205203100311531-52500001200100000-003000000000000000)

Set DPS (verified): 805.0. Weights run: 3.9s. Verify run: 23.7s. 1498 eligible items had no known source.

Race sweep: gnome 805.0 ± 0.8, human 800.2 ± 0.8, high-order-skyborne 793.0 ± 0.8 (dps); the guide race gnome is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.918 ± 0.040, crit=0.915 ± 0.036 per rating point (14 rating = 1%, 12.814 per %), hit=1.451 ± 0.101 per rating point (10 rating = 1%, 14.506 per %), spell_haste=5.060 ± 0.726, spell_penetration=not significant (0.000 ± 0.000), arcane_power=0.572 ± 0.002, spirit=not significant (0.476 ± 0.291), mp5=not significant (0.762 ± 0.334)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Sorcerer's Crown (226935) | Saving the Best for Last [quest] | 56.8 spell_power points (30.57 DPS) | yes | Field Marshal's Coronet (231604, +0.00 DPS) [pvp]; Spellweaver's Turban (22267, -1.64 DPS) [dungeon]; Lieutenant Commander's Silk Cowl (227103, -1.92 DPS) [pvp] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 30.8 spell_power points (16.61 DPS) | yes | Star of Mystaria (12103, -1.20 DPS) [dungeon]; Lady Maye's Pendant (14558, -1.30 DPS) [world_drop]; Jeweled Amulet of Cainwyn (1443, -1.92 DPS) [world_drop] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 41.7 spell_power points (22.48 DPS) | yes | Field Marshal's Silk Spaulders (231602, -0.32 DPS) [pvp]; Lieutenant Commander's Silk Mantle (227102, -1.04 DPS) [pvp]; Shroud of the Nathrezim (18720, -1.85 DPS) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -7.18 DPS) [quest]; Crystalline Threaded Cape (20697, -7.64 DPS) [world]; Spritecaster Cape (11623, -8.34 DPS) [dungeon] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Vestments (231603, +0.00 DPS) [pvp]; Knight-Captain's Silk Tunic (227108, -6.48 DPS) [pvp]; Robes of Dark Summons (280057, -9.00 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 32.7 spell_power points (17.60 DPS) | yes | Marshal's Silk Bracers (16438, -5.64 DPS) [pvp]; Manacle Cuffs (11962, -6.42 DPS) [quest]; Runecloth Cuffs (254123, -6.73 DPS) [crafted] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sorcerer's Gloves (226942, +0.00 DPS) [quest]; Sorcerer's Gauntlets (226930, -0.09 DPS) [quest]; Marshal's Silk Gloves (16440, -1.84 DPS) [vendor] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 41.0 spell_power points (22.09 DPS) | yes | Ban'thok Sash (11662, -2.88 DPS) [dungeon]; Highlander's Cloth Girdle (20047, -4.69 DPS) [rep]; Clutch of Andros (13956, -4.89 DPS) [dungeon] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 66.8 spell_power points (35.98 DPS) | yes | Marshal's Silk Leggings (231605, -0.47 DPS) [pvp]; Knight-Captain's Silk Legguards (227109, -8.08 DPS) [pvp]; Magister's Leggings (16687, -12.38 DPS) [dungeon] |
| feet | Kayser's Boots of Precision (22231) | Blackrock Spire: War Master Voone [dungeon] | 35.0 spell_power points (18.86 DPS) | yes | Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Dragonrider Boots (18102, -1.26 DPS) [dungeon]; Omnicast Boots (11822, -2.16 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -4.52 DPS) [dungeon]; Don Julio's Band (19325, -4.86 DPS) [rep]; Maiden's Circle (13001, -4.89 DPS) [world_drop] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, +0.00 DPS) [dungeon]; Don Julio's Band (19325, -0.10 DPS) [rep]; Maiden's Circle (13001, -0.12 DPS) [world_drop] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Frozen Heart of the Mountain (249469) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, -1.11 DPS) [dungeon] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Staff of Sorrow (280082, -8.54 DPS) [dungeon]; Lord Valthalak's Staff of Command (22335, -11.64 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Oblivion's Touch (18761) | Scholomance: Death Knight Darkreaver [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, +0.00 DPS) [dungeon]; Brilliant Wand (249385, -0.03 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -2.37 DPS) [dungeon] |

No-known-source sample (15 of 1498, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 60 (undead, 131205203100311531-52500001200100000-003000000000000000)

Set DPS (verified): 403.4. Weights run: 3.7s. Verify run: 31.0s. 1492 eligible items had no known source.

Race sweep: undead 403.4 ± 0.6, orc 398.4 ± 0.6, troll 396.3 ± 0.6 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=1.134 ± 0.058, crit=0.555 ± 0.026 per rating point (14 rating = 1%, 7.767 per %), hit=1.305 ± 0.100 per rating point (10 rating = 1%, 13.048 per %), spell_haste=not significant (2.379 ± 0.888), spell_penetration=not significant (0.000 ± 0.000), arcane_power=0.528 ± 0.002, spirit=not significant (1.426 ± 0.722), mp5=not significant (1.107 ± 0.688)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Devout Crown (16693) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Champion's Silk Cowl (227105, +0.00 DPS) [pvp]; Warlord's Silk Cowl (231601, +0.00 DPS) [pvp]; Spellweaver's Turban (22267, -7.92 DPS, sim-verified) [dungeon] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 40.7 spell_power points (12.91 DPS) | yes | Star of Mystaria (12103, -1.84 DPS) [dungeon]; Lady Maye's Pendant (14558, -2.58 DPS) [world_drop]; Nacreous Shell Necklace (22403, -3.03 DPS) [dungeon] |
| shoulder | Devout Mantle (16695) | Blackrock Spire: Solakar Flamewreath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Silk Amice (231594, +0.00 DPS) [pvp]; Darkspear Shoulderpads (272103, +0.00 DPS) [vendor]; Shroud of the Nathrezim (18720, -10.77 DPS, sim-verified) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -1.52 DPS) [quest]; Spritecaster Cape (11623, -2.78 DPS) [dungeon]; Darkspear Raider's Cloak (272063, -3.62 DPS) [vendor] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Silk Raiment (231596, +0.00 DPS) [pvp]; Sorcerer's Robes (226932, -0.42 DPS) [quest]; Embrace of the Wind Serpent (12462, -7.66 DPS, sim-verified) [world] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 41.1 spell_power points (13.03 DPS) | yes | General's Silk Cuffs (16538, -1.66 DPS) [pvp]; Wyrmthalak's Shackles (13958, -4.02 DPS) [quest]; Devout Bracers (16697, -4.35 DPS) [dungeon] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 55.2 spell_power points (17.51 DPS) | yes | Sorcerer's Gauntlets (226930, -0.45 DPS) [quest]; General's Silk Handguards (16540, -2.36 DPS) [vendor]; General's Silk Gauntlets (231599, -2.36 DPS) [vendor] |
| waist | Devout Belt (16696) | Blackrock Spire: Blackhand Summoner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Silk Sash (16537, +0.00 DPS) [pvp]; Thuzadin Sash (18740, +0.00 DPS) [dungeon]; Magician's Cord (272393, -9.23 DPS, sim-verified) [vendor] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Outrider's Silk Leggings (22747, +0.00 DPS) [rep]; General's Silk Trousers (231595, +0.00 DPS) [pvp]; Magister's Leggings (16687, -10.65 DPS, sim-verified) [dungeon] |
| feet | Devout Sandals (16691) | Stratholme: Maleki the Pallid [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wolfrunner Shoes (13101, +0.00 DPS) [world_drop]; General's Silk Boots (231597, +0.00 DPS) [pvp]; Mooncloth Boots (15802, -12.40 DPS, sim-verified) [crafted] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -1.09 DPS) [world_drop]; The Postmaster's Seal (13392, -1.40 DPS) [dungeon]; Naglering (11669, -12.53 DPS, sim-verified) [dungeon] |
| finger2 | Band of the Damned (276073) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.49 DPS) [world_drop]; The Postmaster's Seal (13392, -0.80 DPS) [dungeon]; Brainlash (6440, -2.08 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, -6.10 DPS, sim-verified) [vendor] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Smolderweb's Eye (13213, -3.83 DPS, sim-verified) [dungeon] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dancing Sliver (15854, +0.00 DPS) [quest]; High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Staff of Sorrow (280082, -7.66 DPS, sim-verified) [dungeon] |
| off_hand | Scepter of Interminable Focus (22329) | Stratholme: Sothos and Jarien's Heirlooms [dungeon] | 34.8 spell_power points (11.04 DPS) | yes | High Warlord's Tome of Destruction (234563, +0.00 DPS) [pvp]; Book of the Dead (13353, -1.11 DPS) [dungeon]; Penelope's Rose (15805, -1.24 DPS, sim-verified) [quest] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, +0.00 DPS) [dungeon]; Brilliant Wand (249385, -0.60 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -1.53 DPS) [dungeon] |

No-known-source sample (15 of 1492, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

### Band 60, raid preset (undead, 131205203100311531-52500001200100000-003000000000000000)

Set DPS (verified): 794.1. Weights run: 3.9s. Verify run: 23.3s. 1492 eligible items had no known source.

Race sweep: undead 794.1 ± 0.8, orc 789.9 ± 0.8, troll 780.1 ± 0.8 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.918 ± 0.040, crit=0.915 ± 0.036 per rating point (14 rating = 1%, 12.814 per %), hit=1.451 ± 0.101 per rating point (10 rating = 1%, 14.506 per %), spell_haste=5.060 ± 0.726, spell_penetration=not significant (0.000 ± 0.000), arcane_power=0.572 ± 0.002, spirit=not significant (0.476 ± 0.291), mp5=not significant (0.762 ± 0.334)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Sorcerer's Crown (226935) | Saving the Best for Last [quest] | 56.8 spell_power points (30.57 DPS) | yes | Warlord's Silk Cowl (231601, +0.00 DPS) [pvp]; Spellweaver's Turban (22267, -1.64 DPS) [dungeon]; Champion's Silk Cowl (227105, -1.92 DPS) [pvp] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 30.8 spell_power points (16.61 DPS) | yes | Star of Mystaria (12103, -1.20 DPS) [dungeon]; Lady Maye's Pendant (14558, -1.30 DPS) [world_drop]; Jeweled Amulet of Cainwyn (1443, -1.92 DPS) [world_drop] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 41.7 spell_power points (22.48 DPS) | yes | Warlord's Silk Amice (231594, -0.32 DPS) [pvp]; Champion's Silk Mantle (227104, -1.04 DPS) [pvp]; Shroud of the Nathrezim (18720, -1.85 DPS) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -7.18 DPS) [quest]; Crystalline Threaded Cape (20697, -7.64 DPS) [world]; Spritecaster Cape (11623, -8.34 DPS) [dungeon] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Silk Raiment (231596, +0.00 DPS) [pvp]; Legionnaire's Silk Tunic (227106, -6.48 DPS) [pvp]; Robes of Dark Summons (280057, -9.00 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 32.7 spell_power points (17.60 DPS) | yes | General's Silk Cuffs (16538, -5.64 DPS) [pvp]; Manacle Cuffs (11962, -6.42 DPS) [quest]; Runecloth Cuffs (254123, -6.73 DPS) [crafted] |
| hands | Sorcerer's Gauntlets (226930) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Spell Mastery (14146, +0.00 DPS) [crafted]; Sorcerer's Gloves (226942, +0.00 DPS) [quest]; General's Silk Handguards (16540, -1.75 DPS) [vendor] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 41.0 spell_power points (22.09 DPS) | yes | Ban'thok Sash (11662, -2.88 DPS) [dungeon]; Defiler's Cloth Girdle (20163, -4.69 DPS) [rep]; Clutch of Andros (13956, -4.89 DPS) [dungeon] |
| legs | Outrider's Silk Leggings (22747) | Warsong Outriders [rep] | 50.2 spell_power points (27.04 DPS) | yes | Legionnaire's Silk Legguards (227107, +0.00 DPS) [pvp]; General's Silk Trousers (231595, +0.00 DPS) [pvp]; Magister's Leggings (16687, -3.43 DPS) [dungeon] |
| feet | Kayser's Boots of Precision (22231) | Blackrock Spire: War Master Voone [dungeon] | 35.0 spell_power points (18.86 DPS) | yes | General's Silk Boots (231597, +0.00 DPS) [pvp]; Dragonrider Boots (18102, -1.26 DPS) [dungeon]; Omnicast Boots (11822, -2.16 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -4.52 DPS) [dungeon]; Rune Band of Wizardry (22339, -4.76 DPS) [dungeon]; Don Julio's Band (19325, -4.86 DPS) [rep] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, +0.00 DPS) [rep]; Rune Band of Wizardry (22339, +0.00 DPS) [dungeon]; Band of the Damned (276073, +0.00 DPS) [dungeon] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Frozen Heart of the Mountain (249469, -0.78 DPS) [crafted]; Zarla's Snack Pouch (276744, -1.89 DPS) [dungeon] |
| trinket2 | Eye of the Beast (13968) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Staff of Sorrow (280082, -8.54 DPS) [dungeon]; Lord Valthalak's Staff of Command (22335, -11.64 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, -0.09 DPS) [dungeon]; Brilliant Wand (249385, -0.14 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -2.45 DPS) [dungeon] |

No-known-source sample (15 of 1492, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

