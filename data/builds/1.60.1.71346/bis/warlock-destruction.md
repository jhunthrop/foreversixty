# Leveling BiS: Destruction

Prototype output of `sim/cmd/leveling-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 20 (human, 00000000000000000-0000000000000000000-0050230100000000)

Set DPS (verified): 62.9. Weights run: 4.4s. Verify run: 5.8s. 199 eligible items had no known source.

Race sweep: gnome 62.9 ± 0.0, human 62.9 ± 0.0 (dps); gnome beats the guide race human by 0.0 (0.01%) ± 0.1, inside error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.106 ± 0.003, crit=0.026 ± 0.001 per rating point (14 rating = 1%, 0.365 per %), hit=0.061 ± 0.003 per rating point (10 rating = 1%, 0.605 per %), spell_haste=0.259 ± 0.026, spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.800 ± 0.001, fire_power=0.200 ± 0.000, spirit=0.142 ± 0.035

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shadow Circlet (253955) | Tailoring [crafted] | 8.8 spell_power points (2.60 DPS) | yes | Pristine Circlet (253949, -0.97 DPS, sim-verified) [crafted]; Flame Circlet (253953, -1.95 DPS) [crafted]; Shadow Goggles (4373, -2.19 DPS) [crafted] |
| neck | Scholarly Pendant (277203) | Friend of the Library [quest] | 0.3 spell_power points (0.08 DPS) | yes | Tarnished Locket (279870, +0.00 DPS) [quest] |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 6.0 spell_power points (1.76 DPS) | yes | Reinforced Woolen Shoulders (4315, -0.26 DPS, sim-verified) [crafted]; Double-Stitched Woolen Shoulders (4314, -0.58 DPS) [crafted] |
| back | Heavy Woolen Cloak (4311) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Caretaker's Cape (20428, -0.45 DPS, sim-verified) [rep]; Black Whelp Cloak (7283, -0.46 DPS) [crafted]; Pearl-clasped Cloak (5542, -0.67 DPS) [crafted] |
| chest | Necrology Robes (2292) | Shadowfang Keep [dungeon] | 11.7 spell_power points (3.47 DPS) | yes | Filigreed Shadow Gown (253907, -1.05 DPS, sim-verified) [crafted]; Filigreed Pristine Gown (253901, -1.71 DPS) [crafted]; Scholarly Robes (2034, -2.08 DPS) [dungeon] |
| wrist | Mindthrust Bracers (1974) | Shadowfang Keep [dungeon] | sim-verified (+0.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Repurposed Hair Band (281256, -0.01 DPS) [quest]; Bright Bracers (3647, -0.03 DPS) [world_drop]; Windsong Bangles (263336, -0.18 DPS, sim-verified) [quest] |
| hands | Serpent Gloves (5970) | Wailing Caverns: Lord Serpentis [dungeon] | 7.0 spell_power points (2.07 DPS) | yes | Gnoll Casting Gloves (892, -0.32 DPS, sim-verified) [world]; Shadow Gloves (253919, -0.32 DPS) [crafted]; Pristine Gloves (253913, -0.79 DPS) [crafted] |
| waist | Shadow Sash (253931) | Tailoring [crafted] | 6.0 spell_power points (1.78 DPS) | yes | Novice Arcanist's Sash (253885, -0.50 DPS) [crafted]; Pristine Sash (253925, -0.56 DPS, sim-verified) [crafted]; Novice Ardent's Sash (253887, -0.97 DPS) [crafted] |
| legs | Filigreed Shadow Leggings (253943) | Tailoring [crafted] | 10.0 spell_power points (2.96 DPS) | yes | Silk-threaded Trousers (1929, -0.89 DPS) [dungeon]; Filigreed Pristine Leggings (253937, -0.97 DPS, sim-verified) [crafted]; Colorful Kilt (10048, -1.27 DPS) [crafted] |
| feet | Spidersilk Boots (4320) | Tailoring [crafted] | 7.4 spell_power points (2.19 DPS) | yes | Shadow Boots (253895, -0.55 DPS, sim-verified) [crafted]; Red Woolen Boots (4313, -0.80 DPS) [crafted]; Pristine Boots (253889, -1.21 DPS) [crafted] |
| finger1 | Minor Channeling Ring (1449) | WANTED: Chok'sul [quest] | 5.2 spell_power points (1.54 DPS) | yes | Furlfeather Ring (286745, -1.24 DPS) [world]; Band of Purification (12996, -1.29 DPS) [world_drop]; Lavishly Jeweled Ring (1156, -1.35 DPS) [dungeon] |
| finger2 | Lorekeeper's Ring (20431) | Silverwing Sentinels [rep] | 5.0 spell_power points (1.48 DPS) | yes | Furlfeather Ring (286745, -1.22 DPS, sim-verified) [world]; Band of Purification (12996, -1.23 DPS) [world_drop]; Lavishly Jeweled Ring (1156, -1.29 DPS) [dungeon] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Evocator's Blade (2567) | Blackfathom Deeps [dungeon] | sim-verified (+0.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Staff of the Blessed Seer (2271, -0.94 DPS, sim-verified) [dungeon]; Emberstone Staff (5201, -1.46 DPS) [dungeon]; Witching Stave (1484, -2.01 DPS) [dungeon] |
| off_hand | Dwarven Tome (279898) | Important Heirlooms [quest] | 3.1 spell_power points (0.93 DPS) | yes | Antipodean Rod (2879, -0.57 DPS) [world_drop]; Onu's Patience (281292, -0.72 DPS) [quest]; Grayson's Torch (1172, -0.76 DPS) [quest] |
| ranged | Sizzle Stick (8071) | Deviate Eradication [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Torchlight Wand (5240, +0.00 DPS) [quest]; Greater Magic Wand (11288, +0.00 DPS) [crafted]; Spark of the People's Militia (12296, -0.30 DPS) [quest] |

**New at 20:** head: Shadow Circlet; neck: Scholarly Pendant; shoulder: Magician's Mantle; back: Heavy Woolen Cloak; chest: Necrology Robes; wrist: Mindthrust Bracers; hands: Serpent Gloves; waist: Shadow Sash; legs: Filigreed Shadow Leggings; feet: Spidersilk Boots; finger1: Minor Channeling Ring; finger2: Lorekeeper's Ring; main_hand: Evocator's Blade; off_hand: Dwarven Tome; ranged: Sizzle Stick

No-known-source sample (15 of 199, see the JSON for more): 1189 Overseer's Ring; 2664 Spinner Fang; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 6478 Rat Stompers; 8350 The 1 Ring; 10049 Diabolist's Blade; 14145 Cursed Felblade; 14148 Crystalline Cuffs; 14149 Subterranean Cape; 14150 Robe of Evocation

### Band 30 (human, 00000000000000000-0000000000000000000-1050235103001000)

Set DPS (verified): 104.9. Weights run: 7.7s. Verify run: 6.0s. 326 eligible items had no known source.

Race sweep: human 104.9 ± 0.1, gnome 104.2 ± 0.1 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.023 ± 0.004, crit=0.071 ± 0.002 per rating point (14 rating = 1%, 0.988 per %), hit=0.110 ± 0.005 per rating point (10 rating = 1%, 1.100 per %), spell_haste=0.250 ± 0.062, spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.794 ± 0.001, fire_power=0.206 ± 0.000, spirit=not significant (0.053 ± 0.052)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Holy Shroud (2721) | World drop [world_drop] | 11.3 spell_power points (3.64 DPS) | yes | Filigreed Shadow Circlet (253981, -0.44 DPS, sim-verified) [crafted]; Silk Headband (7050, -0.74 DPS) [crafted]; Shadow Circlet (253955, -0.83 DPS) [crafted] |
| neck | Pendant of Myzrael (4614) (or Glowing Green Talisman (5002)) | Razorfen Downs: Splinterbone Captain [dungeon] | 0.3 spell_power points (0.10 DPS) | yes | Glowing Green Talisman (5002, +0.00 DPS) [world_drop]; Kaleidoscope Chain (13084, -0.00 DPS) [world_drop]; Crystal Starfire Medallion (5003, -0.02 DPS) [world_drop] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 9.2 spell_power points (2.96 DPS) | yes | Invoker's Mantle (215365, -0.64 DPS, sim-verified) [crafted]; Moonlit Amice (11884, -0.71 DPS) [quest]; Death Speaker Mantle (6685, -0.95 DPS) [dungeon] |
| back | Vine Pruner's Cloak (279835) | A Green Sample [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hillman's Cloak (3719, +0.00 DPS) [crafted]; Heavy Woolen Cloak (4311, -0.25 DPS) [crafted]; Caretaker's Cape (19533, -0.25 DPS) [rep] |
| chest | Tree Bark Jacket (1486) | Blackfathom Deeps [dungeon] | 13.0 spell_power points (4.18 DPS) | yes | Necrology Robes (2292, -0.19 DPS, sim-verified) [dungeon]; Shadow Gown (253967, -0.74 DPS) [crafted]; Beguiler Robes (7728, -1.06 DPS) [dungeon] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 9.0 spell_power points (2.89 DPS) | yes | Phoenix Bindings (210781, -2.05 DPS, sim-verified) [crafted]; Windsong Bangles (263336, -2.57 DPS) [quest]; Nightsky Wristbands (6407, -2.80 DPS) [world_drop] |
| hands | Ephemeral Grips (273034) | Arcane Anomaly [world] | sim-verified (+0.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Serpent Gloves (5970, -0.10 DPS) [dungeon]; Hands of Darkness (7047, -0.31 DPS, sim-verified) [crafted]; Gnoll Casting Gloves (892, -0.42 DPS) [world] |
| waist | Highlander's Cloth Girdle (20099) | The League of Arathor [rep] | 11.1 spell_power points (3.56 DPS) | yes | Belt of Arugal (6392, -0.56 DPS) [dungeon]; Ghamoo-ra's Bind (6908, -0.99 DPS) [dungeon]; Invoker's Cord (215366, -1.27 DPS) [crafted] |
| legs | Gaze Dreamer Pants (6903) | Blackfathom Deeps: Twilight Lord Kelris [dungeon] | 12.5 spell_power points (4.01 DPS) | yes | Shadow Leggings (253993, -0.30 DPS) [crafted]; Filigreed Shadow Leggings (253943, -1.09 DPS) [crafted]; Necromancer Leggings (2277, -1.38 DPS) [world_drop] |
| feet | Black Slippers (254007) | Tailoring [crafted] | 10.7 spell_power points (3.44 DPS) | yes | Glinteye Slippers (273024, -1.09 DPS) [dungeon]; Spidersilk Boots (4320, -1.16 DPS) [crafted]; Gilded Slippers (254001, -1.20 DPS, sim-verified) [crafted] |
| finger1 | Lorekeeper's Ring (19525) | Silverwing Sentinels [rep] | 7.0 spell_power points (2.25 DPS) | yes | Ring of Power Regulation (273030, -0.32 DPS) [dungeon]; Minor Channeling Ring (1449, -0.63 DPS) [quest]; Runemender's Seal (273031, -1.14 DPS) [world] |
| finger2 | Snake Hoop (6750) | Willix the Importer [quest] | 6.1 spell_power points (1.97 DPS) | yes | Ring of Power Regulation (273030, -0.04 DPS) [dungeon]; Minor Channeling Ring (1449, -0.34 DPS) [quest]; Runemender's Seal (273031, -0.86 DPS) [world] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Swinetusk Shank (6691) | Razorfen Kraul: Agathelos the Raging [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hydrocane (9452, -1.35 DPS) [dungeon]; Spine of the Devourer (273040, -1.35 DPS) [world]; Tendonscraper Dagger (273053, -1.37 DPS, sim-verified) [world] |
| off_hand | Orb of Soran'ruk (6898) | The Orb of Soran'ruk [quest] | 9.0 spell_power points (2.89 DPS) | yes | Orb of Mystic Insight (249394, -0.60 DPS) [crafted]; Orb of Mistmantle (13031, -1.29 DPS) [world_drop]; Orb of Souls (249395, -1.51 DPS) [crafted] |
| ranged | Thunderwood (13062) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wand of Eventide (5214, -0.32 DPS) [world_drop]; Greater Mystic Wand (217287, -0.32 DPS) [crafted]; Gravestone Scepter (7001, -0.35 DPS) [quest] |

**New at 30:** head: Holy Shroud; neck: Pendant of Myzrael; shoulder: Bloodmage Mantle; back: Vine Pruner's Cloak; chest: Tree Bark Jacket; wrist: Spidertank Oilrag; hands: Ephemeral Grips; waist: Highlander's Cloth Girdle; legs: Gaze Dreamer Pants; feet: Black Slippers; finger1: Lorekeeper's Ring; finger2: Snake Hoop; main_hand: Swinetusk Shank; off_hand: Orb of Soran'ruk; ranged: Thunderwood

No-known-source sample (15 of 326, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5971 Feathered Cape; 6478 Rat Stompers

### Band 40 (human, 00000000000000000-0000000000000000000-2050235103101341)

Set DPS (verified): 183.2. Weights run: 4.4s. Verify run: 10.8s. 438 eligible items had no known source.

Race sweep: human 183.2 ± 0.2, gnome 182.1 ± 0.2 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.426 ± 0.014, crit=0.118 ± 0.003 per rating point (14 rating = 1%, 1.659 per %), hit=0.242 ± 0.016 per rating point (10 rating = 1%, 2.419 per %), spell_haste=not significant (0.285 ± 0.204), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.461 ± 0.001, fire_power=0.539 ± 0.001, spirit=not significant (0.195 ± 0.224)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellpower Goggles Xtreme (10502) | Engineering [crafted] | 21.0 spell_power points (7.32 DPS) | yes | Papal Fez (9431, -1.39 DPS) [dungeon]; Miner's Hat of the Deep (9429, -1.47 DPS, sim-verified) [dungeon]; Augural Shroud (2620, -2.00 DPS) [world] |
| neck | Triune Amulet (7722) | Scarlet Monastery: High Inquisitor Whitemane [dungeon] | sim-verified (+0.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Prodigious Shadowshard Pendant (17773, -0.13 DPS) [quest]; Black Horn Necklace (279863, -0.48 DPS) [dungeon]; Glowing Eye of Mordresh (10769, -0.51 DPS, sim-verified) [dungeon] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 12.8 spell_power points (4.48 DPS) | yes | Green Silken Shoulders (7057, -0.05 DPS) [crafted]; Inquisitor's Shawl (19507, -0.10 DPS) [dungeon]; Berylline Pads (4197, -0.55 DPS) [quest] |
| back | Icy Cloak (4327) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Long Silken Cloak (4326, -0.01 DPS) [crafted]; Guardian Cloak (5965, -0.01 DPS) [crafted]; Priestess Cloak (274613, -0.12 DPS) [dungeon] |
| chest | Robe of the Magi (1716) | World drop [world_drop] | 25.5 spell_power points (8.90 DPS) | yes | Dreamweave Vest (10021, -0.34 DPS) [crafted]; Elemental Raiment (9434, -1.58 DPS) [world_drop]; Robe of Power (7054, -1.69 DPS) [crafted] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | sim-verified (+0.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Arcane Runed Bracers (4744, -0.42 DPS, sim-verified) [quest]; Phoenix Bindings (210781, -0.69 DPS) [crafted]; Condor Bracers (15864, -0.70 DPS) [quest] |
| hands | Dreamweave Gloves (10019) | Tailoring [crafted] | 21.1 spell_power points (7.35 DPS) | yes | Black Mageweave Gloves (10003, -2.12 DPS) [crafted]; Red Mageweave Gloves (10018, -2.79 DPS, sim-verified) [crafted]; Gilded Handwraps (254021, -3.52 DPS) [crafted] |
| waist | Highlander's Cloth Girdle (20098) | The League of Arathor [rep] | 15.7 spell_power points (5.48 DPS) | yes | Star Belt (4329, -0.61 DPS, sim-verified) [crafted]; Deathmage Sash (10771, -0.81 DPS) [dungeon]; Gilded Cord (254037, -1.09 DPS) [crafted] |
| legs | Red Mageweave Pants (10009) | Tailoring [crafted] | 19.1 spell_power points (6.67 DPS) | yes | Gaze Dreamer Pants (6903, -1.87 DPS) [dungeon]; Crimson Silk Pantaloons (7062, -1.94 DPS) [crafted]; Stoneweaver Leggings (9407, -2.22 DPS) [dungeon] |
| feet | Fiery Slippers (254005) | Tailoring [crafted] | 10.8 spell_power points (3.76 DPS) | yes | Gilded Slippers (254001, -0.00 DPS) [crafted]; Black Slippers (254007, -0.36 DPS) [crafted]; Acidic Walkers (9454, -0.55 DPS) [dungeon] |
| finger1 | Philanthropist's Ring (281635) | Greater Friend of the Library [quest] | 12.1 spell_power points (4.23 DPS) | yes | Underworld Band (1980, -1.24 DPS) [world_drop]; Snake Hoop (6750, -1.39 DPS) [quest]; Flamestarter's Signet (286651, -4.14 DPS, sim-verified) [dungeon] |
| finger2 | Lorekeeper's Ring (19524) | Silverwing Sentinels [rep] | sim-verified (+0.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Underworld Band (1980, -0.15 DPS) [world_drop]; Snake Hoop (6750, -0.30 DPS) [quest]; Flamestarter's Signet (286651, -0.90 DPS, sim-verified) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| trinket2 | - | - |  |  |  |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shadowlight Athame (274998, -2.65 DPS, sim-verified) [dungeon]; Bloodspine Staff (274606, -7.35 DPS) [dungeon]; Illusionary Rod (7713, -8.55 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Twisted Nether Wand (249144) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burning Sliver (5249, +0.00 DPS) [quest]; Plaguerot Sprig (10766, +0.00 DPS) [dungeon]; Thunderwood (13062, +0.00 DPS) [world_drop] |

**New at 40:** head: Spellpower Goggles Xtreme; neck: Triune Amulet; back: Icy Cloak; chest: Robe of the Magi; hands: Dreamweave Gloves; waist: Highlander's Cloth Girdle; legs: Red Mageweave Pants; feet: Fiery Slippers; finger1: Philanthropist's Ring; finger2: Lorekeeper's Ring; trinket1: Ankh of Life; main_hand: Staff of Jordan; ranged: Twisted Nether Wand

No-known-source sample (15 of 438, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 50 (human, 24000000000000000-0000000000000000000-2053235103101351)

Set DPS (verified): 298.3. Weights run: 4.5s. Verify run: 6.4s. 565 eligible items had no known source.

Race sweep: human 298.3 ± 0.2, gnome 296.6 ± 0.2 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.174 ± 0.019, crit=0.294 ± 0.007 per rating point (14 rating = 1%, 4.110 per %), hit=0.657 ± 0.028 per rating point (10 rating = 1%, 6.568 per %), spell_haste=2.007 ± 0.295, spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.368 ± 0.000, fire_power=0.632 ± 0.001, spirit=not significant (0.175 ± 0.164)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Eye of Flame (3075) | World drop [world_drop] | 30.7 spell_power points (14.83 DPS) | yes | Spellpower Goggles Xtreme Plus (15999, -2.20 DPS, sim-verified) [crafted]; Dreamweave Circlet (10041, -2.82 DPS) [crafted]; Red Mageweave Headband (10033, -3.96 DPS) [crafted] |
| neck | Talvash's Enhancing Necklace (7673) | Restoring the Necklace [quest] | 12.2 spell_power points (5.88 DPS) | yes | Prodigious Shadowshard Pendant (17773, -1.53 DPS) [quest]; Glowing Eye of Mordresh (10769, -1.83 DPS) [dungeon]; Triune Amulet (7722, -2.15 DPS, sim-verified) [dungeon] |
| shoulder | Kentic Amice (11624) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | 17.3 spell_power points (8.37 DPS) | yes | Rotgrip Mantle (17732, -0.57 DPS) [dungeon]; Knight-Lieutenant's Dreadweave Mantle (220887, -1.76 DPS) [vendor]; Netherflame Shoulders (254053, -1.99 DPS) [crafted] |
| back | Spritecaster Cape (11623) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Runecloth Cloak (13860, -2.62 DPS, sim-verified) [crafted]; Cindercloth Cloak (14044, -3.13 DPS) [crafted]; Nightfall Drape (12465, -3.43 DPS) [dungeon] |
| chest | Robe of the Magi (1716) | World drop [world_drop] | 23.9 spell_power points (11.56 DPS) | yes | Dreamweave Vest (10021, -0.92 DPS) [crafted]; Elemental Raiment (9434, -1.41 DPS) [world_drop]; Runecloth Tunic (13857, -2.42 DPS) [crafted] |
| wrist | Netherflame Cuffs (254065) | Tailoring [crafted] | 10.3 spell_power points (4.98 DPS) | yes | Nethergeld Cuffs (254061, -0.59 DPS) [crafted]; Arcane Runed Bracers (4744, -0.63 DPS) [quest]; Spidertank Oilrag (9448, -0.63 DPS) [dungeon] |
| hands | Dreamweave Gloves (10019) | Tailoring [crafted] | 19.9 spell_power points (9.63 DPS) | yes | Runecloth Gloves (13863, -2.31 DPS) [crafted]; Black Mageweave Gloves (10003, -2.38 DPS) [crafted]; Fiery Gloves (254099, -2.75 DPS, sim-verified) [crafted] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 20.3 spell_power points (9.82 DPS) | yes | Satyrmane Sash (17755, -2.21 DPS) [dungeon]; Ghostweave Cord (254073, -2.59 DPS, sim-verified) [crafted]; Highlander's Cloth Girdle (20098, -2.71 DPS) [rep] |
| legs | Spellshock Leggings (9484) | Zul'Farrak [dungeon] | 24.7 spell_power points (11.96 DPS) | yes | Wizardweave Leggings (14132, -2.50 DPS, sim-verified) [crafted]; Knight's Dreadweave Leggings (220888, -3.16 DPS) [vendor]; Senior Designer's Pantaloons (11841, -4.05 DPS) [dungeon] |
| feet | Sergeant Major's Dreadweave Boots (220891) | PvP rank 5 · Sergeant Major · Alliance [vendor] | 16.1 spell_power points (7.80 DPS) | yes | Fiery Sandals (254111, -0.93 DPS) [crafted]; Cindercloth Boots (10044, -1.38 DPS) [crafted]; Gilded Sandals (254107, -1.72 DPS) [crafted] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 13.6 spell_power points (6.58 DPS) | yes | Lorekeeper's Ring (19523, -0.78 DPS) [rep]; Cyclopean Band (11824, -1.30 DPS) [dungeon]; Philanthropist's Ring (281635, -1.33 DPS) [quest] |
| finger2 | Band of the Unicorn (7553) | World drop [world_drop] | 13.0 spell_power points (6.28 DPS) | yes | Lorekeeper's Ring (19523, -0.48 DPS) [rep]; Cyclopean Band (11824, -1.01 DPS) [dungeon]; Philanthropist's Ring (281635, -1.03 DPS) [quest] |
| trinket1 | Frozen Heart of the Mountain (249469) | Enchanting [crafted] | sim-verified (+2.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Ankh of Life (1713, -1.84 DPS) [world_drop]; Evonice's Landin' Pilla (18951, -2.01 DPS) [quest] |
| trinket2 | Zarla's Snack Pouch (276744) | Alcaz Prison: Blazeroar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, -2.39 DPS, sim-verified) [world_drop]; Ankh of Life (1713, -4.30 DPS) [world_drop]; Evonice's Landin' Pilla (18951, -4.47 DPS) [quest] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Kindling Stave (11750, +0.00 DPS) [dungeon]; Enchantresses' Spire (287025, +0.00 DPS) [dungeon]; Staff of Jordan (873, -5.64 DPS, sim-verified) [world_drop] |
| off_hand | Orb of the Forgotten Seer (7685) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 14.0 spell_power points (6.77 DPS) | yes | Truesilver Conduit (249455, -1.26 DPS) [crafted]; Orb of Noh'Orahil (15107, -2.07 DPS) [quest]; Orb of Soran'ruk (6898, -2.42 DPS) [quest] |
| ranged | Pyric Caduceus (11748) | Blackrock Depths: Pyromancer Loregrain [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lesser Eternal Wand (249232, -0.36 DPS) [crafted]; Dreambough Wand (249234, -0.84 DPS) [crafted]; Twisted Nether Wand (249144, -1.33 DPS) [crafted] |

**New at 50:** head: Eye of Flame; neck: Talvash's Enhancing Necklace; shoulder: Kentic Amice; back: Spritecaster Cape; wrist: Netherflame Cuffs; waist: Ban'thok Sash; legs: Spellshock Leggings; feet: Sergeant Major's Dreadweave Boots; finger1: Brainlash; finger2: Band of the Unicorn; trinket1: Frozen Heart of the Mountain; trinket2: Zarla's Snack Pouch; main_hand: Blade of Eternal Darkness; off_hand: Orb of the Forgotten Seer; ranged: Pyric Caduceus

No-known-source sample (15 of 565, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60 (human, 25522000000000000-0000000000000000000-2053235103101351)

Set DPS (verified): 498.3. Weights run: 4.4s. Verify run: 30.2s. 1502 eligible items had no known source.

Race sweep: human 498.3 ± 0.4, gnome 496.4 ± 0.4 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=-0.107 ± 0.025, crit=0.235 ± 0.007 per rating point (14 rating = 1%, 3.292 per %), hit=0.528 ± 0.028 per rating point (10 rating = 1%, 5.276 per %), spell_haste=not significant (-1.389 ± 0.385), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.422 ± 0.001, fire_power=0.578 ± 0.001, spirit=not significant (-0.348 ± 0.417)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 38.3 spell_power points (17.76 DPS) | yes | Field Marshal's Coronal (231584, -2.91 DPS) [pvp]; Spellpower Goggles Xtreme Plus (15999, -5.23 DPS) [crafted]; Crimson Felt Hat (18727, -5.59 DPS, sim-verified) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 14.3 spell_power points (6.62 DPS) | yes | Talvash's Enhancing Necklace (7673, -1.06 DPS) [quest]; Archlight Talisman (15856, -1.06 DPS) [quest]; Beads of Ogre Mojo (22149, -3.73 DPS, sim-verified) [quest] |
| shoulder | Argent Shoulders (19059) | Tailoring [crafted] | 25.0 spell_power points (11.60 DPS) | yes | Field Marshal's Dreadweave Shoulders (231583, +0.00 DPS) [pvp]; Burial Shawl (18681, -2.32 DPS) [dungeon]; Mantle of the Timbermaw (19050, -3.82 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Spritecaster Cape (11623, -3.38 DPS) [dungeon]; Stormpike Sage's Cloak (19086, -3.38 DPS) [rep]; Crystalline Threaded Cape (20697, -5.64 DPS, sim-verified) [world] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 46.0 spell_power points (21.35 DPS) | yes | Field Marshal's Dreadweave Robe (231582, -6.50 DPS) [pvp]; Knight-Captain's Dreadweave Tunic (227096, -9.75 DPS) [pvp]; Robes of Dark Summons (280057, -10.12 DPS, sim-verified) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 22.0 spell_power points (10.21 DPS) | yes | Runecloth Cuffs (254123, -5.10 DPS) [crafted]; Arcane Runed Bracers (4744, -6.03 DPS) [quest]; Spidertank Oilrag (9448, -6.03 DPS) [dungeon] |
| hands | Hands of Power (13253) | Blackrock Spire: Quartermaster Zigris [dungeon] | 23.0 spell_power points (10.67 DPS) | yes | Marshal's Dreadweave Gloves (231586, +0.00 DPS) [pvp]; Knight-Lieutenant's Dreadweave Handwraps (227100, -0.93 DPS) [pvp]; Earth Warder's Gloves (21318, -4.11 DPS, sim-verified) [quest] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 19.0 spell_power points (8.82 DPS) | yes | Highlander's Cloth Girdle (20047, -0.79 DPS) [rep]; Ban'thok Sash (11662, -0.80 DPS) [dungeon]; Stormpike Cloth Girdle (19094, -5.54 DPS, sim-verified) [rep] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 38.6 spell_power points (17.90 DPS) | yes | Marshal's Dreadweave Leggings (231587, -0.73 DPS) [pvp]; Knight-Captain's Dreadweave Legguards (227095, -4.91 DPS) [pvp]; Skyshroud Leggings (13170, -8.70 DPS, sim-verified) [dungeon] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 22.0 spell_power points (10.21 DPS) | yes | Marshal's Dreadweave Boots (231585, +0.00 DPS) [pvp]; Omnicast Boots (11822, -0.93 DPS) [dungeon]; Knight-Lieutenant's Dreadweave Boots (17562, -1.39 DPS) [pvp] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Songstone of Ironforge (12543, -0.13 DPS) [quest]; Band of the Damned (276073, -1.52 DPS) [dungeon]; Naglering (11669, -13.75 DPS, sim-verified) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Songstone of Ironforge (12543, +0.00 DPS) [quest]; Band of the Damned (276073, -1.39 DPS) [dungeon]; Don Mauricio's Band of Domination (22433, -1.72 DPS) [dungeon] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Second Wind (11819, -2.56 DPS, sim-verified) [dungeon]; Zarla's Snack Pouch (276744, -3.25 DPS) [dungeon]; Serenity Field (272439, -5.10 DPS) [vendor] |
| trinket2 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (-1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sageclaw (20070, -3.71 DPS) [rep]; Headmaster's Charge (13937, -4.30 DPS) [dungeon]; Ironbark Staff (20069, -16.99 DPS, sim-verified) [rep] |
| off_hand | Therazane's Touch (19315) | Stormpike Guard [rep] | 29.0 spell_power points (13.46 DPS) | yes | Grand Marshal's Tome of Power (234589, -1.86 DPS) [pvp]; Tome of Fiery Arcana (19311, -3.21 DPS, sim-verified) [rep]; Spirit of Aquementas (11904, -3.71 DPS) [quest] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Oblivion's Touch (18761, -0.93 DPS) [dungeon]; Greater Eternal Wand (249237, -0.93 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -3.39 DPS, sim-verified) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Argent Shoulders; back: Arcanoweave Cloak; chest: Robe of the Void; wrist: Dryad's Wrist Bindings; hands: Hands of Power; waist: Magician's Cord; legs: Sentinel's Silk Leggings; feet: Venomspew Footpads; finger1: Rune Band of Wizardry; finger2: Maiden's Circle; trinket1: Weakness Analyzer; trinket2: Eye of the Beast; main_hand: Sageblade; off_hand: Therazane's Touch; ranged: Bonecreeper Stylus

No-known-source sample (15 of 1502, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (human, 25500000033000000-0000000000000000000-0050355103101351)

Set DPS (verified): 892.2. Weights run: 4.9s. Verify run: 30.8s. 1502 eligible items had no known source.

Race sweep: human 892.2 ± 0.7, gnome 888.9 ± 0.7 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.319 ± 0.048, crit=0.704 ± 0.018 per rating point (14 rating = 1%, 9.858 per %), hit=1.175 ± 0.073 per rating point (10 rating = 1%, 11.753 per %), spell_haste=not significant (2.546 ± 1.000), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.367 ± 0.001, fire_power=0.633 ± 0.001, spirit=not significant (0.431 ± 0.273)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 50.3 spell_power points (34.48 DPS) | yes | Field Marshal's Coronal (231584, -7.33 DPS) [pvp]; Deathmist Mask (226909, -8.87 DPS) [quest]; Crimson Felt Hat (18727, -9.54 DPS, sim-verified) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 23.3 spell_power points (15.96 DPS) | yes | Star of Mystaria (12103, -1.90 DPS) [dungeon]; Lady Maye's Pendant (14558, -4.28 DPS) [world_drop]; Beads of Ogre Mojo (22149, -4.44 DPS) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 31.0 spell_power points (21.23 DPS) | yes | Field Marshal's Dreadweave Shoulders (231583, -0.40 DPS) [pvp]; Lieutenant Commander's Dreadweave Spaulders (227091, -3.42 DPS) [pvp]; Argent Shoulders (19059, -5.73 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -4.92 DPS, sim-verified) [world]; Spritecaster Cape (11623, -8.08 DPS) [dungeon]; Shroud of the Exile (15421, -8.29 DPS) [quest] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 48.9 spell_power points (33.46 DPS) | yes | Field Marshal's Dreadweave Robe (231582, -6.31 DPS) [pvp]; Robes of Dark Summons (280057, -6.41 DPS, sim-verified) [dungeon]; Knight-Captain's Dreadweave Tunic (227096, -11.98 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 27.6 spell_power points (18.87 DPS) | yes | Runecloth Cuffs (254123, -9.16 DPS) [crafted]; Wyrmthalak's Shackles (13958, -9.66 DPS) [quest]; Netherflame Cuffs (254065, -10.23 DPS) [crafted] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 31.9 spell_power points (21.85 DPS) | yes | Marshal's Dreadweave Gloves (231586, +0.00 DPS) [pvp]; Deathmist Wraps (226911, -2.06 DPS) [quest]; Hands of Power (13253, -4.28 DPS, sim-verified) [dungeon] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 26.9 spell_power points (18.45 DPS) | yes | Magician's Cord (272393, -0.20 DPS) [vendor]; Highlander's Cloth Girdle (20047, -0.80 DPS) [rep]; Stormpike Cloth Girdle (19094, -3.94 DPS) [rep] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 54.9 spell_power points (37.60 DPS) | yes | Marshal's Dreadweave Leggings (231587, -8.11 DPS) [pvp]; Ghostweave Pants (14144, -13.90 DPS) [crafted]; Skyshroud Leggings (13170, -14.43 DPS) [dungeon] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 25.4 spell_power points (17.42 DPS) | yes | Marshal's Dreadweave Boots (231585, +0.00 DPS) [pvp]; Omnicast Boots (11822, -1.11 DPS) [dungeon]; Knight-Lieutenant's Dreadweave Boots (17562, -1.14 DPS) [pvp] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -1.64 DPS) [world_drop]; Don Julio's Band (19325, -2.47 DPS) [rep]; Naglering (11669, -16.11 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -2.15 DPS) [rep]; Band of the Damned (276073, -2.51 DPS) [dungeon]; Maiden's Circle (13001, -5.43 DPS, sim-verified) [world_drop] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, -4.28 DPS) [dungeon]; Zarla's Snack Pouch (276744, -5.08 DPS, sim-verified) [dungeon]; Frozen Heart of the Mountain (249469, -5.08 DPS) [crafted] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -3.05 DPS) [pvp]; Staff of Sorrow (280082, -10.30 DPS) [dungeon]; Headmaster's Charge (13937, -16.82 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Brilliant Wand (249385, -0.93 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -1.09 DPS) [dungeon]; Oblivion's Touch (18761, -3.81 DPS, sim-verified) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robe of the Void; wrist: Dryad's Wrist Bindings; hands: Gloves of Spell Mastery; legs: Sentinel's Silk Leggings; feet: Venomspew Footpads; finger1: Channeler's Ring; finger2: Rune Band of Wizardry; trinket1: Eye of the Beast; trinket2: Weakness Analyzer; main_hand: Ironbark Staff; ranged: Bonecreeper Stylus

No-known-source sample (15 of 1502, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 20 (orc, 00000000000000000-0000000000000000000-0050230100000000)

Set DPS (verified): 61.9. Weights run: 4.4s. Verify run: 6.4s. 193 eligible items had no known source.

Race sweep: undead 62.5 ± 0.0, orc 61.9 ± 0.0, troll 60.9 ± 0.0 (dps); undead beats the guide race orc by 0.6 (1.00%) ± 0.1, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.106 ± 0.003, crit=0.026 ± 0.001 per rating point (14 rating = 1%, 0.365 per %), hit=0.061 ± 0.003 per rating point (10 rating = 1%, 0.605 per %), spell_haste=0.259 ± 0.026, spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.800 ± 0.001, fire_power=0.200 ± 0.000, spirit=0.142 ± 0.035

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shadow Circlet (253955) | Tailoring [crafted] | 8.8 spell_power points (2.60 DPS) | yes | Pristine Circlet (253949, -0.97 DPS, sim-verified) [crafted]; Flame Circlet (253953, -1.95 DPS) [crafted]; Shadow Goggles (4373, -2.19 DPS) [crafted] |
| neck | Roadwatcher's Confidence (281265) | Watching the Roads [quest] | 0.4 spell_power points (0.13 DPS) | yes | Scholarly Pendant (277203, -0.04 DPS) [quest] |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 6.0 spell_power points (1.76 DPS) | yes | Reinforced Woolen Shoulders (4315, -0.19 DPS, sim-verified) [crafted]; Double-Stitched Woolen Shoulders (4314, -0.58 DPS) [crafted] |
| back | Heavy Woolen Cloak (4311) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battle Healer's Cloak (20427, -0.28 DPS, sim-verified) [rep]; Black Whelp Cloak (7283, -0.46 DPS) [crafted]; Pearl-clasped Cloak (5542, -0.67 DPS) [crafted] |
| chest | Necrology Robes (2292) | Shadowfang Keep [dungeon] | 11.7 spell_power points (3.47 DPS) | yes | Filigreed Shadow Gown (253907, -1.01 DPS, sim-verified) [crafted]; Filigreed Pristine Gown (253901, -1.71 DPS) [crafted]; Scholarly Robes (2034, -2.08 DPS) [dungeon] |
| wrist | Tabitha's Cuffs (251486) | A Frightened Request [quest] | 3.0 spell_power points (0.89 DPS) | yes | Owlbeard Bracers (16981, -0.54 DPS, sim-verified) [quest]; Windsong Bangles (263336, -0.59 DPS) [quest]; Mindthrust Bracers (1974, -0.73 DPS) [dungeon] |
| hands | Serpent Gloves (5970) | Wailing Caverns: Lord Serpentis [dungeon] | 7.0 spell_power points (2.07 DPS) | yes | Gnoll Casting Gloves (892, -0.32 DPS, sim-verified) [world]; Shadow Gloves (253919, -0.32 DPS) [crafted]; Blight Gloves (279877, -0.59 DPS) [quest] |
| waist | Shadow Sash (253931) | Tailoring [crafted] | 6.0 spell_power points (1.78 DPS) | yes | Novice Arcanist's Sash (253885, -0.50 DPS) [crafted]; Pristine Sash (253925, -0.56 DPS, sim-verified) [crafted]; Novice Ardent's Sash (253887, -0.97 DPS) [crafted] |
| legs | Filigreed Shadow Leggings (253943) | Tailoring [crafted] | 10.0 spell_power points (2.96 DPS) | yes | Silk-threaded Trousers (1929, -0.89 DPS) [dungeon]; Filigreed Pristine Leggings (253937, -0.97 DPS, sim-verified) [crafted]; Colorful Kilt (10048, -1.27 DPS) [crafted] |
| feet | Spidersilk Boots (4320) | Tailoring [crafted] | 7.4 spell_power points (2.19 DPS) | yes | Shadow Boots (253895, -0.70 DPS, sim-verified) [crafted]; Red Woolen Boots (4313, -0.80 DPS) [crafted]; Pristine Boots (253889, -1.21 DPS) [crafted] |
| finger1 | Advisor's Ring (20426) | Warsong Outriders [rep] | 5.0 spell_power points (1.48 DPS) | yes | Lavishly Jeweled Ring (1156, -1.29 DPS) [dungeon]; Loop of Sacrifice (281673, -1.32 DPS) [quest]; Furlfeather Ring (286745, -1.54 DPS, sim-verified) [world] |
| finger2 | Band of Purification (12996) | World drop [world_drop] | sim-verified (+0.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Lavishly Jeweled Ring (1156, -0.06 DPS) [dungeon]; Furlfeather Ring (286745, -0.09 DPS, sim-verified) [world]; Loop of Sacrifice (281673, -0.10 DPS) [quest] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Evocator's Blade (2567) | Blackfathom Deeps [dungeon] | sim-verified (61.9 DPS) | yes | Staff of the Blessed Seer (2271, -0.19 DPS, sim-verified) [dungeon]; Gnarled Necromancer's Staff (251534, -0.44 DPS) [quest]; Crescent Staff (6505, -0.64 DPS) [quest] |
| off_hand | Antipodean Rod (2879) | World drop [world_drop] | 1.2 spell_power points (0.35 DPS) | yes | Grayson's Torch (1172, -0.19 DPS) [quest]; Seer's Fine Stein (7608, -0.22 DPS) [world_drop]; Nightglow Concoction (3451, -0.23 DPS) [quest] |
| ranged | Sizzle Stick (8071) | Deviate Eradication [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Torchlight Wand (5240, +0.00 DPS) [quest]; Greater Magic Wand (11288, +0.00 DPS) [crafted]; Cinder Wand (5242, -0.30 DPS) [quest] |

**New at 20:** head: Shadow Circlet; neck: Roadwatcher's Confidence; shoulder: Magician's Mantle; back: Heavy Woolen Cloak; chest: Necrology Robes; wrist: Tabitha's Cuffs; hands: Serpent Gloves; waist: Shadow Sash; legs: Filigreed Shadow Leggings; feet: Spidersilk Boots; finger1: Advisor's Ring; finger2: Band of Purification; main_hand: Evocator's Blade; off_hand: Antipodean Rod; ranged: Sizzle Stick

No-known-source sample (15 of 193, see the JSON for more): 1189 Overseer's Ring; 1832 Lucky Trousers; 2664 Spinner Fang; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 6478 Rat Stompers; 8350 The 1 Ring; 10049 Diabolist's Blade; 14389 Durability Shoulderpads; 15401 Welldrip Gloves; 18858 Insignia of the Alliance; 20425 Advisor's Gnarled Staff; 20430 Legionnaire's Sword; 20441 Scout's Blade

### Band 30 (orc, 00000000000000000-0000000000000000000-1050235103001000)

Set DPS (verified): 105.4. Weights run: 7.7s. Verify run: 4.5s. 319 eligible items had no known source.

Race sweep: undead 105.7 ± 0.1, orc 105.4 ± 0.1, troll 103.9 ± 0.1 (dps); undead beats the guide race orc by 0.2 (0.22%) ± 0.1, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.170 ± 0.008, crit=0.147 ± 0.004 per rating point (14 rating = 1%, 2.052 per %), hit=0.261 ± 0.011 per rating point (10 rating = 1%, 2.612 per %), spell_haste=not significant (0.179 ± 0.131), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.809 ± 0.001, fire_power=0.191 ± 0.000, spirit=not significant (0.163 ± 0.077)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Holy Shroud (2721) | World drop [world_drop] | 12.0 spell_power points (4.10 DPS) | yes | Filigreed Shadow Circlet (253981, -0.61 DPS, sim-verified) [crafted]; Silk Headband (7050, -1.02 DPS) [crafted]; Shadow Circlet (253955, -1.06 DPS) [crafted] |
| neck | Kaleidoscope Chain (13084) | World drop [world_drop] | 1.3 spell_power points (0.46 DPS) | yes | Crystal Starfire Medallion (5003, -0.06 DPS) [world_drop]; Archmagister's Faceted Pendant (273049, -0.11 DPS) [world]; Pendant of Myzrael (4614, -0.12 DPS) [dungeon] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 10.5 spell_power points (3.60 DPS) | yes | Invoker's Mantle (215365, -0.92 DPS) [crafted]; Death Speaker Mantle (6685, -0.92 DPS, sim-verified) [dungeon]; Magician's Mantle (12998, -1.37 DPS) [world_drop] |
| back | Windsong Drape (15468) | Free at Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Heavy Woolen Cloak (4311, -0.34 DPS) [crafted]; Battle Healer's Cloak (19529, -0.34 DPS) [rep]; Hillman's Cloak (3719, -0.68 DPS, sim-verified) [crafted] |
| chest | Tree Bark Jacket (1486) | Blackfathom Deeps [dungeon] | 13.0 spell_power points (4.45 DPS) | yes | Shadow Gown (253967, -0.22 DPS) [crafted]; Beguiler Robes (7728, -0.22 DPS) [dungeon]; Necrology Robes (2292, -0.28 DPS) [dungeon] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 9.0 spell_power points (3.08 DPS) | yes | Phoenix Bindings (210781, -2.23 DPS) [crafted]; Tabitha's Cuffs (251486, -2.45 DPS, sim-verified) [quest]; Nightsky Wristbands (6407, -2.56 DPS) [world_drop] |
| hands | Ephemeral Grips (273034) | Arcane Anomaly [world] | 8.5 spell_power points (2.90 DPS) | yes | Serpent Gloves (5970, -0.50 DPS) [dungeon]; Hands of Darkness (7047, -0.54 DPS, sim-verified) [crafted]; Jutebraid Gloves (10654, -0.55 DPS) [quest] |
| waist | Defiler's Cloth Girdle (20164) | The Defilers [rep] | 11.5 spell_power points (3.94 DPS) | yes | Belt of Arugal (6392, -0.40 DPS) [dungeon]; Warsong Sash (16975, -0.42 DPS, sim-verified) [quest]; Ghamoo-ra's Bind (6908, -1.20 DPS) [dungeon] |
| legs | Gaze Dreamer Pants (6903) | Blackfathom Deeps: Twilight Lord Kelris [dungeon] | 13.5 spell_power points (4.61 DPS) | yes | Shadow Leggings (253993, -0.05 DPS) [crafted]; Filigreed Shadow Leggings (253943, -0.99 DPS) [crafted]; Necromancer Leggings (2277, -1.20 DPS) [world_drop] |
| feet | Black Slippers (254007) | Tailoring [crafted] | 12.4 spell_power points (4.23 DPS) | yes | Gilded Slippers (254001, -1.22 DPS, sim-verified) [crafted]; Glinteye Slippers (273024, -1.50 DPS) [dungeon]; Spidersilk Boots (4320, -1.60 DPS) [crafted] |
| finger1 | Advisor's Ring (19521) | Warsong Outriders [rep] | 7.0 spell_power points (2.39 DPS) | yes | Ring of Power Regulation (273030, -0.34 DPS) [dungeon]; Runemender's Seal (273031, -0.68 DPS) [world]; Solid Gold Band (279845, -0.75 DPS) [quest] |
| finger2 | Snake Hoop (6750) | Willix the Importer [quest] | 6.9 spell_power points (2.34 DPS) | yes | Ring of Power Regulation (273030, -0.29 DPS) [dungeon]; Runemender's Seal (273031, -0.63 DPS) [world]; Solid Gold Band (279845, -0.70 DPS) [quest] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Swinetusk Shank (6691) | Razorfen Kraul: Agathelos the Raging [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hydrocane (9452, -1.59 DPS) [dungeon]; Spine of the Devourer (273040, -1.59 DPS) [world]; Tendonscraper Dagger (273053, -2.04 DPS, sim-verified) [world] |
| off_hand | Orb of Soran'ruk (6898) | The Orb of Soran'ruk [quest] | 9.0 spell_power points (3.08 DPS) | yes | Orb of Mystic Insight (249394, -0.71 DPS, sim-verified) [crafted]; Orb of Mistmantle (13031, -1.20 DPS) [world_drop]; Orb of Souls (249395, -1.38 DPS) [crafted] |
| ranged | Thunderwood (13062) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gravestone Scepter (7001, -0.22 DPS) [quest]; Wand of Eventide (5214, -0.34 DPS) [world_drop]; Greater Mystic Wand (217287, -0.34 DPS) [crafted] |

**New at 30:** head: Holy Shroud; neck: Kaleidoscope Chain; shoulder: Bloodmage Mantle; back: Windsong Drape; chest: Tree Bark Jacket; wrist: Spidertank Oilrag; hands: Ephemeral Grips; waist: Defiler's Cloth Girdle; legs: Gaze Dreamer Pants; feet: Black Slippers; finger1: Advisor's Ring; finger2: Snake Hoop; main_hand: Swinetusk Shank; off_hand: Orb of Soran'ruk; ranged: Thunderwood

No-known-source sample (15 of 319, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5971 Feathered Cape; 6478 Rat Stompers; 8350 The 1 Ring

### Band 40 (orc, 00000000000000000-0000000000000000000-2050235103101341)

Set DPS (verified): 183.1. Weights run: 4.4s. Verify run: 10.4s. 431 eligible items had no known source.

Race sweep: orc 183.1 ± 0.2, undead 183.0 ± 0.2, troll 181.2 ± 0.2 (dps); the guide race orc is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.191 ± 0.016, crit=0.231 ± 0.006 per rating point (14 rating = 1%, 3.234 per %), hit=0.487 ± 0.023 per rating point (10 rating = 1%, 4.865 per %), spell_haste=not significant (0.731 ± 0.236), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.408 ± 0.000, fire_power=0.592 ± 0.001, spirit=not significant (0.539 ± 0.184)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellpower Goggles Xtreme (10502) | Engineering [crafted] | 21.0 spell_power points (8.41 DPS) | yes | Papal Fez (9431, -1.97 DPS) [dungeon]; Whitemane's Chapeau (7720, -2.26 DPS) [dungeon]; Miner's Hat of the Deep (9429, -2.31 DPS) [dungeon] |
| neck | Triune Amulet (7722) | Scarlet Monastery: High Inquisitor Whitemane [dungeon] | 11.8 spell_power points (4.72 DPS) | yes | Prodigious Shadowshard Pendant (17773, -1.11 DPS) [quest]; Glowing Eye of Mordresh (10769, -1.30 DPS) [dungeon]; Black Horn Necklace (279863, -1.51 DPS) [dungeon] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mantle of Doan (7712, +0.00 DPS) [dungeon]; Earthen Silk Shoulders (254033, -0.16 DPS) [crafted]; Green Silken Shoulders (7057, -0.25 DPS) [crafted] |
| back | Icy Cloak (4327) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battle Healer's Cloak (19528, -0.62 DPS) [rep]; Glowing Thresher Cape (6901, -1.17 DPS) [dungeon]; Windsong Drape (15468, -1.23 DPS) [quest] |
| chest | Robe of the Magi (1716) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Dreamweave Vest (10021, +0.00 DPS) [crafted]; Elemental Raiment (9434, -1.94 DPS) [world_drop]; Robe of Power (7054, -2.10 DPS) [crafted] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 9.0 spell_power points (3.61 DPS) | yes | Phoenix Bindings (210781, -0.52 DPS) [crafted]; Condor Bracers (15864, -0.80 DPS) [quest]; Earthen Silk Cuffs (254019, -0.92 DPS) [crafted] |
| hands | Dreamweave Gloves (10019) | Tailoring [crafted] | 22.5 spell_power points (9.03 DPS) | yes | Black Mageweave Gloves (10003, -3.02 DPS) [crafted]; Red Mageweave Gloves (10018, -3.86 DPS) [crafted]; Deep-Dweller's Grips (286662, -4.70 DPS) [dungeon] |
| waist | Defiler's Cloth Girdle (20166) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Star Belt (4329, +0.00 DPS) [crafted]; Big-Belly Belt (286429, -0.37 DPS) [dungeon]; Fiery Cord (254041, -0.69 DPS) [crafted] |
| legs | Red Mageweave Pants (10009) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gaze Dreamer Pants (6903, +0.00 DPS) [dungeon]; Black Mageweave Leggings (9999, -0.30 DPS) [crafted]; Stoneweaver Leggings (9407, -0.52 DPS) [dungeon] |
| feet | Fiery Slippers (254005) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Thoughtcast Boots (10578, +0.00 DPS) [dungeon]; Gilded Slippers (254001, -0.28 DPS) [crafted]; Glinteye Slippers (273024, -0.38 DPS) [dungeon] |
| finger1 | Philanthropist's Ring (281635) | Greater Friend of the Library [quest] | 11.0 spell_power points (4.39 DPS) | yes | Band of Bossman (286428, -0.50 DPS) [dungeon]; Runemender's Seal (273031, -1.43 DPS) [world]; Flamestarter's Signet (286651, -1.49 DPS) [dungeon] |
| finger2 | Advisor's Ring (19520) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of Bossman (286428, +0.00 DPS) [dungeon]; Runemender's Seal (273031, -0.65 DPS) [world]; Flamestarter's Signet (286651, -0.71 DPS) [dungeon] |
| trinket1 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| trinket2 | - | - |  |  |  |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bloodspine Staff (274606, -8.79 DPS) [dungeon]; Shadowlight Athame (274998, -9.43 DPS) [dungeon]; Illusionary Rod (7713, -9.75 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Twisted Nether Wand (249144) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Plaguerot Sprig (10766, +0.00 DPS) [dungeon]; Thunderwood (13062, +0.00 DPS) [world_drop]; Greater Mystic Wand (217287, -0.40 DPS) [crafted] |

**New at 40:** head: Spellpower Goggles Xtreme; neck: Triune Amulet; back: Icy Cloak; chest: Robe of the Magi; hands: Dreamweave Gloves; waist: Defiler's Cloth Girdle; legs: Red Mageweave Pants; feet: Fiery Slippers; finger1: Philanthropist's Ring; finger2: Advisor's Ring; trinket1: Ankh of Life; main_hand: Staff of Jordan; ranged: Twisted Nether Wand

No-known-source sample (15 of 431, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring; 5010 Inscribed Gold Ring

### Band 50 (orc, 24000000000000000-0000000000000000000-2053235103101351)

Set DPS (verified): 297.4. Weights run: 4.5s. Verify run: 8.9s. 558 eligible items had no known source.

Race sweep: orc 297.4 ± 0.2, undead 297.4 ± 0.2, troll 294.5 ± 0.2 (dps); the guide race orc is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.174 ± 0.019, crit=0.294 ± 0.007 per rating point (14 rating = 1%, 4.110 per %), hit=0.657 ± 0.028 per rating point (10 rating = 1%, 6.568 per %), spell_haste=2.007 ± 0.295, spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.368 ± 0.000, fire_power=0.632 ± 0.001, spirit=not significant (0.175 ± 0.164)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Eye of Flame (3075) | World drop [world_drop] | 30.7 spell_power points (14.83 DPS) | yes | Spellpower Goggles Xtreme Plus (15999, -2.28 DPS, sim-verified) [crafted]; Dreamweave Circlet (10041, -2.82 DPS) [crafted]; Red Mageweave Headband (10033, -3.96 DPS) [crafted] |
| neck | Jarkal's Enhancing Necklace (7888) | Necklace Recovery, Take 3 [quest] | 12.2 spell_power points (5.88 DPS) | yes | Prodigious Shadowshard Pendant (17773, -1.53 DPS) [quest]; Triune Amulet (7722, -1.73 DPS, sim-verified) [dungeon]; Glowing Eye of Mordresh (10769, -1.83 DPS) [dungeon] |
| shoulder | Kentic Amice (11624) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | 17.3 spell_power points (8.37 DPS) | yes | Blood Guard's Dreadweave Mantle (220905, -1.76 DPS) [vendor]; Netherflame Shoulders (254053, -1.99 DPS) [crafted]; Rotgrip Mantle (17732, -2.61 DPS, sim-verified) [dungeon] |
| back | Spritecaster Cape (11623) | Blackrock Depths: High Interrogator Gerstahn  [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Deep Woodlands Cloak (19121, -1.81 DPS, sim-verified) [quest]; Runecloth Cloak (13860, -2.76 DPS) [crafted]; Cindercloth Cloak (14044, -3.13 DPS) [crafted] |
| chest | Robe of the Magi (1716) | World drop [world_drop] | 23.9 spell_power points (11.56 DPS) | yes | Elemental Raiment (9434, -1.41 DPS) [world_drop]; Dreamweave Vest (10021, -1.66 DPS, sim-verified) [crafted]; Runecloth Tunic (13857, -2.42 DPS) [crafted] |
| wrist | Netherflame Cuffs (254065) | Tailoring [crafted] | 10.3 spell_power points (4.98 DPS) | yes | Nethergeld Cuffs (254061, -0.59 DPS) [crafted]; Spidertank Oilrag (9448, -0.63 DPS) [dungeon]; Phoenix Bindings (210781, -1.01 DPS) [crafted] |
| hands | Dreamweave Gloves (10019) | Tailoring [crafted] | 19.9 spell_power points (9.63 DPS) | yes | Fiery Gloves (254099, -2.23 DPS, sim-verified) [crafted]; Runecloth Gloves (13863, -2.31 DPS) [crafted]; Black Mageweave Gloves (10003, -2.38 DPS) [crafted] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 20.3 spell_power points (9.82 DPS) | yes | Ghostweave Cord (254073, -2.12 DPS) [crafted]; Satyrmane Sash (17755, -2.21 DPS) [dungeon]; Defiler's Cloth Girdle (20166, -2.71 DPS) [rep] |
| legs | Spellshock Leggings (9484) | Zul'Farrak [dungeon] | 24.7 spell_power points (11.96 DPS) | yes | Wizardweave Leggings (14132, -2.70 DPS, sim-verified) [crafted]; Stone Guard's Dreadweave Leggings (220906, -3.16 DPS) [vendor]; Senior Designer's Pantaloons (11841, -4.05 DPS) [dungeon] |
| feet | First Sergeant's Dreadweave Boots (220909) | PvP rank 5 · First Sergeant · Horde [vendor] | 16.1 spell_power points (7.80 DPS) | yes | Fiery Sandals (254111, -1.24 DPS, sim-verified) [crafted]; Cindercloth Boots (10044, -1.38 DPS) [crafted]; Gilded Sandals (254107, -1.72 DPS) [crafted] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 13.6 spell_power points (6.58 DPS) | yes | Advisor's Ring (19519, -0.78 DPS) [rep]; Cyclopean Band (11824, -1.30 DPS) [dungeon]; Philanthropist's Ring (281635, -1.33 DPS) [quest] |
| finger2 | Band of the Unicorn (7553) | World drop [world_drop] | 13.0 spell_power points (6.28 DPS) | yes | Advisor's Ring (19519, -0.48 DPS) [rep]; Cyclopean Band (11824, -1.01 DPS) [dungeon]; Philanthropist's Ring (281635, -1.03 DPS) [quest] |
| trinket1 | Zarla's Snack Pouch (276744) | Alcaz Prison: Blazeroar [dungeon] | sim-verified (+2.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -2.01 DPS, sim-verified) [crafted]; Uther's Strength (11302, -2.42 DPS) [world_drop]; Ankh of Life (1713, -4.30 DPS) [world_drop] |
| trinket2 | Rune of the Guard Captain (19120) | Job Opening: Guard Captain of Revantusk Village [quest] | sim-verified (-3.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Ankh of Life (1713, -1.21 DPS) [world_drop] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Kindling Stave (11750, +0.00 DPS) [dungeon]; Enchantresses' Spire (287025, +0.00 DPS) [dungeon]; Staff of Jordan (873, -5.50 DPS, sim-verified) [world_drop] |
| off_hand | Orb of the Forgotten Seer (7685) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 14.0 spell_power points (6.77 DPS) | yes | Flask of Forest Mojo (19115, -1.74 DPS) [quest]; Truesilver Conduit (249455, -1.90 DPS, sim-verified) [crafted]; Orb of Noh'Orahil (15107, -2.07 DPS) [quest] |
| ranged | Pyric Caduceus (11748) | Blackrock Depths: Pyromancer Loregrain [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lesser Eternal Wand (249232, -0.36 DPS) [crafted]; Dreambough Wand (249234, -0.84 DPS) [crafted]; Twisted Nether Wand (249144, -1.33 DPS) [crafted] |

**New at 50:** head: Eye of Flame; neck: Jarkal's Enhancing Necklace; shoulder: Kentic Amice; back: Spritecaster Cape; wrist: Netherflame Cuffs; waist: Ban'thok Sash; legs: Spellshock Leggings; feet: First Sergeant's Dreadweave Boots; finger1: Brainlash; finger2: Band of the Unicorn; trinket1: Zarla's Snack Pouch; trinket2: Rune of the Guard Captain; main_hand: Blade of Eternal Darkness; off_hand: Orb of the Forgotten Seer; ranged: Pyric Caduceus

No-known-source sample (15 of 558, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60 (orc, 25522000000000000-0000000000000000000-2053235103101351)

Set DPS (verified): 492.2. Weights run: 4.4s. Verify run: 29.6s. 1496 eligible items had no known source.

Race sweep: undead 493.0 ± 0.3, orc 492.2 ± 0.4, troll 487.1 ± 0.3 (dps); undead beats the guide race orc by 0.9 (0.18%) ± 0.5, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=-0.107 ± 0.025, crit=0.235 ± 0.007 per rating point (14 rating = 1%, 3.292 per %), hit=0.528 ± 0.028 per rating point (10 rating = 1%, 5.276 per %), spell_haste=not significant (-1.389 ± 0.385), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.422 ± 0.001, fire_power=0.578 ± 0.001, spirit=not significant (-0.348 ± 0.417)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 38.3 spell_power points (17.76 DPS) | yes | Warlord's Dreadweave Hood (231590, -2.91 DPS) [pvp]; Crimson Felt Hat (18727, -3.45 DPS, sim-verified) [dungeon]; Spellpower Goggles Xtreme Plus (15999, -5.23 DPS) [crafted] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 14.3 spell_power points (6.62 DPS) | yes | Beads of Ogre Mojo (22149, -0.59 DPS) [quest]; Jarkal's Enhancing Necklace (7888, -1.06 DPS) [quest]; Archlight Talisman (15856, -1.06 DPS) [quest] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | sim-verified (+0.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Warlord's Dreadweave Mantle (231592, +0.00 DPS) [pvp]; Burial Shawl (18681, -0.14 DPS) [dungeon]; Argent Shoulders (19059, -0.62 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -1.56 DPS, sim-verified) [world]; Spritecaster Cape (11623, -3.38 DPS) [dungeon]; Frostwolf Advisor's Cloak (19085, -3.38 DPS) [rep] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 46.0 spell_power points (21.35 DPS) | yes | Warlord's Dreadweave Robe (231591, -6.50 DPS) [pvp]; Robes of Dark Summons (280057, -8.25 DPS, sim-verified) [dungeon]; Legionnaire's Dreadweave Tunic (227094, -9.75 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 22.0 spell_power points (10.21 DPS) | yes | Runecloth Cuffs (254123, -5.10 DPS) [crafted]; Spidertank Oilrag (9448, -6.03 DPS) [dungeon]; Earthenweave Cuffs (254131, -6.50 DPS) [crafted] |
| hands | Hands of Power (13253) | Blackrock Spire: Quartermaster Zigris [dungeon] | 23.0 spell_power points (10.67 DPS) | yes | General's Dreadweave Gloves (231589, +0.00 DPS) [pvp]; Blood Guard's Dreadweave Gloves (17577, -0.93 DPS) [pvp]; Earth Warder's Gloves (21318, -3.80 DPS, sim-verified) [quest] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 19.0 spell_power points (8.82 DPS) | yes | Defiler's Cloth Girdle (20163, -0.79 DPS) [rep]; Ban'thok Sash (11662, -0.80 DPS) [dungeon]; Frostwolf Cloth Belt (19090, -3.80 DPS, sim-verified) [rep] |
| legs | Outrider's Silk Leggings (22747) | Warsong Outriders [rep] | sim-verified (+2.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Legionnaire's Dreadweave Legguards (227097, +0.00 DPS) [pvp]; General's Dreadweave Pants (231588, +0.00 DPS) [pvp]; Skyshroud Leggings (13170, -2.64 DPS, sim-verified) [dungeon] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 22.0 spell_power points (10.21 DPS) | yes | General's Dreadweave Boots (231593, +0.00 DPS) [pvp]; Omnicast Boots (11822, -0.93 DPS) [dungeon]; Blood Guard's Dreadweave Walkers (227098, -1.86 DPS) [pvp] |
| finger1 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of Orgrimmar (12545, -0.13 DPS) [quest]; Band of the Damned (276073, -1.52 DPS) [dungeon]; Naglering (11669, -12.03 DPS, sim-verified) [dungeon] |
| finger2 | Maiden's Circle (13001) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -1.39 DPS) [dungeon]; Don Mauricio's Band of Domination (22433, -1.72 DPS) [dungeon]; Eye of Orgrimmar (12545, -1.96 DPS, sim-verified) [quest] |
| trinket1 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+4.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Zarla's Snack Pouch (276744, -3.25 DPS) [dungeon]; Second Wind (11819, -4.27 DPS, sim-verified) [dungeon]; Serenity Field (272439, -5.10 DPS) [vendor] |
| trinket2 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (-1.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Sageblade (22383) | Blacksmithing [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mindfang (20214, -3.71 DPS) [rep]; Headmaster's Charge (13937, -4.30 DPS) [dungeon]; Ironbark Staff (20220, -16.74 DPS, sim-verified) [rep] |
| off_hand | Therazane's Touch (19315) | Frostwolf Clan [rep] | 29.0 spell_power points (13.46 DPS) | yes | High Warlord's Tome of Destruction (234563, -1.86 DPS) [pvp]; Tome of Fiery Arcana (19311, -3.21 DPS, sim-verified) [rep]; Spirit of Aquementas (11904, -3.71 DPS) [quest] |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ritssyn's Wand of Bad Mojo (22408, +0.00 DPS) [dungeon]; Oblivion's Touch (18761, -0.93 DPS) [dungeon]; Greater Eternal Wand (249237, -0.93 DPS) [crafted] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robe of the Void; wrist: Dryad's Wrist Bindings; hands: Hands of Power; waist: Magician's Cord; legs: Outrider's Silk Leggings; feet: Venomspew Footpads; finger1: Rune Band of Wizardry; finger2: Maiden's Circle; trinket1: Weakness Analyzer; trinket2: Eye of the Beast; main_hand: Sageblade; off_hand: Therazane's Touch; ranged: Bonecreeper Stylus

No-known-source sample (15 of 1496, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (orc, 25500000033000000-0000000000000000000-0050355103101351)

Set DPS (verified): 877.0. Weights run: 4.9s. Verify run: 28.5s. 1496 eligible items had no known source.

Race sweep: orc 877.0 ± 0.7, undead 872.3 ± 0.7, troll 865.5 ± 0.7 (dps); the guide race orc is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.319 ± 0.048, crit=0.704 ± 0.018 per rating point (14 rating = 1%, 9.858 per %), hit=1.175 ± 0.073 per rating point (10 rating = 1%, 11.753 per %), spell_haste=not significant (2.546 ± 1.000), spell_penetration=not significant (0.000 ± 0.000), shadow_power=0.367 ± 0.001, fire_power=0.633 ± 0.001, spirit=not significant (0.431 ± 0.273)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 50.3 spell_power points (34.48 DPS) | yes | Warlord's Dreadweave Hood (231590, -7.33 DPS) [pvp]; Deathmist Mask (226909, -8.87 DPS) [quest]; Crimson Felt Hat (18727, -12.26 DPS, sim-verified) [dungeon] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 23.3 spell_power points (15.96 DPS) | yes | Lady Maye's Pendant (14558, -4.28 DPS) [world_drop]; Beads of Ogre Mojo (22149, -4.44 DPS) [quest]; Star of Mystaria (12103, -5.31 DPS, sim-verified) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 31.0 spell_power points (21.23 DPS) | yes | Warlord's Dreadweave Mantle (231592, -0.40 DPS) [pvp]; Champion's Dreadweave Spaulders (227092, -3.42 DPS) [pvp]; Argent Shoulders (19059, -4.54 DPS, sim-verified) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Spritecaster Cape (11623, -8.08 DPS) [dungeon]; Shroud of the Exile (15421, -8.29 DPS) [quest]; Crystalline Threaded Cape (20697, -9.28 DPS, sim-verified) [world] |
| chest | Robe of the Void (14153) | Tailoring [crafted] | 48.9 spell_power points (33.46 DPS) | yes | Robes of Dark Summons (280057, -4.21 DPS, sim-verified) [dungeon]; Warlord's Dreadweave Robe (231591, -6.31 DPS) [pvp]; Legionnaire's Dreadweave Tunic (227094, -11.98 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 27.6 spell_power points (18.87 DPS) | yes | Runecloth Cuffs (254123, -9.16 DPS) [crafted]; Wyrmthalak's Shackles (13958, -9.66 DPS) [quest]; Netherflame Cuffs (254065, -10.23 DPS) [crafted] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 31.9 spell_power points (21.85 DPS) | yes | General's Dreadweave Gloves (231589, +0.00 DPS) [pvp]; Hands of Power (13253, -1.77 DPS) [dungeon]; Deathmist Wraps (226911, -2.06 DPS) [quest] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 26.9 spell_power points (18.45 DPS) | yes | Defiler's Cloth Girdle (20163, -0.80 DPS) [rep]; Magician's Cord (272393, -3.64 DPS, sim-verified) [vendor]; Frostwolf Cloth Belt (19090, -3.94 DPS) [rep] |
| legs | Outrider's Silk Leggings (22747) | Warsong Outriders [rep] | 38.4 spell_power points (26.27 DPS) | yes | General's Dreadweave Pants (231588, +0.00 DPS) [pvp]; Skyshroud Leggings (13170, -3.11 DPS) [dungeon]; Ghostweave Pants (14144, -7.85 DPS, sim-verified) [crafted] |
| feet | Venomspew Footpads (275606) | Tailoring [crafted] | 25.4 spell_power points (17.42 DPS) | yes | General's Dreadweave Boots (231593, +0.00 DPS) [pvp]; Omnicast Boots (11822, -1.11 DPS) [dungeon]; Dragonrider Boots (18102, -1.61 DPS) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -1.64 DPS) [world_drop]; Don Julio's Band (19325, -2.47 DPS) [rep]; Naglering (11669, -16.19 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -2.15 DPS) [rep]; Band of the Damned (276073, -2.51 DPS) [dungeon]; Maiden's Circle (13001, -4.46 DPS, sim-verified) [world_drop] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Smolderweb's Eye (13213) | Blackrock Spire: Mother Smolderweb [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, -0.52 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -0.80 DPS) [crafted] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -3.05 DPS) [pvp]; Staff of Sorrow (280082, -10.30 DPS) [dungeon]; Headmaster's Charge (13937, -13.85 DPS, sim-verified) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Brilliant Wand (249385, -0.93 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -1.09 DPS) [dungeon]; Oblivion's Touch (18761, -1.50 DPS, sim-verified) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robe of the Void; wrist: Dryad's Wrist Bindings; hands: Gloves of Spell Mastery; legs: Outrider's Silk Leggings; feet: Venomspew Footpads; finger1: Channeler's Ring; finger2: Rune Band of Wizardry; trinket1: Eye of the Beast; trinket2: Smolderweb's Eye; main_hand: Ironbark Staff; ranged: Bonecreeper Stylus

No-known-source sample (15 of 1496, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3556 Dread Mage Hat; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

