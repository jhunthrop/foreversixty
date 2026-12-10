# Leveling BiS: Elemental

Prototype output of `sim/cmd/leveling-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 20 (dwarf, 5300300000000000-000000000000000000-0000000000000000)

Set DPS (verified): 31.5. Weights run: 6.3s. Verify run: 10.7s. 285 eligible items had no known source.

Race sweep: dwarf 31.5 ± 0.0 (dps); the guide race dwarf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.588 ± 0.007, crit=0.040 ± 0.001 per rating point (14 rating = 1%, 0.564 per %), hit=0.147 ± 0.005 per rating point (10 rating = 1%, 1.468 per %), spell_haste=-1.903 ± 0.108, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.902 ± 0.002, spirit=not significant (-0.180 ± 0.082), mp5=2.071 ± 0.126

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Totemic Leather Hood (252448) | Leatherworking [crafted] | 9.0 spell_power points (0.95 DPS) | yes | Wisdom's Leather Hood (252507, -0.32 DPS) [crafted]; Pristine Circlet (253949, -0.32 DPS) [crafted]; Trapper's Leather Hood (252505, -0.45 DPS) [crafted] |
| neck | Scholarly Pendant (277203) | Friend of the Library [quest] | sim-verified (31.5 DPS) | yes | - |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 10.3 spell_power points (1.08 DPS) | yes | Reinforced Woolen Shoulders (4315, -0.31 DPS) [crafted]; Slime-encrusted Pads (6461, -0.43 DPS) [dungeon]; Double-Stitched Woolen Shoulders (4314, -0.66 DPS) [crafted] |
| back | Heavy Woolen Cloak (4311) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Pearl-clasped Cloak (5542, -0.02 DPS) [crafted]; Black Whelp Cloak (7283, -0.11 DPS) [crafted]; Caretaker's Cape (20428, -0.11 DPS) [rep] |
| chest | Stormrider's Leather Armor (252492) | Leatherworking [crafted] | 10.9 spell_power points (1.15 DPS) | yes | Wisdom's Leather Armor (252493, -0.32 DPS) [crafted]; Filigreed Pristine Gown (253901, -0.32 DPS) [crafted]; Totemic Leather Armor (252435, -0.33 DPS) [crafted] |
| wrist | Mindthrust Bracers (1974) | Shadowfang Keep [dungeon] | 9.1 spell_power points (0.96 DPS) | yes | Owl Bracers (4796, -0.65 DPS) [vendor]; Bright Bracers (3647, -0.71 DPS) [world_drop]; Inscribed Leather Bracers (3205, -0.78 DPS) [dungeon] |
| hands | Stormrider's Leather Gloves (252498) | Leatherworking [crafted] | 7.4 spell_power points (0.77 DPS) | yes | Serpent Gloves (5970, -0.04 DPS) [dungeon]; Gnoll Casting Gloves (892, -0.14 DPS) [world]; Windfelt Gloves (5630, -0.17 DPS) [quest] |
| waist | Pristine Sash (253925) (or Stormrider's Leather Belt (252432)) | Tailoring [crafted] | 6.4 spell_power points (0.67 DPS) | yes | Stormrider's Leather Belt (252432, +0.00 DPS) [crafted]; Novice Arcanist's Sash (253885, -0.06 DPS) [crafted]; Wisdom's Leather Belt (252433, -0.11 DPS) [crafted] |
| legs | Stormrider's Leather Pants (252502) | Leatherworking [crafted] | 13.5 spell_power points (1.42 DPS) | yes | Wisdom's Leather Pants (252503, -0.32 DPS) [crafted]; Filigreed Pristine Leggings (253937, -0.42 DPS) [crafted]; Totemic Leather Pants (252446, -0.44 DPS) [crafted] |
| feet | Stormrider's Leather Boots (252443) | Leatherworking [crafted] | sim-verified (31.5 DPS) | yes | Spidersilk Boots (4320, +0.00 DPS) [crafted]; Wisdom's Leather Boots (252444, -0.21 DPS) [crafted]; Totemic Leather Boots (252442, -0.31 DPS) [crafted] |
| finger1 | Lorekeeper's Ring (20431) | Silverwing Sentinels [rep] | 9.1 spell_power points (0.96 DPS) | yes | Lavishly Jeweled Ring (1156, -0.59 DPS) [dungeon]; Volcanic Rock Ring (12053, -0.77 DPS) [world_drop]; Furlfeather Ring (286745, -0.86 DPS) [world] |
| finger2 | Minor Channeling Ring (1449) | WANTED: Chok'sul [quest] | 6.2 spell_power points (0.65 DPS) | yes | Lavishly Jeweled Ring (1156, -0.28 DPS) [dungeon]; Volcanic Rock Ring (12053, -0.46 DPS) [world_drop]; Furlfeather Ring (286745, -0.54 DPS) [world] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Evocator's Blade (2567) | Blackfathom Deeps [dungeon] | 29.2 spell_power points (3.06 DPS) | yes | Staff of the Blessed Seer (2271, -0.12 DPS) [dungeon]; Emberstone Staff (5201, -0.54 DPS) [dungeon]; Buzzer Blade (2169, -0.75 DPS) [dungeon] |
| off_hand | Seedcloud Buckler (6630) | Wailing Caverns: Verdan the Everliving [dungeon] | 7.9 spell_power points (0.83 DPS) | yes | Worn Turtle Shell Shield (6447, -0.40 DPS) [dungeon]; Dwarven Tome (279898, -0.52 DPS) [quest]; Tear of Grief (5611, -0.53 DPS) [quest] |
| ranged | - | - |  |  |  |

**New at 20:** head: Totemic Leather Hood; neck: Scholarly Pendant; shoulder: Magician's Mantle; back: Heavy Woolen Cloak; chest: Stormrider's Leather Armor; wrist: Mindthrust Bracers; hands: Stormrider's Leather Gloves; waist: Pristine Sash; legs: Stormrider's Leather Pants; feet: Stormrider's Leather Boots; finger1: Lorekeeper's Ring; finger2: Minor Channeling Ring; main_hand: Evocator's Blade; off_hand: Seedcloud Buckler

No-known-source sample (15 of 285, see the JSON for more): 1189 Overseer's Ring; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 5255 Quilboar Tomahawk; 5821 Darkstalker Boots; 5968 Rugged Boots; 6360 Steelscale Crushfish

### Band 30 (dwarf, 5500331210001000-000000000000000000-0000000000000000)

Set DPS (verified): 62.2. Weights run: 5.8s. Verify run: 10.4s. 475 eligible items had no known source.

Race sweep: dwarf 62.2 ± 0.1 (dps); the guide race dwarf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.724 ± 0.009, crit=0.077 ± 0.002 per rating point (14 rating = 1%, 1.083 per %), hit=0.270 ± 0.011 per rating point (10 rating = 1%, 2.699 per %), spell_haste=-0.923 ± 0.179, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.857 ± 0.002, spirit=not significant (-0.028 ± 0.073), mp5=1.529 ± 0.124

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Enchanter's Cowl (4322) | Tailoring [crafted] | 13.2 spell_power points (3.39 DPS) | yes | Totemic Leather Helm (252456, -0.32 DPS) [crafted]; Enduring Cap (3020, -0.42 DPS) [world_drop]; Holy Shroud (2721, -0.57 DPS) [world_drop] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 4.3 spell_power points (1.11 DPS) | yes | Seal of the Expedition (271920, -0.19 DPS) [rep]; Crystal Starfire Medallion (5003, -0.37 DPS) [world_drop]; Kaleidoscope Chain (13084, -0.37 DPS) [world_drop] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 15.5 spell_power points (3.98 DPS) | yes | Death Speaker Mantle (6685, -0.40 DPS) [dungeon]; Magician's Mantle (12998, -1.02 DPS) [world_drop]; Invoker's Mantle (215365, -1.25 DPS) [crafted] |
| back | Expeditionary's Cape (271923) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hillman's Cloak (3719, -0.20 DPS) [crafted]; Vine Pruner's Cloak (279835, -0.20 DPS) [quest]; Resilient Cape (14400, -0.37 DPS) [world_drop] |
| chest | Beguiler Robes (7728) | Scarlet Monastery [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Green Silk Armor (7065, +0.00 DPS) [crafted]; Mechbuilder's Overalls (9508, -0.26 DPS) [dungeon]; Guardian Armor (4256, -0.37 DPS) [crafted] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 13.6 spell_power points (3.48 DPS) | yes | Mindthrust Bracers (1974, -1.38 DPS) [dungeon]; Glowing Magical Bracelets (13106, -2.00 DPS) [world_drop]; Nightsky Wristbands (6407, -2.37 DPS) [world_drop] |
| hands | Town Clerk's Mittens (270029) | Crime and Punishment [quest] | 8.1 spell_power points (2.07 DPS) | yes | Stormrider's Leather Gloves (252498, -0.04 DPS) [crafted]; Truefaith Gloves (7049, -0.23 DPS) [crafted]; Gloves of Insight (9698, -0.27 DPS) [quest] |
| waist | Skycaller's Leather Belt (252522) | Leatherworking [crafted] | 14.3 spell_power points (3.68 DPS) | yes | Highlander's Cloth Girdle (20099, -0.30 DPS) [rep]; Moss Cinch (6911, -0.60 DPS) [dungeon]; Belt of Arugal (6392, -0.81 DPS) [dungeon] |
| legs | Stormrider's Leather Pants (252502) | Leatherworking [crafted] | 14.3 spell_power points (3.68 DPS) | yes | Dark Ritual Leggings (270031, -0.09 DPS) [quest]; Guardian Pants (5962, -0.14 DPS) [crafted]; Leech Pants (6910, -0.44 DPS) [dungeon] |
| feet | Gilded Slippers (254001) | Tailoring [crafted] | 12.1 spell_power points (3.09 DPS) | yes | Acidic Walkers (9454, -0.33 DPS) [dungeon]; Spidersilk Boots (4320, -0.56 DPS) [crafted]; Stormrider's Leather Boots (252443, -0.63 DPS) [crafted] |
| finger1 | Snake Hoop (6750) | Willix the Importer [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lorekeeper's Ring (19525, +0.00 DPS) [rep]; Runemender's Seal (273031, -0.58 DPS) [world] |
| finger2 | Ring of Power Regulation (273030) | Excavation Site: Wetlands: Relic Guardian [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lorekeeper's Ring (19525, -0.14 DPS) [rep]; Runemender's Seal (273031, -0.83 DPS) [world] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Swinetusk Shank (6691) | Razorfen Kraul: Agathelos the Raging [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glimmering Staff (249392, +0.00 DPS) [crafted]; Hydrocane (9452, -1.02 DPS) [dungeon]; Tendonscraper Dagger (273053, -1.02 DPS) [world] |
| off_hand | Orb of Mystic Insight (249394) | Enchanting [crafted] | 11.3 spell_power points (2.91 DPS) | yes | Seedcloud Buckler (6630, -0.70 DPS) [dungeon]; Heart of Agamaggan (6694, -1.63 DPS) [dungeon]; Satyr's Rod (15962, -1.79 DPS) [world_drop] |
| ranged | - | - |  |  |  |

**New at 30:** head: Enchanter's Cowl; neck: Archmagister's Faceted Pendant; shoulder: Bloodmage Mantle; back: Expeditionary's Cape; chest: Beguiler Robes; wrist: Spidertank Oilrag; hands: Town Clerk's Mittens; waist: Skycaller's Leather Belt; feet: Gilded Slippers; finger1: Snake Hoop; finger2: Ring of Power Regulation; main_hand: Swinetusk Shank; off_hand: Orb of Mystic Insight

No-known-source sample (15 of 475, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 5000 Coral Band

### Band 40 (dwarf, 5500331220001351-000000000000000000-0000000000000000)

Set DPS (verified): 108.8. Weights run: 7.4s. Verify run: 16.9s. 805 eligible items had no known source.

Race sweep: dwarf 108.8 ± 0.2 (dps); the guide race dwarf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.893 ± 0.020, crit=0.191 ± 0.005 per rating point (14 rating = 1%, 2.677 per %), hit=0.352 ± 0.017 per rating point (10 rating = 1%, 3.520 per %), spell_haste=-3.192 ± 0.280, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.885 ± 0.002, spirit=1.202 ± 0.090, mp5=3.094 ± 0.333

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Miner's Hat of the Deep (9429) | Uldaman [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Whitemane's Chapeau (7720, +0.00 DPS) [dungeon]; Papal Fez (9431, +0.00 DPS) [dungeon]; Electromagnetic Gigaflux Reactivator (9492, -0.28 DPS) [dungeon] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Necklace of Calisea (1714, +0.00 DPS) [dungeon]; Triune Amulet (7722, +0.00 DPS) [dungeon]; Amberglow Talisman (10824, -0.50 DPS) [quest] |
| shoulder | Inquisitor's Shawl (19507) | Scarlet Monastery: High Inquisitor Fairbanks [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mantle of Doan (7712, +0.00 DPS) [dungeon]; Sheepshear Mantle (13115, +0.00 DPS) [world_drop]; Green Silken Shoulders (7057, -0.18 DPS) [crafted] |
| back | Long Silken Cloak (4326) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Icy Cloak (4327, +0.00 DPS) [crafted]; Glowing Thresher Cape (6901, +0.00 DPS) [dungeon]; Expeditionary's Cape (271922, +0.00 DPS) [rep] |
| chest | Dreamweave Vest (10021) | Tailoring [crafted] | 42.9 spell_power points (10.01 DPS) | yes | Robe of Power (7054, -1.99 DPS) [crafted]; Robe of the Magi (1716, -2.22 DPS) [world_drop]; Deathchill Armor (10764, -2.29 DPS) [dungeon] |
| wrist | Green Whelp Bracers (7386) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Spidertank Oilrag (9448, +0.00 DPS) [dungeon]; Enchanted Kodo Bracers (13119, +0.00 DPS) [world_drop]; Mindthrust Bracers (1974, -0.32 DPS) [dungeon] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dreamweave Gloves (10019, -0.67 DPS) [crafted]; Bonefingers (10765, -2.91 DPS) [dungeon]; Red Mageweave Gloves (10018, -3.02 DPS) [crafted] |
| waist | Deathmage Sash (10771) | Razorfen Downs: Mordresh Fire Eye [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gilded Cord (254037, +0.00 DPS) [crafted]; Skycaller's Leather Belt (252522, -0.05 DPS) [crafted]; Mender's Leather Belt (252523, -0.43 DPS) [crafted] |
| legs | Red Mageweave Pants (10009) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warchief Kilt (7760, +0.00 DPS) [dungeon]; Stoneweaver Leggings (9407, +0.00 DPS) [dungeon]; Misplaced Pantaloons (276201, +0.00 DPS) [vendor] |
| feet | Skycaller's Leather Shoes (252532) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Furen's Boots (13100, +0.00 DPS) [world_drop]; Skycaller's Mail Boots (252563, +0.00 DPS) [crafted]; Mender's Leather Shoes (252533, -0.61 DPS) [crafted] |
| finger1 | Philanthropist's Ring (281635) | Greater Friend of the Library [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Power Regulation (273030, +0.00 DPS) [dungeon]; Runemender's Seal (273031, +0.00 DPS) [world]; Welken Ring (5011, -0.37 DPS) [world_drop] |
| finger2 | Lorekeeper's Ring (19524) | Silverwing Sentinels [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Runemender's Seal (273031, -0.63 DPS) [world]; Ring of Power Regulation (273030, -0.70 DPS) [dungeon]; Welken Ring (5011, -1.26 DPS) [world_drop] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Enriched Seal (271905, -1.20 DPS) [rep] |
| trinket2 | - | - |  |  |  |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Illusionary Rod (7713, -8.11 DPS) [dungeon]; Hypnotic Blade (7714, -9.44 DPS) [dungeon]; Soulstaff (249393, -11.20 DPS) [crafted] |
| off_hand | - | - |  |  |  |
| ranged | - | - |  |  |  |

**New at 40:** head: Miner's Hat of the Deep; neck: Glowing Eye of Mordresh; shoulder: Inquisitor's Shawl; back: Long Silken Cloak; chest: Dreamweave Vest; wrist: Green Whelp Bracers; hands: Gloves of the Greatfather; waist: Deathmage Sash; legs: Red Mageweave Pants; feet: Skycaller's Leather Shoes; finger1: Philanthropist's Ring; finger2: Lorekeeper's Ring; trinket1: Ankh of Life; main_hand: Staff of Jordan

No-known-source sample (15 of 805, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

### Band 50 (dwarf, 5500331220001351-030000000000000000-0520000000000000)

Set DPS (verified): 186.6. Weights run: 6.9s. Verify run: 18.9s. 1057 eligible items had no known source.

Race sweep: dwarf 186.6 ± 0.3 (dps); the guide race dwarf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=1.078 ± 0.022, crit=0.354 ± 0.009 per rating point (14 rating = 1%, 4.959 per %), hit=0.581 ± 0.034 per rating point (10 rating = 1%, 5.809 per %), spell_haste=-1.897 ± 0.400, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.873 ± 0.002, spirit=not significant (0.640 ± 0.331), mp5=1.684 ± 0.349

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Soothsayer's Headdress (17740) | Maraudon: Celebras the Cursed [dungeon] | 44.3 spell_power points (12.88 DPS) | yes | Red Mageweave Headband (10033, -1.09 DPS) [crafted]; Dreamweave Circlet (10041, -1.40 DPS) [crafted]; Charged Scorpid Helm (252581, -2.51 DPS) [crafted] |
| neck | Horizon Choker (13085) | World drop [world_drop] | 17.6 spell_power points (5.13 DPS) | yes | Mindburst Medallion (11196, -0.58 DPS) [quest]; Glowing Eye of Mordresh (10769, -0.59 DPS) [dungeon]; Gemshard Heart (17707, -0.86 DPS) [dungeon] |
| shoulder | Ironfeather Shoulders (15067) | Leatherworking [crafted] | 41.7 spell_power points (12.12 DPS) | yes | Lead Surveyor's Mantle (11842, -1.56 DPS, sim-verified) [dungeon]; Rotgrip Mantle (17732, -2.70 DPS) [dungeon]; Kentic Amice (11624, -2.86 DPS) [dungeon] |
| back | Spritecaster Cape (11623) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Expeditionary's Cape (271921, -1.77 DPS, sim-verified) [rep]; Runecloth Cloak (13860, -1.94 DPS) [crafted]; Big Voodoo Cloak (8216, -2.79 DPS) [crafted] |
| chest | Feathered Breastplate (8349) | Leatherworking [crafted] | 45.1 spell_power points (13.13 DPS) | yes | Embrace of the Wind Serpent (12462, -2.01 DPS, sim-verified) [world]; Robes of Insight (940, -2.41 DPS) [world_drop]; Dreamweave Vest (10021, -2.47 DPS) [crafted] |
| wrist | Runic Leather Bracers (15092) | Leatherworking [crafted] | 20.8 spell_power points (6.04 DPS) | yes | Skycaller's Leather Bracers (252542, -0.01 DPS) [crafted]; Skycaller's Mail Bracers (252571, -0.01 DPS) [crafted]; Aristocratic Cuffs (12546, -0.18 DPS) [dungeon] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skycaller's Leather Gauntlets (252550, -0.93 DPS) [crafted]; Skycaller's Mail Gauntlets (252585, -0.93 DPS) [crafted]; Ogreseer Fists (11665, -1.73 DPS, sim-verified) [dungeon] |
| waist | Skycaller's Leather Waistguard (252476) (or Skycaller's Mail Belt (252589)) | Leatherworking [crafted] | 28.9 spell_power points (8.41 DPS) | yes | Skycaller's Mail Belt (252589, +0.00 DPS) [crafted]; Ban'thok Sash (11662, -0.10 DPS) [dungeon]; Dawnspire Cord (12466, -0.71 DPS) [dungeon] |
| legs | Spellshock Leggings (9484) | Zul'Farrak [dungeon] | sim-verified (+1.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Senior Designer's Pantaloons (11841, -0.79 DPS) [dungeon]; Jinxed Hoodoo Kilt (9474, -0.83 DPS) [dungeon]; Kilt of the Atal'ai Prophet (10807, -1.86 DPS, sim-verified) [dungeon] |
| feet | Greaves of Withering Despair (22240) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | 27.6 spell_power points (8.02 DPS) | yes | Skycaller's Leather Boots (252471, -0.21 DPS) [crafted]; Skycaller's Mail Sabatons (252577, -0.21 DPS) [crafted]; Skycaller's Leather Shoes (252532, -1.12 DPS) [crafted] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 25.0 spell_power points (7.26 DPS) | yes | Woodseed Hoop (17768, -2.38 DPS) [quest]; Mindseye Circle (10634, -2.66 DPS) [dungeon]; Cyclopean Band (11824, -6.99 DPS, sim-verified) [dungeon] |
| finger2 | Lorekeeper's Ring (19523) | Silverwing Sentinels [rep] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Woodseed Hoop (17768, -0.57 DPS) [quest]; Cyclopean Band (11824, -0.75 DPS, sim-verified) [dungeon]; Mindseye Circle (10634, -0.84 DPS) [dungeon] |
| trinket1 | Enriched Seal (271903) | Theramore Expeditionary Force [rep] | sim-verified (+2.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, -0.22 DPS) [world_drop]; Evonice's Landin' Pilla (18951, -0.59 DPS) [quest]; Uther's Strength (11302, -0.70 DPS) [world_drop] |
| trinket2 | Thunderbrew's Boot Flask (744) | Sweet Amber [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Uther's Strength (11302, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, +0.00 DPS) [world_drop]; Kindling Stave (11750, +0.00 DPS) [dungeon]; Staff of Jordan (873, -16.35 DPS, sim-verified) [world_drop] |
| off_hand | Gizlock's Hypertech Buckler (17718) | Maraudon: Tinkerer Gizlock [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Enthralled Sphere (11625, -1.42 DPS) [dungeon]; Truesilver Conduit (249455, -1.49 DPS, sim-verified) [crafted]; Orb of Lorica (11262, -1.67 DPS) [quest] |
| ranged | - | - |  |  |  |

**New at 50:** head: Soothsayer's Headdress; neck: Horizon Choker; shoulder: Ironfeather Shoulders; back: Spritecaster Cape; chest: Feathered Breastplate; wrist: Runic Leather Bracers; waist: Skycaller's Leather Waistguard; legs: Spellshock Leggings; feet: Greaves of Withering Despair; finger1: Brainlash; finger2: Lorekeeper's Ring; trinket1: Enriched Seal; trinket2: Thunderbrew's Boot Flask; main_hand: Blade of Eternal Darkness; off_hand: Gizlock's Hypertech Buckler

No-known-source sample (15 of 1057, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

### Band 60 (dwarf, 5500331220001351-055000010000000000-0520020000000000)

Set DPS (verified): 312.5. Weights run: 7.0s. Verify run: 59.8s. 2373 eligible items had no known source.

Race sweep: dwarf 312.5 ± 0.6 (dps); the guide race dwarf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=1.294 ± 0.038, crit=0.309 ± 0.009 per rating point (14 rating = 1%, 4.331 per %), hit=0.533 ± 0.031 per rating point (10 rating = 1%, 5.326 per %), spell_haste=not significant (-2.186 ± 0.554), spell_penetration=not significant (0.000 ± 0.000), nature_power=0.820 ± 0.002, spirit=not significant (-0.879 ± 0.602), mp5=not significant (0.282 ± 0.736)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | The Postmaster's Band (13390) | Stratholme: Postmaster Malown [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Magister's Crown (16686, +0.00 DPS) [dungeon]; Black Dragonscale Helm (252605, +0.00 DPS) [crafted]; Blue Dragonscale Helm (252604, -8.11 DPS, sim-verified) [crafted] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | 35.6 spell_power points (6.38 DPS) | yes | Jeweled Amulet of Cainwyn (1443, -1.13 DPS) [world_drop]; Beads of Ogre Mojo (22149, -1.27 DPS) [quest]; Archlight Talisman (15856, -1.91 DPS) [quest] |
| shoulder | Theramore Shoulderguards (272957) | Theramore Expeditionary Force [rep] | 50.9 spell_power points (9.13 DPS) | yes | Theramore Shoulderpads (271953, -0.72 DPS) [rep]; Theramore Shoulders (271954, -0.72 DPS) [rep]; Ironfeather Shoulders (15067, -1.80 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -1.17 DPS) [world]; Shroud of the Exile (15421, -1.21 DPS) [quest]; Royal Tribunal Cloak (13376, -5.71 DPS, sim-verified) [dungeon] |
| chest | The Postmaster's Tunic (13388) | Stratholme: Postmaster Malown [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Alanna's Embrace (13314, +0.00 DPS) [dungeon]; Magister's Robes (16688, +0.00 DPS) [dungeon]; Vest of Elements (16666, -8.15 DPS, sim-verified) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 32.4 spell_power points (5.80 DPS) | yes | Manacle Cuffs (11962, -1.07 DPS) [quest]; Funeral Cuffs (12626, -1.48 DPS) [dungeon]; Runecloth Cuffs (254123, -1.51 DPS) [crafted] |
| hands | Theramore Handguards (271950) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Theramore Handwraps (271945, -0.04 DPS) [rep]; Hands of Power (13253, -1.53 DPS) [dungeon] |
| waist | Stormseeker's Girdle (272399) | Pix Xizzix [vendor] | 47.1 spell_power points (8.44 DPS) | yes | Crystallized Girdle (12606, -1.70 DPS) [dungeon]; Magister's Belt (16685, -2.31 DPS) [dungeon]; Sash of the Windreaver (18676, -2.40 DPS) [world] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | 65.6 spell_power points (11.77 DPS) | yes | Sentinel's Silk Leggings (237815, -2.16 DPS) [vendor]; Sentinel's Lizardhide Pants (237817, -2.16 DPS) [vendor]; Red Dragonscale Leggings (252603, -2.92 DPS, sim-verified) [crafted] |
| feet | The Postmaster's Treads (13391) | Stratholme: Postmaster Malown [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Omnicast Boots (11822, +0.00 DPS) [dungeon]; Kayser's Boots of Precision (22231, +0.00 DPS) [dungeon]; Dragonrider Boots (18102, -5.45 DPS, sim-verified) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Songstone of Ironforge (12543, -0.97 DPS) [quest]; Maiden's Circle (13001, -0.97 DPS) [world_drop]; Naglering (11669, -15.37 DPS, sim-verified) [dungeon] |
| finger2 | Seal of Rivendare (13345) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Songstone of Ironforge (12543, -0.53 DPS) [quest]; Maiden's Circle (13001, -0.53 DPS) [world_drop]; Deep Rooted Ring (19109, -0.91 DPS) [world] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+13.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20069, +0.00 DPS) [rep]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Hand of Edward the Odd (2243, -4.73 DPS, sim-verified) [world_drop] |
| off_hand | Rhombeard Protector (13205) | Blackrock Spire: Gizrul the Slavener [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Therazane's Touch (19315, +0.00 DPS) [rep]; Grand Marshal's Tome of Power (234589, +0.00 DPS) [pvp]; Grand Marshal's Barricade (235473, +0.00 DPS) [vendor] |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burning Totem (272433, -9.28 DPS, sim-verified) [vendor] |

**New at 60:** head: The Postmaster's Band; neck: Lady Maye's Pendant; shoulder: Theramore Shoulderguards; back: Arcanoweave Cloak; chest: The Postmaster's Tunic; wrist: Dryad's Wrist Bindings; hands: Theramore Handguards; waist: Stormseeker's Girdle; legs: Ironfeather Leggings; feet: The Postmaster's Treads; finger1: Channeler's Ring; finger2: Seal of Rivendare; trinket1: Burst of Knowledge; trinket2: Second Wind; off_hand: Rhombeard Protector; ranged: Totem of the Storm

No-known-source sample (15 of 2373, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

### Band 60, raid preset (dwarf, 5500331220001351-055000000000000000-0530020000000000)

Set DPS (verified): 783.5. Weights run: 5.2s. Verify run: 53.0s. 2373 eligible items had no known source.

Race sweep: dwarf 783.5 ± 0.6 (dps); the guide race dwarf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.198 ± 0.007, crit=0.717 ± 0.016 per rating point (14 rating = 1%, 10.044 per %), hit=1.255 ± 0.076 per rating point (10 rating = 1%, 12.551 per %), spell_haste=10.248 ± 0.600, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.879 ± 0.001, spirit=not significant (0.005 ± 0.005), mp5=not significant (0.005 ± 0.008)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Blue Dragonscale Helm (252604) | Leatherworking [crafted] | sim-verified (+1.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Spellweaver's Turban (22267, -1.20 DPS, sim-verified) [dungeon]; Mask of the Unforgiven (13404, -3.38 DPS) [dungeon]; Crimson Felt Hat (18727, -5.15 DPS) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 23.1 spell_power points (13.10 DPS) | yes | Star of Mystaria (12103, -3.06 DPS) [dungeon]; Emberfury Talisman (12929, -4.02 DPS) [dungeon]; Beads of Ogre Mojo (22149, -4.39 DPS) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 29.6 spell_power points (16.77 DPS) | yes | Burial Shawl (18681, -3.65 DPS) [dungeon]; Theramore Shoulderguards (272957, -4.68 DPS) [rep]; Argent Shoulders (19059, -6.82 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -5.50 DPS, sim-verified) [world]; Spritecaster Cape (11623, -8.45 DPS) [dungeon]; Shroud of the Exile (15421, -9.13 DPS) [quest] |
| chest | Tunic of the Crescent Moon (22409) | Stratholme: Baron Rivendare [dungeon] | sim-verified (+2.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Alanna's Embrace (13314, -0.29 DPS) [dungeon]; Vest of Elements (16666, -0.29 DPS) [dungeon]; Fernpulse Jerkin (15786, -2.10 DPS, sim-verified) [quest] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 23.6 spell_power points (13.37 DPS) | yes | Runecloth Cuffs (254123, -6.02 DPS) [crafted]; Slashclaw Bracers (13211, -6.24 DPS) [dungeon]; Blackmist Armguards (12966, -6.26 DPS) [dungeon] |
| hands | Trueaim Gauntlets (13255) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of the Greatfather (17721, -2.75 DPS) [crafted]; Storm Gauntlets (12632, -4.02 DPS) [crafted]; Hands of Power (13253, -7.26 DPS) [dungeon] |
| waist | Sash of the Windreaver (18676) | The Windreaver [world] | 27.8 spell_power points (15.73 DPS) | yes | Ban'thok Sash (11662, -0.71 DPS) [dungeon]; Highlander's Cloth Girdle (20047, -1.45 DPS) [rep]; Barrage Girdle (18721, -1.80 DPS) [dungeon] |
| legs | Sentinel's Silk Leggings (237815) (or Sentinel's Lizardhide Pants (237817)) | Illiyana Moonblaze [vendor] | 54.1 spell_power points (30.61 DPS) | yes | Sentinel's Lizardhide Pants (237817, +0.00 DPS) [vendor]; Ironfeather Leggings (252486, -1.39 DPS) [crafted]; Pristine Scorpid Leggings (252606, -3.41 DPS) [crafted] |
| feet | Greaves of Withering Despair (22240) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | 25.5 spell_power points (14.45 DPS) | yes | Omnicast Boots (11822, -1.79 DPS) [dungeon]; Stormcloth Boots (10039, -1.96 DPS) [crafted]; Venomspew Footpads (275606, -1.98 DPS) [crafted] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.67 DPS) [rep]; Don Mauricio's Band of Domination (22433, -2.55 DPS) [dungeon]; Naglering (11669, -14.42 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -1.86 DPS) [dungeon]; Maiden's Circle (13001, -2.78 DPS) [world_drop]; Don Julio's Band (19325, -6.50 DPS, sim-verified) [rep] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-verified (+5.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -0.71 DPS) [crafted]; Cannonball Runner (13382, -3.55 DPS) [dungeon]; Draconic Infused Emblem (22268, -5.45 DPS, sim-verified) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+4.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -3.79 DPS) [crafted]; Eye of the Beast (13968, -4.63 DPS, sim-verified) [quest]; Serenity Field (272439, -6.23 DPS) [vendor] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -3.06 DPS) [pvp]; Lord Valthalak's Staff of Command (22335, -12.65 DPS) [dungeon]; Headmaster's Charge (13937, -12.77 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Thunder (228176, -12.31 DPS, sim-verified) [vendor] |

**New at 60:** head: Blue Dragonscale Helm; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Tunic of the Crescent Moon; wrist: Dryad's Wrist Bindings; hands: Trueaim Gauntlets; waist: Sash of the Windreaver; legs: Sentinel's Silk Leggings; finger1: Rune Band of Wizardry; finger2: Channeler's Ring; trinket1: Smolderweb's Eye; trinket2: Weakness Analyzer; main_hand: Ironbark Staff; ranged: Totem of the Storm

No-known-source sample (15 of 2373, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle; 4642 Star of Xil'yeh

## Horde

### Band 20 (orc, 5300300000000000-000000000000000000-0000000000000000)

Set DPS (verified): 30.9. Weights run: 6.3s. Verify run: 12.1s. 274 eligible items had no known source.

Race sweep: orc 30.9 ± 0.0, troll 30.4 ± 0.0, tauren 29.9 ± 0.0, windshaper-skyborne 28.7 ± 0.0 (dps); the guide race orc is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.588 ± 0.007, crit=0.040 ± 0.001 per rating point (14 rating = 1%, 0.564 per %), hit=0.147 ± 0.005 per rating point (10 rating = 1%, 1.468 per %), spell_haste=-1.903 ± 0.108, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.902 ± 0.002, spirit=not significant (-0.180 ± 0.082), mp5=2.071 ± 0.126

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Totemic Leather Hood (252448) | Leatherworking [crafted] | 9.0 spell_power points (0.95 DPS) | yes | Pristine Circlet (253949, -0.32 DPS) [crafted]; Trapper's Leather Hood (252505, -0.45 DPS) [crafted]; Wisdom's Leather Hood (252507, -0.47 DPS, sim-verified) [crafted] |
| neck | - | - |  |  |  |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 10.3 spell_power points (1.08 DPS) | yes | Slime-encrusted Pads (6461, -0.43 DPS) [dungeon]; Double-Stitched Woolen Shoulders (4314, -0.66 DPS) [crafted]; Reinforced Woolen Shoulders (4315, -0.72 DPS, sim-verified) [crafted] |
| back | Heavy Woolen Cloak (4311) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Whelp Cloak (7283, -0.11 DPS) [crafted]; Battle Healer's Cloak (20427, -0.11 DPS) [rep]; Pearl-clasped Cloak (5542, -0.41 DPS, sim-verified) [crafted] |
| chest | Stormrider's Leather Armor (252492) | Leatherworking [crafted] | 10.9 spell_power points (1.15 DPS) | yes | Filigreed Pristine Gown (253901, -0.32 DPS) [crafted]; Totemic Leather Armor (252435, -0.33 DPS) [crafted]; Wisdom's Leather Armor (252493, -0.47 DPS, sim-verified) [crafted] |
| wrist | Mindthrust Bracers (1974) | Shadowfang Keep [dungeon] | 9.1 spell_power points (0.96 DPS) | yes | Owl Bracers (4796, -0.65 DPS) [vendor]; Bright Bracers (3647, -0.71 DPS) [world_drop]; Tabitha's Cuffs (251486, -1.40 DPS, sim-verified) [quest] |
| hands | Stormrider's Leather Gloves (252498) | Leatherworking [crafted] | 7.4 spell_power points (0.77 DPS) | yes | Gnoll Casting Gloves (892, -0.14 DPS) [world]; Pristine Gloves (253913, -0.17 DPS) [crafted]; Serpent Gloves (5970, -0.18 DPS, sim-verified) [dungeon] |
| waist | Pristine Sash (253925) (or Stormrider's Leather Belt (252432)) | Tailoring [crafted] | 6.4 spell_power points (0.67 DPS) | yes | Stormrider's Leather Belt (252432, +0.00 DPS) [crafted]; Novice Arcanist's Sash (253885, -0.06 DPS) [crafted]; Wisdom's Leather Belt (252433, -0.11 DPS) [crafted] |
| legs | Stormrider's Leather Pants (252502) | Leatherworking [crafted] | 13.5 spell_power points (1.42 DPS) | yes | Filigreed Pristine Leggings (253937, -0.42 DPS) [crafted]; Totemic Leather Pants (252446, -0.44 DPS) [crafted]; Wisdom's Leather Pants (252503, -0.47 DPS, sim-verified) [crafted] |
| feet | Spidersilk Boots (4320) | Tailoring [crafted] | 9.4 spell_power points (0.98 DPS) | yes | Stormrider's Leather Boots (252443, -0.04 DPS) [crafted]; Wisdom's Leather Boots (252444, -0.25 DPS) [crafted]; Totemic Leather Boots (252442, -0.35 DPS) [crafted] |
| finger1 | Advisor's Ring (20426) | Warsong Outriders [rep] | 9.1 spell_power points (0.96 DPS) | yes | Loop of Sacrifice (281673, -0.65 DPS) [quest]; Volcanic Rock Ring (12053, -0.77 DPS) [world_drop]; Furlfeather Ring (286745, -0.86 DPS) [world] |
| finger2 | Lavishly Jeweled Ring (1156) | The Deadmines: Gilnid [dungeon] | 3.5 spell_power points (0.37 DPS) | yes | Loop of Sacrifice (281673, -0.06 DPS) [quest]; Volcanic Rock Ring (12053, -0.19 DPS) [world_drop]; Furlfeather Ring (286745, -0.27 DPS) [world] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Evocator's Blade (2567) | Blackfathom Deeps [dungeon] | sim-verified (+1.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Staff of the Blessed Seer (2271, -0.12 DPS) [dungeon]; Gnarled Necromancer's Staff (251534, -0.33 DPS) [quest]; Crescent Staff (6505, -1.08 DPS, sim-verified) [quest] |
| off_hand | Seedcloud Buckler (6630) | Wailing Caverns: Verdan the Everliving [dungeon] | 7.9 spell_power points (0.83 DPS) | yes | Worn Turtle Shell Shield (6447, -0.40 DPS) [dungeon]; Owl's Disk (4822, -0.59 DPS) [vendor]; Bristlebark Buckler (15894, -0.59 DPS) [world_drop] |
| ranged | - | - |  |  |  |

**New at 20:** head: Totemic Leather Hood; shoulder: Magician's Mantle; back: Heavy Woolen Cloak; chest: Stormrider's Leather Armor; wrist: Mindthrust Bracers; hands: Stormrider's Leather Gloves; waist: Pristine Sash; legs: Stormrider's Leather Pants; feet: Spidersilk Boots; finger1: Advisor's Ring; finger2: Lavishly Jeweled Ring; main_hand: Evocator's Blade; off_hand: Seedcloud Buckler

No-known-source sample (15 of 274, see the JSON for more): 1189 Overseer's Ring; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 5255 Quilboar Tomahawk; 5821 Darkstalker Boots; 5968 Rugged Boots; 6360 Steelscale Crushfish; 6478 Rat Stompers; 7187 VanCleef's Boots; 7188 Stormwind Guard Shield

### Band 30 (orc, 5500331210001000-000000000000000000-0000000000000000)

Set DPS (verified): 62.1. Weights run: 5.8s. Verify run: 12.7s. 469 eligible items had no known source.

Race sweep: orc 62.1 ± 0.1, troll 61.3 ± 0.1, tauren 61.2 ± 0.1, windshaper-skyborne 59.7 ± 0.1 (dps); the guide race orc is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.724 ± 0.009, crit=0.077 ± 0.002 per rating point (14 rating = 1%, 1.083 per %), hit=0.270 ± 0.011 per rating point (10 rating = 1%, 2.699 per %), spell_haste=-0.923 ± 0.179, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.857 ± 0.002, spirit=not significant (-0.028 ± 0.073), mp5=1.529 ± 0.124

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Enchanter's Cowl (4322) | Tailoring [crafted] | 13.2 spell_power points (3.39 DPS) | yes | Totemic Leather Helm (252456, -0.32 DPS) [crafted]; Enduring Cap (3020, -0.42 DPS) [world_drop]; Holy Shroud (2721, -0.57 DPS) [world_drop] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 4.3 spell_power points (1.11 DPS) | yes | Darkspear Warding Pendant (272075, -0.19 DPS) [vendor]; Crystal Starfire Medallion (5003, -0.37 DPS) [world_drop]; Kaleidoscope Chain (13084, -0.37 DPS) [world_drop] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 15.5 spell_power points (3.98 DPS) | yes | Death Speaker Mantle (6685, -0.40 DPS) [dungeon]; Magician's Mantle (12998, -1.02 DPS) [world_drop]; Invoker's Mantle (215365, -1.25 DPS) [crafted] |
| back | Darkspear Raider's Cloak (272078) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Windsong Drape (15468, -0.20 DPS) [quest]; Resilient Cape (14400, -0.37 DPS) [world_drop]; Hillman's Cloak (3719, -0.74 DPS, sim-verified) [crafted] |
| chest | Green Silk Armor (7065) | Tailoring [crafted] | 18.4 spell_power points (4.72 DPS) | yes | Beguiler Robes (7728, -0.19 DPS) [dungeon]; Mechbuilder's Overalls (9508, -0.44 DPS) [dungeon]; Guardian Armor (4256, -0.56 DPS) [crafted] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 13.6 spell_power points (3.48 DPS) | yes | Mindthrust Bracers (1974, -1.47 DPS, sim-verified) [dungeon]; Glowing Magical Bracelets (13106, -2.00 DPS) [world_drop]; Nightsky Wristbands (6407, -2.37 DPS) [world_drop] |
| hands | Oilrag Handwraps (16741) | The Lost Pages [quest] | 10.4 spell_power points (2.68 DPS) | yes | Jutebraid Gloves (10654, -0.21 DPS) [quest]; Stormrider's Leather Gloves (252498, -0.65 DPS) [crafted]; Truefaith Gloves (7049, -0.84 DPS) [crafted] |
| waist | Skycaller's Leather Belt (252522) | Leatherworking [crafted] | 14.3 spell_power points (3.68 DPS) | yes | Defiler's Cloth Girdle (20164, -0.46 DPS, sim-verified) [rep]; Moss Cinch (6911, -0.60 DPS) [dungeon]; Belt of Arugal (6392, -0.81 DPS) [dungeon] |
| legs | Stormrider's Leather Pants (252502) | Leatherworking [crafted] | 14.3 spell_power points (3.68 DPS) | yes | Guardian Pants (5962, -0.14 DPS) [crafted]; Leech Pants (6910, -0.44 DPS) [dungeon]; Dark Ritual Leggings (270031, -0.71 DPS, sim-verified) [quest] |
| feet | Gilded Slippers (254001) | Tailoring [crafted] | 12.1 spell_power points (3.09 DPS) | yes | Acidic Walkers (9454, -0.33 DPS) [dungeon]; Spidersilk Boots (4320, -0.56 DPS) [crafted]; Stormrider's Leather Boots (252443, -0.63 DPS) [crafted] |
| finger1 | Ring of Power Regulation (273030) | Excavation Site: Wetlands: Relic Guardian [dungeon] | 10.6 spell_power points (2.71 DPS) | yes | Snake Hoop (6750, -0.25 DPS) [quest]; Runemender's Seal (273031, -0.83 DPS) [world]; Lavishly Jeweled Ring (1156, -1.60 DPS) [dungeon] |
| finger2 | Advisor's Ring (19521) | Warsong Outriders [rep] | 10.1 spell_power points (2.58 DPS) | yes | Snake Hoop (6750, -0.11 DPS) [quest]; Runemender's Seal (273031, -0.70 DPS) [world]; Lavishly Jeweled Ring (1156, -1.46 DPS) [dungeon] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Swinetusk Shank (6691) | Razorfen Kraul: Agathelos the Raging [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hydrocane (9452, -1.02 DPS) [dungeon]; Tendonscraper Dagger (273053, -1.02 DPS) [world]; Glimmering Staff (249392, -2.49 DPS, sim-verified) [crafted] |
| off_hand | Orb of Mystic Insight (249394) | Enchanting [crafted] | 11.3 spell_power points (2.91 DPS) | yes | Seedcloud Buckler (6630, -0.66 DPS, sim-verified) [dungeon]; Witch's Finger (16887, -1.42 DPS) [quest]; Heart of Agamaggan (6694, -1.63 DPS) [dungeon] |
| ranged | - | - |  |  |  |

**New at 30:** head: Enchanter's Cowl; neck: Archmagister's Faceted Pendant; shoulder: Bloodmage Mantle; back: Darkspear Raider's Cloak; chest: Green Silk Armor; wrist: Spidertank Oilrag; hands: Oilrag Handwraps; waist: Skycaller's Leather Belt; feet: Gilded Slippers; finger1: Ring of Power Regulation; finger2: Advisor's Ring; main_hand: Swinetusk Shank; off_hand: Orb of Mystic Insight

No-known-source sample (15 of 469, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5255 Quilboar Tomahawk

### Band 40 (orc, 5500331220001351-000000000000000000-0000000000000000)

Set DPS (verified): 107.8. Weights run: 7.4s. Verify run: 18.6s. 788 eligible items had no known source.

Race sweep: orc 107.8 ± 0.2, troll 107.2 ± 0.2, tauren 106.5 ± 0.2, windshaper-skyborne 103.5 ± 0.2 (dps); the guide race orc is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.893 ± 0.020, crit=0.191 ± 0.005 per rating point (14 rating = 1%, 2.677 per %), hit=0.352 ± 0.017 per rating point (10 rating = 1%, 3.520 per %), spell_haste=-3.192 ± 0.280, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.885 ± 0.002, spirit=1.202 ± 0.090, mp5=3.094 ± 0.333

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Miner's Hat of the Deep (9429) | Uldaman [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Whitemane's Chapeau (7720, +0.00 DPS) [dungeon]; Papal Fez (9431, +0.00 DPS) [dungeon]; Electromagnetic Gigaflux Reactivator (9492, -0.28 DPS) [dungeon] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Necklace of Calisea (1714, +0.00 DPS) [dungeon]; Triune Amulet (7722, +0.00 DPS) [dungeon]; Amberglow Talisman (10824, -0.50 DPS) [quest] |
| shoulder | Inquisitor's Shawl (19507) | Scarlet Monastery: High Inquisitor Fairbanks [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mantle of Doan (7712, +0.00 DPS) [dungeon]; Sheepshear Mantle (13115, +0.00 DPS) [world_drop]; Green Silken Shoulders (7057, -0.18 DPS) [crafted] |
| back | Long Silken Cloak (4326) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Icy Cloak (4327, +0.00 DPS) [crafted]; Cloak of Blight (6832, +0.00 DPS) [quest]; Darkspear Raider's Cloak (272077, +0.00 DPS) [vendor] |
| chest | Dreamweave Vest (10021) | Tailoring [crafted] | 42.9 spell_power points (10.01 DPS) | yes | Robe of Power (7054, -1.99 DPS) [crafted]; Robe of the Magi (1716, -2.22 DPS) [world_drop]; Deathchill Armor (10764, -2.29 DPS) [dungeon] |
| wrist | Green Whelp Bracers (7386) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Spidertank Oilrag (9448, +0.00 DPS) [dungeon]; Enchanted Kodo Bracers (13119, +0.00 DPS) [world_drop]; Mindthrust Bracers (1974, -0.32 DPS) [dungeon] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dreamweave Gloves (10019, -0.67 DPS) [crafted]; Bonefingers (10765, -2.91 DPS) [dungeon]; Red Mageweave Gloves (10018, -3.02 DPS) [crafted] |
| waist | Deathmage Sash (10771) | Razorfen Downs: Mordresh Fire Eye [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gilded Cord (254037, +0.00 DPS) [crafted]; Skycaller's Leather Belt (252522, -0.05 DPS) [crafted]; Mender's Leather Belt (252523, -0.43 DPS) [crafted] |
| legs | Red Mageweave Pants (10009) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warchief Kilt (7760, +0.00 DPS) [dungeon]; Stoneweaver Leggings (9407, +0.00 DPS) [dungeon]; Misplaced Pantaloons (276201, +0.00 DPS) [vendor] |
| feet | Skycaller's Leather Shoes (252532) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Furen's Boots (13100, +0.00 DPS) [world_drop]; Skycaller's Mail Boots (252563, +0.00 DPS) [crafted]; Mender's Leather Shoes (252533, -0.61 DPS) [crafted] |
| finger1 | Philanthropist's Ring (281635) | Greater Friend of the Library [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Power Regulation (273030, +0.00 DPS) [dungeon]; Runemender's Seal (273031, +0.00 DPS) [world]; Welken Ring (5011, -0.37 DPS) [world_drop] |
| finger2 | Advisor's Ring (19520) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Runemender's Seal (273031, -0.63 DPS) [world]; Ring of Power Regulation (273030, -0.70 DPS) [dungeon]; Welken Ring (5011, -1.26 DPS) [world_drop] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkspear Voodoo Seal (272059, -1.20 DPS) [vendor] |
| trinket2 | - | - |  |  |  |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Illusionary Rod (7713, -8.11 DPS) [dungeon]; Hypnotic Blade (7714, -9.44 DPS) [dungeon]; Soulstaff (249393, -11.20 DPS) [crafted] |
| off_hand | - | - |  |  |  |
| ranged | - | - |  |  |  |

**New at 40:** head: Miner's Hat of the Deep; neck: Glowing Eye of Mordresh; shoulder: Inquisitor's Shawl; back: Long Silken Cloak; chest: Dreamweave Vest; wrist: Green Whelp Bracers; hands: Gloves of the Greatfather; waist: Deathmage Sash; legs: Red Mageweave Pants; feet: Skycaller's Leather Shoes; finger1: Philanthropist's Ring; finger2: Advisor's Ring; trinket1: Ankh of Life; main_hand: Staff of Jordan

No-known-source sample (15 of 788, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

### Band 50 (orc, 5500331220001351-030000000000000000-0520000000000000)

Set DPS (verified): 186.6. Weights run: 6.9s. Verify run: 20.4s. 1025 eligible items had no known source.

Race sweep: orc 186.6 ± 0.3, tauren 184.1 ± 0.3, troll 184.0 ± 0.3, windshaper-skyborne 183.9 ± 0.3 (dps); the guide race orc is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=1.078 ± 0.022, crit=0.354 ± 0.009 per rating point (14 rating = 1%, 4.959 per %), hit=0.581 ± 0.034 per rating point (10 rating = 1%, 5.809 per %), spell_haste=-1.897 ± 0.400, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.873 ± 0.002, spirit=not significant (0.640 ± 0.331), mp5=1.684 ± 0.349

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Soothsayer's Headdress (17740) | Maraudon: Celebras the Cursed [dungeon] | 44.3 spell_power points (12.88 DPS) | yes | Red Mageweave Headband (10033, -1.09 DPS) [crafted]; Dreamweave Circlet (10041, -1.40 DPS) [crafted]; Charged Scorpid Helm (252581, -2.51 DPS) [crafted] |
| neck | Horizon Choker (13085) | World drop [world_drop] | 17.6 spell_power points (5.13 DPS) | yes | Mindburst Medallion (11196, -0.58 DPS) [quest]; Glowing Eye of Mordresh (10769, -0.59 DPS) [dungeon]; Gemshard Heart (17707, -0.86 DPS) [dungeon] |
| shoulder | Ironfeather Shoulders (15067) | Leatherworking [crafted] | 41.7 spell_power points (12.12 DPS) | yes | Lead Surveyor's Mantle (11842, -2.03 DPS, sim-verified) [dungeon]; Rotgrip Mantle (17732, -2.70 DPS) [dungeon]; Kentic Amice (11624, -2.86 DPS) [dungeon] |
| back | Spritecaster Cape (11623) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deep Woodlands Cloak (19121, -0.76 DPS) [quest]; Darkspear Raider's Cloak (272076, -1.75 DPS) [vendor]; Runecloth Cloak (13860, -1.94 DPS) [crafted] |
| chest | Feathered Breastplate (8349) | Leatherworking [crafted] | 45.1 spell_power points (13.13 DPS) | yes | Embrace of the Wind Serpent (12462, -2.29 DPS, sim-verified) [world]; Robes of Insight (940, -2.41 DPS) [world_drop]; Stone Guard's Pulsing Breastplate (220844, -2.44 DPS) [vendor] |
| wrist | Runic Leather Bracers (15092) | Leatherworking [crafted] | 20.8 spell_power points (6.04 DPS) | yes | Skycaller's Leather Bracers (252542, -0.01 DPS) [crafted]; Skycaller's Mail Bracers (252571, -0.01 DPS) [crafted]; Aristocratic Cuffs (12546, -0.18 DPS) [dungeon] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skycaller's Leather Gauntlets (252550, -0.93 DPS) [crafted]; Skycaller's Mail Gauntlets (252585, -0.93 DPS) [crafted]; Ogreseer Fists (11665, -2.32 DPS, sim-verified) [dungeon] |
| waist | Skycaller's Leather Waistguard (252476) (or Skycaller's Mail Belt (252589)) | Leatherworking [crafted] | 28.9 spell_power points (8.41 DPS) | yes | Skycaller's Mail Belt (252589, +0.00 DPS) [crafted]; Ban'thok Sash (11662, -0.10 DPS) [dungeon]; Dawnspire Cord (12466, -0.71 DPS) [dungeon] |
| legs | Stone Guard's Pulsing Legplates (220847) | PvP rank 6 · Stone Guard · Horde [vendor] | 36.7 spell_power points (10.68 DPS) | yes | Spellshock Leggings (9484, -0.86 DPS) [dungeon]; Senior Designer's Pantaloons (11841, -1.65 DPS) [dungeon]; Kilt of the Atal'ai Prophet (10807, -3.00 DPS, sim-verified) [dungeon] |
| feet | Greaves of Withering Despair (22240) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | 27.6 spell_power points (8.02 DPS) | yes | Skycaller's Leather Boots (252471, -0.21 DPS) [crafted]; Skycaller's Mail Sabatons (252577, -0.21 DPS) [crafted]; Skycaller's Leather Shoes (252532, -1.12 DPS) [crafted] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 25.0 spell_power points (7.26 DPS) | yes | Advisor's Ring (19519, -1.81 DPS) [rep]; Woodseed Hoop (17768, -2.38 DPS) [quest]; Mindseye Circle (10634, -2.66 DPS) [dungeon] |
| finger2 | Cyclopean Band (11824) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 19.1 spell_power points (5.56 DPS) | yes | Advisor's Ring (19519, -0.11 DPS) [rep]; Woodseed Hoop (17768, -0.68 DPS) [quest]; Mindseye Circle (10634, -0.95 DPS) [dungeon] |
| trinket1 | Darkspear Voodoo Seal (272061) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, -0.22 DPS) [world_drop]; Evonice's Landin' Pilla (18951, -0.59 DPS) [quest]; Uther's Strength (11302, -0.70 DPS) [world_drop] |
| trinket2 | Enamored Water Spirit (20503) | Da Voodoo [quest] | sim-verified (+1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Evonice's Landin' Pilla (18951, -0.10 DPS) [quest]; Uther's Strength (11302, -0.21 DPS) [world_drop]; Ankh of Life (1713, -1.58 DPS, sim-verified) [world_drop] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, +0.00 DPS) [world_drop]; Wildstaff (20556, +0.00 DPS) [quest]; Staff of Jordan (873, -16.65 DPS, sim-verified) [world_drop] |
| off_hand | Gizlock's Hypertech Buckler (17718) | Maraudon: Tinkerer Gizlock [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Flask of Forest Mojo (19115, -1.42 DPS) [quest]; Enthralled Sphere (11625, -1.42 DPS) [dungeon]; Truesilver Conduit (249455, -2.82 DPS, sim-verified) [crafted] |
| ranged | - | - |  |  |  |

**New at 50:** head: Soothsayer's Headdress; neck: Horizon Choker; shoulder: Ironfeather Shoulders; back: Spritecaster Cape; chest: Feathered Breastplate; wrist: Runic Leather Bracers; waist: Skycaller's Leather Waistguard; legs: Stone Guard's Pulsing Legplates; feet: Greaves of Withering Despair; finger1: Brainlash; finger2: Cyclopean Band; trinket1: Darkspear Voodoo Seal; trinket2: Enamored Water Spirit; main_hand: Blade of Eternal Darkness; off_hand: Gizlock's Hypertech Buckler

No-known-source sample (15 of 1025, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

### Band 60 (orc, 5500331220001351-055000010000000000-0520020000000000)

Set DPS (verified): 315.6. Weights run: 7.0s. Verify run: 64.6s. 2324 eligible items had no known source.

Race sweep: windshaper-skyborne 316.4 ± 0.6, orc 315.6 ± 0.5, tauren 312.5 ± 0.5, troll 312.4 ± 0.5 (dps); windshaper-skyborne beats the guide race orc by 0.8 (0.26%) ± 0.8, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=1.294 ± 0.038, crit=0.309 ± 0.009 per rating point (14 rating = 1%, 4.331 per %), hit=0.533 ± 0.031 per rating point (10 rating = 1%, 5.326 per %), spell_haste=not significant (-2.186 ± 0.554), spell_penetration=not significant (0.000 ± 0.000), nature_power=0.820 ± 0.002, spirit=not significant (-0.879 ± 0.602), mp5=not significant (0.282 ± 0.736)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Coif of The Five Thunders (227002) | Saving the Best for Last [quest] | 57.7 spell_power points (10.34 DPS) | yes | Black Dragonscale Helm (252605, -0.75 DPS) [crafted]; Warlord's Mail Helm (231663, -0.80 DPS) [pvp]; Blue Dragonscale Helm (252604, -9.41 DPS, sim-verified) [crafted] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | 35.6 spell_power points (6.38 DPS) | yes | Jeweled Amulet of Cainwyn (1443, -1.13 DPS) [world_drop]; Beads of Ogre Mojo (22149, -1.27 DPS) [quest]; Archlight Talisman (15856, -1.91 DPS) [quest] |
| shoulder | Ironfeather Shoulders (15067) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Darkspear Shoulderpads (272103, +0.00 DPS) [vendor]; Darkspear Shoulders (272104, +0.00 DPS) [vendor]; Darkspear Shoulderguards (272958, -5.20 DPS, sim-verified) [vendor] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -1.17 DPS) [world]; Shroud of the Exile (15421, -1.21 DPS) [quest]; Royal Tribunal Cloak (13376, -5.40 DPS, sim-verified) [dungeon] |
| chest | Ironfeather Breastplate (15066) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Alanna's Embrace (13314, +0.00 DPS) [dungeon]; Warlord's Mail Breastplate (231662, +0.00 DPS) [vendor]; Vest of Elements (16666, -7.09 DPS, sim-verified) [dungeon] |
| wrist | Bindings of The Five Thunders (227001) | An Earnest Proposition [quest] | sim-verified (+2.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Manacle Cuffs (11962, +0.00 DPS) [quest]; Dryad's Wrist Bindings (19596, +0.00 DPS) [rep] |
| hands | Gauntlets of The Five Thunders (227006) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Mail Gauntlets (231660, +0.00 DPS) [pvp]; Raider Handwraps (272097, +0.00 DPS) [vendor]; Raider Handguards (272101, -8.51 DPS, sim-verified) [vendor] |
| waist | Stormseeker's Girdle (272399) | Pix Xizzix [vendor] | 47.1 spell_power points (8.44 DPS) | yes | Magister's Belt (16685, -2.31 DPS) [dungeon]; Sash of the Windreaver (18676, -2.40 DPS) [world]; Crystallized Girdle (12606, -2.59 DPS, sim-verified) [dungeon] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | 65.6 spell_power points (11.77 DPS) | yes | General's Mail Leggings (231664, -0.40 DPS) [pvp]; Outrider's Silk Leggings (22747, -2.34 DPS) [rep]; Red Dragonscale Leggings (252603, -2.89 DPS, sim-verified) [crafted] |
| feet | Dragonrider Boots (18102) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 38.7 spell_power points (6.94 DPS) | yes | General's Mail Sabatons (231661, +0.00 DPS) [vendor]; Omnicast Boots (11822, -0.57 DPS) [dungeon]; General's Mail Boots (231667, -0.72 DPS) [pvp] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of Orgrimmar (12545, -0.97 DPS) [quest]; Maiden's Circle (13001, -0.97 DPS) [world_drop]; Naglering (11669, -15.00 DPS, sim-verified) [dungeon] |
| finger2 | Seal of Rivendare (13345) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of Orgrimmar (12545, -0.53 DPS) [quest]; Maiden's Circle (13001, -0.53 DPS) [world_drop]; Deep Rooted Ring (19109, -0.91 DPS) [world] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+13.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of the Beast (13968, +0.00 DPS) [quest]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20220, +0.00 DPS) [rep]; High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Hand of Edward the Odd (2243, -5.26 DPS, sim-verified) [world_drop] |
| off_hand | Rhombeard Protector (13205) | Blackrock Spire: Gizrul the Slavener [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Therazane's Touch (19315, +0.00 DPS) [rep]; High Warlord's Tome of Destruction (234563, +0.00 DPS) [pvp]; High Warlord's Barricade (235474, +0.00 DPS) [vendor] |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Thunder (228176, -8.99 DPS, sim-verified) [vendor] |

**New at 60:** head: Coif of The Five Thunders; neck: Lady Maye's Pendant; back: Arcanoweave Cloak; chest: Ironfeather Breastplate; wrist: Bindings of The Five Thunders; hands: Gauntlets of The Five Thunders; waist: Stormseeker's Girdle; legs: Ironfeather Leggings; feet: Dragonrider Boots; finger1: Channeler's Ring; finger2: Seal of Rivendare; trinket1: Burst of Knowledge; trinket2: Second Wind; off_hand: Rhombeard Protector; ranged: Totem of the Storm

No-known-source sample (15 of 2324, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

### Band 60, raid preset (orc, 5500331220001351-055000000000000000-0530020000000000)

Set DPS (verified): 785.9. Weights run: 5.2s. Verify run: 56.6s. 2324 eligible items had no known source.

Race sweep: windshaper-skyborne 787.6 ± 0.6, orc 785.9 ± 0.6, troll 782.1 ± 0.6, tauren 777.3 ± 0.6 (dps); windshaper-skyborne beats the guide race orc by 1.6 (0.21%) ± 0.9, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.198 ± 0.007, crit=0.717 ± 0.016 per rating point (14 rating = 1%, 10.044 per %), hit=1.255 ± 0.076 per rating point (10 rating = 1%, 12.551 per %), spell_haste=10.248 ± 0.600, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.879 ± 0.001, spirit=not significant (0.005 ± 0.005), mp5=not significant (0.005 ± 0.008)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 45.6 spell_power points (25.82 DPS) | yes | Blue Dragonscale Helm (252604, -2.54 DPS) [crafted]; Warlord's Mail Helm (231663, -4.87 DPS) [pvp]; Coif of The Five Thunders (227002, -5.44 DPS) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 23.1 spell_power points (13.10 DPS) | yes | Star of Mystaria (12103, -3.06 DPS) [dungeon]; Emberfury Talisman (12929, -4.02 DPS) [dungeon]; Beads of Ogre Mojo (22149, -4.39 DPS) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 29.6 spell_power points (16.77 DPS) | yes | Champion's Mail Spaulders (227160, +0.00 DPS) [vendor]; Warlord's Mail Spaulders (231659, +0.00 DPS) [pvp]; Argent Shoulders (19059, -3.58 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -5.68 DPS, sim-verified) [world]; Spritecaster Cape (11623, -8.45 DPS) [dungeon]; Shroud of the Exile (15421, -9.13 DPS) [quest] |
| chest | Stone Guard's Pulsing Breastplate (220844) | PvP rank 6 · Stone Guard · Horde [vendor] | 32.9 spell_power points (18.64 DPS) | yes | Legionnaire's Mail Breastplate (227165, +0.00 DPS) [vendor]; Warlord's Mail Breastplate (231662, +0.00 DPS) [vendor]; Fernpulse Jerkin (15786, -3.28 DPS, sim-verified) [quest] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 23.6 spell_power points (13.37 DPS) | yes | Runecloth Cuffs (254123, -6.02 DPS) [crafted]; Slashclaw Bracers (13211, -6.24 DPS) [dungeon]; Blackmist Armguards (12966, -6.26 DPS) [dungeon] |
| hands | Trueaim Gauntlets (13255) | Blackrock Spire: Shadow Hunter Vosh'gajin [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of the Greatfather (17721, -1.45 DPS, sim-verified) [crafted]; General's Mail Gauntlets (231660, -2.06 DPS) [pvp]; Storm Gauntlets (12632, -4.02 DPS) [crafted] |
| waist | Sash of the Windreaver (18676) | The Windreaver [world] | 27.8 spell_power points (15.73 DPS) | yes | Ban'thok Sash (11662, -0.71 DPS) [dungeon]; Defiler's Cloth Girdle (20163, -1.45 DPS) [rep]; Barrage Girdle (18721, -1.80 DPS) [dungeon] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | 51.6 spell_power points (29.21 DPS) | yes | General's Mail Leggings (231664, -4.99 DPS) [pvp]; Pristine Scorpid Leggings (252606, -7.02 DPS, sim-verified) [crafted]; Legionnaire's Mail Leggings (227161, -9.74 DPS) [pvp] |
| feet | Greaves of Withering Despair (22240) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | 25.5 spell_power points (14.45 DPS) | yes | General's Mail Sabatons (231661, -1.22 DPS) [vendor]; Omnicast Boots (11822, -1.79 DPS) [dungeon]; Stormcloth Boots (10039, -1.96 DPS) [crafted] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.67 DPS) [rep]; Don Mauricio's Band of Domination (22433, -2.55 DPS) [dungeon]; Naglering (11669, -14.39 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -1.86 DPS) [dungeon]; Maiden's Circle (13001, -2.78 DPS) [world_drop]; Don Julio's Band (19325, -4.62 DPS, sim-verified) [rep] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-verified (+5.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -0.71 DPS) [crafted]; Rune of the Guard Captain (19120, -2.13 DPS) [quest]; Draconic Infused Emblem (22268, -5.61 DPS, sim-verified) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+4.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -3.79 DPS) [crafted]; Eye of the Beast (13968, -4.52 DPS, sim-verified) [quest]; Rune of the Guard Captain (19120, -5.22 DPS) [quest] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -3.06 DPS) [pvp]; Headmaster's Charge (13937, -12.40 DPS, sim-verified) [dungeon]; Lord Valthalak's Staff of Command (22335, -12.65 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Totem of the Storm (23199) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Totem of Thunder (228176, -12.58 DPS, sim-verified) [vendor] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Stone Guard's Pulsing Breastplate; wrist: Dryad's Wrist Bindings; hands: Trueaim Gauntlets; waist: Sash of the Windreaver; legs: Ironfeather Leggings; finger1: Rune Band of Wizardry; finger2: Channeler's Ring; trinket1: Smolderweb's Eye; trinket2: Weakness Analyzer; main_hand: Ironbark Staff; ranged: Totem of the Storm

No-known-source sample (15 of 2324, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2016 Dusty Chain Armor; 2273 Guerrilla Armor; 2314 Toughened Leather Armor; 2543 Militia Pants; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3579 Ornate Copper Shoulders; 3738 Brewing Rod; 4081 Blackforge Leggings; 4196 Feathered Mantle

