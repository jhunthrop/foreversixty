# Leveling BiS: Balance

Prototype output of `sim/cmd/leveling-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 20 (night-elf, 5231000000000000-00000000000000000000-0000000000000000)

Set DPS (verified): 46.5. Weights run: 5.6s. Verify run: 7.7s. 251 eligible items had no known source.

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

Set DPS (verified): 82.6. Weights run: 5.6s. Verify run: 10.1s. 425 eligible items had no known source.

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

Set DPS (verified): 195.9. Weights run: 6.3s. Verify run: 12.2s. 608 eligible items had no known source.

Race sweep: night-elf 195.9 ± 0.2, high-order-skyborne 194.9 ± 0.2 (dps); the guide race night-elf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.587 ± 0.010, crit=0.090 ± 0.004 per rating point (14 rating = 1%, 1.261 per %), hit=0.190 ± 0.011 per rating point (10 rating = 1%, 1.896 per %), spell_haste=0.466 ± 0.092, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.738 ± 0.002, arcane_power=0.262 ± 0.001, spirit=0.312 ± 0.063, mp5=0.684 ± 0.060

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellpower Goggles Xtreme (10502) | Engineering [crafted] | sim-verified (+2.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Papal Fez (9431, -0.07 DPS) [dungeon]; Corpseshroud (10574, -0.98 DPS) [dungeon]; Miner's Hat of the Deep (9429, -2.94 DPS, sim-verified) [dungeon] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | 11.7 spell_power points (4.04 DPS) | yes | Triune Amulet (7722, -0.52 DPS) [dungeon]; Prodigious Shadowshard Pendant (17773, -0.93 DPS) [quest]; Necklace of Calisea (1714, -1.86 DPS) [dungeon] |
| shoulder | Green Silken Shoulders (7057) | Tailoring [crafted] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Bloodmage Mantle (7684, -0.06 DPS) [dungeon]; Mantle of Doan (7712, -0.50 DPS) [dungeon]; Inquisitor's Shawl (19507, -0.81 DPS, sim-verified) [dungeon] |
| back | Long Silken Cloak (4326) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Guardian Cloak (5965, +0.00 DPS) [crafted]; Icy Cloak (4327, -0.02 DPS) [crafted]; Expeditionary's Cape (271922, -0.42 DPS) [rep] |
| chest | Robe of the Magi (1716) | World drop [world_drop] | sim-verified (+2.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Robe of Power (7054, -1.22 DPS) [crafted]; Elemental Raiment (9434, -2.10 DPS) [world_drop]; Dreamweave Vest (10021, -2.24 DPS, sim-verified) [crafted] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | sim-verified (+1.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Guardian Leather Bracers (4260, -0.53 DPS) [crafted]; Arcane Runed Bracers (4744, -0.71 DPS) [quest]; Green Whelp Bracers (7386, -1.83 DPS, sim-verified) [crafted] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Red Mageweave Gloves (10018, -5.00 DPS) [crafted]; Skycaller's Leather Gloves (252529, -5.21 DPS) [crafted]; Dreamweave Gloves (10019, -6.04 DPS, sim-verified) [crafted] |
| waist | Highlander's Cloth Girdle (20098) | The League of Arathor [rep] | 16.3 spell_power points (5.64 DPS) | yes | Skycaller's Leather Belt (252522, -0.54 DPS) [crafted]; Gilded Cord (254037, -0.61 DPS) [crafted]; Deathmage Sash (10771, -2.61 DPS, sim-verified) [dungeon] |
| legs | Red Mageweave Pants (10009) | Tailoring [crafted] | 21.0 spell_power points (7.26 DPS) | yes | Crimson Silk Pantaloons (7062, -1.87 DPS) [crafted]; Stoneweaver Leggings (9407, -1.93 DPS) [dungeon]; Warchief Kilt (7760, -3.06 DPS, sim-verified) [dungeon] |
| feet | Skycaller's Leather Shoes (252532) | Leatherworking [crafted] | 18.7 spell_power points (6.44 DPS) | yes | Gilded Slippers (254001, -2.18 DPS) [crafted]; Mender's Leather Shoes (252533, -2.62 DPS, sim-verified) [crafted]; Acidic Walkers (9454, -2.66 DPS) [dungeon] |
| finger1 | Philanthropist's Ring (281635) | Greater Friend of the Library [quest] | 12.9 spell_power points (4.46 DPS) | yes | Snake Hoop (6750, -1.38 DPS) [quest]; Runemender's Seal (273031, -1.57 DPS) [world]; Ring of Power Regulation (273030, -1.69 DPS) [dungeon] |
| finger2 | Lorekeeper's Ring (19524) | Silverwing Sentinels [rep] | 11.1 spell_power points (3.81 DPS) | yes | Runemender's Seal (273031, -0.92 DPS) [world]; Ring of Power Regulation (273030, -1.03 DPS) [dungeon]; Snake Hoop (6750, -1.78 DPS, sim-verified) [quest] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| trinket2 | Enriched Seal (271905) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hypnotic Blade (7714, -9.68 DPS) [dungeon]; Illusionary Rod (7713, -11.68 DPS, sim-verified) [dungeon]; Swinetusk Shank (6691, -12.58 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

**New at 40:** head: Spellpower Goggles Xtreme; neck: Glowing Eye of Mordresh; shoulder: Green Silken Shoulders; back: Long Silken Cloak; chest: Robe of the Magi; hands: Gloves of the Greatfather; waist: Highlander's Cloth Girdle; legs: Red Mageweave Pants; feet: Skycaller's Leather Shoes; finger1: Philanthropist's Ring; finger2: Lorekeeper's Ring; trinket1: Ankh of Life; trinket2: Enriched Seal; main_hand: Staff of Jordan; ranged: Talons of Wrath

No-known-source sample (15 of 608, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 5000 Coral Band

### Band 50 (night-elf, 5532220115101301-00000000000000000000-0540000000000000)

Set DPS (verified): 286.4. Weights run: 6.3s. Verify run: 15.6s. 818 eligible items had no known source.

Race sweep: night-elf 286.4 ± 0.3, high-order-skyborne 285.3 ± 0.3 (dps); the guide race night-elf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.592 ± 0.020, crit=0.282 ± 0.010 per rating point (14 rating = 1%, 3.947 per %), hit=0.646 ± 0.029 per rating point (10 rating = 1%, 6.456 per %), spell_haste=1.253 ± 0.212, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.693 ± 0.002, arcane_power=0.307 ± 0.001, spirit=not significant (0.541 ± 0.138), mp5=1.081 ± 0.194

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Soothsayer's Headdress (17740) | Maraudon: Celebras the Cursed [dungeon] | 36.2 spell_power points (18.87 DPS) | yes | Dreamweave Circlet (10041, -1.46 DPS) [crafted]; Red Mageweave Headband (10033, -2.80 DPS) [crafted]; Knight-Lieutenant's Crackling Leather Helmet (220872, -4.42 DPS) [vendor] |
| neck | Talvash's Enhancing Necklace (7673) | Restoring the Necklace [quest] | 12.6 spell_power points (6.56 DPS) | yes | Triune Amulet (7722, -0.42 DPS) [dungeon]; Glowing Eye of Mordresh (10769, -0.45 DPS) [dungeon]; Mindburst Medallion (11196, -2.29 DPS, sim-verified) [quest] |
| shoulder | Ironfeather Shoulders (15067) | Leatherworking [crafted] | 31.2 spell_power points (16.24 DPS) | yes | Kentic Amice (11624, -3.24 DPS) [dungeon]; Knight-Lieutenant's Crackling Leather Spaulders (220870, -3.54 DPS) [vendor]; Rotgrip Mantle (17732, -3.92 DPS) [dungeon] |
| back | Spritecaster Cape (11623) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Runecloth Cloak (13860, -2.34 DPS, sim-verified) [crafted]; Featherskin Cape (10843, -5.05 DPS) [world]; Expeditionary's Cape (271921, -5.11 DPS) [rep] |
| chest | Feathered Breastplate (8349) | Leatherworking [crafted] | 37.9 spell_power points (19.76 DPS) | yes | Embrace of the Wind Serpent (12462, -3.36 DPS, sim-verified) [world]; Forest's Embrace (22272, -3.53 DPS) [quest]; Flamestrider Robes (11747, -3.59 DPS) [dungeon] |
| wrist | Skycaller's Leather Bracers (252542) | Leatherworking [crafted] | 16.8 spell_power points (8.78 DPS) | yes | Runic Leather Bracers (15092, -0.49 DPS) [crafted]; Nethergeld Cuffs (254061, -1.56 DPS) [crafted]; Mender's Leather Bracers (252543, -1.80 DPS) [crafted] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ogreseer Fists (11665, -3.44 DPS) [dungeon]; Dreamweave Gloves (10019, -3.53 DPS) [crafted]; Skycaller's Leather Gauntlets (252550, -5.21 DPS, sim-verified) [crafted] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 24.4 spell_power points (12.71 DPS) | yes | Skycaller's Leather Waistguard (252476, -0.66 DPS) [crafted]; Ghostweave Cord (254073, -2.30 DPS) [crafted]; Satyrmane Sash (17755, -2.32 DPS) [dungeon] |
| legs | Spellshock Leggings (9484) | Zul'Farrak [dungeon] | 28.9 spell_power points (15.07 DPS) | yes | Knight's Crackling Leather Leggings (220864, -0.31 DPS) [vendor]; Brusslehide Leggings (17751, -0.93 DPS) [dungeon]; Senior Designer's Pantaloons (11841, -1.58 DPS) [dungeon] |
| feet | Sergeant Major's Crackling Leather Boots (220862) | PvP rank 5 · Sergeant Major · Alliance [vendor] | 23.4 spell_power points (12.18 DPS) | yes | Skycaller's Leather Boots (252471, -0.97 DPS) [crafted]; Skycaller's Leather Shoes (252532, -1.84 DPS) [crafted]; Stormcloth Boots (10039, -2.24 DPS) [crafted] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 19.6 spell_power points (10.23 DPS) | yes | Cyclopean Band (11824, -2.25 DPS) [dungeon]; Band of the Unicorn (7553, -3.45 DPS) [world_drop]; Philanthropist's Ring (281635, -3.47 DPS) [quest] |
| finger2 | Lorekeeper's Ring (19523) | Silverwing Sentinels [rep] | 16.3 spell_power points (8.51 DPS) | yes | Cyclopean Band (11824, -0.53 DPS) [dungeon]; Band of the Unicorn (7553, -1.73 DPS) [world_drop]; Philanthropist's Ring (281635, -1.75 DPS) [quest] |
| trinket1 | Frozen Heart of the Mountain (249469) | Enchanting [crafted] | sim-verified (+0.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Uther's Strength (11302, +0.00 DPS) [world_drop]; Thunderbrew's Boot Flask (744, -0.95 DPS, sim-verified) [quest] |
| trinket2 | Enriched Seal (271903) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Uther's Strength (11302, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, +0.00 DPS) [world_drop]; Moonshadow Stave (22458, +0.00 DPS) [quest]; Staff of Jordan (873, -9.09 DPS, sim-verified) [world_drop] |
| off_hand | Orb of the Forgotten Seer (7685) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Enthralled Sphere (11625, -0.55 DPS) [dungeon]; Truesilver Conduit (249455, -0.81 DPS, sim-verified) [crafted]; Orb of Lorica (11262, -1.09 DPS) [quest] |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

**New at 50:** head: Soothsayer's Headdress; neck: Talvash's Enhancing Necklace; shoulder: Ironfeather Shoulders; back: Spritecaster Cape; chest: Feathered Breastplate; wrist: Skycaller's Leather Bracers; waist: Ban'thok Sash; legs: Spellshock Leggings; feet: Sergeant Major's Crackling Leather Boots; finger1: Brainlash; finger2: Lorekeeper's Ring; trinket1: Frozen Heart of the Mountain; trinket2: Enriched Seal; main_hand: Blade of Eternal Darkness; off_hand: Orb of the Forgotten Seer

No-known-source sample (15 of 818, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

### Band 60 (night-elf, 5532220115101301-00000000000000000000-5553010000000000)

Set DPS (verified): 436.9. Weights run: 5.2s. Verify run: 42.3s. 1973 eligible items had no known source.

Race sweep: night-elf 436.9 ± 0.4, high-order-skyborne 436.0 ± 0.4 (dps); the guide race night-elf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.350 ± 0.019, crit=0.424 ± 0.015 per rating point (14 rating = 1%, 5.939 per %), hit=0.733 ± 0.032 per rating point (10 rating = 1%, 7.328 per %), spell_haste=3.081 ± 0.296, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.593 ± 0.002, arcane_power=0.407 ± 0.002, spirit=not significant (0.331 ± 0.211), mp5=not significant (0.592 ± 0.248)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 44.6 spell_power points (25.75 DPS) | yes | Feralheart Cowl (226773, -1.39 DPS) [quest]; Field Marshal's Dragonhide Helm (231695, -3.68 DPS) [vendor]; Crimson Felt Hat (18727, -4.51 DPS) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 19.1 spell_power points (11.04 DPS) | yes | Lady Maye's Pendant (14558, -0.85 DPS) [world_drop]; Beads of Ogre Mojo (22149, -1.11 DPS) [quest]; Jeweled Amulet of Cainwyn (1443, -2.03 DPS) [world_drop] |
| shoulder | Ironfeather Shoulders (15067) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mantle of the Timbermaw (19050, +0.00 DPS) [crafted]; Lieutenant Commander's Dragonhide Spaulders (227190, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Spaulders (231699, +0.00 DPS) [pvp] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -2.73 DPS) [world]; Spritecaster Cape (11623, -4.64 DPS) [dungeon]; Shroud of the Exile (15421, -4.80 DPS) [quest] |
| chest | Ironfeather Breastplate (15066) | Leatherworking [crafted] | 34.5 spell_power points (19.88 DPS) | yes | Knight-Captain's Dragonhide Armor (227195, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Armor (231696, +0.00 DPS) [vendor]; Feralheart Vest (226776, -1.25 DPS) [quest] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 27.1 spell_power points (15.64 DPS) | yes | Feralheart Wraps (226775, -6.90 DPS) [quest]; Runecloth Cuffs (254123, -7.28 DPS) [crafted]; Skycaller's Leather Bracers (252542, -7.51 DPS) [crafted] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Dragonhide Gloves (231700, -0.62 DPS) [vendor]; Hands of Power (13253, -0.65 DPS) [dungeon]; Feralheart Hands (226777, -1.39 DPS) [quest] |
| waist | Elunite Cord (272401) | Pix Xizzix [vendor] | 24.4 spell_power points (14.08 DPS) | yes | Ban'thok Sash (11662, -0.91 DPS) [dungeon]; Highlander's Cloth Girdle (20047, -1.36 DPS) [rep]; Sash of Mercy (14553, -1.40 DPS) [world_drop] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | 50.2 spell_power points (28.99 DPS) | yes | Sentinel's Silk Leggings (237815, -1.65 DPS) [vendor]; Sentinel's Lizardhide Pants (237817, -1.65 DPS) [vendor]; Marshal's Dragonhide Pants (231697, -5.25 DPS) [vendor] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Knight-Lieutenant's Dragonhide Boots (227194, +0.00 DPS) [vendor]; Marshal's Dragonhide Boots (231698, +0.00 DPS) [pvp]; Venomspew Footpads (275606, +0.00 DPS) [crafted] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Songstone of Ironforge (12543, -0.45 DPS) [quest]; Rune Band of Wizardry (22339, -0.52 DPS) [dungeon]; The Postmaster's Seal (13392, -1.85 DPS) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Songstone of Ironforge (12543, -1.15 DPS) [quest]; Rune Band of Wizardry (22339, -1.22 DPS) [dungeon]; The Postmaster's Seal (13392, -2.55 DPS) [dungeon] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, -6.16 DPS) [dungeon]; Serenity Field (272439, -6.35 DPS) [vendor]; Frozen Heart of the Mountain (249469, -6.58 DPS) [crafted] |
| trinket2 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20069, +0.00 DPS) [rep]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Headmaster's Charge (13937, -0.72 DPS) [dungeon] |
| off_hand | Therazane's Touch (19315) | Stormpike Guard [rep] | 29.0 spell_power points (16.73 DPS) | yes | Grand Marshal's Tome of Power (234589, +0.00 DPS) [pvp]; Spirit of Aquementas (11904, -4.62 DPS) [quest]; Tome of the Lost (22253, -4.93 DPS) [dungeon] |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; back: Arcanoweave Cloak; chest: Ironfeather Breastplate; wrist: Dryad's Wrist Bindings; waist: Elunite Cord; legs: Ironfeather Leggings; feet: Omnicast Boots; finger1: Channeler's Ring; finger2: Maiden's Circle; trinket1: Weakness Analyzer; trinket2: Eye of the Beast; main_hand: Hand of Edward the Odd; off_hand: Therazane's Touch

No-known-source sample (15 of 1973, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

### Band 60, raid preset (night-elf, 5532220115001351-00000000000000000000-5250030000000000)

Set DPS (verified): 777.4. Weights run: 4.6s. Verify run: 37.6s. 1973 eligible items had no known source.

Race sweep: night-elf 777.4 ± 0.7, high-order-skyborne 777.0 ± 0.7 (dps); the guide race night-elf is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.263 ± 0.024, crit=0.723 ± 0.025 per rating point (14 rating = 1%, 10.123 per %), hit=1.131 ± 0.060 per rating point (10 rating = 1%, 11.313 per %), spell_haste=6.934 ± 0.490, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.371 ± 0.001, arcane_power=0.629 ± 0.001, spirit=not significant (-0.053 ± 0.062), mp5=not significant (-0.032 ± 0.207)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 44.3 spell_power points (29.53 DPS) | yes | Feralheart Cowl (226773, -2.30 DPS) [quest]; Field Marshal's Dragonhide Helm (231695, -3.95 DPS) [vendor]; Lieutenant Commander's Dragonhide Helm (227192, -5.63 DPS) [vendor] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 22.4 spell_power points (14.94 DPS) | yes | Star of Mystaria (12103, -3.91 DPS) [dungeon]; Beads of Ogre Mojo (22149, -4.17 DPS) [quest]; Emberfury Talisman (12929, -4.19 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 30.5 spell_power points (20.36 DPS) | yes | Field Marshal's Dragonhide Spaulders (231699, +0.00 DPS) [pvp]; Lieutenant Commander's Dragonhide Spaulders (227190, -1.68 DPS) [vendor]; Knight-Lieutenant's Crackling Leather Spaulders (220870, -3.07 DPS) [vendor] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -5.57 DPS) [world]; Spritecaster Cape (11623, -9.22 DPS) [dungeon]; Shroud of the Exile (15421, -9.85 DPS) [quest] |
| chest | Feralheart Vest (226776) | Saving the Best for Last [quest] | 30.7 spell_power points (20.48 DPS) | yes | Field Marshal's Dragonhide Breastplate (16452, +0.00 DPS) [vendor]; Knight-Captain's Dragonhide Armor (227195, +0.00 DPS) [vendor]; Field Marshal's Dragonhide Armor (231696, +0.00 DPS) [vendor] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 24.1 spell_power points (16.06 DPS) | yes | Runecloth Cuffs (254123, -6.98 DPS) [crafted]; Runic Leather Bracers (15092, -7.65 DPS) [crafted]; Skycaller's Leather Bracers (252542, -8.17 DPS) [crafted] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of Power (13253, -1.56 DPS) [dungeon]; Marshal's Dragonhide Gloves (231700, -1.70 DPS) [vendor]; Feralheart Hands (226777, -3.53 DPS) [quest] |
| waist | Highlander's Cloth Girdle (20047) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ban'thok Sash (11662, +0.00 DPS) [dungeon]; Feralheart Sash (226772, -0.60 DPS) [quest]; Elunite Cord (272401, -2.26 DPS) [vendor] |
| legs | Sentinel's Silk Leggings (237815) (or Sentinel's Lizardhide Pants (237817)) | Illiyana Moonblaze [vendor] | 54.9 spell_power points (36.57 DPS) | yes | Sentinel's Lizardhide Pants (237817, +0.00 DPS) [vendor]; Ironfeather Leggings (252486, -1.35 DPS) [crafted]; Marshal's Dragonhide Pants (231697, -9.38 DPS) [vendor] |
| feet | Sergeant Major's Crackling Leather Boots (220862) | PvP rank 5 · Sergeant Major · Alliance [vendor] | 24.9 spell_power points (16.62 DPS) | yes | Marshal's Dragonhide Boots (231698, -0.17 DPS) [pvp]; Knight-Lieutenant's Dragonhide Boots (227194, -0.87 DPS) [vendor]; Omnicast Boots (11822, -1.19 DPS) [dungeon] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.92 DPS) [rep]; Don Mauricio's Band of Domination (22433, -2.13 DPS) [dungeon]; Maiden's Circle (13001, -2.98 DPS) [world_drop] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.71 DPS) [rep]; Don Mauricio's Band of Domination (22433, -1.91 DPS) [dungeon]; Maiden's Circle (13001, -2.77 DPS) [world_drop] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, -4.46 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -5.21 DPS) [crafted]; Serenity Field (272439, -7.33 DPS) [vendor] |
| trinket2 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -3.26 DPS) [pvp]; Headmaster's Charge (13937, -14.79 DPS) [dungeon]; Lord Valthalak's Staff of Command (22335, -15.57 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Moon (23197) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Feralheart Vest; wrist: Dryad's Wrist Bindings; waist: Highlander's Cloth Girdle; legs: Sentinel's Silk Leggings; finger1: Rune Band of Wizardry; finger2: Channeler's Ring; trinket1: Weakness Analyzer; trinket2: Eye of the Beast; main_hand: Ironbark Staff; ranged: Idol of the Moon

No-known-source sample (15 of 1973, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4964 Goblin Smasher; 4988 Burning Obsidian Band

## Horde

### Band 20 (tauren, 5231000000000000-00000000000000000000-0000000000000000)

Set DPS (verified): 44.2. Weights run: 5.6s. Verify run: 8.4s. 247 eligible items had no known source.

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

Set DPS (verified): 82.1. Weights run: 5.6s. Verify run: 9.5s. 426 eligible items had no known source.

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

Set DPS (verified): 192.9. Weights run: 6.3s. Verify run: 12.4s. 607 eligible items had no known source.

Race sweep: windshaper-skyborne 194.9 ± 0.2, tauren 192.9 ± 0.2 (dps); windshaper-skyborne beats the guide race tauren by 2.0 (1.01%) ± 0.3, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.587 ± 0.010, crit=0.090 ± 0.004 per rating point (14 rating = 1%, 1.261 per %), hit=0.190 ± 0.011 per rating point (10 rating = 1%, 1.896 per %), spell_haste=0.466 ± 0.092, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.738 ± 0.002, arcane_power=0.262 ± 0.001, spirit=0.312 ± 0.063, mp5=0.684 ± 0.060

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellpower Goggles Xtreme (10502) | Engineering [crafted] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Papal Fez (9431, -0.07 DPS) [dungeon]; Corpseshroud (10574, -0.98 DPS) [dungeon]; Miner's Hat of the Deep (9429, -2.62 DPS, sim-verified) [dungeon] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | 11.7 spell_power points (4.04 DPS) | yes | Triune Amulet (7722, -0.52 DPS) [dungeon]; Prodigious Shadowshard Pendant (17773, -0.93 DPS) [quest]; Necklace of Calisea (1714, -1.86 DPS) [dungeon] |
| shoulder | Green Silken Shoulders (7057) | Tailoring [crafted] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Bloodmage Mantle (7684, -0.06 DPS) [dungeon]; Mantle of Doan (7712, -0.50 DPS) [dungeon]; Inquisitor's Shawl (19507, -0.80 DPS, sim-verified) [dungeon] |
| back | Long Silken Cloak (4326) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Guardian Cloak (5965, +0.00 DPS) [crafted]; Icy Cloak (4327, -0.02 DPS) [crafted]; Darkspear Raider's Cloak (272077, -0.42 DPS) [vendor] |
| chest | Robe of the Magi (1716) | World drop [world_drop] | sim-verified (+1.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Robe of Power (7054, -1.22 DPS) [crafted]; Dreamweave Vest (10021, -1.79 DPS, sim-verified) [crafted]; Elemental Raiment (9434, -2.10 DPS) [world_drop] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | sim-verified (+1.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Guardian Leather Bracers (4260, -0.53 DPS) [crafted]; Radiant Silver Bracers (4545, -0.81 DPS) [quest]; Green Whelp Bracers (7386, -1.82 DPS, sim-verified) [crafted] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Red Mageweave Gloves (10018, -5.00 DPS) [crafted]; Dreamweave Gloves (10019, -5.12 DPS, sim-verified) [crafted]; Skycaller's Leather Gloves (252529, -5.21 DPS) [crafted] |
| waist | Defiler's Cloth Girdle (20166) | The Defilers [rep] | 16.3 spell_power points (5.64 DPS) | yes | Skycaller's Leather Belt (252522, -0.54 DPS) [crafted]; Gilded Cord (254037, -0.61 DPS) [crafted]; Deathmage Sash (10771, -1.92 DPS, sim-verified) [dungeon] |
| legs | Red Mageweave Pants (10009) | Tailoring [crafted] | 21.0 spell_power points (7.26 DPS) | yes | Crimson Silk Pantaloons (7062, -1.87 DPS) [crafted]; Stoneweaver Leggings (9407, -1.93 DPS) [dungeon]; Warchief Kilt (7760, -3.10 DPS, sim-verified) [dungeon] |
| feet | Skycaller's Leather Shoes (252532) | Leatherworking [crafted] | 18.7 spell_power points (6.44 DPS) | yes | Gilded Slippers (254001, -2.18 DPS) [crafted]; Mender's Leather Shoes (252533, -2.23 DPS, sim-verified) [crafted]; Acidic Walkers (9454, -2.66 DPS) [dungeon] |
| finger1 | Philanthropist's Ring (281635) | Greater Friend of the Library [quest] | 12.9 spell_power points (4.46 DPS) | yes | Snake Hoop (6750, -1.38 DPS) [quest]; Runemender's Seal (273031, -1.57 DPS) [world]; Ring of Power Regulation (273030, -1.69 DPS) [dungeon] |
| finger2 | Advisor's Ring (19520) | Warsong Outriders [rep] | 11.1 spell_power points (3.81 DPS) | yes | Snake Hoop (6750, -0.73 DPS) [quest]; Runemender's Seal (273031, -0.92 DPS) [world]; Ring of Power Regulation (273030, -1.03 DPS) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| trinket2 | Darkspear Voodoo Seal (272059) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hypnotic Blade (7714, -9.68 DPS) [dungeon]; Illusionary Rod (7713, -12.10 DPS, sim-verified) [dungeon]; Swinetusk Shank (6691, -12.58 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

**New at 40:** head: Spellpower Goggles Xtreme; neck: Glowing Eye of Mordresh; shoulder: Green Silken Shoulders; back: Long Silken Cloak; chest: Robe of the Magi; hands: Gloves of the Greatfather; waist: Defiler's Cloth Girdle; legs: Red Mageweave Pants; feet: Skycaller's Leather Shoes; finger1: Philanthropist's Ring; finger2: Advisor's Ring; trinket1: Ankh of Life; trinket2: Darkspear Voodoo Seal; main_hand: Staff of Jordan; ranged: Talons of Wrath

No-known-source sample (15 of 607, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 50 (tauren, 5532220115101301-00000000000000000000-0540000000000000)

Set DPS (verified): 283.7. Weights run: 6.3s. Verify run: 16.1s. 817 eligible items had no known source.

Race sweep: windshaper-skyborne 285.5 ± 0.3, tauren 283.7 ± 0.3 (dps); windshaper-skyborne beats the guide race tauren by 1.8 (0.62%) ± 0.4, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.540 ± 0.011, crit=0.117 ± 0.005 per rating point (14 rating = 1%, 1.638 per %), hit=0.248 ± 0.013 per rating point (10 rating = 1%, 2.480 per %), spell_haste=0.444 ± 0.097, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.760 ± 0.002, arcane_power=0.240 ± 0.001, spirit=0.422 ± 0.067, mp5=0.857 ± 0.066

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Soothsayer's Headdress (17740) | Maraudon: Celebras the Cursed [dungeon] | 34.5 spell_power points (12.76 DPS) | yes | Red Mageweave Headband (10033, -1.73 DPS) [crafted]; Dreamweave Circlet (10041, -1.75 DPS, sim-verified) [crafted]; Spellpower Goggles Xtreme Plus (15999, -2.77 DPS) [crafted] |
| neck | Jarkal's Enhancing Necklace (7888) | Necklace Recovery, Take 3 [quest] | 12.5 spell_power points (4.64 DPS) | yes | Glowing Eye of Mordresh (10769, -0.45 DPS) [dungeon]; Triune Amulet (7722, -0.59 DPS) [dungeon]; Mindburst Medallion (11196, -1.53 DPS, sim-verified) [quest] |
| shoulder | Ironfeather Shoulders (15067) | Leatherworking [crafted] | 29.2 spell_power points (10.80 DPS) | yes | Rotgrip Mantle (17732, -2.39 DPS) [dungeon]; Kentic Amice (11624, -2.64 DPS, sim-verified) [dungeon]; Skycaller's Leather Shoulders (252537, -3.25 DPS) [crafted] |
| back | Spritecaster Cape (11623) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deep Woodlands Cloak (19121, -1.25 DPS, sim-verified) [quest]; Runecloth Cloak (13860, -2.39 DPS) [crafted]; Big Voodoo Cloak (8216, -3.67 DPS) [crafted] |
| chest | Feathered Breastplate (8349) | Leatherworking [crafted] | 34.5 spell_power points (12.78 DPS) | yes | Flamestrider Robes (11747, -2.08 DPS) [dungeon]; Dreamweave Vest (10021, -2.13 DPS) [crafted]; Embrace of the Wind Serpent (12462, -3.23 DPS, sim-verified) [world] |
| wrist | Skycaller's Leather Bracers (252542) | Leatherworking [crafted] | 15.9 spell_power points (5.88 DPS) | yes | Runic Leather Bracers (15092, -0.18 DPS) [crafted]; Nethergeld Cuffs (254061, -1.11 DPS) [crafted]; Mender's Leather Bracers (252543, -1.32 DPS) [crafted] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dreamweave Gloves (10019, -3.14 DPS) [crafted]; Ogreseer Fists (11665, -3.32 DPS) [dungeon]; Skycaller's Leather Gauntlets (252550, -6.51 DPS, sim-verified) [crafted] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | sim-verified (+0.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Satyrmane Sash (17755, -0.18 DPS) [dungeon]; Ghostweave Cord (254073, -0.46 DPS) [crafted]; Skycaller's Leather Waistguard (252476, -0.59 DPS, sim-verified) [crafted] |
| legs | Spellshock Leggings (9484) | Zul'Farrak [dungeon] | 28.4 spell_power points (10.51 DPS) | yes | Brusslehide Leggings (17751, -0.60 DPS) [dungeon]; Senior Designer's Pantaloons (11841, -1.86 DPS) [dungeon]; Stone Guard's Crackling Leather Leggings (220865, -2.55 DPS) [vendor] |
| feet | Skycaller's Leather Boots (252471) | Leatherworking [crafted] | 20.9 spell_power points (7.75 DPS) | yes | Stormcloth Boots (10039, -0.29 DPS) [crafted]; Skycaller's Leather Shoes (252532, -0.76 DPS) [crafted]; First Sergeant's Crackling Leather Boots (220863, -0.76 DPS) [vendor] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 18.5 spell_power points (6.85 DPS) | yes | Cyclopean Band (11824, -1.50 DPS) [dungeon]; Band of the Unicorn (7553, -2.04 DPS) [world_drop]; Philanthropist's Ring (281635, -2.15 DPS) [quest] |
| finger2 | Advisor's Ring (19519) | Warsong Outriders [rep] | 15.4 spell_power points (5.71 DPS) | yes | Cyclopean Band (11824, -0.35 DPS) [dungeon]; Band of the Unicorn (7553, -0.90 DPS) [world_drop]; Philanthropist's Ring (281635, -1.01 DPS) [quest] |
| trinket1 | Frozen Heart of the Mountain (249469) | Enchanting [crafted] | sim-verified (+1.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest]; Darkspear Voodoo Seal (272061, -1.22 DPS, sim-verified) [vendor] |
| trinket2 | Uther's Strength (11302) | World drop [world_drop] | sim-verified (+2.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Darkspear Voodoo Seal (272061, -0.64 DPS) [vendor]; Evonice's Landin' Pilla (18951, -0.66 DPS) [quest]; Ankh of Life (1713, -2.44 DPS, sim-verified) [world_drop] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, +0.00 DPS) [world_drop]; Spire of Hakkar (10844, +0.00 DPS) [world]; Staff of Jordan (873, -8.74 DPS, sim-verified) [world_drop] |
| off_hand | Truesilver Conduit (249455) | Enchanting [crafted] | 14.3 spell_power points (5.30 DPS) | yes | Orb of the Forgotten Seer (7685, -0.12 DPS) [dungeon]; Flask of Forest Mojo (19115, -0.37 DPS) [quest]; Enthralled Sphere (11625, -0.81 DPS) [dungeon] |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |

**New at 50:** head: Soothsayer's Headdress; neck: Jarkal's Enhancing Necklace; shoulder: Ironfeather Shoulders; back: Spritecaster Cape; chest: Feathered Breastplate; wrist: Skycaller's Leather Bracers; waist: Ban'thok Sash; legs: Spellshock Leggings; feet: Skycaller's Leather Boots; finger1: Brainlash; finger2: Advisor's Ring; trinket1: Frozen Heart of the Mountain; trinket2: Uther's Strength; main_hand: Blade of Eternal Darkness; off_hand: Truesilver Conduit

No-known-source sample (15 of 817, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60 (tauren, 5532220115101301-00000000000000000000-5553010000000000)

Set DPS (verified): 430.6. Weights run: 5.2s. Verify run: 44.2s. 1977 eligible items had no known source.

Race sweep: windshaper-skyborne 434.5 ± 0.4, tauren 430.6 ± 0.4 (dps); windshaper-skyborne beats the guide race tauren by 3.9 (0.90%) ± 0.6, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.350 ± 0.019, crit=0.424 ± 0.015 per rating point (14 rating = 1%, 5.939 per %), hit=0.733 ± 0.032 per rating point (10 rating = 1%, 7.328 per %), spell_haste=3.081 ± 0.296, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.593 ± 0.002, arcane_power=0.407 ± 0.002, spirit=not significant (0.331 ± 0.211), mp5=not significant (0.592 ± 0.248)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 44.6 spell_power points (25.75 DPS) | yes | Feralheart Cowl (226773, -2.88 DPS, sim-verified) [quest]; Warlord's Dragonhide Helm (231678, -3.68 DPS) [vendor]; Crimson Felt Hat (18727, -4.51 DPS) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 19.1 spell_power points (11.04 DPS) | yes | Beads of Ogre Mojo (22149, -1.11 DPS) [quest]; Jeweled Amulet of Cainwyn (1443, -2.03 DPS) [world_drop]; Lady Maye's Pendant (14558, -2.26 DPS, sim-verified) [world_drop] |
| shoulder | Ironfeather Shoulders (15067) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Champion's Dragonhide Spaulders (227184, +0.00 DPS) [pvp]; Warlord's Dragonhide Spaulders (231681, +0.00 DPS) [vendor]; Mantle of the Timbermaw (19050, -9.56 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -2.90 DPS, sim-verified) [world]; Spritecaster Cape (11623, -4.64 DPS) [dungeon]; Shroud of the Exile (15421, -4.80 DPS) [quest] |
| chest | Ironfeather Breastplate (15066) | Leatherworking [crafted] | 34.5 spell_power points (19.88 DPS) | yes | Legionnaire's Dragonhide Armor (227189, +0.00 DPS) [vendor]; Warlord's Dragonhide Armor (231679, +0.00 DPS) [vendor]; Feralheart Vest (226776, -11.51 DPS, sim-verified) [quest] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 27.1 spell_power points (15.64 DPS) | yes | Feralheart Wraps (226775, -6.90 DPS) [quest]; Runecloth Cuffs (254123, -7.28 DPS) [crafted]; Skycaller's Leather Bracers (252542, -7.51 DPS) [crafted] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Dragonhide Gloves (231677, -0.62 DPS) [pvp]; Hands of Power (13253, -0.65 DPS) [dungeon]; Feralheart Hands (226777, -1.39 DPS) [quest] |
| waist | Elunite Cord (272401) | Pix Xizzix [vendor] | 24.4 spell_power points (14.08 DPS) | yes | Ban'thok Sash (11662, -0.91 DPS) [dungeon]; Defiler's Cloth Girdle (20163, -1.36 DPS) [rep]; Sash of Mercy (14553, -1.40 DPS) [world_drop] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | 50.2 spell_power points (28.99 DPS) | yes | General's Dragonhide Pants (231680, -5.25 DPS) [vendor]; Legionnaire's Dragonhide Pants (227185, -8.48 DPS) [vendor]; Outrider's Silk Leggings (22747, -9.76 DPS, sim-verified) [rep] |
| feet | Venomspew Footpads (275606) (or Bileblister Boots (275612)) | Tailoring [crafted] | 24.6 spell_power points (14.22 DPS) | yes | Blood Guard's Dragonhide Boots (227188, +0.00 DPS) [pvp]; General's Dragonhide Boots (231682, +0.00 DPS) [pvp]; Bileblister Boots (275612, +0.00 DPS) [crafted] |
| finger1 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of Orgrimmar (12545, -1.15 DPS) [quest]; Rune Band of Wizardry (22339, -1.22 DPS) [dungeon]; Naglering (11669, -13.19 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of Orgrimmar (12545, -0.45 DPS) [quest]; Rune Band of Wizardry (22339, -0.52 DPS) [dungeon]; The Postmaster's Seal (13392, -1.85 DPS) [dungeon] |
| trinket1 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-verified (+6.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of the Beast (13968, -2.92 DPS, sim-verified) [quest]; Smolderweb's Eye (13213, -6.16 DPS) [dungeon]; Serenity Field (272439, -6.35 DPS) [vendor] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20220, +0.00 DPS) [rep]; High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Blade of Eternal Darkness (17780, -11.17 DPS, sim-verified) [dungeon] |
| off_hand | Therazane's Touch (19315) | Frostwolf Clan [rep] | 29.0 spell_power points (16.73 DPS) | yes | High Warlord's Tome of Destruction (234563, +0.00 DPS) [pvp]; Spirit of Aquementas (11904, -4.72 DPS, sim-verified) [quest]; Tome of the Lost (22253, -4.93 DPS) [dungeon] |
| ranged | Talons of Wrath (249441) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of the Moon (23197, -5.45 DPS, sim-verified) [world_drop] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; back: Arcanoweave Cloak; chest: Ironfeather Breastplate; wrist: Dryad's Wrist Bindings; waist: Elunite Cord; legs: Ironfeather Leggings; feet: Venomspew Footpads; finger1: Maiden's Circle; finger2: Channeler's Ring; trinket1: Second Wind; trinket2: Weakness Analyzer; main_hand: Hand of Edward the Odd; off_hand: Therazane's Touch

No-known-source sample (15 of 1977, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (tauren, 5532220115001351-00000000000000000000-5250030000000000)

Set DPS (verified): 766.6. Weights run: 4.6s. Verify run: 37.8s. 1977 eligible items had no known source.

Race sweep: windshaper-skyborne 774.7 ± 0.6, tauren 766.6 ± 0.7 (dps); windshaper-skyborne beats the guide race tauren by 8.1 (1.06%) ± 0.9, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.263 ± 0.024, crit=0.723 ± 0.025 per rating point (14 rating = 1%, 10.123 per %), hit=1.131 ± 0.060 per rating point (10 rating = 1%, 11.313 per %), spell_haste=6.934 ± 0.490, spell_penetration=not significant (0.000 ± 0.000), nature_power=0.371 ± 0.001, arcane_power=0.629 ± 0.001, spirit=not significant (-0.053 ± 0.062), mp5=not significant (-0.032 ± 0.207)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 44.3 spell_power points (29.53 DPS) | yes | Warlord's Dragonhide Helm (231678, -3.95 DPS) [vendor]; Champion's Dragonhide Helm (227186, -5.63 DPS) [pvp]; Feralheart Cowl (226773, -6.55 DPS, sim-verified) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 22.4 spell_power points (14.94 DPS) | yes | Star of Mystaria (12103, -3.07 DPS, sim-verified) [dungeon]; Beads of Ogre Mojo (22149, -4.17 DPS) [quest]; Emberfury Talisman (12929, -4.19 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 30.5 spell_power points (20.36 DPS) | yes | Warlord's Dragonhide Spaulders (231681, +0.00 DPS) [vendor]; Champion's Dragonhide Spaulders (227184, -1.68 DPS) [pvp]; Argent Shoulders (19059, -3.57 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -7.51 DPS, sim-verified) [world]; Spritecaster Cape (11623, -9.22 DPS) [dungeon]; Shroud of the Exile (15421, -9.85 DPS) [quest] |
| chest | Feralheart Vest (226776) | Saving the Best for Last [quest] | 30.7 spell_power points (20.48 DPS) | yes | Legionnaire's Dragonhide Armor (227189, +0.00 DPS) [vendor]; Warlord's Dragonhide Armor (231679, +0.00 DPS) [vendor]; Tunic of the Crescent Moon (22409, -2.95 DPS, sim-verified) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 24.1 spell_power points (16.06 DPS) | yes | Runecloth Cuffs (254123, -6.98 DPS) [crafted]; Runic Leather Bracers (15092, -7.65 DPS) [crafted]; Skycaller's Leather Bracers (252542, -8.17 DPS) [crafted] |
| hands | Gloves of the Greatfather (17721) | Leatherworking [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Dragonhide Gloves (231677, -1.70 DPS) [pvp]; Hands of Power (13253, -3.43 DPS, sim-verified) [dungeon]; Feralheart Hands (226777, -3.53 DPS) [quest] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 25.9 spell_power points (17.29 DPS) | yes | Defiler's Cloth Girdle (20163, -0.16 DPS) [rep]; Feralheart Sash (226772, -0.76 DPS) [quest]; Elunite Cord (272401, -2.42 DPS) [vendor] |
| legs | Ironfeather Leggings (252486) | Leatherworking [crafted] | 52.9 spell_power points (35.23 DPS) | yes | General's Dragonhide Pants (231680, -8.03 DPS) [vendor]; Legionnaire's Dragonhide Pants (227185, -11.51 DPS) [vendor]; Stone Guard's Crackling Leather Leggings (220865, -14.11 DPS, sim-verified) [vendor] |
| feet | First Sergeant's Crackling Leather Boots (220863) | PvP rank 5 · First Sergeant · Horde [vendor] | 24.9 spell_power points (16.62 DPS) | yes | General's Dragonhide Boots (231682, -0.17 DPS) [pvp]; Blood Guard's Dragonhide Boots (227188, -0.87 DPS) [pvp]; Omnicast Boots (11822, -1.19 DPS) [dungeon] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.92 DPS) [rep]; Don Mauricio's Band of Domination (22433, -2.13 DPS) [dungeon]; Naglering (11669, -16.63 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -1.91 DPS) [dungeon]; Maiden's Circle (13001, -2.77 DPS) [world_drop]; Don Julio's Band (19325, -2.98 DPS, sim-verified) [rep] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (+13.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Rune of the Guard Captain (19120, +0.00 DPS) [quest]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, -4.46 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -5.21 DPS) [crafted]; Serenity Field (272439, -7.62 DPS, sim-verified) [vendor] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -3.26 DPS) [pvp]; Headmaster's Charge (13937, -13.88 DPS, sim-verified) [dungeon]; Lord Valthalak's Staff of Command (22335, -15.57 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Idol of the Moon (23197) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Idol of Brutality (23198, -2.98 DPS, sim-verified) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Feralheart Vest; wrist: Dryad's Wrist Bindings; legs: Ironfeather Leggings; feet: First Sergeant's Crackling Leather Boots; finger1: Rune Band of Wizardry; finger2: Channeler's Ring; trinket1: Eye of the Beast; trinket2: Weakness Analyzer; main_hand: Ironbark Staff; ranged: Idol of the Moon

No-known-source sample (15 of 1977, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2314 Toughened Leather Armor; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 2952 Fine Light Hide Jerkin; 3222 Wicked Dagger; 3738 Brewing Rod; 4196 Feathered Mantle; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

