# Raid BiS: Frost

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (gnome, 230005203000000000-50000000000000000-253510130101301221)

Set DPS (verified): 433.0. Weights run: 2.6s. Verify run: 27.4s. 1384 eligible items had no known source.

Race sweep: high-order-skyborne 433.2 ± 0.5, gnome 433.0 ± 0.5, human 432.6 ± 0.4 (dps); high-order-skyborne beats the guide race gnome by 0.2 (0.05%) ± 0.6, inside error.

4 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.340 ± 0.029, crit=0.359 ± 0.011 per rating point (14 rating = 1%, 5.028 per %), hit=0.920 ± 0.052 per rating point (10 rating = 1%, 9.201 per %), spell_haste=3.372 ± 0.410, spell_penetration=not significant (0.000 ± 0.000), frost_power=0.806 ± 0.002, spirit=not significant (0.567 ± 0.342), mp5=not significant (0.603 ± 0.391)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 49.6 spell_power points (15.40 DPS) | yes | Netherwind Crown (16914, -0.73 DPS) [raid]; Field Marshal's Coronet (231604, -0.73 DPS) [pvp]; Crimson Felt Hat (18727, -3.26 DPS) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Star of Mystaria (12103, -0.81 DPS) [dungeon]; Arcane Crystal Pendant (20037, -0.90 DPS) [quest]; Jeweled Amulet of Cainwyn (1443, -0.97 DPS) [world_drop] |
| shoulder | Argent Shoulders (19059) | Tailoring [crafted] | 29.0 spell_power points (9.00 DPS) | yes | Field Marshal's Silk Spaulders (231602, +0.00 DPS) [pvp]; Mantle of the Timbermaw (19050, -0.78 DPS) [crafted]; Lieutenant Commander's Silk Mantle (227102, -0.91 DPS) [pvp] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -1.12 DPS) [vendor]; Shroud of Vitality (278317, -2.86 DPS) [raid]; Sapphiron Drape (17078, -2.88 DPS) [raid] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-verified (+1.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Field Marshal's Silk Vestments (231603, -0.59 DPS) [pvp]; Jade Inlaid Vestments (20635, -1.25 DPS, sim-verified) [world]; Robes of Dark Summons (280057, -3.59 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 28.7 spell_power points (8.91 DPS) | yes | Black Bark Wristbands (20626, -0.02 DPS) [world]; Moonwake Bands (278210, -1.08 DPS) [raid]; Shackles of Lost Sisters (278505, -2.27 DPS) [raid] |
| hands | Manaflare Gloves (273905) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Silk Gloves (16440, +0.00 DPS) [vendor]; Gloves of Delusional Power (20618, +0.00 DPS) [world]; Marshal's Silk Gauntlets (231608, +0.00 DPS) [vendor] |
| waist | Webwoven Sash (278659) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 35.8 spell_power points (11.12 DPS) | yes | Belt of Restorative Gales (278272, -1.28 DPS) [raid]; Magician's Cord (272393, -2.69 DPS) [vendor]; Stagspeaker Sash (279491, -3.05 DPS) [raid] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 45.5 spell_power points (14.12 DPS) | yes | Marshal's Silk Leggings (231605, +0.00 DPS) [pvp]; Wildweave Pants (278389, -2.26 DPS, sim-verified) [raid]; Dreadspun Legwraps (278934, -2.51 DPS) [raid] |
| feet | Manaflare Boots (273907) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Venomspew Footpads (275606, -0.69 DPS) [crafted] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -1.64 DPS) [world_drop]; Rune Band of Wizardry (22339, -2.13 DPS) [dungeon]; Naglering (11669, -13.56 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Rune Band of Wizardry (22339, -0.24 DPS) [dungeon]; Band of the Damned (276073, -0.26 DPS) [dungeon]; Maiden's Circle (13001, -0.81 DPS, sim-verified) [world_drop] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, -2.16 DPS) [raid]; Zarla's Snack Pouch (276744, -2.17 DPS) [dungeon]; Smolderweb's Eye (13213, -2.73 DPS) [dungeon] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Soulrip Staff (278229, +0.00 DPS) [raid]; Ironbark Staff (20069, -0.65 DPS) [rep]; Blade of Eternal Darkness (17780, -6.87 DPS, sim-verified) [dungeon] |
| off_hand | Therazane's Touch (19315) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trance Stone (20582, +0.00 DPS) [world]; Grand Marshal's Tome of Power (234589, +0.00 DPS) [pvp]; Ancient Cornerstone Grimoire (17067, -0.09 DPS) [raid] |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cold Snap (19130, +0.00 DPS) [world]; Wand of Biting Cold (19108, -0.86 DPS) [quest]; Bonecreeper Stylus (13938, -0.93 DPS) [dungeon] |

No-known-source sample (15 of 1384, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (gnome, 230005203000000000-50000000000000000-253510130101301221)

Set DPS (verified): 712.8. Weights run: 2.7s. Verify run: 27.4s. 1384 eligible items had no known source.

Race sweep: high-order-skyborne 718.1 ± 0.7, gnome 712.8 ± 0.7, human 711.3 ± 0.6 (dps); high-order-skyborne beats the guide race gnome by 5.3 (0.75%) ± 0.9, beyond error.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.177 ± 0.009, crit=0.667 ± 0.020 per rating point (14 rating = 1%, 9.339 per %), hit=1.605 ± 0.074 per rating point (10 rating = 1%, 16.050 per %), spell_haste=10.630 ± 0.318, spell_penetration=not significant (0.000 ± 0.000), frost_power=0.815 ± 0.002, spirit=not significant (0.004 ± 0.002), mp5=not significant (0.008 ± 0.004)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 49.1 spell_power points (25.32 DPS) | yes | Field Marshal's Coronet (231604, -1.93 DPS) [pvp]; Netherwind Crown (16914, -5.77 DPS, sim-verified) [raid]; Sorcerer's Crown (226935, -7.40 DPS) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Onyxia Tooth Pendant (18404, -0.55 DPS) [quest]; Star of Mystaria (12103, -2.24 DPS) [dungeon]; Arcane Crystal Pendant (20037, -4.85 DPS) [quest] |
| shoulder | Manaflare Mantle (273906) | Tailoring [crafted] | 29.6 spell_power points (15.25 DPS) | yes | Mantle of the Timbermaw (19050, -0.48 DPS) [crafted]; Field Marshal's Silk Spaulders (231602, -0.98 DPS) [pvp]; Lieutenant Commander's Silk Mantle (227102, -1.69 DPS) [pvp] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -2.04 DPS) [vendor]; Eskhandar's Pelt (18204, -6.21 DPS) [raid]; Sapphiron Drape (17078, -7.64 DPS) [raid] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, -2.19 DPS) [world]; Robes of Dark Summons (280057, -2.96 DPS, sim-verified) [dungeon]; Field Marshal's Silk Vestments (231603, -3.14 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -3.42 DPS) [raid]; Manaflow Bracers (278928, -4.10 DPS) [raid] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 30.6 spell_power points (15.76 DPS) | yes | Sorcerer's Gauntlets (226930, -0.00 DPS) [quest]; Manaflare Gloves (273905, -0.31 DPS) [crafted]; Gloves of Delusional Power (20618, -0.36 DPS) [world] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 29.8 spell_power points (15.38 DPS) | yes | Webwoven Sash (278659, -0.35 DPS) [raid]; Highlander's Cloth Girdle (20047, -2.79 DPS) [rep]; Magician's Cord (272393, -3.39 DPS) [vendor] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 52.4 spell_power points (27.05 DPS) | yes | Marshal's Silk Leggings (231605, -4.92 DPS) [pvp]; Wildweave Pants (278389, -5.77 DPS, sim-verified) [raid]; Knight-Captain's Silk Legguards (227109, -9.84 DPS) [pvp] |
| feet | Manaflare Boots (273907) | Tailoring [crafted] | sim-verified (+4.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Sergeant Major's Dreadweave Boots (220891, -0.67 DPS) [vendor]; Snowblind Shoes (19131, -4.46 DPS, sim-verified) [world] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -2.51 DPS) [vendor]; Don Julio's Band (19325, -3.61 DPS) [rep]; Naglering (11669, -17.54 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.79 DPS) [vendor]; Don Julio's Band (19325, -1.89 DPS) [rep]; Gloomrunner's Ring (278426, -2.57 DPS) [raid] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (+8.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; Smolderweb's Eye (13213, -1.01 DPS) [dungeon]; Zarla's Snack Pouch (276744, -3.74 DPS, sim-verified) [dungeon] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -2.88 DPS) [pvp]; Soulrip Staff (278229, -5.63 DPS, sim-verified) [raid]; Staff of Sorrow (280082, -8.52 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cold Snap (19130, +0.00 DPS) [world]; Wand of Biting Cold (19108, -0.61 DPS) [quest]; Bonecreeper Stylus (13938, -1.21 DPS) [dungeon] |

No-known-source sample (15 of 1384, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 60 (undead, 230005203000000000-50000000000000000-253510130101301221)

Set DPS (verified): 431.6. Weights run: 2.6s. Verify run: 28.1s. 1378 eligible items had no known source.

Race sweep: undead 431.6 ± 0.4, troll 427.2 ± 0.4, orc 426.7 ± 0.4 (dps); the guide race undead is best.

5 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.340 ± 0.029, crit=0.359 ± 0.011 per rating point (14 rating = 1%, 5.028 per %), hit=0.920 ± 0.052 per rating point (10 rating = 1%, 9.201 per %), spell_haste=3.372 ± 0.410, spell_penetration=not significant (0.000 ± 0.000), frost_power=0.806 ± 0.002, spirit=not significant (0.567 ± 0.342), mp5=not significant (0.603 ± 0.391)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 49.6 spell_power points (15.40 DPS) | yes | Netherwind Crown (16914, -0.73 DPS) [raid]; Warlord's Silk Cowl (231601, -0.73 DPS) [pvp]; Crimson Felt Hat (18727, -3.26 DPS) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Star of Mystaria (12103, -0.81 DPS) [dungeon]; Arcane Crystal Pendant (20037, -0.90 DPS) [quest]; Jeweled Amulet of Cainwyn (1443, -0.97 DPS) [world_drop] |
| shoulder | Argent Shoulders (19059) | Tailoring [crafted] | 29.0 spell_power points (9.00 DPS) | yes | Warlord's Silk Amice (231594, +0.00 DPS) [pvp]; Mantle of the Timbermaw (19050, -0.78 DPS) [crafted]; Champion's Silk Mantle (227104, -0.91 DPS) [pvp] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -1.12 DPS) [vendor]; Shroud of Vitality (278317, -2.86 DPS) [raid]; Sapphiron Drape (17078, -2.88 DPS) [raid] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Warlord's Silk Raiment (231596, -0.59 DPS) [pvp]; Robes of Dark Summons (280057, -3.59 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 28.7 spell_power points (8.91 DPS) | yes | Black Bark Wristbands (20626, -0.02 DPS) [world]; Moonwake Bands (278210, -1.08 DPS) [raid]; Shackles of Lost Sisters (278505, -2.27 DPS) [raid] |
| hands | Manaflare Gloves (273905) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Silk Handguards (16540, +0.00 DPS) [vendor]; Gloves of Delusional Power (20618, +0.00 DPS) [world]; General's Silk Gauntlets (231599, +0.00 DPS) [vendor] |
| waist | Webwoven Sash (278659) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 35.8 spell_power points (11.12 DPS) | yes | Magician's Cord (272393, -2.69 DPS) [vendor]; Stagspeaker Sash (279491, -3.05 DPS) [raid]; Belt of Restorative Gales (278272, -3.63 DPS, sim-verified) [raid] |
| legs | Wildweave Pants (278389) | Hyjal Summit: Tracker Stillwind [raid] | 43.0 spell_power points (13.37 DPS) | yes | General's Silk Trousers (231595, +0.00 DPS) [pvp]; Dreadspun Legwraps (278934, -1.76 DPS) [raid]; Outrider's Silk Leggings (22747, -3.52 DPS, sim-verified) [rep] |
| feet | Manaflare Boots (273907) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; General's Silk Boots (231597, +0.00 DPS) [pvp]; Venomspew Footpads (275606, -0.69 DPS) [crafted] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -1.90 DPS) [vendor]; Rune Band of Wizardry (22339, -2.13 DPS) [dungeon]; Naglering (11669, -13.51 DPS, sim-verified) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.25 DPS) [vendor]; Rune Band of Wizardry (22339, -0.49 DPS) [dungeon]; Band of the Damned (276073, -0.51 DPS) [dungeon] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Prism of Duality (278304, -2.16 DPS) [raid]; Zarla's Snack Pouch (276744, -2.17 DPS) [dungeon]; Smolderweb's Eye (13213, -2.57 DPS, sim-verified) [dungeon] |
| trinket2 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (-2.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20220, -0.65 DPS) [rep]; Headmaster's Charge (13937, -1.21 DPS) [dungeon]; Soulrip Staff (278229, -12.60 DPS, sim-verified) [raid] |
| off_hand | Therazane's Touch (19315) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trance Stone (20582, +0.00 DPS) [world]; High Warlord's Tome of Destruction (234563, +0.00 DPS) [pvp]; Ancient Cornerstone Grimoire (17067, -0.09 DPS) [raid] |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cold Snap (19130, +0.00 DPS) [world]; Wand of Biting Cold (19108, -0.88 DPS) [quest]; Bonecreeper Stylus (13938, -0.95 DPS) [dungeon] |

No-known-source sample (15 of 1378, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

### Band 60, raid preset (undead, 230005203000000000-50000000000000000-253510130101301221)

Set DPS (verified): 707.1. Weights run: 2.7s. Verify run: 28.2s. 1378 eligible items had no known source.

Race sweep: undead 707.1 ± 0.6, troll 704.6 ± 0.6, orc 704.4 ± 0.6 (dps); the guide race undead is best.

4 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.244 ± 0.014, crit=0.469 ± 0.014 per rating point (14 rating = 1%, 6.572 per %), hit=1.039 ± 0.050 per rating point (10 rating = 1%, 10.392 per %), spell_haste=6.241 ± 0.222, spell_penetration=not significant (0.000 ± 0.000), frost_power=0.810 ± 0.002, spirit=not significant (0.045 ± 0.045), mp5=not significant (0.100 ± 0.068)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 44.0 spell_power points (20.08 DPS) | yes | Warlord's Silk Cowl (231601, +0.00 DPS) [pvp]; Netherwind Crown (16914, -2.24 DPS) [raid]; Sorcerer's Crown (226935, -4.70 DPS) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcane Crystal Pendant (20037, -1.77 DPS) [quest]; Onyxia Tooth Pendant (18404, -2.00 DPS) [quest]; Beads of Ogre Mojo (22149, -2.47 DPS) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 26.7 spell_power points (12.21 DPS) | yes | Warlord's Silk Amice (231594, +0.00 DPS) [pvp]; Argent Shoulders (19059, -0.65 DPS) [crafted]; Manaflare Mantle (273906, -0.67 DPS) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -1.61 DPS) [vendor]; Sapphiron Drape (17078, -4.52 DPS) [raid]; Crystalline Threaded Cape (20697, -4.97 DPS) [world] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, -0.34 DPS) [world]; Warlord's Silk Raiment (231596, -2.52 DPS) [pvp]; Robes of Dark Summons (280057, -4.47 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -2.87 DPS) [raid]; Manaflow Bracers (278928, -3.57 DPS) [raid] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Silk Handguards (16540, +0.00 DPS) [vendor]; Gloves of Delusional Power (20618, +0.00 DPS) [world]; General's Silk Gauntlets (231599, +0.00 DPS) [vendor] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Webwoven Sash (278659, -0.17 DPS) [raid]; Belt of Restorative Gales (278272, -0.82 DPS) [raid]; Magician's Cord (272393, -2.60 DPS, sim-verified) [vendor] |
| legs | Wildweave Pants (278389) | Hyjal Summit: Tracker Stillwind [raid] | 42.0 spell_power points (19.18 DPS) | yes | General's Silk Trousers (231595, -0.05 DPS) [pvp]; Skyshroud Leggings (13170, -4.14 DPS) [dungeon]; Outrider's Silk Leggings (22747, -5.80 DPS, sim-verified) [rep] |
| feet | Manaflare Boots (273907) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; General's Silk Boots (231597, +0.00 DPS) [pvp]; Blood Guard's Silk Walkers (227110, -1.94 DPS) [pvp] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -3.30 DPS) [vendor]; Maiden's Circle (13001, -4.59 DPS) [world_drop]; Naglering (11669, -16.37 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.27 DPS) [vendor]; Maiden's Circle (13001, -1.56 DPS) [world_drop]; Eye of Orgrimmar (12545, -1.68 DPS) [quest] |
| trinket1 | Prism of Duality (278304) | Hyjal Summit: Anara Chillwind [raid] | sim-verified (+1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Zarla's Snack Pouch (276744, -0.67 DPS) [dungeon]; Smolderweb's Eye (13213, -0.95 DPS) [dungeon]; Eye of the Beast (13968, -1.62 DPS, sim-verified) [quest] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+2.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, -2.33 DPS, sim-verified) [dungeon]; Zarla's Snack Pouch (276744, -3.20 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -3.95 DPS) [crafted] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -2.30 DPS) [pvp]; Soulrip Staff (278229, -5.15 DPS, sim-verified) [raid]; Headmaster's Charge (13937, -6.35 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cold Snap (19130, +0.00 DPS) [world]; Wand of Biting Cold (19108, -0.80 DPS) [quest]; Bonecreeper Stylus (13938, -1.14 DPS) [dungeon] |

No-known-source sample (15 of 1378, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

