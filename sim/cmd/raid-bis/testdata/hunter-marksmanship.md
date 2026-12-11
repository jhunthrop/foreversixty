# Raid BiS: Marksmanship

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (dwarf, 5522000000000000-35305500115003000-510000000000000000)

Set DPS (verified): 185.9. Weights run: 0.8s. Verify run: 1.4s. 1627 eligible items had no known source.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.005, agility=2.000 ± 0.009, crit=1.302 ± 0.249 per rating point (14 rating = 1%, 18.230 per %), hit=0.315 ± 0.055 per rating point (10 rating = 1%, 3.147 per %), melee_haste=not significant (4.590 ± 6.727)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Field Marshal's Chain Greathelm (231562) | Captain Dirgehammer [vendor] | 88.2 ranged_attack_power points (5.04 DPS) | yes | Field Marshal's Chain Helm (231580, -0.11 DPS) [pvp]; Lieutenant Commander's Chain Helm (227066, -0.90 DPS) [pvp]; Lieutenant Commander's Chain Greathelm (227086, -2.07 DPS, sim-verified) [vendor] |
| neck | Medallion of the Dawn (22659) | Epic Armaments of Battle - Friend of the Dawn [quest] | 42.2 ranged_attack_power points (2.41 DPS) | yes | Amulet of the Darkmoon (19491, -0.12 DPS, sim-verified) [quest]; Imperial Jewel (11933, -0.58 DPS) [dungeon]; Pendant of Celerity (22340, -0.68 DPS) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 72.2 ranged_attack_power points (4.12 DPS) | yes | Darkspear Epaulets (272106, +0.00 DPS, sim-verified) [vendor]; Highlander's Leather Shoulders (20059, -0.36 DPS) [rep]; Field Marshal's Chain Pauldrons (231557, -0.86 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | 50.0 ranged_attack_power points (2.85 DPS) | yes | Cloak of the Honor Guard (20073, -0.81 DPS, sim-verified) [rep]; Shifting Cloak (18511, -0.91 DPS) [crafted]; Shadow Prowler's Cloak (22269, -0.91 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | sim-verified (185.9 DPS) | yes | Obsidian Mail Tunic (22191, -0.07 DPS) [crafted]; Field Marshal's Chain Armor (231563, -0.41 DPS) [vendor]; Tunic of Undead Slaying (23089, -9.80 DPS, sim-verified) [world] |
| wrist | Bracers of the Eclipse (18375) | Dire Maul: Prince Tortheldrin [dungeon] | sim-verified (185.9 DPS) | yes | Marshal's Chain Bracers (16461, -0.23 DPS) [pvp]; Forest Stalker's Bracers (19587, -0.34 DPS) [rep]; Wristwraps of Undead Slaying (23093, -3.54 DPS, sim-verified) [world] |
| hands | Marshal's Chain Vices (231578) | Captain Dirgehammer [vendor] | 60.2 ranged_attack_power points (3.44 DPS) | yes | Marshal's Chain Grips (231560, -0.00 DPS) [pvp]; Devilsaur Gauntlets (15063, -0.80 DPS) [crafted]; Raider Gloves (272099, -1.06 DPS, sim-verified) [vendor] |
| waist | Dense Timbermaw Belt (227807) | Meilosh [vendor] | 64.0 ranged_attack_power points (3.65 DPS) | yes | Highlander's Chain Girdle (20043, -0.56 DPS, sim-verified) [rep]; Highlander's Leather Girdle (20045, -0.67 DPS) [rep]; Light Obsidian Belt (22195, -0.79 DPS) [crafted] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 109.6 ranged_attack_power points (6.26 DPS) | yes | Sentinel's Leather Pants (237818, -1.09 DPS) [vendor]; Marshal's Chain Legplates (231558, -1.22 DPS) [vendor]; Marshal's Chain Legguards (231577, -1.33 DPS) [pvp] |
| feet | Marshal's Chain Sabatons (231561) | Captain Dirgehammer [vendor] | 57.1 ranged_attack_power points (3.26 DPS) | yes | Marshal's Chain Greaves (231579, +0.00 DPS, sim-verified) [vendor]; Marshal's Chain Boots (16462, -0.11 DPS) [vendor]; Scalegut Treaders (275618, -0.18 DPS) [crafted] |
| finger1 | Signet Ring of the Bronze Dragonflight (21205) | The Changing of Paths - Protector No More [quest] | sim-verified (185.9 DPS) | yes | Cutthroat's Signet (272408, -1.14 DPS) [vendor]; Tarnished Elven Ring (18500, -1.19 DPS) [dungeon]; Naglering (11669, -6.02 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-verified (185.9 DPS) | yes | Cutthroat's Signet (272408, -0.36 DPS) [vendor]; Tarnished Elven Ring (18500, -0.40 DPS) [dungeon]; Naglering (11669, -4.61 DPS, sim-verified) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (185.9 DPS) | yes | Hand of Justice (11815, +0.00 DPS) [dungeon]; Counterattack Lodestone (18537, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-verified (185.9 DPS) | yes | Hand of Justice (11815, +0.00 DPS) [dungeon]; Counterattack Lodestone (18537, +0.00 DPS) [dungeon]; Devilsaur Eye (19991, -1.01 DPS, sim-verified) [quest] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-verified (185.9 DPS) | yes | Grand Marshal's Glaive (234569, +0.00 DPS) [pvp]; Grand Marshal's Polearm (234570, +0.00 DPS) [vendor]; Electrified Dagger (19100, -6.77 DPS, sim-verified) [rep] |
| off_hand | - | - |  |  |  |
| ranged | Hyper Deluxe Sniper Rifle Mk XVII (279273) | Engineering [crafted] | sim-verified (185.9 DPS) | yes | Grand Marshal's Bullseye (234585, +0.00 DPS) [pvp]; Grand Marshal's Repeater (234586, +0.00 DPS) [pvp]; Dark Iron Rifle (16004, -8.07 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 1627, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4110 Master Hunter's Bow

## Horde

### Band 60 (troll, 5522000000000000-35305500115003000-510000000000000000)

Set DPS (verified): 187.8. Weights run: 0.8s. Verify run: 1.3s. 1616 eligible items had no known source.

Stat weights (normalized to ranged_attack_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): ranged_attack_power=1.000 ± 0.005, agility=2.000 ± 0.009, crit=1.302 ± 0.249 per rating point (14 rating = 1%, 18.230 per %), hit=0.315 ± 0.055 per rating point (10 rating = 1%, 3.147 per %), melee_haste=not significant (4.590 ± 6.727)

| Slot | Item | Source | Score (ranged_attack_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Warlord's Chain Greathelm (231568) | Lady Palanseer [vendor] | 88.2 ranged_attack_power points (5.04 DPS) | yes | Warlord's Chain Helm (231571, +0.00 DPS, sim-verified) [vendor]; Warlord's Chain Helmet (16566, -0.11 DPS) [vendor]; Champion's Chain Greathelm (227080, -0.33 DPS) [vendor] |
| neck | Medallion of the Dawn (22659) | Epic Armaments of Battle - Friend of the Dawn [quest] | 42.2 ranged_attack_power points (2.41 DPS) | yes | Amulet of the Darkmoon (19491, -0.16 DPS, sim-verified) [quest]; Imperial Jewel (11933, -0.58 DPS) [dungeon]; Pendant of Celerity (22340, -0.68 DPS) [dungeon] |
| shoulder | Darkspear Pauldrons (272105) (or Darkspear Epaulets (272106)) | Creeg Bothunk [vendor] | 72.2 ranged_attack_power points (4.12 DPS) | yes | Darkspear Epaulets (272106, +0.00 DPS, sim-verified) [vendor]; Defiler's Leather Shoulders (20194, -0.36 DPS) [rep]; Warlord's Chain Pauldrons (231565, -0.86 DPS) [vendor] |
| back | Cape of the Black Baron (13340) | Stratholme: Baron Rivendare [dungeon] | 50.0 ranged_attack_power points (2.85 DPS) | yes | Deathguard's Cloak (20068, -0.73 DPS, sim-verified) [rep]; Shifting Cloak (18511, -0.91 DPS) [crafted]; Shadow Prowler's Cloak (22269, -0.91 DPS) [dungeon] |
| chest | Dawn Armor (252483) | Leatherworking [crafted] | sim-verified (187.8 DPS) | yes | Obsidian Mail Tunic (22191, -0.07 DPS) [crafted]; Warlord's Chain Armor (231566, -0.41 DPS) [vendor]; Tunic of Undead Slaying (23089, -9.27 DPS, sim-verified) [world] |
| wrist | Bracers of the Eclipse (18375) | Dire Maul: Prince Tortheldrin [dungeon] | sim-verified (187.8 DPS) | yes | General's Chain Wristguards (16570, -0.23 DPS) [pvp]; Forest Stalker's Bracers (19587, -0.34 DPS) [rep]; Wristwraps of Undead Slaying (23093, -3.45 DPS, sim-verified) [world] |
| hands | General's Chain Vices (231575) | Lady Palanseer [vendor] | 60.2 ranged_attack_power points (3.44 DPS) | yes | General's Chain Gloves (16571, +0.00 DPS) [vendor]; General's Chain Grips (231569, -0.31 DPS, sim-verified) [vendor]; Raider Gloves (272099, -0.36 DPS) [vendor] |
| waist | Dense Timbermaw Belt (227807) | Meilosh [vendor] | 64.0 ranged_attack_power points (3.65 DPS) | yes | Defiler's Chain Girdle (20150, -0.59 DPS, sim-verified) [rep]; Defiler's Leather Girdle (20190, -0.67 DPS) [rep]; Light Obsidian Belt (22195, -0.79 DPS) [crafted] |
| legs | Sentinel's Chain Leggings (237819) | Illiyana Moonblaze [vendor] | 109.6 ranged_attack_power points (6.26 DPS) | yes | Sentinel's Leather Pants (237818, -1.09 DPS) [vendor]; General's Chain Legplates (231567, -1.22 DPS) [vendor]; Outrider's Chain Leggings (22673, -1.72 DPS, sim-verified) [rep] |
| feet | General's Chain Greaves (231570) | Lady Palanseer [vendor] | 55.1 ranged_attack_power points (3.15 DPS) | yes | General's Chain Sabatons (231564, +0.00 DPS) [pvp]; Beastmaster's Boots (22061, -0.41 DPS) [quest]; Scalegut Treaders (275618, -2.47 DPS, sim-verified) [crafted] |
| finger1 | Signet Ring of the Bronze Dragonflight (21205) | The Changing of Paths - Protector No More [quest] | sim-verified (187.8 DPS) | yes | Cutthroat's Signet (272408, -1.14 DPS) [vendor]; Tarnished Elven Ring (18500, -1.19 DPS) [dungeon]; Naglering (11669, -5.32 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-verified (187.8 DPS) | yes | Cutthroat's Signet (272408, -0.36 DPS) [vendor]; Tarnished Elven Ring (18500, -0.40 DPS) [dungeon]; Naglering (11669, -4.04 DPS, sim-verified) [dungeon] |
| trinket1 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-verified (187.8 DPS) | yes | Counterattack Lodestone (18537, -3.67 DPS) [dungeon]; Hand of Justice (11815, -3.78 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -4.76 DPS) [crafted] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (187.8 DPS) | yes | Hand of Justice (11815, +0.00 DPS) [dungeon]; Counterattack Lodestone (18537, +0.00 DPS) [dungeon]; Second Wind (11819, -0.87 DPS, sim-verified) [dungeon] |
| main_hand | Legionite Glaive (250619) | Blacksmithing [crafted] | sim-verified (187.8 DPS) | yes | High Warlord's Pig Sticker (234547, +0.00 DPS) [pvp]; High Warlord's Pig Poker (234548, +0.00 DPS) [vendor]; Glacial Blade (19099, -6.02 DPS, sim-verified) [rep] |
| off_hand | - | - |  |  |  |
| ranged | Hyper Deluxe Sniper Rifle Mk XVII (279273) | Engineering [crafted] | sim-verified (187.8 DPS) | yes | High Warlord's Recurve (234559, +0.00 DPS) [pvp]; High Warlord's Crossbow (234560, +0.00 DPS) [pvp]; Dark Iron Rifle (16004, -6.82 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 1616, see the JSON for more): 913 Huge Ogre Sword; 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3038 Archer's Longbow; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings

