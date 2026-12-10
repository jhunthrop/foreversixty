# Leveling BiS: Frost

Prototype output of `sim/cmd/leveling-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 20 (gnome, 000000000000000000-00000000000000000-053200010000000000)

Set DPS (verified): 51.2. Weights run: 2.5s. Verify run: 2.2s. 198 eligible items had no known source.

Race sweep: gnome 51.2 ± 0.1, high-order-skyborne 49.8 ± 0.1, human 49.4 ± 0.1 (dps); the guide race gnome is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.982 ± 0.007, crit=0.104 ± 0.003 per rating point (14 rating = 1%, 1.458 per %), hit=0.256 ± 0.008 per rating point (10 rating = 1%, 2.564 per %), spell_haste=0.783 ± 0.086, spell_penetration=not significant (0.000 ± 0.000), frost_power=1.000 ± 0.002, spirit=not significant (0.023 ± 0.007), mp5=1.328 ± 0.104

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Silky Circlet (253951) | Tailoring [crafted] | 11.0 spell_power points (2.32 DPS) | yes | Pristine Circlet (253949, -1.14 DPS, sim-verified) [crafted]; Shadow Goggles (4373, -1.26 DPS) [crafted]; Flying Tiger Goggles (4368, -2.30 DPS) [crafted] |
| neck | Scholarly Pendant (277203) | Friend of the Library [quest] | 0.0 spell_power points (0.01 DPS) | yes | Tarnished Locket (279870, +0.00 DPS) [quest] |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 13.8 spell_power points (2.92 DPS) | yes | Reinforced Woolen Shoulders (4315, -1.25 DPS, sim-verified) [crafted]; Double-Stitched Woolen Shoulders (4314, -2.08 DPS) [crafted]; Slime-encrusted Pads (6461, -2.08 DPS) [dungeon] |
| back | Pearl-clasped Cloak (5542) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Heavy Woolen Cloak (4311, -0.18 DPS) [crafted]; Sanguine Cape (14376, -0.22 DPS) [world_drop]; Caretaker's Cape (20428, -0.40 DPS) [rep] |
| chest | Filigreed Silky Gown (253903) | Tailoring [crafted] | 14.0 spell_power points (2.95 DPS) | yes | Filigreed Pristine Gown (253901, -0.91 DPS, sim-verified) [crafted]; Gray Woolen Robe (2585, -1.07 DPS) [crafted]; Mystic's Wrap (14369, -1.50 DPS) [world_drop] |
| wrist | Mindthrust Bracers (1974) | Shadowfang Keep [dungeon] | 8.9 spell_power points (1.88 DPS) | yes | Bright Bracers (3647, -0.84 DPS, sim-verified) [world_drop]; Repurposed Hair Band (281256, -1.45 DPS) [quest]; Mystic's Bracelets (14366, -1.46 DPS) [world_drop] |
| hands | Silky Gloves (253915) | Tailoring [crafted] | 9.9 spell_power points (2.10 DPS) | yes | Pristine Gloves (253913, -0.63 DPS) [crafted]; Serpent Gloves (5970, -0.74 DPS, sim-verified) [dungeon]; Gnoll Casting Gloves (892, -0.83 DPS) [world] |
| waist | Silky Sash (253927) | Tailoring [crafted] | 10.9 spell_power points (2.31 DPS) | yes | Keller's Girdle (2911, -0.65 DPS) [world_drop]; Pristine Sash (253925, -0.68 DPS, sim-verified) [crafted]; Novice Arcanist's Sash (253885, -0.84 DPS) [crafted] |
| legs | Filigreed Silky Leggings (253939) | Tailoring [crafted] | 17.0 spell_power points (3.59 DPS) | yes | Filigreed Pristine Leggings (253937, -1.14 DPS, sim-verified) [crafted]; Darkweave Breeches (12987, -2.11 DPS) [world_drop]; Silk-threaded Trousers (1929, -2.11 DPS) [dungeon] |
| feet | Spidersilk Boots (4320) | Tailoring [crafted] | 10.9 spell_power points (2.31 DPS) | yes | Silky Boots (253891, -0.75 DPS, sim-verified) [crafted]; Pristine Boots (253889, -1.05 DPS) [crafted]; Red Woolen Boots (4313, -1.44 DPS) [crafted] |
| finger1 | Lorekeeper's Ring (20431) | Silverwing Sentinels [rep] | 7.7 spell_power points (1.62 DPS) | yes | Lavishly Jeweled Ring (1156, -0.37 DPS) [dungeon]; Volcanic Rock Ring (12053, -1.00 DPS) [world_drop]; Furlfeather Ring (286745, -1.41 DPS) [world] |
| finger2 | Minor Channeling Ring (1449) | WANTED: Chok'sul [quest] | 7.0 spell_power points (1.47 DPS) | yes | Lavishly Jeweled Ring (1156, -0.23 DPS) [dungeon]; Volcanic Rock Ring (12053, -0.85 DPS) [world_drop]; Furlfeather Ring (286745, -1.26 DPS) [world] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Evocator's Blade (2567) | Blackfathom Deeps [dungeon] | 30.1 spell_power points (6.35 DPS) | yes | Emberstone Staff (5201, -1.28 DPS) [dungeon]; Buzzer Blade (2169, -1.71 DPS) [dungeon]; Staff of the Blessed Seer (2271, -1.85 DPS, sim-verified) [dungeon] |
| off_hand | Antipodean Rod (2879) | World drop [world_drop] | 6.0 spell_power points (1.27 DPS) | yes | Mathystra Channeling Orb (281291, -0.23 DPS) [quest]; Tear of Grief (5611, -0.25 DPS) [quest]; Dwarven Tome (279898, -0.63 DPS) [quest] |
| ranged | Cookie's Stirring Rod (5198) | The Deadmines: Cookie [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skycaller (12984, -0.17 DPS) [world_drop]; Sizzle Stick (8071, -0.66 DPS) [quest]; Greater Magic Wand (11288, -0.69 DPS) [crafted] |

**New at 20:** head: Silky Circlet; neck: Scholarly Pendant; shoulder: Magician's Mantle; back: Pearl-clasped Cloak; chest: Filigreed Silky Gown; wrist: Mindthrust Bracers; hands: Silky Gloves; waist: Silky Sash; legs: Filigreed Silky Leggings; feet: Spidersilk Boots; finger1: Lorekeeper's Ring; finger2: Minor Channeling Ring; main_hand: Evocator's Blade; off_hand: Antipodean Rod; ranged: Cookie's Stirring Rod

No-known-source sample (15 of 198, see the JSON for more): 1189 Overseer's Ring; 2664 Spinner Fang; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 6478 Rat Stompers; 8350 The 1 Ring; 14145 Cursed Felblade; 14148 Crystalline Cuffs; 14149 Subterranean Cape; 14150 Robe of Evocation; 14151 Chanting Blade

### Band 30 (gnome, 000000000000000000-00000000000000000-053510030100200100)

Set DPS (verified): 88.9. Weights run: 2.5s. Verify run: 2.6s. 326 eligible items had no known source.

Race sweep: gnome 88.9 ± 0.1, high-order-skyborne 88.0 ± 0.1, human 87.3 ± 0.1 (dps); the guide race gnome is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.270 ± 0.008, crit=0.108 ± 0.004 per rating point (14 rating = 1%, 1.515 per %), hit=0.228 ± 0.009 per rating point (10 rating = 1%, 2.279 per %), spell_haste=1.125 ± 0.086, spell_penetration=not significant (0.000 ± 0.000), frost_power=1.000 ± 0.003, spirit=not significant (-0.045 ± 0.035), mp5=not significant (0.191 ± 0.064)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Filigreed Silky Circlet (253977) | Tailoring [crafted] | 14.0 spell_power points (3.02 DPS) | yes | Holy Shroud (2721, -0.65 DPS) [world_drop]; Silky Circlet (253951, -0.84 DPS, sim-verified) [crafted]; Azure Silk Hood (7048, -0.86 DPS) [crafted] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 1.6 spell_power points (0.35 DPS) | yes | Seal of the Expedition (271920, -0.06 DPS) [rep]; Crystal Starfire Medallion (5003, -0.12 DPS) [world_drop]; Kaleidoscope Chain (13084, -0.12 DPS) [world_drop] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 11.4 spell_power points (2.46 DPS) | yes | Death Speaker Mantle (6685, -0.65 DPS, sim-verified) [dungeon]; Invoker's Mantle (215365, -0.66 DPS) [crafted]; Magician's Mantle (12998, -0.86 DPS) [world_drop] |
| back | Azure Silk Cloak (7053) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hillman's Cloak (3719, -1.08 DPS) [crafted]; Heavy Woolen Cloak (4311, -1.29 DPS) [crafted]; Vine Pruner's Cloak (279835, -1.79 DPS, sim-verified) [quest] |
| chest | Silky Gown (253963) | Tailoring [crafted] | 14.9 spell_power points (3.21 DPS) | yes | Green Silk Armor (7065, -0.51 DPS) [crafted]; Beguiler Robes (7728, -0.57 DPS) [dungeon]; Tree Bark Jacket (1486, -1.50 DPS, sim-verified) [dungeon] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 9.6 spell_power points (2.06 DPS) | yes | Mindthrust Bracers (1974, -1.65 DPS) [dungeon]; Nightsky Wristbands (6407, -1.72 DPS) [world_drop]; Glowing Magical Bracelets (13106, -2.45 DPS, sim-verified) [world_drop] |
| hands | Azure Silk Gloves (4319) | Tailoring [crafted] | 10.0 spell_power points (2.16 DPS) | yes | Serpent Gloves (5970, -0.65 DPS) [dungeon]; Gnoll Casting Gloves (892, -0.86 DPS) [world]; Silky Gloves (253915, -0.90 DPS, sim-verified) [crafted] |
| waist | Highlander's Cloth Girdle (20099) | The League of Arathor [rep] | 11.8 spell_power points (2.55 DPS) | yes | Belt of Arugal (6392, -0.43 DPS) [dungeon]; Invoker's Cord (215366, -0.75 DPS) [crafted]; Silky Sash (253927, -0.80 DPS) [crafted] |
| legs | Silky Leggings (253989) | Tailoring [crafted] | 15.9 spell_power points (3.43 DPS) | yes | Gaze Dreamer Pants (6903, -0.84 DPS) [dungeon]; Azure Silk Pants (7046, -0.92 DPS) [crafted]; Filigreed Silky Leggings (253939, -1.09 DPS, sim-verified) [crafted] |
| feet | Frothing Slippers (254003) | Tailoring [crafted] | 14.9 spell_power points (3.21 DPS) | yes | Spidersilk Boots (4320, -1.47 DPS) [crafted]; Acidic Walkers (9454, -1.67 DPS) [dungeon]; Gilded Slippers (254001, -1.69 DPS, sim-verified) [crafted] |
| finger1 | Lorekeeper's Ring (19525) | Silverwing Sentinels [rep] | 7.4 spell_power points (1.59 DPS) | yes | Ring of Power Regulation (273030, -0.17 DPS) [dungeon]; Minor Channeling Ring (1449, -0.40 DPS) [quest]; Runemender's Seal (273031, -0.60 DPS) [world] |
| finger2 | Snake Hoop (6750) | Willix the Importer [quest] | 7.3 spell_power points (1.58 DPS) | yes | Ring of Power Regulation (273030, -0.17 DPS) [dungeon]; Minor Channeling Ring (1449, -0.39 DPS) [quest]; Runemender's Seal (273031, -0.59 DPS) [world] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Swinetusk Shank (6691) | Razorfen Kraul: Agathelos the Raging [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hydrocane (9452, -0.86 DPS) [dungeon]; Tendonscraper Dagger (273053, -0.86 DPS) [world]; Glimmering Staff (249392, -3.61 DPS, sim-verified) [crafted] |
| off_hand | Orb of Mystic Insight (249394) | Enchanting [crafted] | 8.6 spell_power points (1.86 DPS) | yes | Eye of Paleth (2943, -1.00 DPS) [quest]; Orb of Souls (249395, -1.00 DPS) [crafted]; Antipodean Rod (2879, -1.34 DPS, sim-verified) [world_drop] |
| ranged | Thunderwood (13062) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Greater Mystic Wand (217287, -0.04 DPS) [crafted]; Wand of Eventide (5214, -0.34 DPS) [world_drop]; Starfaller (13063, -0.54 DPS) [world_drop] |

**New at 30:** head: Filigreed Silky Circlet; neck: Archmagister's Faceted Pendant; shoulder: Bloodmage Mantle; back: Azure Silk Cloak; chest: Silky Gown; wrist: Spidertank Oilrag; hands: Azure Silk Gloves; waist: Highlander's Cloth Girdle; legs: Silky Leggings; feet: Frothing Slippers; finger1: Lorekeeper's Ring; finger2: Snake Hoop; main_hand: Swinetusk Shank; off_hand: Orb of Mystic Insight; ranged: Thunderwood

No-known-source sample (15 of 326, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5971 Feathered Cape; 6478 Rat Stompers

### Band 40 (gnome, 000000000000000000-00000000000000000-253510130101301221)

Set DPS (verified): 175.5. Weights run: 2.5s. Verify run: 4.8s. 439 eligible items had no known source.

Race sweep: gnome 175.5 ± 0.2, human 174.4 ± 0.2, high-order-skyborne 173.1 ± 0.3 (dps); the guide race gnome is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.274 ± 0.010, crit=0.266 ± 0.008 per rating point (14 rating = 1%, 3.727 per %), hit=0.536 ± 0.022 per rating point (10 rating = 1%, 5.364 per %), spell_haste=3.127 ± 0.139, spell_penetration=not significant (0.000 ± 0.000), frost_power=1.000 ± 0.002, spirit=0.357 ± 0.071, mp5=0.463 ± 0.082

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellpower Goggles Xtreme (10502) | Engineering [crafted] | 21.0 spell_power points (7.96 DPS) | yes | Miner's Hat of the Deep (9429, -1.65 DPS) [dungeon]; Papal Fez (9431, -1.95 DPS) [dungeon]; Whitemane's Chapeau (7720, -2.65 DPS) [dungeon] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | sim-verified (+0.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Prodigious Shadowshard Pendant (17773, -0.07 DPS) [quest]; Black Horn Necklace (279863, -0.45 DPS) [dungeon]; Triune Amulet (7722, -0.63 DPS, sim-verified) [dungeon] |
| shoulder | Azure Shoulders (7060) | Tailoring [crafted] | 13.0 spell_power points (4.93 DPS) | yes | Mantle of Doan (7712, -0.57 DPS) [dungeon]; Bloodmage Mantle (7684, -0.58 DPS) [dungeon]; Green Silken Shoulders (7057, -0.75 DPS) [crafted] |
| back | Azure Silk Cloak (7053) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frost Leather Cloak (7377, -0.03 DPS) [crafted]; Icy Cloak (4327, -0.73 DPS) [crafted]; Priestess Cloak (274613, -1.04 DPS) [dungeon] |
| chest | Dreamweave Vest (10021) | Tailoring [crafted] | 25.5 spell_power points (9.65 DPS) | yes | Robe of the Magi (1716, -0.01 DPS) [world_drop]; Elemental Raiment (9434, -1.69 DPS) [world_drop]; Robe of Power (7054, -2.02 DPS) [crafted] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 10.4 spell_power points (3.94 DPS) | yes | Arcane Runed Bracers (4744, -0.53 DPS) [quest]; Condor Bracers (15864, -1.28 DPS) [quest]; Earthen Silk Cuffs (254019, -1.74 DPS) [crafted] |
| hands | Dreamweave Gloves (10019) | Tailoring [crafted] | 21.6 spell_power points (8.18 DPS) | yes | Frothing Handwraps (254023, -1.31 DPS, sim-verified) [crafted]; Black Mageweave Gloves (10003, -2.50 DPS) [crafted]; Red Mageweave Gloves (10018, -2.98 DPS) [crafted] |
| waist | Frothing Cord (254039) | Tailoring [crafted] | 18.3 spell_power points (6.95 DPS) | yes | Star Belt (4329, -1.48 DPS) [crafted]; Highlander's Cloth Girdle (20098, -1.88 DPS, sim-verified) [rep]; Gilded Cord (254037, -2.27 DPS) [crafted] |
| legs | Red Mageweave Pants (10009) | Tailoring [crafted] | sim-verified (+0.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Gaze Dreamer Pants (6903, -0.79 DPS) [dungeon]; Silky Leggings (253989, -0.88 DPS, sim-verified) [crafted]; Filigreed Silky Leggings (253939, -1.22 DPS) [crafted] |
| feet | Frothing Slippers (254003) | Tailoring [crafted] | 16.3 spell_power points (6.19 DPS) | yes | Gilded Slippers (254001, -2.21 DPS, sim-verified) [crafted]; Thoughtcast Boots (10578, -2.54 DPS) [dungeon]; Wingborne Boots (15104, -2.57 DPS) [quest] |
| finger1 | Philanthropist's Ring (281635) | Greater Friend of the Library [quest] | 11.4 spell_power points (4.31 DPS) | yes | Band of Bossman (286428, -0.98 DPS) [dungeon]; Ring of Forlorn Spirits (2043, -1.28 DPS) [quest]; Ring of Power Regulation (273030, -1.51 DPS) [dungeon] |
| finger2 | Lorekeeper's Ring (19524) | Silverwing Sentinels [rep] | 10.4 spell_power points (3.94 DPS) | yes | Ring of Forlorn Spirits (2043, -0.91 DPS) [quest]; Ring of Power Regulation (273030, -1.14 DPS) [dungeon]; Band of Bossman (286428, -1.19 DPS, sim-verified) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Enriched Seal (271905) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tidebound Dagger (286649, -4.12 DPS, sim-verified) [dungeon]; Shadowlight Athame (274998, -8.99 DPS) [dungeon]; Bloodspine Staff (274606, -9.02 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Icefury Wand (7514) | Mage's Wand [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Freezing Shard (10572, -0.02 DPS) [dungeon]; Plaguerot Sprig (10766, -1.31 DPS) [dungeon]; Twisted Nether Wand (249144, -1.64 DPS) [crafted] |

**New at 40:** head: Spellpower Goggles Xtreme; neck: Glowing Eye of Mordresh; shoulder: Azure Shoulders; chest: Dreamweave Vest; hands: Dreamweave Gloves; waist: Frothing Cord; legs: Red Mageweave Pants; finger1: Philanthropist's Ring; finger2: Lorekeeper's Ring; trinket1: Ankh of Life; trinket2: Enriched Seal; main_hand: Staff of Jordan; ranged: Icefury Wand

No-known-source sample (15 of 439, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 50 (gnome, 230005000000000000-00000000000000000-253510130101301221)

Set DPS (verified): 267.6. Weights run: 2.7s. Verify run: 6.7s. 569 eligible items had no known source.

Race sweep: human 267.8 ± 0.4, gnome 267.6 ± 0.4, high-order-skyborne 265.3 ± 0.4 (dps); human beats the guide race gnome by 0.2 (0.07%) ± 0.5, inside error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.590 ± 0.027, crit=0.296 ± 0.011 per rating point (14 rating = 1%, 4.143 per %), hit=0.774 ± 0.037 per rating point (10 rating = 1%, 7.742 per %), spell_haste=1.710 ± 0.387, spell_penetration=not significant (0.000 ± 0.000), frost_power=1.000 ± 0.003, spirit=not significant (0.961 ± 0.385), mp5=not significant (1.048 ± 0.422)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Dreamweave Circlet (10041) | Tailoring [crafted] | 38.4 spell_power points (9.43 DPS) | yes | Strongly Scented Hood (275010, -0.80 DPS) [dungeon]; Gemburst Circlet (10751, -1.74 DPS) [quest]; Red Mageweave Headband (10033, -1.87 DPS) [crafted] |
| neck | Arcane Crystal Pendant (20037) | Destroy Morphaz [quest] | 19.5 spell_power points (4.80 DPS) | yes | Triune Amulet (7722, -1.18 DPS) [dungeon]; Lei of Lilies (1315, -1.26 DPS) [world_drop]; Mindburst Medallion (11196, -1.28 DPS) [quest] |
| shoulder | Netherfroth Shoulders (254051) | Tailoring [crafted] | 27.5 spell_power points (6.75 DPS) | yes | Kentic Amice (11624, -0.01 DPS) [dungeon]; Rotgrip Mantle (17732, -0.95 DPS) [dungeon]; Mantle of Lost Hope (22234, -1.91 DPS) [dungeon] |
| back | Spritecaster Cape (11623) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Featherskin Cape (10843, -1.45 DPS) [world]; Runecloth Cloak (13860, -2.35 DPS) [crafted]; Priestess Cloak (274613, -2.41 DPS) [dungeon] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 45.7 spell_power points (11.22 DPS) | yes | Dreamweave Vest (10021, -2.20 DPS) [crafted]; Ghostweave Vest (14141, -2.24 DPS) [crafted]; Frostweave Robe (13868, -2.74 DPS) [crafted] |
| wrist | Netherfroth Cuffs (254063) | Tailoring [crafted] | 21.9 spell_power points (5.38 DPS) | yes | Nethergeld Cuffs (254061, -1.47 DPS) [crafted]; Bloodband Bracers (11469, -2.15 DPS) [quest]; Aristocratic Cuffs (12546, -2.23 DPS) [dungeon] |
| hands | Frothing Gloves (254097) | Tailoring [crafted] | 32.6 spell_power points (8.00 DPS) | yes | Dreamweave Gloves (10019, -1.35 DPS) [crafted]; Runecloth Gloves (13863, -1.63 DPS) [crafted]; Frostweave Gloves (13870, -1.97 DPS) [crafted] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 25.6 spell_power points (6.29 DPS) | yes | Ghostweave Cord (254073, -0.26 DPS) [crafted]; Frothing Cord (254039, -0.28 DPS) [crafted]; Frothing Waistcord (254083, -0.33 DPS) [crafted] |
| legs | Spellshock Leggings (9484) | Zul'Farrak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Kilt of the Atal'ai Prophet (10807, +0.00 DPS) [dungeon]; Rainstrider Leggings (11123, +0.00 DPS) [quest]; Senior Designer's Pantaloons (11841, +0.00 DPS) [dungeon] |
| feet | Frothing Sandals (254109) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mistwalker Boots (10629, +0.00 DPS) [dungeon]; Coldstone Slippers (18697, -0.46 DPS) [dungeon]; Sergeant Major's Dreadweave Boots (220891, -1.05 DPS) [vendor] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 21.7 spell_power points (5.33 DPS) | yes | Cyclopean Band (11824, -1.16 DPS) [dungeon]; Eye of Adaegus (5266, -1.63 DPS) [world_drop]; Freezing Band (942, -2.14 DPS) [world_drop] |
| finger2 | Lorekeeper's Ring (19523) | Silverwing Sentinels [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cyclopean Band (11824, +0.00 DPS) [dungeon]; Eye of Adaegus (5266, -0.28 DPS) [world_drop]; Freezing Band (942, -0.78 DPS) [world_drop] |
| trinket1 | Thunderbrew's Boot Flask (744) | Sweet Amber [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Frozen Heart of the Mountain (249469) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, +0.00 DPS) [world_drop]; Staff of Jordan (873, +0.00 DPS) [world_drop]; Spire of Hakkar (10844, +0.00 DPS) [world] |
| off_hand | Celestial Orb (7515) | Celestial Power [quest] | 14.8 spell_power points (3.63 DPS) | yes | Truesilver Conduit (249455, -0.01 DPS) [crafted]; Enthralled Sphere (11625, -0.14 DPS) [dungeon]; Orb of the Forgotten Seer (7685, -0.19 DPS) [dungeon] |
| ranged | Freezing Shard (10572) | Razorfen Downs [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Icefury Wand (7514, +0.00 DPS) [quest]; Lesser Eternal Wand (249232, -0.25 DPS) [crafted]; Cairnstone Sliver (9654, -0.42 DPS) [quest] |

**New at 50:** head: Dreamweave Circlet; neck: Arcane Crystal Pendant; shoulder: Netherfroth Shoulders; back: Spritecaster Cape; chest: Embrace of the Wind Serpent; wrist: Netherfroth Cuffs; hands: Frothing Gloves; waist: Ban'thok Sash; legs: Spellshock Leggings; feet: Frothing Sandals; finger1: Brainlash; finger2: Lorekeeper's Ring; trinket1: Thunderbrew's Boot Flask; trinket2: Frozen Heart of the Mountain; main_hand: Blade of Eternal Darkness; off_hand: Celestial Orb; ranged: Freezing Shard

No-known-source sample (15 of 569, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60 (gnome, 250005203000300000-00000000000000000-253510130101301221)

Set DPS (verified): 427.4. Weights run: 3.0s. Verify run: 24.7s. 1498 eligible items had no known source.

Race sweep: gnome 427.4 ± 0.5, human 426.1 ± 0.5, high-order-skyborne 425.3 ± 0.5 (dps); the guide race gnome is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.463 ± 0.021, crit=0.560 ± 0.016 per rating point (14 rating = 1%, 7.846 per %), hit=1.137 ± 0.055 per rating point (10 rating = 1%, 11.366 per %), spell_haste=5.385 ± 0.291, spell_penetration=not significant (0.000 ± 0.000), frost_power=0.809 ± 0.001, spirit=0.569 ± 0.140, mp5=0.778 ± 0.174

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 51.8 spell_power points (21.49 DPS) | yes | Field Marshal's Coronet (231604, +0.00 DPS) [pvp]; Sorcerer's Crown (226935, -3.93 DPS, sim-verified) [quest]; Lieutenant Commander's Silk Cowl (227103, -4.64 DPS) [pvp] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 24.1 spell_power points (9.99 DPS) | yes | Star of Mystaria (12103, -0.86 DPS) [dungeon]; Jeweled Amulet of Cainwyn (1443, -1.68 DPS) [world_drop]; Lady Maye's Pendant (14558, -1.77 DPS) [world_drop] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 30.9 spell_power points (12.81 DPS) | yes | Field Marshal's Silk Spaulders (231602, +0.00 DPS) [pvp]; Lieutenant Commander's Silk Mantle (227102, -0.27 DPS) [pvp]; Argent Shoulders (19059, -0.78 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -3.03 DPS, sim-verified) [world]; Shroud of the Exile (15421, -4.34 DPS) [quest]; Spritecaster Cape (11623, -4.51 DPS) [dungeon] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Vestments (231603, -0.53 DPS) [pvp]; Knight-Captain's Silk Tunic (227108, -5.74 DPS) [pvp]; Robes of Dark Summons (280057, -7.90 DPS, sim-verified) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 29.7 spell_power points (12.32 DPS) | yes | Netherfroth Cuffs (254063, -5.43 DPS) [crafted]; Runecloth Cuffs (254123, -5.84 DPS) [crafted]; Wyrmthalak's Shackles (13958, -5.87 DPS) [quest] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 35.5 spell_power points (14.75 DPS) | yes | Sorcerer's Gauntlets (226930, +0.00 DPS) [quest]; Marshal's Silk Gloves (16440, -0.06 DPS) [vendor]; Marshal's Silk Gauntlets (231608, -0.06 DPS) [vendor] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 30.1 spell_power points (12.50 DPS) | yes | Ban'thok Sash (11662, -0.88 DPS) [dungeon]; Highlander's Cloth Girdle (20047, -2.28 DPS) [rep]; Thuzadin Sash (18740, -2.61 DPS) [dungeon] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 52.3 spell_power points (21.72 DPS) | yes | Marshal's Silk Leggings (231605, +0.00 DPS) [pvp]; Knight-Captain's Silk Legguards (227109, -5.30 DPS) [pvp]; Ghostweave Pants (14144, -6.20 DPS) [crafted] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 26.6 spell_power points (11.02 DPS) | yes | Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Knight-Lieutenant's Silk Walkers (227112, -0.38 DPS) [pvp]; Omnicast Boots (11822, -0.42 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -1.03 DPS) [dungeon]; Band of the Damned (276073, -1.39 DPS) [dungeon]; Naglering (11669, -10.42 DPS, sim-verified) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -0.12 DPS) [dungeon]; Band of the Damned (276073, -0.48 DPS) [dungeon]; Songstone of Ironforge (12543, -1.42 DPS) [quest] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+2.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -2.38 DPS, sim-verified) [crafted]; Smolderweb's Eye (13213, -2.75 DPS) [dungeon]; Zarla's Snack Pouch (276744, -2.91 DPS) [dungeon] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-verified (-2.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20069, +0.00 DPS) [rep]; Grand Marshal's Stave (234571, -0.34 DPS) [pvp]; Blade of Eternal Darkness (17780, -7.42 DPS, sim-verified) [dungeon] |
| off_hand | Therazane's Touch (19315) | Stormpike Guard [rep] | 29.0 spell_power points (12.04 DPS) | yes | Grand Marshal's Tome of Power (234589, +0.00 DPS) [pvp]; Tome of the Ice Lord (19310, -0.10 DPS) [rep]; Scepter of Interminable Focus (22329, -3.00 DPS) [dungeon] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wand of Biting Cold (19108, -0.13 DPS) [quest]; Oblivion's Touch (18761, -0.45 DPS) [dungeon]; Brilliant Wand (249385, -0.50 DPS) [crafted] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robe of the Archmage; wrist: Dryad's Wrist Bindings; hands: Sorcerer's Gloves; waist: Magician's Cord; legs: Sentinel's Silk Leggings; feet: Venomspew Footpads; finger1: Channeler's Ring; finger2: Maiden's Circle; trinket1: Weakness Analyzer; trinket2: Second Wind; main_hand: Sageblade; off_hand: Therazane's Touch; ranged: Bonecreeper Stylus

No-known-source sample (15 of 1498, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (gnome, 230005203000000000-50000000000000000-253510130101301221)

Set DPS (verified): 699.4. Weights run: 3.2s. Verify run: 25.4s. 1498 eligible items had no known source.

Race sweep: high-order-skyborne 704.6 ± 0.7, gnome 699.4 ± 0.6, human 698.3 ± 0.6 (dps); high-order-skyborne beats the guide race gnome by 5.2 (0.74%) ± 0.9, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.169 ± 0.008, crit=0.677 ± 0.019 per rating point (14 rating = 1%, 9.483 per %), hit=1.393 ± 0.068 per rating point (10 rating = 1%, 13.933 per %), spell_haste=10.125 ± 0.297, spell_penetration=not significant (0.000 ± 0.000), frost_power=0.815 ± 0.002, spirit=not significant (-0.002 ± 0.002), mp5=not significant (-0.002 ± 0.003)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 46.9 spell_power points (24.58 DPS) | yes | Field Marshal's Coronet (231604, -0.83 DPS) [pvp]; Sorcerer's Crown (226935, -6.25 DPS, sim-verified) [quest]; Lieutenant Commander's Silk Cowl (227103, -7.02 DPS) [pvp] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 24.3 spell_power points (12.72 DPS) | yes | Star of Mystaria (12103, -2.61 DPS) [dungeon]; Arcane Crystal Pendant (20037, -3.81 DPS) [quest]; Emberfury Talisman (12929, -4.61 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 28.7 spell_power points (15.02 DPS) | yes | Field Marshal's Silk Spaulders (231602, -0.60 DPS) [pvp]; Lieutenant Commander's Silk Mantle (227102, -1.22 DPS) [pvp]; Argent Shoulders (19059, -1.93 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -4.38 DPS, sim-verified) [world]; Spritecaster Cape (11623, -8.52 DPS) [dungeon]; Stormpike Sage's Cloak (19086, -9.05 DPS) [rep] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Vestments (231603, -3.22 DPS) [pvp]; Robes of Dark Summons (280057, -5.13 DPS, sim-verified) [dungeon]; Robe of Winter Night (14136, -8.84 DPS) [crafted] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 23.4 spell_power points (12.23 DPS) | yes | Runecloth Cuffs (254123, -5.58 DPS) [crafted]; Netherfroth Cuffs (254063, -6.06 DPS) [crafted]; Manacle Cuffs (11962, -7.24 DPS) [quest] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 29.7 spell_power points (15.53 DPS) | yes | Sorcerer's Gauntlets (226930, +0.00 DPS) [quest]; Marshal's Silk Gloves (16440, -0.33 DPS) [vendor]; Marshal's Silk Gauntlets (231608, -0.33 DPS) [vendor] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 27.6 spell_power points (14.47 DPS) | yes | Highlander's Cloth Girdle (20047, -1.64 DPS) [rep]; Magician's Cord (272393, -2.39 DPS) [vendor]; Stormpike Cloth Girdle (19094, -4.15 DPS) [rep] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 52.7 spell_power points (27.58 DPS) | yes | Marshal's Silk Leggings (231605, -5.13 DPS) [pvp]; Knight-Captain's Silk Legguards (227109, -10.11 DPS) [pvp]; Skyshroud Leggings (13170, -10.48 DPS, sim-verified) [dungeon] |
| feet | Sergeant Major's Dreadweave Boots (220891) | PvP rank 5 · Sergeant Major · Alliance [vendor] | 23.5 spell_power points (12.28 DPS) | yes | Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Knight-Lieutenant's Silk Walkers (227112, -0.40 DPS) [pvp]; Omnicast Boots (11822, -0.75 DPS) [dungeon] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.84 DPS) [rep]; Don Mauricio's Band of Domination (22433, -3.38 DPS) [dungeon]; Naglering (11669, -13.25 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -0.98 DPS) [rep]; Don Mauricio's Band of Domination (22433, -2.52 DPS) [dungeon]; Maiden's Circle (13001, -3.20 DPS) [world_drop] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -2.55 DPS, sim-verified) [crafted]; Zarla's Snack Pouch (276744, -3.67 DPS) [dungeon]; Serenity Field (272439, -5.76 DPS) [vendor] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-verified (-2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -0.73 DPS) [crafted]; Zarla's Snack Pouch (276744, -1.54 DPS) [dungeon]; Cannonball Runner (13382, -3.65 DPS) [dungeon] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -2.96 DPS) [pvp]; Headmaster's Charge (13937, -8.51 DPS, sim-verified) [dungeon]; Lord Valthalak's Staff of Command (22335, -10.49 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Biting Cold (19108) | Korrak the Bloodrager [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -0.63 DPS) [dungeon]; Ritssyn's Wand of Bad Mojo (22408, -1.07 DPS) [dungeon]; Oblivion's Touch (18761, -1.50 DPS) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robe of the Archmage; wrist: Dryad's Wrist Bindings; hands: Gloves of Spell Mastery; legs: Sentinel's Silk Leggings; feet: Sergeant Major's Dreadweave Boots; finger1: Rune Band of Wizardry; finger2: Channeler's Ring; trinket1: Weakness Analyzer; trinket2: Smolderweb's Eye; main_hand: Ironbark Staff; ranged: Wand of Biting Cold

No-known-source sample (15 of 1498, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 20 (undead, 000000000000000000-00000000000000000-053200010000000000)

Set DPS (verified): 50.0. Weights run: 2.5s. Verify run: 3.2s. 192 eligible items had no known source.

Race sweep: undead 50.0 ± 0.1, orc 48.7 ± 0.1, troll 48.2 ± 0.1 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.982 ± 0.007, crit=0.104 ± 0.003 per rating point (14 rating = 1%, 1.458 per %), hit=0.256 ± 0.008 per rating point (10 rating = 1%, 2.564 per %), spell_haste=0.783 ± 0.086, spell_penetration=not significant (0.000 ± 0.000), frost_power=1.000 ± 0.002, spirit=not significant (0.023 ± 0.007), mp5=1.328 ± 0.104

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Silky Circlet (253951) | Tailoring [crafted] | 11.0 spell_power points (2.32 DPS) | yes | Pristine Circlet (253949, -1.11 DPS, sim-verified) [crafted]; Shadow Goggles (4373, -1.26 DPS) [crafted]; Flying Tiger Goggles (4368, -2.30 DPS) [crafted] |
| neck | Roadwatcher's Confidence (281265) | Watching the Roads [quest] | 0.1 spell_power points (0.01 DPS) | yes | Scholarly Pendant (277203, -0.00 DPS) [quest] |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 13.8 spell_power points (2.92 DPS) | yes | Reinforced Woolen Shoulders (4315, -1.01 DPS, sim-verified) [crafted]; Double-Stitched Woolen Shoulders (4314, -2.08 DPS) [crafted]; Slime-encrusted Pads (6461, -2.08 DPS) [dungeon] |
| back | Pearl-clasped Cloak (5542) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sanguine Cape (14376, -0.22 DPS) [world_drop]; Heavy Woolen Cloak (4311, -0.39 DPS, sim-verified) [crafted]; Battle Healer's Cloak (20427, -0.40 DPS) [rep] |
| chest | Filigreed Silky Gown (253903) | Tailoring [crafted] | 14.0 spell_power points (2.95 DPS) | yes | Filigreed Pristine Gown (253901, -0.89 DPS, sim-verified) [crafted]; Gray Woolen Robe (2585, -1.07 DPS) [crafted]; Mystic's Wrap (14369, -1.50 DPS) [world_drop] |
| wrist | Mindthrust Bracers (1974) | Shadowfang Keep [dungeon] | 8.9 spell_power points (1.88 DPS) | yes | Bright Bracers (3647, -0.96 DPS, sim-verified) [world_drop]; Tabitha's Cuffs (251486, -1.24 DPS) [quest]; Owlbeard Bracers (16981, -1.25 DPS) [quest] |
| hands | Silky Gloves (253915) | Tailoring [crafted] | 9.9 spell_power points (2.10 DPS) | yes | Pristine Gloves (253913, -0.63 DPS) [crafted]; Gnoll Casting Gloves (892, -0.83 DPS) [world]; Serpent Gloves (5970, -0.99 DPS, sim-verified) [dungeon] |
| waist | Silky Sash (253927) | Tailoring [crafted] | 10.9 spell_power points (2.31 DPS) | yes | Keller's Girdle (2911, -0.65 DPS) [world_drop]; Pristine Sash (253925, -0.66 DPS, sim-verified) [crafted]; Novice Arcanist's Sash (253885, -0.84 DPS) [crafted] |
| legs | Filigreed Silky Leggings (253939) | Tailoring [crafted] | 17.0 spell_power points (3.59 DPS) | yes | Filigreed Pristine Leggings (253937, -1.11 DPS, sim-verified) [crafted]; Darkweave Breeches (12987, -2.11 DPS) [world_drop]; Silk-threaded Trousers (1929, -2.11 DPS) [dungeon] |
| feet | Spidersilk Boots (4320) | Tailoring [crafted] | 10.9 spell_power points (2.31 DPS) | yes | Silky Boots (253891, -0.47 DPS, sim-verified) [crafted]; Pristine Boots (253889, -1.05 DPS) [crafted]; Red Woolen Boots (4313, -1.44 DPS) [crafted] |
| finger1 | Advisor's Ring (20426) | Warsong Outriders [rep] | 7.7 spell_power points (1.62 DPS) | yes | Loop of Sacrifice (281673, -0.58 DPS) [quest]; Volcanic Rock Ring (12053, -1.00 DPS) [world_drop]; Furlfeather Ring (286745, -1.41 DPS) [world] |
| finger2 | Lavishly Jeweled Ring (1156) | The Deadmines: Gilnid [dungeon] | 5.9 spell_power points (1.24 DPS) | yes | Loop of Sacrifice (281673, -0.25 DPS, sim-verified) [quest]; Volcanic Rock Ring (12053, -0.62 DPS) [world_drop]; Furlfeather Ring (286745, -1.03 DPS) [world] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Evocator's Blade (2567) | Blackfathom Deeps [dungeon] | sim-verified (+0.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Staff of the Blessed Seer (2271, -0.39 DPS) [dungeon]; Crescent Staff (6505, -0.68 DPS, sim-verified) [quest]; Gnarled Necromancer's Staff (251534, -0.81 DPS) [quest] |
| off_hand | Antipodean Rod (2879) | World drop [world_drop] | 6.0 spell_power points (1.27 DPS) | yes | Seer's Fine Stein (7608, -0.64 DPS) [world_drop]; Spellbinder Orb (15926, -0.65 DPS) [dungeon]; Tork Wrench (11855, -0.85 DPS) [quest] |
| ranged | Cookie's Stirring Rod (5198) | The Deadmines: Cookie [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Skycaller (12984, -0.29 DPS, sim-verified) [world_drop]; Sizzle Stick (8071, -0.73 DPS) [quest]; Greater Magic Wand (11288, -0.76 DPS) [crafted] |

**New at 20:** head: Silky Circlet; neck: Roadwatcher's Confidence; shoulder: Magician's Mantle; back: Pearl-clasped Cloak; chest: Filigreed Silky Gown; wrist: Mindthrust Bracers; hands: Silky Gloves; waist: Silky Sash; legs: Filigreed Silky Leggings; feet: Spidersilk Boots; finger1: Advisor's Ring; finger2: Lavishly Jeweled Ring; main_hand: Evocator's Blade; off_hand: Antipodean Rod; ranged: Cookie's Stirring Rod

No-known-source sample (15 of 192, see the JSON for more): 1189 Overseer's Ring; 1832 Lucky Trousers; 2664 Spinner Fang; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 6478 Rat Stompers; 8350 The 1 Ring; 14389 Durability Shoulderpads; 15401 Welldrip Gloves; 18859 Insignia of the Alliance; 20425 Advisor's Gnarled Staff; 20430 Legionnaire's Sword; 20441 Scout's Blade; 23173 Abomination Skin Leggings

### Band 30 (undead, 000000000000000000-00000000000000000-053510030100200100)

Set DPS (verified): 88.0. Weights run: 2.5s. Verify run: 2.7s. 318 eligible items had no known source.

Race sweep: undead 88.0 ± 0.1, troll 86.6 ± 0.1, orc 86.5 ± 0.1 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.270 ± 0.008, crit=0.108 ± 0.004 per rating point (14 rating = 1%, 1.515 per %), hit=0.228 ± 0.009 per rating point (10 rating = 1%, 2.279 per %), spell_haste=1.125 ± 0.086, spell_penetration=not significant (0.000 ± 0.000), frost_power=1.000 ± 0.003, spirit=not significant (-0.045 ± 0.035), mp5=not significant (0.191 ± 0.064)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Filigreed Silky Circlet (253977) | Tailoring [crafted] | 14.0 spell_power points (3.02 DPS) | yes | Holy Shroud (2721, -0.65 DPS) [world_drop]; Silky Circlet (253951, -0.85 DPS, sim-verified) [crafted]; Azure Silk Hood (7048, -0.86 DPS) [crafted] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 1.6 spell_power points (0.35 DPS) | yes | Darkspear Warding Pendant (272075, -0.06 DPS) [vendor]; Crystal Starfire Medallion (5003, -0.12 DPS) [world_drop]; Kaleidoscope Chain (13084, -0.12 DPS) [world_drop] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 11.4 spell_power points (2.46 DPS) | yes | Death Speaker Mantle (6685, -0.53 DPS) [dungeon]; Invoker's Mantle (215365, -0.66 DPS) [crafted]; Magician's Mantle (12998, -0.86 DPS) [world_drop] |
| back | Azure Silk Cloak (7053) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Windsong Drape (15468, -1.08 DPS) [quest]; Heavy Woolen Cloak (4311, -1.29 DPS) [crafted]; Hillman's Cloak (3719, -1.31 DPS, sim-verified) [crafted] |
| chest | Silky Gown (253963) | Tailoring [crafted] | 14.9 spell_power points (3.21 DPS) | yes | Green Silk Armor (7065, -0.51 DPS) [crafted]; Beguiler Robes (7728, -0.57 DPS) [dungeon]; Tree Bark Jacket (1486, -1.96 DPS, sim-verified) [dungeon] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 9.6 spell_power points (2.06 DPS) | yes | Glowing Magical Bracelets (13106, -1.60 DPS) [world_drop]; Mindthrust Bracers (1974, -1.65 DPS) [dungeon]; Tabitha's Cuffs (251486, -2.12 DPS, sim-verified) [quest] |
| hands | Azure Silk Gloves (4319) | Tailoring [crafted] | 10.0 spell_power points (2.16 DPS) | yes | Silky Gloves (253915, -0.47 DPS) [crafted]; Jutebraid Gloves (10654, -0.57 DPS) [quest]; Serpent Gloves (5970, -0.65 DPS) [dungeon] |
| waist | Defiler's Cloth Girdle (20164) | The Defilers [rep] | 11.8 spell_power points (2.55 DPS) | yes | Belt of Arugal (6392, -0.43 DPS) [dungeon]; Warsong Sash (16975, -0.59 DPS, sim-verified) [quest]; Invoker's Cord (215366, -0.75 DPS) [crafted] |
| legs | Silky Leggings (253989) | Tailoring [crafted] | 15.9 spell_power points (3.43 DPS) | yes | Gaze Dreamer Pants (6903, -0.84 DPS) [dungeon]; Azure Silk Pants (7046, -0.92 DPS) [crafted]; Filigreed Silky Leggings (253939, -0.97 DPS, sim-verified) [crafted] |
| feet | Frothing Slippers (254003) | Tailoring [crafted] | 14.9 spell_power points (3.21 DPS) | yes | Spidersilk Boots (4320, -1.47 DPS) [crafted]; Gilded Slippers (254001, -1.62 DPS, sim-verified) [crafted]; Acidic Walkers (9454, -1.67 DPS) [dungeon] |
| finger1 | Advisor's Ring (19521) | Warsong Outriders [rep] | 7.4 spell_power points (1.59 DPS) | yes | Ring of Power Regulation (273030, -0.17 DPS) [dungeon]; Runemender's Seal (273031, -0.60 DPS) [world]; Solid Gold Band (279845, -0.73 DPS) [quest] |
| finger2 | Snake Hoop (6750) | Willix the Importer [quest] | 7.3 spell_power points (1.58 DPS) | yes | Ring of Power Regulation (273030, -0.17 DPS) [dungeon]; Runemender's Seal (273031, -0.59 DPS) [world]; Solid Gold Band (279845, -0.72 DPS) [quest] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Swinetusk Shank (6691) | Razorfen Kraul: Agathelos the Raging [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hydrocane (9452, -0.86 DPS) [dungeon]; Tendonscraper Dagger (273053, -0.86 DPS) [world]; Glimmering Staff (249392, -2.64 DPS, sim-verified) [crafted] |
| off_hand | Orb of Mystic Insight (249394) | Enchanting [crafted] | 8.6 spell_power points (1.86 DPS) | yes | Orb of Souls (249395, -1.00 DPS) [crafted]; Witch's Finger (16887, -1.39 DPS) [quest]; Antipodean Rod (2879, -1.73 DPS, sim-verified) [world_drop] |
| ranged | Greater Mystic Wand (217287) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Thunderwood (13062, -0.00 DPS) [world_drop]; Wand of Eventide (5214, -0.37 DPS) [world_drop]; Starfaller (13063, -0.40 DPS) [world_drop] |

**New at 30:** head: Filigreed Silky Circlet; neck: Archmagister's Faceted Pendant; shoulder: Bloodmage Mantle; back: Azure Silk Cloak; chest: Silky Gown; wrist: Spidertank Oilrag; hands: Azure Silk Gloves; waist: Defiler's Cloth Girdle; legs: Silky Leggings; feet: Frothing Slippers; finger1: Advisor's Ring; finger2: Snake Hoop; main_hand: Swinetusk Shank; off_hand: Orb of Mystic Insight; ranged: Greater Mystic Wand

No-known-source sample (15 of 318, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5971 Feathered Cape; 6478 Rat Stompers; 8350 The 1 Ring; 9362 Brilliant Gold Ring

### Band 40 (undead, 000000000000000000-00000000000000000-253510130101301221)

Set DPS (verified): 173.8. Weights run: 2.5s. Verify run: 4.5s. 431 eligible items had no known source.

Race sweep: undead 173.8 ± 0.2, orc 172.3 ± 0.2, troll 171.5 ± 0.2 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.274 ± 0.010, crit=0.266 ± 0.008 per rating point (14 rating = 1%, 3.727 per %), hit=0.536 ± 0.022 per rating point (10 rating = 1%, 5.364 per %), spell_haste=3.127 ± 0.139, spell_penetration=not significant (0.000 ± 0.000), frost_power=1.000 ± 0.002, spirit=0.357 ± 0.071, mp5=0.463 ± 0.082

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Miner's Hat of the Deep (9429) | Uldaman [dungeon] | sim-verified (+2.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Papal Fez (9431, -0.30 DPS) [dungeon]; Whitemane's Chapeau (7720, -1.00 DPS) [dungeon]; Spellpower Goggles Xtreme (10502, -2.28 DPS, sim-verified) [crafted] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | sim-verified (+2.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Prodigious Shadowshard Pendant (17773, -0.07 DPS) [quest]; Black Horn Necklace (279863, -0.45 DPS) [dungeon]; Triune Amulet (7722, -1.96 DPS, sim-verified) [dungeon] |
| shoulder | Azure Shoulders (7060) | Tailoring [crafted] | 13.0 spell_power points (4.93 DPS) | yes | Mantle of Doan (7712, -0.57 DPS) [dungeon]; Bloodmage Mantle (7684, -0.58 DPS) [dungeon]; Green Silken Shoulders (7057, -0.75 DPS) [crafted] |
| back | Azure Silk Cloak (7053) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frost Leather Cloak (7377, -0.03 DPS) [crafted]; Icy Cloak (4327, -0.73 DPS) [crafted]; Priestess Cloak (274613, -1.04 DPS) [dungeon] |
| chest | Dreamweave Vest (10021) | Tailoring [crafted] | 25.5 spell_power points (9.65 DPS) | yes | Robe of the Magi (1716, -0.01 DPS) [world_drop]; Elemental Raiment (9434, -1.69 DPS) [world_drop]; Robe of Power (7054, -2.02 DPS) [crafted] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 10.4 spell_power points (3.94 DPS) | yes | Condor Bracers (15864, -1.40 DPS, sim-verified) [quest]; Radiant Silver Bracers (4545, -1.59 DPS) [quest]; Earthen Silk Cuffs (254019, -1.74 DPS) [crafted] |
| hands | Dreamweave Gloves (10019) | Tailoring [crafted] | 21.6 spell_power points (8.18 DPS) | yes | Frothing Handwraps (254023, -2.15 DPS) [crafted]; Black Mageweave Gloves (10003, -2.50 DPS) [crafted]; Red Mageweave Gloves (10018, -2.98 DPS) [crafted] |
| waist | Frothing Cord (254039) | Tailoring [crafted] | 18.3 spell_power points (6.95 DPS) | yes | Star Belt (4329, -1.48 DPS) [crafted]; Defiler's Cloth Girdle (20166, -1.93 DPS, sim-verified) [rep]; Gilded Cord (254037, -2.27 DPS) [crafted] |
| legs | Red Mageweave Pants (10009) | Tailoring [crafted] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Gaze Dreamer Pants (6903, -0.79 DPS) [dungeon]; Silky Leggings (253989, -0.83 DPS, sim-verified) [crafted]; Filigreed Silky Leggings (253939, -1.22 DPS) [crafted] |
| feet | Frothing Slippers (254003) | Tailoring [crafted] | 16.3 spell_power points (6.19 DPS) | yes | Gilded Slippers (254001, -2.11 DPS, sim-verified) [crafted]; Thoughtcast Boots (10578, -2.54 DPS) [dungeon]; Glinteye Slippers (273024, -2.73 DPS) [dungeon] |
| finger1 | Philanthropist's Ring (281635) | Greater Friend of the Library [quest] | 11.4 spell_power points (4.31 DPS) | yes | Band of Bossman (286428, -0.98 DPS) [dungeon]; Ring of Power Regulation (273030, -1.51 DPS) [dungeon]; Snake Hoop (6750, -1.52 DPS) [quest] |
| finger2 | Advisor's Ring (19520) | Warsong Outriders [rep] | 10.4 spell_power points (3.94 DPS) | yes | Band of Bossman (286428, -0.61 DPS) [dungeon]; Ring of Power Regulation (273030, -1.14 DPS) [dungeon]; Snake Hoop (6750, -1.14 DPS) [quest] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+1.2 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Darkspear Voodoo Seal (272059) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Tidebound Dagger (286649, -6.02 DPS, sim-verified) [dungeon]; Shadowlight Athame (274998, -8.99 DPS) [dungeon]; Bloodspine Staff (274606, -9.02 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Icefury Wand (7514) | Mage's Wand [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Freezing Shard (10572, -0.07 DPS) [dungeon]; Plaguerot Sprig (10766, -1.24 DPS) [dungeon]; Twisted Nether Wand (249144, -1.76 DPS) [crafted] |

**New at 40:** head: Miner's Hat of the Deep; neck: Glowing Eye of Mordresh; shoulder: Azure Shoulders; chest: Dreamweave Vest; hands: Dreamweave Gloves; waist: Frothing Cord; legs: Red Mageweave Pants; finger1: Philanthropist's Ring; finger2: Advisor's Ring; trinket1: Ankh of Life; trinket2: Darkspear Voodoo Seal; main_hand: Staff of Jordan; ranged: Icefury Wand

No-known-source sample (15 of 431, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring; 5010 Inscribed Gold Ring; 5742 Gemstone Dagger

### Band 50 (undead, 230005000000000000-00000000000000000-253510130101301221)

Set DPS (verified): 265.2. Weights run: 2.7s. Verify run: 7.0s. 561 eligible items had no known source.

Race sweep: undead 265.2 ± 0.4, orc 262.9 ± 0.4, troll 262.3 ± 0.4 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=0.590 ± 0.027, crit=0.296 ± 0.011 per rating point (14 rating = 1%, 4.143 per %), hit=0.774 ± 0.037 per rating point (10 rating = 1%, 7.742 per %), spell_haste=1.710 ± 0.387, spell_penetration=not significant (0.000 ± 0.000), frost_power=1.000 ± 0.003, spirit=not significant (0.961 ± 0.385), mp5=not significant (1.048 ± 0.422)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Dreamweave Circlet (10041) | Tailoring [crafted] | 38.4 spell_power points (9.43 DPS) | yes | Gemburst Circlet (10751, -1.74 DPS) [quest]; Red Mageweave Headband (10033, -1.87 DPS) [crafted]; Strongly Scented Hood (275010, -3.47 DPS, sim-verified) [dungeon] |
| neck | Arcane Crystal Pendant (20037) | Destroy Morphaz [quest] | 19.5 spell_power points (4.80 DPS) | yes | Lei of Lilies (1315, -1.26 DPS) [world_drop]; Mindburst Medallion (11196, -1.28 DPS) [quest]; Triune Amulet (7722, -3.17 DPS, sim-verified) [dungeon] |
| shoulder | Netherfroth Shoulders (254051) | Tailoring [crafted] | 27.5 spell_power points (6.75 DPS) | yes | Kentic Amice (11624, -0.01 DPS) [dungeon]; Rotgrip Mantle (17732, -0.95 DPS) [dungeon]; Mantle of Lost Hope (22234, -1.91 DPS) [dungeon] |
| back | Spritecaster Cape (11623) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deep Woodlands Cloak (19121, -1.47 DPS) [quest]; Runecloth Cloak (13860, -2.35 DPS) [crafted]; Featherskin Cape (10843, -4.50 DPS, sim-verified) [world] |
| chest | Dreamweave Vest (10021) | Tailoring [crafted] | sim-verified (+1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Ghostweave Vest (14141, -0.04 DPS) [crafted]; Frostweave Robe (13868, -0.54 DPS) [crafted]; Embrace of the Wind Serpent (12462, -1.58 DPS, sim-verified) [world] |
| wrist | Netherfroth Cuffs (254063) | Tailoring [crafted] | 21.9 spell_power points (5.38 DPS) | yes | Bloodband Bracers (11469, -2.15 DPS) [quest]; Aristocratic Cuffs (12546, -2.23 DPS) [dungeon]; Nethergeld Cuffs (254061, -2.23 DPS, sim-verified) [crafted] |
| hands | Frothing Gloves (254097) | Tailoring [crafted] | 32.6 spell_power points (8.00 DPS) | yes | Runecloth Gloves (13863, -1.63 DPS) [crafted]; Dreamweave Gloves (10019, -1.72 DPS, sim-verified) [crafted]; Frostweave Gloves (13870, -1.97 DPS) [crafted] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 25.6 spell_power points (6.29 DPS) | yes | Frothing Cord (254039, -0.28 DPS) [crafted]; Frothing Waistcord (254083, -0.33 DPS) [crafted]; Ghostweave Cord (254073, -3.86 DPS, sim-verified) [crafted] |
| legs | Senior Designer's Pantaloons (11841) | Blackrock Depths: General Angerforge [dungeon] | 33.4 spell_power points (8.20 DPS) | yes | Kilt of the Atal'ai Prophet (10807, -0.62 DPS) [dungeon]; Dalewind Trousers (13008, -1.01 DPS) [world_drop]; Rainstrider Leggings (11123, -2.55 DPS, sim-verified) [quest] |
| feet | Frothing Sandals (254109) | Tailoring [crafted] | sim-verified (+4.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Coldstone Slippers (18697, -0.46 DPS) [dungeon]; First Sergeant's Dreadweave Boots (220909, -1.05 DPS) [vendor]; Mistwalker Boots (10629, -4.67 DPS, sim-verified) [dungeon] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 21.7 spell_power points (5.33 DPS) | yes | Advisor's Ring (19519, -1.35 DPS) [rep]; Eye of Adaegus (5266, -1.63 DPS) [world_drop]; Freezing Band (942, -2.14 DPS) [world_drop] |
| finger2 | Cyclopean Band (11824) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 17.0 spell_power points (4.17 DPS) | yes | Advisor's Ring (19519, -0.19 DPS) [rep]; Eye of Adaegus (5266, -0.47 DPS) [world_drop]; Freezing Band (942, -0.98 DPS) [world_drop] |
| trinket1 | Frozen Heart of the Mountain (249469) | Enchanting [crafted] | sim-verified (+3.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, +0.00 DPS) [quest]; Uther's Strength (11302, -0.24 DPS) [world_drop] |
| trinket2 | Zarla's Snack Pouch (276744) | Alcaz Prison: Blazeroar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Evonice's Landin' Pilla (18951, -0.34 DPS) [quest]; Uther's Strength (11302, -1.86 DPS, sim-verified) [world_drop] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Brightwood Staff (812, +0.00 DPS) [world_drop]; Spire of Hakkar (10844, +0.00 DPS) [world]; Staff of Jordan (873, -3.35 DPS, sim-verified) [world_drop] |
| off_hand | Celestial Orb (7515) | Celestial Power [quest] | 14.8 spell_power points (3.63 DPS) | yes | Truesilver Conduit (249455, -0.01 DPS) [crafted]; Enthralled Sphere (11625, -0.14 DPS) [dungeon]; Orb of the Forgotten Seer (7685, -0.19 DPS) [dungeon] |
| ranged | Icefury Wand (7514) | Mage's Wand [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Freezing Shard (10572, -0.25 DPS) [dungeon]; Lesser Eternal Wand (249232, -0.29 DPS) [crafted]; Charged Lightning Rod (11860, -0.83 DPS) [quest] |

**New at 50:** head: Dreamweave Circlet; neck: Arcane Crystal Pendant; shoulder: Netherfroth Shoulders; back: Spritecaster Cape; wrist: Netherfroth Cuffs; hands: Frothing Gloves; waist: Ban'thok Sash; legs: Senior Designer's Pantaloons; feet: Frothing Sandals; finger1: Brainlash; finger2: Cyclopean Band; trinket1: Frozen Heart of the Mountain; trinket2: Zarla's Snack Pouch; main_hand: Blade of Eternal Darkness; off_hand: Celestial Orb

No-known-source sample (15 of 561, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

### Band 60 (undead, 250005203000300000-00000000000000000-253510130101301221)

Set DPS (verified): 422.4. Weights run: 3.0s. Verify run: 25.4s. 1492 eligible items had no known source.

Race sweep: undead 422.4 ± 0.5, orc 418.0 ± 0.5, troll 417.9 ± 0.5 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.463 ± 0.021, crit=0.560 ± 0.016 per rating point (14 rating = 1%, 7.846 per %), hit=1.137 ± 0.055 per rating point (10 rating = 1%, 11.366 per %), spell_haste=5.385 ± 0.291, spell_penetration=not significant (0.000 ± 0.000), frost_power=0.809 ± 0.001, spirit=0.569 ± 0.140, mp5=0.778 ± 0.174

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 51.8 spell_power points (21.49 DPS) | yes | Warlord's Silk Cowl (231601, +0.00 DPS) [pvp]; Sorcerer's Crown (226935, -2.97 DPS, sim-verified) [quest]; Champion's Silk Cowl (227105, -4.64 DPS) [pvp] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 24.1 spell_power points (9.99 DPS) | yes | Star of Mystaria (12103, -0.86 DPS) [dungeon]; Jeweled Amulet of Cainwyn (1443, -1.68 DPS) [world_drop]; Lady Maye's Pendant (14558, -1.77 DPS) [world_drop] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 30.9 spell_power points (12.81 DPS) | yes | Warlord's Silk Amice (231594, +0.00 DPS) [pvp]; Champion's Silk Mantle (227104, -0.27 DPS) [pvp]; Argent Shoulders (19059, -0.78 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -3.35 DPS, sim-verified) [world]; Shroud of the Exile (15421, -4.34 DPS) [quest]; Spritecaster Cape (11623, -4.51 DPS) [dungeon] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Silk Raiment (231596, -0.53 DPS) [pvp]; Legionnaire's Silk Tunic (227106, -5.74 DPS) [pvp]; Robes of Dark Summons (280057, -9.14 DPS, sim-verified) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 29.7 spell_power points (12.32 DPS) | yes | Netherfroth Cuffs (254063, -5.43 DPS) [crafted]; Runecloth Cuffs (254123, -5.84 DPS) [crafted]; Wyrmthalak's Shackles (13958, -5.87 DPS) [quest] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 35.5 spell_power points (14.75 DPS) | yes | Sorcerer's Gauntlets (226930, +0.00 DPS) [quest]; General's Silk Handguards (16540, -0.06 DPS) [vendor]; General's Silk Gauntlets (231599, -0.06 DPS) [vendor] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 30.1 spell_power points (12.50 DPS) | yes | Ban'thok Sash (11662, -0.88 DPS) [dungeon]; Defiler's Cloth Girdle (20163, -2.28 DPS) [rep]; Thuzadin Sash (18740, -2.61 DPS) [dungeon] |
| legs | Outrider's Silk Leggings (22747) | Warsong Outriders [rep] | 42.5 spell_power points (17.63 DPS) | yes | General's Silk Trousers (231595, +0.00 DPS) [pvp]; Legionnaire's Silk Legguards (227107, -1.21 DPS) [pvp]; Ghostweave Pants (14144, -2.33 DPS, sim-verified) [crafted] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 26.6 spell_power points (11.02 DPS) | yes | General's Silk Boots (231597, +0.00 DPS) [pvp]; Blood Guard's Silk Walkers (227110, -0.38 DPS) [pvp]; Omnicast Boots (11822, -0.42 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -1.03 DPS) [dungeon]; Band of the Damned (276073, -1.39 DPS) [dungeon]; Naglering (11669, -9.34 DPS, sim-verified) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -0.12 DPS) [dungeon]; Band of the Damned (276073, -0.48 DPS) [dungeon]; Eye of Orgrimmar (12545, -1.42 DPS) [quest] |
| trinket1 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+2.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -2.46 DPS, sim-verified) [crafted]; Smolderweb's Eye (13213, -2.75 DPS) [dungeon]; Zarla's Snack Pouch (276744, -2.91 DPS) [dungeon] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20220, +0.00 DPS) [rep]; High Warlord's War Staff (234549, -0.34 DPS) [pvp]; Blade of Eternal Darkness (17780, -7.85 DPS, sim-verified) [dungeon] |
| off_hand | Therazane's Touch (19315) | Frostwolf Clan [rep] | 29.0 spell_power points (12.04 DPS) | yes | High Warlord's Tome of Destruction (234563, +0.00 DPS) [pvp]; Tome of the Ice Lord (19310, -0.10 DPS) [rep]; Scepter of Interminable Focus (22329, -3.00 DPS) [dungeon] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wand of Biting Cold (19108, -0.13 DPS) [quest]; Oblivion's Touch (18761, -0.45 DPS) [dungeon]; Brilliant Wand (249385, -0.49 DPS) [crafted] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robe of the Archmage; wrist: Dryad's Wrist Bindings; hands: Sorcerer's Gloves; waist: Magician's Cord; legs: Outrider's Silk Leggings; feet: Venomspew Footpads; finger1: Channeler's Ring; finger2: Maiden's Circle; trinket1: Second Wind; trinket2: Weakness Analyzer; main_hand: Sageblade; off_hand: Therazane's Touch; ranged: Bonecreeper Stylus

No-known-source sample (15 of 1492, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

### Band 60, raid preset (undead, 230005203000000000-50000000000000000-253510130101301221)

Set DPS (verified): 690.6. Weights run: 3.2s. Verify run: 24.5s. 1492 eligible items had no known source.

Race sweep: undead 690.6 ± 0.7, troll 687.7 ± 0.6, orc 687.6 ± 0.6 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.169 ± 0.008, crit=0.677 ± 0.019 per rating point (14 rating = 1%, 9.483 per %), hit=1.393 ± 0.068 per rating point (10 rating = 1%, 13.933 per %), spell_haste=10.125 ± 0.297, spell_penetration=not significant (0.000 ± 0.000), frost_power=0.815 ± 0.002, spirit=not significant (-0.002 ± 0.002), mp5=not significant (-0.002 ± 0.003)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 46.9 spell_power points (24.58 DPS) | yes | Warlord's Silk Cowl (231601, -0.83 DPS) [pvp]; Sorcerer's Crown (226935, -5.08 DPS, sim-verified) [quest]; Champion's Silk Cowl (227105, -7.02 DPS) [pvp] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 24.3 spell_power points (12.72 DPS) | yes | Star of Mystaria (12103, -3.39 DPS, sim-verified) [dungeon]; Arcane Crystal Pendant (20037, -3.81 DPS) [quest]; Emberfury Talisman (12929, -4.61 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 28.7 spell_power points (15.02 DPS) | yes | Warlord's Silk Amice (231594, -0.60 DPS) [pvp]; Champion's Silk Mantle (227104, -1.22 DPS) [pvp]; Argent Shoulders (19059, -1.93 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -4.10 DPS, sim-verified) [world]; Spritecaster Cape (11623, -8.52 DPS) [dungeon]; Frostwolf Advisor's Cloak (19085, -9.05 DPS) [rep] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Robes of Dark Summons (280057, -2.76 DPS, sim-verified) [dungeon]; Warlord's Silk Raiment (231596, -3.22 DPS) [pvp]; Robe of Winter Night (14136, -8.84 DPS) [crafted] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 23.4 spell_power points (12.23 DPS) | yes | Runecloth Cuffs (254123, -5.58 DPS) [crafted]; Netherfroth Cuffs (254063, -6.06 DPS) [crafted]; Manacle Cuffs (11962, -7.24 DPS) [quest] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 29.7 spell_power points (15.53 DPS) | yes | Sorcerer's Gauntlets (226930, +0.00 DPS) [quest]; General's Silk Handguards (16540, -0.33 DPS) [vendor]; General's Silk Gauntlets (231599, -0.33 DPS) [vendor] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 27.6 spell_power points (14.47 DPS) | yes | Defiler's Cloth Girdle (20163, -1.64 DPS) [rep]; Magician's Cord (272393, -2.39 DPS) [vendor]; Frostwolf Cloth Belt (19090, -4.15 DPS) [rep] |
| legs | Skyshroud Leggings (13170) | Blackrock Spire: Highlord Omokk [dungeon] | 32.0 spell_power points (16.77 DPS) | yes | Legionnaire's Silk Legguards (227107, +0.00 DPS) [pvp]; General's Silk Trousers (231595, +0.00 DPS) [pvp]; Outrider's Silk Leggings (22747, -0.43 DPS) [rep] |
| feet | First Sergeant's Dreadweave Boots (220909) | PvP rank 5 · First Sergeant · Horde [vendor] | 23.5 spell_power points (12.28 DPS) | yes | General's Silk Boots (231597, +0.00 DPS) [pvp]; Blood Guard's Silk Walkers (227110, -0.40 DPS) [pvp]; Omnicast Boots (11822, -0.75 DPS) [dungeon] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -1.84 DPS) [rep]; Don Mauricio's Band of Domination (22433, -3.38 DPS) [dungeon]; Naglering (11669, -12.77 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -0.98 DPS) [rep]; Don Mauricio's Band of Domination (22433, -2.52 DPS) [dungeon]; Maiden's Circle (13001, -3.20 DPS) [world_drop] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -7.09 DPS, sim-verified) [crafted] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+3.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, -2.13 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -3.62 DPS, sim-verified) [crafted]; Zarla's Snack Pouch (276744, -3.67 DPS) [dungeon] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -2.96 DPS) [pvp]; Lord Valthalak's Staff of Command (22335, -10.49 DPS) [dungeon]; Headmaster's Charge (13937, -10.70 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Biting Cold (19108) | The Legend of Korrak [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -0.63 DPS) [dungeon]; Ritssyn's Wand of Bad Mojo (22408, -1.07 DPS) [dungeon]; Oblivion's Touch (18761, -1.50 DPS) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robe of the Archmage; wrist: Dryad's Wrist Bindings; hands: Gloves of Spell Mastery; legs: Skyshroud Leggings; feet: First Sergeant's Dreadweave Boots; finger1: Rune Band of Wizardry; finger2: Channeler's Ring; trinket1: Eye of the Beast; trinket2: Weakness Analyzer; main_hand: Ironbark Staff; ranged: Wand of Biting Cold

No-known-source sample (15 of 1492, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

