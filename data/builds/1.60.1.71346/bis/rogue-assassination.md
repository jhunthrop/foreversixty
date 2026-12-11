# Raid BiS: Assassination

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 00530311251051031-3023030202012200000-000000000000000000)

Set DPS (verified): 386.5. Weights run: 8.1s. Verify run: 82.5s. 1831 eligible items had no known source.

Race sweep: gnome 387.8 ± 0.3, night-elf 386.5 ± 0.3, high-order-skyborne 385.9 ± 0.3, human 385.6 ± 0.3, dwarf 385.5 ± 0.3 (dps); gnome beats the guide race night-elf by 1.3 (0.33%) ± 0.5, beyond error.

3 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=1.000 ± 0.001, agility=1.597 ± 0.030, crit=1.509 ± 0.056 per rating point (14 rating = 1%, 21.127 per %), hit=1.038 ± 0.091 per rating point (10 rating = 1%, 10.384 per %), melee_haste=10.951 ± 1.578

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Outlaw's Collar (279253) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodfang Hood (16908, +0.00 DPS) [raid]; Lieutenant Commander's Leather Helm (227055, +0.00 DPS) [pvp]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp] |
| neck | Seed of Unreason (278271) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mark of Fordring (15411, -1.44 DPS, sim-verified) [quest]; Onyxia Tooth Pendant (18404, -2.13 DPS) [quest]; Beads of Ogre Might (22150, -3.36 DPS) [quest] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | 64.2 attack_power points (9.48 DPS) | yes | Highlander's Leather Shoulders (20059, -0.81 DPS) [rep]; Grimstitch Spaulders (273930, -1.26 DPS) [crafted]; Lieutenant Commander's Leather Shoulders (227054, -1.58 DPS) [pvp] |
| back | Phantom Commander Cloak (278259) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, +0.00 DPS) [world]; Cape of the Black Baron (13340, -0.17 DPS) [dungeon]; Cloak of the Honor Guard (20073, -0.46 DPS) [rep] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | 90.6 attack_power points (13.37 DPS) | yes | Breastplate of Bloodthirst (12757, -2.49 DPS) [quest]; Scarletfang Vest (278935, -2.53 DPS) [raid]; Timbermaw Tunic (252484, -4.87 DPS, sim-verified) [crafted] |
| wrist | Bands of the Abyss (278435) | Hyjal Summit: Gharalis the Abyssal [raid] | 41.5 attack_power points (6.13 DPS) | yes | Forest Stalker's Bracers (19587, -0.03 DPS) [rep]; Marshal's Leather Armsplints (16460, -0.18 DPS) [pvp] |
| hands | Gloves of Holy Might (867) | World drop [world_drop] | sim-verified (+2.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Leather Handgrips (231544, +0.00 DPS) [pvp]; Theramore Gloves (271948, +0.00 DPS) [rep]; Doomhide Gauntlets (18544, -2.04 DPS, sim-verified) [world] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | sim-verified (+3.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Leather Cinch (16458, -0.64 DPS) [pvp]; Might of the Timbermaw (19044, -1.62 DPS) [crafted]; Highlander's Leather Girdle (20045, -3.92 DPS, sim-verified) [rep] |
| legs | Sentinel's Leather Pants (237818) | Illiyana Moonblaze [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dark Heart Pants (20627, +0.00 DPS) [world]; Marshal's Leather Leggings (231548, -0.05 DPS) [pvp]; Devilsaur Leggings (15062, -2.69 DPS) [crafted] |
| feet | Foreststalker Treads (278480) | Hyjal Summit: Elder Minderel [raid] | 49.9 attack_power points (7.36 DPS) | yes | Grovewalker Treads (278211, -0.43 DPS) [raid]; Grimstitch Boots (273931, -0.73 DPS) [crafted]; Pads of the Dread Wolf (13210, -1.46 DPS) [dungeon] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -3.07 DPS) [raid]; Ring of Last Light (278311, -3.10 DPS) [raid]; Naglering (11669, -8.67 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -1.35 DPS) [raid]; Ring of Last Light (278311, -1.39 DPS) [raid]; Ring of the Unliving (20624, -1.77 DPS) [world] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-verified (+5.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Emblem of Slamming (275009, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, -0.59 DPS) [raid]; Emblem of Slamming (275009, -2.95 DPS) [dungeon]; Prism of Duality (278304, -3.18 DPS) [raid] |
| main_hand | Emerald Dragonfang (20578) | Ysondre [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Alcor's Sunrazor (14555, -3.80 DPS, sim-verified) [world_drop] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (94.20 DPS) | yes | Alcor's Sunrazor (14555, -12.43 DPS, sim-verified) [world_drop] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Riphook (12653, -0.35 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -0.39 DPS) [world_drop]; Polished Ironwood Crossbow (20599, -3.27 DPS, sim-verified) [world] |

No-known-source sample (15 of 1831, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

### Band 60, raid preset (night-elf, 00530311251051031-3023030202012200000-000000000000000000)

Set DPS (verified): 956.0. Weights run: 8.7s. Verify run: 86.1s. 1831 eligible items had no known source.

Race sweep: gnome 961.3 ± 0.7, high-order-skyborne 956.2 ± 0.8, night-elf 956.0 ± 0.8, human 953.6 ± 0.7, dwarf 949.5 ± 0.7 (dps); gnome beats the guide race night-elf by 5.3 (0.55%) ± 1.1, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=1.100 ± 0.002, agility=2.251 ± 0.028, crit=2.448 ± 0.047 per rating point (14 rating = 1%, 34.272 per %), hit=5.417 ± 0.247 per rating point (10 rating = 1%, 54.167 per %), melee_haste=41.723 ± 1.612

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mask of the Unforgiven (13404, +0.00 DPS) [dungeon]; Field Marshal's Leather Mask (231545, +0.00 DPS) [pvp]; Mask of Festering Madness (278237, -20.01 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blazefury Medallion (17111, +0.00 DPS) [world]; Skywarden Pendant (278298, -2.37 DPS) [raid]; Beads of Ogre Might (22150, -2.96 DPS) [quest] |
| shoulder | Theramore Pauldrons (271955) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lieutenant Commander's Leather Shoulders (227054, +0.00 DPS) [pvp]; Field Marshal's Leather Epaulets (231547, +0.00 DPS) [pvp]; Truestrike Shoulders (12927, -9.75 DPS, sim-verified) [dungeon] |
| back | Eskhandar's Pelt (18204) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, +0.00 DPS) [world]; Cloak of the Unerring (278412, -0.23 DPS) [raid]; Howler's Furs (272414, -0.71 DPS) [vendor] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Scarletfang Vest (278935, +0.00 DPS) [raid]; Darkmantle Tunic (226825, -2.36 DPS) [quest]; Field Marshal's Leather Chestpiece (231543, -2.82 DPS) [pvp] |
| wrist | Darkmantle Bracers (226830) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackmist Armguards (12966, +0.00 DPS) [dungeon]; Forest Stalker's Bracers (19587, +0.00 DPS) [rep]; Oathbound Bracers (274599, -23.80 DPS, sim-verified) [dungeon] |
| hands | Darkmantle Gloves (226850) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Leather Handgrips (231544, +0.00 DPS) [pvp]; Grimstitch Gloves (273929, +0.00 DPS) [crafted]; Vaelorian's Clutches (278264, -16.64 DPS, sim-verified) [raid] |
| waist | Darkmantle Belt (226832) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Highlander's Leather Girdle (20045, +0.00 DPS) [rep]; Wildkeeper's Cord (278204, +0.00 DPS) [raid]; Assassin's Waistguard (272395, -10.91 DPS, sim-verified) [vendor] |
| legs | Grimstitch Pants (273928) | Leatherworking [crafted] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Leather Leggings (231548, +0.00 DPS) [pvp]; Sentinel's Leather Pants (237818, -1.45 DPS, sim-verified) [vendor]; Knight-Captain's Leather Legguards (23299, -2.18 DPS) [vendor] |
| feet | Grimstitch Boots (273931) | Leatherworking [crafted] | 106.8 attack_power points (12.17 DPS) | yes | Foreststalker Treads (278480, -3.65 DPS) [raid]; Shadowcraft Boots (16711, -4.93 DPS) [dungeon]; Summitrider Footpads (278274, -5.47 DPS, sim-verified) [raid] |
| finger1 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -2.83 DPS) [vendor]; Blackstone Ring (17713, -4.14 DPS) [dungeon]; Naglering (11669, -15.62 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -1.91 DPS) [vendor]; Blackstone Ring (17713, -3.22 DPS) [dungeon]; Loop of Lingering Echoes (278433, -3.66 DPS) [raid] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Emerald Dragonfang (20578) | Ysondre [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Dirk (234582, +0.00 DPS) [pvp]; Grand Marshal's Shiv (235479, +0.00 DPS) [vendor]; Alcor's Sunrazor (14555, -15.68 DPS, sim-verified) [world_drop] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (72.68 DPS) | yes | Alcor's Sunrazor (14555, -23.67 DPS, sim-verified) [world_drop] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -0.46 DPS) [raid]; Blackcrow (12651, -1.44 DPS) [dungeon]; Dark Iron Rifle (16004, -7.52 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 1831, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4797 Fiery Cloak; 4798 Heavy Runed Cloak

## Horde

### Band 60 (undead, 00530311251051031-3023030202012200000-000000000000000000)

Set DPS (verified): 387.6. Weights run: 8.1s. Verify run: 93.8s. 1834 eligible items had no known source.

Race sweep: undead 387.6 ± 0.3, windshaper-skyborne 382.2 ± 0.3, troll 381.7 ± 0.3, orc 380.4 ± 0.3 (dps); the guide race undead is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=1.000 ± 0.002, agility=1.781 ± 0.020, crit=1.971 ± 0.037 per rating point (14 rating = 1%, 27.594 per %), hit=4.276 ± 0.196 per rating point (10 rating = 1%, 42.755 per %), melee_haste=37.570 ± 1.744

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shadowcraft Cap (16707) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mask of the Unforgiven (13404, +0.00 DPS) [dungeon]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp]; Mask of Festering Madness (278237, -7.28 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Beads of Ogre Might (22150, -1.01 DPS) [quest]; Skywarden Pendant (278298, -1.06 DPS) [raid]; Seed of Unreason (278271, -1.21 DPS) [raid] |
| shoulder | Shadowcraft Spaulders (16708) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Champion's Leather Shoulders (227056, +0.00 DPS) [pvp]; Warlord's Leather Spaulders (231551, +0.00 DPS) [pvp]; Truestrike Shoulders (12927, -9.62 DPS, sim-verified) [dungeon] |
| back | Howler's Furs (272414) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, +0.00 DPS) [world]; Eskhandar's Pelt (18204, -0.03 DPS) [raid]; Cloak of the Unerring (278412, -0.03 DPS) [raid] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Scarletfang Vest (278935, +0.00 DPS) [raid]; Darkmantle Tunic (226825, -1.06 DPS) [quest]; Warlord's Leather Breastplate (231549, -1.23 DPS) [pvp] |
| wrist | Shadowcraft Bracers (16710) | Scholomance: Scholomance Occultist [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackmist Armguards (12966, +0.00 DPS) [dungeon]; Forest Stalker's Bracers (19587, +0.00 DPS) [rep]; Oathbound Bracers (274599, -11.19 DPS, sim-verified) [dungeon] |
| hands | Shadowcraft Gloves (16712) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Leather Mitts (231555, +0.00 DPS) [pvp]; Vaelorian's Clutches (278264, +0.00 DPS) [raid]; Doomhide Gauntlets (18544, -6.70 DPS, sim-verified) [world] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 122.9 attack_power points (7.71 DPS) | yes | Defiler's Leather Girdle (20190, -3.85 DPS) [rep]; General's Leather Girdle (16557, -4.40 DPS) [pvp]; Wildkeeper's Cord (278204, -5.83 DPS, sim-verified) [raid] |
| legs | Dark Heart Pants (20627) | Lethon [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Leather Legguards (227059, +0.00 DPS) [pvp]; General's Leather Legguards (231554, +0.00 DPS) [pvp]; Grimstitch Pants (273928, -2.45 DPS, sim-verified) [crafted] |
| feet | Shadowcraft Boots (16711) | Scholomance: Rattlegore [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Summitrider Footpads (278274, +0.00 DPS) [raid]; Foreststalker Treads (278480, +0.00 DPS) [raid]; Grimstitch Boots (273931, -8.12 DPS, sim-verified) [crafted] |
| finger1 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -1.23 DPS) [vendor]; Loop of Lingering Echoes (278433, -1.49 DPS) [raid]; Naglering (11669, -6.57 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -1.05 DPS) [vendor]; Loop of Lingering Echoes (278433, -1.30 DPS) [raid]; Blackstone Ring (17713, -1.36 DPS) [dungeon] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-verified (+3.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid]; Heart of Wyrmthalak (22321, -3.88 DPS, sim-verified) [dungeon] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid] |
| main_hand | Emerald Dragonfang (20578) | Ysondre [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; Alcor's Sunrazor (14555, -2.17 DPS, sim-verified) [world_drop] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (40.05 DPS) | yes | Alcor's Sunrazor (14555, -14.50 DPS, sim-verified) [world_drop] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -0.25 DPS) [raid]; Blackcrow (12651, -0.81 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -1.91 DPS) [world_drop] |

No-known-source sample (15 of 1834, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

### Band 60, raid preset (undead, 00530311251051031-3023030202012200000-000000000000000000)

Set DPS (verified): 962.7. Weights run: 8.7s. Verify run: 81.7s. 1834 eligible items had no known source.

Race sweep: undead 962.7 ± 0.7, windshaper-skyborne 958.5 ± 0.7, orc 956.6 ± 0.7, troll 956.1 ± 0.7 (dps); the guide race undead is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.002, strength=1.100 ± 0.002, agility=2.251 ± 0.028, crit=2.448 ± 0.047 per rating point (14 rating = 1%, 34.272 per %), hit=5.417 ± 0.247 per rating point (10 rating = 1%, 54.167 per %), melee_haste=41.723 ± 1.612

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Darkmantle Cap (226829) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mask of the Unforgiven (13404, +0.00 DPS) [dungeon]; Warlord's Leather Helm (231553, +0.00 DPS) [pvp]; Mask of Festering Madness (278237, -32.72 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skywarden Pendant (278298, -2.37 DPS) [raid]; Beads of Ogre Might (22150, -2.96 DPS) [quest]; Blazefury Medallion (17111, -8.78 DPS, sim-verified) [world] |
| shoulder | Darkspear Pauldrons (272105) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Champion's Leather Shoulders (227056, +0.00 DPS) [pvp]; Warlord's Leather Spaulders (231551, +0.00 DPS) [pvp]; Truestrike Shoulders (12927, -8.96 DPS, sim-verified) [dungeon] |
| back | Eskhandar's Pelt (18204) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, +0.00 DPS) [world]; Cloak of the Unerring (278412, -0.23 DPS) [raid]; Howler's Furs (272414, -0.71 DPS) [vendor] |
| chest | Darkmantle Tunic (226825) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Scarletfang Vest (278935, +0.00 DPS) [raid]; Warlord's Leather Breastplate (231549, -0.46 DPS) [pvp]; Dawn Armor (252483, -20.52 DPS, sim-verified) [crafted] |
| wrist | Darkmantle Bracers (226830) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackmist Armguards (12966, +0.00 DPS) [dungeon]; Forest Stalker's Bracers (19587, +0.00 DPS) [rep]; Oathbound Bracers (274599, -34.02 DPS, sim-verified) [dungeon] |
| hands | Darkmantle Gloves (226850) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Leather Mitts (231555, +0.00 DPS) [pvp]; Grimstitch Gloves (273929, +0.00 DPS) [crafted]; Vaelorian's Clutches (278264, -28.15 DPS, sim-verified) [raid] |
| waist | Assassin's Waistguard (272395) | Pix Xizzix [vendor] | 155.6 attack_power points (17.72 DPS) | yes | Defiler's Leather Girdle (20190, -9.94 DPS) [rep]; General's Leather Girdle (16557, -10.62 DPS) [pvp]; Wildkeeper's Cord (278204, -15.92 DPS, sim-verified) [raid] |
| legs | Grimstitch Pants (273928) | Leatherworking [crafted] | 141.6 attack_power points (16.13 DPS) | yes | General's Leather Legguards (231554, +0.00 DPS) [pvp]; Legionnaire's Leather Legguards (227059, -2.18 DPS) [pvp]; Plaguehound Leggings (18736, -8.94 DPS, sim-verified) [dungeon] |
| feet | Grimstitch Boots (273931) | Leatherworking [crafted] | 106.8 attack_power points (12.17 DPS) | yes | Foreststalker Treads (278480, -3.65 DPS) [raid]; Shadowcraft Boots (16711, -4.93 DPS) [dungeon]; Summitrider Footpads (278274, -14.66 DPS, sim-verified) [raid] |
| finger1 | Gloomrunner's Ring (278426) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cutthroat's Signet (272408, -2.83 DPS) [vendor]; Blackstone Ring (17713, -4.14 DPS) [dungeon]; Naglering (11669, -19.96 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blackstone Ring (17713, -3.22 DPS) [dungeon]; Cutthroat's Signet (272408, -3.53 DPS, sim-verified) [vendor]; Loop of Lingering Echoes (278433, -3.66 DPS) [raid] |
| trinket1 | Hand of Justice (11815) | Blackrock Depths: Emperor Dagran Thaurissan [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, -3.87 DPS, sim-verified) [raid] |
| trinket2 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Emerald Dragonfang (20578) | Ysondre [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Razor (234556, +0.00 DPS) [pvp]; High Warlord's Shiv (235478, +0.00 DPS) [vendor]; Alcor's Sunrazor (14555, -24.59 DPS, sim-verified) [world_drop] |
| off_hand | Felstriker (12590) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 638.2 attack_power points (72.68 DPS) | yes | Alcor's Sunrazor (14555, -29.37 DPS, sim-verified) [world_drop] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -0.46 DPS) [raid]; Blackcrow (12651, -1.44 DPS) [dungeon]; Precisely Calibrated Boomstick (2100, -4.02 DPS) [world_drop] |

No-known-source sample (15 of 1834, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 4110 Master Hunter's Bow; 4111 Master Hunter's Rifle; 4116 Olmann Sewar; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4763 Blackwood Recurve Bow; 4988 Burning Obsidian Band

