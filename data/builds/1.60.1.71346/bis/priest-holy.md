# Raid BiS: Holy

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 426.2. Weights run: 34.3s. Verify run: 818.7s. 1557 eligible items had no known source.

Race sweep: human 426.0 ± 0.3, gnome 412.4 ± 0.3, night-elf 400.4 ± 0.3, dwarf 397.3 ± 0.3 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.107, intellect=1.156 ± 0.057, spirit=3.420 ± 0.079, mp5=5.941 ± 0.096, crit=0.329 ± 0.019 per rating point (14 rating = 1%, 4.612 per %), spell_haste=not significant (0.573 ± 0.393)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | 112.0 healing_power points (20.36 DPS) | yes | Field Marshal's Satin Hood (231622, +0.00 DPS) [vendor]; Lieutenant Commander's Satin Hood (227121, -0.60 DPS) [pvp]; Mooncloth Circlet (14140, -1.76 DPS) [crafted] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 73.0 healing_power points (13.28 DPS) | yes | Dragon's Eye (10829, -1.58 DPS) [dungeon]; Animated Chain Necklace (18723, -2.92 DPS) [dungeon]; Heart of the Fiend (13960, -3.06 DPS) [dungeon] |
| shoulder | Mantle of the Scarlet Crusade (22405) | Stratholme: Cannon Master Willey [dungeon] | 74.9 healing_power points (13.62 DPS) | yes | Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Mooncloth Shoulders (14139, -0.05 DPS) [crafted]; Field Marshal's Satin Mantle (231628, -1.05 DPS) [pvp] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Featherskin Cape (10843, +0.00 DPS) [world]; Soulwoven Drape (276072, +0.00 DPS) [dungeon]; Caretaker's Cape (19530, -0.25 DPS) [rep] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 147.2 healing_power points (26.76 DPS) | yes | Robes of the Exalted (13346, -2.26 DPS) [dungeon]; Truefaith Vestments (14154, -3.54 DPS) [crafted]; Field Marshal's Satin Tunic (231624, -4.00 DPS) [vendor] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wyrmthalak's Shackles (13958, +0.00 DPS) [quest]; Earthenweave Cuffs (254131, -1.79 DPS) [crafted]; Marshal's Satin Bracers (17606, -1.79 DPS) [pvp] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | 98.3 healing_power points (17.87 DPS) | yes | Hands of the Exalted Herald (12554, -2.04 DPS) [dungeon]; Devout Gloves (16692, -2.47 DPS) [dungeon]; Swarmtender's Gloves (275607, -2.52 DPS) [crafted] |
| waist | Virtuous Belt (226948) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Penitent's Cinch (272394, +0.00 DPS) [vendor]; Wisdom of the Timbermaw (19047, -1.82 DPS) [crafted]; Marshal's Satin Sash (17609, -1.83 DPS) [pvp] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | 120.0 healing_power points (21.82 DPS) | yes | Marshal's Satin Legguards (231626, -1.08 DPS) [vendor]; Wolfshear Leggings (13206, -1.55 DPS) [dungeon]; Rainstrider Leggings (11123, -2.38 DPS) [quest] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 84.6 healing_power points (15.39 DPS) | yes | Devout Sandals (16691, -0.72 DPS) [dungeon]; Faith Healer's Boots (22247, -1.04 DPS) [dungeon]; Mistwalker Boots (10629, -2.56 DPS) [dungeon] |
| finger1 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -0.23 DPS) [vendor]; The Postmaster's Seal (13392, -0.39 DPS) [dungeon]; Band of the Hierophant (13096, -1.90 DPS) [world_drop] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -0.23 DPS) [vendor]; The Postmaster's Seal (13392, -0.38 DPS) [dungeon]; Band of the Hierophant (13096, -1.90 DPS) [world_drop] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, -0.62 DPS) [dungeon]; Shard of the Splithooves (10659, -0.98 DPS) [quest]; Evonice's Landin' Pilla (18951, -1.24 DPS) [quest] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, -1.80 DPS) [dungeon]; Shard of the Splithooves (10659, -2.16 DPS) [quest]; Evonice's Landin' Pilla (18951, -2.42 DPS) [quest] |
| main_hand | Redemption (22406) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Warhammer (23454, +0.00 DPS) [vendor]; Staff of Metanoia (22394, -2.86 DPS) [dungeon]; Glowing Brightwood Staff (812, -5.28 DPS) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Eternal Light (22254) | Blackrock Depths: Watchman Doomgrip [dungeon] | 27.8 healing_power points (5.06 DPS) | yes | Cairnstone Sliver (9654, -0.90 DPS) [quest]; Jaina's Firestarter (13064, -1.93 DPS) [world_drop]; Oblivion's Touch (18761, -1.95 DPS) [dungeon] |

No-known-source sample (15 of 1557, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (human, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 895.7. Weights run: 19.5s. Verify run: 403.1s. 1557 eligible items had no known source.

Race sweep: human 895.4 ± 0.5, gnome 882.3 ± 0.5, night-elf 867.3 ± 0.5, dwarf 864.0 ± 0.5 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.650, intellect=1.138 ± 0.096, spirit=1.426 ± 0.096, mp5=3.165 ± 0.104, crit=0.734 ± 0.088 per rating point (14 rating = 1%, 10.271 per %), spell_haste=not significant (-0.118 ± 1.681)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | 85.4 healing_power points (30.29 DPS) | yes | Field Marshal's Satin Hood (231622, +0.00 DPS) [vendor]; Lieutenant Commander's Satin Hood (227121, -1.77 DPS) [pvp]; Field Marshal's Headdress (17602, -2.80 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 52.7 healing_power points (18.70 DPS) | yes | Animated Chain Necklace (18723, -3.46 DPS) [dungeon]; Amulet of the Redeemed (22327, -5.30 DPS) [dungeon]; Tooth of Gnarr (13141, -5.58 DPS) [dungeon] |
| shoulder | Mooncloth Shoulders (14139) | Tailoring [crafted] | 52.7 healing_power points (18.68 DPS) | yes | Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Field Marshal's Satin Mantle (231628, +0.00 DPS) [pvp]; Mantle of Lost Hope (22234, -0.53 DPS) [dungeon] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Caretaker's Cape (19530, -2.22 DPS) [rep]; Soulwoven Drape (276072, -2.32 DPS) [dungeon]; Gracious Cape (18743, -3.44 DPS) [dungeon] |
| chest | Truefaith Vestments (14154) | Tailoring [crafted] | 95.8 healing_power points (33.96 DPS) | yes | Field Marshal's Satin Tunic (231624, +0.00 DPS) [vendor]; Embrace of the Wind Serpent (12462, -3.07 DPS) [world]; Virtuous Robe (226945, -3.17 DPS) [quest] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | 43.9 healing_power points (15.57 DPS) | yes | Wyrmthalak's Shackles (13958, -0.90 DPS) [quest]; Dryad's Wrist Bindings (19595, -1.01 DPS) [rep]; Earthenweave Cuffs (254131, -2.72 DPS) [crafted] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of the Exalted Herald (12554, +0.00 DPS) [dungeon]; Marshal's Satin Handwraps (231623, -1.20 DPS) [vendor]; Theramore Handwraps (271945, -2.64 DPS) [rep] |
| waist | Virtuous Belt (226948) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wisdom of the Timbermaw (19047, +0.00 DPS) [crafted]; Penitent's Cinch (272394, -0.36 DPS) [vendor]; Marshal's Satin Sash (17609, -3.78 DPS) [pvp] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | 73.9 healing_power points (26.19 DPS) | yes | Knight-Captain's Satin Legguards (227125, +0.00 DPS) [pvp]; Marshal's Satin Legguards (231626, +0.00 DPS) [vendor]; Senior Designer's Pantaloons (11841, -1.15 DPS) [dungeon] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 58.5 healing_power points (20.73 DPS) | yes | Marshal's Satin Walkers (231627, +0.00 DPS) [vendor]; Faith Healer's Boots (22247, -1.31 DPS) [dungeon]; Devout Sandals (16691, -4.20 DPS) [dungeon] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -1.61 DPS) [dungeon]; Blessed Band of Light (272407, -1.81 DPS) [vendor]; Band of the Damned (276073, -4.06 DPS) [dungeon] |
| finger2 | Fordring's Seal (16058) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -0.30 DPS) [dungeon]; Blessed Band of Light (272407, -0.50 DPS) [vendor]; Band of the Damned (276073, -2.75 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Serenity Field (272439, -1.53 DPS) [vendor]; Shard of the Splithooves (10659, -2.24 DPS) [quest]; Weakness Analyzer (272438, -2.60 DPS) [vendor] |
| trinket2 | Dormant Heart of the Mountain (249473) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, +0.00 DPS) [quest]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Redemption (22406, -3.46 DPS) [dungeon]; Staff of Metanoia (22394, -4.40 DPS) [dungeon]; Argent Crusader (13249, -4.41 DPS) [quest] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Eternal Light (22254) | Blackrock Depths: Watchman Doomgrip [dungeon] | 22.2 healing_power points (7.86 DPS) | yes | Oblivion's Touch (18761, -1.84 DPS) [dungeon]; Brilliant Wand (249385, -1.84 DPS) [crafted]; Bonecreeper Stylus (13938, -1.94 DPS) [dungeon] |

No-known-source sample (15 of 1557, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

## Horde

### Band 60 (undead, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 436.4. Weights run: 34.3s. Verify run: 807.3s. 1552 eligible items had no known source.

Race sweep: undead 436.4 ± 0.3, troll 397.7 ± 0.3 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.107, intellect=1.156 ± 0.057, spirit=3.420 ± 0.079, mp5=5.941 ± 0.096, crit=0.329 ± 0.019 per rating point (14 rating = 1%, 4.612 per %), spell_haste=not significant (0.573 ± 0.393)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | 112.0 healing_power points (20.36 DPS) | yes | Warlord's Satin Hood (231635, +0.00 DPS) [vendor]; Champion's Satin Hood (227118, -0.60 DPS) [pvp]; Mooncloth Circlet (14140, -3.25 DPS, sim-verified) [crafted] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 73.0 healing_power points (13.28 DPS) | yes | Animated Chain Necklace (18723, -2.92 DPS) [dungeon]; Heart of the Fiend (13960, -3.06 DPS) [dungeon]; Dragon's Eye (10829, -4.13 DPS, sim-verified) [dungeon] |
| shoulder | Mantle of the Scarlet Crusade (22405) | Stratholme: Cannon Master Willey [dungeon] | 74.9 healing_power points (13.62 DPS) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Mooncloth Shoulders (14139, -0.05 DPS) [crafted]; Warlord's Satin Mantle (231631, -1.05 DPS) [pvp] |
| back | Soulwoven Drape (276072) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Featherskin Cape (10843, -0.65 DPS, sim-verified) [world]; Drape of Recovery (272413, -1.14 DPS) [vendor]; Battle Healer's Cloak (19526, -1.40 DPS) [rep] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 147.2 healing_power points (26.76 DPS) | yes | Robes of the Exalted (13346, -2.67 DPS, sim-verified) [dungeon]; Truefaith Vestments (14154, -3.54 DPS) [crafted]; Warlord's Satin Tunic (231632, -4.00 DPS) [vendor] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | sim-verified (+10.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Earthenweave Cuffs (254131, -1.79 DPS) [crafted]; General's Satin Bracers (17619, -1.79 DPS) [pvp]; Wyrmthalak's Shackles (13958, -10.55 DPS, sim-verified) [quest] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | 98.3 healing_power points (17.87 DPS) | yes | Hands of the Exalted Herald (12554, -1.83 DPS, sim-verified) [dungeon]; Devout Gloves (16692, -2.47 DPS) [dungeon]; Swarmtender's Gloves (275607, -2.52 DPS) [crafted] |
| waist | Virtuous Belt (226948) | Just Compensation [quest] | sim-verified (+10.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Wisdom of the Timbermaw (19047, -1.82 DPS) [crafted]; General's Satin Cinch (17621, -1.83 DPS) [pvp]; Penitent's Cinch (272394, -10.36 DPS, sim-verified) [vendor] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | 120.0 healing_power points (21.82 DPS) | yes | General's Satin Legguards (231634, -1.08 DPS) [vendor]; Rainstrider Leggings (11123, -2.38 DPS) [quest]; Wolfshear Leggings (13206, -2.77 DPS, sim-verified) [dungeon] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 84.6 healing_power points (15.39 DPS) | yes | Faith Healer's Boots (22247, -1.04 DPS) [dungeon]; Devout Sandals (16691, -1.31 DPS, sim-verified) [dungeon]; Mistwalker Boots (10629, -2.56 DPS) [dungeon] |
| finger1 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -0.23 DPS) [vendor]; The Postmaster's Seal (13392, -0.39 DPS) [dungeon]; Naglering (11669, -18.75 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Postmaster's Seal (13392, -0.38 DPS) [dungeon]; Blessed Band of Light (272407, -0.93 DPS, sim-verified) [vendor]; Royal Seal of Alexis (18022, -1.86 DPS) [quest] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, -1.80 DPS) [dungeon]; Evonice's Landin' Pilla (18951, -2.42 DPS) [quest]; Shard of the Splithooves (10659, -18.94 DPS, sim-verified) [quest] |
| trinket2 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+1.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Lucky Shovelnose Tuft (280060, -0.62 DPS) [dungeon]; Evonice's Landin' Pilla (18951, -1.24 DPS) [quest]; Shard of the Splithooves (10659, -1.34 DPS, sim-verified) [quest] |
| main_hand | Redemption (22406) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Mace (23464, +0.00 DPS) [vendor]; Glowing Brightwood Staff (812, -5.28 DPS) [world_drop]; Staff of Metanoia (22394, -10.53 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Eternal Light (22254) | Blackrock Depths: Watchman Doomgrip [dungeon] | 27.8 healing_power points (5.06 DPS) | yes | Jaina's Firestarter (13064, -1.93 DPS) [world_drop]; Oblivion's Touch (18761, -1.95 DPS) [dungeon]; Chillnail Splinter (10704, -2.90 DPS, sim-verified) [quest] |

No-known-source sample (15 of 1552, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 60, raid preset (undead, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 908.4. Weights run: 19.5s. Verify run: 388.6s. 1552 eligible items had no known source.

Race sweep: undead 908.9 ± 0.5, troll 863.3 ± 0.5 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.650, intellect=1.138 ± 0.096, spirit=1.426 ± 0.096, mp5=3.165 ± 0.104, crit=0.734 ± 0.088 per rating point (14 rating = 1%, 10.271 per %), spell_haste=not significant (-0.118 ± 1.681)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | 85.4 healing_power points (30.29 DPS) | yes | Warlord's Satin Hood (231635, +0.00 DPS) [vendor]; Champion's Satin Hood (227118, -1.77 DPS) [pvp]; Warlord's Satin Cowl (17623, -2.80 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 52.7 healing_power points (18.70 DPS) | yes | Animated Chain Necklace (18723, -3.46 DPS) [dungeon]; Amulet of the Redeemed (22327, -5.30 DPS) [dungeon]; Tooth of Gnarr (13141, -5.58 DPS) [dungeon] |
| shoulder | Mooncloth Shoulders (14139) | Tailoring [crafted] | 52.7 healing_power points (18.68 DPS) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Warlord's Satin Mantle (231631, +0.00 DPS) [pvp]; Mantle of Lost Hope (22234, -0.53 DPS) [dungeon] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battle Healer's Cloak (19526, -2.22 DPS) [rep]; Soulwoven Drape (276072, -2.32 DPS) [dungeon]; Gracious Cape (18743, -3.44 DPS) [dungeon] |
| chest | Truefaith Vestments (14154) | Tailoring [crafted] | 95.8 healing_power points (33.96 DPS) | yes | Warlord's Satin Tunic (231632, +0.00 DPS) [vendor]; Embrace of the Wind Serpent (12462, -3.07 DPS) [world]; Virtuous Robe (226945, -3.17 DPS) [quest] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | 43.9 healing_power points (15.57 DPS) | yes | Wyrmthalak's Shackles (13958, -0.90 DPS) [quest]; Dryad's Wrist Bindings (19595, -1.01 DPS) [rep]; Earthenweave Cuffs (254131, -2.72 DPS) [crafted] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of the Exalted Herald (12554, +0.00 DPS) [dungeon]; General's Satin Handwraps (231633, -1.20 DPS) [vendor]; Raider Handwraps (272097, -2.64 DPS) [vendor] |
| waist | Virtuous Belt (226948) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wisdom of the Timbermaw (19047, +0.00 DPS) [crafted]; Penitent's Cinch (272394, -0.36 DPS) [vendor]; General's Satin Cinch (17621, -3.78 DPS) [pvp] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | 73.9 healing_power points (26.19 DPS) | yes | Legionnaire's Satin Legguards (227123, +0.00 DPS) [pvp]; General's Satin Legguards (231634, +0.00 DPS) [vendor]; Senior Designer's Pantaloons (11841, -1.15 DPS) [dungeon] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 58.5 healing_power points (20.73 DPS) | yes | General's Satin Walkers (231630, +0.00 DPS) [vendor]; Faith Healer's Boots (22247, -1.31 DPS) [dungeon]; Devout Sandals (16691, -4.20 DPS) [dungeon] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -1.61 DPS) [dungeon]; Blessed Band of Light (272407, -1.81 DPS) [vendor]; Band of the Damned (276073, -4.06 DPS) [dungeon] |
| finger2 | Fordring's Seal (16058) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -0.30 DPS) [dungeon]; Blessed Band of Light (272407, -0.50 DPS) [vendor]; Band of the Damned (276073, -2.75 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Serenity Field (272439, -1.53 DPS) [vendor]; Shard of the Splithooves (10659, -2.24 DPS) [quest]; Weakness Analyzer (272438, -2.60 DPS) [vendor] |
| trinket2 | Dormant Heart of the Mountain (249473) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, +0.00 DPS) [quest]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Redemption (22406, -3.46 DPS) [dungeon]; Staff of Metanoia (22394, -4.40 DPS) [dungeon]; Argent Crusader (13249, -4.41 DPS) [quest] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Eternal Light (22254) | Blackrock Depths: Watchman Doomgrip [dungeon] | 22.2 healing_power points (7.86 DPS) | yes | Oblivion's Touch (18761, -1.84 DPS) [dungeon]; Brilliant Wand (249385, -1.84 DPS) [crafted]; Bonecreeper Stylus (13938, -1.94 DPS) [dungeon] |

No-known-source sample (15 of 1552, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

