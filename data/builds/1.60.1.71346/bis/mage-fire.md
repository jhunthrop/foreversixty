# Raid BiS: Fire

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 050105200100000000-55500201230133031-003000000000000000)

Set DPS (verified): 420.7. Weights run: 4.7s. Verify run: 37.4s. 1381 eligible items had no known source.

Race sweep: human 420.7 ± 0.7, gnome 419.0 ± 0.7, high-order-skyborne 409.0 ± 0.7 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=1.355 ± 0.057, crit=0.720 ± 0.052 per rating point (14 rating = 1%, 10.077 per %), hit=1.102 ± 0.092 per rating point (10 rating = 1%, 11.017 per %), spell_haste=not significant (2.205 ± 1.120), spell_penetration=not significant (0.000 ± 0.000), fire_power=0.854 ± 0.002, spirit=not significant (0.304 ± 0.371), mp5=not significant (1.119 ± 0.532)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Netherwind Crown (16914) | Onyxia's Lair: Onyxia [raid] | 73.8 spell_power points (28.96 DPS) | yes | Field Marshal's Coronet (231604, -2.31 DPS) [pvp]; Tempestwing Circlet (278280, -5.15 DPS) [raid]; Sorcerer's Crown (226935, -8.21 DPS, sim-verified) [quest] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nacreous Shell Necklace (22403, -1.01 DPS) [dungeon]; Beads of Ogre Mojo (22149, -1.64 DPS) [quest]; Lady Maye's Pendant (14558, -3.32 DPS, sim-verified) [world_drop] |
| shoulder | Manaflare Mantle (273906) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mantle of the Timbermaw (19050, +0.00 DPS) [crafted]; Field Marshal's Silk Spaulders (231602, +0.00 DPS) [pvp]; Theramore Shoulderpads (271953, -6.66 DPS, sim-verified) [rep] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sapphiron Drape (17078, -3.03 DPS) [raid]; Arcanoweave Cloak (272411, -4.27 DPS, sim-verified) [vendor]; Shroud of the Exile (15421, -6.27 DPS) [quest] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Vestments (231603, +0.00 DPS) [pvp]; Knight-Captain's Silk Tunic (227108, -4.20 DPS) [pvp]; Jade Inlaid Vestments (20635, -5.45 DPS, sim-verified) [world] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 35.0 spell_power points (13.72 DPS) | yes | Moonwake Bands (278210, -1.09 DPS) [raid]; Black Bark Wristbands (20626, -1.31 DPS) [world]; Blacklight Bracer (19135, -1.90 DPS) [world] |
| hands | Manaflare Gloves (273905) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sorcerer's Gloves (226942, +0.00 DPS) [quest]; Marshal's Silk Gloves (16440, -0.06 DPS) [vendor]; Gloves of Delusional Power (20618, -9.02 DPS, sim-verified) [world] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Magician's Cord (272393, +0.00 DPS) [vendor]; Clutch of Andros (13956, -2.14 DPS) [dungeon]; Ban'thok Sash (11662, -2.22 DPS) [dungeon] |
| legs | Wildweave Pants (278389) | Hyjal Summit: Tracker Stillwind [raid] | 68.2 spell_power points (26.75 DPS) | yes | Marshal's Silk Leggings (231605, +0.00 DPS) [pvp]; Sentinel's Silk Leggings (237815, -0.97 DPS) [vendor] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 51.1 spell_power points (20.06 DPS) | yes | Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Manaflare Boots (273907, -4.41 DPS) [crafted]; Mendicant's Slippers (20631, -6.71 DPS, sim-verified) [world] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragonslayer's Signet (18403, -3.23 DPS) [quest]; Band of the Damned (276073, -3.33 DPS) [dungeon]; Naglering (11669, -17.65 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -2.85 DPS) [dungeon]; Seal of Rivendare (13345, -3.12 DPS) [dungeon]; Dragonslayer's Signet (18403, -5.93 DPS, sim-verified) [quest] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Prism of Duality (278304, +0.00 DPS) [raid]; Eye of the Beast (13968, -9.13 DPS, sim-verified) [quest] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Prism of Duality (278304, +0.00 DPS) [raid]; Shard of the Scale (17064, -3.77 DPS, sim-verified) [raid] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-verified (+3.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Ironbark Staff (20069, +0.00 DPS) [rep]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Soulrip Staff (278229, -3.85 DPS, sim-verified) [raid] |
| off_hand | Ancient Cornerstone Grimoire (17067) | Onyxia's Lair: Onyxia [raid] | 41.1 spell_power points (16.12 DPS) | yes | Grand Marshal's Tome of Power (234589, +0.00 DPS) [pvp]; Trance Stone (20582, -1.11 DPS) [world]; Grand Marshal's Tome of Restoration (234590, -2.80 DPS) [pvp] |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cold Snap (19130, -2.38 DPS) [world]; Sorrow's Reflection (278667, -4.05 DPS) [raid]; Torch of Light (279246, -5.07 DPS) [crafted] |

No-known-source sample (15 of 1381, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (human, 050105200100000000-55500201230133031-003000000000000000)

Set DPS (verified): 837.2. Weights run: 5.2s. Verify run: 38.6s. 1381 eligible items had no known source.

Race sweep: gnome 839.5 ± 0.8, human 837.2 ± 0.8, high-order-skyborne 818.1 ± 0.8 (dps); gnome beats the guide race human by 2.3 (0.27%) ± 1.2, beyond error.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.595 ± 0.043, crit=0.883 ± 0.060 per rating point (14 rating = 1%, 12.361 per %), hit=1.586 ± 0.118 per rating point (10 rating = 1%, 15.862 per %), spell_haste=-6.132 ± 1.385, spell_penetration=not significant (0.000 ± 0.000), fire_power=0.864 ± 0.002, spirit=not significant (0.102 ± 0.248), mp5=not significant (-0.037 ± 0.376)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 50.2 spell_power points (28.64 DPS) | yes | Field Marshal's Coronet (231604, +0.00 DPS) [pvp]; Netherwind Crown (16914, -1.14 DPS) [raid]; Sorcerer's Crown (226935, -4.48 DPS, sim-verified) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Onyxia Tooth Pendant (18404, -0.80 DPS) [quest]; Star of Mystaria (12103, -2.35 DPS) [dungeon]; Lady Maye's Pendant (14558, -4.18 DPS) [world_drop] |
| shoulder | Manaflare Mantle (273906) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Spaulders (231602, +0.00 DPS) [pvp]; Lieutenant Commander's Silk Mantle (227102, -0.06 DPS) [pvp]; Mantle of the Timbermaw (19050, -9.58 DPS, sim-verified) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -2.73 DPS) [vendor]; Sapphiron Drape (17078, -7.23 DPS) [raid]; Eskhandar's Pelt (18204, -7.52 DPS) [raid] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Vestments (231603, -1.95 DPS) [pvp]; Jade Inlaid Vestments (20635, -4.68 DPS, sim-verified) [world]; Robes of Dark Summons (280057, -5.68 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -3.02 DPS) [raid]; Blacklight Bracer (19135, -3.74 DPS) [world] |
| hands | Manaflare Gloves (273905) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sorcerer's Gauntlets (226930, +0.00 DPS) [quest]; Sorcerer's Gloves (226942, +0.00 DPS) [quest]; Gloves of Spell Mastery (14146, -6.07 DPS, sim-verified) [crafted] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 33.8 spell_power points (19.29 DPS) | yes | Magician's Cord (272393, -0.30 DPS) [vendor]; Webwoven Sash (278659, -1.42 DPS) [raid]; Highlander's Cloth Girdle (20047, -2.21 DPS) [rep] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 62.7 spell_power points (35.76 DPS) | yes | Marshal's Silk Leggings (231605, -4.22 DPS) [pvp]; Knight-Captain's Silk Legguards (227109, -10.66 DPS) [pvp]; Wildweave Pants (278389, -12.86 DPS, sim-verified) [raid] |
| feet | Manaflare Boots (273907) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Kayser's Boots of Precision (22231, -0.56 DPS) [dungeon] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -5.17 DPS) [dungeon]; Don Julio's Band (19325, -5.54 DPS) [rep]; Naglering (11669, -26.31 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -2.47 DPS) [dungeon]; Don Julio's Band (19325, -2.84 DPS) [rep]; Dragonslayer's Signet (18403, -4.16 DPS) [quest] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-verified (+8.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Frozen Heart of the Mountain (249469, -0.91 DPS) [crafted]; Fire Ruby (20036, -2.15 DPS) [quest] |
| trinket2 | Prism of Duality (278304) | Hyjal Summit: Anara Chillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, -0.59 DPS) [vendor]; Frozen Heart of the Mountain (249469, -2.72 DPS) [crafted]; Fire Ruby (20036, -3.96 DPS) [quest] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -1.28 DPS) [pvp]; Soulrip Staff (278229, -7.92 DPS, sim-verified) [raid]; Elemental Mage Staff (944, -11.27 DPS) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -1.94 DPS) [dungeon]; Sorrow's Reflection (278667, -2.27 DPS) [raid]; Oblivion's Touch (18761, -2.40 DPS) [dungeon] |

No-known-source sample (15 of 1381, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 60 (undead, 050105200100000000-55500201230133031-003000000000000000)

Set DPS (verified): 419.9. Weights run: 4.7s. Verify run: 36.1s. 1375 eligible items had no known source.

Race sweep: undead 419.9 ± 0.7, orc 413.5 ± 0.7, troll 411.1 ± 0.7 (dps); the guide race undead is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.677 ± 0.050, crit=0.422 ± 0.035 per rating point (14 rating = 1%, 5.913 per %), hit=1.132 ± 0.073 per rating point (10 rating = 1%, 11.319 per %), spell_haste=not significant (-3.010 ± 0.971), spell_penetration=not significant (0.000 ± 0.000), fire_power=0.836 ± 0.003, spirit=not significant (1.429 ± 0.628), mp5=not significant (1.165 ± 0.657)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Netherwind Crown (16914) | Onyxia's Lair: Onyxia [raid] | 64.3 spell_power points (14.97 DPS) | yes | Spellweaver's Turban (22267, -0.32 DPS) [dungeon]; Headdress of Enduring Faith (278318, -0.62 DPS) [raid]; Warlord's Silk Cowl (231601, -1.23 DPS) [pvp] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Star of Mystaria (12103, -0.70 DPS) [dungeon]; Nacreous Shell Necklace (22403, -1.57 DPS) [dungeon]; Dragon's Eye (10829, -1.64 DPS) [dungeon] |
| shoulder | Manaflare Mantle (273906) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Nathrezim (18720, +0.00 DPS) [dungeon]; Warlord's Silk Amice (231594, +0.00 DPS) [pvp]; Shoulders of the First Priestess (279487, +0.00 DPS) [raid] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of Vitality (278317, -0.11 DPS) [raid]; Arcanoweave Cloak (272411, -1.05 DPS) [vendor]; Shroud of the Exile (15421, -1.97 DPS) [quest] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Embrace of the Wind Serpent (12462, +0.00 DPS) [world]; Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Warlord's Silk Raiment (231596, +0.00 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Moonwake Bands (278210, +0.00 DPS) [raid]; Black Bark Wristbands (20626, -0.93 DPS) [world]; Shackles of Lost Sisters (278505, -1.13 DPS) [raid] |
| hands | Manaflare Gloves (273905) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sorcerer's Gloves (226942, +0.00 DPS) [quest]; Sorcerer's Gauntlets (226930, -0.30 DPS) [quest]; Gloves of Delusional Power (20618, -0.77 DPS) [world] |
| waist | Webwoven Sash (278659) | The Barrow Deeps: Khalith the Dreadspinner [raid] | 58.6 spell_power points (13.65 DPS) | yes | Belt of Restorative Gales (278272, -2.36 DPS) [raid]; Stagspeaker Sash (279491, -2.44 DPS) [raid]; General's Silk Sash (16537, -5.03 DPS) [pvp] |
| legs | Wildweave Pants (278389) | Hyjal Summit: Tracker Stillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Magister's Leggings (16687, +0.00 DPS) [dungeon]; General's Silk Trousers (231595, +0.00 DPS) [pvp]; Dreadspun Legwraps (278934, +0.00 DPS) [raid] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 44.6 spell_power points (10.39 DPS) | yes | General's Silk Boots (231597, +0.00 DPS) [pvp]; Wolfrunner Shoes (13101, -1.96 DPS) [world_drop]; Mooncloth Boots (15802, -1.99 DPS) [crafted] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Postmaster's Seal (13392, +0.00 DPS) [dungeon]; Votive Ring (278519, +0.00 DPS) [raid]; Maiden's Circle (13001, -0.15 DPS) [world_drop] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, +0.00 DPS) [world_drop]; The Postmaster's Seal (13392, +0.00 DPS) [dungeon]; Votive Ring (278519, +0.00 DPS) [raid] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, -0.20 DPS) [world_drop]; Lucky Shovelnose Tuft (280060, -0.53 DPS) [dungeon]; Evonice's Landin' Pilla (18951, -0.87 DPS) [quest] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Headmaster's Charge (13937, +0.00 DPS) [dungeon]; Soulrip Staff (278229, +0.00 DPS) [raid]; Staff of Sorrow (280082, +0.00 DPS) [dungeon] |
| off_hand | Ancient Cornerstone Grimoire (17067) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trance Stone (20582, +0.00 DPS) [world]; High Warlord's Tome of Destruction (234563, -1.32 DPS) [pvp]; Tome of Fiery Arcana (19311, -1.99 DPS) [rep] |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Torch of Light (279246, +0.00 DPS) [crafted]; Cold Snap (19130, -1.26 DPS) [world]; Sorrow's Reflection (278667, -1.78 DPS) [raid] |

No-known-source sample (15 of 1375, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

### Band 60, raid preset (undead, 050105200100000000-55500201230133031-003000000000000000)

Set DPS (verified): 831.2. Weights run: 5.2s. Verify run: 36.9s. 1375 eligible items had no known source.

Race sweep: undead 831.2 ± 0.8, orc 828.6 ± 0.8, troll 822.2 ± 0.8 (dps); the guide race undead is best.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.696 ± 0.047, crit=0.579 ± 0.044 per rating point (14 rating = 1%, 8.111 per %), hit=1.220 ± 0.086 per rating point (10 rating = 1%, 12.205 per %), spell_haste=-4.974 ± 1.043, spell_penetration=not significant (0.000 ± 0.000), fire_power=0.857 ± 0.002, spirit=not significant (0.342 ± 0.330), mp5=not significant (0.766 ± 0.488)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Netherwind Crown (16914, +0.00 DPS) [raid]; Warlord's Silk Cowl (231601, +0.00 DPS) [pvp]; Eye of Flame (3075, -1.17 DPS) [world_drop] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Star of Mystaria (12103, -1.76 DPS) [dungeon]; Jeweled Amulet of Cainwyn (1443, -2.33 DPS) [world_drop]; Lady Maye's Pendant (14558, -7.75 DPS, sim-verified) [world_drop] |
| shoulder | Manaflare Mantle (273906) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Silk Amice (231594, +0.00 DPS) [pvp]; Champion's Silk Mantle (227104, -0.10 DPS) [pvp]; Mantle of the Timbermaw (19050, -6.16 DPS, sim-verified) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -2.23 DPS) [vendor]; Sapphiron Drape (17078, -5.15 DPS) [raid]; Crystalline Threaded Cape (20697, -7.53 DPS) [world] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Silk Raiment (231596, -0.71 DPS) [pvp]; Jade Inlaid Vestments (20635, -3.83 DPS, sim-verified) [world]; Robes of Dark Summons (280057, -6.52 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 30.0 spell_power points (14.47 DPS) | yes | Black Bark Wristbands (20626, -0.39 DPS) [world]; Moonwake Bands (278210, -1.88 DPS) [raid]; Blacklight Bracer (19135, -4.86 DPS) [world] |
| hands | Manaflare Gloves (273905) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sorcerer's Gloves (226942, +0.00 DPS) [quest]; General's Silk Handguards (16540, -0.04 DPS) [vendor]; Gloves of Delusional Power (20618, -9.16 DPS, sim-verified) [world] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 35.7 spell_power points (17.24 DPS) | yes | Belt of Restorative Gales (278272, -1.05 DPS) [raid]; Webwoven Sash (278659, -1.11 DPS) [raid]; Ban'thok Sash (11662, -2.19 DPS) [dungeon] |
| legs | Wildweave Pants (278389) | Hyjal Summit: Tracker Stillwind [raid] | 54.2 spell_power points (26.18 DPS) | yes | General's Silk Trousers (231595, +0.00 DPS) [pvp]; Legionnaire's Silk Legguards (227107, -5.58 DPS) [pvp]; Outrider's Silk Leggings (22747, -11.78 DPS, sim-verified) [rep] |
| feet | Manaflare Boots (273907) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; General's Silk Boots (231597, +0.00 DPS) [pvp]; Dragonrider Boots (18102, -1.70 DPS) [dungeon] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -4.39 DPS) [dungeon]; Maiden's Circle (13001, -4.52 DPS) [world_drop]; Naglering (11669, -18.75 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -2.01 DPS, sim-verified) [dungeon]; Maiden's Circle (13001, -2.91 DPS) [world_drop]; Band of the Damned (276073, -3.01 DPS) [dungeon] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (+10.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Fire Ruby (20036, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackhand's Breadth (13965, +0.00 DPS) [quest]; Prism of Duality (278304, -1.62 DPS) [raid]; Smolderweb's Eye (13213, -2.80 DPS) [dungeon] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -0.69 DPS) [pvp]; Soulrip Staff (278229, -4.43 DPS, sim-verified) [raid]; Elemental Mage Staff (944, -5.26 DPS) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -1.72 DPS) [dungeon]; Oblivion's Touch (18761, -2.02 DPS) [dungeon]; Brilliant Wand (249385, -2.03 DPS) [crafted] |

No-known-source sample (15 of 1375, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

