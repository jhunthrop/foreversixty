# Raid BiS: Discipline

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 005005031330011430-33505003030000000-00000000000000000)

Set DPS (verified): 301.0. Weights run: 27.7s. Verify run: 669.0s. 1557 eligible items had no known source.

Race sweep: human 301.1 ± 0.2, gnome 297.1 ± 0.2, night-elf 285.6 ± 0.2, dwarf 283.2 ± 0.2 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.111, intellect=2.138 ± 0.069, spirit=2.706 ± 0.050, mp5=5.192 ± 0.079, crit=0.506 ± 0.025 per rating point (14 rating = 1%, 7.090 per %), spell_haste=not significant (-2.397 ± 1.017)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | 119.7 healing_power points (11.66 DPS) | yes | Field Marshal's Satin Hood (231622, +0.00 DPS) [vendor]; Lieutenant Commander's Satin Hood (227121, -0.33 DPS) [pvp]; Field Marshal's Headdress (17602, -0.59 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 83.5 healing_power points (8.14 DPS) | yes | Amulet of the Redeemed (22327, -2.49 DPS) [dungeon]; Tooth of Gnarr (13141, -2.87 DPS) [dungeon]; Dragon's Eye (10829, -2.92 DPS) [dungeon] |
| shoulder | Mantle of the Scarlet Crusade (22405) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Devout Mantle (16695, +0.00 DPS) [dungeon]; Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Field Marshal's Satin Mantle (231628, +0.00 DPS) [pvp] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, +0.00 DPS) [quest]; Gracious Cape (18743, +0.00 DPS) [dungeon]; Soulwoven Drape (276072, +0.00 DPS) [dungeon] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 135.5 healing_power points (13.21 DPS) | yes | Field Marshal's Satin Tunic (231624, +0.00 DPS) [vendor]; Robes of the Exalted (13346, -1.05 DPS) [dungeon]; Mooncloth Vest (14138, -1.50 DPS) [crafted] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | 67.0 healing_power points (6.53 DPS) | yes | Marshal's Satin Bracers (17606, +0.00 DPS) [pvp]; Wyrmthalak's Shackles (13958, -0.63 DPS) [quest]; Dryad's Wrist Bindings (19595, -0.87 DPS) [rep] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | 96.2 healing_power points (9.37 DPS) | yes | Hands of the Exalted Herald (12554, -0.48 DPS) [dungeon]; Devout Gloves (16692, -1.35 DPS) [dungeon]; Theramore Handwraps (271945, -1.41 DPS) [rep] |
| waist | Virtuous Belt (226948) | Just Compensation [quest] | 90.6 healing_power points (8.83 DPS) | yes | Marshal's Satin Sash (17609, -0.09 DPS) [pvp]; Penitent's Cinch (272394, -0.26 DPS) [vendor]; Wisdom of the Timbermaw (19047, -0.52 DPS) [crafted] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | 118.3 healing_power points (11.53 DPS) | yes | Marshal's Satin Legguards (231626, +0.00 DPS) [vendor]; Knight-Captain's Satin Legguards (227125, -0.81 DPS) [pvp]; Senior Designer's Pantaloons (11841, -1.72 DPS) [dungeon] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 89.1 healing_power points (8.68 DPS) | yes | Marshal's Satin Walkers (231627, -0.65 DPS) [vendor]; Faith Healer's Boots (22247, -0.68 DPS) [dungeon]; Devout Sandals (16691, -1.05 DPS) [dungeon] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -0.73 DPS) [dungeon]; Blessed Band of Light (272407, -0.93 DPS) [vendor]; The Postmaster's Seal (13392, -1.01 DPS) [dungeon] |
| finger2 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -0.04 DPS) [dungeon]; Blessed Band of Light (272407, -0.24 DPS) [vendor]; The Postmaster's Seal (13392, -0.32 DPS) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, -0.13 DPS) [quest]; Lucky Shovelnose Tuft (280060, -0.26 DPS) [dungeon]; Evonice's Landin' Pilla (18951, -0.53 DPS) [quest] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, -1.01 DPS) [quest]; Lucky Shovelnose Tuft (280060, -1.15 DPS) [dungeon]; Evonice's Landin' Pilla (18951, -1.41 DPS) [quest] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Warhammer (23454, +0.00 DPS) [vendor]; Staff of Metanoia (22394, -0.95 DPS) [dungeon]; Argent Crusader (13249, -0.99 DPS) [quest] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Eternal Light (22254) | Blackrock Depths: Watchman Doomgrip [dungeon] | 32.2 healing_power points (3.14 DPS) | yes | Cairnstone Sliver (9654, -0.78 DPS) [quest]; Oblivion's Touch (18761, -0.80 DPS) [dungeon]; Brilliant Wand (249385, -0.80 DPS) [crafted] |

No-known-source sample (15 of 1557, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (human, 005005031330011430-33505003030000000-00000000000000000)

Set DPS (verified): 633.8. Weights run: 18.0s. Verify run: 362.7s. 1557 eligible items had no known source.

Race sweep: gnome 633.4 ± 0.4, human 633.4 ± 0.4, night-elf 618.8 ± 0.4, dwarf 616.2 ± 0.4 (heal_score); gnome beats the guide race human by 0.0 (0.00%) ± 0.5, inside error.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.231, intellect=1.015 ± 0.050, spirit=0.834 ± 0.050, mp5=2.345 ± 0.056, crit=0.644 ± 0.041 per rating point (14 rating = 1%, 9.011 per %), spell_haste=not significant (1.527 ± 1.105)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | 72.6 healing_power points (24.55 DPS) | yes | Field Marshal's Satin Hood (231622, +0.00 DPS) [vendor]; Field Marshal's Headdress (17602, -0.61 DPS) [vendor]; Field Marshal's Satin Crown (231616, -0.61 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 44.6 healing_power points (15.08 DPS) | yes | Animated Chain Necklace (18723, -1.95 DPS) [dungeon]; Tooth of Gnarr (13141, -3.86 DPS) [dungeon]; Amulet of the Redeemed (22327, -4.32 DPS) [dungeon] |
| shoulder | Mantle of Lost Hope (22234) | Blackrock Depths: Lord Roccor [dungeon] | 46.5 healing_power points (15.74 DPS) | yes | Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Field Marshal's Satin Mantle (231628, +0.00 DPS) [pvp]; Mooncloth Shoulders (14139, -0.13 DPS) [crafted] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Caretaker's Cape (19530, -2.61 DPS) [rep]; Soulwoven Drape (276072, -3.51 DPS) [dungeon]; Priestess Cloak (274613, -3.68 DPS) [dungeon] |
| chest | Virtuous Robe (226945) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Truefaith Vestments (14154, +0.00 DPS) [crafted]; Field Marshal's Satin Tunic (231624, +0.00 DPS) [vendor]; Field Marshal's Satin Vestments (17605, -1.34 DPS) [vendor] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | 36.3 healing_power points (12.28 DPS) | yes | Dryad's Wrist Bindings (19595, -0.12 DPS) [rep]; Wyrmthalak's Shackles (13958, -1.28 DPS) [quest]; Funeral Cuffs (12626, -1.39 DPS) [dungeon] |
| hands | Hands of the Exalted Herald (12554) | Blackrock Depths: Princess Moira Bronzebeard  [dungeon] | 54.2 healing_power points (18.33 DPS) | yes | Marshal's Satin Handwraps (231623, +0.00 DPS) [vendor]; Theramore Handwraps (271945, -0.95 DPS) [rep]; Virtuous Mitts (226950, -1.36 DPS) [quest] |
| waist | Virtuous Belt (226948) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wisdom of the Timbermaw (19047, +0.00 DPS) [crafted]; Magician's Cord (272393, -1.53 DPS) [vendor]; Penitent's Cinch (272394, -1.65 DPS) [vendor] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 60.2 healing_power points (20.35 DPS) | yes | Marshal's Satin Pants (17603, +0.00 DPS) [vendor]; Knight-Captain's Satin Legguards (227125, +0.00 DPS) [pvp]; Marshal's Satin Legguards (231626, +0.00 DPS) [vendor] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 49.0 healing_power points (16.59 DPS) | yes | Marshal's Satin Walkers (231627, +0.00 DPS) [vendor]; Faith Healer's Boots (22247, -0.97 DPS) [dungeon]; Swarmtender's Footpads (275609, -2.04 DPS) [crafted] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -1.70 DPS) [dungeon]; Blessed Band of Light (272407, -1.84 DPS) [vendor]; Band of the Damned (276073, -4.04 DPS) [dungeon] |
| finger2 | Fordring's Seal (16058) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -1.70 DPS) [dungeon]; Blessed Band of Light (272407, -1.83 DPS) [vendor]; Band of the Damned (276073, -4.03 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Serenity Field (272439, +0.00 DPS) [vendor]; Uther's Strength (11302, -0.26 DPS) [world_drop]; Weakness Analyzer (272438, -0.26 DPS) [vendor] |
| trinket2 | Dormant Heart of the Mountain (249473) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Argent Crusader (13249, -4.45 DPS) [quest]; Redemption (22406, -6.01 DPS) [dungeon]; Staff of Metanoia (22394, -6.21 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Eternal Light (22254) | Blackrock Depths: Watchman Doomgrip [dungeon] | 19.8 healing_power points (6.69 DPS) | yes | Oblivion's Touch (18761, -1.24 DPS) [dungeon]; Brilliant Wand (249385, -1.24 DPS) [crafted]; Bonecreeper Stylus (13938, -1.25 DPS) [dungeon] |

No-known-source sample (15 of 1557, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

## Horde

### Band 60 (undead, 005005031330011430-33505003030000000-00000000000000000)

Set DPS (verified): 302.8. Weights run: 27.7s. Verify run: 687.2s. 1552 eligible items had no known source.

Race sweep: undead 302.8 ± 0.2, troll 284.7 ± 0.2 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.102, intellect=1.406 ± 0.050, spirit=1.849 ± 0.046, mp5=3.663 ± 0.051, crit=0.653 ± 0.030 per rating point (14 rating = 1%, 9.136 per %), spell_haste=4.220 ± 1.019

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | 95.6 healing_power points (16.48 DPS) | yes | Warlord's Satin Hood (231635, +0.00 DPS) [vendor]; Champion's Satin Hood (227118, -0.76 DPS) [pvp]; Devout Crown (16693, -8.04 DPS, sim-verified) [dungeon] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 61.8 healing_power points (10.65 DPS) | yes | Animated Chain Necklace (18723, -2.07 DPS, sim-verified) [dungeon]; Amulet of the Redeemed (22327, -3.09 DPS) [dungeon]; Tooth of Gnarr (13141, -3.51 DPS) [dungeon] |
| shoulder | Mantle of the Scarlet Crusade (22405) | Stratholme: Cannon Master Willey [dungeon] | 59.1 healing_power points (10.18 DPS) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Warlord's Satin Mantle (231631, +0.00 DPS) [pvp]; Mooncloth Shoulders (14139, -0.30 DPS) [crafted] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battle Healer's Cloak (19526, -0.84 DPS) [rep]; Shroud of the Exile (15421, -1.15 DPS) [quest]; Soulwoven Drape (276072, -1.69 DPS, sim-verified) [dungeon] |
| chest | Truefaith Vestments (14154) | Tailoring [crafted] | 102.6 healing_power points (17.68 DPS) | yes | Warlord's Satin Tunic (231632, +0.00 DPS) [vendor]; Robes of the Exalted (13346, -0.88 DPS) [dungeon]; Embrace of the Wind Serpent (12462, -3.22 DPS, sim-verified) [world] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | 51.0 healing_power points (8.79 DPS) | yes | Dryad's Wrist Bindings (19595, -0.83 DPS) [rep]; General's Satin Bracers (17619, -1.00 DPS) [pvp]; Wyrmthalak's Shackles (13958, -6.55 DPS, sim-verified) [quest] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | 72.8 healing_power points (12.54 DPS) | yes | General's Satin Handwraps (231633, -1.81 DPS) [vendor]; Raider Handwraps (272097, -1.86 DPS) [vendor]; Hands of the Exalted Herald (12554, -5.49 DPS, sim-verified) [dungeon] |
| waist | Virtuous Belt (226948) | Just Compensation [quest] | 67.8 healing_power points (11.69 DPS) | yes | Wisdom of the Timbermaw (19047, -0.08 DPS) [crafted]; General's Satin Cinch (17621, -1.33 DPS) [pvp]; Penitent's Cinch (272394, -7.69 DPS, sim-verified) [vendor] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | 87.6 healing_power points (15.10 DPS) | yes | General's Satin Legguards (231634, +0.00 DPS) [vendor]; Legionnaire's Satin Legguards (227123, -0.11 DPS) [pvp]; Senior Designer's Pantaloons (11841, -1.39 DPS, sim-verified) [dungeon] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 67.7 healing_power points (11.67 DPS) | yes | General's Satin Walkers (231630, +0.00 DPS) [vendor]; Faith Healer's Boots (22247, -0.45 DPS, sim-verified) [dungeon]; Devout Sandals (16691, -1.94 DPS) [dungeon] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -1.06 DPS) [vendor]; Fordring's Seal (16058, -1.12 DPS) [quest]; Naglering (11669, -8.55 DPS, sim-verified) [dungeon] |
| finger2 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -0.03 DPS) [vendor]; Fordring's Seal (16058, -0.09 DPS) [quest]; Band of the Damned (276073, -0.76 DPS) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, -0.04 DPS) [quest]; Serenity Field (272439, -0.21 DPS) [vendor]; Scalding Flamehoof (280074, -2.94 DPS, sim-verified) [dungeon] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, -1.03 DPS, sim-verified) [quest]; Serenity Field (272439, -1.43 DPS) [vendor]; Lucky Shovelnose Tuft (280060, -1.55 DPS) [dungeon] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Mace (23464, +0.00 DPS) [vendor]; Staff of Metanoia (22394, -1.84 DPS) [dungeon]; Redemption (22406, -2.30 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Eternal Light (22254) | Blackrock Depths: Watchman Doomgrip [dungeon] | 24.8 healing_power points (4.27 DPS) | yes | Oblivion's Touch (18761, -0.78 DPS, sim-verified) [dungeon]; Brilliant Wand (249385, -1.02 DPS) [crafted]; Bonecreeper Stylus (13938, -1.16 DPS) [dungeon] |

No-known-source sample (15 of 1552, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 60, raid preset (undead, 005005031330011430-33505003030000000-00000000000000000)

Set DPS (verified): 631.3. Weights run: 18.0s. Verify run: 349.5s. 1552 eligible items had no known source.

Race sweep: undead 631.0 ± 0.4, troll 613.9 ± 0.3 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.231, intellect=1.015 ± 0.050, spirit=0.834 ± 0.050, mp5=2.345 ± 0.056, crit=0.644 ± 0.041 per rating point (14 rating = 1%, 9.011 per %), spell_haste=not significant (1.527 ± 1.105)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | 72.6 healing_power points (24.55 DPS) | yes | Warlord's Satin Hood (231635, +0.00 DPS) [vendor]; Warlord's Satin Cowl (17623, -0.61 DPS) [vendor]; Warlord's Satin Crown (231615, -0.61 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 44.6 healing_power points (15.08 DPS) | yes | Animated Chain Necklace (18723, -1.95 DPS) [dungeon]; Tooth of Gnarr (13141, -3.86 DPS) [dungeon]; Amulet of the Redeemed (22327, -4.32 DPS) [dungeon] |
| shoulder | Mantle of Lost Hope (22234) | Blackrock Depths: Lord Roccor [dungeon] | 46.5 healing_power points (15.74 DPS) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Warlord's Satin Mantle (231631, +0.00 DPS) [pvp]; Mooncloth Shoulders (14139, -0.13 DPS) [crafted] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battle Healer's Cloak (19526, -2.61 DPS) [rep]; Soulwoven Drape (276072, -3.51 DPS) [dungeon]; Priestess Cloak (274613, -3.68 DPS) [dungeon] |
| chest | Virtuous Robe (226945) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Truefaith Vestments (14154, +0.00 DPS) [crafted]; Warlord's Satin Tunic (231632, +0.00 DPS) [vendor]; Warlord's Satin Robes (231612, -1.34 DPS) [pvp] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | 36.3 healing_power points (12.28 DPS) | yes | Dryad's Wrist Bindings (19595, -0.12 DPS) [rep]; Wyrmthalak's Shackles (13958, -1.28 DPS) [quest]; Funeral Cuffs (12626, -1.39 DPS) [dungeon] |
| hands | Hands of the Exalted Herald (12554) | Blackrock Depths: Princess Moira Bronzebeard  [dungeon] | 54.2 healing_power points (18.33 DPS) | yes | General's Satin Handwraps (231633, +0.00 DPS) [vendor]; Raider Handwraps (272097, -0.95 DPS) [vendor]; Virtuous Mitts (226950, -1.36 DPS) [quest] |
| waist | Virtuous Belt (226948) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wisdom of the Timbermaw (19047, +0.00 DPS) [crafted]; Magician's Cord (272393, -1.53 DPS) [vendor]; Penitent's Cinch (272394, -1.65 DPS) [vendor] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Satin Legguards (227123, +0.00 DPS) [pvp]; General's Satin Leggings (231614, +0.00 DPS) [pvp]; General's Satin Legguards (231634, +0.00 DPS) [vendor] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 49.0 healing_power points (16.59 DPS) | yes | General's Satin Walkers (231630, +0.00 DPS) [vendor]; Faith Healer's Boots (22247, -0.97 DPS) [dungeon]; Swarmtender's Footpads (275609, -2.04 DPS) [crafted] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -1.70 DPS) [dungeon]; Blessed Band of Light (272407, -1.84 DPS) [vendor]; Band of the Damned (276073, -4.04 DPS) [dungeon] |
| finger2 | Fordring's Seal (16058) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -1.70 DPS) [dungeon]; Blessed Band of Light (272407, -1.83 DPS) [vendor]; Band of the Damned (276073, -4.03 DPS) [dungeon] |
| trinket1 | Dormant Heart of the Mountain (249473) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Second Wind (11819, +0.00 DPS) [dungeon]; Burst of Knowledge (11832, +0.00 DPS) [dungeon] |
| trinket2 | Serenity Field (272439) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, -0.76 DPS) [dungeon]; Uther's Strength (11302, -1.01 DPS) [world_drop]; Weakness Analyzer (272438, -1.01 DPS) [vendor] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Argent Crusader (13249, -4.45 DPS) [quest]; Redemption (22406, -6.01 DPS) [dungeon]; Staff of Metanoia (22394, -6.21 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Eternal Light (22254) | Blackrock Depths: Watchman Doomgrip [dungeon] | 19.8 healing_power points (6.69 DPS) | yes | Oblivion's Touch (18761, -1.24 DPS) [dungeon]; Brilliant Wand (249385, -1.24 DPS) [crafted]; Bonecreeper Stylus (13938, -1.25 DPS) [dungeon] |

No-known-source sample (15 of 1552, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

