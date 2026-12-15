# Raid BiS: Elemental

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (dwarf, 5500331220001351-055000000000000000-0530020000000000)

Set DPS (verified): 331.6. Weights run: 7.1s. Verify run: 68.0s. 2249 eligible items had no known source.

Race sweep: dwarf 331.6 ± 0.5 (dps); the guide race dwarf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=1.127 ± 0.026, crit=0.442 ± 0.011 per rating point (14 rating = 1%, 6.188 per %), hit=0.745 ± 0.029 per rating point (10 rating = 1%, 7.455 per %), spell_haste=not significant (-0.747 ± 0.447), spell_penetration=not significant (0.000 ± 0.000), nature_power=0.878 ± 0.002, spirit=not significant (0.582 ± 0.323), mp5=2.850 ± 0.419

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystalheart Skullcap (278914) | The Barrow Deeps: Amethrax [raid] | 58.4 spell_power points (20.26 DPS) | yes | Helm of the Murkwatch (278417, -0.63 DPS) [raid]; Living Crown (252561, -1.73 DPS) [crafted]; Blue Dragonscale Helm (252604, -1.97 DPS) [crafted] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jeweled Amulet of Cainwyn (1443, -0.11 DPS) [world_drop]; Beads of Ogre Mojo (22149, -2.04 DPS) [quest]; Tooth of Gnarr (13141, -2.24 DPS) [dungeon] |
| shoulder | Auroral Epaulets (278607) | The Barrow Deeps: Chillhowl [raid] | 57.1 spell_power points (19.81 DPS) | yes | Pauldrons of the Hollow God (278431, -2.73 DPS, sim-verified) [raid]; Theramore Shoulderguards (272957, -3.71 DPS) [rep]; Skyhowl Spaulder (278959, -3.85 DPS) [raid] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -1.73 DPS) [vendor]; Sapphiron Drape (17078, -2.07 DPS) [raid]; Shroud of Vitality (278317, -3.27 DPS) [raid] |
| chest | Jade Inlaid Vestments (20635) | Ysondre [world] | 68.9 spell_power points (23.90 DPS) | yes | Starshaper Vestments (278307, -3.88 DPS, sim-verified) [raid]; Gloomhide Chestguard (278422, -4.44 DPS) [raid]; Breastplate of the Drowned Moon (278931, -4.48 DPS) [raid] |
| wrist | Dreamsap Wristguards (278542) | Hyjal Summit: Elder Minderel [raid] | 37.1 spell_power points (12.87 DPS) | yes | Vambraces of Echoing Stone (279494, -0.49 DPS) [raid]; Dryad's Wrist Bindings (19595, -0.71 DPS) [rep]; Moonwake Bands (278210, -1.34 DPS) [raid] |
| hands | Gloves of Delusional Power (20618) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of the Ancestors (278947, -4.34 DPS, sim-verified) [raid]; Gloves of Unbound Thought (279485, -5.16 DPS) [raid]; Thunderwake Handguards (278510, -5.57 DPS) [raid] |
| waist | Waistband of Ala'ro (278320) | Hyjal Summit: Elder Minderel [raid] | 43.2 spell_power points (14.99 DPS) | yes | Stormseeker's Girdle (272399, -0.07 DPS) [vendor]; Belt of Restorative Gales (278272, -0.11 DPS) [raid]; Wildkeeper's Cord (278204, -0.70 DPS) [raid] |
| legs | Miststalker Leggings (278414) | Hyjal Summit: Old Gloomlurker [raid] | 71.5 spell_power points (24.79 DPS) | yes | Ironfeather Leggings (252486, -2.43 DPS) [crafted]; Leggings of Arcana (12756, -3.71 DPS, sim-verified) [quest]; Wildweave Pants (278389, -4.20 DPS) [raid] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 57.5 spell_power points (19.95 DPS) | yes | Boots of Fright (20634, -1.45 DPS) [world]; Malignant Footguards (20629, -2.89 DPS) [world]; Mendicant's Slippers (20631, -3.07 DPS, sim-verified) [world] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -1.41 DPS) [dungeon]; Maiden's Circle (13001, -1.93 DPS) [world_drop]; Naglering (11669, -13.13 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -0.47 DPS) [dungeon]; Maiden's Circle (13001, -0.99 DPS) [world_drop]; Votive Ring (278519, -1.24 DPS) [raid] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+18.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Shard of the Scale (17064, +0.00 DPS) [raid]; Weakness Analyzer (272438, -1.66 DPS) [vendor]; Shard of the Splithooves (10659, -1.98 DPS) [quest] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, +0.00 DPS) [quest]; Shard of the Scale (17064, +0.00 DPS) [raid]; Weakness Analyzer (272438, +0.00 DPS) [vendor] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20069, +0.00 DPS) [rep]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Soulrip Staff (278229, -8.05 DPS, sim-verified) [raid] |
| off_hand | Ancient Cornerstone Grimoire (17067) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Tome of Power (234589, -0.07 DPS) [pvp]; Trance Stone (20582, -0.41 DPS) [world]; Grand Marshal's Barricade (235473, -1.59 DPS) [vendor] |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burning Totem (272433, -6.77 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 2249, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

### Band 60, raid preset (dwarf, 5500331220001351-055000000000000000-0530020000000000)

Set DPS (verified): 823.3. Weights run: 5.5s. Verify run: 56.9s. 2249 eligible items had no known source.

Race sweep: dwarf 823.3 ± 0.6 (dps); the guide race dwarf is best.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.219 ± 0.008, crit=0.767 ± 0.016 per rating point (14 rating = 1%, 10.740 per %), hit=1.372 ± 0.082 per rating point (10 rating = 1%, 13.721 per %), spell_haste=10.718 ± 0.573, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.880 ± 0.001, spirit=not significant (-0.000 ± 0.000), mp5=not significant (0.013 ± 0.011)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 46.7 spell_power points (27.31 DPS) | yes | Blue Dragonscale Helm (252604, -2.37 DPS) [crafted]; Helm of the Murkwatch (278417, -3.67 DPS) [raid]; Mask of the Unforgiven (13404, -4.99 DPS) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Onyxia Tooth Pendant (18404, -0.01 DPS) [quest]; Star of Mystaria (12103, -2.98 DPS) [dungeon]; Whisperchain Amulet (278453, -3.94 DPS) [raid] |
| shoulder | Auroral Epaulets (278607) | The Barrow Deeps: Chillhowl [raid] | 44.3 spell_power points (25.90 DPS) | yes | Mantle of Malignant Ascension (279482, -4.05 DPS, sim-verified) [raid]; Pauldrons of the Hollow God (278431, -4.17 DPS) [raid]; Skyhowl Spaulder (278959, -7.49 DPS) [raid] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -2.23 DPS) [vendor]; Eskhandar's Pelt (18204, -6.33 DPS) [raid]; Sapphiron Drape (17078, -6.72 DPS) [raid] |
| chest | Robes of Dark Summons (280057) | Blackmaw Hold: Impaan the Imprisoner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Breastplate of the Drowned Moon (278931, -4.85 DPS) [raid]; Starshaper Vestments (278307, -5.95 DPS) [raid] |
| wrist | Vambraces of Echoing Stone (279494) | The Barrow Deeps: Amethrax [raid] | 29.4 spell_power points (17.17 DPS) | yes | Black Bark Wristbands (20626, -2.04 DPS) [world]; Dryad's Wrist Bindings (19595, -3.28 DPS) [rep]; Dreamsap Wristguards (278542, -9.04 DPS, sim-verified) [raid] |
| hands | Thunderwake Handguards (278510) | Hyjal Summit: Old Gloomlurker [raid] | sim-verified (+1.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Trueaim Gauntlets (13255, -1.91 DPS, sim-verified) [dungeon]; Gloves of the Greatfather (17721, -2.33 DPS) [crafted]; Storm Gauntlets (12632, -2.96 DPS) [crafted] |
| waist | Waistband of Ala'ro (278320) | Hyjal Summit: Elder Minderel [raid] | 36.8 spell_power points (21.50 DPS) | yes | Flayed Doomguard Belt (19134, -3.26 DPS, sim-verified) [world]; Sash of the Windreaver (18676, -5.17 DPS) [world]; Ban'thok Sash (11662, -5.19 DPS) [dungeon] |
| legs | Sentinel's Silk Leggings (237815) (or Sentinel's Lizardhide Pants (237817)) | Illiyana Moonblaze [vendor] | 55.7 spell_power points (32.54 DPS) | yes | Sentinel's Lizardhide Pants (237817, +0.00 DPS) [vendor]; Ironfeather Leggings (252486, -1.75 DPS) [crafted]; Miststalker Leggings (278414, -1.89 DPS) [raid] |
| feet | Phasewalkers (278301) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; Boots of Fright (20634, +0.00 DPS) [world]; Malignant Footguards (20629, -0.97 DPS) [world] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -4.29 DPS) [dungeon]; Don Julio's Band (19325, -5.61 DPS) [rep]; Naglering (11669, -20.96 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-verified (+1.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Don Julio's Band (19325, -0.77 DPS) [rep]; Rune Band of Wizardry (22339, -1.05 DPS, sim-verified) [dungeon]; Don Mauricio's Band of Domination (22433, -2.37 DPS) [dungeon] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, -2.50 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -3.30 DPS) [crafted]; Draconic Infused Emblem (22268, -7.08 DPS, sim-verified) [dungeon] |
| trinket2 | Prism of Duality (278304) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of the Beast (13968, +0.00 DPS) [quest]; Smolderweb's Eye (13213, -1.60 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -2.41 DPS) [crafted] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -3.07 DPS) [pvp]; Soulrip Staff (278229, -6.95 DPS, sim-verified) [raid]; Lord Valthalak's Staff of Command (22335, -13.12 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Thunder (228176, -12.54 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 2249, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

## Horde

### Band 60 (orc, 5500331220001351-055000000000000000-0530020000000000)

Set DPS (verified): 330.0. Weights run: 7.1s. Verify run: 73.7s. 2200 eligible items had no known source.

Race sweep: orc 330.0 ± 0.5, windshaper-skyborne 329.8 ± 0.6, tauren 327.0 ± 0.5, troll 326.5 ± 0.5 (dps); the guide race orc is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=1.127 ± 0.026, crit=0.442 ± 0.011 per rating point (14 rating = 1%, 6.188 per %), hit=0.745 ± 0.029 per rating point (10 rating = 1%, 7.455 per %), spell_haste=not significant (-0.747 ± 0.447), spell_penetration=not significant (0.000 ± 0.000), nature_power=0.878 ± 0.002, spirit=not significant (0.582 ± 0.323), mp5=2.850 ± 0.419

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystalheart Skullcap (278914) | The Barrow Deeps: Amethrax [raid] | 58.4 spell_power points (20.26 DPS) | yes | Helm of the Murkwatch (278417, -0.63 DPS) [raid]; Coif of The Five Thunders (227002, -1.06 DPS) [quest]; Living Crown (252561, -1.73 DPS) [crafted] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jeweled Amulet of Cainwyn (1443, -0.11 DPS) [world_drop]; Beads of Ogre Mojo (22149, -2.04 DPS) [quest]; Tooth of Gnarr (13141, -2.24 DPS) [dungeon] |
| shoulder | Auroral Epaulets (278607) | The Barrow Deeps: Chillhowl [raid] | 57.1 spell_power points (19.81 DPS) | yes | Pauldrons of the Hollow God (278431, -3.59 DPS, sim-verified) [raid]; Darkspear Shoulderguards (272958, -3.71 DPS) [vendor]; Skyhowl Spaulder (278959, -3.85 DPS) [raid] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -1.73 DPS) [vendor]; Sapphiron Drape (17078, -2.07 DPS) [raid]; Shroud of Vitality (278317, -3.27 DPS) [raid] |
| chest | Jade Inlaid Vestments (20635) | Ysondre [world] | 68.9 spell_power points (23.90 DPS) | yes | Starshaper Vestments (278307, -3.40 DPS) [raid]; Gloomhide Chestguard (278422, -4.44 DPS) [raid]; Breastplate of the Drowned Moon (278931, -4.48 DPS) [raid] |
| wrist | Dreamsap Wristguards (278542) | Hyjal Summit: Elder Minderel [raid] | 37.1 spell_power points (12.87 DPS) | yes | Vambraces of Echoing Stone (279494, -0.49 DPS) [raid]; Dryad's Wrist Bindings (19595, -0.71 DPS) [rep]; Moonwake Bands (278210, -1.34 DPS) [raid] |
| hands | Gloves of Delusional Power (20618) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of the Ancestors (278947, -3.86 DPS, sim-verified) [raid]; Gloves of Unbound Thought (279485, -5.16 DPS) [raid]; General's Mail Gauntlets (231660, -5.27 DPS) [pvp] |
| waist | Waistband of Ala'ro (278320) | Hyjal Summit: Elder Minderel [raid] | 43.2 spell_power points (14.99 DPS) | yes | Stormseeker's Girdle (272399, -0.07 DPS) [vendor]; Belt of Restorative Gales (278272, -0.11 DPS) [raid]; Wildkeeper's Cord (278204, -0.70 DPS) [raid] |
| legs | Miststalker Leggings (278414) | Hyjal Summit: Old Gloomlurker [raid] | 71.5 spell_power points (24.79 DPS) | yes | Leggings of Arcana (12756, -2.37 DPS) [quest]; Ironfeather Leggings (252486, -2.43 DPS) [crafted]; General's Mail Leggings (231664, -3.56 DPS) [pvp] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 57.5 spell_power points (19.95 DPS) | yes | Mendicant's Slippers (20631, -1.08 DPS) [world]; Boots of Fright (20634, -1.45 DPS) [world]; Malignant Footguards (20629, -2.89 DPS) [world] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -1.41 DPS) [dungeon]; Maiden's Circle (13001, -1.93 DPS) [world_drop]; Naglering (11669, -13.24 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -0.47 DPS) [dungeon]; Maiden's Circle (13001, -0.99 DPS) [world_drop]; Votive Ring (278519, -1.24 DPS) [raid] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+17.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Shard of the Scale (17064, +0.00 DPS) [raid]; Weakness Analyzer (272438, -1.66 DPS) [vendor]; Shard of the Splithooves (10659, -1.98 DPS) [quest] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, +0.00 DPS) [quest]; Shard of the Scale (17064, +0.00 DPS) [raid]; Weakness Analyzer (272438, +0.00 DPS) [vendor] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20220, +0.00 DPS) [rep]; High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Soulrip Staff (278229, -7.86 DPS, sim-verified) [raid] |
| off_hand | Ancient Cornerstone Grimoire (17067) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Tome of Destruction (234563, -0.07 DPS) [pvp]; Trance Stone (20582, -0.41 DPS) [world]; High Warlord's Barricade (235474, -1.59 DPS) [vendor] |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burning Totem (272433, -5.84 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 2200, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

### Band 60, raid preset (orc, 5500331220001351-055000000000000000-0530020000000000)

Set DPS (verified): 826.1. Weights run: 5.5s. Verify run: 58.5s. 2200 eligible items had no known source.

Race sweep: windshaper-skyborne 828.1 ± 0.6, orc 826.1 ± 0.6, troll 823.5 ± 0.6, tauren 817.1 ± 0.6 (dps); windshaper-skyborne beats the guide race orc by 2.1 (0.25%) ± 0.9, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.219 ± 0.008, crit=0.767 ± 0.016 per rating point (14 rating = 1%, 10.740 per %), hit=1.372 ± 0.082 per rating point (10 rating = 1%, 13.721 per %), spell_haste=10.718 ± 0.573, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.880 ± 0.001, spirit=not significant (-0.000 ± 0.000), mp5=not significant (0.013 ± 0.011)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 46.7 spell_power points (27.31 DPS) | yes | Blue Dragonscale Helm (252604, -2.37 DPS) [crafted]; Helm of the Murkwatch (278417, -3.67 DPS) [raid]; Mask of the Unforgiven (13404, -4.99 DPS) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Onyxia Tooth Pendant (18404, -0.01 DPS) [quest]; Star of Mystaria (12103, -2.98 DPS) [dungeon]; Whisperchain Amulet (278453, -3.94 DPS) [raid] |
| shoulder | Auroral Epaulets (278607) | The Barrow Deeps: Chillhowl [raid] | 44.3 spell_power points (25.90 DPS) | yes | Mantle of Malignant Ascension (279482, -3.02 DPS, sim-verified) [raid]; Pauldrons of the Hollow God (278431, -4.17 DPS) [raid]; Warlord's Mail Spaulders (231659, -5.30 DPS) [pvp] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -3.30 DPS, sim-verified) [vendor]; Eskhandar's Pelt (18204, -6.33 DPS) [raid]; Sapphiron Drape (17078, -6.72 DPS) [raid] |
| chest | Jade Inlaid Vestments (20635) | Ysondre [world] | 47.9 spell_power points (28.02 DPS) | yes | Warlord's Mail Breastplate (231662, -5.74 DPS) [vendor]; Breastplate of the Drowned Moon (278931, -6.16 DPS) [raid]; Robes of Dark Summons (280057, -12.66 DPS, sim-verified) [dungeon] |
| wrist | Vambraces of Echoing Stone (279494) | The Barrow Deeps: Amethrax [raid] | 29.4 spell_power points (17.17 DPS) | yes | Dreamsap Wristguards (278542, -0.85 DPS) [raid]; Black Bark Wristbands (20626, -2.04 DPS) [world]; Dryad's Wrist Bindings (19595, -3.28 DPS) [rep] |
| hands | Trueaim Gauntlets (13255) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Thunderwake Handguards (278510, -2.56 DPS) [raid]; General's Mail Gauntlets (231660, -3.59 DPS) [pvp]; Gloves of the Greatfather (17721, -4.89 DPS) [crafted] |
| waist | Waistband of Ala'ro (278320) | Hyjal Summit: Elder Minderel [raid] | 36.8 spell_power points (21.50 DPS) | yes | Flayed Doomguard Belt (19134, -4.74 DPS) [world]; Sash of the Windreaver (18676, -5.17 DPS) [world]; Ban'thok Sash (11662, -5.19 DPS) [dungeon] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | 52.7 spell_power points (30.79 DPS) | yes | Miststalker Leggings (278414, -0.15 DPS) [raid]; Pristine Scorpid Leggings (252606, -2.30 DPS) [crafted]; Wildweave Pants (278389, -4.63 DPS) [raid] |
| feet | Phasewalkers (278301) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; Boots of Fright (20634, +0.00 DPS) [world]; Malignant Footguards (20629, -0.97 DPS) [world] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -4.83 DPS) [vendor]; Don Julio's Band (19325, -5.61 DPS) [rep]; Naglering (11669, -21.68 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.55 DPS) [vendor]; Don Julio's Band (19325, -1.32 DPS) [rep]; Don Mauricio's Band of Domination (22433, -2.91 DPS) [dungeon] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+11.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, -2.50 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -3.30 DPS) [crafted]; Zarla's Snack Pouch (276744, -4.09 DPS) [dungeon] |
| trinket2 | Prism of Duality (278304) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, -1.60 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -2.41 DPS) [crafted]; Draconic Infused Emblem (22268, -5.57 DPS, sim-verified) [dungeon] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -3.07 DPS) [pvp]; Soulrip Staff (278229, -7.37 DPS, sim-verified) [raid]; Lord Valthalak's Staff of Command (22335, -13.12 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Thunder (228176, -12.38 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 2200, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

