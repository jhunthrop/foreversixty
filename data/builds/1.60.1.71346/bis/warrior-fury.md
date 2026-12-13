# Raid BiS: Fury

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 30323013002000000-050530025122100231-200000000000000000)

Set DPS (verified): 386.0. Weights run: 6.3s. Verify run: 115.3s. 2577 eligible items had no known source.

Race sweep: night-elf 386.0 ± 0.4, human 384.7 ± 0.4, high-order-skyborne 384.6 ± 0.4, gnome 382.0 ± 0.4, dwarf 381.8 ± 0.4 (dps); the guide race night-elf is best.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=2.000 ± 0.002, agility=1.304 ± 0.073, crit=1.867 ± 0.104 per rating point (14 rating = 1%, 26.141 per %), hit=1.743 ± 0.185 per rating point (10 rating = 1%, 17.435 per %), melee_haste=15.470 ± 2.017

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 123.2 attack_power points (19.18 DPS) | yes | Lieutenant Commander's Plate Helm (23314, -5.85 DPS) [vendor]; Moon Guard Warhelm (278524, -11.96 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-verified (+0.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Mark of Fordring (15411, -0.09 DPS) [quest]; Riptide Pendant (278933, -0.09 DPS) [raid]; Seed of Unreason (278271, -0.74 DPS, sim-verified) [raid] |
| shoulder | Thundercrest Pauldrons (278297) | Hyjal Summit: Sylvestris Dusksong [raid] | 78.5 attack_power points (12.22 DPS) | yes | Field Marshal's Plate Shoulderguards (231537, -0.65 DPS) [pvp]; Theramore Epaulets (271956, -2.67 DPS) [rep]; Theramore Pauldrons (271955, -2.67 DPS, sim-verified) [rep] |
| back | Cloak of the Unerring (278412) | Hyjal Summit: Tracker Stillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, +0.00 DPS) [world]; Howler's Furs (272414, -1.73 DPS) [vendor]; Eskhandar's Pelt (18204, -2.02 DPS) [raid] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Vest of the Lightless Sky (278509, -2.85 DPS, sim-verified) [raid]; Dawn Armor (252483, -3.71 DPS) [crafted]; Savage Gladiator Chain (11726, -4.07 DPS) [dungeon] |
| wrist | Bearclaw Bracers (278322) | Hyjal Summit: Elder Minderel [raid] | 52.1 attack_power points (8.12 DPS) | yes | Forest Stalker's Bracers (19587, -0.84 DPS) [rep]; Battleborn Armbraces (12936, -1.33 DPS) [dungeon]; Berserker Bracers (19578, -2.03 DPS, sim-verified) [rep] |
| hands | Grips of Fading Life (278239) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Starbreaker Gauntlets (278496, -2.97 DPS) [raid]; Theramore Gauntlets (271940, -3.56 DPS) [rep]; Gloves of Holy Might (867, -4.38 DPS, sim-verified) [world_drop] |
| waist | Shattering Star Girdle (278303) | Hyjal Summit: Anara Chillwind [raid] | sim-verified (+0.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Plate Girdle (16482, -0.19 DPS) [pvp]; Warbelt of the Wildlord (279497, -0.74 DPS, sim-verified) [raid]; Might of the Timbermaw (19044, -1.03 DPS) [crafted] |
| legs | Sentinel's Plate Legguards (237825) | Illiyana Moonblaze [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sentinel's Chain Leggings (237819, -1.30 DPS) [vendor]; Marshal's Plate Legguards (231540, -2.18 DPS) [pvp]; Dark Heart Pants (20627, -3.65 DPS) [world] |
| feet | Greaves of Glory (273947) | Blacksmithing [crafted] | 68.1 attack_power points (10.61 DPS) | yes | Marshal's Plate Boots (231539, +0.00 DPS) [pvp]; Pulsewalker Boots (278919, -0.65 DPS, sim-verified) [raid]; Grovewalker Treads (278211, -1.88 DPS) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Last Light (278311, -0.93 DPS) [raid]; Gloomrunner's Ring (278426, -2.97 DPS) [raid]; Naglering (11669, -10.80 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -2.25 DPS) [raid]; Magni's Will (12548, -2.71 DPS) [quest]; Ring of Last Light (278311, -3.49 DPS, sim-verified) [raid] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; The Hanging Thread (278939, +0.00 DPS) [raid]; Behemoth Bones (280065, +0.00 DPS) [dungeon] |
| main_hand | Empyrean Demolisher (17112) | Lord Kazzak [world] | sim-verified (+5.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Grand Marshal's Swiftblade (234579, +0.00 DPS) [pvp]; Grand Marshal's Bonecracker (235480, +0.00 DPS) [vendor]; Hammer of Bestial Fury (20580, -5.04 DPS, sim-verified) [world] |
| off_hand | Eskhandar's Left Claw (18202) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Left Hand Blade (234584, +0.00 DPS) [pvp]; Dal'Rend's Tribal Guardian (12939, -16.04 DPS) [dungeon]; Claw of Celebras (17738, -31.18 DPS) [dungeon] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -0.62 DPS) [raid]; Bloodseeker (19107, -0.98 DPS) [quest]; Polished Ironwood Crossbow (20599, -1.16 DPS) [world] |

No-known-source sample (15 of 2577, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4110 Master Hunter's Bow

### Band 60, raid preset (night-elf, 30323013002000000-050530025122100231-200000000000000000)

Set DPS (verified): 1130.6. Weights run: 5.6s. Verify run: 112.0s. 2577 eligible items had no known source.

Race sweep: high-order-skyborne 1136.9 ± 1.1, night-elf 1130.6 ± 1.1, human 1129.8 ± 1.1, gnome 1128.9 ± 1.2, dwarf 1126.2 ± 1.1 (dps); high-order-skyborne beats the guide race night-elf by 6.3 (0.55%) ± 1.6, beyond error.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=2.200 ± 0.002, agility=1.154 ± 0.077, crit=1.476 ± 0.104 per rating point (14 rating = 1%, 20.667 per %), hit=3.321 ± 0.237 per rating point (10 rating = 1%, 33.207 per %), melee_haste=24.290 ± 2.627

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 147.3 attack_power points (44.86 DPS) | yes | Lieutenant Commander's Plate Helm (23314, -14.39 DPS) [vendor]; Greathelm of the Colossus (278258, -31.03 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Beads of Ogre Might (22150, -1.44 DPS) [quest]; Seed of Unreason (278271, -1.61 DPS) [raid]; Blazefury Medallion (17111, -20.65 DPS, sim-verified) [world] |
| shoulder | Thundercrest Pauldrons (278297) | Hyjal Summit: Sylvestris Dusksong [raid] | 97.5 attack_power points (29.70 DPS) | yes | Field Marshal's Plate Shoulderguards (231537, -1.91 DPS) [pvp]; Twin Fang Mantle (278660, -9.01 DPS) [raid]; Truestrike Shoulders (12927, -17.16 DPS, sim-verified) [dungeon] |
| back | Cloak of the Unerring (278412) | Hyjal Summit: Tracker Stillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, -0.33 DPS) [world]; Howler's Furs (272414, -3.98 DPS) [vendor]; Eskhandar's Pelt (18204, -6.21 DPS) [raid] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Breastplate of Bloodthirst (12757, -3.03 DPS) [quest]; Dawn Armor (252483, -5.32 DPS) [crafted]; Scarletfang Vest (278935, -15.37 DPS, sim-verified) [raid] |
| wrist | Battleborn Armbraces (12936) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 53.9 attack_power points (16.40 DPS) | yes | Spike Crested Bracers (280061, -1.21 DPS) [dungeon]; Bearclaw Bracers (278322, -1.40 DPS) [raid]; Berserker Bracers (19578, -8.57 DPS, sim-verified) [rep] |
| hands | Gauntlets of Glory (273945) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; Vaelorian's Clutches (278264, +0.00 DPS) [raid]; Grips of Fading Life (278239, -20.00 DPS, sim-verified) [raid] |
| waist | Shattering Star Girdle (278303) | Hyjal Summit: Anara Chillwind [raid] | 72.5 attack_power points (22.06 DPS) | yes | Warbelt of the Wildlord (279497, -0.43 DPS) [raid]; Marshal's Plate Girdle (16482, -1.10 DPS) [pvp]; Girdle of the Drowned (278424, -1.24 DPS) [raid] |
| legs | Sentinel's Plate Legguards (237825) | Illiyana Moonblaze [vendor] | sim-verified (+18.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Plate Legguards (231540, -4.69 DPS) [pvp]; Sentinel's Chain Leggings (237819, -5.79 DPS) [vendor]; Sentinel's Lamellar Legguards (22753, -10.31 DPS) [rep] |
| feet | Greaves of Glory (273947) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Plate Boots (231539, +0.00 DPS) [pvp]; Bloodmail Boots (14616, -1.41 DPS) [dungeon]; Ashleaf Treads (278409, -24.69 DPS, sim-verified) [raid] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -0.93 DPS) [raid]; Ring of Last Light (278311, -4.33 DPS) [raid]; Naglering (11669, -29.88 DPS, sim-verified) [dungeon] |
| finger2 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Last Light (278311, -0.91 DPS) [raid]; Blackstone Ring (17713, -1.05 DPS) [dungeon]; Gloomrunner's Ring (278426, -9.72 DPS, sim-verified) [raid] |
| trinket1 | Blackhand's Breadth (13965) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; Hand of Justice (11815, -7.92 DPS, sim-verified) [dungeon] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, +0.00 DPS) [raid]; Smolderweb's Eye (13213, -0.24 DPS) [dungeon]; The Hanging Thread (278939, -1.22 DPS) [raid] |
| main_hand | Empyrean Demolisher (17112) | Lord Kazzak [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Swiftblade (234579, +0.00 DPS) [pvp]; Grand Marshal's Bonecracker (235480, +0.00 DPS) [vendor]; Vis'kag the Bloodletter (17075, -65.51 DPS, sim-verified) [raid] |
| off_hand | Eskhandar's Left Claw (18202) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Left Hand Blade (234584, +0.00 DPS) [pvp]; Emerald Dragonfang (20578, -7.59 DPS, sim-verified) [world]; Dal'Rend's Tribal Guardian (12939, -31.42 DPS) [dungeon] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -1.22 DPS) [raid]; Blackcrow (12651, -4.22 DPS) [dungeon]; Bloodseeker (19107, -6.55 DPS) [quest] |

No-known-source sample (15 of 2577, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4110 Master Hunter's Bow

## Horde

### Band 60 (undead, 30323013002000000-050530025122100231-200000000000000000)

Set DPS (verified): 386.1. Weights run: 6.3s. Verify run: 114.6s. 2567 eligible items had no known source.

Race sweep: undead 386.1 ± 0.4, windshaper-skyborne 382.4 ± 0.4, troll 380.2 ± 0.4, orc 379.3 ± 0.4, tauren 376.7 ± 0.4 (dps); the guide race undead is best.

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=2.000 ± 0.002, agility=1.304 ± 0.073, crit=1.867 ± 0.104 per rating point (14 rating = 1%, 26.141 per %), hit=1.743 ± 0.185 per rating point (10 rating = 1%, 17.435 per %), melee_haste=15.470 ± 2.017

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 123.2 attack_power points (19.18 DPS) | yes | Champion's Plate Helm (227043, -5.85 DPS) [pvp]; Warlord's Plate Headpiece (231535, -6.39 DPS) [pvp]; Moon Guard Warhelm (278524, -8.53 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-verified (+2.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Mark of Fordring (15411, -0.09 DPS) [quest]; Riptide Pendant (278933, -0.09 DPS) [raid]; Seed of Unreason (278271, -2.44 DPS, sim-verified) [raid] |
| shoulder | Thundercrest Pauldrons (278297) | Hyjal Summit: Sylvestris Dusksong [raid] | 78.5 attack_power points (12.22 DPS) | yes | Warlord's Plate Shoulders (231534, -0.65 DPS) [pvp]; Darkspear Epaulets (272106, -2.67 DPS) [vendor]; Darkspear Pauldrons (272105, -2.77 DPS, sim-verified) [vendor] |
| back | Puissant Cape (18541) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of the Unerring (278412, -0.14 DPS) [raid]; Howler's Furs (272414, -1.87 DPS) [vendor]; Eskhandar's Pelt (18204, -2.16 DPS) [raid] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Vest of the Lightless Sky (278509, -2.27 DPS, sim-verified) [raid]; Dawn Armor (252483, -3.71 DPS) [crafted]; Savage Gladiator Chain (11726, -4.07 DPS) [dungeon] |
| wrist | Bearclaw Bracers (278322) | Hyjal Summit: Elder Minderel [raid] | 52.1 attack_power points (8.12 DPS) | yes | Berserker Bracers (19578, -0.58 DPS) [rep]; Forest Stalker's Bracers (19587, -0.84 DPS) [rep]; Battleborn Armbraces (12936, -1.33 DPS) [dungeon] |
| hands | Grips of Fading Life (278239) | Hyjal Summit: Ancient of Decay [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Starbreaker Gauntlets (278496, -2.77 DPS, sim-verified) [raid]; Raider Gauntlets (272095, -3.56 DPS) [vendor]; Gemcutter's Grips (278918, -3.59 DPS) [raid] |
| waist | Shattering Star Girdle (278303) | Hyjal Summit: Anara Chillwind [raid] | sim-verified (+1.8 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Plate Girdle (16547, -0.19 DPS) [pvp]; Might of the Timbermaw (19044, -1.03 DPS) [crafted]; Warbelt of the Wildlord (279497, -1.80 DPS, sim-verified) [raid] |
| legs | Outrider's Plate Legguards (22651) | Warsong Outriders [rep] | sim-verified (+1.8 DPS vs the runner-up, not corroborated against the finished set) | yes | General's Plate Leggings (231533, +0.00 DPS) [pvp]; Undertow Legplates (278932, -0.99 DPS) [raid]; Dark Heart Pants (20627, -1.84 DPS, sim-verified) [world] |
| feet | Greaves of Glory (273947) | Blacksmithing [crafted] | 68.1 attack_power points (10.61 DPS) | yes | General's Plate Boots (231531, +0.00 DPS) [pvp]; Pulsewalker Boots (278919, -1.67 DPS) [raid]; Grovewalker Treads (278211, -1.88 DPS) [raid] |
| finger1 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Last Light (278311, -0.93 DPS) [raid]; Gloomrunner's Ring (278426, -2.97 DPS) [raid]; Naglering (11669, -9.02 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -2.25 DPS) [raid]; Legionnaire's Band (19510, -3.00 DPS) [rep]; Ring of Last Light (278311, -4.07 DPS, sim-verified) [raid] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Lucky Shovelnose Tuft (280060, +0.00 DPS) [dungeon]; Behemoth Bones (280065, -2.95 DPS, sim-verified) [dungeon] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Hanging Thread (278939, +0.00 DPS) [raid]; Lucky Shovelnose Tuft (280060, -0.65 DPS) [dungeon]; Behemoth Bones (280065, -2.29 DPS, sim-verified) [dungeon] |
| main_hand | Empyrean Demolisher (17112) | Lord Kazzak [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Quickblade (234553, +0.00 DPS) [pvp]; High Warlord's Hacker (235476, +0.00 DPS) [vendor]; Hammer of Bestial Fury (20580, -5.56 DPS, sim-verified) [world] |
| off_hand | Ironwood Blade (279259) | Blacksmithing [crafted] | sim-verified (+2.2 DPS vs the runner-up, not corroborated against the finished set) | yes | High Warlord's Left Claw (234558, +0.00 DPS) [pvp]; Eskhandar's Left Claw (18202, -2.04 DPS) [world]; Emerald Dragonfang (20578, -2.24 DPS, sim-verified) [world] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -0.62 DPS) [raid]; Bloodseeker (19107, -0.98 DPS) [quest]; Polished Ironwood Crossbow (20599, -1.16 DPS) [world] |

No-known-source sample (15 of 2567, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

### Band 60, raid preset (undead, 30323013002000000-050530025122100231-200000000000000000)

Set DPS (verified): 1121.1. Weights run: 5.6s. Verify run: 109.4s. 2567 eligible items had no known source.

Race sweep: windshaper-skyborne 1124.5 ± 1.1, undead 1121.1 ± 1.1, orc 1120.7 ± 1.2, troll 1120.5 ± 1.1, tauren 1107.7 ± 1.1 (dps); windshaper-skyborne beats the guide race undead by 3.4 (0.30%) ± 1.6, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): attack_power=1.000 ± 0.001, strength=2.200 ± 0.002, agility=1.154 ± 0.077, crit=1.476 ± 0.104 per rating point (14 rating = 1%, 20.667 per %), hit=3.321 ± 0.237 per rating point (10 rating = 1%, 33.207 per %), melee_haste=24.290 ± 2.627

| Slot | Item | Source | Score (attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Lionheart Helm (12640) | Blacksmithing [crafted] | 147.3 attack_power points (44.86 DPS) | yes | Champion's Plate Helm (227043, -14.39 DPS) [pvp]; Fury Visor (20521, -16.40 DPS) [quest]; Greathelm of the Colossus (278258, -23.08 DPS, sim-verified) [raid] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Beads of Ogre Might (22150, -1.44 DPS) [quest]; Seed of Unreason (278271, -1.61 DPS) [raid]; Blazefury Medallion (17111, -16.75 DPS, sim-verified) [world] |
| shoulder | Thundercrest Pauldrons (278297) | Hyjal Summit: Sylvestris Dusksong [raid] | 97.5 attack_power points (29.70 DPS) | yes | Warlord's Plate Shoulders (231534, -1.91 DPS) [pvp]; Twin Fang Mantle (278660, -9.01 DPS) [raid]; Truestrike Shoulders (12927, -15.04 DPS, sim-verified) [dungeon] |
| back | Cloak of the Unerring (278412) | Hyjal Summit: Tracker Stillwind [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Puissant Cape (18541, -0.33 DPS) [world]; Howler's Furs (272414, -3.98 DPS) [vendor]; Eskhandar's Pelt (18204, -6.21 DPS) [raid] |
| chest | Timbermaw Tunic (252484) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Breastplate of Bloodthirst (12757, -3.03 DPS) [quest]; Dawn Armor (252483, -5.32 DPS) [crafted]; Scarletfang Vest (278935, -13.21 DPS, sim-verified) [raid] |
| wrist | Battleborn Armbraces (12936) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 53.9 attack_power points (16.40 DPS) | yes | Spike Crested Bracers (280061, -1.21 DPS) [dungeon]; Bearclaw Bracers (278322, -1.40 DPS) [raid]; Berserker Bracers (19578, -11.15 DPS, sim-verified) [rep] |
| hands | Gauntlets of Glory (273945) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trueaim Gauntlets (13255, +0.00 DPS) [dungeon]; Vaelorian's Clutches (278264, +0.00 DPS) [raid]; Grips of Fading Life (278239, -12.73 DPS, sim-verified) [raid] |
| waist | Shattering Star Girdle (278303) | Hyjal Summit: Anara Chillwind [raid] | 72.5 attack_power points (22.06 DPS) | yes | Warbelt of the Wildlord (279497, -0.43 DPS) [raid]; General's Plate Girdle (16547, -1.10 DPS) [pvp]; Girdle of the Drowned (278424, -1.24 DPS) [raid] |
| legs | Outrider's Plate Legguards (22651) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Plate Leggings (231533, +0.00 DPS) [pvp]; Outrider's Chain Leggings (22673, -6.46 DPS) [rep]; Legplates of Glory (273944, -7.62 DPS, sim-verified) [crafted] |
| feet | Greaves of Glory (273947) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Plate Boots (231531, +0.00 DPS) [pvp]; Bloodmail Boots (14616, -1.41 DPS) [dungeon]; Ashleaf Treads (278409, -19.02 DPS, sim-verified) [raid] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, -0.93 DPS) [raid]; Ring of Last Light (278311, -4.33 DPS) [raid]; Naglering (11669, -24.49 DPS, sim-verified) [dungeon] |
| finger2 | Loop of Lingering Echoes (278433) | Hyjal Summit: Gharalis the Abyssal [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloomrunner's Ring (278426, +0.00 DPS) [raid]; Ring of Last Light (278311, -0.91 DPS) [raid]; Blackstone Ring (17713, -1.05 DPS) [dungeon] |
| trinket1 | Blackhand's Breadth (13965) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Behemoth Bones (280065) | Blackmaw Hold: Blackmaw Behemoth [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Prism of Duality (278304, +0.00 DPS) [raid]; The Hanging Thread (278939, +0.00 DPS) [raid] |
| main_hand | Empyrean Demolisher (17112) | Lord Kazzak [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Quickblade (234553, +0.00 DPS) [pvp]; High Warlord's Hacker (235476, +0.00 DPS) [vendor]; Teebu's Blazing Longsword (1728, -47.06 DPS, sim-verified) [world_drop] |
| off_hand | Eskhandar's Left Claw (18202) | Azuregos [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Left Claw (234558, +0.00 DPS) [pvp]; Dal'Rend's Tribal Guardian (12939, -31.42 DPS) [dungeon]; Claw of Celebras (17738, -61.01 DPS) [dungeon] |
| ranged | Crystalstring Hornbow (278666) | The Barrow Deeps: Chillhowl [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wraithfang Knives (278260, -1.22 DPS) [raid]; Blackcrow (12651, -4.22 DPS) [dungeon]; Bloodseeker (19107, -6.55 DPS) [quest] |

No-known-source sample (15 of 2567, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

