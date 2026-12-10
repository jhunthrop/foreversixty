# Leveling BiS: Holy

Prototype output of `sim/cmd/leveling-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 20 (human, 000000000000000000-03502001000000000-00000000000000000)

Set DPS (verified): 41.8. Weights run: 34.0s. Verify run: 198.2s. 203 eligible items had no known source.

Race sweep: human 41.8 ± 0.0, gnome 40.4 ± 0.0, night-elf 39.1 ± 0.0, dwarf 38.7 ± 0.0 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.059, intellect=0.970 ± 0.011, spirit=1.046 ± 0.015, mp5=2.052 ± 0.012, crit=0.070 ± 0.005 per rating point (14 rating = 1%, 0.977 per %), spell_haste=not significant (-0.118 ± 0.066)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Pristine Circlet (253949) | Tailoring [crafted] | 18.0 healing_power points (1.69 DPS) | yes | Flying Tiger Goggles (4368, -1.30 DPS) [crafted]; Shadow Goggles (4373, -1.35 DPS, sim-verified) [crafted] |
| neck | Scholarly Pendant (277203) | Friend of the Library [quest] | 2.1 healing_power points (0.20 DPS) | yes | Tarnished Locket (279870, -0.54 DPS, sim-verified) [quest] |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 13.7 healing_power points (1.29 DPS) | yes | Reinforced Woolen Shoulders (4315, -0.68 DPS, sim-verified) [crafted]; Slime-encrusted Pads (6461, -0.71 DPS) [dungeon]; Double-Stitched Woolen Shoulders (4314, -0.91 DPS) [crafted] |
| back | Caretaker's Cape (20428) | Silverwing Sentinels [rep] | sim-verified (41.8 DPS) | yes | Heavy Woolen Cloak (4311, -0.52 DPS, sim-verified) [crafted]; Pearl-clasped Cloak (5542, -0.58 DPS) [crafted]; Spirit Cloak (4792, -0.65 DPS) [vendor] |
| chest | Filigreed Pristine Gown (253901) | Tailoring [crafted] | 21.0 healing_power points (1.97 DPS) | yes | Corsair's Overshirt (5202, -0.15 DPS) [dungeon]; Scholarly Robes (2034, -0.51 DPS) [dungeon]; Robe of the Moccasin (6465, -0.59 DPS, sim-verified) [dungeon] |
| wrist | Mindthrust Bracers (1974) | Shadowfang Keep [dungeon] | 11.0 healing_power points (1.03 DPS) | yes | Bright Bracers (3647, -0.67 DPS) [world_drop]; Seer's Cuffs (3645, -0.75 DPS) [dungeon]; Repurposed Hair Band (281256, -1.67 DPS, sim-verified) [quest] |
| hands | Pristine Gloves (253913) | Tailoring [crafted] | 13.9 healing_power points (1.31 DPS) | yes | Bright Gloves (3066, -0.55 DPS) [world_drop]; Serpent Gloves (5970, -0.65 DPS) [dungeon]; Magefist Gloves (12977, -0.88 DPS, sim-verified) [world_drop] |
| waist | Pristine Sash (253925) | Tailoring [crafted] | 14.9 healing_power points (1.40 DPS) | yes | Novice Ardent's Sash (253887, -0.49 DPS, sim-verified) [crafted]; Keller's Girdle (2911, -0.67 DPS) [world_drop]; Novice Arcanist's Sash (253885, -0.75 DPS) [crafted] |
| legs | Filigreed Pristine Leggings (253937) | Tailoring [crafted] | 28.0 healing_power points (2.63 DPS) | yes | Colorful Kilt (10048, -1.67 DPS) [crafted]; Filigreed Silky Leggings (253939, -1.69 DPS) [crafted]; Darkweave Breeches (12987, -2.23 DPS, sim-verified) [world_drop] |
| feet | Pristine Boots (253889) | Tailoring [crafted] | 11.9 healing_power points (1.12 DPS) | yes | Red Woolen Boots (4313, -0.25 DPS) [crafted]; Spidersilk Boots (4320, -0.28 DPS, sim-verified) [crafted]; Kimbra Boots (6191, -0.46 DPS) [quest] |
| finger1 | Lorekeeper's Ring (20431) | Silverwing Sentinels [rep] | 9.1 healing_power points (0.86 DPS) | yes | Band of Purification (12996, -0.27 DPS) [world_drop]; Lavishly Jeweled Ring (1156, -0.31 DPS) [dungeon]; Volcanic Rock Ring (12053, -0.58 DPS) [world_drop] |
| finger2 | Minor Channeling Ring (1449) | WANTED: Chok'sul [quest] | 6.9 healing_power points (0.65 DPS) | yes | Lavishly Jeweled Ring (1156, -0.11 DPS) [dungeon]; Volcanic Rock Ring (12053, -0.38 DPS) [world_drop]; Band of Purification (12996, -0.43 DPS, sim-verified) [world_drop] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Staff of Westfall (2042) | The Defias Brotherhood [quest] | 59.1 healing_power points (5.56 DPS) | yes | Living Root (6631, -1.11 DPS, sim-verified) [dungeon]; Staff of the Blessed Seer (2271, -1.94 DPS) [dungeon]; Evocator's Blade (2567, -2.25 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Sable Wand (7607) (or Dwarven Flamestick (5241)) | Underground Assault [quest] | 2.1 healing_power points (0.20 DPS) | yes | Dwarven Flamestick (5241, +0.00 DPS) [quest]; Sizzle Stick (8071, -0.01 DPS) [quest]; Greater Magic Wand (11288, -0.01 DPS) [crafted] |

**New at 20:** head: Pristine Circlet; neck: Scholarly Pendant; shoulder: Magician's Mantle; back: Caretaker's Cape; chest: Filigreed Pristine Gown; wrist: Mindthrust Bracers; hands: Pristine Gloves; waist: Pristine Sash; legs: Filigreed Pristine Leggings; feet: Pristine Boots; finger1: Lorekeeper's Ring; finger2: Minor Channeling Ring; main_hand: Staff of Westfall; ranged: Sable Wand

No-known-source sample (15 of 203, see the JSON for more): 1189 Overseer's Ring; 2664 Spinner Fang; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 6360 Steelscale Crushfish; 6478 Rat Stompers; 8350 The 1 Ring; 14148 Crystalline Cuffs; 14149 Subterranean Cape; 14150 Robe of Evocation; 14151 Chanting Blade

### Band 30 (human, 000000000000000000-33502003030110000-00000000000000000)

Set DPS (verified): 76.2. Weights run: 33.5s. Verify run: 221.9s. 326 eligible items had no known source.

Race sweep: human 76.2 ± 0.0, gnome 72.2 ± 0.0, night-elf 70.4 ± 0.0, dwarf 69.8 ± 0.0 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.172, intellect=1.233 ± 0.021, spirit=0.456 ± 0.024, mp5=3.155 ± 0.039, crit=0.207 ± 0.015 per rating point (14 rating = 1%, 2.901 per %), spell_haste=not significant (-0.002 ± 0.191)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Holy Shroud (2721) | World drop [world_drop] | 35.7 healing_power points (4.24 DPS) | yes | Filigreed Pristine Circlet (253975, -1.15 DPS, sim-verified) [crafted]; Enchanter's Cowl (4322, -2.06 DPS) [crafted]; Pristine Circlet (253949, -2.10 DPS) [crafted] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 7.4 healing_power points (0.88 DPS) | yes | Crystal Starfire Medallion (5003, -0.13 DPS) [world_drop]; Seal of the Expedition (271920, -0.15 DPS) [rep]; Kaleidoscope Chain (13084, -0.21 DPS, sim-verified) [world_drop] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 20.1 healing_power points (2.38 DPS) | yes | Death Speaker Mantle (6685, -0.11 DPS, sim-verified) [dungeon]; Magician's Mantle (12998, -0.47 DPS) [world_drop]; Feline Mantle (3748, -0.74 DPS) [dungeon] |
| back | Caretaker's Cape (19533) | Silverwing Sentinels [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Expeditionary's Cape (271923, -0.43 DPS) [rep]; Glowing Thresher Cape (6901, -0.50 DPS) [dungeon]; Repairman's Cape (9605, -0.50 DPS, sim-verified) [quest] |
| chest | Death Speaker Robes (6682) | Razorfen Kraul: Death Speaker Jargba [dungeon] | 33.6 healing_power points (3.98 DPS) | yes | Pristine Gown (253961, -0.42 DPS, sim-verified) [crafted]; Beguiler Robes (7728, -0.73 DPS) [dungeon]; Green Silk Armor (7065, -1.01 DPS) [crafted] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 18.5 healing_power points (2.19 DPS) | yes | Mindthrust Bracers (1974, -0.49 DPS, sim-verified) [dungeon]; Glowing Magical Bracelets (13106, -1.02 DPS) [world_drop]; Nightsky Wristbands (6407, -1.15 DPS) [world_drop] |
| hands | Truefaith Gloves (7049) | Tailoring [crafted] | 18.7 healing_power points (2.22 DPS) | yes | Pristine Gloves (253913, -0.59 DPS, sim-verified) [crafted]; Hotshot Pilot's Gloves (9491, -0.78 DPS) [dungeon]; Gloves of Old (9395, -0.84 DPS) [world_drop] |
| waist | Pristine Sash (253925) | Tailoring [crafted] | 15.9 healing_power points (1.89 DPS) | yes | Highlander's Cloth Girdle (20099, -0.15 DPS) [rep]; Crimson Silk Belt (7055, -0.15 DPS) [crafted]; Belt of Arugal (6392, -0.36 DPS, sim-verified) [dungeon] |
| legs | Pristine Leggings (253987) | Tailoring [crafted] | 32.9 healing_power points (3.90 DPS) | yes | Filigreed Pristine Leggings (253937, -0.58 DPS, sim-verified) [crafted]; Leech Pants (6910, -1.44 DPS) [dungeon]; Earthen Leggings (253999, -1.53 DPS) [crafted] |
| feet | Gilded Slippers (254001) | Tailoring [crafted] | 30.5 healing_power points (3.61 DPS) | yes | Acidic Walkers (9454, -1.99 DPS, sim-verified) [dungeon]; Pristine Boots (253889, -2.10 DPS) [crafted]; Spidersilk Boots (4320, -2.20 DPS) [crafted] |
| finger1 | Runemender's Seal (273031) | Arcane Anomaly [world] | 19.1 healing_power points (2.27 DPS) | yes | Lorekeeper's Ring (19525, -0.69 DPS) [rep]; Electrocutioner Lagnut (9447, -0.82 DPS) [dungeon]; Snake Hoop (6750, -0.83 DPS) [quest] |
| finger2 | Ring of Power Regulation (273030) | Excavation Site: Wetlands: Relic Guardian [dungeon] | 15.5 healing_power points (1.83 DPS) | yes | Lorekeeper's Ring (19525, -0.26 DPS) [rep]; Electrocutioner Lagnut (9447, -0.39 DPS) [dungeon]; Snake Hoop (6750, -0.39 DPS) [quest] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Death Speaker Scepter (2816) | Razorfen Kraul: Death Speaker Jargba [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Odo's Ley Staff (6318, -1.25 DPS) [dungeon]; Staff of Westfall (2042, -1.32 DPS) [quest]; Staff of the Friar (3415, -3.72 DPS, sim-verified) [dungeon] |
| off_hand | Orb of Mystic Insight (249394) | Enchanting [crafted] | sim-verified (+0.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Eye of Paleth (2943, -0.17 DPS) [quest]; Orb of Souls (249395, -0.40 DPS, sim-verified) [crafted]; Orb of Mistmantle (13031, -0.42 DPS) [world_drop] |
| ranged | Thunderwood (13062) | World drop [world_drop] | sim-verified (+0.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Wand of Eventide (5214, -0.12 DPS) [world_drop]; Greater Mystic Wand (217287, -0.12 DPS) [crafted]; Wand of Mana Concentration (273043, -0.46 DPS, sim-verified) [world] |

**New at 30:** head: Holy Shroud; neck: Archmagister's Faceted Pendant; shoulder: Bloodmage Mantle; back: Caretaker's Cape; chest: Death Speaker Robes; wrist: Spidertank Oilrag; hands: Truefaith Gloves; legs: Pristine Leggings; feet: Gilded Slippers; finger1: Runemender's Seal; finger2: Ring of Power Regulation; main_hand: Death Speaker Scepter; off_hand: Orb of Mystic Insight; ranged: Thunderwood

No-known-source sample (15 of 326, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5971 Feathered Cape; 6360 Steelscale Crushfish

### Band 40 (human, 000000000000000000-33502003030121431-00000000000000000)

Set DPS (verified): 178.8. Weights run: 53.0s. Verify run: 353.1s. 442 eligible items had no known source.

Race sweep: human 178.8 ± 0.2, gnome 174.9 ± 0.2, night-elf 173.2 ± 0.2, dwarf 172.3 ± 0.2 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.140, intellect=1.054 ± 0.031, spirit=1.065 ± 0.030, mp5=1.830 ± 0.033, crit=0.159 ± 0.015 per rating point (14 rating = 1%, 2.230 per %), spell_haste=not significant (0.171 ± 0.146)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Papal Fez (9431) | Uldaman [dungeon] | 49.5 healing_power points (7.06 DPS) | yes | Whitemane's Chapeau (7720, -0.99 DPS, sim-verified) [dungeon]; Holy Shroud (2721, -1.44 DPS) [world_drop]; Earthen Silk Hood (254015, -2.40 DPS) [crafted] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | 28.4 healing_power points (4.06 DPS) | yes | Black Horn Necklace (279863, -1.03 DPS, sim-verified) [dungeon]; Triune Amulet (7722, -1.85 DPS) [dungeon]; Necklace of Calisea (1714, -1.94 DPS) [dungeon] |
| shoulder | Inquisitor's Shawl (19507) | Scarlet Monastery: High Inquisitor Fairbanks [dungeon] | 35.7 healing_power points (5.09 DPS) | yes | Mantle of Doan (7712, -1.98 DPS) [dungeon]; Earthen Silk Shoulders (254033, -2.27 DPS, sim-verified) [crafted]; Green Silken Shoulders (7057, -2.30 DPS) [crafted] |
| back | Priestess Cloak (274613) | The Drowned City: Var'Taka [dungeon] | sim-verified (+1.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Caretaker's Cape (19533, -1.50 DPS) [rep]; Expeditionary's Cape (271922, -1.71 DPS) [rep] |
| chest | Stormcloth Vest (10020) | Tailoring [crafted] | 66.5 healing_power points (9.49 DPS) | yes | Death's Head Vestment (10581, -3.75 DPS) [dungeon]; Civinad Robes (9623, -3.96 DPS) [quest]; Dreamweave Vest (10021, -5.62 DPS, sim-verified) [crafted] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | sim-verified (+0.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Earthen Silk Cuffs (254019, -0.43 DPS, sim-verified) [crafted]; Mindthrust Bracers (1974, -0.53 DPS) [dungeon]; Silkstream Cuffs (16791, -0.71 DPS) [quest] |
| hands | Dreamweave Gloves (10019) | Tailoring [crafted] | 29.7 healing_power points (4.23 DPS) | yes | Gilded Handwraps (254021, -0.04 DPS) [crafted]; Earthen Silk Gloves (254017, -0.45 DPS) [crafted]; Stormcloth Gloves (10011, -0.86 DPS) [crafted] |
| waist | Gilded Cord (254037) | Tailoring [crafted] | 36.8 healing_power points (5.25 DPS) | yes | Big-Belly Belt (286429, -0.18 DPS) [dungeon]; Deathmage Sash (10771, -2.00 DPS) [dungeon]; Highlander's Cloth Girdle (20098, -2.65 DPS) [rep] |
| legs | Stoneweaver Leggings (9407) | Uldaman: Ironaya [dungeon] | 41.2 healing_power points (5.88 DPS) | yes | Stormcloth Pants (10010, -1.46 DPS) [crafted]; Pristine Leggings (253987, -1.47 DPS, sim-verified) [crafted]; Filigreed Pristine Leggings (253937, -1.80 DPS) [crafted] |
| feet | Gilded Slippers (254001) | Tailoring [crafted] | 31.6 healing_power points (4.51 DPS) | yes | Earthen Silk Slippers (254013, -1.02 DPS) [crafted]; Furen's Boots (13100, -1.03 DPS) [world_drop]; Thoughtcast Boots (10578, -1.49 DPS, sim-verified) [dungeon] |
| finger1 | Band of Bossman (286428) | Krol'dok Stronghold: Bossman Toof [dungeon] | 27.3 healing_power points (3.90 DPS) | yes | Electrocutioner Lagnut (9447, -1.55 DPS) [dungeon]; Philanthropist's Ring (281635, -1.72 DPS) [quest]; Lorekeeper's Ring (19524, -1.83 DPS) [rep] |
| finger2 | Runemender's Seal (273031) | Arcane Anomaly [world] | 21.7 healing_power points (3.10 DPS) | yes | Electrocutioner Lagnut (9447, -0.84 DPS, sim-verified) [dungeon]; Philanthropist's Ring (281635, -0.92 DPS) [quest]; Lorekeeper's Ring (19524, -1.03 DPS) [rep] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+4.5 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Enriched Seal (271905) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Hand of Righteousness (7721) | Scarlet Monastery: High Inquisitor Whitemane [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodspine Staff (274606, -4.59 DPS) [dungeon]; Death Speaker Scepter (2816, -4.93 DPS) [dungeon]; Staff of Jordan (873, -8.23 DPS, sim-verified) [world_drop] |
| off_hand | Orb of Lorica (11262) | In the Name of the Light [quest] | 28.5 healing_power points (4.07 DPS) | yes | Beacon of Hope (9393, -0.68 DPS, sim-verified) [dungeon]; Orb of Souls (249395, -1.31 DPS) [crafted]; Orb of the Forgotten Seer (7685, -2.07 DPS) [dungeon] |
| ranged | Jaina's Firestarter (13064) | World drop [world_drop] | 9.5 healing_power points (1.36 DPS) | yes | Captain Rackmore's Tiller (16789, -0.05 DPS) [quest]; Earthen Rod (9381, -0.07 DPS) [dungeon]; Wand of Mana Concentration (273043, -0.23 DPS) [world] |

**New at 40:** head: Papal Fez; neck: Glowing Eye of Mordresh; shoulder: Inquisitor's Shawl; back: Priestess Cloak; chest: Stormcloth Vest; hands: Dreamweave Gloves; waist: Gilded Cord; legs: Stoneweaver Leggings; finger1: Band of Bossman; finger2: Runemender's Seal; trinket1: Ankh of Life; trinket2: Enriched Seal; main_hand: Hand of Righteousness; off_hand: Orb of Lorica; ranged: Jaina's Firestarter

No-known-source sample (15 of 442, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring; 5010 Inscribed Gold Ring

### Band 50 (human, 005005000000000000-33502003030121431-00000000000000000)

Set DPS (verified): 259.6. Weights run: 56.6s. Verify run: 491.3s. 575 eligible items had no known source.

Race sweep: human 259.4 ± 0.2, gnome 253.4 ± 0.2, night-elf 249.0 ± 0.2, dwarf 247.2 ± 0.2 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.401, intellect=1.043 ± 0.063, spirit=0.455 ± 0.056, mp5=1.149 ± 0.060, crit=0.273 ± 0.045 per rating point (14 rating = 1%, 3.827 per %), spell_haste=not significant (0.163 ± 0.619)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Cassandra's Grace (13102) | World drop [world_drop] | 48.1 healing_power points (13.04 DPS) | yes | Knight-Lieutenant's Satin Cover (220896, +0.00 DPS) [vendor]; Soulcatcher Halo (10630, -1.13 DPS, sim-verified) [dungeon]; Papal Fez (9431, -1.16 DPS) [dungeon] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | 28.3 healing_power points (7.69 DPS) | yes | Gemshard Heart (17707, -1.24 DPS, sim-verified) [dungeon]; Black Horn Necklace (279863, -1.72 DPS) [dungeon]; Horizon Choker (13085, -3.23 DPS) [world_drop] |
| shoulder | Mantle of Lost Hope (22234) | Blackrock Depths: Lord Roccor [dungeon] | 42.1 healing_power points (11.41 DPS) | yes | Knight-Lieutenant's Satin Pads (220894, -1.37 DPS) [vendor]; Inquisitor's Shawl (19507, -1.77 DPS) [dungeon]; Nethergeld Shoulders (254049, -2.72 DPS, sim-verified) [crafted] |
| back | Priestess Cloak (274613) | The Drowned City: Var'Taka [dungeon] | sim-verified (+1.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Spritecaster Cape (11623, -0.54 DPS) [dungeon]; Caretaker's Cape (19532, -1.28 DPS) [rep] |
| chest | Stormcloth Vest (10020) | Tailoring [crafted] | 61.6 healing_power points (16.72 DPS) | yes | Robes of Insight (940, -1.05 DPS, sim-verified) [world_drop]; Embrace of the Wind Serpent (12462, -1.24 DPS) [world]; Knight's Satin Armor (220892, -4.52 DPS) [vendor] |
| wrist | Nethergeld Cuffs (254061) | Tailoring [crafted] | 29.6 healing_power points (8.02 DPS) | yes | Aristocratic Cuffs (12546, -1.38 DPS, sim-verified) [dungeon]; Bloodband Bracers (11469, -3.75 DPS) [quest]; Shizzle's Nozzle Wiper (11917, -4.26 DPS) [quest] |
| hands | Gilded Gloves (254095) | Tailoring [crafted] | 43.1 healing_power points (11.68 DPS) | yes | Earthenweave Gloves (254075, -3.27 DPS) [crafted]; Sergeant Major's Satin Gloves (220897, -3.28 DPS, sim-verified) [vendor]; Jumanza Grips (18083, -3.57 DPS) [dungeon] |
| waist | Gilded Waistcord (254081) | Tailoring [crafted] | 38.4 healing_power points (10.41 DPS) | yes | Dawnspire Cord (12466, -0.65 DPS, sim-verified) [dungeon]; Gilded Cord (254037, -1.44 DPS) [crafted]; Earthenweave Cord (254077, -2.00 DPS) [crafted] |
| legs | Senior Designer's Pantaloons (11841) | Blackrock Depths: General Angerforge [dungeon] | 52.5 healing_power points (14.23 DPS) | yes | Knight's Satin Leggings (220893, -2.71 DPS, sim-verified) [vendor]; Kilt of the Atal'ai Prophet (10807, -4.48 DPS) [dungeon]; Stoneweaver Leggings (9407, -5.07 DPS) [dungeon] |
| feet | Gilded Sandals (254107) | Tailoring [crafted] | 40.4 healing_power points (10.95 DPS) | yes | Sergeant Major's Satin Boots (220895, -1.99 DPS, sim-verified) [vendor]; Vinerot Sandals (17748, -2.29 DPS) [dungeon]; Earthenweave Boots (254093, -2.54 DPS) [crafted] |
| finger1 | Band of Bossman (286428) | Krol'dok Stronghold: Bossman Toof [dungeon] | 24.3 healing_power points (6.58 DPS) | yes | Cyclopean Band (11824, -1.67 DPS) [dungeon]; Runemender's Seal (273031, -1.71 DPS) [world]; Lorekeeper's Ring (19523, -2.08 DPS) [rep] |
| finger2 | Brainlash (6440) | Zul'Farrak [dungeon] | 23.7 healing_power points (6.43 DPS) | yes | Cyclopean Band (11824, -0.88 DPS, sim-verified) [dungeon]; Runemender's Seal (273031, -1.55 DPS) [world]; Lorekeeper's Ring (19523, -1.93 DPS) [rep] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+5.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Blessed Prayer Beads (19990, +0.00 DPS) [quest]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Enriched Seal (271903) | Theramore Expeditionary Force [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Blessed Prayer Beads (19990, +0.00 DPS) [quest]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Charstone Dirk (17710, -7.60 DPS, sim-verified) [dungeon]; Resurgence Rod (17743, -16.19 DPS) [quest]; Dreamstaff (249454, -19.17 DPS) [crafted] |
| off_hand | - | - |  |  |  |
| ranged | Charged Lightning Rod (11860) | Ledger from Tanaris [quest] | 9.2 healing_power points (2.49 DPS) | yes | Earthen Rod (9381, -0.05 DPS) [dungeon]; Lesser Eternal Wand (249232, -0.32 DPS) [crafted]; Jaina's Firestarter (13064, -0.42 DPS) [world_drop] |

**New at 50:** head: Cassandra's Grace; shoulder: Mantle of Lost Hope; wrist: Nethergeld Cuffs; hands: Gilded Gloves; waist: Gilded Waistcord; legs: Senior Designer's Pantaloons; feet: Gilded Sandals; finger2: Brainlash; trinket2: Enriched Seal; main_hand: Glowing Brightwood Staff; ranged: Charged Lightning Rod

No-known-source sample (15 of 575, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60 (human, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 426.2. Weights run: 52.7s. Verify run: 1302.6s. 1557 eligible items had no known source.

Race sweep: human 426.0 ± 0.3, gnome 412.4 ± 0.3, night-elf 400.4 ± 0.3, dwarf 397.3 ± 0.3 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.107, intellect=1.156 ± 0.057, spirit=3.420 ± 0.079, mp5=5.941 ± 0.096, crit=0.329 ± 0.019 per rating point (14 rating = 1%, 4.612 per %), spell_haste=not significant (0.573 ± 0.393)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | 112.0 healing_power points (20.36 DPS) | yes | Field Marshal's Satin Hood (231622, +0.00 DPS) [vendor]; Lieutenant Commander's Satin Hood (227121, -0.60 DPS) [pvp]; Mooncloth Circlet (14140, -1.76 DPS) [crafted] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 73.0 healing_power points (13.28 DPS) | yes | Dragon's Eye (10829, -1.58 DPS) [dungeon]; Animated Chain Necklace (18723, -2.92 DPS) [dungeon]; Heart of the Fiend (13960, -3.06 DPS) [dungeon] |
| shoulder | Mantle of the Scarlet Crusade (22405) | Stratholme: Cannon Master Willey [dungeon] | 74.9 healing_power points (13.62 DPS) | yes | Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Mooncloth Shoulders (14139, -0.05 DPS) [crafted]; Field Marshal's Satin Mantle (231628, -1.05 DPS) [pvp] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Featherskin Cape (10843, +0.00 DPS) [world]; Soulwoven Drape (276072, +0.00 DPS) [dungeon]; Caretaker's Cape (19530, -0.25 DPS) [rep] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 147.2 healing_power points (26.76 DPS) | yes | Robes of the Exalted (13346, -2.26 DPS) [dungeon]; Truefaith Vestments (14154, -3.54 DPS) [crafted]; Field Marshal's Satin Tunic (231624, -4.00 DPS) [vendor] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wyrmthalak's Shackles (13958, +0.00 DPS) [quest]; Earthenweave Cuffs (254131, -1.79 DPS) [crafted]; Marshal's Satin Bracers (17606, -1.79 DPS) [pvp] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | 98.3 healing_power points (17.87 DPS) | yes | Hands of the Exalted Herald (12554, -2.04 DPS) [dungeon]; Devout Gloves (16692, -2.47 DPS) [dungeon]; Swarmtender's Gloves (275607, -2.52 DPS) [crafted] |
| waist | Virtuous Belt (226948) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Penitent's Cinch (272394, +0.00 DPS) [vendor]; Wisdom of the Timbermaw (19047, -1.82 DPS) [crafted]; Marshal's Satin Sash (17609, -1.83 DPS) [pvp] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | 120.0 healing_power points (21.82 DPS) | yes | Marshal's Satin Legguards (231626, -1.08 DPS) [vendor]; Wolfshear Leggings (13206, -1.55 DPS) [dungeon]; Rainstrider Leggings (11123, -2.38 DPS) [quest] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 84.6 healing_power points (15.39 DPS) | yes | Devout Sandals (16691, -0.72 DPS) [dungeon]; Faith Healer's Boots (22247, -1.04 DPS) [dungeon]; Mistwalker Boots (10629, -2.56 DPS) [dungeon] |
| finger1 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -0.23 DPS) [vendor]; The Postmaster's Seal (13392, -0.39 DPS) [dungeon]; Band of the Hierophant (13096, -1.90 DPS) [world_drop] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -0.23 DPS) [vendor]; The Postmaster's Seal (13392, -0.38 DPS) [dungeon]; Band of the Hierophant (13096, -1.90 DPS) [world_drop] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, -0.62 DPS) [dungeon]; Shard of the Splithooves (10659, -0.98 DPS) [quest]; Evonice's Landin' Pilla (18951, -1.24 DPS) [quest] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, -1.80 DPS) [dungeon]; Shard of the Splithooves (10659, -2.16 DPS) [quest]; Evonice's Landin' Pilla (18951, -2.42 DPS) [quest] |
| main_hand | Redemption (22406) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Warhammer (23454, +0.00 DPS) [vendor]; Staff of Metanoia (22394, -2.86 DPS) [dungeon]; Glowing Brightwood Staff (812, -5.28 DPS) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Eternal Light (22254) | Blackrock Depths: Watchman Doomgrip [dungeon] | 27.8 healing_power points (5.06 DPS) | yes | Cairnstone Sliver (9654, -0.90 DPS) [quest]; Jaina's Firestarter (13064, -1.93 DPS) [world_drop]; Oblivion's Touch (18761, -1.95 DPS) [dungeon] |

**New at 60:** head: Virtuous Crown; neck: Jeweled Amulet of Cainwyn; shoulder: Mantle of the Scarlet Crusade; back: Drape of Recovery; chest: Embrace of the Wind Serpent; wrist: Virtuous Bracers; hands: Virtuous Mitts; waist: Virtuous Belt; legs: Devout Skirt; feet: Mooncloth Boots; finger1: Rosewine Circle; finger2: Band of Mending; trinket2: Burst of Knowledge; main_hand: Redemption; ranged: Wand of Eternal Light

No-known-source sample (15 of 1557, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (human, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 895.7. Weights run: 31.7s. Verify run: 655.9s. 1557 eligible items had no known source.

Race sweep: human 895.4 ± 0.5, gnome 882.3 ± 0.5, night-elf 867.3 ± 0.5, dwarf 864.0 ± 0.5 (heal_score); the guide race human is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.650, intellect=1.138 ± 0.096, spirit=1.426 ± 0.096, mp5=3.165 ± 0.104, crit=0.734 ± 0.088 per rating point (14 rating = 1%, 10.271 per %), spell_haste=not significant (-0.118 ± 1.681)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | 85.4 healing_power points (30.29 DPS) | yes | Field Marshal's Satin Hood (231622, +0.00 DPS) [vendor]; Lieutenant Commander's Satin Hood (227121, -1.77 DPS) [pvp]; Field Marshal's Headdress (17602, -2.80 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 52.7 healing_power points (18.70 DPS) | yes | Animated Chain Necklace (18723, -3.46 DPS) [dungeon]; Amulet of the Redeemed (22327, -5.30 DPS) [dungeon]; Tooth of Gnarr (13141, -5.58 DPS) [dungeon] |
| shoulder | Mooncloth Shoulders (14139) | Tailoring [crafted] | 52.7 healing_power points (18.68 DPS) | yes | Lieutenant Commander's Satin Mantle (227119, +0.00 DPS) [pvp]; Field Marshal's Satin Mantle (231628, +0.00 DPS) [pvp]; Mantle of Lost Hope (22234, -0.53 DPS) [dungeon] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Caretaker's Cape (19530, -2.22 DPS) [rep]; Soulwoven Drape (276072, -2.32 DPS) [dungeon]; Gracious Cape (18743, -3.44 DPS) [dungeon] |
| chest | Truefaith Vestments (14154) | Tailoring [crafted] | 95.8 healing_power points (33.96 DPS) | yes | Field Marshal's Satin Tunic (231624, +0.00 DPS) [vendor]; Embrace of the Wind Serpent (12462, -3.07 DPS) [world]; Virtuous Robe (226945, -3.17 DPS) [quest] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | 43.9 healing_power points (15.57 DPS) | yes | Wyrmthalak's Shackles (13958, -0.90 DPS) [quest]; Dryad's Wrist Bindings (19595, -1.01 DPS) [rep]; Earthenweave Cuffs (254131, -2.72 DPS) [crafted] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of the Exalted Herald (12554, +0.00 DPS) [dungeon]; Marshal's Satin Handwraps (231623, -1.20 DPS) [vendor]; Theramore Handwraps (271945, -2.64 DPS) [rep] |
| waist | Virtuous Belt (226948) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wisdom of the Timbermaw (19047, +0.00 DPS) [crafted]; Penitent's Cinch (272394, -0.36 DPS) [vendor]; Marshal's Satin Sash (17609, -3.78 DPS) [pvp] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | 73.9 healing_power points (26.19 DPS) | yes | Knight-Captain's Satin Legguards (227125, +0.00 DPS) [pvp]; Marshal's Satin Legguards (231626, +0.00 DPS) [vendor]; Senior Designer's Pantaloons (11841, -1.15 DPS) [dungeon] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 58.5 healing_power points (20.73 DPS) | yes | Marshal's Satin Walkers (231627, +0.00 DPS) [vendor]; Faith Healer's Boots (22247, -1.31 DPS) [dungeon]; Devout Sandals (16691, -4.20 DPS) [dungeon] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -1.61 DPS) [dungeon]; Blessed Band of Light (272407, -1.81 DPS) [vendor]; Band of the Damned (276073, -4.06 DPS) [dungeon] |
| finger2 | Fordring's Seal (16058) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -0.30 DPS) [dungeon]; Blessed Band of Light (272407, -0.50 DPS) [vendor]; Band of the Damned (276073, -2.75 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Serenity Field (272439, -1.53 DPS) [vendor]; Shard of the Splithooves (10659, -2.24 DPS) [quest]; Weakness Analyzer (272438, -2.60 DPS) [vendor] |
| trinket2 | Dormant Heart of the Mountain (249473) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, +0.00 DPS) [quest]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Redemption (22406, -3.46 DPS) [dungeon]; Staff of Metanoia (22394, -4.40 DPS) [dungeon]; Argent Crusader (13249, -4.41 DPS) [quest] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Eternal Light (22254) | Blackrock Depths: Watchman Doomgrip [dungeon] | 22.2 healing_power points (7.86 DPS) | yes | Oblivion's Touch (18761, -1.84 DPS) [dungeon]; Brilliant Wand (249385, -1.84 DPS) [crafted]; Bonecreeper Stylus (13938, -1.94 DPS) [dungeon] |

**New at 60:** head: Virtuous Crown; neck: Jeweled Amulet of Cainwyn; shoulder: Mooncloth Shoulders; back: Drape of Recovery; chest: Truefaith Vestments; wrist: Virtuous Bracers; hands: Virtuous Mitts; waist: Virtuous Belt; legs: Devout Skirt; feet: Mooncloth Boots; finger1: Band of Mending; finger2: Fordring's Seal; trinket1: Burst of Knowledge; trinket2: Dormant Heart of the Mountain; ranged: Wand of Eternal Light

No-known-source sample (15 of 1557, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

## Horde

### Band 20 (undead, 000000000000000000-03502001000000000-00000000000000000)

Set DPS (verified): 41.0. Weights run: 34.0s. Verify run: 186.3s. 196 eligible items had no known source.

Race sweep: undead 41.0 ± 0.0, troll 37.3 ± 0.0 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.059, intellect=0.970 ± 0.011, spirit=1.046 ± 0.015, mp5=2.052 ± 0.012, crit=0.070 ± 0.005 per rating point (14 rating = 1%, 0.977 per %), spell_haste=not significant (-0.118 ± 0.066)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Pristine Circlet (253949) | Tailoring [crafted] | 18.0 healing_power points (1.69 DPS) | yes | Flying Tiger Goggles (4368, -1.30 DPS) [crafted]; Shadow Goggles (4373, -1.94 DPS, sim-verified) [crafted] |
| neck | Scholarly Pendant (277203) | Friend of the Library [quest] | sim-verified (+0.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Roadwatcher's Confidence (281265, -0.18 DPS, sim-verified) [quest] |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 13.7 healing_power points (1.29 DPS) | yes | Reinforced Woolen Shoulders (4315, -0.68 DPS, sim-verified) [crafted]; Slime-encrusted Pads (6461, -0.71 DPS) [dungeon]; Double-Stitched Woolen Shoulders (4314, -0.91 DPS) [crafted] |
| back | Battle Healer's Cloak (20427) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Pearl-clasped Cloak (5542, -0.58 DPS) [crafted]; Spirit Cloak (4792, -0.65 DPS) [vendor]; Heavy Woolen Cloak (4311, -0.71 DPS, sim-verified) [crafted] |
| chest | Filigreed Pristine Gown (253901) | Tailoring [crafted] | 21.0 healing_power points (1.97 DPS) | yes | Corsair's Overshirt (5202, -0.15 DPS) [dungeon]; Scholarly Robes (2034, -0.51 DPS) [dungeon]; Robe of the Moccasin (6465, -0.75 DPS, sim-verified) [dungeon] |
| wrist | Mindthrust Bracers (1974) | Shadowfang Keep [dungeon] | 11.0 healing_power points (1.03 DPS) | yes | Crystalline Cuffs (14148, -0.74 DPS) [dungeon]; Seer's Cuffs (3645, -0.75 DPS) [dungeon]; Bright Bracers (3647, -1.68 DPS, sim-verified) [world_drop] |
| hands | Pristine Gloves (253913) | Tailoring [crafted] | 13.9 healing_power points (1.31 DPS) | yes | Bright Gloves (3066, -0.55 DPS) [world_drop]; Serpent Gloves (5970, -0.65 DPS) [dungeon]; Magefist Gloves (12977, -1.11 DPS, sim-verified) [world_drop] |
| waist | Pristine Sash (253925) | Tailoring [crafted] | 14.9 healing_power points (1.40 DPS) | yes | Keller's Girdle (2911, -0.67 DPS) [world_drop]; Novice Arcanist's Sash (253885, -0.75 DPS) [crafted]; Novice Ardent's Sash (253887, -0.82 DPS, sim-verified) [crafted] |
| legs | Filigreed Pristine Leggings (253937) | Tailoring [crafted] | 28.0 healing_power points (2.63 DPS) | yes | Colorful Kilt (10048, -1.67 DPS) [crafted]; Filigreed Silky Leggings (253939, -1.69 DPS) [crafted]; Darkweave Breeches (12987, -2.06 DPS, sim-verified) [world_drop] |
| feet | Pristine Boots (253889) | Tailoring [crafted] | 11.9 healing_power points (1.12 DPS) | yes | Red Woolen Boots (4313, -0.25 DPS) [crafted]; Spidersilk Boots (4320, -0.36 DPS, sim-verified) [crafted]; Smoldering Boots (3076, -0.53 DPS) [world] |
| finger1 | Advisor's Ring (20426) | Warsong Outriders [rep] | 9.1 healing_power points (0.86 DPS) | yes | Lavishly Jeweled Ring (1156, -0.31 DPS) [dungeon]; Loop of Sacrifice (281673, -0.40 DPS) [quest]; Volcanic Rock Ring (12053, -0.58 DPS) [world_drop] |
| finger2 | Band of Purification (12996) | World drop [world_drop] | 6.3 healing_power points (0.59 DPS) | yes | Loop of Sacrifice (281673, -0.13 DPS) [quest]; Volcanic Rock Ring (12053, -0.32 DPS) [world_drop]; Lavishly Jeweled Ring (1156, -0.75 DPS, sim-verified) [dungeon] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Living Root (6631) | Wailing Caverns: Verdan the Everliving [dungeon] | 50.2 healing_power points (4.72 DPS) | yes | Gnarled Necromancer's Staff (251534, -1.29 DPS) [quest]; Staff of the Blessed Seer (2271, -1.36 DPS, sim-verified) [dungeon]; Evocator's Blade (2567, -1.42 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Sizzle Stick (8071) (or Greater Magic Wand (11288), Torchlight Wand (5240)) | Deviate Eradication [quest] | 2.0 healing_power points (0.19 DPS) | yes | Torchlight Wand (5240, +0.00 DPS) [quest]; Greater Magic Wand (11288, +0.00 DPS) [crafted]; Wand of Decay (5252, -0.01 DPS) [quest] |

**New at 20:** head: Pristine Circlet; neck: Scholarly Pendant; shoulder: Magician's Mantle; back: Battle Healer's Cloak; chest: Filigreed Pristine Gown; wrist: Mindthrust Bracers; hands: Pristine Gloves; waist: Pristine Sash; legs: Filigreed Pristine Leggings; feet: Pristine Boots; finger1: Advisor's Ring; finger2: Band of Purification; main_hand: Living Root; ranged: Sizzle Stick

No-known-source sample (15 of 196, see the JSON for more): 1189 Overseer's Ring; 1832 Lucky Trousers; 2664 Spinner Fang; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 6360 Steelscale Crushfish; 6478 Rat Stompers; 8350 The 1 Ring; 14389 Durability Shoulderpads; 15401 Welldrip Gloves; 16604 Moon Robes of Elune; 16605 Friar's Robes of the Light; 18862 Insignia of the Alliance; 20425 Advisor's Gnarled Staff

### Band 30 (undead, 000000000000000000-33502003030110000-00000000000000000)

Set DPS (verified): 79.3. Weights run: 33.5s. Verify run: 214.3s. 319 eligible items had no known source.

Race sweep: undead 79.4 ± 0.0, troll 70.8 ± 0.0 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.033, intellect=0.773 ± 0.012, spirit=1.025 ± 0.014, mp5=2.011 ± 0.011, crit=0.081 ± 0.004 per rating point (14 rating = 1%, 1.127 per %), spell_haste=not significant (0.023 ± 0.075)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Holy Shroud (2721) | World drop [world_drop] | 39.2 healing_power points (4.51 DPS) | yes | Filigreed Pristine Circlet (253975, -1.98 DPS) [crafted]; Pristine Circlet (253949, -2.44 DPS) [crafted]; Nightsky Cowl (4039, -2.85 DPS) [world_drop] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Pendant of Myzrael (4614, +0.00 DPS) [dungeon]; Crystal Starfire Medallion (5003, +0.00 DPS) [world_drop]; Kaleidoscope Chain (13084, +0.00 DPS) [world_drop] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 16.0 healing_power points (1.84 DPS) | yes | Death Speaker Mantle (6685, -0.17 DPS) [dungeon]; Ghostly Mantle (3324, -0.44 DPS) [quest]; Magician's Mantle (12998, -0.46 DPS) [world_drop] |
| back | Battle Healer's Cloak (19529) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Glowing Thresher Cape (6901, -0.22 DPS) [dungeon]; Darkspear Raider's Cloak (272078, -0.90 DPS) [vendor]; Windsong Drape (15468, -0.92 DPS) [quest] |
| chest | Death Speaker Robes (6682) | Razorfen Kraul: Death Speaker Jargba [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Pristine Gown (253961, +0.00 DPS) [crafted]; Beguiler Robes (7728, -0.23 DPS) [dungeon]; Robes of Arugal (6324, -0.50 DPS) [dungeon] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 15.0 healing_power points (1.73 DPS) | yes | Mindthrust Bracers (1974, -0.59 DPS) [dungeon]; Nightsky Wristbands (6407, -0.84 DPS) [world_drop]; Glowing Magical Bracelets (13106, -1.02 DPS) [world_drop] |
| hands | Truefaith Gloves (7049) | Tailoring [crafted] | 17.3 healing_power points (2.00 DPS) | yes | Gloves of Old (9395, -0.13 DPS) [world_drop]; Pristine Gloves (253913, -0.46 DPS) [crafted]; Gloves of Meditation (4318, -0.59 DPS) [crafted] |
| waist | Belt of Arugal (6392) | Shadowfang Keep: Archmage Arugal [dungeon] | 16.4 healing_power points (1.90 DPS) | yes | Pristine Sash (253925, -0.27 DPS) [crafted]; Defiler's Cloth Girdle (20164, -0.36 DPS) [rep]; Crimson Silk Belt (7055, -0.58 DPS) [crafted] |
| legs | Pristine Leggings (253987) | Tailoring [crafted] | 32.5 healing_power points (3.75 DPS) | yes | Filigreed Pristine Leggings (253937, -0.67 DPS) [crafted]; Earthen Leggings (253999, -0.72 DPS) [crafted]; Gaze Dreamer Pants (6903, -1.30 DPS) [dungeon] |
| feet | Gilded Slippers (254001) | Tailoring [crafted] | 29.5 healing_power points (3.40 DPS) | yes | Acidic Walkers (9454, -1.64 DPS) [dungeon]; Boots of the Enchanter (4325, -1.88 DPS) [crafted]; Glinteye Slippers (273024, -1.89 DPS) [dungeon] |
| finger1 | Runemender's Seal (273031) | Arcane Anomaly [world] | 19.8 healing_power points (2.28 DPS) | yes | Electrocutioner Lagnut (9447, -0.42 DPS) [dungeon]; Ring of Power Regulation (273030, -0.89 DPS) [dungeon]; Advisor's Ring (19521, -1.01 DPS) [rep] |
| finger2 | Solid Gold Band (279845) | Opportunistic Education [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Electrocutioner Lagnut (9447, +0.00 DPS) [dungeon]; Ring of Power Regulation (273030, -0.47 DPS) [dungeon]; Advisor's Ring (19521, -0.59 DPS) [rep] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Death Speaker Scepter (2816) | Razorfen Kraul: Death Speaker Jargba [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Staff of the Friar (3415, -0.16 DPS) [dungeon]; Odo's Ley Staff (6318, -0.43 DPS) [dungeon]; Living Root (6631, -2.06 DPS) [dungeon] |
| off_hand | Orb of Mystic Insight (249394) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Orb of Mistmantle (13031, +0.00 DPS) [world_drop]; Orb of Souls (249395, +0.00 DPS) [crafted]; Satyr's Rod (15962, -0.57 DPS) [world_drop] |
| ranged | Wand of Mana Concentration (273043) | Arcanic Enigma [world] | 7.1 healing_power points (0.82 DPS) | yes | Thunderwood (13062, -0.13 DPS) [world_drop]; Wand of Eventide (5214, -0.24 DPS) [world_drop]; Greater Mystic Wand (217287, -0.24 DPS) [crafted] |

**New at 30:** head: Holy Shroud; neck: Archmagister's Faceted Pendant; shoulder: Bloodmage Mantle; back: Battle Healer's Cloak; chest: Death Speaker Robes; wrist: Spidertank Oilrag; hands: Truefaith Gloves; waist: Belt of Arugal; legs: Pristine Leggings; feet: Gilded Slippers; finger1: Runemender's Seal; finger2: Solid Gold Band; main_hand: Death Speaker Scepter; off_hand: Orb of Mystic Insight; ranged: Wand of Mana Concentration

No-known-source sample (15 of 319, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5971 Feathered Cape; 6360 Steelscale Crushfish; 6478 Rat Stompers; 8350 The 1 Ring

### Band 40 (undead, 000000000000000000-33502003030121431-00000000000000000)

Set DPS (verified): 185.4. Weights run: 53.0s. Verify run: 352.1s. 435 eligible items had no known source.

Race sweep: undead 185.3 ± 0.2, troll 171.1 ± 0.2 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.446, intellect=0.907 ± 0.058, spirit=1.179 ± 0.057, mp5=2.196 ± 0.061, crit=0.223 ± 0.045 per rating point (14 rating = 1%, 3.128 per %), spell_haste=not significant (0.188 ± 0.506)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Papal Fez (9431) | Uldaman [dungeon] | 48.0 healing_power points (10.27 DPS) | yes | Whitemane's Chapeau (7720, -0.94 DPS, sim-verified) [dungeon]; Holy Shroud (2721, -1.70 DPS) [world_drop]; Earthen Silk Hood (254015, -3.04 DPS) [crafted] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | 27.3 healing_power points (5.83 DPS) | yes | Black Horn Necklace (279863, -1.23 DPS, sim-verified) [dungeon]; Triune Amulet (7722, -2.35 DPS) [dungeon]; Necklace of Calisea (1714, -2.70 DPS) [dungeon] |
| shoulder | Inquisitor's Shawl (19507) | Scarlet Monastery: High Inquisitor Fairbanks [dungeon] | 33.8 healing_power points (7.22 DPS) | yes | Earthen Silk Shoulders (254033, -2.26 DPS, sim-verified) [crafted]; Mantle of Doan (7712, -2.55 DPS) [dungeon]; Green Silken Shoulders (7057, -3.38 DPS) [crafted] |
| back | Priestess Cloak (274613) | The Drowned City: Var'Taka [dungeon] | sim-verified (+2.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Battle Healer's Cloak (19529, -2.19 DPS) [rep]; Glowing Thresher Cape (6901, -2.46 DPS) [dungeon] |
| chest | Stormcloth Vest (10020) | Tailoring [crafted] | 67.4 healing_power points (14.41 DPS) | yes | Dreamweave Vest (10021, -5.65 DPS, sim-verified) [crafted]; Death's Head Vestment (10581, -5.74 DPS) [dungeon]; Civinad Robes (9623, -5.83 DPS) [quest] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | sim-verified (+0.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Earthen Silk Cuffs (254019, -0.42 DPS, sim-verified) [crafted]; Radiant Silver Bracers (4545, -0.93 DPS) [quest]; Mindthrust Bracers (1974, -0.95 DPS) [dungeon] |
| hands | Dreamweave Gloves (10019) | Tailoring [crafted] | 29.9 healing_power points (6.39 DPS) | yes | Gilded Handwraps (254021, -0.33 DPS) [crafted]; Earthen Silk Gloves (254017, -0.52 DPS) [crafted]; Stormcloth Gloves (10011, -1.71 DPS) [crafted] |
| waist | Big-Belly Belt (286429) | Krol'dok Stronghold: Bossman Toof [dungeon] | 36.6 healing_power points (7.83 DPS) | yes | Gilded Cord (254037, -0.06 DPS) [crafted]; Deathmage Sash (10771, -3.42 DPS) [dungeon]; Windchaser Cinch (14435, -4.01 DPS) [world_drop] |
| legs | Stoneweaver Leggings (9407) | Uldaman: Ironaya [dungeon] | 41.4 healing_power points (8.85 DPS) | yes | Pristine Leggings (253987, -1.29 DPS, sim-verified) [crafted]; Stormcloth Pants (10010, -1.86 DPS) [crafted]; Filigreed Pristine Leggings (253937, -2.83 DPS) [crafted] |
| feet | Gilded Slippers (254001) | Tailoring [crafted] | 31.1 healing_power points (6.64 DPS) | yes | Thoughtcast Boots (10578, -1.13 DPS, sim-verified) [dungeon]; Earthen Silk Slippers (254013, -1.24 DPS) [crafted]; Furen's Boots (13100, -1.25 DPS) [world_drop] |
| finger1 | Band of Bossman (286428) | Krol'dok Stronghold: Bossman Toof [dungeon] | 27.9 healing_power points (5.96 DPS) | yes | Electrocutioner Lagnut (9447, -2.27 DPS) [dungeon]; Solid Gold Band (279845, -2.35 DPS) [quest]; Advisor's Ring (19520, -2.63 DPS) [rep] |
| finger2 | Runemender's Seal (273031) | Arcane Anomaly [world] | 21.5 healing_power points (4.60 DPS) | yes | Solid Gold Band (279845, -0.99 DPS) [quest]; Electrocutioner Lagnut (9447, -1.02 DPS, sim-verified) [dungeon]; Advisor's Ring (19520, -1.27 DPS) [rep] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+4.4 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Darkspear Voodoo Seal (272059) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Hand of Righteousness (7721) | Scarlet Monastery: High Inquisitor Whitemane [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodspine Staff (274606, -7.12 DPS) [dungeon]; Staff of the Friar (3415, -7.39 DPS) [dungeon]; Staff of Jordan (873, -7.62 DPS, sim-verified) [world_drop] |
| off_hand | Beacon of Hope (9393) | Uldaman [dungeon] | 26.7 healing_power points (5.71 DPS) | yes | Prophetic Cane (6803, -0.50 DPS, sim-verified) [quest]; Orb of Souls (249395, -1.42 DPS) [crafted]; Omega Orb (7749, -2.38 DPS) [quest] |
| ranged | Captain Rackmore's Tiller (16789) | Claim Rackmore's Treasure! [quest] | 9.5 healing_power points (2.04 DPS) | yes | Earthen Rod (9381, -0.11 DPS) [dungeon]; Jaina's Firestarter (13064, -0.12 DPS) [world_drop]; Wand of Mana Concentration (273043, -0.32 DPS) [world] |

**New at 40:** head: Papal Fez; neck: Glowing Eye of Mordresh; shoulder: Inquisitor's Shawl; back: Priestess Cloak; chest: Stormcloth Vest; hands: Dreamweave Gloves; waist: Big-Belly Belt; legs: Stoneweaver Leggings; finger1: Band of Bossman; finger2: Runemender's Seal; trinket1: Ankh of Life; trinket2: Darkspear Voodoo Seal; main_hand: Hand of Righteousness; off_hand: Beacon of Hope; ranged: Captain Rackmore's Tiller

No-known-source sample (15 of 435, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring; 5010 Inscribed Gold Ring; 5742 Gemstone Dagger; 5743 Prismstone Ring

### Band 50 (undead, 005005000000000000-33502003030121431-00000000000000000)

Set DPS (verified): 275.1. Weights run: 56.6s. Verify run: 490.0s. 568 eligible items had no known source.

Race sweep: undead 274.9 ± 0.2, troll 247.5 ± 0.2 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.401, intellect=1.043 ± 0.063, spirit=0.455 ± 0.056, mp5=1.149 ± 0.060, crit=0.273 ± 0.045 per rating point (14 rating = 1%, 3.827 per %), spell_haste=not significant (0.163 ± 0.619)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Cassandra's Grace (13102) | World drop [world_drop] | 48.1 healing_power points (13.04 DPS) | yes | Blood Guard's Satin Cover (220899, +0.00 DPS) [vendor]; Papal Fez (9431, -1.16 DPS) [dungeon]; Soulcatcher Halo (10630, -1.51 DPS, sim-verified) [dungeon] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | 28.3 healing_power points (7.69 DPS) | yes | Gemshard Heart (17707, -1.07 DPS) [dungeon]; Black Horn Necklace (279863, -1.72 DPS) [dungeon]; Horizon Choker (13085, -3.23 DPS) [world_drop] |
| shoulder | Mantle of Lost Hope (22234) | Blackrock Depths: Lord Roccor [dungeon] | 42.1 healing_power points (11.41 DPS) | yes | Blood Guard's Satin Pads (220901, -1.37 DPS) [vendor]; Inquisitor's Shawl (19507, -1.77 DPS) [dungeon]; Nethergeld Shoulders (254049, -3.16 DPS, sim-verified) [crafted] |
| back | Priestess Cloak (274613) | The Drowned City: Var'Taka [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Spritecaster Cape (11623, -0.54 DPS) [dungeon]; Deep Woodlands Cloak (19121, -0.98 DPS) [quest]; Battle Healer's Cloak (19527, -2.02 DPS, sim-verified) [rep] |
| chest | Stormcloth Vest (10020) | Tailoring [crafted] | 61.6 healing_power points (16.72 DPS) | yes | Robes of Insight (940, -0.95 DPS, sim-verified) [world_drop]; Embrace of the Wind Serpent (12462, -1.24 DPS) [world]; Stone Guard's Satin Armor (220903, -4.52 DPS) [vendor] |
| wrist | Nethergeld Cuffs (254061) | Tailoring [crafted] | 29.6 healing_power points (8.02 DPS) | yes | Aristocratic Cuffs (12546, -1.60 DPS, sim-verified) [dungeon]; Bloodband Bracers (11469, -3.75 DPS) [quest]; Shizzle's Nozzle Wiper (11917, -4.26 DPS) [quest] |
| hands | Gilded Gloves (254095) | Tailoring [crafted] | 43.1 healing_power points (11.68 DPS) | yes | Greenleaf Handwraps (19116, -2.60 DPS) [quest]; Earthenweave Gloves (254075, -3.27 DPS) [crafted]; First Sergeant's Satin Gloves (220898, -4.24 DPS, sim-verified) [vendor] |
| waist | Dawnspire Cord (12466) | Sunken Temple: Morphaz [dungeon] | sim-verified (+0.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Gilded Waistcord (254081, -0.47 DPS, sim-verified) [crafted]; Gilded Cord (254037, -1.29 DPS) [crafted]; Earthenweave Cord (254077, -1.85 DPS) [crafted] |
| legs | Senior Designer's Pantaloons (11841) | Blackrock Depths: General Angerforge [dungeon] | 52.5 healing_power points (14.23 DPS) | yes | Stone Guard's Satin Leggings (220902, -2.91 DPS, sim-verified) [vendor]; Kilt of the Atal'ai Prophet (10807, -4.48 DPS) [dungeon]; Stoneweaver Leggings (9407, -5.07 DPS) [dungeon] |
| feet | Gilded Sandals (254107) | Tailoring [crafted] | 40.4 healing_power points (10.95 DPS) | yes | First Sergeant's Satin Boots (220900, -1.44 DPS, sim-verified) [vendor]; Vinerot Sandals (17748, -2.29 DPS) [dungeon]; Earthenweave Boots (254093, -2.54 DPS) [crafted] |
| finger1 | Band of Bossman (286428) | Krol'dok Stronghold: Bossman Toof [dungeon] | 24.3 healing_power points (6.58 DPS) | yes | Cyclopean Band (11824, -1.67 DPS) [dungeon]; Runemender's Seal (273031, -1.71 DPS) [world]; Advisor's Ring (19519, -2.08 DPS) [rep] |
| finger2 | Brainlash (6440) | Zul'Farrak [dungeon] | 23.7 healing_power points (6.43 DPS) | yes | Cyclopean Band (11824, -1.44 DPS, sim-verified) [dungeon]; Runemender's Seal (273031, -1.55 DPS) [world]; Advisor's Ring (19519, -1.93 DPS) [rep] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+2.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Blessed Prayer Beads (19990, +0.00 DPS) [quest]; Darkspear Voodoo Seal (272061, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Uther's Strength (11302) | World drop [world_drop] | sim-verified (+0.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Dormant Heart of the Mountain (249473, -0.64 DPS, sim-verified) [crafted]; Blessed Prayer Beads (19990, -1.90 DPS) [quest]; Zarla's Snack Pouch (276744, -1.90 DPS) [dungeon] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Charstone Dirk (17710, -8.29 DPS, sim-verified) [dungeon]; Resurgence Rod (17743, -16.19 DPS) [quest]; Dreamstaff (249454, -19.17 DPS) [crafted] |
| off_hand | - | - |  |  |  |
| ranged | Charged Lightning Rod (11860) | Ledger from Tanaris [quest] | 9.2 healing_power points (2.49 DPS) | yes | Earthen Rod (9381, -0.05 DPS) [dungeon]; Dancing Flame (6806, -0.27 DPS) [quest]; Lesser Eternal Wand (249232, -0.32 DPS) [crafted] |

**New at 50:** head: Cassandra's Grace; shoulder: Mantle of Lost Hope; wrist: Nethergeld Cuffs; hands: Gilded Gloves; waist: Dawnspire Cord; legs: Senior Designer's Pantaloons; feet: Gilded Sandals; finger2: Brainlash; trinket2: Uther's Strength; main_hand: Glowing Brightwood Staff; ranged: Charged Lightning Rod

No-known-source sample (15 of 568, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 60 (undead, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 436.4. Weights run: 52.7s. Verify run: 1285.2s. 1552 eligible items had no known source.

Race sweep: undead 436.4 ± 0.3, troll 397.7 ± 0.3 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.107, intellect=1.156 ± 0.057, spirit=3.420 ± 0.079, mp5=5.941 ± 0.096, crit=0.329 ± 0.019 per rating point (14 rating = 1%, 4.612 per %), spell_haste=not significant (0.573 ± 0.393)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | 112.0 healing_power points (20.36 DPS) | yes | Warlord's Satin Hood (231635, +0.00 DPS) [vendor]; Champion's Satin Hood (227118, -0.60 DPS) [pvp]; Mooncloth Circlet (14140, -3.25 DPS, sim-verified) [crafted] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 73.0 healing_power points (13.28 DPS) | yes | Animated Chain Necklace (18723, -2.92 DPS) [dungeon]; Heart of the Fiend (13960, -3.06 DPS) [dungeon]; Dragon's Eye (10829, -4.13 DPS, sim-verified) [dungeon] |
| shoulder | Mantle of the Scarlet Crusade (22405) | Stratholme: Cannon Master Willey [dungeon] | 74.9 healing_power points (13.62 DPS) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Mooncloth Shoulders (14139, -0.05 DPS) [crafted]; Warlord's Satin Mantle (231631, -1.05 DPS) [pvp] |
| back | Soulwoven Drape (276072) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Featherskin Cape (10843, -0.65 DPS, sim-verified) [world]; Drape of Recovery (272413, -1.14 DPS) [vendor]; Battle Healer's Cloak (19526, -1.40 DPS) [rep] |
| chest | Embrace of the Wind Serpent (12462) | Avatar of Hakkar [world] | 147.2 healing_power points (26.76 DPS) | yes | Robes of the Exalted (13346, -2.67 DPS, sim-verified) [dungeon]; Truefaith Vestments (14154, -3.54 DPS) [crafted]; Warlord's Satin Tunic (231632, -4.00 DPS) [vendor] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | sim-verified (+10.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Earthenweave Cuffs (254131, -1.79 DPS) [crafted]; General's Satin Bracers (17619, -1.79 DPS) [pvp]; Wyrmthalak's Shackles (13958, -10.55 DPS, sim-verified) [quest] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | 98.3 healing_power points (17.87 DPS) | yes | Hands of the Exalted Herald (12554, -1.83 DPS, sim-verified) [dungeon]; Devout Gloves (16692, -2.47 DPS) [dungeon]; Swarmtender's Gloves (275607, -2.52 DPS) [crafted] |
| waist | Virtuous Belt (226948) | Just Compensation [quest] | sim-verified (+10.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Wisdom of the Timbermaw (19047, -1.82 DPS) [crafted]; General's Satin Cinch (17621, -1.83 DPS) [pvp]; Penitent's Cinch (272394, -10.36 DPS, sim-verified) [vendor] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | 120.0 healing_power points (21.82 DPS) | yes | General's Satin Legguards (231634, -1.08 DPS) [vendor]; Rainstrider Leggings (11123, -2.38 DPS) [quest]; Wolfshear Leggings (13206, -2.77 DPS, sim-verified) [dungeon] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 84.6 healing_power points (15.39 DPS) | yes | Faith Healer's Boots (22247, -1.04 DPS) [dungeon]; Devout Sandals (16691, -1.31 DPS, sim-verified) [dungeon]; Mistwalker Boots (10629, -2.56 DPS) [dungeon] |
| finger1 | Rosewine Circle (13178) | Blackrock Spire: Urok Doomhowl [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blessed Band of Light (272407, -0.23 DPS) [vendor]; The Postmaster's Seal (13392, -0.39 DPS) [dungeon]; Naglering (11669, -18.75 DPS, sim-verified) [dungeon] |
| finger2 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | The Postmaster's Seal (13392, -0.38 DPS) [dungeon]; Blessed Band of Light (272407, -0.93 DPS, sim-verified) [vendor]; Royal Seal of Alexis (18022, -1.86 DPS) [quest] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lucky Shovelnose Tuft (280060, -1.80 DPS) [dungeon]; Evonice's Landin' Pilla (18951, -2.42 DPS) [quest]; Shard of the Splithooves (10659, -18.94 DPS, sim-verified) [quest] |
| trinket2 | Ankh of Life (1713) | World drop [world_drop] | sim-verified (+1.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Lucky Shovelnose Tuft (280060, -0.62 DPS) [dungeon]; Evonice's Landin' Pilla (18951, -1.24 DPS) [quest]; Shard of the Splithooves (10659, -1.34 DPS, sim-verified) [quest] |
| main_hand | Redemption (22406) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's Battle Mace (23464, +0.00 DPS) [vendor]; Glowing Brightwood Staff (812, -5.28 DPS) [world_drop]; Staff of Metanoia (22394, -10.53 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Eternal Light (22254) | Blackrock Depths: Watchman Doomgrip [dungeon] | 27.8 healing_power points (5.06 DPS) | yes | Jaina's Firestarter (13064, -1.93 DPS) [world_drop]; Oblivion's Touch (18761, -1.95 DPS) [dungeon]; Chillnail Splinter (10704, -2.90 DPS, sim-verified) [quest] |

**New at 60:** head: Virtuous Crown; neck: Jeweled Amulet of Cainwyn; shoulder: Mantle of the Scarlet Crusade; back: Soulwoven Drape; chest: Embrace of the Wind Serpent; wrist: Virtuous Bracers; hands: Virtuous Mitts; waist: Virtuous Belt; legs: Devout Skirt; feet: Mooncloth Boots; finger1: Rosewine Circle; finger2: Band of Mending; trinket1: Burst of Knowledge; trinket2: Ankh of Life; main_hand: Redemption; ranged: Wand of Eternal Light

No-known-source sample (15 of 1552, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 60, raid preset (undead, 005005031030000000-33505003030121431-00000000000000000)

Set DPS (verified): 908.4. Weights run: 31.7s. Verify run: 632.5s. 1552 eligible items had no known source.

Race sweep: undead 908.9 ± 0.5, troll 863.3 ± 0.5 (heal_score); the guide race undead is best.

Stat weights (normalized to healing_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): healing_power=1.000 ± 0.650, intellect=1.138 ± 0.096, spirit=1.426 ± 0.096, mp5=3.165 ± 0.104, crit=0.734 ± 0.088 per rating point (14 rating = 1%, 10.271 per %), spell_haste=not significant (-0.118 ± 1.681)

| Slot | Item | Source | Score (healing_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | 85.4 healing_power points (30.29 DPS) | yes | Warlord's Satin Hood (231635, +0.00 DPS) [vendor]; Champion's Satin Hood (227118, -1.77 DPS) [pvp]; Warlord's Satin Cowl (17623, -2.80 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 52.7 healing_power points (18.70 DPS) | yes | Animated Chain Necklace (18723, -3.46 DPS) [dungeon]; Amulet of the Redeemed (22327, -5.30 DPS) [dungeon]; Tooth of Gnarr (13141, -5.58 DPS) [dungeon] |
| shoulder | Mooncloth Shoulders (14139) | Tailoring [crafted] | 52.7 healing_power points (18.68 DPS) | yes | Champion's Satin Mantle (227120, +0.00 DPS) [pvp]; Warlord's Satin Mantle (231631, +0.00 DPS) [pvp]; Mantle of Lost Hope (22234, -0.53 DPS) [dungeon] |
| back | Drape of Recovery (272413) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battle Healer's Cloak (19526, -2.22 DPS) [rep]; Soulwoven Drape (276072, -2.32 DPS) [dungeon]; Gracious Cape (18743, -3.44 DPS) [dungeon] |
| chest | Truefaith Vestments (14154) | Tailoring [crafted] | 95.8 healing_power points (33.96 DPS) | yes | Warlord's Satin Tunic (231632, +0.00 DPS) [vendor]; Embrace of the Wind Serpent (12462, -3.07 DPS) [world]; Virtuous Robe (226945, -3.17 DPS) [quest] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | 43.9 healing_power points (15.57 DPS) | yes | Wyrmthalak's Shackles (13958, -0.90 DPS) [quest]; Dryad's Wrist Bindings (19595, -1.01 DPS) [rep]; Earthenweave Cuffs (254131, -2.72 DPS) [crafted] |
| hands | Virtuous Mitts (226950) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of the Exalted Herald (12554, +0.00 DPS) [dungeon]; General's Satin Handwraps (231633, -1.20 DPS) [vendor]; Raider Handwraps (272097, -2.64 DPS) [vendor] |
| waist | Virtuous Belt (226948) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wisdom of the Timbermaw (19047, +0.00 DPS) [crafted]; Penitent's Cinch (272394, -0.36 DPS) [vendor]; General's Satin Cinch (17621, -3.78 DPS) [pvp] |
| legs | Devout Skirt (16694) | Stratholme: Baron Rivendare [dungeon] | 73.9 healing_power points (26.19 DPS) | yes | Legionnaire's Satin Legguards (227123, +0.00 DPS) [pvp]; General's Satin Legguards (231634, +0.00 DPS) [vendor]; Senior Designer's Pantaloons (11841, -1.15 DPS) [dungeon] |
| feet | Mooncloth Boots (15802) | Tailoring [crafted] | 58.5 healing_power points (20.73 DPS) | yes | General's Satin Walkers (231630, +0.00 DPS) [vendor]; Faith Healer's Boots (22247, -1.31 DPS) [dungeon]; Devout Sandals (16691, -4.20 DPS) [dungeon] |
| finger1 | Band of Mending (22334) | Stratholme: Balnazzar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -1.61 DPS) [dungeon]; Blessed Band of Light (272407, -1.81 DPS) [vendor]; Band of the Damned (276073, -4.06 DPS) [dungeon] |
| finger2 | Fordring's Seal (16058) | In Dreams [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rosewine Circle (13178, -0.30 DPS) [dungeon]; Blessed Band of Light (272407, -0.50 DPS) [vendor]; Band of the Damned (276073, -2.75 DPS) [dungeon] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Serenity Field (272439, -1.53 DPS) [vendor]; Shard of the Splithooves (10659, -2.24 DPS) [quest]; Weakness Analyzer (272438, -2.60 DPS) [vendor] |
| trinket2 | Dormant Heart of the Mountain (249473) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shard of the Splithooves (10659, +0.00 DPS) [quest]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Serenity Field (272439, +0.00 DPS) [vendor] |
| main_hand | Glowing Brightwood Staff (812) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Redemption (22406, -3.46 DPS) [dungeon]; Staff of Metanoia (22394, -4.40 DPS) [dungeon]; Argent Crusader (13249, -4.41 DPS) [quest] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Eternal Light (22254) | Blackrock Depths: Watchman Doomgrip [dungeon] | 22.2 healing_power points (7.86 DPS) | yes | Oblivion's Touch (18761, -1.84 DPS) [dungeon]; Brilliant Wand (249385, -1.84 DPS) [crafted]; Bonecreeper Stylus (13938, -1.94 DPS) [dungeon] |

**New at 60:** head: Virtuous Crown; neck: Jeweled Amulet of Cainwyn; shoulder: Mooncloth Shoulders; back: Drape of Recovery; chest: Truefaith Vestments; wrist: Virtuous Bracers; hands: Virtuous Mitts; waist: Virtuous Belt; legs: Devout Skirt; feet: Mooncloth Boots; finger1: Band of Mending; finger2: Fordring's Seal; trinket1: Burst of Knowledge; trinket2: Dormant Heart of the Mountain; ranged: Wand of Eternal Light

No-known-source sample (15 of 1552, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

