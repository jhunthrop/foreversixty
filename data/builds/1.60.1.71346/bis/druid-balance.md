# Raid BiS: Balance

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (night-elf, 5532220115001351-00000000000000000000-5250030000000000)

Set DPS (verified): 443.2. Weights run: 6.1s. Verify run: 56.9s. 1893 eligible items had no known source.

Race sweep: night-elf 443.2 ± 0.4, high-order-skyborne 442.2 ± 0.4 (dps); the guide race night-elf is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.694 ± 0.027, crit=0.388 ± 0.015 per rating point (14 rating = 1%, 5.439 per %), hit=0.925 ± 0.042 per rating point (10 rating = 1%, 9.245 per %), spell_haste=1.841 ± 0.364, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.668 ± 0.002, arcane_power=0.332 ± 0.001, spirit=not significant (0.470 ± 0.163), mp5=2.097 ± 0.241

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | sim-verified (+1.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Feralheart Cowl (226773, -1.10 DPS, sim-verified) [quest]; Field Marshal's Dragonhide Helm (231695, -1.51 DPS) [vendor]; Living Crown (252561, -2.36 DPS) [crafted] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Jeweled Amulet of Cainwyn (1443, -0.33 DPS) [world_drop]; Beads of Ogre Mojo (22149, -1.36 DPS) [quest]; Lady Maye's Pendant (14558, -1.43 DPS, sim-verified) [world_drop] |
| shoulder | Auroral Epaulets (278607) | The Barrow Deeps: Chillhowl [raid] | 49.8 spell_power points (27.36 DPS) | yes | Field Marshal's Dragonhide Spaulders (231699, -6.41 DPS) [pvp]; Ironfeather Shoulders (15067, -9.43 DPS, sim-verified) [crafted]; Highlander's Epaulets (20061, -9.69 DPS) [rep] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -2.37 DPS) [vendor]; Sapphiron Drape (17078, -4.81 DPS) [raid]; Shroud of Vitality (278317, -6.41 DPS) [raid] |
| chest | Jade Inlaid Vestments (20635) | Ysondre [world] | 60.2 spell_power points (33.10 DPS) | yes | Field Marshal's Dragonhide Armor (231696, -8.03 DPS) [vendor]; Starshaper Vestments (278307, -9.67 DPS, sim-verified) [raid]; Ironfeather Breastplate (15066, -9.76 DPS) [crafted] |
| wrist | Dreamsap Wristguards (278542) | Hyjal Summit: Elder Minderel [raid] | 33.4 spell_power points (18.32 DPS) | yes | Dryad's Wrist Bindings (19595, -1.38 DPS) [rep]; Black Bark Wristbands (20626, -2.03 DPS) [world]; Moonwake Bands (278210, -3.17 DPS) [raid] |
| hands | Gloves of Delusional Power (20618) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of the Ancestors (278947, -5.17 DPS, sim-verified) [raid]; Marshal's Dragonhide Gloves (231700, -7.97 DPS) [vendor]; Feralheart Hands (226777, -8.20 DPS) [quest] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 35.3 spell_power points (19.39 DPS) | yes | Webwoven Sash (278659, -0.97 DPS) [raid]; Elunite Cord (272401, -1.45 DPS) [vendor]; Wildkeeper's Cord (278204, -2.22 DPS, sim-verified) [raid] |
| legs | Miststalker Leggings (278414) | Hyjal Summit: Old Gloomlurker [raid] | 59.5 spell_power points (32.67 DPS) | yes | Ironfeather Leggings (252486, -1.95 DPS) [crafted]; Leggings of Arcana (12756, -3.50 DPS) [quest]; Wildweave Pants (278389, -4.55 DPS) [raid] |
| feet | Boots of Fright (20634) | Taerar [world] | sim-verified (+1.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Snowblind Shoes (19131, -1.20 DPS, sim-verified) [world]; Mendicant's Slippers (20631, -5.55 DPS) [world]; Marshal's Dragonhide Boots (231698, -5.86 DPS) [pvp] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -3.25 DPS) [world_drop]; Band of the Damned (276073, -3.38 DPS) [dungeon]; Naglering (11669, -17.45 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -1.25 DPS) [world_drop]; Band of the Damned (276073, -1.38 DPS) [dungeon]; Votive Ring (278519, -2.66 DPS) [raid] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Second Wind (11819, +0.00 DPS) [dungeon]; Shard of the Scale (17064, +0.00 DPS) [raid]; Shard of the Splithooves (10659, -2.30 DPS) [quest] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Scale (17064, +0.00 DPS) [raid]; Shard of the Splithooves (10659, -2.98 DPS) [quest]; Zarla's Snack Pouch (276744, -4.28 DPS, sim-verified) [dungeon] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20069, +0.00 DPS) [rep]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Soulrip Staff (278229, -12.08 DPS, sim-verified) [raid] |
| off_hand | Ancient Cornerstone Grimoire (17067) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trance Stone (20582, +0.00 DPS) [world]; Grand Marshal's Tome of Power (234589, +0.00 DPS) [pvp]; Therazane's Touch (19315, -2.20 DPS) [rep] |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of the Moon (23197, -20.41 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 1893, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

### Band 60, raid preset (night-elf, 5532220115001351-00000000000000000000-5250030000000000)

Set DPS (verified): 818.4. Weights run: 4.5s. Verify run: 51.2s. 1893 eligible items had no known source.

Race sweep: night-elf 818.4 ± 0.7, high-order-skyborne 817.8 ± 0.7 (dps); the guide race night-elf is best.

3 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.274 ± 0.023, crit=0.757 ± 0.025 per rating point (14 rating = 1%, 10.594 per %), hit=1.018 ± 0.042 per rating point (10 rating = 1%, 10.183 per %), spell_haste=6.809 ± 0.504, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.363 ± 0.001, arcane_power=0.637 ± 0.001, spirit=not significant (-0.038 ± 0.060), mp5=not significant (0.221 ± 0.199)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 43.2 spell_power points (29.44 DPS) | yes | Field Marshal's Dragonhide Helm (231695, -2.80 DPS) [vendor]; Lieutenant Commander's Dragonhide Helm (227192, -4.54 DPS) [vendor]; Feralheart Cowl (226773, -5.36 DPS, sim-verified) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Whisperchain Amulet (278453, -2.58 DPS) [raid]; Emberfury Talisman (12929, -3.26 DPS) [dungeon]; Onyxia Tooth Pendant (18404, -3.44 DPS, sim-verified) [quest] |
| shoulder | Auroral Epaulets (278607) | The Barrow Deeps: Chillhowl [raid] | 41.9 spell_power points (28.59 DPS) | yes | Field Marshal's Dragonhide Spaulders (231699, -3.07 DPS) [pvp]; Lieutenant Commander's Dragonhide Spaulders (227190, -9.09 DPS) [vendor]; Mantle of the Timbermaw (19050, -10.69 DPS, sim-verified) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -2.43 DPS) [vendor]; Sapphiron Drape (17078, -5.20 DPS) [raid]; Crystalline Threaded Cape (20697, -7.39 DPS) [world] |
| chest | Jade Inlaid Vestments (20635) | Ysondre [world] | 48.9 spell_power points (33.36 DPS) | yes | Field Marshal's Dragonhide Armor (231696, -7.09 DPS) [vendor]; Starshaper Vestments (278307, -8.07 DPS) [raid]; Robes of Dark Summons (280057, -12.42 DPS, sim-verified) [dungeon] |
| wrist | Dreamsap Wristguards (278542) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Dryad's Wrist Bindings (19595, -0.50 DPS) [rep] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, +0.00 DPS) [world]; Hands of Power (13253, -1.47 DPS) [dungeon]; Marshal's Dragonhide Gloves (231700, -1.60 DPS) [vendor] |
| waist | Highlander's Cloth Girdle (20047) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Flayed Doomguard Belt (19134, +0.00 DPS) [world]; Feralheart Sash (226772, -0.55 DPS) [quest]; Ban'thok Sash (11662, -0.90 DPS) [dungeon] |
| legs | Sentinel's Silk Leggings (237815) (or Sentinel's Lizardhide Pants (237817)) | Illiyana Moonblaze [vendor] | 55.9 spell_power points (38.13 DPS) | yes | Sentinel's Lizardhide Pants (237817, +0.00 DPS) [vendor]; Miststalker Leggings (278414, -1.51 DPS) [raid]; Ironfeather Leggings (252486, -1.64 DPS) [crafted] |
| feet | Boots of Fright (20634) | Taerar [world] | 37.3 spell_power points (25.42 DPS) | yes | Snowblind Shoes (19131, -0.98 DPS) [world]; Grovekeeper Stompers (273887, -8.07 DPS) [crafted]; Marshal's Dragonhide Boots (231698, -8.49 DPS) [pvp] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -7.65 DPS) [vendor]; Don Mauricio's Band of Domination (22433, -8.62 DPS) [dungeon]; Naglering (11669, -26.65 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.11 DPS) [vendor]; Don Mauricio's Band of Domination (22433, -1.08 DPS) [dungeon]; Don Julio's Band (19325, -1.64 DPS) [rep] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (+16.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -4.77 DPS) [dungeon]; Smolderweb's Eye (13213, -5.33 DPS) [dungeon]; Prism of Duality (278304, -7.32 DPS, sim-verified) [raid] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -3.28 DPS) [pvp]; Soulrip Staff (278229, -13.84 DPS, sim-verified) [raid]; Headmaster's Charge (13937, -15.88 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Moon (23197) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Brutality (23198, +0.00 DPS) [dungeon] |

No-known-source sample (15 of 1893, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

## Horde

### Band 60 (tauren, 5532220115001351-00000000000000000000-5250030000000000)

Set DPS (verified): 436.9. Weights run: 6.1s. Verify run: 56.0s. 1897 eligible items had no known source.

Race sweep: windshaper-skyborne 440.1 ± 0.5, tauren 436.9 ± 0.5 (dps); windshaper-skyborne beats the guide race tauren by 3.3 (0.75%) ± 0.7, beyond error.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.549 ± 0.016, crit=0.164 ± 0.007 per rating point (14 rating = 1%, 2.300 per %), hit=0.351 ± 0.019 per rating point (10 rating = 1%, 3.513 per %), spell_haste=0.579 ± 0.140, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.757 ± 0.003, arcane_power=0.243 ± 0.001, spirit=0.549 ± 0.103, mp5=1.086 ± 0.096

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | sim-verified (+1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Living Crown (252561, -0.39 DPS) [crafted]; Crimson Felt Hat (18727, -0.95 DPS) [dungeon]; Feralheart Cowl (226773, -1.58 DPS, sim-verified) [quest] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jeweled Amulet of Cainwyn (1443, -0.02 DPS) [world_drop]; Beads of Ogre Mojo (22149, -0.66 DPS) [quest]; Archlight Talisman (15856, -1.41 DPS) [quest] |
| shoulder | Auroral Epaulets (278607) | The Barrow Deeps: Chillhowl [raid] | 41.0 spell_power points (14.66 DPS) | yes | Warlord's Dragonhide Spaulders (231681, -2.88 DPS) [vendor]; Warlord's Dragonhide Epaulets (16551, -3.92 DPS) [vendor]; Ironfeather Shoulders (15067, -11.03 DPS, sim-verified) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -1.23 DPS) [vendor]; Shroud of Vitality (278317, -1.37 DPS) [raid]; Sapphiron Drape (17078, -1.49 DPS) [raid] |
| chest | Jade Inlaid Vestments (20635) | Ysondre [world] | 58.3 spell_power points (20.82 DPS) | yes | Warlord's Dragonhide Armor (231679, -6.29 DPS) [vendor]; Robe of Withered Boughs (278236, -6.77 DPS) [raid]; Ironfeather Breastplate (15066, -12.61 DPS, sim-verified) [crafted] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, -0.30 DPS) [world]; Moonwake Bands (278210, -1.13 DPS) [raid]; Dreamsap Wristguards (278542, -1.14 DPS) [raid] |
| hands | Gloves of Delusional Power (20618) | Emeriss [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Dragonhide Gloves (231677, -2.94 DPS) [pvp]; Feralheart Hands (226777, -3.03 DPS) [quest]; Hands of the Ancestors (278947, -4.83 DPS, sim-verified) [raid] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | 34.4 spell_power points (12.28 DPS) | yes | Webwoven Sash (278659, -1.67 DPS) [raid]; Elunite Cord (272401, -1.86 DPS) [vendor]; Stagspeaker Sash (279491, -2.23 DPS) [raid] |
| legs | Miststalker Leggings (278414) | Hyjal Summit: Old Gloomlurker [raid] | 52.6 spell_power points (18.78 DPS) | yes | Ironfeather Leggings (252486, -0.86 DPS) [crafted]; Outrider's Silk Leggings (22747, -3.09 DPS) [rep]; Leggings of Arcana (12756, -6.11 DPS, sim-verified) [quest] |
| feet | Boots of Fright (20634) | Taerar [world] | 46.1 spell_power points (16.46 DPS) | yes | Snowblind Shoes (19131, -1.13 DPS) [world]; General's Dragonhide Boots (231682, -3.86 DPS) [pvp]; Grovekeeper Stompers (273887, -6.18 DPS) [crafted] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -1.16 DPS) [dungeon]; Votive Ring (278519, -1.81 DPS) [raid]; Naglering (11669, -16.90 DPS, sim-verified) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -0.29 DPS) [dungeon]; Votive Ring (278519, -0.93 DPS) [raid]; Eye of Orgrimmar (12545, -1.18 DPS) [quest] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Scale (17064, +0.00 DPS) [raid]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Second Wind (11819, -6.39 DPS, sim-verified) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+5.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Zarla's Snack Pouch (276744, -2.50 DPS) [dungeon]; Shard of the Scale (17064, -2.55 DPS) [raid]; Second Wind (11819, -5.37 DPS, sim-verified) [dungeon] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Soulrip Staff (278229, +0.00 DPS) [raid]; Headmaster's Charge (13937, -0.59 DPS) [dungeon]; Blade of Eternal Darkness (17780, -6.54 DPS, sim-verified) [dungeon] |
| off_hand | Ancient Cornerstone Grimoire (17067) | Onyxia's Lair: Onyxia [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Trance Stone (20582, +0.00 DPS) [world]; High Warlord's Tome of Destruction (234563, +0.00 DPS) [pvp]; Therazane's Touch (19315, -0.90 DPS) [rep] |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of the Moon (23197, -21.34 DPS, sim-verified) [world_drop] |

No-known-source sample (15 of 1897, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (tauren, 5532220115001351-00000000000000000000-5250030000000000)

Set DPS (verified): 807.6. Weights run: 4.5s. Verify run: 52.1s. 1897 eligible items had no known source.

Race sweep: windshaper-skyborne 816.1 ± 0.7, tauren 807.6 ± 0.7 (dps); windshaper-skyborne beats the guide race tauren by 8.5 (1.05%) ± 1.0, beyond error.

3 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.274 ± 0.023, crit=0.757 ± 0.025 per rating point (14 rating = 1%, 10.594 per %), hit=1.018 ± 0.042 per rating point (10 rating = 1%, 10.183 per %), spell_haste=6.809 ± 0.504, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.363 ± 0.001, arcane_power=0.637 ± 0.001, spirit=not significant (-0.038 ± 0.060), mp5=not significant (0.221 ± 0.199)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 43.2 spell_power points (29.44 DPS) | yes | Feralheart Cowl (226773, -1.13 DPS) [quest]; Warlord's Dragonhide Helm (231678, -2.80 DPS) [vendor]; Champion's Dragonhide Helm (227186, -4.54 DPS) [pvp] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Onyxia Tooth Pendant (18404, -0.41 DPS) [quest]; Whisperchain Amulet (278453, -2.58 DPS) [raid]; Emberfury Talisman (12929, -3.26 DPS) [dungeon] |
| shoulder | Auroral Epaulets (278607) | The Barrow Deeps: Chillhowl [raid] | 41.9 spell_power points (28.59 DPS) | yes | Warlord's Dragonhide Spaulders (231681, -3.07 DPS) [vendor]; Mantle of the Timbermaw (19050, -4.51 DPS, sim-verified) [crafted]; Champion's Dragonhide Spaulders (227184, -9.09 DPS) [pvp] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -2.43 DPS) [vendor]; Sapphiron Drape (17078, -5.20 DPS) [raid]; Crystalline Threaded Cape (20697, -7.39 DPS) [world] |
| chest | Jade Inlaid Vestments (20635) | Ysondre [world] | 48.9 spell_power points (33.36 DPS) | yes | Warlord's Dragonhide Armor (231679, -7.09 DPS) [vendor]; Starshaper Vestments (278307, -8.07 DPS) [raid]; Robes of Dark Summons (280057, -11.75 DPS, sim-verified) [dungeon] |
| wrist | Dreamsap Wristguards (278542) | Hyjal Summit: Elder Minderel [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Dryad's Wrist Bindings (19595, -0.50 DPS) [rep] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, +0.00 DPS) [world]; Hands of Power (13253, -1.47 DPS) [dungeon]; General's Dragonhide Gloves (231677, -1.60 DPS) [pvp] |
| waist | Defiler's Cloth Girdle (20163) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Flayed Doomguard Belt (19134, +0.00 DPS) [world]; Feralheart Sash (226772, -0.55 DPS) [quest]; Ban'thok Sash (11662, -0.90 DPS) [dungeon] |
| legs | Miststalker Leggings (278414) | Hyjal Summit: Old Gloomlurker [raid] | 53.7 spell_power points (36.62 DPS) | yes | Ironfeather Leggings (252486, -0.13 DPS) [crafted]; Wildweave Pants (278389, -7.66 DPS) [raid]; General's Dragonhide Pants (231680, -8.38 DPS) [vendor] |
| feet | Boots of Fright (20634) | Taerar [world] | 37.3 spell_power points (25.42 DPS) | yes | Snowblind Shoes (19131, -3.35 DPS, sim-verified) [world]; Grovekeeper Stompers (273887, -8.07 DPS) [crafted]; General's Dragonhide Boots (231682, -8.49 DPS) [pvp] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -7.65 DPS) [vendor]; Don Mauricio's Band of Domination (22433, -8.62 DPS) [dungeon]; Naglering (11669, -23.11 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.11 DPS) [vendor]; Don Mauricio's Band of Domination (22433, -1.08 DPS) [dungeon]; Don Julio's Band (19325, -1.64 DPS) [rep] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (+14.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -4.77 DPS) [dungeon]; Prism of Duality (278304, -5.17 DPS, sim-verified) [raid]; Smolderweb's Eye (13213, -5.33 DPS) [dungeon] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -3.28 DPS) [pvp]; Soulrip Staff (278229, -12.55 DPS, sim-verified) [raid]; Headmaster's Charge (13937, -15.88 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Moon (23197) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Talons of Wrath (249441, -3.23 DPS, sim-verified) [crafted] |

No-known-source sample (15 of 1897, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

