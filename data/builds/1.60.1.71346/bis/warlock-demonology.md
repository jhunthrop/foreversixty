# Raid BiS: Demonology

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 05000000000000000-2035103021220001351-0550005000000000)

Set DPS (verified): 468.1. Weights run: 5.8s. Verify run: 43.3s. 1388 eligible items had no known source.

Race sweep: human 468.1 ± 0.4, gnome 463.4 ± 0.4 (dps); the guide race human is best.

3 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=-0.683 ± 0.032, crit=0.324 ± 0.011 per rating point (14 rating = 1%, 4.532 per %), hit=0.546 ± 0.031 per rating point (10 rating = 1%, 5.458 per %), spell_haste=not significant (1.506 ± 0.462), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.847 ± 0.002, fire_power=0.153 ± 0.000, spirit=not significant (0.312 ± 0.523)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 42.5 spell_power points (16.88 DPS) | yes | Shawl of the Seventh Vision (279484, -0.42 DPS) [raid]; Nemesis Skullcap (16929, -3.43 DPS) [raid]; Crimson Felt Hat (18727, -3.73 DPS) [dungeon] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nacreous Shell Necklace (22403, -0.98 DPS) [dungeon]; Animated Chain Necklace (18723, -1.49 DPS) [dungeon]; Beads of Ogre Mojo (22149, -1.56 DPS) [quest] |
| shoulder | Argent Shoulders (19059) | Tailoring [crafted] | 27.2 spell_power points (10.79 DPS) | yes | Field Marshal's Dreadweave Shoulders (231583, -0.87 DPS) [pvp]; Felcloth Shoulders (14112, -1.43 DPS) [crafted]; Demonheart Spaulders (273942, -1.88 DPS) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -1.59 DPS) [world]; Arcanoweave Cloak (272411, -2.24 DPS, sim-verified) [vendor]; Sapphiron Drape (17078, -2.28 DPS) [raid] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Robe of Winter Night (14136, -4.82 DPS) [crafted]; Field Marshal's Dreadweave Robe (231582, -5.56 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -2.16 DPS) [raid]; Shackles of Lost Sisters (278505, -2.43 DPS) [raid] |
| hands | Mirewoven Mitts (278413) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, +0.00 DPS) [world]; Marshal's Dreadweave Gloves (231586, +0.00 DPS) [pvp]; Hands of Power (13253, -0.10 DPS) [dungeon] |
| waist | Webwoven Sash (278659) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 25.9 spell_power points (10.30 DPS) | yes | Belt of Restorative Gales (278272, -1.02 DPS) [raid]; Magician's Cord (272393, -2.76 DPS) [vendor]; Highlander's Cloth Girdle (20047, -2.94 DPS) [rep] |
| legs | Fel Infused Leggings (19133) | Lord Kazzak [world] | 54.2 spell_power points (21.51 DPS) | yes | Leggings of Overwhelming Power (279495, -3.36 DPS) [raid]; Sentinel's Silk Leggings (237815, -5.21 DPS) [vendor]; Marshal's Dreadweave Leggings (231587, -6.82 DPS) [pvp] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 32.0 spell_power points (12.70 DPS) | yes | Marshal's Dreadweave Boots (231585, -2.38 DPS) [pvp]; Venomspew Footpads (275606, -3.52 DPS, sim-verified) [crafted]; Ghostweave Boots (254129, -4.74 DPS) [crafted] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -2.64 DPS) [world_drop]; Rune Band of Wizardry (22339, -3.21 DPS) [dungeon]; Naglering (11669, -18.78 DPS, sim-verified) [dungeon] |
| finger2 | Ring of Violet Diamonds (278921) | The Barrow Deeps: Amethrax [raid] | sim-verified (+1.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Rune Band of Wizardry (22339, -0.22 DPS) [dungeon]; Songstone of Ironforge (12543, -0.40 DPS) [quest]; Maiden's Circle (13001, -1.23 DPS, sim-verified) [world_drop] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+4.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Zarla's Snack Pouch (276744, -2.78 DPS) [dungeon]; Serenity Field (272439, -4.37 DPS) [vendor]; Thunderbrew's Boot Flask (744, -4.56 DPS, sim-verified) [quest] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eventide Blade (278221, -0.37 DPS) [raid]; Ironbark Staff (20069, -0.95 DPS) [rep]; Soulrip Staff (278229, -11.72 DPS, sim-verified) [raid] |
| off_hand | Therazane's Touch (19315) | Stormpike Guard [rep] | 29.0 spell_power points (11.51 DPS) | yes | Trance Stone (20582, -0.60 DPS) [world]; Tome of Shadow Force (19309, -1.09 DPS) [rep]; Grand Marshal's Tome of Power (234589, -1.59 DPS) [pvp] |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ritssyn's Wand of Bad Mojo (22408, -0.79 DPS) [dungeon]; Torch of Light (279246, -1.42 DPS) [crafted]; Bonecreeper Stylus (13938, -2.14 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1388, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (human, 05000000000000000-2035103021220001351-0550005000000000)

Set DPS (verified): 841.9. Weights run: 6.0s. Verify run: 35.9s. 1388 eligible items had no known source.

Race sweep: human 841.9 ± 0.8, gnome 839.2 ± 0.8 (dps); the guide race human is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.483 ± 0.048, crit=0.935 ± 0.029 per rating point (14 rating = 1%, 13.087 per %), hit=1.313 ± 0.092 per rating point (10 rating = 1%, 13.130 per %), spell_haste=9.124 ± 1.118, spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.889 ± 0.002, fire_power=0.111 ± 0.000, spirit=not significant (0.388 ± 0.170)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shawl of the Seventh Vision (279484) | Hyjal Summit: Ancient of Decay [raid] | 51.9 spell_power points (31.35 DPS) | yes | Spellweaver's Turban (22267, -0.42 DPS) [dungeon]; Hood of Twisted Renewal (278247, -4.47 DPS) [raid]; Field Marshal's Coronal (231584, -5.01 DPS) [pvp] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nacreous Shell Necklace (22403, -0.14 DPS) [dungeon]; Star of Mystaria (12103, -1.84 DPS) [dungeon]; Dark Advisor's Pendant (18691, -2.76 DPS) [dungeon] |
| shoulder | Demonheart Spaulders (273942) | Tailoring [crafted] | 43.2 spell_power points (26.11 DPS) | yes | Field Marshal's Dreadweave Shoulders (231583, -6.05 DPS) [pvp]; Lieutenant Commander's Dreadweave Spaulders (227091, -7.16 DPS) [pvp]; Mantle of the Timbermaw (19050, -10.10 DPS, sim-verified) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -2.59 DPS) [vendor]; Sapphiron Drape (17078, -5.69 DPS) [raid]; Fel Cape (279269, -6.55 DPS) [crafted] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Robes of Dark Summons (280057, -3.45 DPS) [dungeon]; Field Marshal's Dreadweave Robe (231582, -4.09 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 28.6 spell_power points (17.27 DPS) | yes | Black Bark Wristbands (20626, -0.06 DPS) [world]; Moonwake Bands (278210, -2.47 DPS) [raid]; Blacklight Bracer (19135, -3.69 DPS) [world] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 40.0 spell_power points (24.17 DPS) | yes | Mirewoven Mitts (278413, -3.88 DPS) [raid]; Marshal's Dreadweave Gloves (231586, -4.29 DPS) [pvp]; Gloves of Delusional Power (20618, -6.21 DPS, sim-verified) [world] |
| waist | Webwoven Sash (278659) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 35.5 spell_power points (21.43 DPS) | yes | Magician's Cord (272393, -2.94 DPS) [vendor]; Highlander's Cloth Girdle (20047, -3.31 DPS) [rep]; Belt of Restorative Gales (278272, -4.12 DPS, sim-verified) [raid] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 63.0 spell_power points (38.07 DPS) | yes | Leggings of Overwhelming Power (279495, -3.80 DPS) [raid]; Fel Infused Leggings (19133, -4.46 DPS, sim-verified) [world]; Wildweave Pants (278389, -7.72 DPS) [raid] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 36.8 spell_power points (22.26 DPS) | yes | Marshal's Dreadweave Boots (231585, -2.75 DPS) [pvp]; Knight-Lieutenant's Dreadweave Boots (17562, -6.40 DPS) [pvp]; Kayser's Boots of Precision (22231, -15.28 DPS, sim-verified) [dungeon] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -7.11 DPS) [rep]; Rune Band of Wizardry (22339, -7.16 DPS) [dungeon]; Naglering (11669, -24.03 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.61 DPS) [rep]; Rune Band of Wizardry (22339, -1.67 DPS) [dungeon]; Dragonslayer's Signet (18403, -2.11 DPS) [quest] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (+14.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, -1.36 DPS) [raid]; Smolderweb's Eye (13213, -2.94 DPS) [dungeon]; Zarla's Snack Pouch (276744, -4.62 DPS, sim-verified) [dungeon] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -1.90 DPS) [pvp]; Staff of Sorrow (280082, -12.28 DPS) [dungeon]; Soulrip Staff (278229, -13.20 DPS, sim-verified) [raid] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sorrow's Reflection (278667, -1.71 DPS) [raid]; Bonecreeper Stylus (13938, -1.79 DPS) [dungeon]; Oblivion's Touch (18761, -2.42 DPS) [dungeon] |

No-known-source sample (15 of 1388, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 60 (orc, 05000000000000000-2035103021220001351-0550005000000000)

Set DPS (verified): 465.2. Weights run: 5.8s. Verify run: 44.2s. 1382 eligible items had no known source.

Race sweep: undead 465.4 ± 0.4, orc 465.2 ± 0.4, troll 461.0 ± 0.4 (dps); undead beats the guide race orc by 0.2 (0.05%) ± 0.6, inside error.

4 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=-0.683 ± 0.032, crit=0.324 ± 0.011 per rating point (14 rating = 1%, 4.532 per %), hit=0.546 ± 0.031 per rating point (10 rating = 1%, 5.458 per %), spell_haste=not significant (1.506 ± 0.462), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.847 ± 0.002, fire_power=0.153 ± 0.000, spirit=not significant (0.312 ± 0.523)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 42.5 spell_power points (16.88 DPS) | yes | Shawl of the Seventh Vision (279484, -0.42 DPS) [raid]; Nemesis Skullcap (16929, -3.43 DPS) [raid]; Crimson Felt Hat (18727, -3.73 DPS) [dungeon] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nacreous Shell Necklace (22403, -0.98 DPS) [dungeon]; Animated Chain Necklace (18723, -1.49 DPS) [dungeon]; Beads of Ogre Mojo (22149, -1.56 DPS) [quest] |
| shoulder | Demonheart Spaulders (273942) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Felcloth Shoulders (14112, +0.00 DPS) [crafted]; Warlord's Dreadweave Mantle (231592, +0.00 DPS) [pvp]; Argent Shoulders (19059, -6.83 DPS, sim-verified) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -1.59 DPS) [world]; Sapphiron Drape (17078, -2.28 DPS) [raid]; Arcanoweave Cloak (272411, -3.09 DPS, sim-verified) [vendor] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Robe of Winter Night (14136, -4.82 DPS) [crafted]; Warlord's Dreadweave Robe (231591, -5.56 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -2.16 DPS) [raid]; Shackles of Lost Sisters (278505, -2.43 DPS) [raid] |
| hands | Demonheart Gloves (273941) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Dreadweave Gloves (231589, +0.00 DPS) [pvp]; Mirewoven Mitts (278413, +0.00 DPS) [raid]; Gloves of Delusional Power (20618, -3.29 DPS, sim-verified) [world] |
| waist | Webwoven Sash (278659) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 25.9 spell_power points (10.30 DPS) | yes | Magician's Cord (272393, -2.76 DPS) [vendor]; Defiler's Cloth Girdle (20163, -2.94 DPS) [rep]; Belt of Restorative Gales (278272, -4.56 DPS, sim-verified) [raid] |
| legs | Leggings of Overwhelming Power (279495) | The Barrow Deeps: Well of Sorrow [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fel Infused Leggings (19133, +0.00 DPS) [world]; General's Dreadweave Pants (231588, -3.46 DPS) [pvp]; Ghostweave Pants (14144, -5.35 DPS) [crafted] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; General's Dreadweave Boots (231593, +0.00 DPS) [pvp]; Ghostweave Boots (254129, -1.76 DPS) [crafted] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Violet Diamonds (278921, -2.99 DPS) [raid]; Rune Band of Wizardry (22339, -3.21 DPS) [dungeon]; Naglering (11669, -17.54 DPS, sim-verified) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -0.56 DPS) [dungeon]; Eye of Orgrimmar (12545, -0.74 DPS) [quest]; Ring of Violet Diamonds (278921, -5.23 DPS, sim-verified) [raid] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -2.78 DPS) [dungeon]; Serenity Field (272439, -4.37 DPS) [vendor]; Second Wind (11819, -6.79 DPS, sim-verified) [dungeon] |
| trinket2 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (+7.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eventide Blade (278221, -0.37 DPS) [raid]; Ironbark Staff (20220, -0.95 DPS) [rep]; Soulrip Staff (278229, -16.77 DPS, sim-verified) [raid] |
| off_hand | Therazane's Touch (19315) | Frostwolf Clan [rep] | 29.0 spell_power points (11.51 DPS) | yes | Tome of Shadow Force (19309, -1.09 DPS) [rep]; High Warlord's Tome of Destruction (234563, -1.59 DPS) [pvp]; Trance Stone (20582, -5.05 DPS, sim-verified) [world] |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ritssyn's Wand of Bad Mojo (22408, -0.79 DPS) [dungeon]; Torch of Light (279246, -1.42 DPS) [crafted]; Bonecreeper Stylus (13938, -2.42 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1382, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (orc, 05000000000000000-2035103021220001351-0550005000000000)

Set DPS (verified): 841.3. Weights run: 6.0s. Verify run: 36.9s. 1382 eligible items had no known source.

Race sweep: orc 841.3 ± 0.8, undead 837.5 ± 0.8, troll 834.7 ± 0.8 (dps); the guide race orc is best.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.483 ± 0.048, crit=0.935 ± 0.029 per rating point (14 rating = 1%, 13.087 per %), hit=1.313 ± 0.092 per rating point (10 rating = 1%, 13.130 per %), spell_haste=9.124 ± 1.118, spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.889 ± 0.002, fire_power=0.111 ± 0.000, spirit=not significant (0.388 ± 0.170)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shawl of the Seventh Vision (279484) | Hyjal Summit: Ancient of Decay [raid] | 51.9 spell_power points (31.35 DPS) | yes | Spellweaver's Turban (22267, -3.80 DPS, sim-verified) [dungeon]; Hood of Twisted Renewal (278247, -4.47 DPS) [raid]; Warlord's Dreadweave Hood (231590, -5.01 DPS) [pvp] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nacreous Shell Necklace (22403, -0.14 DPS) [dungeon]; Star of Mystaria (12103, -1.84 DPS) [dungeon]; Dark Advisor's Pendant (18691, -2.76 DPS) [dungeon] |
| shoulder | Demonheart Spaulders (273942) | Tailoring [crafted] | 43.2 spell_power points (26.11 DPS) | yes | Mantle of the Timbermaw (19050, -4.75 DPS, sim-verified) [crafted]; Warlord's Dreadweave Mantle (231592, -6.05 DPS) [pvp]; Champion's Dreadweave Spaulders (227092, -7.16 DPS) [pvp] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -4.71 DPS, sim-verified) [vendor]; Sapphiron Drape (17078, -5.69 DPS) [raid]; Fel Cape (279269, -6.55 DPS) [crafted] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Robes of Dark Summons (280057, -3.45 DPS) [dungeon]; Warlord's Dreadweave Robe (231591, -4.09 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 28.6 spell_power points (17.27 DPS) | yes | Black Bark Wristbands (20626, -0.06 DPS) [world]; Moonwake Bands (278210, -2.47 DPS) [raid]; Blacklight Bracer (19135, -3.69 DPS) [world] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 40.0 spell_power points (24.17 DPS) | yes | Gloves of Delusional Power (20618, -3.19 DPS) [world]; Mirewoven Mitts (278413, -3.88 DPS) [raid]; General's Dreadweave Gloves (231589, -4.29 DPS) [pvp] |
| waist | Webwoven Sash (278659) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 35.5 spell_power points (21.43 DPS) | yes | Magician's Cord (272393, -2.94 DPS) [vendor]; Defiler's Cloth Girdle (20163, -3.31 DPS) [rep]; Belt of Restorative Gales (278272, -6.40 DPS, sim-verified) [raid] |
| legs | Leggings of Overwhelming Power (279495) | The Barrow Deeps: Well of Sorrow [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fel Infused Leggings (19133, +0.00 DPS) [world]; Wildweave Pants (278389, -3.92 DPS) [raid]; Demonheart Leggings (273940, -5.57 DPS) [crafted] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 36.8 spell_power points (22.26 DPS) | yes | General's Dreadweave Boots (231593, -2.75 DPS) [pvp]; Omnicast Boots (11822, -6.67 DPS) [dungeon]; Kayser's Boots of Precision (22231, -11.89 DPS, sim-verified) [dungeon] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -7.11 DPS) [rep]; Rune Band of Wizardry (22339, -7.16 DPS) [dungeon]; Naglering (11669, -24.06 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -1.67 DPS) [dungeon]; Dragonslayer's Signet (18403, -2.11 DPS) [quest]; Don Julio's Band (19325, -3.82 DPS, sim-verified) [rep] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (+13.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, -1.36 DPS) [raid]; Smolderweb's Eye (13213, -2.94 DPS) [dungeon]; Burst of Knowledge (11832, -9.27 DPS, sim-verified) [dungeon] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -1.90 DPS) [pvp]; Soulrip Staff (278229, -12.07 DPS, sim-verified) [raid]; Staff of Sorrow (280082, -12.28 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sorrow's Reflection (278667, -1.71 DPS) [raid]; Bonecreeper Stylus (13938, -1.79 DPS) [dungeon]; Oblivion's Touch (18761, -2.42 DPS) [dungeon] |

No-known-source sample (15 of 1382, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

