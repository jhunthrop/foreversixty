# Raid BiS: Discipline

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 005005031330011430-33505003030000000-00000000000000000)

Set DPS (verified): 332.5. Weights run: 42.4s. Verify run: 1165.5s. 1439 eligible items had no known source.

Race sweep: human 332.6 ± 0.2, gnome 324.1 ± 0.2, night-elf 310.8 ± 0.1, dwarf 308.1 ± 0.2 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.133, intellect=1.760 ± 0.060, spirit=2.399 ± 0.057, mp5=4.314 ± 0.063, crit=0.891 ± 0.040 per rating point (14 rating = 1%, 12.479 per %), spell_haste=not significant (2.417 ± 1.233)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Halo of Transcendence (16921, +0.00 DPS) [raid]; Field Marshal's Satin Hood (231622, -2.15 DPS) [vendor]; Headdress of Enduring Faith (278318, -3.00 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Amulet of the Redeemed (22327, -3.14 DPS) [dungeon]; Animated Chain Necklace (18723, -3.43 DPS) [dungeon]; Dragon's Eye (10829, -3.55 DPS) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Shoulders of the First Priestess (279487, +0.00 DPS) [raid]; Field Marshal's Satin Mantle (231628, -0.19 DPS) [pvp] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -1.13 DPS) [world]; Soulwoven Drape (276072, -4.62 DPS) [dungeon]; Drape of Recovery (272413, -4.69 DPS) [vendor] |
| chest | Virtuous Robe (226945) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Embrace of the Wind Serpent (12462, +0.00 DPS) [world]; Field Marshal's Satin Tunic (231624, +0.00 DPS) [vendor]; Robe of Unseen Whispers (278420, +0.00 DPS) [raid] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Moonwake Bands (278210, +0.00 DPS) [raid]; Shackles of Lost Sisters (278505, +0.00 DPS) [raid]; Marshal's Satin Bracers (17606, -0.40 DPS) [pvp] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Handguards of Conviction (273925, +0.00 DPS) [crafted]; Last Seer's Handwraps (278508, +0.00 DPS) [raid]; Hands of the Exalted Herald (12554, -0.56 DPS) [dungeon] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 115.2 healing_power points (16.56 DPS) | yes | Stagspeaker Sash (279491, -2.12 DPS) [raid]; Penitent's Cinch (272394, -4.98 DPS) [vendor]; Virtuous Belt (226948, -5.02 DPS) [quest] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | 109.1 healing_power points (15.69 DPS) | yes | Marshal's Satin Legguards (231626, +0.00 DPS) [vendor]; Devout Skirt (16694, -0.51 DPS) [dungeon]; Moonwoven Leggings (278203, -1.29 DPS) [raid] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 84.5 healing_power points (12.15 DPS) | yes | Mendicant's Slippers (20631, -0.13 DPS) [world]; Mooncloth Boots (15802, -0.67 DPS) [crafted]; Marshal's Satin Walkers (231627, -1.27 DPS) [vendor] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -3.23 DPS) [world]; Darkened Apotheosis Signet (280213, -3.73 DPS) [raid]; Blessed Band of Light (272407, -3.85 DPS) [vendor] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -0.46 DPS) [world]; Darkened Apotheosis Signet (280213, -0.95 DPS) [raid]; Blessed Band of Light (272407, -1.08 DPS) [vendor] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Lucky Shovelnose Tuft (280060, -0.34 DPS) [dungeon]; Shard of the Splithooves (10659, -0.42 DPS) [quest] |
| trinket2 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, -1.24 DPS) [dungeon]; Lucky Shovelnose Tuft (280060, -2.41 DPS) [dungeon]; Shard of the Splithooves (10659, -2.48 DPS) [quest] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Warhammer (23454, -6.03 DPS) [vendor]; Glowing Brightwood Staff (812, -8.38 DPS) [world_drop]; Staff of Metanoia (22394, -9.60 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 43.4 healing_power points (6.24 DPS) | yes | Sorrow's Reflection (278667, -2.18 DPS) [raid]; Wand of Eternal Light (22254, -2.19 DPS) [dungeon]; Wand of Forgotten Wails (278226, -2.60 DPS) [raid] |

No-known-source sample (15 of 1439, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (human, 005005031330011430-33505003030000000-00000000000000000)

Set DPS (verified): 679.3. Weights run: 27.6s. Verify run: 765.9s. 1439 eligible items had no known source.

Race sweep: human 679.4 ± 0.3, gnome 667.6 ± 0.3, night-elf 652.9 ± 0.3, dwarf 649.4 ± 0.3 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.103, intellect=1.074 ± 0.049, spirit=0.871 ± 0.046, mp5=2.242 ± 0.049, crit=0.595 ± 0.028 per rating point (14 rating = 1%, 8.335 per %), spell_haste=not significant (-0.569 ± 1.105)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | 118.4 healing_power points (25.55 DPS) | yes | Field Marshal's Satin Hood (231622, -3.98 DPS) [vendor]; Halo of Transcendence (16921, -6.41 DPS, sim-verified) [raid]; Virtuous Crown (226947, -9.68 DPS) [quest] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tooth of Gnarr (13141, -2.70 DPS) [dungeon]; Amulet of the Redeemed (22327, -2.88 DPS) [dungeon]; Animated Chain Necklace (18723, -3.72 DPS, sim-verified) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Field Marshal's Satin Mantle (231628, +0.00 DPS) [pvp]; Shoulders of the First Priestess (279487, -2.61 DPS, sim-verified) [raid] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -1.02 DPS, sim-verified) [world]; Drape of Recovery (272413, -3.18 DPS) [vendor]; Caretaker's Cape (19530, -4.69 DPS) [rep] |
| chest | Truefaith Vestments (14154) | Tailoring [crafted] | 86.9 healing_power points (18.77 DPS) | yes | Field Marshal's Satin Tunic (231624, +0.00 DPS) [vendor]; Robe of Unseen Whispers (278420, -2.37 DPS, sim-verified) [raid]; Virtuous Robe (226945, -2.45 DPS) [quest] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 53.3 healing_power points (11.51 DPS) | yes | Virtuous Bracers (226949, -3.47 DPS) [quest]; Dryad's Wrist Bindings (19595, -3.59 DPS) [rep]; Specterskin Bracers (278434, -4.76 DPS, sim-verified) [raid] |
| hands | Last Seer's Handwraps (278508) | Hyjal Summit: Old Gloomlurker [raid] | 64.3 healing_power points (13.87 DPS) | yes | Marshal's Satin Handwraps (231623, -1.36 DPS) [vendor]; Gloves of Delusional Power (20618, -1.92 DPS) [world]; Hands of the Exalted Herald (12554, -3.96 DPS, sim-verified) [dungeon] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 84.2 healing_power points (18.18 DPS) | yes | Wisdom of the Timbermaw (19047, -6.55 DPS) [crafted]; Virtuous Belt (226948, -7.63 DPS) [quest]; Stagspeaker Sash (279491, -7.94 DPS, sim-verified) [raid] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | 67.6 healing_power points (14.60 DPS) | yes | Knight-Captain's Satin Legguards (227125, +0.00 DPS) [pvp]; Marshal's Satin Legguards (231626, +0.00 DPS) [vendor]; Moonwoven Leggings (278203, -2.66 DPS, sim-verified) [raid] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 59.5 healing_power points (12.84 DPS) | yes | Marshal's Satin Walkers (231627, +0.00 DPS) [vendor]; Mooncloth Boots (15802, -1.97 DPS) [crafted]; Snowblind Shoes (19131, -2.18 DPS, sim-verified) [world] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Mending (22334, -2.07 DPS) [dungeon]; Fordring's Seal (16058, -2.13 DPS) [quest]; Naglering (11669, -15.31 DPS, sim-verified) [dungeon] |
| finger2 | Darkened Apotheosis Signet (280213) | Hyjal Summit: The Wild King [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fordring's Seal (16058, -0.46 DPS) [quest]; Band of Mending (22334, -1.13 DPS, sim-verified) [dungeon]; Blessed Band of Light (272407, -1.65 DPS) [vendor] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+5.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| trinket2 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, -0.95 DPS) [world_drop]; Weakness Analyzer (272438, -0.95 DPS) [vendor]; Serenity Field (272439, -1.57 DPS, sim-verified) [vendor] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, -9.85 DPS, sim-verified) [world_drop]; Argent Crusader (13249, -11.15 DPS) [quest]; Staff of Metanoia (22394, -12.37 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Sorrow's Reflection (278667) | The Barrow Deeps: Well of Sorrow [raid] | sim-verified (+1.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Wand of Pale Light (278305, -0.90 DPS) [raid]; Wand of Forgotten Wails (278226, -1.22 DPS) [raid]; Torch of Light (279246, -1.32 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 1439, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

## Horde

### Band 60 (undead, 005005031330011430-33505003030000000-00000000000000000)

Set DPS (verified): 333.3. Weights run: 42.4s. Verify run: 1218.6s. 1434 eligible items had no known source.

Race sweep: undead 333.1 ± 0.2, troll 313.2 ± 0.2 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.133, intellect=1.760 ± 0.060, spirit=2.399 ± 0.057, mp5=4.314 ± 0.063, crit=0.891 ± 0.040 per rating point (14 rating = 1%, 12.479 per %), spell_haste=not significant (2.417 ± 1.233)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Satin Hood (231635, -2.15 DPS) [vendor]; Headdress of Enduring Faith (278318, -3.00 DPS) [raid]; Halo of Transcendence (16921, -3.61 DPS, sim-verified) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Amulet of the Redeemed (22327, -3.31 DPS, sim-verified) [dungeon]; Animated Chain Necklace (18723, -3.43 DPS) [dungeon]; Dragon's Eye (10829, -3.55 DPS) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Warlord's Satin Mantle (231631, -0.19 DPS) [pvp]; Shoulders of the First Priestess (279487, -1.52 DPS, sim-verified) [raid] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -2.38 DPS, sim-verified) [world]; Soulwoven Drape (276072, -4.62 DPS) [dungeon]; Drape of Recovery (272413, -4.69 DPS) [vendor] |
| chest | Virtuous Robe (226945) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Embrace of the Wind Serpent (12462, +0.00 DPS) [world]; Warlord's Satin Tunic (231632, +0.00 DPS) [vendor]; Robe of Unseen Whispers (278420, -10.16 DPS, sim-verified) [raid] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Moonwake Bands (278210, +0.00 DPS) [raid]; General's Satin Bracers (17619, -0.40 DPS) [pvp]; Shackles of Lost Sisters (278505, -8.20 DPS, sim-verified) [raid] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Last Seer's Handwraps (278508, +0.00 DPS) [raid]; Hands of the Exalted Herald (12554, -0.56 DPS) [dungeon]; Handguards of Conviction (273925, -8.81 DPS, sim-verified) [crafted] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 115.2 healing_power points (16.56 DPS) | yes | Stagspeaker Sash (279491, -3.45 DPS, sim-verified) [raid]; Penitent's Cinch (272394, -4.98 DPS) [vendor]; Virtuous Belt (226948, -5.02 DPS) [quest] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | 109.1 healing_power points (15.69 DPS) | yes | General's Satin Legguards (231634, +0.00 DPS) [vendor]; Moonwoven Leggings (278203, -1.29 DPS) [raid]; Devout Skirt (16694, -5.83 DPS, sim-verified) [dungeon] |
| feet | Mendicant's Slippers (20631) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mooncloth Boots (15802, -0.54 DPS) [crafted]; General's Satin Walkers (231630, -1.14 DPS) [vendor]; Blackthorne Boots (278501, -4.46 DPS, sim-verified) [raid] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -3.23 DPS) [world]; Darkened Apotheosis Signet (280213, -3.73 DPS) [raid]; Naglering (11669, -14.72 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -0.95 DPS) [raid]; Blessed Band of Light (272407, -1.08 DPS) [vendor]; Ring of Entropy (18543, -1.55 DPS, sim-verified) [world] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+10.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Lucky Shovelnose Tuft (280060, -0.34 DPS) [dungeon]; Shard of the Splithooves (10659, -0.42 DPS) [quest] |
| trinket2 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, -1.24 DPS) [dungeon]; Lucky Shovelnose Tuft (280060, -2.41 DPS) [dungeon]; Serenity Field (272439, -5.38 DPS, sim-verified) [vendor] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Mace (23464, -6.03 DPS) [vendor]; Staff of Metanoia (22394, -9.60 DPS) [dungeon]; Glowing Brightwood Staff (812, -12.43 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 43.4 healing_power points (6.24 DPS) | yes | Wand of Eternal Light (22254, -2.19 DPS) [dungeon]; Wand of Forgotten Wails (278226, -2.60 DPS) [raid]; Sorrow's Reflection (278667, -5.42 DPS, sim-verified) [raid] |

No-known-source sample (15 of 1434, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 60, raid preset (undead, 005005031330011430-33505003030000000-00000000000000000)

Set DPS (verified): 674.2. Weights run: 27.6s. Verify run: 794.6s. 1434 eligible items had no known source.

Race sweep: undead 674.4 ± 0.4, troll 656.8 ± 0.4 (heal_score); the guide race undead is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.333, intellect=1.899 ± 0.095, spirit=2.530 ± 0.098, mp5=4.226 ± 0.105, crit=1.289 ± 0.079 per rating point (14 rating = 1%, 18.046 per %), spell_haste=not significant (3.007 ± 2.071)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Satin Hood (231635, -2.66 DPS) [vendor]; Headdress of Enduring Faith (278318, -3.66 DPS) [raid]; Halo of Transcendence (16921, -6.60 DPS, sim-verified) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Amulet of the Redeemed (22327, -4.40 DPS, sim-verified) [dungeon]; Dragon's Eye (10829, -5.21 DPS) [dungeon]; Animated Chain Necklace (18723, -5.26 DPS) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Warlord's Satin Mantle (231631, -0.35 DPS) [pvp]; Shoulders of the First Priestess (279487, -2.58 DPS, sim-verified) [raid] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -1.53 DPS) [world]; Soulwoven Drape (276072, -6.55 DPS) [dungeon]; Shroud of the Exile (15421, -6.88 DPS) [quest] |
| chest | Virtuous Robe (226945) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Satin Tunic (231632, +0.00 DPS) [vendor]; Robe of Unseen Whispers (278420, -0.22 DPS) [raid]; Embrace of the Wind Serpent (12462, -19.59 DPS, sim-verified) [world] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blacklight Bracer (19135, +0.00 DPS) [world]; Moonwake Bands (278210, +0.00 DPS) [raid]; Shackles of Lost Sisters (278505, -10.20 DPS, sim-verified) [raid] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Handguards of Conviction (273925, +0.00 DPS) [crafted]; Hands of the Exalted Herald (12554, -0.86 DPS) [dungeon]; Last Seer's Handwraps (278508, -11.51 DPS, sim-verified) [raid] |
| waist | Virtuous Belt (226948) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Penitent's Cinch (272394, +0.00 DPS) [vendor]; Stagspeaker Sash (279491, +0.00 DPS) [raid]; Belt of Restorative Gales (278272, -5.17 DPS, sim-verified) [raid] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | 114.0 healing_power points (22.40 DPS) | yes | General's Satin Legguards (231634, +0.00 DPS) [vendor]; Legionnaire's Satin Legguards (227123, -1.98 DPS) [pvp]; Devout Skirt (16694, -6.53 DPS, sim-verified) [dungeon] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 87.6 healing_power points (17.22 DPS) | yes | Mooncloth Boots (15802, -0.81 DPS) [crafted]; General's Satin Walkers (231630, -1.85 DPS) [vendor]; Mendicant's Slippers (20631, -4.02 DPS, sim-verified) [world] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -3.31 DPS) [world]; Darkened Apotheosis Signet (280213, -5.43 DPS) [raid]; Naglering (11669, -17.46 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -1.43 DPS) [raid]; Mindtear Band (20632, -1.58 DPS) [world]; Ring of Entropy (18543, -1.76 DPS, sim-verified) [world] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, -2.34 DPS) [world_drop]; Burst of Knowledge (11832, -2.39 DPS, sim-verified) [dungeon]; Lucky Shovelnose Tuft (280060, -2.83 DPS) [dungeon] |
| trinket2 | Shard of the Splithooves (10659) | Heroes of Old [quest] | sim-verified (+5.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, -12.78 DPS, sim-verified) [world_drop]; Staff of Metanoia (22394, -13.53 DPS) [dungeon]; Argent Crusader (13249, -13.90 DPS) [quest] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 44.8 healing_power points (8.81 DPS) | yes | Sorrow's Reflection (278667, -1.35 DPS, sim-verified) [raid]; Wand of Eternal Light (22254, -3.14 DPS) [dungeon]; Wand of Forgotten Wails (278226, -3.64 DPS) [raid] |

No-known-source sample (15 of 1434, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

