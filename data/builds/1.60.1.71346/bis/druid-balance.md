# Leveling BiS: Balance

Prototype output of `sim/cmd/leveling-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 20 (night-elf, 5231000000000000-00000000000000000000-0000000000000000)

Set DPS (verified): 46.5. Weights run: 4.2s. Verify run: 6.3s. 251 eligible items had no known source.

Race sweep: high-order-skyborne 46.5 ± 0.1, night-elf 46.5 ± 0.1 (dps); high-order-skyborne beats the guide race night-elf by 0.0 (0.08%) ± 0.1, inside error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.599 ± 0.008, crit=0.052 ± 0.001 per rating point (14 rating = 1%, 0.723 per %), hit=0.189 ± 0.006 per rating point (10 rating = 1%, 1.886 per %), spell_haste=0.404 ± 0.073, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.794 ± 0.001, arcane_power=0.206 ± 0.001, spirit=-0.075 ± 0.018, mp5=1.036 ± 0.077

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Totemic Leather Hood (252448) | Leatherworking [crafted] | 9.0 spell_power points (2.73 DPS) | yes | Wisdom's Leather Hood (252507, -0.91 DPS, sim-verified) [crafted]; Pristine Circlet (253949, -0.91 DPS) [crafted]; Trapper's Leather Hood (252505, -1.27 DPS) [crafted] |
| neck | - | - |  |  |  |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 10.4 spell_power points (3.15 DPS) | yes | Reinforced Woolen Shoulders (4315, -0.87 DPS, sim-verified) [crafted]; Double-Stitched Woolen Shoulders (4314, -1.94 DPS) [crafted]; Slime-encrusted Pads (6461, -2.21 DPS) [dungeon] |
| back | Heavy Woolen Cloak (4311) | Tailoring [crafted] | sim-verified (46.5 DPS) | yes | Pearl-clasped Cloak (5542, -0.06 DPS) [crafted]; Black Whelp Cloak (7283, -0.30 DPS) [crafted]; Caretaker's Cape (20428, -0.30 DPS) [rep] |
| chest | Stormrider's Leather Armor (252492) | Leatherworking [crafted] | 11.0 spell_power points (3.34 DPS) | yes | Wisdom's Leather Armor (252493, -0.91 DPS, sim-verified) [crafted]; Filigreed Pristine Gown (253901, -0.91 DPS) [crafted]; Totemic Leather Armor (252435, -0.97 DPS) [crafted] |
| wrist | Mindthrust Bracers (1974) | Shadowfang Keep [dungeon] | 6.1 spell_power points (1.85 DPS) | yes | Bright Bracers (3647, -1.12 DPS) [world_drop]; Owl Bracers (4796, -1.22 DPS, sim-verified) [vendor]; Inscribed Leather Bracers (3205, -1.31 DPS) [dungeon] |
| hands | Stormrider's Leather Gloves (252498) | Leatherworking [crafted] | 7.4 spell_power points (2.24 DPS) | yes | Serpent Gloves (5970, -0.12 DPS) [dungeon]; Gnoll Casting Gloves (892, -0.42 DPS) [world]; Windfelt Gloves (5630, -0.49 DPS) [quest] |
| waist | Pristine Sash (253925) (or Stormrider's Leather Belt (252432)) | Tailoring [crafted] | 6.4 spell_power points (1.94 DPS) | yes | Stormrider's Leather Belt (252432, +0.00 DPS) [crafted]; Novice Arcanist's Sash (253885, -0.18 DPS) [crafted]; Wisdom's Leather Belt (252433, -0.30 DPS) [crafted] |
| legs | Stormrider's Leather Pants (252502) | Leatherworking [crafted] | 13.6 spell_power points (4.12 DPS) | yes | Wisdom's Leather Pants (252503, -0.91 DPS, sim-verified) [crafted]; Filigreed Pristine Leggings (253937, -1.21 DPS) [crafted]; Totemic Leather Pants (252446, -1.27 DPS) [crafted] |
| feet | Spidersilk Boots (4320) | Tailoring [crafted] | 9.4 spell_power points (2.85 DPS) | yes | Stormrider's Leather Boots (252443, -0.12 DPS) [crafted]; Wisdom's Leather Boots (252444, -0.73 DPS) [crafted]; Totemic Leather Boots (252442, -1.03 DPS) [crafted] |
| finger1 | Lorekeeper's Ring (20431) | Silverwing Sentinels [rep] | 7.1 spell_power points (2.14 DPS) | yes | Lavishly Jeweled Ring (1156, -1.05 DPS) [dungeon]; Volcanic Rock Ring (12053, -1.60 DPS) [world_drop]; Furlfeather Ring (286745, -1.84 DPS) [world] |
| finger2 | Minor Channeling Ring (1449) | WANTED: Chok'sul [quest] | 6.2 spell_power points (1.88 DPS) | yes | Lavishly Jeweled Ring (1156, -0.91 DPS, sim-verified) [dungeon]; Volcanic Rock Ring (12053, -1.33 DPS) [world_drop]; Furlfeather Ring (286745, -1.58 DPS) [world] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Evocator's Blade (2567) | Blackfathom Deeps [dungeon] | 29.2 spell_power points (8.85 DPS) | yes | Staff of the Blessed Seer (2271, -1.34 DPS, sim-verified) [dungeon]; Emberstone Staff (5201, -1.58 DPS) [dungeon]; Buzzer Blade (2169, -2.18 DPS) [dungeon] |
| off_hand | Dwarven Tome (279898) | Important Heirlooms [quest] | 3.0 spell_power points (0.91 DPS) | yes | Tear of Grief (5611, -0.00 DPS) [quest]; Mathystra Channeling Orb (281291, -0.00 DPS) [quest]; Spellbinder Orb (15926, -0.36 DPS) [dungeon] |
| ranged | - | - |  |  |  |

**New at 20:** head: Totemic Leather Hood; shoulder: Magician's Mantle; back: Heavy Woolen Cloak; chest: Stormrider's Leather Armor; wrist: Mindthrust Bracers; hands: Stormrider's Leather Gloves; waist: Pristine Sash; legs: Stormrider's Leather Pants; feet: Spidersilk Boots; finger1: Lorekeeper's Ring; finger2: Minor Channeling Ring; main_hand: Evocator's Blade; off_hand: Dwarven Tome

No-known-source sample (15 of 251, see the JSON for more): 1189 Overseer's Ring; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 5821 Darkstalker Boots; 5968 Rugged Boots; 6360 Steelscale Crushfish; 6478 Rat Stompers

### Band 30 (night-elf, 5232220113000000-00000000000000000000-0000000000000000)

Set DPS (verified): 82.6. Weights run: 4.4s. Verify run: 8.0s. 425 eligible items had no known source.

Race sweep: night-elf 82.6 ± 0.1, high-order-skyborne 82.3 ± 0.1 (dps); the guide race night-elf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.556 ± 0.010, crit=0.114 ± 0.002 per rating point (14 rating = 1%, 1.590 per %), hit=0.247 ± 0.009 per rating point (10 rating = 1%, 2.472 per %), spell_haste=0.539 ± 0.097, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.820 ± 0.001, arcane_power=0.180 ± 0.001, spirit=not significant (-0.003 ± 0.010), mp5=1.083 ± 0.104

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Totemic Leather Helm (252456) | Leatherworking [crafted] | 12.0 spell_power points (4.62 DPS) | yes | Enchanter's Cowl (4322, -0.37 DPS, sim-verified) [crafted]; Holy Shroud (2721, -0.39 DPS) [world_drop]; Silk Headband (7050, -1.16 DPS) [crafted] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 3.3 spell_power points (1.28 DPS) | yes | Seal of the Expedition (271920, -0.21 DPS) [rep]; Crystal Starfire Medallion (5003, -0.43 DPS) [world_drop]; Kaleidoscope Chain (13084, -0.43 DPS) [world_drop] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 14.0 spell_power points (5.39 DPS) | yes | Death Speaker Mantle (6685, -0.62 DPS, sim-verified) [dungeon]; Magician's Mantle (12998, -1.54 DPS) [world_drop]; Invoker's Mantle (215365, -1.63 DPS) [crafted] |
| back | Vine Pruner's Cloak (279835) | A Green Sample [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hillman's Cloak (3719, +0.00 DPS) [crafted]; Expeditionary's Cape (271923, -0.21 DPS) [rep]; Heavy Woolen Cloak (4311, -0.39 DPS) [crafted] |
| chest | Green Silk Armor (7065) | Tailoring [crafted] | 16.2 spell_power points (6.25 DPS) | yes | Beguiler Robes (7728, -0.21 DPS) [dungeon]; Mechbuilder's Overalls (9508, -0.60 DPS) [dungeon]; Guardian Armor (4256, -0.64 DPS) [crafted] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 12.2 spell_power points (4.72 DPS) | yes | Mindthrust Bracers (1974, -2.30 DPS, sim-verified) [dungeon]; Glowing Magical Bracelets (13106, -3.00 DPS) [world_drop]; Nightsky Wristbands (6407, -3.43 DPS) [world_drop] |
| hands | Stormrider's Leather Gloves (252498) | Leatherworking [crafted] | 7.2 spell_power points (2.78 DPS) | yes | Serpent Gloves (5970, -0.09 DPS) [dungeon]; Gloves of Insight (9698, -0.09 DPS) [quest]; Town Clerk's Mittens (270029, -0.13 DPS) [quest] |
| waist | Skycaller's Leather Belt (252522) | Leatherworking [crafted] | 13.3 spell_power points (5.14 DPS) | yes | Highlander's Cloth Girdle (20099, -0.26 DPS) [rep]; Moss Cinch (6911, -0.51 DPS) [dungeon]; Belt of Arugal (6392, -1.03 DPS) [dungeon] |
| legs | Dark Ritual Leggings (270031) | Blackfathom Villainy [quest] | 14.0 spell_power points (5.39 DPS) | yes | Stormrider's Leather Pants (252502, -0.26 DPS) [crafted]; Guardian Pants (5962, -0.60 DPS) [crafted]; Gaze Dreamer Pants (6903, -0.77 DPS) [dungeon] |
| feet | Gilded Slippers (254001) | Tailoring [crafted] | 10.9 spell_power points (4.19 DPS) | yes | Acidic Walkers (9454, -0.58 DPS, sim-verified) [dungeon]; Spidersilk Boots (4320, -0.64 DPS) [crafted]; Stormrider's Leather Boots (252443, -0.81 DPS) [crafted] |
| finger1 | Ring of Power Regulation (273030) | Excavation Site: Wetlands: Relic Guardian [dungeon] | 9.2 spell_power points (3.56 DPS) | yes | Snake Hoop (6750, -0.18 DPS) [quest]; Runemender's Seal (273031, -1.12 DPS) [world]; Minor Channeling Ring (1449, -1.21 DPS) [quest] |
| finger2 | Lorekeeper's Ring (19525) | Silverwing Sentinels [rep] | 9.2 spell_power points (3.53 DPS) | yes | Snake Hoop (6750, -0.15 DPS) [quest]; Runemender's Seal (273031, -1.09 DPS) [world]; Minor Channeling Ring (1449, -1.18 DPS) [quest] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Swinetusk Shank (6691) | Razorfen Kraul: Agathelos the Raging [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hydrocane (9452, -1.54 DPS) [dungeon]; Tendonscraper Dagger (273053, -1.54 DPS) [world]; Glimmering Staff (249392, -3.86 DPS, sim-verified) [crafted] |
| off_hand | Orb of Mystic Insight (249394) | Enchanting [crafted] | 10.3 spell_power points (3.98 DPS) | yes | Eye of Paleth (2943, -2.10 DPS, sim-verified) [quest]; Orb of Souls (249395, -2.44 DPS) [crafted]; Satyr's Rod (15962, -2.70 DPS) [world_drop] |
| ranged | - | - |  |  |  |

**New at 30:** head: Totemic Leather Helm; neck: Archmagister's Faceted Pendant; shoulder: Bloodmage Mantle; back: Vine Pruner's Cloak; chest: Green Silk Armor; wrist: Spidertank Oilrag; waist: Skycaller's Leather Belt; legs: Dark Ritual Leggings; feet: Gilded Slippers; finger1: Ring of Power Regulation; finger2: Lorekeeper's Ring; main_hand: Swinetusk Shank; off_hand: Orb of Mystic Insight

No-known-source sample (15 of 425, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 5000 Coral Band

### Band 40 (night-elf, 5432220115101301-00000000000000000000-0000000000000000)

Set DPS (verified): 196.0. Weights run: 5.0s. Verify run: 7.7s. 583 eligible items had no known source.

Race sweep: night-elf 196.0 ± 0.2, high-order-skyborne 194.7 ± 0.2 (dps); the guide race night-elf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.510 ± 0.016, crit=0.217 ± 0.008 per rating point (14 rating = 1%, 3.042 per %), hit=0.466 ± 0.022 per rating point (10 rating = 1%, 4.662 per %), spell_haste=1.485 ± 0.175, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.671 ± 0.001, arcane_power=0.329 ± 0.002, spirit=not significant (0.408 ± 0.125), mp5=1.127 ± 0.173

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellpower Goggles Xtreme (10502) | Engineering [crafted] | 21.0 spell_power points (10.29 DPS) | yes | Papal Fez (9431, -0.32 DPS) [dungeon]; Whitemane's Chapeau (7720, -1.96 DPS) [dungeon]; Miner's Hat of the Deep (9429, -2.78 DPS, sim-verified) [dungeon] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | 11.1 spell_power points (5.43 DPS) | yes | Triune Amulet (7722, -0.11 DPS) [dungeon]; Prodigious Shadowshard Pendant (17773, -1.02 DPS) [quest]; Black Horn Necklace (279863, -1.51 DPS) [dungeon] |
| shoulder | Inquisitor's Shawl (19507) | Scarlet Monastery: High Inquisitor Fairbanks [dungeon] | 13.6 spell_power points (6.68 DPS) | yes | Green Silken Shoulders (7057, -0.01 DPS) [crafted]; Bloodmage Mantle (7684, -0.02 DPS) [dungeon]; Mantle of Doan (7712, -0.15 DPS) [dungeon] |
| back | Priestess Cloak (274613) | The Drowned City: Var'Taka [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Icy Cloak (4327, -1.79 DPS) [crafted]; Long Silken Cloak (4326, -2.23 DPS) [crafted]; Guardian Cloak (5965, -2.23 DPS) [crafted] |
| chest | Robe of the Magi (1716) | World drop [world_drop] | sim-verified (+1.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Dreamweave Vest (10021, -1.49 DPS, sim-verified) [crafted]; Robe of Power (7054, -1.82 DPS) [crafted]; Elemental Raiment (9434, -2.99 DPS) [world_drop] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 12.4 spell_power points (6.07 DPS) | yes | Green Whelp Bracers (7386, -1.60 DPS, sim-verified) [crafted]; Guardian Leather Bracers (4260, -1.63 DPS) [crafted]; Arcane Runed Bracers (4744, -1.66 DPS) [quest] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dreamweave Gloves (10019, -5.90 DPS, sim-verified) [crafted]; Red Mageweave Gloves (10018, -7.16 DPS) [crafted]; Skycaller's Leather Gloves (252529, -7.41 DPS) [crafted] |
| waist | Highlander's Cloth Girdle (20098) | The League of Arathor [rep] | 16.0 spell_power points (7.86 DPS) | yes | Deathmage Sash (10771, -0.68 DPS) [dungeon]; Star Belt (4329, -0.69 DPS) [crafted]; Skycaller's Leather Belt (252522, -1.90 DPS, sim-verified) [crafted] |
| legs | Red Mageweave Pants (10009) | Tailoring [crafted] | 20.1 spell_power points (9.86 DPS) | yes | Stoneweaver Leggings (9407, -2.03 DPS) [dungeon]; Gaze Dreamer Pants (6903, -2.18 DPS) [dungeon]; Warchief Kilt (7760, -3.51 DPS, sim-verified) [dungeon] |
| feet | Skycaller's Leather Shoes (252532) | Leatherworking [crafted] | 18.6 spell_power points (9.12 DPS) | yes | Mender's Leather Shoes (252533, -2.05 DPS, sim-verified) [crafted]; Gilded Slippers (254001, -3.14 DPS) [crafted]; Acidic Walkers (9454, -3.87 DPS) [dungeon] |
| finger1 | Philanthropist's Ring (281635) | Greater Friend of the Library [quest] | 12.6 spell_power points (6.15 DPS) | yes | Ring of Power Regulation (273030, -1.55 DPS) [dungeon]; Band of Bossman (286428, -1.72 DPS) [dungeon]; Snake Hoop (6750, -1.96 DPS) [quest] |
| finger2 | Lorekeeper's Ring (19524) | Silverwing Sentinels [rep] | 12.4 spell_power points (6.07 DPS) | yes | Ring of Power Regulation (273030, -1.56 DPS, sim-verified) [dungeon]; Band of Bossman (286428, -1.64 DPS) [dungeon]; Snake Hoop (6750, -1.88 DPS) [quest] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+1.3 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Enriched Seal (271905) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodspine Staff (274606, -11.26 DPS, sim-verified) [dungeon]; Shadowlight Athame (274998, -13.10 DPS) [dungeon]; Illusionary Rod (7713, -13.88 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

**New at 40:** head: Spellpower Goggles Xtreme; neck: Glowing Eye of Mordresh; shoulder: Inquisitor's Shawl; back: Priestess Cloak; chest: Robe of the Magi; hands: Gloves of the Greatfather; waist: Highlander's Cloth Girdle; legs: Red Mageweave Pants; feet: Skycaller's Leather Shoes; finger1: Philanthropist's Ring; finger2: Lorekeeper's Ring; trinket1: Ankh of Life; trinket2: Enriched Seal; main_hand: Staff of Jordan; ranged: Talons of Wrath

No-known-source sample (15 of 583, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 5000 Coral Band

### Band 50 (night-elf, 5532220115101301-00000000000000000000-0540000000000000)

Set DPS (verified): 289.5. Weights run: 4.8s. Verify run: 12.4s. 775 eligible items had no known source.

Race sweep: night-elf 289.5 ± 0.3, high-order-skyborne 288.2 ± 0.3 (dps); the guide race night-elf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.540 ± 0.011, crit=0.117 ± 0.005 per rating point (14 rating = 1%, 1.638 per %), hit=0.248 ± 0.013 per rating point (10 rating = 1%, 2.480 per %), spell_haste=0.444 ± 0.097, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.760 ± 0.002, arcane_power=0.240 ± 0.001, spirit=0.422 ± 0.067, mp5=0.857 ± 0.066

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Soothsayer's Headdress (17740) | Maraudon: Celebras the Cursed [dungeon] | 34.5 spell_power points (12.76 DPS) | yes | Dreamweave Circlet (10041, -1.12 DPS) [crafted]; Red Mageweave Headband (10033, -1.73 DPS) [crafted]; Spellpower Goggles Xtreme Plus (15999, -2.77 DPS) [crafted] |
| neck | Talvash's Enhancing Necklace (7673) | Restoring the Necklace [quest] | 12.5 spell_power points (4.64 DPS) | yes | Mindburst Medallion (11196, -0.44 DPS) [quest]; Glowing Eye of Mordresh (10769, -0.45 DPS) [dungeon]; Triune Amulet (7722, -0.59 DPS) [dungeon] |
| shoulder | Ironfeather Shoulders (15067) | Leatherworking [crafted] | 29.2 spell_power points (10.80 DPS) | yes | Kentic Amice (11624, -2.08 DPS) [dungeon]; Rotgrip Mantle (17732, -2.39 DPS) [dungeon]; Skycaller's Leather Shoulders (252537, -3.25 DPS) [crafted] |
| back | Spritecaster Cape (11623) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Runecloth Cloak (13860, -1.36 DPS, sim-verified) [crafted]; Priestess Cloak (274613, -2.77 DPS) [dungeon]; Big Voodoo Cloak (8216, -3.67 DPS) [crafted] |
| chest | Feathered Breastplate (8349) | Leatherworking [crafted] | 34.5 spell_power points (12.78 DPS) | yes | Flamestrider Robes (11747, -2.08 DPS) [dungeon]; Dreamweave Vest (10021, -2.13 DPS) [crafted]; Embrace of the Wind Serpent (12462, -3.88 DPS, sim-verified) [world] |
| wrist | Runic Leather Bracers (15092) | Leatherworking [crafted] | sim-verified (+0.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Skycaller's Leather Bracers (252542, -0.58 DPS, sim-verified) [crafted]; Nethergeld Cuffs (254061, -0.93 DPS) [crafted]; Mender's Leather Bracers (252543, -1.14 DPS) [crafted] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dreamweave Gloves (10019, -3.14 DPS) [crafted]; Ogreseer Fists (11665, -3.32 DPS) [dungeon]; Skycaller's Leather Gauntlets (252550, -5.99 DPS, sim-verified) [crafted] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Satyrmane Sash (17755, -0.18 DPS) [dungeon]; Ghostweave Cord (254073, -0.46 DPS) [crafted]; Skycaller's Leather Waistguard (252476, -0.77 DPS, sim-verified) [crafted] |
| legs | Spellshock Leggings (9484) | Zul'Farrak [dungeon] | 28.4 spell_power points (10.51 DPS) | yes | Brusslehide Leggings (17751, -0.60 DPS) [dungeon]; Senior Designer's Pantaloons (11841, -1.86 DPS) [dungeon]; Knight's Crackling Leather Leggings (220864, -2.55 DPS) [vendor] |
| feet | Skycaller's Leather Boots (252471) | Leatherworking [crafted] | 20.9 spell_power points (7.75 DPS) | yes | Stormcloth Boots (10039, -0.29 DPS) [crafted]; Skycaller's Leather Shoes (252532, -0.76 DPS) [crafted]; Sergeant Major's Crackling Leather Boots (220862, -0.76 DPS) [vendor] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 18.5 spell_power points (6.85 DPS) | yes | Cyclopean Band (11824, -1.50 DPS) [dungeon]; Band of the Unicorn (7553, -2.04 DPS) [world_drop]; Philanthropist's Ring (281635, -2.15 DPS) [quest] |
| finger2 | Lorekeeper's Ring (19523) | Silverwing Sentinels [rep] | 15.4 spell_power points (5.71 DPS) | yes | Cyclopean Band (11824, -0.35 DPS) [dungeon]; Band of the Unicorn (7553, -0.90 DPS) [world_drop]; Philanthropist's Ring (281635, -1.01 DPS) [quest] |
| trinket1 | Zarla's Snack Pouch (276744) | Alcaz Prison: Blazeroar [dungeon] | sim-verified (+5.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, -1.85 DPS) [world_drop]; Ankh of Life (1713, -2.20 DPS) [world_drop]; Enriched Seal (271903, -5.28 DPS, sim-verified) [rep] |
| trinket2 | Thunderbrew's Boot Flask (744) | Sweet Amber [quest] | sim-verified (-5.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Uther's Strength (11302, +0.00 DPS) [world_drop]; Enriched Seal (271903, +0.00 DPS) [rep] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, +0.00 DPS) [world_drop]; Enchantresses' Spire (287025, +0.00 DPS) [dungeon]; Staff of Jordan (873, -8.41 DPS, sim-verified) [world_drop] |
| off_hand | Truesilver Conduit (249455) | Enchanting [crafted] | 14.3 spell_power points (5.30 DPS) | yes | Orb of the Forgotten Seer (7685, -0.12 DPS) [dungeon]; Enthralled Sphere (11625, -0.81 DPS) [dungeon]; Orb of Lorica (11262, -1.08 DPS) [quest] |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

**New at 50:** head: Soothsayer's Headdress; neck: Talvash's Enhancing Necklace; shoulder: Ironfeather Shoulders; back: Spritecaster Cape; chest: Feathered Breastplate; wrist: Runic Leather Bracers; waist: Ban'thok Sash; legs: Spellshock Leggings; feet: Skycaller's Leather Boots; finger1: Brainlash; finger2: Lorekeeper's Ring; trinket1: Zarla's Snack Pouch; trinket2: Thunderbrew's Boot Flask; main_hand: Blade of Eternal Darkness; off_hand: Truesilver Conduit

No-known-source sample (15 of 775, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

### Band 60 (night-elf, 5532220115101301-00000000000000000000-5553010000000000)

Set DPS (verified): 436.9. Weights run: 4.2s. Verify run: 34.0s. 2071 eligible items had no known source.

Race sweep: night-elf 436.9 ± 0.4, high-order-skyborne 436.0 ± 0.4 (dps); the guide race night-elf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.488 ± 0.014, crit=0.152 ± 0.006 per rating point (14 rating = 1%, 2.132 per %), hit=0.354 ± 0.018 per rating point (10 rating = 1%, 3.539 per %), spell_haste=not significant (0.226 ± 0.117), spell_penetration=not significant (0.000 ± 0.000), nature_power=0.772 ± 0.002, arcane_power=0.228 ± 0.001, spirit=0.823 ± 0.089, mp5=1.571 ± 0.104

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 47.2 spell_power points (21.98 DPS) | yes | Feralheart Cowl (226773, -0.20 DPS) [quest]; Living Crown (252561, -0.90 DPS) [crafted]; Crimson Felt Hat (18727, -1.92 DPS) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jeweled Amulet of Cainwyn (1443, +0.00 DPS) [world_drop]; Lady Maye's Pendant (14558, +0.00 DPS) [world_drop]; Beads of Ogre Mojo (22149, +0.00 DPS) [quest] |
| shoulder | Ironfeather Shoulders (15067) | Leatherworking [crafted] | 31.3 spell_power points (14.59 DPS) | yes | Field Marshal's Dragonhide Spaulders (231699, +0.00 DPS) [pvp]; Argent Shoulders (19059, -0.28 DPS) [crafted]; Lieutenant Commander's Dragonhide Spaulders (227190, -1.05 DPS) [vendor] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -0.37 DPS) [quest]; Crystalline Threaded Cape (20697, -0.69 DPS) [world]; Spritecaster Cape (11623, -0.74 DPS) [dungeon] |
| chest | Ironfeather Breastplate (15066) | Leatherworking [crafted] | 49.9 spell_power points (23.22 DPS) | yes | Feathered Breastplate (8349, -2.92 DPS) [crafted]; Field Marshal's Dragonhide Armor (231696, -3.60 DPS) [vendor]; Embrace of the Wind Serpent (12462, -4.34 DPS) [world] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 31.7 spell_power points (14.74 DPS) | yes | Feralheart Wraps (226775, -4.68 DPS) [quest]; Bleak Howler Armguards (13208, -5.00 DPS) [dungeon]; Wyrmthalak's Shackles (13958, -5.74 DPS) [quest] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of Power (13253, +0.00 DPS) [dungeon]; Feralheart Hands (226777, +0.00 DPS) [quest]; Marshal's Dragonhide Gloves (231700, +0.00 DPS) [vendor] |
| waist | Elunite Cord (272401) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sash of Mercy (14553, +0.00 DPS) [world_drop]; Caretaker's Cord (272398, +0.00 DPS) [vendor]; Crystallized Girdle (12606, -0.24 DPS) [dungeon] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Leggings of Arcana (12756, +0.00 DPS) [quest]; Sentinel's Silk Leggings (22752, -1.59 DPS) [rep]; Marshal's Dragonhide Pants (231697, -2.20 DPS) [vendor] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Knight-Lieutenant's Dragonhide Boots (227194, +0.00 DPS) [vendor]; Marshal's Dragonhide Boots (231698, +0.00 DPS) [pvp]; Marshal's Dragonhide Greaves (231704, +0.00 DPS) [vendor] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Songstone of Ironforge (12543, +0.00 DPS) [quest]; The Postmaster's Seal (13392, +0.00 DPS) [dungeon]; Band of the Damned (276073, +0.00 DPS) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -0.49 DPS) [dungeon]; The Postmaster's Seal (13392, -0.94 DPS) [dungeon]; Songstone of Ironforge (12543, -2.30 DPS) [quest] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, -2.53 DPS) [dungeon]; Zarla's Snack Pouch (276744, -3.26 DPS) [dungeon]; Ankh of Life (1713, -3.78 DPS) [world_drop] |
| trinket2 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Headmaster's Charge (13937, +0.00 DPS) [dungeon]; Ironbark Staff (20069, -2.32 DPS) [rep]; Dancing Sliver (15854, -3.19 DPS) [quest] |
| off_hand | Therazane's Touch (19315) | Stormpike Guard [rep] | 29.0 spell_power points (13.50 DPS) | yes | Grand Marshal's Tome of Power (234589, +0.00 DPS) [pvp]; Grand Marshal's Tome of Restoration (234590, -3.33 DPS) [pvp]; Tome of the Lost (22253, -3.53 DPS) [dungeon] |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; back: Arcanoweave Cloak; chest: Ironfeather Breastplate; wrist: Dryad's Wrist Bindings; waist: Elunite Cord; legs: Ironfeather Leggings; feet: Omnicast Boots; finger1: Channeler's Ring; finger2: Maiden's Circle; trinket1: Weakness Analyzer; trinket2: Eye of the Beast; main_hand: Hand of Edward the Odd; off_hand: Therazane's Touch

No-known-source sample (15 of 2071, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

### Band 60, raid preset (night-elf, 5532220115001351-00000000000000000000-5250030000000000)

Set DPS (verified): 781.8. Weights run: 3.7s. Verify run: 32.9s. 2071 eligible items had no known source.

Race sweep: high-order-skyborne 782.1 ± 0.6, night-elf 781.8 ± 0.7 (dps); high-order-skyborne beats the guide race night-elf by 0.3 (0.04%) ± 0.9, inside error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.234 ± 0.025, crit=0.709 ± 0.025 per rating point (14 rating = 1%, 9.925 per %), hit=1.027 ± 0.052 per rating point (10 rating = 1%, 10.266 per %), spell_haste=6.806 ± 0.481, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.372 ± 0.001, arcane_power=0.628 ± 0.001, spirit=not significant (-0.002 ± 0.079), mp5=not significant (-0.345 ± 0.219)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 43.3 spell_power points (29.23 DPS) | yes | Feralheart Cowl (226773, -2.11 DPS) [quest]; Field Marshal's Dragonhide Helm (231695, -3.82 DPS) [vendor]; Lieutenant Commander's Dragonhide Helm (227192, -5.49 DPS) [vendor] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 21.1 spell_power points (14.28 DPS) | yes | Beads of Ogre Mojo (22149, -3.60 DPS) [quest]; Emberfury Talisman (12929, -3.74 DPS, sim-verified) [dungeon]; Lady Maye's Pendant (14558, -3.84 DPS) [world_drop] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 30.0 spell_power points (20.24 DPS) | yes | Field Marshal's Dragonhide Spaulders (231699, +0.00 DPS) [pvp]; Lieutenant Commander's Dragonhide Spaulders (227190, -1.67 DPS) [vendor]; Argent Shoulders (19059, -3.36 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -5.85 DPS, sim-verified) [world]; Spritecaster Cape (11623, -8.60 DPS) [dungeon]; Shroud of the Exile (15421, -9.32 DPS) [quest] |
| chest | Robes of Dark Summons (280057) | Blackmaw Hold: Impaan the Imprisoner [dungeon] | 39.5 spell_power points (26.67 DPS) | yes | Field Marshal's Dragonhide Armor (231696, -1.58 DPS) [vendor]; Knight-Captain's Dragonhide Armor (227195, -3.09 DPS) [vendor]; Feralheart Vest (226776, -8.09 DPS, sim-verified) [quest] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 23.9 spell_power points (16.13 DPS) | yes | Runecloth Cuffs (254123, -7.11 DPS) [crafted]; Runic Leather Bracers (15092, -7.79 DPS) [crafted]; Skycaller's Leather Bracers (252542, -8.26 DPS) [crafted] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of Power (13253, -1.77 DPS) [dungeon]; Marshal's Dragonhide Gloves (231700, -1.97 DPS) [vendor]; Feralheart Hands (226777, -3.83 DPS) [quest] |
| waist | Highlander's Cloth Girdle (20047) | The League of Arathor [rep] | 25.3 spell_power points (17.11 DPS) | yes | Ban'thok Sash (11662, -0.49 DPS) [dungeon]; Feralheart Sash (226772, -0.76 DPS) [quest]; Elunite Cord (272401, -2.50 DPS) [vendor] |
| legs | Sentinel's Silk Leggings (237815) (or Sentinel's Lizardhide Pants (237817)) | Illiyana Moonblaze [vendor] | 54.2 spell_power points (36.61 DPS) | yes | Sentinel's Lizardhide Pants (237817, +0.00 DPS) [vendor]; Ironfeather Leggings (252486, -1.39 DPS) [crafted]; Marshal's Dragonhide Pants (231697, -9.45 DPS) [vendor] |
| feet | Sergeant Major's Crackling Leather Boots (220862) | PvP rank 5 · Sergeant Major · Alliance [vendor] | 23.6 spell_power points (15.95 DPS) | yes | Marshal's Dragonhide Boots (231698, +0.00 DPS) [pvp]; Knight-Lieutenant's Dragonhide Boots (227194, -0.18 DPS) [vendor]; Omnicast Boots (11822, -0.54 DPS) [dungeon] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -1.58 DPS) [dungeon]; Don Julio's Band (19325, -2.08 DPS) [rep]; Naglering (11669, -16.94 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -1.10 DPS) [dungeon]; Don Julio's Band (19325, -1.59 DPS) [rep]; Maiden's Circle (13001, -1.96 DPS) [world_drop] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (+9.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -5.00 DPS, sim-verified) [dungeon]; Smolderweb's Eye (13213, -5.22 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -5.92 DPS) [crafted] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -3.46 DPS) [pvp]; Headmaster's Charge (13937, -13.09 DPS, sim-verified) [dungeon]; Lord Valthalak's Staff of Command (22335, -16.33 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Moon (23197) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Brutality (23198, -3.04 DPS, sim-verified) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robes of Dark Summons; wrist: Dryad's Wrist Bindings; waist: Highlander's Cloth Girdle; legs: Sentinel's Silk Leggings; feet: Sergeant Major's Crackling Leather Boots; finger1: Rune Band of Wizardry; finger2: Channeler's Ring; trinket1: Eye of the Beast; trinket2: Weakness Analyzer; main_hand: Ironbark Staff; ranged: Idol of the Moon

No-known-source sample (15 of 2071, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

## Horde

### Band 20 (tauren, 5231000000000000-00000000000000000000-0000000000000000)

Set DPS (verified): 44.2. Weights run: 4.2s. Verify run: 6.9s. 247 eligible items had no known source.

Race sweep: windshaper-skyborne 45.2 ± 0.0, tauren 44.2 ± 0.1 (dps); windshaper-skyborne beats the guide race tauren by 1.0 (2.38%) ± 0.1, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.599 ± 0.008, crit=0.052 ± 0.001 per rating point (14 rating = 1%, 0.723 per %), hit=0.189 ± 0.006 per rating point (10 rating = 1%, 1.886 per %), spell_haste=0.404 ± 0.073, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.794 ± 0.001, arcane_power=0.206 ± 0.001, spirit=-0.075 ± 0.018, mp5=1.036 ± 0.077

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Totemic Leather Hood (252448) | Leatherworking [crafted] | 9.0 spell_power points (2.73 DPS) | yes | Pristine Circlet (253949, -0.91 DPS) [crafted]; Wisdom's Leather Hood (252507, -0.91 DPS, sim-verified) [crafted]; Trapper's Leather Hood (252505, -1.27 DPS) [crafted] |
| neck | - | - |  |  |  |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 10.4 spell_power points (3.15 DPS) | yes | Reinforced Woolen Shoulders (4315, -0.86 DPS, sim-verified) [crafted]; Double-Stitched Woolen Shoulders (4314, -1.94 DPS) [crafted]; Slime-encrusted Pads (6461, -2.21 DPS) [dungeon] |
| back | Heavy Woolen Cloak (4311) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Pearl-clasped Cloak (5542, -0.06 DPS) [crafted]; Black Whelp Cloak (7283, -0.30 DPS) [crafted]; Battle Healer's Cloak (20427, -0.30 DPS) [rep] |
| chest | Stormrider's Leather Armor (252492) | Leatherworking [crafted] | 11.0 spell_power points (3.34 DPS) | yes | Filigreed Pristine Gown (253901, -0.91 DPS) [crafted]; Wisdom's Leather Armor (252493, -0.91 DPS, sim-verified) [crafted]; Totemic Leather Armor (252435, -0.97 DPS) [crafted] |
| wrist | Mindthrust Bracers (1974) | Shadowfang Keep [dungeon] | 6.1 spell_power points (1.85 DPS) | yes | Tabitha's Cuffs (251486, -0.86 DPS, sim-verified) [quest]; Owl Bracers (4796, -0.94 DPS) [vendor]; Bright Bracers (3647, -1.12 DPS) [world_drop] |
| hands | Stormrider's Leather Gloves (252498) | Leatherworking [crafted] | 7.4 spell_power points (2.24 DPS) | yes | Serpent Gloves (5970, -0.12 DPS) [dungeon]; Gnoll Casting Gloves (892, -0.42 DPS) [world]; Pristine Gloves (253913, -0.49 DPS) [crafted] |
| waist | Pristine Sash (253925) (or Stormrider's Leather Belt (252432)) | Tailoring [crafted] | 6.4 spell_power points (1.94 DPS) | yes | Stormrider's Leather Belt (252432, +0.00 DPS) [crafted]; Novice Arcanist's Sash (253885, -0.18 DPS) [crafted]; Wisdom's Leather Belt (252433, -0.30 DPS) [crafted] |
| legs | Stormrider's Leather Pants (252502) | Leatherworking [crafted] | 13.6 spell_power points (4.12 DPS) | yes | Wisdom's Leather Pants (252503, -0.91 DPS, sim-verified) [crafted]; Filigreed Pristine Leggings (253937, -1.21 DPS) [crafted]; Totemic Leather Pants (252446, -1.27 DPS) [crafted] |
| feet | Spidersilk Boots (4320) | Tailoring [crafted] | 9.4 spell_power points (2.85 DPS) | yes | Stormrider's Leather Boots (252443, -0.12 DPS) [crafted]; Wisdom's Leather Boots (252444, -0.73 DPS) [crafted]; Totemic Leather Boots (252442, -1.03 DPS) [crafted] |
| finger1 | Advisor's Ring (20426) | Warsong Outriders [rep] | 7.1 spell_power points (2.14 DPS) | yes | Loop of Sacrifice (281673, -1.24 DPS) [quest]; Volcanic Rock Ring (12053, -1.60 DPS) [world_drop]; Furlfeather Ring (286745, -1.84 DPS) [world] |
| finger2 | Lavishly Jeweled Ring (1156) | The Deadmines: Gilnid [dungeon] | 3.6 spell_power points (1.09 DPS) | yes | Loop of Sacrifice (281673, -0.18 DPS) [quest]; Volcanic Rock Ring (12053, -0.55 DPS) [world_drop]; Furlfeather Ring (286745, -0.79 DPS) [world] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Evocator's Blade (2567) | Blackfathom Deeps [dungeon] | sim-verified (+0.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Crescent Staff (6505, -0.23 DPS, sim-verified) [quest]; Staff of the Blessed Seer (2271, -0.36 DPS) [dungeon]; Gnarled Necromancer's Staff (251534, -0.97 DPS) [quest] |
| off_hand | Spellbinder Orb (15926) (or Seer's Fine Stein (7608)) | Wailing Caverns: Large Battered Chest [dungeon] | 1.8 spell_power points (0.55 DPS) | yes | Seer's Fine Stein (7608, +0.00 DPS) [world_drop]; Tork Wrench (11855, -0.18 DPS) [quest]; Ancestral Orb (15944, -0.36 DPS) [world_drop] |
| ranged | - | - |  |  |  |

**New at 20:** head: Totemic Leather Hood; shoulder: Magician's Mantle; back: Heavy Woolen Cloak; chest: Stormrider's Leather Armor; wrist: Mindthrust Bracers; hands: Stormrider's Leather Gloves; waist: Pristine Sash; legs: Stormrider's Leather Pants; feet: Spidersilk Boots; finger1: Advisor's Ring; finger2: Lavishly Jeweled Ring; main_hand: Evocator's Blade; off_hand: Spellbinder Orb

No-known-source sample (15 of 247, see the JSON for more): 1189 Overseer's Ring; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 5821 Darkstalker Boots; 5968 Rugged Boots; 6360 Steelscale Crushfish; 6478 Rat Stompers; 7187 VanCleef's Boots; 8350 The 1 Ring; 14389 Durability Shoulderpads

### Band 30 (tauren, 5232220113000000-00000000000000000000-0000000000000000)

Set DPS (verified): 82.1. Weights run: 4.4s. Verify run: 7.5s. 426 eligible items had no known source.

Race sweep: windshaper-skyborne 83.4 ± 0.1, tauren 82.1 ± 0.1 (dps); windshaper-skyborne beats the guide race tauren by 1.4 (1.66%) ± 0.1, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.556 ± 0.010, crit=0.114 ± 0.002 per rating point (14 rating = 1%, 1.590 per %), hit=0.247 ± 0.009 per rating point (10 rating = 1%, 2.472 per %), spell_haste=0.539 ± 0.097, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.820 ± 0.001, arcane_power=0.180 ± 0.001, spirit=not significant (-0.003 ± 0.010), mp5=1.083 ± 0.104

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Totemic Leather Helm (252456) | Leatherworking [crafted] | 12.0 spell_power points (4.62 DPS) | yes | Enchanter's Cowl (4322, -0.17 DPS) [crafted]; Holy Shroud (2721, -0.39 DPS) [world_drop]; Silk Headband (7050, -1.16 DPS) [crafted] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 3.3 spell_power points (1.28 DPS) | yes | Darkspear Warding Pendant (272075, -0.21 DPS) [vendor]; Crystal Starfire Medallion (5003, -0.43 DPS) [world_drop]; Kaleidoscope Chain (13084, -0.43 DPS) [world_drop] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 14.0 spell_power points (5.39 DPS) | yes | Death Speaker Mantle (6685, -0.59 DPS, sim-verified) [dungeon]; Magician's Mantle (12998, -1.54 DPS) [world_drop]; Invoker's Mantle (215365, -1.63 DPS) [crafted] |
| back | Hillman's Cloak (3719) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Windsong Drape (15468, +0.00 DPS) [quest]; Darkspear Raider's Cloak (272078, -0.21 DPS) [vendor]; Heavy Woolen Cloak (4311, -0.39 DPS) [crafted] |
| chest | Green Silk Armor (7065) | Tailoring [crafted] | 16.2 spell_power points (6.25 DPS) | yes | Beguiler Robes (7728, -0.47 DPS, sim-verified) [dungeon]; Mechbuilder's Overalls (9508, -0.60 DPS) [dungeon]; Guardian Armor (4256, -0.64 DPS) [crafted] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 12.2 spell_power points (4.72 DPS) | yes | Mindthrust Bracers (1974, -2.46 DPS, sim-verified) [dungeon]; Glowing Magical Bracelets (13106, -3.00 DPS) [world_drop]; Nightsky Wristbands (6407, -3.43 DPS) [world_drop] |
| hands | Oilrag Handwraps (16741) | The Lost Pages [quest] | 10.1 spell_power points (3.89 DPS) | yes | Jutebraid Gloves (10654, -0.51 DPS) [quest]; Stormrider's Leather Gloves (252498, -1.11 DPS) [crafted]; Serpent Gloves (5970, -1.20 DPS) [dungeon] |
| waist | Skycaller's Leather Belt (252522) | Leatherworking [crafted] | 13.3 spell_power points (5.14 DPS) | yes | Defiler's Cloth Girdle (20164, -0.26 DPS) [rep]; Moss Cinch (6911, -0.51 DPS) [dungeon]; Warsong Sash (16975, -0.90 DPS) [quest] |
| legs | Dark Ritual Leggings (270031) | Blackfathom Villainy [quest] | 14.0 spell_power points (5.39 DPS) | yes | Stormrider's Leather Pants (252502, -0.41 DPS, sim-verified) [crafted]; Guardian Pants (5962, -0.60 DPS) [crafted]; Gaze Dreamer Pants (6903, -0.77 DPS) [dungeon] |
| feet | Gilded Slippers (254001) | Tailoring [crafted] | 10.9 spell_power points (4.19 DPS) | yes | Acidic Walkers (9454, -0.56 DPS) [dungeon]; Spidersilk Boots (4320, -0.64 DPS) [crafted]; Stormrider's Leather Boots (252443, -0.81 DPS) [crafted] |
| finger1 | Ring of Power Regulation (273030) | Excavation Site: Wetlands: Relic Guardian [dungeon] | 9.2 spell_power points (3.56 DPS) | yes | Snake Hoop (6750, -0.18 DPS) [quest]; Runemender's Seal (273031, -1.12 DPS) [world]; Solid Gold Band (279845, -2.02 DPS) [quest] |
| finger2 | Advisor's Ring (19521) | Warsong Outriders [rep] | 9.2 spell_power points (3.53 DPS) | yes | Snake Hoop (6750, -0.15 DPS) [quest]; Runemender's Seal (273031, -1.09 DPS) [world]; Solid Gold Band (279845, -1.99 DPS) [quest] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Swinetusk Shank (6691) | Razorfen Kraul: Agathelos the Raging [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hydrocane (9452, -1.54 DPS) [dungeon]; Tendonscraper Dagger (273053, -1.54 DPS) [world]; Glimmering Staff (249392, -3.99 DPS, sim-verified) [crafted] |
| off_hand | Orb of Mystic Insight (249394) | Enchanting [crafted] | 10.3 spell_power points (3.98 DPS) | yes | Witch's Finger (16887, -2.10 DPS, sim-verified) [quest]; Orb of Souls (249395, -2.44 DPS) [crafted]; Satyr's Rod (15962, -2.70 DPS) [world_drop] |
| ranged | - | - |  |  |  |

**New at 30:** head: Totemic Leather Helm; neck: Archmagister's Faceted Pendant; shoulder: Bloodmage Mantle; back: Hillman's Cloak; chest: Green Silk Armor; wrist: Spidertank Oilrag; hands: Oilrag Handwraps; waist: Skycaller's Leather Belt; legs: Dark Ritual Leggings; feet: Gilded Slippers; finger1: Ring of Power Regulation; finger2: Advisor's Ring; main_hand: Swinetusk Shank; off_hand: Orb of Mystic Insight

No-known-source sample (15 of 426, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5821 Darkstalker Boots

### Band 40 (tauren, 5432220115101301-00000000000000000000-0000000000000000)

Set DPS (verified): 193.3. Weights run: 5.0s. Verify run: 7.4s. 582 eligible items had no known source.

Race sweep: windshaper-skyborne 194.7 ± 0.2, tauren 193.3 ± 0.2 (dps); windshaper-skyborne beats the guide race tauren by 1.4 (0.72%) ± 0.3, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.510 ± 0.016, crit=0.217 ± 0.008 per rating point (14 rating = 1%, 3.042 per %), hit=0.466 ± 0.022 per rating point (10 rating = 1%, 4.662 per %), spell_haste=1.485 ± 0.175, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.671 ± 0.001, arcane_power=0.329 ± 0.002, spirit=not significant (0.408 ± 0.125), mp5=1.127 ± 0.173

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellpower Goggles Xtreme (10502) | Engineering [crafted] | 21.0 spell_power points (10.29 DPS) | yes | Papal Fez (9431, -0.32 DPS) [dungeon]; White Drakeskin Cap (4543, -1.92 DPS) [quest]; Miner's Hat of the Deep (9429, -2.74 DPS, sim-verified) [dungeon] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | 11.1 spell_power points (5.43 DPS) | yes | Triune Amulet (7722, -0.96 DPS, sim-verified) [dungeon]; Prodigious Shadowshard Pendant (17773, -1.02 DPS) [quest]; Black Horn Necklace (279863, -1.51 DPS) [dungeon] |
| shoulder | Inquisitor's Shawl (19507) | Scarlet Monastery: High Inquisitor Fairbanks [dungeon] | 13.6 spell_power points (6.68 DPS) | yes | Green Silken Shoulders (7057, -0.01 DPS) [crafted]; Bloodmage Mantle (7684, -0.02 DPS) [dungeon]; Mantle of Doan (7712, -0.15 DPS) [dungeon] |
| back | Priestess Cloak (274613) | The Drowned City: Var'Taka [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Icy Cloak (4327, -0.94 DPS, sim-verified) [crafted]; Long Silken Cloak (4326, -2.23 DPS) [crafted]; Guardian Cloak (5965, -2.23 DPS) [crafted] |
| chest | Robe of the Magi (1716) | World drop [world_drop] | sim-verified (+1.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Dreamweave Vest (10021, -1.48 DPS, sim-verified) [crafted]; Robe of Power (7054, -1.82 DPS) [crafted]; Elemental Raiment (9434, -2.99 DPS) [world_drop] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 12.4 spell_power points (6.07 DPS) | yes | Guardian Leather Bracers (4260, -1.63 DPS) [crafted]; Green Whelp Bracers (7386, -1.85 DPS, sim-verified) [crafted]; Radiant Silver Bracers (4545, -2.11 DPS) [quest] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dreamweave Gloves (10019, -6.18 DPS, sim-verified) [crafted]; Red Mageweave Gloves (10018, -7.16 DPS) [crafted]; Skycaller's Leather Gloves (252529, -7.41 DPS) [crafted] |
| waist | Defiler's Cloth Girdle (20166) | The Defilers [rep] | 16.0 spell_power points (7.86 DPS) | yes | Deathmage Sash (10771, -0.68 DPS) [dungeon]; Star Belt (4329, -0.69 DPS) [crafted]; Skycaller's Leather Belt (252522, -2.44 DPS, sim-verified) [crafted] |
| legs | Red Mageweave Pants (10009) | Tailoring [crafted] | 20.1 spell_power points (9.86 DPS) | yes | Stoneweaver Leggings (9407, -2.03 DPS) [dungeon]; Gaze Dreamer Pants (6903, -2.18 DPS) [dungeon]; Warchief Kilt (7760, -4.23 DPS, sim-verified) [dungeon] |
| feet | Skycaller's Leather Shoes (252532) | Leatherworking [crafted] | 18.6 spell_power points (9.12 DPS) | yes | Gilded Slippers (254001, -3.14 DPS) [crafted]; Mender's Leather Shoes (252533, -3.51 DPS, sim-verified) [crafted]; Acidic Walkers (9454, -3.87 DPS) [dungeon] |
| finger1 | Philanthropist's Ring (281635) | Greater Friend of the Library [quest] | 12.6 spell_power points (6.15 DPS) | yes | Ring of Power Regulation (273030, -1.55 DPS) [dungeon]; Band of Bossman (286428, -1.72 DPS) [dungeon]; Snake Hoop (6750, -1.96 DPS) [quest] |
| finger2 | Advisor's Ring (19520) | Warsong Outriders [rep] | 12.4 spell_power points (6.07 DPS) | yes | Ring of Power Regulation (273030, -1.55 DPS, sim-verified) [dungeon]; Band of Bossman (286428, -1.64 DPS) [dungeon]; Snake Hoop (6750, -1.88 DPS) [quest] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+1.5 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Darkspear Voodoo Seal (272059) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shadowlight Athame (274998, -13.10 DPS) [dungeon]; Bloodspine Staff (274606, -13.14 DPS, sim-verified) [dungeon]; Illusionary Rod (7713, -13.88 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

**New at 40:** head: Spellpower Goggles Xtreme; neck: Glowing Eye of Mordresh; shoulder: Inquisitor's Shawl; back: Priestess Cloak; chest: Robe of the Magi; hands: Gloves of the Greatfather; waist: Defiler's Cloth Girdle; legs: Red Mageweave Pants; feet: Skycaller's Leather Shoes; finger1: Philanthropist's Ring; finger2: Advisor's Ring; trinket1: Ankh of Life; trinket2: Darkspear Voodoo Seal; main_hand: Staff of Jordan; ranged: Talons of Wrath

No-known-source sample (15 of 582, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 50 (tauren, 5532220115101301-00000000000000000000-0540000000000000)

Set DPS (verified): 286.2. Weights run: 4.8s. Verify run: 12.5s. 774 eligible items had no known source.

Race sweep: windshaper-skyborne 288.8 ± 0.3, tauren 286.2 ± 0.3 (dps); windshaper-skyborne beats the guide race tauren by 2.6 (0.92%) ± 0.4, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.592 ± 0.020, crit=0.282 ± 0.010 per rating point (14 rating = 1%, 3.947 per %), hit=0.646 ± 0.029 per rating point (10 rating = 1%, 6.456 per %), spell_haste=1.253 ± 0.212, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.693 ± 0.002, arcane_power=0.307 ± 0.001, spirit=not significant (0.541 ± 0.138), mp5=1.081 ± 0.194

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Soothsayer's Headdress (17740) | Maraudon: Celebras the Cursed [dungeon] | 36.2 spell_power points (18.87 DPS) | yes | Dreamweave Circlet (10041, -1.46 DPS) [crafted]; Red Mageweave Headband (10033, -2.80 DPS) [crafted]; Blood Guard's Crackling Leather Helmet (220873, -4.42 DPS) [vendor] |
| neck | Jarkal's Enhancing Necklace (7888) | Necklace Recovery, Take 3 [quest] | 12.6 spell_power points (6.56 DPS) | yes | Triune Amulet (7722, -0.42 DPS) [dungeon]; Glowing Eye of Mordresh (10769, -0.45 DPS) [dungeon]; Mindburst Medallion (11196, -1.26 DPS, sim-verified) [quest] |
| shoulder | Ironfeather Shoulders (15067) | Leatherworking [crafted] | 31.2 spell_power points (16.24 DPS) | yes | Kentic Amice (11624, -3.24 DPS) [dungeon]; Blood Guard's Crackling Leather Spaulders (220871, -3.54 DPS) [vendor]; Rotgrip Mantle (17732, -3.92 DPS) [dungeon] |
| back | Spritecaster Cape (11623) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deep Woodlands Cloak (19121, -1.81 DPS) [quest]; Runecloth Cloak (13860, -3.68 DPS) [crafted]; Priestess Cloak (274613, -3.73 DPS) [dungeon] |
| chest | Feathered Breastplate (8349) | Leatherworking [crafted] | 37.9 spell_power points (19.76 DPS) | yes | Embrace of the Wind Serpent (12462, -3.25 DPS, sim-verified) [world]; Forest's Embrace (22272, -3.53 DPS) [quest]; Flamestrider Robes (11747, -3.59 DPS) [dungeon] |
| wrist | Runic Leather Bracers (15092) | Leatherworking [crafted] | sim-verified (+0.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Skycaller's Leather Bracers (252542, -0.56 DPS, sim-verified) [crafted]; Nethergeld Cuffs (254061, -1.08 DPS) [crafted]; Mender's Leather Bracers (252543, -1.32 DPS) [crafted] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ogreseer Fists (11665, -3.44 DPS) [dungeon]; Dreamweave Gloves (10019, -3.53 DPS) [crafted]; Skycaller's Leather Gauntlets (252550, -5.54 DPS, sim-verified) [crafted] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 24.4 spell_power points (12.71 DPS) | yes | Skycaller's Leather Waistguard (252476, -0.66 DPS) [crafted]; Ghostweave Cord (254073, -2.30 DPS) [crafted]; Satyrmane Sash (17755, -2.32 DPS) [dungeon] |
| legs | Spellshock Leggings (9484) | Zul'Farrak [dungeon] | 28.9 spell_power points (15.07 DPS) | yes | Stone Guard's Crackling Leather Leggings (220865, -0.31 DPS) [vendor]; Brusslehide Leggings (17751, -0.93 DPS) [dungeon]; Senior Designer's Pantaloons (11841, -1.58 DPS) [dungeon] |
| feet | First Sergeant's Crackling Leather Boots (220863) | PvP rank 5 · First Sergeant · Horde [vendor] | 23.4 spell_power points (12.18 DPS) | yes | Skycaller's Leather Boots (252471, -0.97 DPS) [crafted]; Skycaller's Leather Shoes (252532, -1.84 DPS) [crafted]; Stormcloth Boots (10039, -2.24 DPS) [crafted] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 19.6 spell_power points (10.23 DPS) | yes | Cyclopean Band (11824, -2.25 DPS) [dungeon]; Band of the Unicorn (7553, -3.45 DPS) [world_drop]; Philanthropist's Ring (281635, -3.47 DPS) [quest] |
| finger2 | Advisor's Ring (19519) | Warsong Outriders [rep] | 16.3 spell_power points (8.51 DPS) | yes | Cyclopean Band (11824, -0.86 DPS, sim-verified) [dungeon]; Band of the Unicorn (7553, -1.73 DPS) [world_drop]; Philanthropist's Ring (281635, -1.75 DPS) [quest] |
| trinket1 | Zarla's Snack Pouch (276744) | Alcaz Prison: Blazeroar [dungeon] | sim-verified (+7.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, -2.61 DPS) [world_drop]; Frozen Heart of the Mountain (249469, -2.71 DPS) [crafted]; Ankh of Life (1713, -7.41 DPS, sim-verified) [world_drop] |
| trinket2 | Darkspear Voodoo Seal (272061) | Creeg Bothunk [vendor] | sim-verified (-5.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Uther's Strength (11302, +0.00 DPS) [world_drop]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Moonshadow Stave (22458, +0.00 DPS) [quest]; Enchantresses' Spire (287025, +0.00 DPS) [dungeon]; Staff of Jordan (873, -8.56 DPS, sim-verified) [world_drop] |
| off_hand | Orb of the Forgotten Seer (7685) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | sim-verified (+1.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Flask of Forest Mojo (19115, -0.14 DPS) [quest]; Enthralled Sphere (11625, -0.55 DPS) [dungeon]; Truesilver Conduit (249455, -0.95 DPS, sim-verified) [crafted] |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

**New at 50:** head: Soothsayer's Headdress; neck: Jarkal's Enhancing Necklace; shoulder: Ironfeather Shoulders; back: Spritecaster Cape; chest: Feathered Breastplate; wrist: Runic Leather Bracers; waist: Ban'thok Sash; legs: Spellshock Leggings; feet: First Sergeant's Crackling Leather Boots; finger1: Brainlash; finger2: Advisor's Ring; trinket1: Zarla's Snack Pouch; trinket2: Darkspear Voodoo Seal; main_hand: Blade of Eternal Darkness; off_hand: Orb of the Forgotten Seer

No-known-source sample (15 of 774, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60 (tauren, 5532220115101301-00000000000000000000-5553010000000000)

Set DPS (verified): 431.0. Weights run: 4.2s. Verify run: 35.2s. 2075 eligible items had no known source.

Race sweep: windshaper-skyborne 434.7 ± 0.4, tauren 431.0 ± 0.4 (dps); windshaper-skyborne beats the guide race tauren by 3.7 (0.85%) ± 0.6, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.357 ± 0.019, crit=0.444 ± 0.015 per rating point (14 rating = 1%, 6.212 per %), hit=0.761 ± 0.034 per rating point (10 rating = 1%, 7.606 per %), spell_haste=3.292 ± 0.311, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.596 ± 0.002, arcane_power=0.404 ± 0.002, spirit=not significant (0.075 ± 0.212), mp5=not significant (0.501 ± 0.250)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 41.6 spell_power points (24.03 DPS) | yes | Feralheart Cowl (226773, -1.18 DPS) [quest]; Warlord's Dragonhide Helm (231678, -2.72 DPS) [vendor]; Crimson Felt Hat (18727, -4.20 DPS) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 19.5 spell_power points (11.25 DPS) | yes | Beads of Ogre Mojo (22149, -1.26 DPS) [quest]; Lady Maye's Pendant (14558, -1.95 DPS, sim-verified) [world_drop]; Archlight Talisman (15856, -2.25 DPS) [quest] |
| shoulder | Ironfeather Shoulders (15067) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Champion's Dragonhide Spaulders (227184, +0.00 DPS) [pvp]; Warlord's Dragonhide Spaulders (231681, +0.00 DPS) [vendor]; Mantle of the Timbermaw (19050, -8.32 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -2.91 DPS) [world]; Spritecaster Cape (11623, -5.70 DPS) [dungeon]; Shroud of the Exile (15421, -5.99 DPS) [quest] |
| chest | Ironfeather Breastplate (15066) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Legionnaire's Dragonhide Armor (227189, +0.00 DPS) [vendor]; Warlord's Dragonhide Armor (231679, +0.00 DPS) [vendor]; Robes of Dark Summons (280057, -8.52 DPS, sim-verified) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 25.4 spell_power points (14.67 DPS) | yes | Runecloth Cuffs (254123, -6.25 DPS) [crafted]; Runic Leather Bracers (15092, -6.83 DPS) [crafted]; Skycaller's Leather Bracers (252542, -7.23 DPS) [crafted] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Dragonhide Gloves (231677, -1.78 DPS) [pvp]; Hands of Power (13253, -1.84 DPS, sim-verified) [dungeon]; Feralheart Hands (226777, -3.13 DPS) [quest] |
| waist | Elunite Cord (272401) | Pix Xizzix [vendor] | 24.6 spell_power points (14.20 DPS) | yes | Ban'thok Sash (11662, -0.80 DPS) [dungeon]; Defiler's Cloth Girdle (20163, -1.28 DPS) [rep]; Feralheart Sash (226772, -1.36 DPS) [quest] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | 50.6 spell_power points (29.26 DPS) | yes | General's Dragonhide Pants (231680, -6.75 DPS) [vendor]; Leggings of Arcana (12756, -7.16 DPS, sim-verified) [quest]; Outrider's Silk Leggings (22747, -8.73 DPS) [rep] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | 24.3 spell_power points (14.03 DPS) | yes | Blood Guard's Dragonhide Boots (227188, +0.00 DPS) [pvp]; General's Dragonhide Boots (231682, +0.00 DPS) [pvp]; Dragonrider Boots (18102, -0.33 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -0.57 DPS) [dungeon]; Eye of Orgrimmar (12545, -0.64 DPS) [quest]; Naglering (11669, -12.16 DPS, sim-verified) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of Orgrimmar (12545, -0.26 DPS) [quest]; Rune Band of Wizardry (22339, -0.85 DPS, sim-verified) [dungeon]; Band of the Damned (276073, -0.91 DPS) [dungeon] |
| trinket1 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -4.13 DPS, sim-verified) [dungeon]; Smolderweb's Eye (13213, -6.01 DPS) [dungeon]; Serenity Field (272439, -6.36 DPS) [vendor] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20220, +0.00 DPS) [rep]; High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Blade of Eternal Darkness (17780, -11.38 DPS, sim-verified) [dungeon] |
| off_hand | Therazane's Touch (19315) | Frostwolf Clan [rep] | 29.0 spell_power points (16.76 DPS) | yes | High Warlord's Tome of Destruction (234563, +0.00 DPS) [pvp]; Spirit of Aquementas (11904, -4.72 DPS, sim-verified) [quest]; Tome of the Lost (22253, -4.91 DPS) [dungeon] |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of the Moon (23197, -4.10 DPS, sim-verified) [world_drop] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; back: Arcanoweave Cloak; chest: Ironfeather Breastplate; wrist: Dryad's Wrist Bindings; waist: Elunite Cord; legs: Ironfeather Leggings; feet: Omnicast Boots; finger1: Channeler's Ring; finger2: Maiden's Circle; trinket1: Second Wind; trinket2: Weakness Analyzer; main_hand: Hand of Edward the Odd; off_hand: Therazane's Touch

No-known-source sample (15 of 2075, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (tauren, 5532220115001351-00000000000000000000-5250030000000000)

Set DPS (verified): 771.9. Weights run: 3.7s. Verify run: 33.8s. 2075 eligible items had no known source.

Race sweep: windshaper-skyborne 780.9 ± 0.6, tauren 771.9 ± 0.7 (dps); windshaper-skyborne beats the guide race tauren by 9.0 (1.17%) ± 0.9, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.234 ± 0.025, crit=0.709 ± 0.025 per rating point (14 rating = 1%, 9.925 per %), hit=1.027 ± 0.052 per rating point (10 rating = 1%, 10.266 per %), spell_haste=6.806 ± 0.481, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.372 ± 0.001, arcane_power=0.628 ± 0.001, spirit=not significant (-0.002 ± 0.079), mp5=not significant (-0.345 ± 0.219)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 43.3 spell_power points (29.23 DPS) | yes | Feralheart Cowl (226773, -2.11 DPS) [quest]; Warlord's Dragonhide Helm (231678, -3.82 DPS) [vendor]; Champion's Dragonhide Helm (227186, -5.49 DPS) [pvp] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 21.1 spell_power points (14.28 DPS) | yes | Beads of Ogre Mojo (22149, -3.60 DPS) [quest]; Lady Maye's Pendant (14558, -3.84 DPS) [world_drop]; Emberfury Talisman (12929, -6.24 DPS, sim-verified) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 30.0 spell_power points (20.24 DPS) | yes | Warlord's Dragonhide Spaulders (231681, +0.00 DPS) [vendor]; Champion's Dragonhide Spaulders (227184, -1.67 DPS) [pvp]; Argent Shoulders (19059, -4.26 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -5.05 DPS, sim-verified) [world]; Spritecaster Cape (11623, -8.60 DPS) [dungeon]; Shroud of the Exile (15421, -9.32 DPS) [quest] |
| chest | Robes of Dark Summons (280057) | Blackmaw Hold: Impaan the Imprisoner [dungeon] | 39.5 spell_power points (26.67 DPS) | yes | Warlord's Dragonhide Armor (231679, -1.58 DPS) [vendor]; Legionnaire's Dragonhide Armor (227189, -3.09 DPS) [vendor]; Feralheart Vest (226776, -4.16 DPS, sim-verified) [quest] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 23.9 spell_power points (16.13 DPS) | yes | Runecloth Cuffs (254123, -7.11 DPS) [crafted]; Runic Leather Bracers (15092, -7.79 DPS) [crafted]; Skycaller's Leather Bracers (252542, -8.26 DPS) [crafted] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of Power (13253, -1.77 DPS) [dungeon]; General's Dragonhide Gloves (231677, -1.97 DPS) [pvp]; Feralheart Hands (226777, -3.83 DPS) [quest] |
| waist | Defiler's Cloth Girdle (20163) | The Defilers [rep] | 25.3 spell_power points (17.11 DPS) | yes | Ban'thok Sash (11662, -0.49 DPS) [dungeon]; Feralheart Sash (226772, -0.76 DPS) [quest]; Elunite Cord (272401, -2.50 DPS) [vendor] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | 52.1 spell_power points (35.22 DPS) | yes | General's Dragonhide Pants (231680, -8.06 DPS) [vendor]; Legionnaire's Dragonhide Pants (227185, -11.64 DPS) [vendor]; Stone Guard's Crackling Leather Leggings (220865, -13.69 DPS, sim-verified) [vendor] |
| feet | First Sergeant's Crackling Leather Boots (220863) | PvP rank 5 · First Sergeant · Horde [vendor] | 23.6 spell_power points (15.95 DPS) | yes | General's Dragonhide Boots (231682, +0.00 DPS) [pvp]; Blood Guard's Dragonhide Boots (227188, -0.18 DPS) [pvp]; Omnicast Boots (11822, -0.54 DPS) [dungeon] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -1.58 DPS) [dungeon]; Don Julio's Band (19325, -2.08 DPS) [rep]; Naglering (11669, -14.50 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -1.10 DPS) [dungeon]; Don Julio's Band (19325, -1.59 DPS) [rep]; Maiden's Circle (13001, -1.96 DPS) [world_drop] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+8.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Zarla's Snack Pouch (276744, -4.73 DPS) [dungeon]; Smolderweb's Eye (13213, -5.22 DPS) [dungeon]; Second Wind (11819, -8.30 DPS, sim-verified) [dungeon] |
| trinket2 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (-2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -3.46 DPS) [pvp]; Headmaster's Charge (13937, -14.11 DPS, sim-verified) [dungeon]; Lord Valthalak's Staff of Command (22335, -16.33 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Moon (23197) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Brutality (23198, -3.00 DPS, sim-verified) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robes of Dark Summons; wrist: Dryad's Wrist Bindings; waist: Defiler's Cloth Girdle; legs: Ironfeather Leggings; finger1: Rune Band of Wizardry; finger2: Channeler's Ring; trinket1: Weakness Analyzer; trinket2: Eye of the Beast; main_hand: Ironbark Staff; ranged: Idol of the Moon

No-known-source sample (15 of 2075, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

