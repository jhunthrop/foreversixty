# Raid BiS: Destruction

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 25500000033000000-0000000000000000000-0050355103101351)

Set DPS (verified): 535.0. Weights run: 10.4s. Verify run: 36.8s. 1385 eligible items had no known source.

Race sweep: human 535.0 ± 0.4, gnome 534.1 ± 0.4 (dps); the guide race human is best.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=-0.021 ± 0.021, crit=0.287 ± 0.009 per rating point (14 rating = 1%, 4.025 per %), hit=0.518 ± 0.030 per rating point (10 rating = 1%, 5.180 per %), spell_haste=not significant (-1.226 ± 0.422), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.421 ± 0.001, fire_power=0.579 ± 0.001, spirit=not significant (-0.206 ± 0.417)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 38.2 spell_power points (18.63 DPS) | yes | Field Marshal's Coronal (231584, -3.02 DPS) [pvp]; Crimson Felt Hat (18727, -3.99 DPS) [dungeon]; Nemesis Skullcap (16929, -6.73 DPS, sim-verified) [raid] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Beads of Ogre Mojo (22149, -0.58 DPS) [quest]; Talvash's Enhancing Necklace (7673, -1.06 DPS) [quest]; Archlight Talisman (15856, -1.06 DPS) [quest] |
| shoulder | Demonheart Spaulders (273942) | Tailoring [crafted] | sim-verified (+1.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Field Marshal's Dreadweave Shoulders (231583, +0.00 DPS) [pvp]; Mantle of the Timbermaw (19050, -0.32 DPS) [crafted]; Argent Shoulders (19059, -1.03 DPS, sim-verified) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -1.81 DPS) [world]; Sapphiron Drape (17078, -2.78 DPS) [raid]; Arcanoweave Cloak (272411, -4.47 DPS, sim-verified) [vendor] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 46.0 spell_power points (22.45 DPS) | yes | Jade Inlaid Vestments (20635, -0.98 DPS) [world]; Field Marshal's Dreadweave Robe (231582, -6.83 DPS) [pvp]; Robes of Dark Summons (280057, -7.65 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -3.42 DPS) [raid]; Shackles of Lost Sisters (278505, -3.90 DPS) [raid] |
| hands | Hands of Power (13253) | Blackrock Spire: Quartermaster Zigris [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, +0.00 DPS) [world]; Marshal's Dreadweave Gloves (231586, +0.00 DPS) [pvp]; Earth Warder's Gloves (21318, -0.49 DPS) [quest] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 19.0 spell_power points (9.27 DPS) | yes | Webwoven Sash (278659, -0.40 DPS) [raid]; Highlander's Cloth Girdle (20047, -0.48 DPS) [rep]; Magician's Cord (272393, -2.33 DPS, sim-verified) [vendor] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 40.0 spell_power points (19.55 DPS) | yes | Marshal's Dreadweave Leggings (231587, -1.49 DPS) [pvp]; Skyshroud Leggings (13170, -4.90 DPS) [dungeon]; Wildweave Pants (278389, -8.56 DPS, sim-verified) [raid] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 32.0 spell_power points (15.62 DPS) | yes | Marshal's Dreadweave Boots (231585, -2.93 DPS) [pvp]; Omnicast Boots (11822, -5.86 DPS) [dungeon]; Venomspew Footpads (275606, -9.92 DPS, sim-verified) [crafted] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Violet Diamonds (278921, -3.43 DPS) [raid]; Maiden's Circle (13001, -3.92 DPS) [world_drop]; Naglering (11669, -20.77 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-verified (+1.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Songstone of Ironforge (12543, -0.09 DPS) [quest]; Maiden's Circle (13001, -0.09 DPS) [world_drop]; Ring of Violet Diamonds (278921, -1.09 DPS, sim-verified) [raid] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+3.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Burst of Knowledge (11832, -3.04 DPS, sim-verified) [dungeon]; Zarla's Snack Pouch (276744, -3.42 DPS) [dungeon]; Serenity Field (272439, -5.37 DPS) [vendor] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20069, -1.53 DPS) [rep]; Astralthorn Dagger (278454, -2.53 DPS) [raid]; Eventide Blade (278221, -5.56 DPS, sim-verified) [raid] |
| off_hand | Therazane's Touch (19315) | Stormpike Guard [rep] | 29.0 spell_power points (14.15 DPS) | yes | Trance Stone (20582, -1.95 DPS) [world]; Grand Marshal's Tome of Power (234589, -1.95 DPS) [pvp]; Tome of Fiery Arcana (19311, -3.70 DPS) [rep] |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ritssyn's Wand of Bad Mojo (22408, -0.98 DPS) [dungeon]; Sorrow's Reflection (278667, -1.95 DPS) [raid]; Bonecreeper Stylus (13938, -3.71 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1385, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (human, 25500000033000000-0000000000000000000-0050355103101351)

Set DPS (verified): 919.5. Weights run: 6.6s. Verify run: 38.8s. 1385 eligible items had no known source.

Race sweep: human 919.5 ± 0.7, gnome 914.8 ± 0.7 (dps); the guide race human is best.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.323 ± 0.047, crit=0.745 ± 0.018 per rating point (14 rating = 1%, 10.430 per %), hit=1.293 ± 0.077 per rating point (10 rating = 1%, 12.930 per %), spell_haste=not significant (2.933 ± 1.054), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.363 ± 0.001, fire_power=0.637 ± 0.001, spirit=not significant (0.173 ± 0.233)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 48.2 spell_power points (34.08 DPS) | yes | Field Marshal's Coronal (231584, -5.96 DPS) [pvp]; Nemesis Skullcap (16929, -7.06 DPS) [raid]; Deathmist Mask (226909, -7.13 DPS, sim-verified) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Onyxia Tooth Pendant (18404, -0.81 DPS) [quest]; Star of Mystaria (12103, -3.00 DPS) [dungeon]; Whisperchain Amulet (278453, -5.01 DPS) [raid] |
| shoulder | Demonheart Spaulders (273942) | Tailoring [crafted] | 38.6 spell_power points (27.32 DPS) | yes | Mantle of the Timbermaw (19050, -3.62 DPS, sim-verified) [crafted]; Field Marshal's Dreadweave Shoulders (231583, -5.75 DPS) [pvp]; Lieutenant Commander's Dreadweave Spaulders (227091, -8.48 DPS) [pvp] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -2.79 DPS) [vendor]; Sapphiron Drape (17078, -7.56 DPS) [raid]; Eskhandar's Pelt (18204, -8.55 DPS) [raid] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Robes of Dark Summons (280057, -3.28 DPS) [dungeon]; Field Marshal's Dreadweave Robe (231582, -6.48 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -3.88 DPS) [raid]; Shackles of Lost Sisters (278505, -6.75 DPS) [raid] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 33.1 spell_power points (23.40 DPS) | yes | Gloves of Delusional Power (20618, -0.65 DPS) [world]; Marshal's Dreadweave Gloves (231586, -0.81 DPS) [pvp]; Deathmist Wraps (226911, -2.10 DPS) [quest] |
| waist | Webwoven Sash (278659) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 30.1 spell_power points (21.27 DPS) | yes | Ban'thok Sash (11662, -1.36 DPS) [dungeon]; Magician's Cord (272393, -2.35 DPS) [vendor]; Highlander's Cloth Girdle (20047, -2.62 DPS) [rep] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 56.1 spell_power points (39.67 DPS) | yes | Marshal's Dreadweave Leggings (231587, -9.16 DPS) [pvp]; Demonheart Leggings (273940, -9.91 DPS) [crafted]; Wildweave Pants (278389, -9.93 DPS, sim-verified) [raid] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 35.2 spell_power points (24.92 DPS) | yes | Marshal's Dreadweave Boots (231585, -3.56 DPS) [pvp]; Knight-Lieutenant's Dreadweave Boots (17562, -8.05 DPS) [pvp]; Omnicast Boots (11822, -9.53 DPS, sim-verified) [dungeon] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -5.97 DPS) [dungeon]; Don Julio's Band (19325, -7.79 DPS) [rep]; Naglering (11669, -24.84 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -0.37 DPS) [dungeon]; Don Julio's Band (19325, -2.18 DPS) [rep]; Don Mauricio's Band of Domination (22433, -3.55 DPS) [dungeon] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (+12.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, -3.59 DPS) [dungeon]; Prism of Duality (278304, -4.36 DPS, sim-verified) [raid]; Frozen Heart of the Mountain (249469, -4.50 DPS) [crafted] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -3.13 DPS) [pvp]; Soulrip Staff (278229, -7.16 DPS, sim-verified) [raid]; Staff of Sorrow (280082, -14.03 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -1.87 DPS) [dungeon]; Sorrow's Reflection (278667, -2.15 DPS) [raid]; Oblivion's Touch (18761, -2.83 DPS) [dungeon] |

No-known-source sample (15 of 1385, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 60 (orc, 25500000033000000-0000000000000000000-0050355103101351)

Set DPS (verified): 521.9. Weights run: 10.4s. Verify run: 36.3s. 1379 eligible items had no known source.

Race sweep: undead 522.0 ± 0.4, orc 521.9 ± 0.4, troll 518.9 ± 0.4 (dps); undead beats the guide race orc by 0.2 (0.03%) ± 0.6, inside error.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=-0.021 ± 0.021, crit=0.287 ± 0.009 per rating point (14 rating = 1%, 4.025 per %), hit=0.518 ± 0.030 per rating point (10 rating = 1%, 5.180 per %), spell_haste=not significant (-1.226 ± 0.422), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.421 ± 0.001, fire_power=0.579 ± 0.001, spirit=not significant (-0.206 ± 0.417)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 38.2 spell_power points (18.63 DPS) | yes | Warlord's Dreadweave Hood (231590, -3.02 DPS) [pvp]; Crimson Felt Hat (18727, -3.99 DPS) [dungeon]; Nemesis Skullcap (16929, -5.82 DPS, sim-verified) [raid] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jarkal's Enhancing Necklace (7888, -1.06 DPS) [quest]; Archlight Talisman (15856, -1.06 DPS) [quest]; Beads of Ogre Mojo (22149, -2.34 DPS, sim-verified) [quest] |
| shoulder | Argent Shoulders (19059) | Tailoring [crafted] | 25.0 spell_power points (12.20 DPS) | yes | Warlord's Dreadweave Mantle (231592, +0.00 DPS) [pvp]; Demonheart Spaulders (273942, -1.62 DPS) [crafted]; Mantle of the Timbermaw (19050, -1.94 DPS) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -1.81 DPS) [world]; Sapphiron Drape (17078, -2.78 DPS) [raid]; Arcanoweave Cloak (272411, -5.14 DPS, sim-verified) [vendor] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 46.0 spell_power points (22.45 DPS) | yes | Jade Inlaid Vestments (20635, -0.98 DPS) [world]; Warlord's Dreadweave Robe (231591, -6.83 DPS) [pvp]; Robes of Dark Summons (280057, -7.65 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -3.42 DPS) [raid]; Shackles of Lost Sisters (278505, -3.90 DPS) [raid] |
| hands | Hands of Power (13253) | Blackrock Spire: Quartermaster Zigris [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, +0.00 DPS) [world]; General's Dreadweave Gloves (231589, +0.00 DPS) [pvp]; Earth Warder's Gloves (21318, -0.49 DPS) [quest] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 19.0 spell_power points (9.27 DPS) | yes | Webwoven Sash (278659, -0.40 DPS) [raid]; Defiler's Cloth Girdle (20163, -0.48 DPS) [rep]; Magician's Cord (272393, -3.88 DPS, sim-verified) [vendor] |
| legs | Wildweave Pants (278389) | Hyjal Summit: Tracker Stillwind [raid] | 31.2 spell_power points (15.22 DPS) | yes | General's Dreadweave Pants (231588, +0.00 DPS) [pvp]; Legionnaire's Dreadweave Legguards (227097, -1.55 DPS) [pvp]; Skyshroud Leggings (13170, -6.01 DPS, sim-verified) [dungeon] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 32.0 spell_power points (15.62 DPS) | yes | General's Dreadweave Boots (231593, -2.93 DPS) [pvp]; Omnicast Boots (11822, -5.86 DPS) [dungeon]; Venomspew Footpads (275606, -8.45 DPS, sim-verified) [crafted] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Violet Diamonds (278921, -3.43 DPS) [raid]; Maiden's Circle (13001, -3.92 DPS) [world_drop]; Naglering (11669, -21.95 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-verified (+1.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Eye of Orgrimmar (12545, -0.09 DPS) [quest]; Maiden's Circle (13001, -0.09 DPS) [world_drop]; Ring of Violet Diamonds (278921, -1.06 DPS, sim-verified) [raid] |
| trinket1 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-verified (+9.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Eye of the Beast (13968) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20220, -1.53 DPS) [rep]; Astralthorn Dagger (278454, -2.53 DPS) [raid]; Eventide Blade (278221, -3.68 DPS, sim-verified) [raid] |
| off_hand | Therazane's Touch (19315) | Frostwolf Clan [rep] | 29.0 spell_power points (14.15 DPS) | yes | High Warlord's Tome of Destruction (234563, -1.95 DPS) [pvp]; Trance Stone (20582, -2.16 DPS, sim-verified) [world]; Tome of Fiery Arcana (19311, -3.70 DPS) [rep] |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -0.98 DPS) [dungeon]; Sorrow's Reflection (278667, -1.95 DPS) [raid]; Ritssyn's Wand of Bad Mojo (22408, -4.51 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1379, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (orc, 25500000033000000-0000000000000000000-0050355103101351)

Set DPS (verified): 908.7. Weights run: 6.6s. Verify run: 39.5s. 1379 eligible items had no known source.

Race sweep: orc 908.7 ± 0.7, undead 906.2 ± 0.7, troll 897.7 ± 0.7 (dps); the guide race orc is best.

3 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.323 ± 0.047, crit=0.745 ± 0.018 per rating point (14 rating = 1%, 10.430 per %), hit=1.293 ± 0.077 per rating point (10 rating = 1%, 12.930 per %), spell_haste=not significant (2.933 ± 1.054), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.363 ± 0.001, fire_power=0.637 ± 0.001, spirit=not significant (0.173 ± 0.233)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 48.2 spell_power points (34.08 DPS) | yes | Deathmist Mask (226909, -3.64 DPS, sim-verified) [quest]; Warlord's Dreadweave Hood (231590, -5.96 DPS) [pvp]; Nemesis Skullcap (16929, -7.06 DPS) [raid] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Onyxia Tooth Pendant (18404, -0.81 DPS) [quest]; Star of Mystaria (12103, -3.00 DPS) [dungeon]; Whisperchain Amulet (278453, -5.01 DPS) [raid] |
| shoulder | Demonheart Spaulders (273942) | Tailoring [crafted] | 38.6 spell_power points (27.32 DPS) | yes | Mantle of the Timbermaw (19050, -4.95 DPS) [crafted]; Warlord's Dreadweave Mantle (231592, -5.75 DPS) [pvp]; Champion's Dreadweave Spaulders (227092, -8.48 DPS) [pvp] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -2.79 DPS) [vendor]; Sapphiron Drape (17078, -7.56 DPS) [raid]; Eskhandar's Pelt (18204, -8.55 DPS) [raid] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Robes of Dark Summons (280057, -3.28 DPS) [dungeon]; Warlord's Dreadweave Robe (231591, -6.48 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -3.88 DPS) [raid]; Shackles of Lost Sisters (278505, -6.75 DPS) [raid] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 33.1 spell_power points (23.40 DPS) | yes | Gloves of Delusional Power (20618, -0.65 DPS) [world]; General's Dreadweave Gloves (231589, -0.81 DPS) [pvp]; Deathmist Wraps (226911, -2.10 DPS) [quest] |
| waist | Webwoven Sash (278659) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 30.1 spell_power points (21.27 DPS) | yes | Ban'thok Sash (11662, -1.36 DPS) [dungeon]; Magician's Cord (272393, -2.35 DPS) [vendor]; Defiler's Cloth Girdle (20163, -2.62 DPS) [rep] |
| legs | Demonheart Leggings (273940) | Tailoring [crafted] | sim-verified (+2.9 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Dreadweave Pants (231588, +0.00 DPS) [pvp]; Wildweave Pants (278389, -2.86 DPS, sim-verified) [raid]; Outrider's Silk Leggings (22747, -4.40 DPS) [rep] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; General's Dreadweave Boots (231593, +0.00 DPS) [pvp]; First Sergeant's Dreadweave Boots (220909, -0.03 DPS) [vendor] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -5.97 DPS) [dungeon]; Don Julio's Band (19325, -7.79 DPS) [rep]; Naglering (11669, -26.32 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -0.37 DPS) [dungeon]; Don Julio's Band (19325, -2.18 DPS) [rep]; Don Mauricio's Band of Domination (22433, -3.55 DPS) [dungeon] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (+10.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, -1.76 DPS) [raid]; Smolderweb's Eye (13213, -3.59 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -4.50 DPS) [crafted] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -3.13 DPS) [pvp]; Soulrip Staff (278229, -9.60 DPS, sim-verified) [raid]; Staff of Sorrow (280082, -14.03 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -1.87 DPS) [dungeon]; Sorrow's Reflection (278667, -2.15 DPS) [raid]; Oblivion's Touch (18761, -2.83 DPS) [dungeon] |

No-known-source sample (15 of 1379, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

