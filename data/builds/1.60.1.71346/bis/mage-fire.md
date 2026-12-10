# Leveling BiS: Fire

Prototype output of `sim/cmd/leveling-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 20 (human, 000000000000000000-51400001000000000-000000000000000000)

Set DPS (verified): 39.9. Weights run: 2.6s. Verify run: 2.3s. 198 eligible items had no known source.

Race sweep: gnome 40.4 ± 0.1, human 39.9 ± 0.1, high-order-skyborne 39.7 ± 0.1 (dps); gnome beats the guide race human by 0.5 (1.25%) ± 0.1, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.920 ± 0.016, crit=0.147 ± 0.007 per rating point (14 rating = 1%, 2.061 per %), hit=0.305 ± 0.016 per rating point (10 rating = 1%, 3.054 per %), spell_haste=not significant (0.734 ± 0.198), spell_penetration=not significant (0.000 ± 0.000), fire_power=1.000 ± 0.003, spirit=not significant (0.316 ± 0.086), mp5=1.108 ± 0.243

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Flame Circlet (253953) | Tailoring [crafted] | 11.0 spell_power points (1.54 DPS) | yes | Pristine Circlet (253949, -0.70 DPS) [crafted]; Shadow Goggles (4373, -1.13 DPS, sim-verified) [crafted]; Flying Tiger Goggles (4368, -1.36 DPS) [crafted] |
| neck | Scholarly Pendant (277203) | Friend of the Library [quest] | 0.6 spell_power points (0.09 DPS) | yes | Tarnished Locket (279870, +0.00 DPS) [quest] |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 13.3 spell_power points (1.86 DPS) | yes | Reinforced Woolen Shoulders (4315, -0.74 DPS, sim-verified) [crafted]; Double-Stitched Woolen Shoulders (4314, -1.30 DPS) [crafted]; Slime-encrusted Pads (6461, -1.39 DPS) [dungeon] |
| back | Heavy Woolen Cloak (4311) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Pearl-clasped Cloak (5542, -0.07 DPS) [crafted]; Sanguine Cape (14376, -0.22 DPS) [world_drop]; Caretaker's Cape (20428, -0.23 DPS) [rep] |
| chest | Filigreed Flame Gown (253905) | Tailoring [crafted] | 14.5 spell_power points (2.04 DPS) | yes | Filigreed Pristine Gown (253901, -0.57 DPS, sim-verified) [crafted]; Gray Woolen Robe (2585, -0.83 DPS) [crafted]; Scholarly Robes (2034, -1.09 DPS) [dungeon] |
| wrist | Mindthrust Bracers (1974) | Shadowfang Keep [dungeon] | 7.9 spell_power points (1.11 DPS) | yes | Bright Bracers (3647, -0.64 DPS, sim-verified) [world_drop]; Repurposed Hair Band (281256, -0.76 DPS) [quest]; Mystic's Bracelets (14366, -0.85 DPS) [world_drop] |
| hands | Flame Gloves (253917) | Tailoring [crafted] | 9.8 spell_power points (1.37 DPS) | yes | Phoenix Gloves (4331, -0.28 DPS, sim-verified) [crafted]; Serpent Gloves (5970, -0.39 DPS) [dungeon]; Pristine Gloves (253913, -0.42 DPS) [crafted] |
| waist | Flame Sash (253929) | Tailoring [crafted] | 10.7 spell_power points (1.49 DPS) | yes | Pristine Sash (253925, -0.43 DPS, sim-verified) [crafted]; Keller's Girdle (2911, -0.46 DPS) [world_drop]; Novice Arcanist's Sash (253885, -0.55 DPS) [crafted] |
| legs | Filigreed Flame Leggings (253941) | Tailoring [crafted] | 17.8 spell_power points (2.49 DPS) | yes | Phoenix Pants (4317, -0.61 DPS, sim-verified) [crafted]; Filigreed Pristine Leggings (253937, -0.70 DPS) [crafted]; Darkweave Breeches (12987, -1.32 DPS) [world_drop] |
| feet | Spidersilk Boots (4320) | Tailoring [crafted] | 10.7 spell_power points (1.49 DPS) | yes | Flame Boots (253893, -0.43 DPS, sim-verified) [crafted]; Pristine Boots (253889, -0.69 DPS) [crafted]; Red Woolen Boots (4313, -0.71 DPS) [crafted] |
| finger1 | Lorekeeper's Ring (20431) | Silverwing Sentinels [rep] | 7.2 spell_power points (1.01 DPS) | yes | Lavishly Jeweled Ring (1156, -0.24 DPS) [dungeon]; Volcanic Rock Ring (12053, -0.62 DPS) [world_drop]; Band of Purification (12996, -0.74 DPS) [world_drop] |
| finger2 | Minor Channeling Ring (1449) | WANTED: Chok'sul [quest] | 6.8 spell_power points (0.96 DPS) | yes | Lavishly Jeweled Ring (1156, -0.51 DPS, sim-verified) [dungeon]; Volcanic Rock Ring (12053, -0.57 DPS) [world_drop]; Band of Purification (12996, -0.69 DPS) [world_drop] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Evocator's Blade (2567) | Blackfathom Deeps [dungeon] | 31.4 spell_power points (4.40 DPS) | yes | Emberstone Staff (5201, -1.04 DPS) [dungeon]; Staff of the Blessed Seer (2271, -1.13 DPS, sim-verified) [dungeon]; Staff of Westfall (2042, -1.25 DPS) [quest] |
| off_hand | Antipodean Rod (2879) | World drop [world_drop] | 6.0 spell_power points (0.84 DPS) | yes | Tear of Grief (5611, -0.33 DPS) [quest]; Dwarven Tome (279898, -0.38 DPS) [quest]; Mathystra Channeling Orb (281291, -0.51 DPS, sim-verified) [quest] |
| ranged | Cookie's Stirring Rod (5198) | The Deadmines: Cookie [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skycaller (12984, -0.30 DPS) [world_drop]; Deepblaze (279896, -1.51 DPS) [quest]; Sizzle Stick (8071, -1.59 DPS) [quest] |

**New at 20:** head: Flame Circlet; neck: Scholarly Pendant; shoulder: Magician's Mantle; back: Heavy Woolen Cloak; chest: Filigreed Flame Gown; wrist: Mindthrust Bracers; hands: Flame Gloves; waist: Flame Sash; legs: Filigreed Flame Leggings; feet: Spidersilk Boots; finger1: Lorekeeper's Ring; finger2: Minor Channeling Ring; main_hand: Evocator's Blade; off_hand: Antipodean Rod; ranged: Cookie's Stirring Rod

No-known-source sample (15 of 198, see the JSON for more): 1189 Overseer's Ring; 2664 Spinner Fang; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 6478 Rat Stompers; 8350 The 1 Ring; 14145 Cursed Felblade; 14148 Crystalline Cuffs; 14149 Subterranean Cape; 14150 Robe of Evocation; 14151 Chanting Blade

### Band 30 (human, 000000000000000000-54500001230100000-000000000000000000)

Set DPS (verified): 80.0. Weights run: 3.0s. Verify run: 4.3s. 326 eligible items had no known source.

Race sweep: gnome 80.4 ± 0.1, human 80.0 ± 0.1, high-order-skyborne 78.0 ± 0.1 (dps); gnome beats the guide race human by 0.4 (0.49%) ± 0.2, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.857 ± 0.015, crit=0.220 ± 0.012 per rating point (14 rating = 1%, 3.082 per %), hit=0.388 ± 0.021 per rating point (10 rating = 1%, 3.883 per %), spell_haste=0.444 ± 0.108, spell_penetration=not significant (0.000 ± 0.000), fire_power=1.000 ± 0.003, spirit=not significant (0.011 ± 0.096), mp5=not significant (0.342 ± 0.169)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Filigreed Flame Circlet (253979) | Tailoring [crafted] | sim-verified (+0.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Enchanter's Cowl (4322, -0.48 DPS, sim-verified) [crafted]; Holy Shroud (2721, -0.72 DPS) [world_drop]; Flame Circlet (253953, -0.74 DPS) [crafted] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 5.1 spell_power points (1.27 DPS) | yes | Seal of the Expedition (271920, -0.21 DPS) [rep]; Kaleidoscope Chain (13084, -0.41 DPS) [world_drop]; Crystal Starfire Medallion (5003, -0.41 DPS) [world_drop] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 16.7 spell_power points (4.12 DPS) | yes | Death Speaker Mantle (6685, -0.85 DPS, sim-verified) [dungeon]; Magician's Mantle (12998, -0.99 DPS) [world_drop]; Invoker's Mantle (215365, -1.34 DPS) [crafted] |
| back | Expeditionary's Cape (271923) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hillman's Cloak (3719, -0.47 DPS) [crafted]; Vine Pruner's Cloak (279835, -0.47 DPS) [quest]; Resilient Cape (14400, -1.06 DPS, sim-verified) [world_drop] |
| chest | Beguiler Robes (7728) | Scarlet Monastery [dungeon] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Flame Gown (253965, -0.08 DPS) [crafted]; Mechbuilder's Overalls (9508, -0.27 DPS) [dungeon]; Green Silk Armor (7065, -0.85 DPS, sim-verified) [crafted] |
| wrist | Phoenix Bindings (210781) | Tailoring [crafted] | 13.0 spell_power points (3.21 DPS) | yes | Spidertank Oilrag (9448, -0.73 DPS) [dungeon]; Glowing Magical Bracelets (13106, -1.52 DPS) [world_drop]; Mindthrust Bracers (1974, -1.90 DPS) [dungeon] |
| hands | Flame Gloves (253917) | Tailoring [crafted] | 9.6 spell_power points (2.36 DPS) | yes | Phoenix Gloves (4331, -0.14 DPS) [crafted]; Town Clerk's Mittens (270029, -0.14 DPS) [quest]; Truefaith Gloves (7049, -0.49 DPS) [crafted] |
| waist | Highlander's Cloth Girdle (20099) | The League of Arathor [rep] | 13.6 spell_power points (3.35 DPS) | yes | Belt of Arugal (6392, -0.48 DPS) [dungeon]; Invoker's Cord (215366, -0.56 DPS) [crafted]; Crimson Silk Belt (7055, -0.78 DPS, sim-verified) [crafted] |
| legs | Flame Leggings (253991) | Tailoring [crafted] | 20.1 spell_power points (4.95 DPS) | yes | Filigreed Flame Leggings (253941, -1.33 DPS, sim-verified) [crafted]; Phoenix Pants (4317, -1.64 DPS) [crafted]; Pristine Leggings (253987, -1.73 DPS) [crafted] |
| feet | Fiery Slippers (254005) | Tailoring [crafted] | 19.0 spell_power points (4.70 DPS) | yes | Gilded Slippers (254001, -1.60 DPS, sim-verified) [crafted]; Acidic Walkers (9454, -1.76 DPS) [dungeon]; Spidersilk Boots (4320, -2.13 DPS) [crafted] |
| finger1 | Snake Hoop (6750) | Willix the Importer [quest] | 10.3 spell_power points (2.54 DPS) | yes | Lorekeeper's Ring (19525, -0.64 DPS) [rep]; Ring of Power Regulation (273030, -0.80 DPS) [dungeon]; Minor Channeling Ring (1449, -0.88 DPS) [quest] |
| finger2 | Runemender's Seal (273031) | Arcane Anomaly [world] | 8.2 spell_power points (2.03 DPS) | yes | Ring of Power Regulation (273030, -0.29 DPS) [dungeon]; Minor Channeling Ring (1449, -0.37 DPS) [quest]; Lorekeeper's Ring (19525, -0.65 DPS, sim-verified) [rep] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Swinetusk Shank (6691) | Razorfen Kraul: Agathelos the Raging [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hydrocane (9452, -1.00 DPS) [dungeon]; Tendonscraper Dagger (273053, -1.00 DPS) [world]; Glimmering Staff (249392, -4.54 DPS, sim-verified) [crafted] |
| off_hand | Rod of Molten Fire (2565) | World drop [world_drop] | 13.0 spell_power points (3.21 DPS) | yes | Orb of Mystic Insight (249394, -1.01 DPS, sim-verified) [crafted]; Antipodean Rod (2879, -1.73 DPS) [world_drop]; Satyr's Rod (15962, -1.93 DPS) [world_drop] |
| ranged | Scorching Wand (5213) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Starfaller (13063, +0.00 DPS) [world_drop]; Greater Mystic Wand (217287, -0.22 DPS) [crafted]; Wand of Mana Concentration (273043, -0.82 DPS, sim-verified) [world] |

**New at 30:** head: Filigreed Flame Circlet; neck: Archmagister's Faceted Pendant; shoulder: Bloodmage Mantle; back: Expeditionary's Cape; chest: Beguiler Robes; wrist: Phoenix Bindings; waist: Highlander's Cloth Girdle; legs: Flame Leggings; feet: Fiery Slippers; finger1: Snake Hoop; finger2: Runemender's Seal; main_hand: Swinetusk Shank; off_hand: Rod of Molten Fire; ranged: Scorching Wand

No-known-source sample (15 of 326, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5971 Feathered Cape; 6478 Rat Stompers

### Band 40 (human, 000000000000000000-54500001230133031-000000000000000000)

Set DPS (verified): 162.1. Weights run: 3.2s. Verify run: 4.9s. 439 eligible items had no known source.

Race sweep: human 162.1 ± 0.3, gnome 161.0 ± 0.3, high-order-skyborne 157.4 ± 0.3 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.592 ± 0.018, crit=0.333 ± 0.020 per rating point (14 rating = 1%, 4.655 per %), hit=0.539 ± 0.034 per rating point (10 rating = 1%, 5.385 per %), spell_haste=0.657 ± 0.146, spell_penetration=not significant (0.000 ± 0.000), fire_power=1.000 ± 0.003, spirit=0.808 ± 0.182, mp5=1.305 ± 0.212

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Papal Fez (9431) | Uldaman [dungeon] | 25.3 spell_power points (9.07 DPS) | yes | Miner's Hat of the Deep (9429, -1.17 DPS) [dungeon]; Spellpower Goggles Xtreme (10502, -1.55 DPS) [crafted]; Whitemane's Chapeau (7720, -1.70 DPS, sim-verified) [dungeon] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | sim-verified (+0.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Necklace of Calisea (1714, -0.69 DPS) [dungeon]; Triune Amulet (7722, -0.86 DPS, sim-verified) [dungeon]; Prodigious Shadowshard Pendant (17773, -0.98 DPS) [quest] |
| shoulder | Inquisitor's Shawl (19507) | Scarlet Monastery: High Inquisitor Fairbanks [dungeon] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Green Silken Shoulders (7057, -0.07 DPS) [crafted]; Bloodmage Mantle (7684, -0.13 DPS) [dungeon]; Mantle of Doan (7712, -0.81 DPS, sim-verified) [dungeon] |
| back | Priestess Cloak (274613) | The Drowned City: Var'Taka [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Icy Cloak (4327, -1.44 DPS, sim-verified) [crafted]; Caretaker's Cape (19532, -1.61 DPS) [rep]; Expeditionary's Cape (271922, -1.72 DPS) [rep] |
| chest | Dreamweave Vest (10021) | Tailoring [crafted] | 34.6 spell_power points (12.40 DPS) | yes | Robe of the Magi (1716, -1.81 DPS) [world_drop]; Robe of Power (7054, -2.53 DPS) [crafted]; Cindercloth Robe (10042, -2.73 DPS) [crafted] |
| wrist | Phoenix Bindings (210781) | Tailoring [crafted] | 13.0 spell_power points (4.66 DPS) | yes | Spidertank Oilrag (9448, -0.03 DPS) [dungeon]; Arcane Runed Bracers (4744, -1.43 DPS) [quest]; Earthen Silk Cuffs (254019, -1.78 DPS) [crafted] |
| hands | Dreamweave Gloves (10019) | Tailoring [crafted] | 26.0 spell_power points (9.32 DPS) | yes | Fiery Handwraps (254025, -1.84 DPS, sim-verified) [crafted]; Crimson Silk Gloves (7064, -3.03 DPS) [crafted]; Red Mageweave Gloves (10018, -3.26 DPS) [crafted] |
| waist | Fiery Cord (254041) | Tailoring [crafted] | 23.6 spell_power points (8.44 DPS) | yes | Scorching Sash (4117, -1.67 DPS, sim-verified) [quest]; Gilded Cord (254037, -2.15 DPS) [crafted]; Highlander's Cloth Girdle (20098, -2.58 DPS) [rep] |
| legs | Flame Leggings (253991) | Tailoring [crafted] | 22.2 spell_power points (7.94 DPS) | yes | Red Mageweave Pants (10009, -0.39 DPS) [crafted]; Black Mageweave Leggings (9999, -1.03 DPS) [crafted]; Stoneweaver Leggings (9407, -1.54 DPS, sim-verified) [dungeon] |
| feet | Fiery Slippers (254005) | Tailoring [crafted] | 20.4 spell_power points (7.30 DPS) | yes | Thoughtcast Boots (10578, -1.75 DPS) [dungeon]; Gilded Slippers (254001, -2.15 DPS) [crafted]; Furen's Boots (13100, -4.12 DPS, sim-verified) [world_drop] |
| finger1 | Flamestarter's Signet (286651) | The Drowned City: "Pyromancer" Braxton [dungeon] | 14.9 spell_power points (5.34 DPS) | yes | Lorekeeper's Ring (19524, -0.72 DPS) [rep]; Runemender's Seal (273031, -1.26 DPS) [world]; Band of Bossman (286428, -1.39 DPS) [dungeon] |
| finger2 | Philanthropist's Ring (281635) | Greater Friend of the Library [quest] | 13.0 spell_power points (4.64 DPS) | yes | Lorekeeper's Ring (19524, -0.02 DPS) [rep]; Runemender's Seal (273031, -0.56 DPS) [world]; Band of Bossman (286428, -0.69 DPS) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+1.3 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Enriched Seal (271905) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Illusionary Rod (7713, -10.79 DPS) [dungeon]; Bloodspine Staff (274606, -10.93 DPS, sim-verified) [dungeon]; Shadowlight Athame (274998, -11.83 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Ragefire Wand (7513) | Mage's Wand [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jaina's Firestarter (13064, -1.55 DPS) [world_drop]; Plaguerot Sprig (10766, -1.85 DPS, sim-verified) [dungeon]; Twisted Nether Wand (249144, -1.96 DPS) [crafted] |

**New at 40:** head: Papal Fez; neck: Glowing Eye of Mordresh; shoulder: Inquisitor's Shawl; back: Priestess Cloak; chest: Dreamweave Vest; hands: Dreamweave Gloves; waist: Fiery Cord; finger1: Flamestarter's Signet; finger2: Philanthropist's Ring; trinket1: Ankh of Life; trinket2: Enriched Seal; main_hand: Staff of Jordan; ranged: Ragefire Wand

No-known-source sample (15 of 439, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 50 (human, 230002000000000000-54500001230133031-003000000000000000)

Set DPS (verified): 261.1. Weights run: 3.3s. Verify run: 5.8s. 569 eligible items had no known source.

Race sweep: human 261.1 ± 0.4, gnome 258.9 ± 0.4, high-order-skyborne 252.4 ± 0.4 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.661 ± 0.028, crit=0.300 ± 0.025 per rating point (14 rating = 1%, 4.198 per %), hit=0.512 ± 0.039 per rating point (10 rating = 1%, 5.124 per %), spell_haste=not significant (0.758 ± 0.259), spell_penetration=not significant (0.000 ± 0.000), fire_power=1.000 ± 0.003, spirit=not significant (0.901 ± 0.285), mp5=not significant (0.950 ± 0.327)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Eye of Flame (3075) | World drop [world_drop] | 58.6 spell_power points (14.48 DPS) | yes | Dreamweave Circlet (10041, -4.99 DPS) [crafted]; Strongly Scented Hood (275010, -6.10 DPS) [dungeon]; Red Mageweave Headband (10033, -6.52 DPS) [crafted] |
| neck | Arcane Crystal Pendant (20037) | Destroy Morphaz [quest] | 20.0 spell_power points (4.93 DPS) | yes | Mindburst Medallion (11196, -1.36 DPS) [quest]; Triune Amulet (7722, -1.40 DPS) [dungeon]; Lei of Lilies (1315, -1.60 DPS) [world_drop] |
| shoulder | Kentic Amice (11624) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | 28.0 spell_power points (6.92 DPS) | yes | Netherflame Shoulders (254053, -0.08 DPS) [crafted]; Rotgrip Mantle (17732, -0.77 DPS) [dungeon]; Flameseer Mantle (11310, -1.23 DPS) [dungeon] |
| back | Spritecaster Cape (11623) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cindercloth Cloak (14044, -1.26 DPS) [crafted]; Featherskin Cape (10843, -1.69 DPS) [world]; Runecloth Cloak (13860, -2.24 DPS) [crafted] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 44.6 spell_power points (11.02 DPS) | yes | Dreamweave Vest (10021, -1.99 DPS) [crafted]; Ghostweave Vest (14141, -2.47 DPS) [crafted]; Cindercloth Vest (14042, -2.65 DPS) [crafted] |
| wrist | Netherflame Cuffs (254065) | Tailoring [crafted] | 22.1 spell_power points (5.47 DPS) | yes | Nethergeld Cuffs (254061, -1.48 DPS) [crafted]; Aristocratic Cuffs (12546, -2.03 DPS) [dungeon]; Bloodband Bracers (11469, -2.09 DPS) [quest] |
| hands | Fiery Gloves (254099) | Tailoring [crafted] | 32.8 spell_power points (8.11 DPS) | yes | Dreamweave Gloves (10019, -1.45 DPS) [crafted]; Cindercloth Gloves (14043, -1.46 DPS) [crafted]; Runecloth Gloves (13863, -1.67 DPS) [crafted] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fiery Cord (254041, +0.00 DPS) [crafted]; Ghostweave Cord (254073, +0.00 DPS) [crafted]; Fiery Waistcord (254085, +0.00 DPS) [crafted] |
| legs | Spellshock Leggings (9484) | Zul'Farrak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Kilt of the Atal'ai Prophet (10807, +0.00 DPS) [dungeon]; Senior Designer's Pantaloons (11841, +0.00 DPS) [dungeon]; Cindercloth Leggings (12256, +0.00 DPS) [vendor] |
| feet | Fiery Sandals (254111) | Tailoring [crafted] | 26.0 spell_power points (6.41 DPS) | yes | Mistwalker Boots (10629, -0.18 DPS) [dungeon]; Fiery Slippers (254005, -1.17 DPS) [crafted]; Cindercloth Boots (10044, -1.22 DPS) [crafted] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 22.1 spell_power points (5.46 DPS) | yes | Lorekeeper's Ring (19523, -1.56 DPS) [rep]; Flamestarter's Signet (286651, -1.61 DPS) [dungeon]; Eye of Adaegus (5266, -1.81 DPS) [world_drop] |
| finger2 | Cyclopean Band (11824) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 17.2 spell_power points (4.26 DPS) | yes | Lorekeeper's Ring (19523, -0.35 DPS) [rep]; Flamestarter's Signet (286651, -0.40 DPS) [dungeon]; Eye of Adaegus (5266, -0.61 DPS) [world_drop] |
| trinket1 | Fire Ruby (20036) | Destroy Morphaz [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Zarla's Snack Pouch (276744, -0.74 DPS) [dungeon]; Ankh of Life (1713, -0.79 DPS) [world_drop]; Evonice's Landin' Pilla (18951, -1.23 DPS) [quest] |
| trinket2 | Thunderbrew's Boot Flask (744) | Sweet Amber [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, +0.00 DPS) [world_drop]; Staff of Jordan (873, +0.00 DPS) [world_drop]; Spire of Hakkar (10844, +0.00 DPS) [world] |
| off_hand | Truesilver Conduit (249455) | Enchanting [crafted] | 15.3 spell_power points (3.78 DPS) | yes | Celestial Orb (7515, -0.08 DPS) [quest]; Enthralled Sphere (11625, -0.16 DPS) [dungeon]; Orb of the Forgotten Seer (7685, -0.32 DPS) [dungeon] |
| ranged | Pyric Caduceus (11748) | Blackrock Depths: Pyromancer Loregrain [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tidesong Wand (276735, -3.15 DPS) [dungeon]; Noxious Shooter (17745, -3.38 DPS) [dungeon]; Lesser Eternal Wand (249232, -3.90 DPS) [crafted] |

**New at 50:** head: Eye of Flame; neck: Arcane Crystal Pendant; shoulder: Kentic Amice; back: Spritecaster Cape; chest: Embrace of the Wind Serpent; wrist: Netherflame Cuffs; hands: Fiery Gloves; waist: Ban'thok Sash; legs: Spellshock Leggings; feet: Fiery Sandals; finger1: Brainlash; finger2: Cyclopean Band; trinket1: Fire Ruby; trinket2: Thunderbrew's Boot Flask; main_hand: Blade of Eternal Darkness; off_hand: Truesilver Conduit; ranged: Pyric Caduceus

No-known-source sample (15 of 569, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60 (human, 230105200100000000-55500201230133031-003000000000000000)

Set DPS (verified): 400.7. Weights run: 3.7s. Verify run: 30.0s. 1498 eligible items had no known source.

Race sweep: human 400.7 ± 0.7, gnome 399.3 ± 0.7, high-order-skyborne 388.8 ± 0.7 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=1.354 ± 0.054, crit=0.545 ± 0.046 per rating point (14 rating = 1%, 7.628 per %), hit=1.274 ± 0.094 per rating point (10 rating = 1%, 12.736 per %), spell_haste=not significant (3.347 ± 1.141), spell_penetration=not significant (0.000 ± 0.000), fire_power=0.848 ± 0.002, spirit=not significant (0.368 ± 0.406), mp5=not significant (0.977 ± 0.578)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Devout Crown (16693) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sorcerer's Crown (226935, +0.00 DPS) [quest]; Field Marshal's Coronet (231604, +0.00 DPS) [pvp]; Eye of Flame (3075, -9.56 DPS, sim-verified) [world_drop] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lady Maye's Pendant (14558, +0.00 DPS) [world_drop]; Nacreous Shell Necklace (22403, -0.55 DPS) [dungeon]; Beads of Ogre Mojo (22149, -1.80 DPS) [quest] |
| shoulder | Devout Mantle (16695) | Blackrock Spire: Solakar Flamewreath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Soulstealer Mantle (13374, +0.00 DPS) [dungeon]; Field Marshal's Silk Spaulders (231602, +0.00 DPS) [pvp]; Theramore Shoulderpads (271953, -14.30 DPS, sim-verified) [rep] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -4.09 DPS, sim-verified) [quest]; Royal Tribunal Cloak (13376, -4.83 DPS) [dungeon]; Crystalline Threaded Cape (20697, -5.30 DPS) [world] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Vestments (231603, +0.00 DPS) [pvp]; Knight-Captain's Silk Tunic (227108, -3.89 DPS) [pvp]; Sorcerer's Robes (226932, -10.14 DPS, sim-verified) [quest] |
| wrist | Devout Bracers (16697) | Stratholme: Crimson Priest [dungeon] | sim-verified (+9.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Silk Bracers (16438, +0.00 DPS) [pvp]; Dryad's Wrist Bindings (19596, +0.00 DPS) [rep] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 47.4 spell_power points (17.74 DPS) | yes | Sorcerer's Gauntlets (226930, -0.14 DPS) [quest]; Marshal's Silk Gloves (16440, -0.85 DPS) [vendor]; Marshal's Silk Gauntlets (231608, -0.85 DPS) [vendor] |
| waist | Devout Belt (16696) | Blackrock Spire: Blackhand Summoner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ban'thok Sash (11662, +0.00 DPS) [dungeon]; Clutch of Andros (13956, +0.00 DPS) [dungeon]; Magician's Cord (272393, -11.35 DPS, sim-verified) [vendor] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 60.8 spell_power points (22.77 DPS) | yes | Marshal's Silk Leggings (231605, +0.00 DPS) [pvp]; Knight-Captain's Silk Legguards (227109, -2.74 DPS) [pvp]; Spiritshroud Leggings (12965, -5.34 DPS) [dungeon] |
| feet | Devout Sandals (16691) | Stratholme: Maleki the Pallid [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragonrider Boots (18102, +0.00 DPS) [dungeon]; Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Kayser's Boots of Precision (22231, -15.12 DPS, sim-verified) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Seal of Rivendare (13345, -3.62 DPS) [dungeon]; Maiden's Circle (13001, -4.12 DPS) [world_drop]; Naglering (11669, -13.22 DPS, sim-verified) [dungeon] |
| finger2 | Band of the Damned (276073) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.90 DPS) [world_drop]; Songstone of Ironforge (12543, -1.73 DPS) [quest]; Seal of Rivendare (13345, -3.99 DPS, sim-verified) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Second Wind (11819, -6.55 DPS, sim-verified) [dungeon] |
| trinket2 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (+5.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Second Wind (11819, -5.30 DPS, sim-verified) [dungeon] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Elemental Mage Staff (944, +0.00 DPS) [world_drop]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Ironbark Staff (20069, -7.52 DPS, sim-verified) [rep] |
| off_hand | Tome of Fiery Arcana (19311) | Stormpike Guard [rep] | 31.4 spell_power points (11.75 DPS) | yes | Grand Marshal's Tome of Power (234589, +0.00 DPS) [pvp]; Grand Marshal's Tome of Restoration (234590, +0.00 DPS) [pvp]; Therazane's Touch (19315, -0.89 DPS) [rep] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, +0.00 DPS) [dungeon]; Brilliant Wand (249385, -0.96 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -2.05 DPS) [dungeon] |

**New at 60:** head: Devout Crown; neck: Jeweled Amulet of Cainwyn; shoulder: Devout Mantle; back: Arcanoweave Cloak; chest: Robe of the Archmage; wrist: Devout Bracers; hands: Sorcerer's Gloves; waist: Devout Belt; legs: Sentinel's Silk Leggings; feet: Devout Sandals; finger1: Channeler's Ring; finger2: Band of the Damned; trinket1: Burst of Knowledge; trinket2: Eye of the Beast; off_hand: Tome of Fiery Arcana; ranged: Bonecreeper Stylus

No-known-source sample (15 of 1498, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (human, 050105200100000000-55500201230133031-003000000000000000)

Set DPS (verified): 818.7. Weights run: 4.0s. Verify run: 26.7s. 1498 eligible items had no known source.

Race sweep: gnome 820.5 ± 0.8, human 818.7 ± 0.8, high-order-skyborne 799.2 ± 0.8 (dps); gnome beats the guide race human by 1.8 (0.22%) ± 1.2, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.458 ± 0.046, crit=0.813 ± 0.056 per rating point (14 rating = 1%, 11.388 per %), hit=1.641 ± 0.112 per rating point (10 rating = 1%, 16.412 per %), spell_haste=-5.778 ± 1.338, spell_penetration=not significant (0.000 ± 0.000), fire_power=0.864 ± 0.002, spirit=not significant (0.325 ± 0.230), mp5=not significant (0.085 ± 0.374)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 53.6 spell_power points (31.71 DPS) | yes | Field Marshal's Coronet (231604, +0.00 DPS) [pvp]; Eye of Flame (3075, -5.11 DPS) [world_drop]; Sorcerer's Crown (226935, -5.79 DPS) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 29.1 spell_power points (17.19 DPS) | yes | Star of Mystaria (12103, -1.34 DPS) [dungeon]; Lady Maye's Pendant (14558, -5.54 DPS) [world_drop]; Arcane Crystal Pendant (20037, -6.11 DPS) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 34.3 spell_power points (20.30 DPS) | yes | Field Marshal's Silk Spaulders (231602, -0.50 DPS) [pvp]; Lieutenant Commander's Silk Mantle (227102, -0.96 DPS) [pvp]; Shroud of the Nathrezim (18720, -3.56 DPS) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -8.42 DPS) [world]; Shroud of the Exile (15421, -10.18 DPS) [quest]; Spritecaster Cape (11623, -10.27 DPS) [dungeon] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Vestments (231603, -1.63 DPS) [pvp]; Robes of Dark Summons (280057, -3.75 DPS) [dungeon]; Knight-Captain's Silk Tunic (227108, -8.92 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 27.9 spell_power points (16.51 DPS) | yes | Netherflame Cuffs (254065, -7.02 DPS) [crafted]; Runecloth Cuffs (254123, -7.31 DPS) [crafted]; Manacle Cuffs (11962, -8.32 DPS) [quest] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 38.1 spell_power points (22.51 DPS) | yes | Sorcerer's Gauntlets (226930, -0.19 DPS) [quest]; Gloves of Spell Mastery (14146, -1.01 DPS) [crafted]; Marshal's Silk Gloves (16440, -2.34 DPS) [vendor] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 33.0 spell_power points (19.50 DPS) | yes | Magician's Cord (272393, -1.77 DPS) [vendor]; Highlander's Cloth Girdle (20047, -2.87 DPS) [rep]; Clutch of Andros (13956, -4.66 DPS) [dungeon] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 59.4 spell_power points (35.09 DPS) | yes | Marshal's Silk Leggings (231605, -3.29 DPS) [pvp]; Knight-Captain's Silk Legguards (227109, -10.38 DPS) [pvp]; Skyshroud Leggings (13170, -14.10 DPS) [dungeon] |
| feet | Kayser's Boots of Precision (22231) | Blackrock Spire: War Master Voone [dungeon] | 28.7 spell_power points (16.94 DPS) | yes | Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Sergeant Major's Dreadweave Boots (220891, -0.07 DPS) [vendor]; Fire Striders (13369, -1.16 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -2.38 DPS) [rep]; Maiden's Circle (13001, -5.12 DPS) [world_drop]; Don Mauricio's Band of Domination (22433, -5.58 DPS) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -0.95 DPS) [rep]; Maiden's Circle (13001, -3.70 DPS) [world_drop]; Don Mauricio's Band of Domination (22433, -4.15 DPS) [dungeon] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -1.91 DPS) [crafted]; Fire Ruby (20036, -3.49 DPS) [quest]; Zarla's Snack Pouch (276744, -4.14 DPS) [dungeon] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -0.97 DPS) [crafted]; Fire Ruby (20036, -2.55 DPS) [quest]; Zarla's Snack Pouch (276744, -3.20 DPS) [dungeon] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -1.97 DPS) [pvp]; Staff of Sorrow (280082, -7.88 DPS) [dungeon]; Elemental Mage Staff (944, -11.41 DPS) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, -0.64 DPS) [dungeon]; Brilliant Wand (249385, -0.67 DPS) [crafted]; Pyric Caduceus (11748, -0.73 DPS) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robe of the Archmage; wrist: Dryad's Wrist Bindings; hands: Sorcerer's Gloves; legs: Sentinel's Silk Leggings; feet: Kayser's Boots of Precision; finger1: Channeler's Ring; finger2: Rune Band of Wizardry; trinket1: Weakness Analyzer; trinket2: Smolderweb's Eye; main_hand: Ironbark Staff; ranged: Bonecreeper Stylus

No-known-source sample (15 of 1498, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 20 (undead, 000000000000000000-51400001000000000-000000000000000000)

Set DPS (verified): 40.3. Weights run: 2.6s. Verify run: 3.6s. 192 eligible items had no known source.

Race sweep: undead 40.3 ± 0.1, orc 39.2 ± 0.1, troll 39.0 ± 0.1 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.920 ± 0.016, crit=0.147 ± 0.007 per rating point (14 rating = 1%, 2.061 per %), hit=0.305 ± 0.016 per rating point (10 rating = 1%, 3.054 per %), spell_haste=not significant (0.734 ± 0.198), spell_penetration=not significant (0.000 ± 0.000), fire_power=1.000 ± 0.003, spirit=not significant (0.316 ± 0.086), mp5=1.108 ± 0.243

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Flame Circlet (253953) | Tailoring [crafted] | 11.0 spell_power points (1.54 DPS) | yes | Pristine Circlet (253949, -0.70 DPS) [crafted]; Shadow Goggles (4373, -1.26 DPS, sim-verified) [crafted]; Flying Tiger Goggles (4368, -1.36 DPS) [crafted] |
| neck | Roadwatcher's Confidence (281265) | Watching the Roads [quest] | 0.9 spell_power points (0.13 DPS) | yes | Scholarly Pendant (277203, -0.04 DPS) [quest] |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 13.3 spell_power points (1.86 DPS) | yes | Reinforced Woolen Shoulders (4315, -0.69 DPS, sim-verified) [crafted]; Double-Stitched Woolen Shoulders (4314, -1.30 DPS) [crafted]; Slime-encrusted Pads (6461, -1.39 DPS) [dungeon] |
| back | Heavy Woolen Cloak (4311) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sanguine Cape (14376, -0.22 DPS) [world_drop]; Battle Healer's Cloak (20427, -0.23 DPS) [rep]; Pearl-clasped Cloak (5542, -0.32 DPS, sim-verified) [crafted] |
| chest | Filigreed Flame Gown (253905) | Tailoring [crafted] | 14.5 spell_power points (2.04 DPS) | yes | Filigreed Pristine Gown (253901, -0.59 DPS, sim-verified) [crafted]; Gray Woolen Robe (2585, -0.83 DPS) [crafted]; Scholarly Robes (2034, -1.09 DPS) [dungeon] |
| wrist | Mindthrust Bracers (1974) | Shadowfang Keep [dungeon] | 7.9 spell_power points (1.11 DPS) | yes | Tabitha's Cuffs (251486, -0.69 DPS) [quest]; Owlbeard Bracers (16981, -0.71 DPS) [quest]; Bright Bracers (3647, -0.83 DPS, sim-verified) [world_drop] |
| hands | Flame Gloves (253917) | Tailoring [crafted] | 9.8 spell_power points (1.37 DPS) | yes | Serpent Gloves (5970, -0.39 DPS) [dungeon]; Pristine Gloves (253913, -0.42 DPS) [crafted]; Phoenix Gloves (4331, -0.43 DPS, sim-verified) [crafted] |
| waist | Flame Sash (253929) | Tailoring [crafted] | 10.7 spell_power points (1.49 DPS) | yes | Pristine Sash (253925, -0.44 DPS, sim-verified) [crafted]; Keller's Girdle (2911, -0.46 DPS) [world_drop]; Novice Arcanist's Sash (253885, -0.55 DPS) [crafted] |
| legs | Filigreed Flame Leggings (253941) | Tailoring [crafted] | 17.8 spell_power points (2.49 DPS) | yes | Filigreed Pristine Leggings (253937, -0.70 DPS) [crafted]; Phoenix Pants (4317, -0.94 DPS, sim-verified) [crafted]; Darkweave Breeches (12987, -1.32 DPS) [world_drop] |
| feet | Spidersilk Boots (4320) | Tailoring [crafted] | 10.7 spell_power points (1.49 DPS) | yes | Flame Boots (253893, -0.22 DPS, sim-verified) [crafted]; Pristine Boots (253889, -0.69 DPS) [crafted]; Red Woolen Boots (4313, -0.71 DPS) [crafted] |
| finger1 | Advisor's Ring (20426) | Warsong Outriders [rep] | 7.2 spell_power points (1.01 DPS) | yes | Loop of Sacrifice (281673, -0.37 DPS) [quest]; Volcanic Rock Ring (12053, -0.62 DPS) [world_drop]; Band of Purification (12996, -0.74 DPS) [world_drop] |
| finger2 | Lavishly Jeweled Ring (1156) | The Deadmines: Gilnid [dungeon] | 5.5 spell_power points (0.77 DPS) | yes | Loop of Sacrifice (281673, -0.13 DPS) [quest]; Volcanic Rock Ring (12053, -0.39 DPS) [world_drop]; Band of Purification (12996, -0.51 DPS) [world_drop] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Evocator's Blade (2567) | Blackfathom Deeps [dungeon] | sim-verified (+0.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Staff of the Blessed Seer (2271, -0.04 DPS) [dungeon]; Gnarled Necromancer's Staff (251534, -0.32 DPS) [quest]; Crescent Staff (6505, -0.43 DPS, sim-verified) [quest] |
| off_hand | Antipodean Rod (2879) | World drop [world_drop] | 6.0 spell_power points (0.84 DPS) | yes | Seer's Fine Stein (7608, -0.41 DPS) [world_drop]; Spellbinder Orb (15926, -0.45 DPS) [dungeon]; Tork Wrench (11855, -0.58 DPS) [quest] |
| ranged | Cookie's Stirring Rod (5198) | The Deadmines: Cookie [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skycaller (12984, -0.30 DPS, sim-verified) [world_drop]; Sizzle Stick (8071, -1.44 DPS) [quest]; Greater Magic Wand (11288, -1.50 DPS) [crafted] |

**New at 20:** head: Flame Circlet; neck: Roadwatcher's Confidence; shoulder: Magician's Mantle; back: Heavy Woolen Cloak; chest: Filigreed Flame Gown; wrist: Mindthrust Bracers; hands: Flame Gloves; waist: Flame Sash; legs: Filigreed Flame Leggings; feet: Spidersilk Boots; finger1: Advisor's Ring; finger2: Lavishly Jeweled Ring; main_hand: Evocator's Blade; off_hand: Antipodean Rod; ranged: Cookie's Stirring Rod

No-known-source sample (15 of 192, see the JSON for more): 1189 Overseer's Ring; 1832 Lucky Trousers; 2664 Spinner Fang; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 6478 Rat Stompers; 8350 The 1 Ring; 14389 Durability Shoulderpads; 15401 Welldrip Gloves; 18859 Insignia of the Alliance; 20425 Advisor's Gnarled Staff; 20430 Legionnaire's Sword; 20441 Scout's Blade; 23173 Abomination Skin Leggings

### Band 30 (undead, 000000000000000000-54500001230100000-000000000000000000)

Set DPS (verified): 80.2. Weights run: 3.0s. Verify run: 5.2s. 318 eligible items had no known source.

Race sweep: undead 80.2 ± 0.1, orc 78.5 ± 0.1, troll 77.4 ± 0.1 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.857 ± 0.015, crit=0.220 ± 0.012 per rating point (14 rating = 1%, 3.082 per %), hit=0.388 ± 0.021 per rating point (10 rating = 1%, 3.883 per %), spell_haste=0.444 ± 0.108, spell_penetration=not significant (0.000 ± 0.000), fire_power=1.000 ± 0.003, spirit=not significant (0.011 ± 0.096), mp5=not significant (0.342 ± 0.169)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Filigreed Flame Circlet (253979) | Tailoring [crafted] | sim-verified (+0.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Enchanter's Cowl (4322, -0.71 DPS, sim-verified) [crafted]; Holy Shroud (2721, -0.72 DPS) [world_drop]; Flame Circlet (253953, -0.74 DPS) [crafted] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 5.1 spell_power points (1.27 DPS) | yes | Darkspear Warding Pendant (272075, -0.21 DPS) [vendor]; Kaleidoscope Chain (13084, -0.41 DPS) [world_drop]; Crystal Starfire Medallion (5003, -0.41 DPS) [world_drop] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 16.7 spell_power points (4.12 DPS) | yes | Death Speaker Mantle (6685, -0.80 DPS, sim-verified) [dungeon]; Magician's Mantle (12998, -0.99 DPS) [world_drop]; Invoker's Mantle (215365, -1.34 DPS) [crafted] |
| back | Darkspear Raider's Cloak (272078) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Windsong Drape (15468, -0.45 DPS) [quest]; Hillman's Cloak (3719, -0.47 DPS) [crafted]; Resilient Cape (14400, -0.93 DPS, sim-verified) [world_drop] |
| chest | Beguiler Robes (7728) | Scarlet Monastery [dungeon] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Flame Gown (253965, -0.08 DPS) [crafted]; Mechbuilder's Overalls (9508, -0.27 DPS) [dungeon]; Green Silk Armor (7065, -0.84 DPS, sim-verified) [crafted] |
| wrist | Phoenix Bindings (210781) | Tailoring [crafted] | 13.0 spell_power points (3.21 DPS) | yes | Spidertank Oilrag (9448, -0.61 DPS, sim-verified) [dungeon]; Glowing Magical Bracelets (13106, -1.52 DPS) [world_drop]; Mindthrust Bracers (1974, -1.90 DPS) [dungeon] |
| hands | Jutebraid Gloves (10654) | Horde Presence [quest] | 10.3 spell_power points (2.54 DPS) | yes | Flame Gloves (253917, -0.18 DPS) [crafted]; Phoenix Gloves (4331, -0.32 DPS) [crafted]; Truefaith Gloves (7049, -0.67 DPS) [crafted] |
| waist | Defiler's Cloth Girdle (20164) | The Defilers [rep] | 13.6 spell_power points (3.35 DPS) | yes | Belt of Arugal (6392, -0.48 DPS) [dungeon]; Invoker's Cord (215366, -0.56 DPS) [crafted]; Crimson Silk Belt (7055, -1.30 DPS, sim-verified) [crafted] |
| legs | Flame Leggings (253991) | Tailoring [crafted] | 20.1 spell_power points (4.95 DPS) | yes | Filigreed Flame Leggings (253941, -1.35 DPS, sim-verified) [crafted]; Phoenix Pants (4317, -1.64 DPS) [crafted]; Pristine Leggings (253987, -1.73 DPS) [crafted] |
| feet | Fiery Slippers (254005) | Tailoring [crafted] | 19.0 spell_power points (4.70 DPS) | yes | Gilded Slippers (254001, -1.58 DPS, sim-verified) [crafted]; Acidic Walkers (9454, -1.76 DPS) [dungeon]; Spidersilk Boots (4320, -2.13 DPS) [crafted] |
| finger1 | Snake Hoop (6750) | Willix the Importer [quest] | 10.3 spell_power points (2.54 DPS) | yes | Advisor's Ring (19521, -0.64 DPS) [rep]; Ring of Power Regulation (273030, -0.80 DPS) [dungeon] |
| finger2 | Runemender's Seal (273031) | Arcane Anomaly [world] | 8.2 spell_power points (2.03 DPS) | yes | Advisor's Ring (19521, -0.13 DPS) [rep]; Ring of Power Regulation (273030, -0.29 DPS) [dungeon] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Swinetusk Shank (6691) | Razorfen Kraul: Agathelos the Raging [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hydrocane (9452, -1.00 DPS) [dungeon]; Tendonscraper Dagger (273053, -1.00 DPS) [world]; Glimmering Staff (249392, -4.70 DPS, sim-verified) [crafted] |
| off_hand | Rod of Molten Fire (2565) | World drop [world_drop] | 13.0 spell_power points (3.21 DPS) | yes | Orb of Mystic Insight (249394, -1.09 DPS, sim-verified) [crafted]; Witch's Finger (16887, -1.52 DPS) [quest]; Antipodean Rod (2879, -1.73 DPS) [world_drop] |
| ranged | Scorching Wand (5213) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Starfaller (13063, +0.00 DPS) [world_drop]; Greater Mystic Wand (217287, -0.22 DPS) [crafted]; Wand of Mana Concentration (273043, -0.96 DPS, sim-verified) [world] |

**New at 30:** head: Filigreed Flame Circlet; neck: Archmagister's Faceted Pendant; shoulder: Bloodmage Mantle; back: Darkspear Raider's Cloak; chest: Beguiler Robes; wrist: Phoenix Bindings; hands: Jutebraid Gloves; waist: Defiler's Cloth Girdle; legs: Flame Leggings; feet: Fiery Slippers; finger1: Snake Hoop; finger2: Runemender's Seal; main_hand: Swinetusk Shank; off_hand: Rod of Molten Fire; ranged: Scorching Wand

No-known-source sample (15 of 318, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5971 Feathered Cape; 6478 Rat Stompers; 8350 The 1 Ring; 9362 Brilliant Gold Ring

### Band 40 (undead, 000000000000000000-54500001230133031-000000000000000000)

Set DPS (verified): 161.6. Weights run: 3.2s. Verify run: 3.4s. 431 eligible items had no known source.

Race sweep: undead 161.6 ± 0.3, orc 159.7 ± 0.3, troll 158.0 ± 0.3 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.592 ± 0.018, crit=0.333 ± 0.020 per rating point (14 rating = 1%, 4.655 per %), hit=0.539 ± 0.034 per rating point (10 rating = 1%, 5.385 per %), spell_haste=0.657 ± 0.146, spell_penetration=not significant (0.000 ± 0.000), fire_power=1.000 ± 0.003, spirit=0.808 ± 0.182, mp5=1.305 ± 0.212

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Papal Fez (9431) | Uldaman [dungeon] | 25.3 spell_power points (9.07 DPS) | yes | Miner's Hat of the Deep (9429, -1.17 DPS) [dungeon]; Spellpower Goggles Xtreme (10502, -1.55 DPS) [crafted]; Whitemane's Chapeau (7720, -2.09 DPS, sim-verified) [dungeon] |
| neck | Triune Amulet (7722) | Scarlet Monastery: High Inquisitor Whitemane [dungeon] | 13.7 spell_power points (4.89 DPS) | yes | Glowing Eye of Mordresh (10769, -0.69 DPS) [dungeon]; Necklace of Calisea (1714, -1.38 DPS) [dungeon]; Prodigious Shadowshard Pendant (17773, -1.67 DPS) [quest] |
| shoulder | Mantle of Doan (7712) | Scarlet Monastery: Arcanist Doan [dungeon] | 17.0 spell_power points (6.09 DPS) | yes | Inquisitor's Shawl (19507, -0.83 DPS) [dungeon]; Green Silken Shoulders (7057, -0.90 DPS) [crafted]; Bloodmage Mantle (7684, -0.96 DPS) [dungeon] |
| back | Priestess Cloak (274613) | The Drowned City: Var'Taka [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cloak of Blight (6832, -1.45 DPS) [quest]; Battle Healer's Cloak (19528, -1.61 DPS) [rep]; Icy Cloak (4327, -2.06 DPS, sim-verified) [crafted] |
| chest | Dreamweave Vest (10021) | Tailoring [crafted] | 34.6 spell_power points (12.40 DPS) | yes | Robe of the Magi (1716, -1.81 DPS) [world_drop]; Robe of Power (7054, -2.53 DPS) [crafted]; Cindercloth Robe (10042, -2.73 DPS) [crafted] |
| wrist | Phoenix Bindings (210781) | Tailoring [crafted] | 13.0 spell_power points (4.66 DPS) | yes | Spidertank Oilrag (9448, -1.47 DPS, sim-verified) [dungeon]; Radiant Silver Bracers (4545, -1.53 DPS) [quest]; Earthen Silk Cuffs (254019, -1.78 DPS) [crafted] |
| hands | Dreamweave Gloves (10019) | Tailoring [crafted] | 26.0 spell_power points (9.32 DPS) | yes | Fiery Handwraps (254025, -2.61 DPS, sim-verified) [crafted]; Crimson Silk Gloves (7064, -3.03 DPS) [crafted]; Red Mageweave Gloves (10018, -3.26 DPS) [crafted] |
| waist | Fiery Cord (254041) | Tailoring [crafted] | 23.6 spell_power points (8.44 DPS) | yes | Gilded Cord (254037, -2.15 DPS) [crafted]; Defiler's Cloth Girdle (20166, -2.58 DPS) [rep]; Scorching Sash (4117, -3.18 DPS, sim-verified) [quest] |
| legs | Flame Leggings (253991) | Tailoring [crafted] | 22.2 spell_power points (7.94 DPS) | yes | Red Mageweave Pants (10009, -0.39 DPS) [crafted]; Black Mageweave Leggings (9999, -1.03 DPS) [crafted]; Stoneweaver Leggings (9407, -2.32 DPS, sim-verified) [dungeon] |
| feet | Fiery Slippers (254005) | Tailoring [crafted] | 20.4 spell_power points (7.30 DPS) | yes | Thoughtcast Boots (10578, -1.75 DPS) [dungeon]; Gilded Slippers (254001, -2.15 DPS) [crafted]; Furen's Boots (13100, -4.32 DPS, sim-verified) [world_drop] |
| finger1 | Flamestarter's Signet (286651) | The Drowned City: "Pyromancer" Braxton [dungeon] | 14.9 spell_power points (5.34 DPS) | yes | Advisor's Ring (19520, -0.72 DPS) [rep]; Runemender's Seal (273031, -1.26 DPS) [world]; Band of Bossman (286428, -1.39 DPS) [dungeon] |
| finger2 | Philanthropist's Ring (281635) | Greater Friend of the Library [quest] | 13.0 spell_power points (4.64 DPS) | yes | Advisor's Ring (19520, -0.02 DPS) [rep]; Runemender's Seal (273031, -0.56 DPS) [world]; Band of Bossman (286428, -0.69 DPS) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+3.1 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Darkspear Voodoo Seal (272059) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodspine Staff (274606, -10.57 DPS, sim-verified) [dungeon]; Illusionary Rod (7713, -10.79 DPS) [dungeon]; Shadowlight Athame (274998, -11.83 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Ragefire Wand (7513) | Mage's Wand [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jaina's Firestarter (13064, -1.53 DPS) [world_drop]; Twisted Nether Wand (249144, -1.98 DPS) [crafted]; Plaguerot Sprig (10766, -2.11 DPS, sim-verified) [dungeon] |

**New at 40:** head: Papal Fez; neck: Triune Amulet; shoulder: Mantle of Doan; back: Priestess Cloak; chest: Dreamweave Vest; hands: Dreamweave Gloves; waist: Fiery Cord; finger1: Flamestarter's Signet; finger2: Philanthropist's Ring; trinket1: Ankh of Life; trinket2: Darkspear Voodoo Seal; main_hand: Staff of Jordan; ranged: Ragefire Wand

No-known-source sample (15 of 431, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring; 5010 Inscribed Gold Ring; 5742 Gemstone Dagger

### Band 50 (undead, 230002000000000000-54500001230133031-003000000000000000)

Set DPS (verified): 257.4. Weights run: 3.3s. Verify run: 6.0s. 561 eligible items had no known source.

Race sweep: undead 257.4 ± 0.4, orc 254.3 ± 0.4, troll 251.4 ± 0.4 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.661 ± 0.028, crit=0.300 ± 0.025 per rating point (14 rating = 1%, 4.198 per %), hit=0.512 ± 0.039 per rating point (10 rating = 1%, 5.124 per %), spell_haste=not significant (0.758 ± 0.259), spell_penetration=not significant (0.000 ± 0.000), fire_power=1.000 ± 0.003, spirit=not significant (0.901 ± 0.285), mp5=not significant (0.950 ± 0.327)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Eye of Flame (3075) | World drop [world_drop] | 58.6 spell_power points (14.48 DPS) | yes | Strongly Scented Hood (275010, -6.10 DPS) [dungeon]; Red Mageweave Headband (10033, -6.52 DPS) [crafted]; Dreamweave Circlet (10041, -6.69 DPS, sim-verified) [crafted] |
| neck | Arcane Crystal Pendant (20037) | Destroy Morphaz [quest] | 20.0 spell_power points (4.93 DPS) | yes | Triune Amulet (7722, -1.40 DPS) [dungeon]; Lei of Lilies (1315, -1.60 DPS) [world_drop]; Mindburst Medallion (11196, -2.66 DPS, sim-verified) [quest] |
| shoulder | Kentic Amice (11624) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | 28.0 spell_power points (6.92 DPS) | yes | Netherflame Shoulders (254053, -0.08 DPS) [crafted]; Rotgrip Mantle (17732, -0.77 DPS) [dungeon]; Flameseer Mantle (11310, -1.23 DPS) [dungeon] |
| back | Spritecaster Cape (11623) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cindercloth Cloak (14044, -1.26 DPS) [crafted]; Deep Woodlands Cloak (19121, -1.34 DPS) [quest]; Featherskin Cape (10843, -1.69 DPS) [world] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 44.6 spell_power points (11.02 DPS) | yes | Ghostweave Vest (14141, -2.47 DPS) [crafted]; Dreamweave Vest (10021, -2.49 DPS, sim-verified) [crafted]; Cindercloth Vest (14042, -2.65 DPS) [crafted] |
| wrist | Netherflame Cuffs (254065) | Tailoring [crafted] | 22.1 spell_power points (5.47 DPS) | yes | Aristocratic Cuffs (12546, -2.03 DPS) [dungeon]; Bloodband Bracers (11469, -2.09 DPS) [quest]; Nethergeld Cuffs (254061, -2.23 DPS, sim-verified) [crafted] |
| hands | Fiery Gloves (254099) | Tailoring [crafted] | 32.8 spell_power points (8.11 DPS) | yes | Cindercloth Gloves (14043, -1.46 DPS) [crafted]; Runecloth Gloves (13863, -1.67 DPS) [crafted]; Dreamweave Gloves (10019, -3.18 DPS, sim-verified) [crafted] |
| waist | Fiery Waistcord (254085) | Tailoring [crafted] | 25.0 spell_power points (6.16 DPS) | yes | Fiery Cord (254041, -0.06 DPS) [crafted]; Ghostweave Cord (254073, -0.26 DPS) [crafted]; Ban'thok Sash (11662, -0.30 DPS) [dungeon] |
| legs | Senior Designer's Pantaloons (11841) | Blackrock Depths: General Angerforge [dungeon] | 32.8 spell_power points (8.11 DPS) | yes | Cindercloth Leggings (12256, -0.08 DPS) [vendor]; Kilt of the Atal'ai Prophet (10807, -0.43 DPS) [dungeon]; Spellshock Leggings (9484, -0.80 DPS) [dungeon] |
| feet | Fiery Sandals (254111) | Tailoring [crafted] | 26.0 spell_power points (6.41 DPS) | yes | Fiery Slippers (254005, -1.17 DPS) [crafted]; Cindercloth Boots (10044, -1.22 DPS) [crafted]; Mistwalker Boots (10629, -4.91 DPS, sim-verified) [dungeon] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 22.1 spell_power points (5.46 DPS) | yes | Advisor's Ring (19519, -1.56 DPS) [rep]; Flamestarter's Signet (286651, -1.61 DPS) [dungeon]; Eye of Adaegus (5266, -1.81 DPS) [world_drop] |
| finger2 | Cyclopean Band (11824) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 17.2 spell_power points (4.26 DPS) | yes | Advisor's Ring (19519, -0.35 DPS) [rep]; Flamestarter's Signet (286651, -0.40 DPS) [dungeon]; Eye of Adaegus (5266, -0.61 DPS) [world_drop] |
| trinket1 | Fire Ruby (20036) | Destroy Morphaz [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, -0.79 DPS) [world_drop]; Evonice's Landin' Pilla (18951, -1.23 DPS) [quest]; Uther's Strength (11302, -1.98 DPS) [world_drop] |
| trinket2 | Zarla's Snack Pouch (276744) | Alcaz Prison: Blazeroar [dungeon] | sim-verified (+0.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Evonice's Landin' Pilla (18951, -0.49 DPS) [quest]; Ankh of Life (1713, -0.92 DPS, sim-verified) [world_drop]; Uther's Strength (11302, -1.24 DPS) [world_drop] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, +0.00 DPS) [world_drop]; Spire of Hakkar (10844, +0.00 DPS) [world]; Staff of Jordan (873, -7.34 DPS, sim-verified) [world_drop] |
| off_hand | Truesilver Conduit (249455) | Enchanting [crafted] | 15.3 spell_power points (3.78 DPS) | yes | Enthralled Sphere (11625, -0.16 DPS) [dungeon]; Flask of Forest Mojo (19115, -0.25 DPS) [quest]; Celestial Orb (7515, -0.85 DPS, sim-verified) [quest] |
| ranged | Pyric Caduceus (11748) | Blackrock Depths: Pyromancer Loregrain [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Noxious Shooter (17745, -3.42 DPS) [dungeon]; Lesser Eternal Wand (249232, -4.00 DPS) [crafted]; Tidesong Wand (276735, -5.26 DPS, sim-verified) [dungeon] |

**New at 50:** head: Eye of Flame; neck: Arcane Crystal Pendant; shoulder: Kentic Amice; back: Spritecaster Cape; chest: Embrace of the Wind Serpent; wrist: Netherflame Cuffs; hands: Fiery Gloves; waist: Fiery Waistcord; legs: Senior Designer's Pantaloons; feet: Fiery Sandals; finger1: Brainlash; finger2: Cyclopean Band; trinket1: Fire Ruby; trinket2: Zarla's Snack Pouch; main_hand: Blade of Eternal Darkness; off_hand: Truesilver Conduit; ranged: Pyric Caduceus

No-known-source sample (15 of 561, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

### Band 60 (undead, 230105200100000000-55500201230133031-003000000000000000)

Set DPS (verified): 398.0. Weights run: 3.7s. Verify run: 30.8s. 1492 eligible items had no known source.

Race sweep: undead 398.0 ± 0.7, orc 393.3 ± 0.7, troll 390.6 ± 0.7 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=1.354 ± 0.054, crit=0.545 ± 0.046 per rating point (14 rating = 1%, 7.628 per %), hit=1.274 ± 0.094 per rating point (10 rating = 1%, 12.736 per %), spell_haste=not significant (3.347 ± 1.141), spell_penetration=not significant (0.000 ± 0.000), fire_power=0.848 ± 0.002, spirit=not significant (0.368 ± 0.406), mp5=not significant (0.977 ± 0.578)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sorcerer's Crown (226935, +0.00 DPS) [quest]; Champion's Silk Cowl (227105, +0.00 DPS) [pvp]; Warlord's Silk Cowl (231601, +0.00 DPS) [pvp] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lady Maye's Pendant (14558, +0.00 DPS) [world_drop]; Nacreous Shell Necklace (22403, -0.55 DPS) [dungeon]; Beads of Ogre Mojo (22149, -1.80 DPS) [quest] |
| shoulder | Devout Mantle (16695) | Blackrock Spire: Solakar Flamewreath [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Soulstealer Mantle (13374, +0.00 DPS) [dungeon]; Warlord's Silk Amice (231594, +0.00 DPS) [pvp]; Darkspear Shoulderpads (272103, +0.00 DPS) [vendor] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -4.29 DPS) [quest]; Royal Tribunal Cloak (13376, -4.83 DPS) [dungeon]; Crystalline Threaded Cape (20697, -5.30 DPS) [world] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Silk Raiment (231596, +0.00 DPS) [pvp]; Sorcerer's Robes (226932, -3.74 DPS) [quest]; Legionnaire's Silk Tunic (227106, -3.89 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Silk Cuffs (16538, -2.25 DPS) [pvp]; Manacle Cuffs (11962, -3.03 DPS) [quest]; Funeral Cuffs (12626, -3.91 DPS) [dungeon] |
| hands | Devout Gloves (16692) | Stratholme: Archivist Galford [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Silk Handguards (16540, +0.00 DPS) [vendor]; Sorcerer's Gauntlets (226930, +0.00 DPS) [quest]; Sorcerer's Gloves (226942, +0.00 DPS) [quest] |
| waist | Devout Belt (16696) | Blackrock Spire: Blackhand Summoner [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ban'thok Sash (11662, +0.00 DPS) [dungeon]; Clutch of Andros (13956, +0.00 DPS) [dungeon]; Magician's Cord (272393, +0.00 DPS) [vendor] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Outrider's Silk Leggings (22747, +0.00 DPS) [rep]; Legionnaire's Silk Legguards (227107, +0.00 DPS) [pvp]; General's Silk Trousers (231595, +0.00 DPS) [pvp] |
| feet | Devout Sandals (16691) | Stratholme: Maleki the Pallid [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dragonrider Boots (18102, +0.00 DPS) [dungeon]; Kayser's Boots of Precision (22231, +0.00 DPS) [dungeon]; General's Silk Boots (231597, +0.00 DPS) [pvp] |
| finger1 | The Postmaster's Seal (13392) | Stratholme: Postmaster Malown [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, +0.00 DPS) [world_drop]; Seal of Rivendare (13345, +0.00 DPS) [dungeon]; Band of the Damned (276073, +0.00 DPS) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -3.22 DPS) [dungeon]; Seal of Rivendare (13345, -3.62 DPS) [dungeon]; Maiden's Circle (13001, -4.12 DPS) [world_drop] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Fire Ruby (20036, +0.00 DPS) [quest]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, -1.97 DPS) [dungeon]; Fire Ruby (20036, -2.30 DPS) [quest]; Frozen Heart of the Mountain (249469, -2.45 DPS) [crafted] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Elemental Mage Staff (944, +0.00 DPS) [world_drop]; Ironbark Staff (20220, +0.00 DPS) [rep]; High Warlord's War Staff (234549, +0.00 DPS) [pvp] |
| off_hand | Tome of Fiery Arcana (19311) | Frostwolf Clan [rep] | 31.4 spell_power points (11.75 DPS) | yes | High Warlord's Tome of Destruction (234563, +0.00 DPS) [pvp]; High Warlord's Tome of Mending (234564, +0.00 DPS) [pvp]; Therazane's Touch (19315, -0.89 DPS) [rep] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, +0.00 DPS) [dungeon]; Brilliant Wand (249385, -0.94 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -2.06 DPS) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Jeweled Amulet of Cainwyn; shoulder: Devout Mantle; back: Arcanoweave Cloak; chest: Robe of the Archmage; wrist: Dryad's Wrist Bindings; hands: Devout Gloves; waist: Devout Belt; legs: Devout Skirt; feet: Devout Sandals; finger1: The Postmaster's Seal; finger2: Channeler's Ring; trinket1: Burst of Knowledge; trinket2: Weakness Analyzer; main_hand: Sageblade; off_hand: Tome of Fiery Arcana; ranged: Bonecreeper Stylus

No-known-source sample (15 of 1492, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

### Band 60, raid preset (undead, 050105200100000000-55500201230133031-003000000000000000)

Set DPS (verified): 806.2. Weights run: 4.0s. Verify run: 25.7s. 1492 eligible items had no known source.

Race sweep: undead 806.2 ± 0.8, orc 802.3 ± 0.8, troll 796.1 ± 0.8 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.458 ± 0.046, crit=0.813 ± 0.056 per rating point (14 rating = 1%, 11.388 per %), hit=1.641 ± 0.112 per rating point (10 rating = 1%, 16.412 per %), spell_haste=-5.778 ± 1.338, spell_penetration=not significant (0.000 ± 0.000), fire_power=0.864 ± 0.002, spirit=not significant (0.325 ± 0.230), mp5=not significant (0.085 ± 0.374)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 53.6 spell_power points (31.71 DPS) | yes | Warlord's Silk Cowl (231601, +0.00 DPS) [pvp]; Eye of Flame (3075, -4.97 DPS, sim-verified) [world_drop]; Sorcerer's Crown (226935, -5.79 DPS) [quest] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 29.1 spell_power points (17.19 DPS) | yes | Star of Mystaria (12103, -1.34 DPS) [dungeon]; Lady Maye's Pendant (14558, -5.54 DPS) [world_drop]; Arcane Crystal Pendant (20037, -6.11 DPS) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 34.3 spell_power points (20.30 DPS) | yes | Warlord's Silk Amice (231594, -0.50 DPS) [pvp]; Champion's Silk Mantle (227104, -0.96 DPS) [pvp]; Shroud of the Nathrezim (18720, -4.15 DPS, sim-verified) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -10.18 DPS) [quest]; Spritecaster Cape (11623, -10.27 DPS) [dungeon]; Crystalline Threaded Cape (20697, -12.27 DPS, sim-verified) [world] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Silk Raiment (231596, -1.63 DPS) [pvp]; Legionnaire's Silk Tunic (227106, -8.92 DPS) [pvp]; Robes of Dark Summons (280057, -16.76 DPS, sim-verified) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 27.9 spell_power points (16.51 DPS) | yes | Netherflame Cuffs (254065, -7.02 DPS) [crafted]; Runecloth Cuffs (254123, -7.31 DPS) [crafted]; Manacle Cuffs (11962, -8.32 DPS) [quest] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 38.1 spell_power points (22.51 DPS) | yes | Sorcerer's Gauntlets (226930, -0.19 DPS) [quest]; Gloves of Spell Mastery (14146, -1.01 DPS) [crafted]; General's Silk Handguards (16540, -2.34 DPS) [vendor] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 33.0 spell_power points (19.50 DPS) | yes | Magician's Cord (272393, -1.77 DPS) [vendor]; Defiler's Cloth Girdle (20163, -2.87 DPS) [rep]; Clutch of Andros (13956, -4.66 DPS) [dungeon] |
| legs | Outrider's Silk Leggings (22747) | Warsong Outriders [rep] | 39.9 spell_power points (23.62 DPS) | yes | Legionnaire's Silk Legguards (227107, +0.00 DPS) [pvp]; General's Silk Trousers (231595, +0.00 DPS) [pvp]; Skyshroud Leggings (13170, -2.63 DPS) [dungeon] |
| feet | Kayser's Boots of Precision (22231) | Blackrock Spire: War Master Voone [dungeon] | 28.7 spell_power points (16.94 DPS) | yes | General's Silk Boots (231597, +0.00 DPS) [pvp]; First Sergeant's Dreadweave Boots (220909, -0.07 DPS) [vendor]; Fire Striders (13369, -1.16 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -2.38 DPS) [rep]; Maiden's Circle (13001, -5.12 DPS) [world_drop]; Naglering (11669, -21.00 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -0.95 DPS) [rep]; Maiden's Circle (13001, -3.70 DPS) [world_drop]; Don Mauricio's Band of Domination (22433, -4.15 DPS) [dungeon] |
| trinket1 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -0.97 DPS) [crafted]; Fire Ruby (20036, -2.55 DPS) [quest]; Rune of the Guard Captain (19120, -2.91 DPS) [quest] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, -1.91 DPS) [crafted]; Fire Ruby (20036, -3.54 DPS, sim-verified) [quest]; Rune of the Guard Captain (19120, -3.85 DPS) [quest] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -1.97 DPS) [pvp]; Elemental Mage Staff (944, -11.41 DPS) [world_drop]; Staff of Sorrow (280082, -18.93 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, -0.64 DPS) [dungeon]; Brilliant Wand (249385, -0.68 DPS) [crafted]; Pyric Caduceus (11748, -0.76 DPS) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robe of the Archmage; wrist: Dryad's Wrist Bindings; hands: Sorcerer's Gloves; waist: Ban'thok Sash; legs: Outrider's Silk Leggings; feet: Kayser's Boots of Precision; finger1: Channeler's Ring; finger2: Rune Band of Wizardry; trinket1: Smolderweb's Eye; trinket2: Weakness Analyzer; main_hand: Ironbark Staff; ranged: Bonecreeper Stylus

No-known-source sample (15 of 1492, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

