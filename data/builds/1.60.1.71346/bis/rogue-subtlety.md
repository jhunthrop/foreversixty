# Raid BiS: Subtlety

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 00530201100000000-3200030000000000000-035230031321001151)

Set DPS (verified): 445.5. Weights run: 8.9s. Verify run: 93.7s. 1831 eligible items had no known source.

Race sweep: night-elf 445.5 ± 0.3, human 444.1 ± 0.3, high-order-skyborne 443.6 ± 0.3, dwarf 441.7 ± 0.3, gnome 441.4 ± 0.3 (dps); the guide race night-elf is best.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=2.001 ± 0.017, crit=2.176 ± 0.030 per rating point (14 rating = 1%, 30.469 per %), hit=2.775 ± 0.148 per rating point (10 rating = 1%, 27.750 per %), melee_haste=not significant (7.575 ± 2.440)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Outlaw's Collar (279253) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodfang Hood (16908, +0.00 DPS) [raid]; Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-verified (+2.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Mark of Fordring (15411, -1.51 DPS) [quest]; Skywarden Pendant (278298, -1.92 DPS) [raid]; Onyxia Tooth Pendant (18404, -2.51 DPS, sim-verified) [quest] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | 84.5 attack_power points (12.75 DPS) | yes | Lieutenant Commander's Leather Shoulders (227054, -0.64 DPS) [pvp]; Grimstitch Spaulders (273930, -1.82 DPS, sim-verified) [crafted]; Field Marshal's Leather Epaulets (231547, -2.22 DPS) [pvp] |
| back | Puissant Cape (18541) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Unerring (278412, -1.66 DPS) [raid]; Howler's Furs (272414, -1.81 DPS) [vendor]; Eskhandar's Pelt (18204, -4.45 DPS, sim-verified) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 132.2 attack_power points (19.96 DPS) | yes | Field Marshal's Leather Chestpiece (231543, -3.32 DPS) [pvp]; Darkmantle Tunic (226825, -4.32 DPS) [quest]; Scarletfang Vest (278935, -4.93 DPS, sim-verified) [raid] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 49.0 attack_power points (7.40 DPS) | yes | Marshal's Leather Armsplints (16460, -0.15 DPS) [pvp]; Bands of the Abyss (278435, -0.15 DPS) [raid]; Oathbound Bracers (274599, -1.82 DPS) [dungeon] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-verified (+0.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Doomhide Gauntlets (18544, +0.00 DPS) [world]; Marshal's Leather Handgrips (231544, +0.00 DPS) [pvp]; Vaelorian's Clutches (278264, -0.54 DPS, sim-verified) [raid] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 97.5 attack_power points (14.72 DPS) | yes | Highlander's Leather Girdle (20045, -3.44 DPS, sim-verified) [rep]; Marshal's Leather Cinch (16458, -6.27 DPS) [pvp] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Dark Heart Pants (20627, -0.91 DPS) [world]; Grimstitch Pants (273928, -2.92 DPS) [crafted] |
| feet | Grimstitch Boots (273931) | Leatherworking [crafted] | 72.5 attack_power points (10.95 DPS) | yes | Foreststalker Treads (278480, -0.91 DPS) [raid]; Grovewalker Treads (278211, -2.65 DPS) [raid]; Apprentice's Protective Treads (280078, -3.03 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -0.69 DPS) [raid]; Cutthroat's Signet (272408, -2.48 DPS) [vendor]; Naglering (11669, -8.82 DPS, sim-verified) [dungeon] |
| finger2 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -1.62 DPS) [vendor]; Blackstone Ring (17713, -2.83 DPS) [dungeon]; Gloomrunner's Ring (278426, -4.83 DPS, sim-verified) [raid] |
| trinket1 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, -0.11 DPS) [raid]; The Hanging Thread (278939, -0.60 DPS) [raid]; Smolderweb's Eye (13213, -0.94 DPS) [dungeon] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| main_hand | Emerald Dragonfang (20578) | Ysondre [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Electrified Dagger (19100, -16.46 DPS, sim-verified) [rep] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (96.34 DPS) | yes | Alcor's Sunrazor (14555, -5.67 DPS, sim-verified) [world_drop] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -0.60 DPS) [raid]; Blackcrow (12651, -1.63 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -1.89 DPS) [world_drop] |

No-known-source sample (15 of 1831, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 60, raid preset (night-elf, 00530201100000000-3200030000000000000-035230031321001151)

Set DPS (verified): 958.2. Weights run: 9.3s. Verify run: 85.9s. 1831 eligible items had no known source.

Race sweep: high-order-skyborne 959.0 ± 0.6, gnome 958.3 ± 0.6, night-elf 958.2 ± 0.6, human 955.2 ± 0.6, dwarf 954.4 ± 0.6 (dps); high-order-skyborne beats the guide race night-elf by 0.8 (0.08%) ± 0.8, inside error.

3 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.100 ± 0.001, agility=1.922 ± 0.011, crit=1.621 ± 0.018 per rating point (14 rating = 1%, 22.688 per %), hit=1.639 ± 0.097 per rating point (10 rating = 1%, 16.387 per %), melee_haste=13.111 ± 1.578

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Outlaw's Collar (279253) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodfang Hood (16908, +0.00 DPS) [raid]; Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mark of Fordring (15411, -3.00 DPS) [quest]; Skywarden Pendant (278298, -5.19 DPS) [raid]; Onyxia Tooth Pendant (18404, -5.54 DPS, sim-verified) [quest] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | 74.6 attack_power points (22.38 DPS) | yes | Grimstitch Spaulders (273930, -3.37 DPS) [crafted]; Highlander's Leather Shoulders (20059, -3.51 DPS, sim-verified) [rep]; Lieutenant Commander's Leather Shoulders (227054, -4.05 DPS) [pvp] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, +0.00 DPS) [world]; Cape of the Black Baron (13340, -1.04 DPS) [dungeon]; Cloak of the Unerring (278412, -1.78 DPS) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 110.2 attack_power points (33.06 DPS) | yes | Timbermaw Tunic (252484, -4.98 DPS) [crafted]; Breastplate of Bloodthirst (12757, -5.81 DPS) [quest]; Scarletfang Vest (278935, -8.48 DPS, sim-verified) [raid] |
| wrist | Forest Stalker's Bracers (19587) | Silverwing Sentinels [rep] | 48.6 attack_power points (14.59 DPS) | yes | Marshal's Leather Armsplints (16460, -0.33 DPS) [pvp]; Bands of the Abyss (278435, -0.56 DPS) [raid]; Deepfury Bracers (13120, -4.62 DPS) [world_drop] |
| hands | Vaelorian's Clutches (278264) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Doomhide Gauntlets (18544, +0.00 DPS) [world]; Theramore Gloves (271948, -0.44 DPS) [rep]; Marshal's Leather Handgrips (231544, -1.30 DPS) [pvp] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 73.1 attack_power points (21.94 DPS) | yes | Marshal's Leather Cinch (16458, -4.71 DPS) [pvp]; Might of the Timbermaw (19044, -6.94 DPS) [crafted]; Highlander's Leather Girdle (20045, -13.58 DPS, sim-verified) [rep] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | 97.3 attack_power points (29.18 DPS) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Dark Heart Pants (20627, -1.17 DPS) [world]; Grimstitch Pants (273928, -5.57 DPS) [crafted] |
| feet | Grimstitch Boots (273931) | Leatherworking [crafted] | 58.4 attack_power points (17.52 DPS) | yes | Grovewalker Treads (278211, -1.03 DPS) [raid]; Stillwater Striders (278930, -3.19 DPS) [raid]; Foreststalker Treads (278480, -6.88 DPS, sim-verified) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -2.74 DPS) [raid]; Cutthroat's Signet (272408, -4.62 DPS) [vendor]; Naglering (11669, -17.80 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -1.05 DPS) [raid]; Cutthroat's Signet (272408, -2.93 DPS) [vendor]; Ring of the Unliving (20624, -3.81 DPS) [world] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+10.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, -1.20 DPS) [raid]; Prism of Duality (278304, -4.30 DPS) [raid]; Smolderweb's Eye (13213, -5.28 DPS) [dungeon] |
| main_hand | Emerald Dragonfang (20578) | Ysondre [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Electrified Dagger (19100, -28.72 DPS, sim-verified) [rep] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (191.48 DPS) | yes | Alcor's Sunrazor (14555, -17.54 DPS, sim-verified) [world_drop] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -1.20 DPS) [raid]; Precisely Calibrated Boomstick (2100, -1.68 DPS) [world_drop]; Polished Ironwood Crossbow (20599, -1.92 DPS) [world] |

No-known-source sample (15 of 1831, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

## Horde

### Band 60 (undead, 00530201100000000-3200030000000000000-035230031321001151)

Set DPS (verified): 449.1. Weights run: 8.9s. Verify run: 92.4s. 1834 eligible items had no known source.

Race sweep: undead 449.1 ± 0.3, windshaper-skyborne 443.7 ± 0.3, troll 443.2 ± 0.3, orc 443.2 ± 0.3 (dps); the guide race undead is best.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=2.001 ± 0.017, crit=2.176 ± 0.030 per rating point (14 rating = 1%, 30.469 per %), hit=2.775 ± 0.148 per rating point (10 rating = 1%, 27.750 per %), melee_haste=not significant (7.575 ± 2.440)

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Bloodfang Hood (16908) | Onyxia's Lair: Onyxia [raid] | 103.5 attack_power points (15.62 DPS) | yes | Warlord's Leather Helm (231553, +0.00 DPS) [pvp]; Champion's Leather Helm (227057, -1.40 DPS) [pvp]; Outlaw's Collar (279253, -3.72 DPS, sim-verified) [crafted] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-verified (+2.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Mark of Fordring (15411, -1.51 DPS) [quest]; Skywarden Pendant (278298, -1.92 DPS) [raid]; Onyxia Tooth Pendant (18404, -2.49 DPS, sim-verified) [quest] |
| shoulder | Grimstitch Spaulders (273930) | Leatherworking [crafted] | sim-verified (+0.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Champion's Leather Shoulders (227056, +0.00 DPS) [pvp]; Warlord's Leather Spaulders (231551, -0.26 DPS) [pvp]; Darkspear Pauldrons (272105, -0.88 DPS, sim-verified) [vendor] |
| back | Puissant Cape (18541) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Unerring (278412, -1.66 DPS) [raid]; Howler's Furs (272414, -1.81 DPS) [vendor]; Eskhandar's Pelt (18204, -4.43 DPS, sim-verified) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 132.2 attack_power points (19.96 DPS) | yes | Scarletfang Vest (278935, -2.78 DPS, sim-verified) [raid]; Warlord's Leather Breastplate (231549, -3.32 DPS) [pvp]; Darkmantle Tunic (226825, -4.32 DPS) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 49.0 attack_power points (7.40 DPS) | yes | General's Leather Armsplints (16559, -0.15 DPS) [pvp]; Bands of the Abyss (278435, -0.15 DPS) [raid]; Oathbound Bracers (274599, -1.82 DPS) [dungeon] |
| hands | Vaelorian's Clutches (278264) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Leather Mitts (231555, -2.87 DPS) [pvp]; Doomhide Gauntlets (18544, -2.94 DPS) [world]; Grimstitch Gloves (273929, -3.48 DPS) [crafted] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 97.5 attack_power points (14.72 DPS) | yes | Defiler's Leather Girdle (20190, -1.44 DPS, sim-verified) [rep]; General's Leather Girdle (16557, -6.27 DPS) [pvp] |
| legs | Grimstitch Pants (273928) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dark Heart Pants (20627, +0.00 DPS) [world]; General's Leather Legguards (231554, +0.00 DPS) [pvp]; Legionnaire's Leather Legguards (227059, -0.52 DPS) [pvp] |
| feet | Grimstitch Boots (273931) | Leatherworking [crafted] | 72.5 attack_power points (10.95 DPS) | yes | Foreststalker Treads (278480, -0.91 DPS) [raid]; Grovewalker Treads (278211, -2.65 DPS) [raid]; Apprentice's Protective Treads (280078, -3.03 DPS) [dungeon] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -0.69 DPS) [raid]; Cutthroat's Signet (272408, -2.48 DPS) [vendor]; Naglering (11669, -9.72 DPS, sim-verified) [dungeon] |
| finger2 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-verified (+3.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Cutthroat's Signet (272408, -1.62 DPS) [vendor]; Blackstone Ring (17713, -2.83 DPS) [dungeon]; Gloomrunner's Ring (278426, -3.25 DPS, sim-verified) [raid] |
| trinket1 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, -0.09 DPS) [quest]; Prism of Duality (278304, -0.11 DPS) [raid]; The Hanging Thread (278939, -0.60 DPS) [raid] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| main_hand | Emerald Dragonfang (20578) | Ysondre [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; Glacial Blade (19099, -16.08 DPS, sim-verified) [rep] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (96.34 DPS) | yes | Alcor's Sunrazor (14555, -7.34 DPS, sim-verified) [world_drop] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -0.60 DPS) [raid]; Blackcrow (12651, -1.63 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -1.89 DPS) [world_drop] |

No-known-source sample (15 of 1834, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

### Band 60, raid preset (undead, 00530201100000000-3200030000000000000-035230031321001151)

Set DPS (verified): 961.8. Weights run: 9.3s. Verify run: 85.7s. 1834 eligible items had no known source.

Race sweep: undead 961.8 ± 0.6, orc 958.3 ± 0.6, windshaper-skyborne 958.2 ± 0.6, troll 955.7 ± 0.6 (dps); the guide race undead is best.

4 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.100 ± 0.001, agility=1.922 ± 0.011, crit=1.621 ± 0.018 per rating point (14 rating = 1%, 22.688 per %), hit=1.639 ± 0.097 per rating point (10 rating = 1%, 16.387 per %), melee_haste=13.111 ± 1.578

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Outlaw's Collar (279253) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodfang Hood (16908, +0.00 DPS) [raid]; Champion's Leather Helm (227057, +0.00 DPS) [pvp]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Onyxia Tooth Pendant (18404, -1.85 DPS) [quest]; Mark of Fordring (15411, -3.00 DPS) [quest]; Skywarden Pendant (278298, -5.19 DPS) [raid] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | 74.6 attack_power points (22.38 DPS) | yes | Grimstitch Spaulders (273930, -3.37 DPS) [crafted]; Defiler's Leather Shoulders (20194, -3.51 DPS, sim-verified) [rep]; Champion's Leather Shoulders (227056, -4.05 DPS) [pvp] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, +0.00 DPS) [world]; Cape of the Black Baron (13340, -1.04 DPS) [dungeon]; Cloak of the Unerring (278412, -1.78 DPS) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 110.2 attack_power points (33.06 DPS) | yes | Timbermaw Tunic (252484, -4.98 DPS) [crafted]; Scarletfang Vest (278935, -5.05 DPS, sim-verified) [raid]; Breastplate of Bloodthirst (12757, -5.81 DPS) [quest] |
| wrist | Forest Stalker's Bracers (19587) | Warsong Outriders [rep] | 48.6 attack_power points (14.59 DPS) | yes | General's Leather Armsplints (16559, -0.33 DPS) [pvp]; Bands of the Abyss (278435, -0.56 DPS) [raid]; Deepfury Bracers (13120, -4.62 DPS) [world_drop] |
| hands | Vaelorian's Clutches (278264) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Doomhide Gauntlets (18544, +0.00 DPS) [world]; Raider Gloves (272099, -0.44 DPS) [vendor]; General's Leather Mitts (231555, -1.30 DPS) [pvp] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 73.1 attack_power points (21.94 DPS) | yes | General's Leather Girdle (16557, -4.71 DPS) [pvp]; Might of the Timbermaw (19044, -6.94 DPS) [crafted]; Defiler's Leather Girdle (20190, -13.94 DPS, sim-verified) [rep] |
| legs | Grimstitch Pants (273928) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dark Heart Pants (20627, +0.00 DPS) [world]; General's Leather Legguards (231554, +0.00 DPS) [pvp]; Outrider's Leather Pants (22740, -0.66 DPS) [rep] |
| feet | Grimstitch Boots (273931) | Leatherworking [crafted] | 58.4 attack_power points (17.52 DPS) | yes | Grovewalker Treads (278211, -1.03 DPS) [raid]; Stillwater Striders (278930, -3.19 DPS) [raid]; Foreststalker Treads (278480, -5.23 DPS, sim-verified) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -2.74 DPS) [raid]; Cutthroat's Signet (272408, -4.62 DPS) [vendor]; Naglering (11669, -17.34 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -1.05 DPS) [raid]; Cutthroat's Signet (272408, -2.93 DPS) [vendor]; Ring of the Unliving (20624, -3.81 DPS) [world] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+11.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, -1.20 DPS) [raid]; Rune of the Guard Captain (19120, -2.56 DPS) [quest]; Prism of Duality (278304, -4.30 DPS) [raid] |
| main_hand | Emerald Dragonfang (20578) | Ysondre [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; The Lobotomizer (19324, -31.15 DPS, sim-verified) [rep] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (191.48 DPS) | yes | Alcor's Sunrazor (14555, -19.74 DPS, sim-verified) [world_drop] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -1.20 DPS) [raid]; Precisely Calibrated Boomstick (2100, -1.68 DPS) [world_drop]; Polished Ironwood Crossbow (20599, -1.92 DPS) [world] |

No-known-source sample (15 of 1834, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

