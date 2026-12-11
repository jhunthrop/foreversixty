# Raid BiS: Elemental

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (dwarf, 5500331220001351-055000000000000000-0530020000000000)

Set DPS (verified): 304.5. Weights run: 4.6s. Verify run: 39.1s. 2493 eligible items had no known source.

Race sweep: dwarf 304.5 ± 0.5 (dps); the guide race dwarf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=1.054 ± 0.026, crit=0.431 ± 0.011 per rating point (14 rating = 1%, 6.031 per %), hit=0.732 ± 0.045 per rating point (10 rating = 1%, 7.322 per %), spell_haste=not significant (-0.991 ± 0.464), spell_penetration=not significant (0.000 ± 0.000), nature_power=0.877 ± 0.002, spirit=not significant (0.739 ± 0.302), mp5=not significant (1.712 ± 0.449)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Living Crown (252561) | Leatherworking [crafted] | 54.3 spell_power points (17.42 DPS) | yes | Blue Dragonscale Helm (252604, -0.97 DPS) [crafted]; Spellweaver's Turban (22267, -1.41 DPS) [dungeon]; The Postmaster's Band (13390, -1.79 DPS) [dungeon] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 32.4 spell_power points (10.38 DPS) | yes | Lady Maye's Pendant (14558, -0.43 DPS) [world_drop]; Beads of Ogre Mojo (22149, -2.15 DPS) [quest]; Nacreous Shell Necklace (22403, -2.44 DPS) [dungeon] |
| shoulder | Ironfeather Shoulders (15067) | Leatherworking [crafted] | sim-verified (+5.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Theramore Shoulderpads (271953, -0.49 DPS) [rep]; Theramore Shoulders (271954, -0.49 DPS) [rep]; Theramore Shoulderguards (272957, -5.69 DPS, sim-verified) [rep] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Spritecaster Cape (11623, -2.24 DPS) [dungeon]; Crystalline Threaded Cape (20697, -2.42 DPS) [world]; Shroud of the Exile (15421, -3.57 DPS, sim-verified) [quest] |
| chest | Ironfeather Breastplate (15066) | Leatherworking [crafted] | 54.3 spell_power points (17.42 DPS) | yes | Magister's Robes (16688, -2.21 DPS) [dungeon]; Feathered Breastplate (8349, -2.26 DPS) [crafted]; The Postmaster's Tunic (13388, -2.52 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 35.6 spell_power points (11.42 DPS) | yes | Bleak Howler Armguards (13208, -3.46 DPS) [dungeon]; Spitfire Bracers (20481, -3.68 DPS) [crafted]; Brazecore Armguards (13179, -3.95 DPS) [dungeon] |
| hands | Theramore Handguards (271950) | Theramore Expeditionary Force [rep] | sim-verified (+1.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Dracorian Gauntlets (13344, -0.29 DPS) [dungeon]; Theramore Handwraps (271945, -0.54 DPS) [rep]; Hands of Power (13253, -1.51 DPS, sim-verified) [dungeon] |
| waist | Stormseeker's Girdle (272399) | Pix Xizzix [vendor] | 41.3 spell_power points (13.24 DPS) | yes | Sash of the Windreaver (18676, -0.78 DPS) [world]; Crystallized Girdle (12606, -1.23 DPS) [dungeon]; Barrage Girdle (18721, -1.74 DPS) [dungeon] |
| legs | Leggings of Arcana (12756) | Leggings of Arcana [quest] | 67.3 spell_power points (21.58 DPS) | yes | Ironfeather Leggings (252486, -1.37 DPS) [crafted]; Sentinel's Silk Leggings (22752, -3.81 DPS) [rep] |
| feet | Dragonrider Boots (18102) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 34.9 spell_power points (11.18 DPS) | yes | Wolfrunner Shoes (13101, -0.69 DPS) [world_drop]; Omnicast Boots (11822, -0.71 DPS) [dungeon]; Mooncloth Boots (15802, -0.80 DPS) [crafted] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.41 DPS) [world_drop]; Seal of Rivendare (13345, -1.65 DPS) [dungeon]; Naglering (11669, -13.57 DPS, sim-verified) [dungeon] |
| finger2 | Band of the Damned (276073) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.39 DPS) [world_drop]; Seal of Rivendare (13345, -1.64 DPS) [dungeon]; Songstone of Ironforge (12543, -1.81 DPS) [quest] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+15.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, -0.86 DPS) [dungeon]; Shard of the Splithooves (10659, -1.10 DPS) [quest] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, +0.00 DPS) [quest]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20069, +0.00 DPS) [rep]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Hand of Edward the Odd (2243, -3.85 DPS, sim-verified) [world_drop] |
| off_hand | Rhombeard Protector (13205) | Blackrock Spire: Gizrul the Slavener [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Therazane's Touch (19315, +0.00 DPS) [rep]; Grand Marshal's Tome of Power (234589, +0.00 DPS) [pvp]; Grand Marshal's Barricade (235473, +0.00 DPS) [vendor] |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burning Totem (272433, -5.38 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 2493, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

### Band 60, raid preset (dwarf, 5500331220001351-055000000000000000-0530020000000000)

Set DPS (verified): 786.7. Weights run: 3.3s. Verify run: 34.2s. 2493 eligible items had no known source.

Race sweep: dwarf 786.7 ± 0.6 (dps); the guide race dwarf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.207 ± 0.008, crit=0.724 ± 0.016 per rating point (14 rating = 1%, 10.142 per %), hit=1.265 ± 0.076 per rating point (10 rating = 1%, 12.651 per %), spell_haste=10.341 ± 0.604, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.879 ± 0.001, spirit=not significant (0.001 ± 0.006), mp5=not significant (-0.008 ± 0.011)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Blue Dragonscale Helm (252604) | Leatherworking [crafted] | sim-verified (+1.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Spellweaver's Turban (22267, -1.92 DPS, sim-verified) [dungeon]; Mask of the Unforgiven (13404, -3.36 DPS) [dungeon]; Crimson Felt Hat (18727, -5.26 DPS) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 23.3 spell_power points (13.18 DPS) | yes | Star of Mystaria (12103, -3.56 DPS, sim-verified) [dungeon]; Emberfury Talisman (12929, -4.05 DPS) [dungeon]; Beads of Ogre Mojo (22149, -4.42 DPS) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 29.8 spell_power points (16.87 DPS) | yes | Burial Shawl (18681, -3.69 DPS) [dungeon]; Theramore Shoulderguards (272957, -4.66 DPS) [rep]; Argent Shoulders (19059, -5.96 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -1.25 DPS, sim-verified) [world]; Spritecaster Cape (11623, -8.52 DPS) [dungeon]; Shroud of the Exile (15421, -9.18 DPS) [quest] |
| chest | Robes of Dark Summons (280057) | Blackmaw Hold: Impaan the Imprisoner [dungeon] | 43.8 spell_power points (24.76 DPS) | yes | Fernpulse Jerkin (15786, -4.24 DPS, sim-verified) [quest]; Tunic of the Crescent Moon (22409, -9.12 DPS) [dungeon]; Vest of Elements (16666, -9.40 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 23.7 spell_power points (13.38 DPS) | yes | Runecloth Cuffs (254123, -5.99 DPS) [crafted]; Slashclaw Bracers (13211, -6.22 DPS) [dungeon]; Blackmist Armguards (12966, -6.23 DPS) [dungeon] |
| hands | Trueaim Gauntlets (13255) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Holy Might (867, +0.00 DPS) [world_drop]; Gloves of the Greatfather (17721, -2.92 DPS) [crafted]; Storm Gauntlets (12632, -4.13 DPS) [crafted] |
| waist | Sash of the Windreaver (18676) | The Windreaver [world] | 27.8 spell_power points (15.74 DPS) | yes | Highlander's Cloth Girdle (20047, -1.38 DPS) [rep]; Barrage Girdle (18721, -1.79 DPS) [dungeon]; Ban'thok Sash (11662, -7.71 DPS, sim-verified) [dungeon] |
| legs | Sentinel's Silk Leggings (237815) (or Sentinel's Lizardhide Pants (237817)) | Illiyana Moonblaze [vendor] | 54.4 spell_power points (30.74 DPS) | yes | Sentinel's Lizardhide Pants (237817, +0.00 DPS) [vendor]; Ironfeather Leggings (252486, -1.40 DPS) [crafted]; Pristine Scorpid Leggings (252606, -3.51 DPS) [crafted] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-verified (+5.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Stormcloth Boots (10039, -0.24 DPS) [crafted]; Venomspew Footpads (275606, -0.27 DPS) [crafted]; Greaves of Withering Despair (22240, -4.97 DPS, sim-verified) [dungeon] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.62 DPS) [rep]; Don Mauricio's Band of Domination (22433, -2.55 DPS) [dungeon]; Naglering (11669, -8.12 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -1.93 DPS) [dungeon]; Maiden's Circle (13001, -2.88 DPS) [world_drop]; Don Julio's Band (19325, -6.02 DPS, sim-verified) [rep] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, -3.03 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -3.74 DPS) [crafted]; Draconic Infused Emblem (22268, -7.71 DPS, sim-verified) [dungeon] |
| trinket2 | Zarla's Snack Pouch (276744) | Alcaz Prison: Blazeroar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Draconic Infused Emblem (22268, -3.54 DPS, sim-verified) [dungeon] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -3.02 DPS) [pvp]; Lord Valthalak's Staff of Command (22335, -12.66 DPS) [dungeon]; Headmaster's Charge (13937, -13.99 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Thunder (228176, -12.34 DPS, sim-verified) [vendor] |

No-known-source sample (15 of 2493, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

## Horde

### Band 60 (orc, 5500331220001351-055000000000000000-0530020000000000)

Set DPS (verified): 307.9. Weights run: 4.6s. Verify run: 42.2s. 2444 eligible items had no known source.

Race sweep: orc 307.9 ± 0.5, windshaper-skyborne 307.8 ± 0.5, tauren 304.7 ± 0.5, troll 304.5 ± 0.5 (dps); the guide race orc is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=1.054 ± 0.026, crit=0.431 ± 0.011 per rating point (14 rating = 1%, 6.031 per %), hit=0.732 ± 0.045 per rating point (10 rating = 1%, 7.322 per %), spell_haste=not significant (-0.991 ± 0.464), spell_penetration=not significant (0.000 ± 0.000), nature_power=0.877 ± 0.002, spirit=not significant (0.739 ± 0.302), mp5=not significant (1.712 ± 0.449)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Coif of The Five Thunders (227002) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Living Crown (252561, +0.00 DPS) [crafted]; Blue Dragonscale Helm (252604, -0.67 DPS) [crafted]; Warlord's Mail Helm (231663, -1.05 DPS) [pvp] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jeweled Amulet of Cainwyn (1443, +0.00 DPS) [world_drop]; Beads of Ogre Mojo (22149, -1.73 DPS) [quest]; Nacreous Shell Necklace (22403, -2.01 DPS) [dungeon] |
| shoulder | Ironfeather Shoulders (15067) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Mail Spaulders (231659, +0.00 DPS) [pvp]; Darkspear Shoulderguards (272958, +0.00 DPS) [vendor]; Darkspear Shoulderpads (272103, -0.49 DPS) [vendor] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -1.30 DPS) [quest]; Spritecaster Cape (11623, -2.24 DPS) [dungeon]; Crystalline Threaded Cape (20697, -2.42 DPS) [world] |
| chest | Ironfeather Breastplate (15066) | Leatherworking [crafted] | 54.3 spell_power points (17.42 DPS) | yes | Vest of The Five Thunders (227004, -1.23 DPS) [quest]; Warlord's Mail Breastplate (231662, -1.35 DPS) [vendor]; Magister's Robes (16688, -2.21 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 35.6 spell_power points (11.42 DPS) | yes | Bleak Howler Armguards (13208, -3.46 DPS) [dungeon]; Spitfire Bracers (20481, -3.68 DPS) [crafted]; Brazecore Armguards (13179, -3.95 DPS) [dungeon] |
| hands | Gauntlets of The Five Thunders (227006) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Mail Gauntlets (231660, +0.00 DPS) [pvp]; Hands of Power (13253, -0.75 DPS) [dungeon]; Raider Handguards (272101, -0.83 DPS) [vendor] |
| waist | Cord of The Five Thunders (227008) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystallized Girdle (12606, +0.00 DPS) [dungeon]; Sash of the Windreaver (18676, +0.00 DPS) [world]; Stormseeker's Girdle (272399, +0.00 DPS) [vendor] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Leggings of Arcana (12756, +0.00 DPS) [quest]; General's Mail Leggings (231664, -1.18 DPS) [pvp]; Outrider's Silk Leggings (22747, -2.43 DPS) [rep] |
| feet | Dragonrider Boots (18102) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 34.9 spell_power points (11.18 DPS) | yes | General's Mail Sabatons (231661, +0.00 DPS) [vendor]; Wolfrunner Shoes (13101, -0.69 DPS) [world_drop]; Omnicast Boots (11822, -0.71 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.41 DPS) [world_drop]; Seal of Rivendare (13345, -1.65 DPS) [dungeon]; Eye of Orgrimmar (12545, -1.83 DPS) [quest] |
| finger2 | Band of the Damned (276073) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.39 DPS) [world_drop]; Seal of Rivendare (13345, -1.64 DPS) [dungeon]; Eye of Orgrimmar (12545, -1.81 DPS) [quest] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, -0.86 DPS) [dungeon]; Shard of the Splithooves (10659, -1.10 DPS) [quest] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, +0.00 DPS) [quest]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hand of Edward the Odd (2243, +0.00 DPS) [world_drop]; Ironbark Staff (20220, +0.00 DPS) [rep]; High Warlord's War Staff (234549, +0.00 DPS) [pvp] |
| off_hand | Rhombeard Protector (13205) | Blackrock Spire: Gizrul the Slavener [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Tome of Destruction (234563, +0.00 DPS) [pvp]; High Warlord's Barricade (235474, +0.00 DPS) [vendor]; High Warlord's Tome of Mending (234564, -0.70 DPS) [pvp] |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

No-known-source sample (15 of 2444, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

### Band 60, raid preset (orc, 5500331220001351-055000000000000000-0530020000000000)

Set DPS (verified): 785.9. Weights run: 3.3s. Verify run: 35.6s. 2444 eligible items had no known source.

Race sweep: windshaper-skyborne 787.6 ± 0.6, orc 785.9 ± 0.6, troll 782.1 ± 0.6, tauren 777.3 ± 0.6 (dps); windshaper-skyborne beats the guide race orc by 1.6 (0.21%) ± 0.9, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.207 ± 0.008, crit=0.724 ± 0.016 per rating point (14 rating = 1%, 10.142 per %), hit=1.265 ± 0.076 per rating point (10 rating = 1%, 12.651 per %), spell_haste=10.341 ± 0.604, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.879 ± 0.001, spirit=not significant (0.001 ± 0.006), mp5=not significant (-0.008 ± 0.011)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 45.7 spell_power points (25.83 DPS) | yes | Blue Dragonscale Helm (252604, -2.42 DPS) [crafted]; Warlord's Mail Helm (231663, -4.74 DPS) [pvp]; Coif of The Five Thunders (227002, -5.28 DPS) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 23.3 spell_power points (13.18 DPS) | yes | Star of Mystaria (12103, -3.06 DPS) [dungeon]; Emberfury Talisman (12929, -4.05 DPS) [dungeon]; Beads of Ogre Mojo (22149, -4.42 DPS) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 29.8 spell_power points (16.87 DPS) | yes | Champion's Mail Spaulders (227160, +0.00 DPS) [vendor]; Warlord's Mail Spaulders (231659, +0.00 DPS) [pvp]; Warlord's Mail Epaulets (231665, -1.91 DPS) [vendor] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -5.36 DPS) [world]; Spritecaster Cape (11623, -8.52 DPS) [dungeon]; Shroud of the Exile (15421, -9.18 DPS) [quest] |
| chest | Stone Guard's Pulsing Breastplate (220844) | PvP rank 6 · Stone Guard · Horde [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Mail Breastplate (227165, +0.00 DPS) [vendor]; Warlord's Mail Breastplate (231662, +0.00 DPS) [vendor]; Robes of Dark Summons (280057, +0.00 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 23.7 spell_power points (13.38 DPS) | yes | Runecloth Cuffs (254123, -5.99 DPS) [crafted]; Slashclaw Bracers (13211, -6.22 DPS) [dungeon]; Blackmist Armguards (12966, -6.23 DPS) [dungeon] |
| hands | Trueaim Gauntlets (13255) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Mail Gauntlets (231660, -2.09 DPS) [pvp]; Gloves of the Greatfather (17721, -2.92 DPS) [crafted]; Storm Gauntlets (12632, -4.13 DPS) [crafted] |
| waist | Sash of the Windreaver (18676) | The Windreaver [world] | 27.8 spell_power points (15.74 DPS) | yes | Ban'thok Sash (11662, -0.63 DPS) [dungeon]; Defiler's Cloth Girdle (20163, -1.38 DPS) [rep]; Barrage Girdle (18721, -1.79 DPS) [dungeon] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | 51.9 spell_power points (29.34 DPS) | yes | Pristine Scorpid Leggings (252606, -2.11 DPS) [crafted]; General's Mail Leggings (231664, -4.95 DPS) [pvp]; Legionnaire's Mail Leggings (227161, -9.73 DPS) [pvp] |
| feet | Greaves of Withering Despair (22240) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | 25.7 spell_power points (14.55 DPS) | yes | General's Mail Sabatons (231661, -1.24 DPS) [vendor]; Omnicast Boots (11822, -1.83 DPS) [dungeon]; Stormcloth Boots (10039, -2.07 DPS) [crafted] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.62 DPS) [rep]; Don Mauricio's Band of Domination (22433, -2.55 DPS) [dungeon]; Maiden's Circle (13001, -3.50 DPS) [world_drop] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.00 DPS) [rep]; Don Mauricio's Band of Domination (22433, -1.93 DPS) [dungeon]; Maiden's Circle (13001, -2.88 DPS) [world_drop] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -0.72 DPS) [crafted]; Zarla's Snack Pouch (276744, -0.93 DPS) [dungeon]; Rune of the Guard Captain (19120, -2.15 DPS) [quest] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -3.74 DPS) [crafted]; Zarla's Snack Pouch (276744, -3.96 DPS) [dungeon]; Rune of the Guard Captain (19120, -5.17 DPS) [quest] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -3.02 DPS) [pvp]; Headmaster's Charge (13937, -12.09 DPS) [dungeon]; Lord Valthalak's Staff of Command (22335, -12.66 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

No-known-source sample (15 of 2444, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

