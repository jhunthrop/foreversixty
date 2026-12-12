# Raid BiS: Discipline

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 005005031330011430-33505003030000000-00000000000000000)

Set DPS (verified): 332.5. Weights run: 23.9s. Verify run: 768.1s. 1441 eligible items had no known source.

Race sweep: human 332.6 ± 0.2, gnome 324.1 ± 0.2, night-elf 310.8 ± 0.1, dwarf 308.1 ± 0.2 (heal_score); the guide race human is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.111, intellect=2.138 ± 0.069, spirit=2.706 ± 0.050, mp5=5.192 ± 0.079, crit=0.506 ± 0.025 per rating point (14 rating = 1%, 7.090 per %), spell_haste=not significant (-2.397 ± 1.017)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Satin Hood (231622, -1.06 DPS) [vendor]; Headdress of Enduring Faith (278318, -1.52 DPS) [raid]; Halo of Transcendence (16921, -6.14 DPS, sim-verified) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tooth of Gnarr (13141, -2.87 DPS) [dungeon]; Dragon's Eye (10829, -2.92 DPS) [dungeon]; Amulet of the Redeemed (22327, -5.46 DPS, sim-verified) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | 90.7 healing_power points (8.84 DPS) | yes | Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Field Marshal's Satin Mantle (231628, -0.19 DPS) [pvp]; Devout Mantle (16695, -8.38 DPS, sim-verified) [dungeon] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -1.85 DPS, sim-verified) [world]; Gracious Cape (18743, -3.38 DPS) [dungeon]; Soulwoven Drape (276072, -3.45 DPS) [dungeon] |
| chest | Virtuous Robe (226945) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Satin Tunic (231624, +0.00 DPS) [vendor]; Robe of Unseen Whispers (278420, +0.00 DPS) [raid]; Embrace of the Wind Serpent (12462, -7.78 DPS, sim-verified) [world] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Satin Bracers (17606, +0.00 DPS) [pvp]; Moonwake Bands (278210, +0.00 DPS) [raid]; Shackles of Lost Sisters (278505, -6.38 DPS, sim-verified) [raid] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Handguards of Conviction (273925, +0.00 DPS) [crafted]; Hands of the Exalted Herald (12554, -0.48 DPS) [dungeon]; Last Seer's Handwraps (278508, -4.85 DPS, sim-verified) [raid] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 124.8 healing_power points (12.16 DPS) | yes | Virtuous Belt (226948, -3.33 DPS) [quest]; Marshal's Satin Sash (17609, -3.42 DPS) [pvp]; Stagspeaker Sash (279491, -6.99 DPS, sim-verified) [raid] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | 121.3 healing_power points (11.82 DPS) | yes | Marshal's Satin Legguards (231626, +0.00 DPS) [vendor]; Moonwoven Leggings (278203, -0.48 DPS) [raid]; Devout Skirt (16694, -5.43 DPS, sim-verified) [dungeon] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mendicant's Slippers (20631, +0.00 DPS) [world]; Mooncloth Boots (15802, -0.32 DPS) [crafted]; Marshal's Satin Walkers (231627, -0.97 DPS) [vendor] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -2.69 DPS) [world]; Rosewine Circle (13178, -2.82 DPS) [dungeon]; Naglering (11669, -13.15 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -0.69 DPS) [dungeon]; Band of the Damned (276073, -0.73 DPS) [dungeon]; Ring of Entropy (18543, -3.69 DPS, sim-verified) [world] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+7.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Shard of the Splithooves (10659, -0.13 DPS) [quest]; Lucky Shovelnose Tuft (280060, -0.26 DPS) [dungeon] |
| trinket2 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, -2.02 DPS) [quest]; Lucky Shovelnose Tuft (280060, -2.16 DPS) [dungeon]; Burst of Knowledge (11832, -3.97 DPS, sim-verified) [dungeon] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Warhammer (23454, -5.05 DPS) [vendor]; Staff of Metanoia (22394, -7.06 DPS) [dungeon]; Glowing Brightwood Staff (812, -10.88 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 46.8 healing_power points (4.56 DPS) | yes | Wand of Forgotten Wails (278226, -1.83 DPS) [raid]; Sorrow's Reflection (278667, -2.07 DPS) [raid]; Wand of Eternal Light (22254, -2.82 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1441, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (human, 005005031330011430-33505003030000000-00000000000000000)

Set DPS (verified): 678.5. Weights run: 16.3s. Verify run: 419.0s. 1441 eligible items had no known source.

Race sweep: human 678.5 ± 0.4, gnome 666.2 ± 0.3, night-elf 650.5 ± 0.3, dwarf 648.0 ± 0.3 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.350, intellect=1.840 ± 0.091, spirit=2.294 ± 0.092, mp5=4.087 ± 0.098, crit=1.405 ± 0.081 per rating point (14 rating = 1%, 19.671 per %), spell_haste=not significant (2.430 ± 1.988)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | sim-verified (+4.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Field Marshal's Satin Hood (231622, -2.77 DPS) [vendor]; Hood of Twisted Renewal (278247, -4.42 DPS) [raid]; Halo of Transcendence (16921, -4.73 DPS, sim-verified) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Amulet of the Redeemed (22327, -4.51 DPS, sim-verified) [dungeon]; Animated Chain Necklace (18723, -5.16 DPS) [dungeon]; Tooth of Gnarr (13141, -5.48 DPS) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | 82.1 healing_power points (16.93 DPS) | yes | Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Field Marshal's Satin Mantle (231628, +0.00 DPS) [pvp]; Shroud of the Nathrezim (18720, -4.14 DPS, sim-verified) [dungeon] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -1.39 DPS) [world]; Soulwoven Drape (276072, -6.70 DPS) [dungeon]; Drape of Recovery (272413, -6.74 DPS) [vendor] |
| chest | Virtuous Robe (226945) | Saving the Best for Last [quest] | 120.5 healing_power points (24.86 DPS) | yes | Field Marshal's Satin Tunic (231624, +0.00 DPS) [vendor]; Robe of Unseen Whispers (278420, -0.79 DPS) [raid]; Embrace of the Wind Serpent (12462, -3.38 DPS, sim-verified) [world] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 71.8 healing_power points (14.82 DPS) | yes | Moonwake Bands (278210, -2.25 DPS) [raid]; Virtuous Bracers (226949, -2.48 DPS) [quest]; Blacklight Bracer (19135, -4.22 DPS, sim-verified) [world] |
| hands | Last Seer's Handwraps (278508) | Hyjal Summit: Old Gloomlurker [raid] | 94.6 healing_power points (19.51 DPS) | yes | Virtuous Mitts (226950, -1.87 DPS) [quest]; Hands of the Exalted Herald (12554, -2.50 DPS) [dungeon]; Handguards of Conviction (273925, -3.12 DPS, sim-verified) [crafted] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 114.9 healing_power points (23.70 DPS) | yes | Stagspeaker Sash (279491, -7.10 DPS, sim-verified) [raid]; Virtuous Belt (226948, -7.27 DPS) [quest]; Penitent's Cinch (272394, -7.59 DPS) [vendor] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | 108.3 healing_power points (22.35 DPS) | yes | Marshal's Satin Legguards (231626, +0.00 DPS) [vendor]; Knight-Captain's Satin Legguards (227125, -1.78 DPS) [pvp]; Devout Skirt (16694, -4.93 DPS, sim-verified) [dungeon] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 84.3 healing_power points (17.39 DPS) | yes | Mooncloth Boots (15802, -0.98 DPS) [crafted]; Mendicant's Slippers (20631, -1.38 DPS, sim-verified) [world]; Marshal's Satin Walkers (231627, -1.48 DPS) [vendor] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -3.03 DPS) [world]; Mindtear Band (20632, -4.94 DPS) [world]; Naglering (11669, -15.16 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-verified (+1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Mindtear Band (20632, -1.02 DPS) [world]; Darkened Apotheosis Signet (280213, -1.22 DPS) [raid]; Ring of Entropy (18543, -1.56 DPS, sim-verified) [world] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-verified (+4.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Burst of Knowledge (11832, -1.69 DPS) [dungeon]; Ankh of Life (1713, -2.75 DPS) [world_drop]; Enriched Seal (271903, -3.96 DPS, sim-verified) [rep] |
| trinket2 | Serenity Field (272439) | Pix Xizzix [vendor] | sim-verified (+2.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Burst of Knowledge (11832, -1.99 DPS, sim-verified) [dungeon] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, -10.72 DPS, sim-verified) [world_drop]; Argent Crusader (13249, -14.04 DPS) [quest]; Staff of Metanoia (22394, -14.06 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 42.2 healing_power points (8.71 DPS) | yes | Sorrow's Reflection (278667, -2.15 DPS) [raid]; Wand of Eternal Light (22254, -2.89 DPS) [dungeon]; Wand of Forgotten Wails (278226, -3.37 DPS) [raid] |

No-known-source sample (15 of 1441, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

## Horde

### Band 60 (undead, 005005031330011430-33505003030000000-00000000000000000)

Set DPS (verified): 332.0. Weights run: 23.9s. Verify run: 698.8s. 1436 eligible items had no known source.

Race sweep: undead 332.2 ± 0.2, troll 310.9 ± 0.1 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.135, intellect=1.337 ± 0.051, spirit=1.806 ± 0.052, mp5=3.710 ± 0.052, crit=0.771 ± 0.032 per rating point (14 rating = 1%, 10.794 per %), spell_haste=not significant (1.501 ± 1.105)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | 134.2 healing_power points (22.98 DPS) | yes | Halo of Transcendence (16921, -2.74 DPS, sim-verified) [raid]; Warlord's Satin Hood (231635, -3.17 DPS) [vendor]; Headdress of Enduring Faith (278318, -5.27 DPS) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Animated Chain Necklace (18723, -2.44 DPS, sim-verified) [dungeon]; Amulet of the Redeemed (22327, -2.96 DPS) [dungeon]; Tooth of Gnarr (13141, -3.30 DPS) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | 70.2 healing_power points (12.02 DPS) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Warlord's Satin Mantle (231631, +0.00 DPS) [pvp]; Mantle of the Scarlet Crusade (22405, -4.87 DPS, sim-verified) [dungeon] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -1.17 DPS) [world]; Drape of Recovery (272413, -4.08 DPS) [vendor]; Soulwoven Drape (276072, -4.79 DPS) [dungeon] |
| chest | Truefaith Vestments (14154) | Tailoring [crafted] | 101.9 healing_power points (17.45 DPS) | yes | Warlord's Satin Tunic (231632, +0.00 DPS) [vendor]; Robe of Unseen Whispers (278420, -0.60 DPS) [raid]; Embrace of the Wind Serpent (12462, -2.87 DPS, sim-verified) [world] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 65.5 healing_power points (11.21 DPS) | yes | Moonwake Bands (278210, -2.23 DPS, sim-verified) [raid]; Virtuous Bracers (226949, -2.67 DPS) [quest]; Specterskin Bracers (278434, -2.74 DPS) [raid] |
| hands | Last Seer's Handwraps (278508) | Hyjal Summit: Old Gloomlurker [raid] | 79.1 healing_power points (13.55 DPS) | yes | Virtuous Mitts (226950, -1.36 DPS) [quest]; Hands of the Exalted Herald (12554, -1.56 DPS) [dungeon]; Handguards of Conviction (273925, -3.13 DPS, sim-verified) [crafted] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 101.0 healing_power points (17.30 DPS) | yes | Stagspeaker Sash (279491, -4.05 DPS, sim-verified) [raid]; Virtuous Belt (226948, -5.91 DPS) [quest]; Penitent's Cinch (272394, -5.93 DPS) [vendor] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | 90.5 healing_power points (15.50 DPS) | yes | General's Satin Legguards (231634, +0.00 DPS) [vendor]; Devout Skirt (16694, -0.84 DPS) [dungeon]; Moonwoven Leggings (278203, -2.45 DPS, sim-verified) [raid] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 72.9 healing_power points (12.49 DPS) | yes | General's Satin Walkers (231630, -0.83 DPS) [vendor]; Mooncloth Boots (15802, -1.15 DPS) [crafted]; Mendicant's Slippers (20631, -1.89 DPS, sim-verified) [world] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -3.18 DPS) [raid]; Rosewine Circle (13178, -3.42 DPS) [dungeon]; Naglering (11669, -10.74 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -0.60 DPS) [raid]; Rosewine Circle (13178, -0.85 DPS) [dungeon]; Blessed Band of Light (272407, -0.98 DPS) [vendor] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, -1.27 DPS) [dungeon]; Shard of the Splithooves (10659, -2.54 DPS) [quest]; Serenity Field (272439, -5.95 DPS, sim-verified) [vendor] |
| trinket2 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, +0.00 DPS) [quest]; Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Darkspear Voodoo Seal (272061, -1.57 DPS, sim-verified) [vendor] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Mace (23464, -4.01 DPS) [vendor]; Glowing Brightwood Staff (812, -9.73 DPS, sim-verified) [world_drop]; Redemption (22406, -9.96 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 36.9 healing_power points (6.31 DPS) | yes | Sorrow's Reflection (278667, -1.25 DPS, sim-verified) [raid]; Wand of Eternal Light (22254, -2.13 DPS) [dungeon]; Wand of Forgotten Wails (278226, -2.49 DPS) [raid] |

No-known-source sample (15 of 1436, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 60, raid preset (undead, 005005031330011430-33505003030000000-00000000000000000)

Set DPS (verified): 673.5. Weights run: 16.3s. Verify run: 443.1s. 1436 eligible items had no known source.

Race sweep: undead 673.1 ± 0.4, troll 651.8 ± 0.3 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.103, intellect=1.074 ± 0.049, spirit=0.871 ± 0.046, mp5=2.242 ± 0.049, crit=0.595 ± 0.028 per rating point (14 rating = 1%, 8.335 per %), spell_haste=not significant (-0.569 ± 1.105)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Crystal Adorned Crown (19132) | Azuregos [world] | 118.4 healing_power points (25.55 DPS) | yes | Halo of Transcendence (16921, -1.11 DPS, sim-verified) [raid]; Warlord's Satin Hood (231635, -3.98 DPS) [vendor]; Virtuous Crown (226947, -9.68 DPS) [quest] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tooth of Gnarr (13141, -2.70 DPS) [dungeon]; Amulet of the Redeemed (22327, -2.88 DPS) [dungeon]; Animated Chain Necklace (18723, -4.76 DPS, sim-verified) [dungeon] |
| shoulder | Pauldrons of Conviction (273926) | Tailoring [crafted] | 55.1 healing_power points (11.90 DPS) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Warlord's Satin Mantle (231631, +0.00 DPS) [pvp]; Spritewing Mantle (278263, -6.55 DPS, sim-verified) [raid] |
| back | Shroud of Vitality (278317) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Drape of Benediction (18208, -1.99 DPS, sim-verified) [world]; Drape of Recovery (272413, -3.18 DPS) [vendor]; Battle Healer's Cloak (19526, -4.69 DPS) [rep] |
| chest | Truefaith Vestments (14154) | Tailoring [crafted] | 86.9 healing_power points (18.77 DPS) | yes | Warlord's Satin Tunic (231632, +0.00 DPS) [vendor]; Robe of Unseen Whispers (278420, -0.71 DPS, sim-verified) [raid]; Virtuous Robe (226945, -2.45 DPS) [quest] |
| wrist | Shackles of Lost Sisters (278505) | Hyjal Summit: Kathris [raid] | 53.3 healing_power points (11.51 DPS) | yes | Virtuous Bracers (226949, -3.47 DPS) [quest]; Dryad's Wrist Bindings (19595, -3.59 DPS) [rep]; Specterskin Bracers (278434, -4.95 DPS, sim-verified) [raid] |
| hands | Last Seer's Handwraps (278508) | Hyjal Summit: Old Gloomlurker [raid] | 64.3 healing_power points (13.87 DPS) | yes | General's Satin Handwraps (231633, -1.36 DPS) [vendor]; Gloves of Delusional Power (20618, -1.92 DPS) [world]; Hands of the Exalted Herald (12554, -2.74 DPS, sim-verified) [dungeon] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 84.2 healing_power points (18.18 DPS) | yes | Stagspeaker Sash (279491, -3.88 DPS, sim-verified) [raid]; Wisdom of the Timbermaw (19047, -6.55 DPS) [crafted]; Virtuous Belt (226948, -7.63 DPS) [quest] |
| legs | Leggings of Conviction (273924) | Tailoring [crafted] | 67.6 healing_power points (14.60 DPS) | yes | Legionnaire's Satin Legguards (227123, +0.00 DPS) [pvp]; General's Satin Legguards (231634, +0.00 DPS) [vendor]; Moonwoven Leggings (278203, -2.24 DPS, sim-verified) [raid] |
| feet | Blackthorne Boots (278501) | Hyjal Summit: Elder Minderel [raid] | 59.5 healing_power points (12.84 DPS) | yes | General's Satin Walkers (231630, +0.00 DPS) [vendor]; Snowblind Shoes (19131, -1.19 DPS) [world]; Mooncloth Boots (15802, -1.97 DPS) [crafted] |
| finger1 | Votive Ring (278519) | Hyjal Summit: Bandalar, Summit Guardian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkened Apotheosis Signet (280213, -1.67 DPS) [raid]; Fordring's Seal (16058, -2.13 DPS) [quest]; Naglering (11669, -19.46 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-verified (+2.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Fordring's Seal (16058, -0.07 DPS) [quest]; Blessed Band of Light (272407, -1.25 DPS) [vendor]; Darkened Apotheosis Signet (280213, -2.19 DPS, sim-verified) [raid] |
| trinket1 | Shard of the Scale (17064) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, -0.95 DPS) [world_drop]; Weakness Analyzer (272438, -0.95 DPS) [vendor]; Serenity Field (272439, -4.75 DPS, sim-verified) [vendor] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, -3.58 DPS, sim-verified) [vendor] |
| main_hand | Gallowsbough (278664) | The Barrow Deeps: Khalith the Dreadspinner [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Argent Crusader (13249, -11.15 DPS) [quest]; Staff of Metanoia (22394, -12.37 DPS) [dungeon]; Glowing Brightwood Staff (812, -14.84 DPS, sim-verified) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Torch of Light (279246) | Enchanting [crafted] | 26.6 healing_power points (5.74 DPS) | yes | Wand of Pale Light (278305, -0.99 DPS) [raid]; Wand of Forgotten Wails (278226, -1.31 DPS) [raid]; Sorrow's Reflection (278667, -2.22 DPS, sim-verified) [raid] |

No-known-source sample (15 of 1436, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

