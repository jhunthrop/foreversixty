# Leveling BiS: Shadow

Prototype output of `sim/cmd/leveling-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 20 (human, 020000000000000000-00000000000000000-40500000000000000)

Set DPS (verified): 41.2. Weights run: 2.8s. Verify run: 2.6s. 203 eligible items had no known source.

Race sweep: human 41.2 ± 0.0, gnome 41.0 ± 0.0, night-elf 40.5 ± 0.0, dwarf 40.5 ± 0.0 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.854 ± 0.017, crit=0.160 ± 0.003 per rating point (14 rating = 1%, 2.233 per %), hit=0.491 ± 0.016 per rating point (10 rating = 1%, 4.914 per %), spell_haste=not significant (0.456 ± 0.305), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.002, spirit=not significant (0.431 ± 0.219), mp5=not significant (1.050 ± 0.268)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shadow Circlet (253955) | Tailoring [crafted] | 11.0 spell_power points (0.99 DPS) | yes | Pristine Circlet (253949, -0.45 DPS) [crafted]; Flying Tiger Goggles (4368, -0.83 DPS) [crafted]; Shadow Goggles (4373, -1.06 DPS, sim-verified) [crafted] |
| neck | Scholarly Pendant (277203) | Friend of the Library [quest] | 0.9 spell_power points (0.08 DPS) | yes | Tarnished Locket (279870, -0.25 DPS, sim-verified) [quest] |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 12.7 spell_power points (1.14 DPS) | yes | Reinforced Woolen Shoulders (4315, -0.69 DPS, sim-verified) [crafted]; Double-Stitched Woolen Shoulders (4314, -0.78 DPS) [crafted]; Slime-encrusted Pads (6461, -0.86 DPS) [dungeon] |
| back | Heavy Woolen Cloak (4311) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Caretaker's Cape (20428, -0.17 DPS) [rep]; Sanguine Cape (14376, -0.21 DPS) [world_drop]; Pearl-clasped Cloak (5542, -0.42 DPS, sim-verified) [crafted] |
| chest | Necrology Robes (2292) | Shadowfang Keep [dungeon] | 18.3 spell_power points (1.64 DPS) | yes | Filigreed Shadow Gown (253907, -0.44 DPS, sim-verified) [crafted]; Filigreed Pristine Gown (253901, -0.69 DPS) [crafted]; Gray Woolen Robe (2585, -0.90 DPS) [crafted] |
| wrist | Mindthrust Bracers (1974) | Shadowfang Keep [dungeon] | 7.4 spell_power points (0.67 DPS) | yes | Repurposed Hair Band (281256, -0.44 DPS) [quest]; Seer's Cuffs (3645, -0.51 DPS) [dungeon]; Bright Bracers (3647, -1.48 DPS, sim-verified) [world_drop] |
| hands | Shadow Gloves (253919) | Tailoring [crafted] | 9.6 spell_power points (0.86 DPS) | yes | Pristine Gloves (253913, -0.27 DPS) [crafted]; Gnoll Casting Gloves (892, -0.32 DPS) [world]; Serpent Gloves (5970, -0.55 DPS, sim-verified) [dungeon] |
| waist | Shadow Sash (253931) | Tailoring [crafted] | 10.4 spell_power points (0.94 DPS) | yes | Pristine Sash (253925, -0.28 DPS, sim-verified) [crafted]; Keller's Girdle (2911, -0.32 DPS) [world_drop]; Novice Arcanist's Sash (253885, -0.35 DPS) [crafted] |
| legs | Filigreed Shadow Leggings (253943) | Tailoring [crafted] | 17.9 spell_power points (1.60 DPS) | yes | Filigreed Pristine Leggings (253937, -0.47 DPS, sim-verified) [crafted]; Darkweave Breeches (12987, -0.83 DPS) [world_drop]; Colorful Kilt (10048, -0.96 DPS) [crafted] |
| feet | Spidersilk Boots (4320) | Tailoring [crafted] | 10.4 spell_power points (0.94 DPS) | yes | Shadow Boots (253895, -0.17 DPS) [crafted]; Red Woolen Boots (4313, -0.38 DPS) [crafted]; Pristine Boots (253889, -0.44 DPS) [crafted] |
| finger1 | Lorekeeper's Ring (20431) | Silverwing Sentinels [rep] | 7.1 spell_power points (0.64 DPS) | yes | Lavishly Jeweled Ring (1156, -0.18 DPS) [dungeon]; Band of Purification (12996, -0.41 DPS) [world_drop]; Volcanic Rock Ring (12053, -0.41 DPS) [world_drop] |
| finger2 | Minor Channeling Ring (1449) | WANTED: Chok'sul [quest] | 6.7 spell_power points (0.60 DPS) | yes | Band of Purification (12996, -0.37 DPS) [world_drop]; Volcanic Rock Ring (12053, -0.37 DPS) [world_drop]; Lavishly Jeweled Ring (1156, -0.41 DPS, sim-verified) [dungeon] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Staff of the Blessed Seer (2271) | Blackfathom Deeps [dungeon] | 32.3 spell_power points (2.90 DPS) | yes | Witching Stave (1484, -0.09 DPS) [dungeon]; Evocator's Blade (2567, -0.21 DPS, sim-verified) [dungeon]; Emberstone Staff (5201, -0.75 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Skycaller (12984) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cookie's Stirring Rod (5198, -0.85 DPS, sim-verified) [dungeon]; Deepblaze (279896, -2.75 DPS) [quest]; Sizzle Stick (8071, -3.37 DPS) [quest] |

**New at 20:** head: Shadow Circlet; neck: Scholarly Pendant; shoulder: Magician's Mantle; back: Heavy Woolen Cloak; chest: Necrology Robes; wrist: Mindthrust Bracers; hands: Shadow Gloves; waist: Shadow Sash; legs: Filigreed Shadow Leggings; feet: Spidersilk Boots; finger1: Lorekeeper's Ring; finger2: Minor Channeling Ring; main_hand: Staff of the Blessed Seer; ranged: Skycaller

No-known-source sample (15 of 203, see the JSON for more): 1189 Overseer's Ring; 2664 Spinner Fang; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 6360 Steelscale Crushfish; 6478 Rat Stompers; 8350 The 1 Ring; 14148 Crystalline Cuffs; 14149 Subterranean Cape; 14150 Robe of Evocation; 14151 Chanting Blade

### Band 30 (human, 020000000000000000-00000000000000000-50542001200000000)

Set DPS (verified): 66.1. Weights run: 2.7s. Verify run: 4.5s. 326 eligible items had no known source.

Race sweep: gnome 66.2 ± 0.1, human 66.1 ± 0.1, dwarf 65.4 ± 0.1, night-elf 65.3 ± 0.1 (dps); gnome beats the guide race human by 0.1 (0.10%) ± 0.1, inside error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.441 ± 0.011, crit=0.158 ± 0.003 per rating point (14 rating = 1%, 2.212 per %), hit=0.443 ± 0.013 per rating point (10 rating = 1%, 4.431 per %), spell_haste=not significant (0.020 ± 0.057), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.002, spirit=-1.776 ± 0.134, mp5=not significant (-0.539 ± 0.173)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Filigreed Shadow Circlet (253981) | Tailoring [crafted] | 14.0 spell_power points (1.34 DPS) | yes | Shadow Hood (4323, -0.21 DPS) [crafted]; Holy Shroud (2721, -0.29 DPS) [world_drop]; Shadow Circlet (253955, -0.29 DPS) [crafted] |
| neck | Archmagister's Faceted Pendant (273049) | Shade of the Archmage [world] | 2.6 spell_power points (0.25 DPS) | yes | Seal of the Expedition (271920, -0.04 DPS) [rep]; Crystal Starfire Medallion (5003, -0.08 DPS) [world_drop]; Kaleidoscope Chain (13084, -0.08 DPS) [world_drop] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 13.0 spell_power points (1.24 DPS) | yes | Invoker's Mantle (215365, -0.36 DPS) [crafted]; Magician's Mantle (12998, -0.38 DPS) [world_drop]; Death Speaker Mantle (6685, -0.48 DPS, sim-verified) [dungeon] |
| back | Vine Pruner's Cloak (279835) | A Green Sample [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hillman's Cloak (3719, +0.00 DPS) [crafted]; Heavy Woolen Cloak (4311, -0.10 DPS) [crafted]; Caretaker's Cape (19533, -0.10 DPS) [rep] |
| chest | Shadow Gown (253967) | Tailoring [crafted] | sim-verified (66.1 DPS) | yes | Green Silk Armor (7065, -0.13 DPS) [crafted]; Beguiler Robes (7728, -0.17 DPS) [dungeon]; Necrology Robes (2292, -0.28 DPS, sim-verified) [dungeon] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 9.0 spell_power points (0.86 DPS) | yes | Nightsky Wristbands (6407, -0.61 DPS) [world_drop]; Stonecloth Bindings (14416, -0.65 DPS) [world_drop]; Glowing Magical Bracelets (13106, -1.98 DPS, sim-verified) [world_drop] |
| hands | Ephemeral Grips (273034) | Arcane Anomaly [world] | 12.1 spell_power points (1.15 DPS) | yes | Shadow Gloves (253919, -0.36 DPS) [crafted]; Serpent Gloves (5970, -0.49 DPS) [dungeon]; Hands of Darkness (7047, -0.65 DPS, sim-verified) [crafted] |
| waist | Highlander's Cloth Girdle (20099) | The League of Arathor [rep] | 12.3 spell_power points (1.18 DPS) | yes | Belt of Arugal (6392, -0.19 DPS) [dungeon]; Invoker's Cord (215366, -0.30 DPS) [crafted]; Crimson Silk Belt (7055, -0.31 DPS) [crafted] |
| legs | Shadow Leggings (253993) | Tailoring [crafted] | 17.1 spell_power points (1.63 DPS) | yes | Filigreed Shadow Leggings (253943, -0.33 DPS) [crafted]; Gaze Dreamer Pants (6903, -0.49 DPS) [dungeon]; Necromancer Leggings (2277, -0.92 DPS, sim-verified) [world_drop] |
| feet | Black Slippers (254007) | Tailoring [crafted] | 16.1 spell_power points (1.54 DPS) | yes | Spidersilk Boots (4320, -0.70 DPS) [crafted]; Acidic Walkers (9454, -0.72 DPS) [dungeon]; Gilded Slippers (254001, -0.80 DPS, sim-verified) [crafted] |
| finger1 | Snake Hoop (6750) | Willix the Importer [quest] | 8.2 spell_power points (0.78 DPS) | yes | Ring of Power Regulation (273030, -0.21 DPS) [dungeon]; Minor Channeling Ring (1449, -0.22 DPS) [quest]; Runemender's Seal (273031, -0.24 DPS) [world] |
| finger2 | Lorekeeper's Ring (19525) | Silverwing Sentinels [rep] | 7.0 spell_power points (0.67 DPS) | yes | Ring of Power Regulation (273030, -0.10 DPS) [dungeon]; Minor Channeling Ring (1449, -0.11 DPS) [quest]; Runemender's Seal (273031, -0.13 DPS) [world] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Swinetusk Shank (6691) | Razorfen Kraul: Agathelos the Raging [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Staff of the Shade (2549, -0.29 DPS) [dungeon]; Tendonscraper Dagger (273053, -0.38 DPS) [world]; Glimmering Staff (249392, -1.89 DPS, sim-verified) [crafted] |
| off_hand | Orb of Mystic Insight (249394) | Enchanting [crafted] | 9.6 spell_power points (0.92 DPS) | yes | Orb of Mistmantle (13031, -0.51 DPS, sim-verified) [world_drop]; Eye of Paleth (2943, -0.54 DPS) [quest]; Orb of Souls (249395, -0.54 DPS) [crafted] |
| ranged | Starfaller (13063) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wand of Mana Concentration (273043, -0.87 DPS, sim-verified) [world]; Gyromatic Icemaker (9489, -1.79 DPS) [dungeon]; Gravestone Scepter (7001, -2.09 DPS) [quest] |

**New at 30:** head: Filigreed Shadow Circlet; neck: Archmagister's Faceted Pendant; shoulder: Bloodmage Mantle; back: Vine Pruner's Cloak; chest: Shadow Gown; wrist: Spidertank Oilrag; hands: Ephemeral Grips; waist: Highlander's Cloth Girdle; legs: Shadow Leggings; feet: Black Slippers; finger1: Snake Hoop; finger2: Lorekeeper's Ring; main_hand: Swinetusk Shank; off_hand: Orb of Mystic Insight; ranged: Starfaller

No-known-source sample (15 of 326, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5971 Feathered Cape; 6360 Steelscale Crushfish

### Band 40 (human, 020000000000000000-00000000000000000-52542001201300040)

Set DPS (verified): 96.8. Weights run: 2.8s. Verify run: 3.6s. 442 eligible items had no known source.

Race sweep: gnome 98.8 ± 0.1, human 96.8 ± 0.1, night-elf 95.7 ± 0.1, dwarf 95.6 ± 0.1 (dps); gnome beats the guide race human by 2.0 (2.09%) ± 0.2, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.879 ± 0.025, crit=0.242 ± 0.006 per rating point (14 rating = 1%, 3.391 per %), hit=0.718 ± 0.029 per rating point (10 rating = 1%, 7.184 per %), spell_haste=not significant (0.489 ± 0.256), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.002, spirit=not significant (-0.090 ± 0.254), mp5=1.920 ± 0.404

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Miner's Hat of the Deep (9429) | Uldaman [dungeon] | 26.9 spell_power points (3.61 DPS) | yes | Papal Fez (9431, -0.54 DPS) [dungeon]; Spellpower Goggles Xtreme (10502, -0.80 DPS) [crafted]; Corpseshroud (10574, -1.05 DPS, sim-verified) [dungeon] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | 14.0 spell_power points (1.88 DPS) | yes | Triune Amulet (7722, -0.81 DPS) [dungeon]; Black Horn Necklace (279863, -0.81 DPS) [dungeon]; Prodigious Shadowshard Pendant (17773, -1.17 DPS, sim-verified) [quest] |
| shoulder | Inquisitor's Shawl (19507) | Scarlet Monastery: High Inquisitor Fairbanks [dungeon] | 18.4 spell_power points (2.47 DPS) | yes | Bloodmage Mantle (7684, -0.20 DPS) [dungeon]; Berylline Pads (4197, -0.35 DPS) [quest]; Green Silken Shoulders (7057, -0.50 DPS, sim-verified) [crafted] |
| back | Priestess Cloak (274613) | The Drowned City: Var'Taka [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Guardian Cloak (5965, -1.23 DPS) [crafted]; Expeditionary's Cape (271922, -1.33 DPS) [rep]; Long Silken Cloak (4326, -1.90 DPS, sim-verified) [crafted] |
| chest | Robe of the Magi (1716) | World drop [world_drop] | 27.3 spell_power points (3.65 DPS) | yes | Dreamweave Vest (10021, -0.18 DPS) [crafted]; Robe of Power (7054, -0.37 DPS) [crafted]; Shadoweave Robe (10004, -0.84 DPS) [crafted] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 14.8 spell_power points (1.98 DPS) | yes | Arcane Runed Bracers (4744, -0.77 DPS) [quest]; Windchaser Cuffs (14429, -0.92 DPS) [world_drop]; Mindthrust Bracers (1974, -1.03 DPS, sim-verified) [dungeon] |
| hands | Dreamweave Gloves (10019) | Tailoring [crafted] | 21.5 spell_power points (2.88 DPS) | yes | Black Handwraps (254027, -0.18 DPS) [crafted]; Red Mageweave Gloves (10018, -0.23 DPS) [crafted]; Shadoweave Gloves (10023, -0.55 DPS, sim-verified) [crafted] |
| waist | Black Cord (254043) | Tailoring [crafted] | 21.0 spell_power points (2.82 DPS) | yes | Highlander's Cloth Girdle (20098, -0.47 DPS) [rep]; Deathmage Sash (10771, -0.80 DPS, sim-verified) [dungeon]; Gilded Cord (254037, -0.80 DPS) [crafted] |
| legs | Red Mageweave Pants (10009) | Tailoring [crafted] | 24.5 spell_power points (3.29 DPS) | yes | Shadoweave Pants (10002, -0.47 DPS) [crafted]; Shadow Leggings (253993, -0.59 DPS) [crafted]; Shadecaster's Leggings (274999, -0.76 DPS, sim-verified) [dungeon] |
| feet | Black Slippers (254007) | Tailoring [crafted] | 19.1 spell_power points (2.57 DPS) | yes | Gilded Slippers (254001, -0.84 DPS, sim-verified) [crafted]; Acidic Walkers (9454, -0.95 DPS) [dungeon]; Spidersilk Boots (4320, -1.16 DPS) [crafted] |
| finger1 | Underworld Band (1980) | World drop [world_drop] | 18.4 spell_power points (2.46 DPS) | yes | Philanthropist's Ring (281635, -0.54 DPS) [quest]; Ring of Power Regulation (273030, -0.89 DPS) [dungeon]; Snake Hoop (6750, -1.07 DPS) [quest] |
| finger2 | Lorekeeper's Ring (19524) | Silverwing Sentinels [rep] | 14.8 spell_power points (1.98 DPS) | yes | Philanthropist's Ring (281635, -0.05 DPS) [quest]; Ring of Power Regulation (273030, -0.40 DPS) [dungeon]; Snake Hoop (6750, -0.59 DPS) [quest] |
| trinket1 | Enriched Seal (271905) | Theramore Expeditionary Force [rep] | sim-verified (+1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shadowlight Athame (274998, -3.41 DPS, sim-verified) [dungeon]; Bloodspine Staff (274606, -4.38 DPS) [dungeon]; Illusionary Rod (7713, -4.78 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Jaina's Firestarter (13064) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Plaguerot Sprig (10766, -0.79 DPS, sim-verified) [dungeon]; Earthen Rod (9381, -2.70 DPS) [dungeon]; Umbral Wand (5216, -3.05 DPS) [dungeon] |

**New at 40:** head: Miner's Hat of the Deep; neck: Glowing Eye of Mordresh; shoulder: Inquisitor's Shawl; back: Priestess Cloak; chest: Robe of the Magi; hands: Dreamweave Gloves; waist: Black Cord; legs: Red Mageweave Pants; finger1: Underworld Band; finger2: Lorekeeper's Ring; trinket1: Enriched Seal; trinket2: Ankh of Life; main_hand: Staff of Jordan; ranged: Jaina's Firestarter

No-known-source sample (15 of 442, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring; 5010 Inscribed Gold Ring

### Band 50 (human, 025003000000000000-00000000000000000-52542001201300051)

Set DPS (verified): 229.1. Weights run: 2.8s. Verify run: 5.4s. 575 eligible items had no known source.

Race sweep: gnome 232.1 ± 0.3, human 229.1 ± 0.3, dwarf 224.1 ± 0.3, night-elf 223.9 ± 0.3 (dps); gnome beats the guide race human by 2.9 (1.27%) ± 0.4, beyond error.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=1.540 ± 0.027, crit=0.568 ± 0.013 per rating point (14 rating = 1%, 7.949 per %), hit=0.820 ± 0.035 per rating point (10 rating = 1%, 8.196 per %), spell_haste=not significant (-0.029 ± 0.265), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.002, spirit=not significant (0.159 ± 0.227), mp5=2.064 ± 0.347

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Bad Mojo Mask (9470) | Zul'Farrak: Shadowpriest Sezz'ziz [dungeon] | 52.3 spell_power points (13.36 DPS) | yes | Red Mageweave Headband (10033, -0.65 DPS) [crafted]; Chief Architect's Monocle (11839, -1.71 DPS) [dungeon]; Soulcatcher Halo (10630, -2.00 DPS) [dungeon] |
| neck | Horizon Choker (13085) | World drop [world_drop] | 22.2 spell_power points (5.66 DPS) | yes | Glowing Eye of Mordresh (10769, -0.73 DPS) [dungeon]; Gemshard Heart (17707, -0.85 DPS) [dungeon]; Mindburst Medallion (11196, -1.57 DPS) [quest] |
| shoulder | Rotgrip Mantle (17732) | Maraudon: Rotgrip [dungeon] | 40.7 spell_power points (10.39 DPS) | yes | Kentic Amice (11624, -1.47 DPS) [dungeon]; Mantle of Lost Hope (22234, -1.66 DPS) [dungeon]; Netherpearl Shoulders (254055, -2.66 DPS) [crafted] |
| back | Priestess Cloak (274613) | The Drowned City: Var'Taka [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Expeditionary's Cape (271921, -0.96 DPS) [rep]; Runecloth Cloak (13860, -1.22 DPS) [crafted]; Spritecaster Cape (11623, -1.37 DPS, sim-verified) [dungeon] |
| chest | Robes of Insight (940) | World drop [world_drop] | 47.9 spell_power points (12.24 DPS) | yes | Runecloth Robe (13858, -1.94 DPS, sim-verified) [crafted]; Acumen Robes (17775, -2.77 DPS) [quest]; Knight's Dreadweave Vest (220886, -2.82 DPS) [vendor] |
| wrist | Aristocratic Cuffs (12546) | Blackrock Depths [dungeon] | 27.1 spell_power points (6.91 DPS) | yes | Netherpearl Cuffs (254067, -0.64 DPS) [crafted]; Bloodband Bracers (11469, -1.98 DPS) [quest]; Shizzle's Nozzle Wiper (11917, -2.08 DPS) [quest] |
| hands | Black Gloves (254101) | Tailoring [crafted] | 35.7 spell_power points (9.10 DPS) | yes | Silkweb Gloves (11634, -2.13 DPS, sim-verified) [dungeon]; Runecloth Gloves (13863, -2.14 DPS) [crafted]; Sergeant Major's Dreadweave Gloves (220890, -2.25 DPS) [vendor] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 35.6 spell_power points (9.08 DPS) | yes | Black Waistcord (254087, -0.70 DPS) [crafted]; Deathmage Sash (10771, -1.40 DPS) [dungeon]; Dawnspire Cord (12466, -1.41 DPS, sim-verified) [dungeon] |
| legs | Felcloth Pants (14107) | Tailoring [crafted] | 44.5 spell_power points (11.35 DPS) | yes | Spellshock Leggings (9484, -1.55 DPS) [dungeon]; Knight's Dreadweave Leggings (220888, -1.66 DPS, sim-verified) [vendor]; Kilt of the Atal'ai Prophet (10807, -2.78 DPS) [dungeon] |
| feet | Black Sandals (254113) | Tailoring [crafted] | 33.9 spell_power points (8.64 DPS) | yes | Coldstone Slippers (18697, -1.03 DPS) [dungeon]; Sergeant Major's Dreadweave Boots (220891, -1.86 DPS, sim-verified) [vendor]; Southsea Mojo Boots (20641, -2.28 DPS) [quest] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 27.2 spell_power points (6.94 DPS) | yes | Underworld Band (1980, -1.40 DPS) [world_drop]; Woodseed Hoop (17768, -1.48 DPS) [quest]; Cyclopean Band (11824, -1.73 DPS) [dungeon] |
| finger2 | Mindseye Circle (10634) | Sunken Temple: Atal'ai Warrior [dungeon] | 22.6 spell_power points (5.76 DPS) | yes | Underworld Band (1980, -0.22 DPS) [world_drop]; Woodseed Hoop (17768, -0.30 DPS) [quest]; Cyclopean Band (11824, -0.55 DPS) [dungeon] |
| trinket1 | Frozen Heart of the Mountain (249469) | Enchanting [crafted] | sim-verified (+3.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Enriched Seal (271903, +0.00 DPS) [rep]; Uther's Strength (11302, -0.35 DPS) [world_drop] |
| trinket2 | Zarla's Snack Pouch (276744) | Alcaz Prison: Blazeroar [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Enriched Seal (271903, -0.17 DPS) [rep]; Uther's Strength (11302, -1.32 DPS, sim-verified) [world_drop] |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blade of Eternal Darkness (17780, -1.95 DPS, sim-verified) [dungeon]; Glowing Brightwood Staff (812, -2.19 DPS) [world_drop]; Enchantresses' Spire (287025, -2.64 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Woestave (20082) | Blood of Morphaz [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Pyric Caduceus (11748, -2.11 DPS) [dungeon]; Noxious Shooter (17745, -2.17 DPS) [dungeon]; Tidesong Wand (276735, -7.33 DPS, sim-verified) [dungeon] |

**New at 50:** head: Bad Mojo Mask; neck: Horizon Choker; shoulder: Rotgrip Mantle; chest: Robes of Insight; wrist: Aristocratic Cuffs; hands: Black Gloves; waist: Ban'thok Sash; legs: Felcloth Pants; feet: Black Sandals; finger1: Brainlash; finger2: Mindseye Circle; trinket1: Frozen Heart of the Mountain; trinket2: Zarla's Snack Pouch; ranged: Woestave

No-known-source sample (15 of 575, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60 (human, 025105031030000000-00000000000000000-52542001201300051)

Set DPS (verified): 436.4. Weights run: 2.8s. Verify run: 26.9s. 1557 eligible items had no known source.

Race sweep: human 436.4 ± 0.4, gnome 435.9 ± 0.4, dwarf 430.2 ± 0.4, night-elf 430.1 ± 0.4 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=1.017 ± 0.022, crit=0.722 ± 0.015 per rating point (14 rating = 1%, 10.107 per %), hit=0.941 ± 0.038 per rating point (10 rating = 1%, 9.413 per %), spell_haste=not significant (0.679 ± 0.265), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, spirit=not significant (0.649 ± 0.330), mp5=not significant (1.368 ± 0.374)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Virtuous Crown (226947) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Headdress (17602, +0.00 DPS) [vendor]; Field Marshal's Satin Crown (231616, +0.00 DPS) [vendor]; Spellweaver's Turban (22267, -10.56 DPS, sim-verified) [dungeon] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 30.8 spell_power points (10.09 DPS) | yes | Lady Maye's Pendant (14558, -0.16 DPS) [world_drop]; Dark Advisor's Pendant (18691, -0.87 DPS) [dungeon]; Nacreous Shell Necklace (22403, -1.39 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | sim-verified (+1.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Field Marshal's Satin Epaulets (231621, +0.00 DPS) [vendor]; Shroud of the Nathrezim (18720, -0.57 DPS) [dungeon]; Theramore Shoulderpads (271953, -1.48 DPS, sim-verified) [rep] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -3.05 DPS, sim-verified) [quest]; Crystalline Threaded Cape (20697, -3.11 DPS) [world]; Spritecaster Cape (11623, -3.13 DPS) [dungeon] |
| chest | Virtuous Robe (226945) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Satin Vestments (17605, +0.00 DPS) [vendor]; Field Marshal's Satin Robe (231618, +0.00 DPS) [vendor]; Robe of Winter Night (14136, -9.94 DPS, sim-verified) [crafted] |
| wrist | Virtuous Bracers (226949) | An Earnest Proposition [quest] | sim-verified (+7.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Satin Bracers (17606, +0.00 DPS) [pvp]; Dryad's Wrist Bindings (19596, +0.00 DPS) [rep] |
| hands | Virtuous Gloves (226966) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Hands of Power (13253, +0.00 DPS) [dungeon]; Marshal's Satin Gloves (17608, +0.00 DPS) [vendor]; Gloves of Spell Mastery (14146, -9.48 DPS, sim-verified) [crafted] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 43.4 spell_power points (14.22 DPS) | yes | Marshal's Satin Sash (17609, -3.37 DPS) [pvp]; Ban'thok Sash (11662, -3.57 DPS, sim-verified) [dungeon]; Thuzadin Sash (18740, -3.95 DPS) [dungeon] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 62.4 spell_power points (20.43 DPS) | yes | Marshal's Satin Pants (17603, -1.16 DPS) [vendor]; Marshal's Satin Leggings (231619, -1.16 DPS) [vendor]; Leggings of Torment (22342, -3.97 DPS) [dungeon] |
| feet | Dragonrider Boots (18102) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 34.3 spell_power points (11.22 DPS) | yes | Omnicast Boots (11822, +0.00 DPS) [dungeon]; Marshal's Satin Sandals (17607, +0.00 DPS) [vendor]; Marshal's Satin Treads (231620, +0.00 DPS) [vendor] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -1.19 DPS) [world_drop]; Seal of Rivendare (13345, -2.41 DPS) [dungeon]; Naglering (11669, -12.62 DPS, sim-verified) [dungeon] |
| finger2 | Band of the Damned (276073) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.35 DPS) [world_drop]; Seal of Rivendare (13345, -1.57 DPS) [dungeon]; Songstone of Ironforge (12543, -1.63 DPS) [quest] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+7.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Smolderweb's Eye (13213, -0.50 DPS) [dungeon] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Eye of the Beast (13968, +0.00 DPS) [quest]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20069, +0.00 DPS) [rep]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Blade of Eternal Darkness (17780, -9.45 DPS, sim-verified) [dungeon] |
| off_hand | Book of the Dead (13353) | Stratholme: Balnazzar [dungeon] | 37.7 spell_power points (12.36 DPS) | yes | Grand Marshal's Tome of Power (234589, +0.00 DPS) [pvp]; Tome of Shadow Force (19309, -2.21 DPS) [rep]; Grand Marshal's Tome of Restoration (234590, -2.79 DPS) [pvp] |
| ranged | Oblivion's Touch (18761) | Scholomance: Death Knight Darkreaver [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, +0.00 DPS) [dungeon]; Ritssyn's Wand of Bad Mojo (22408, -1.19 DPS) [dungeon]; Brilliant Wand (249385, -1.94 DPS, sim-verified) [crafted] |

**New at 60:** head: Virtuous Crown; neck: Jeweled Amulet of Cainwyn; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Virtuous Robe; wrist: Virtuous Bracers; hands: Virtuous Gloves; waist: Magician's Cord; legs: Sentinel's Silk Leggings; feet: Dragonrider Boots; finger1: Channeler's Ring; finger2: Band of the Damned; trinket1: Burst of Knowledge; trinket2: Second Wind; main_hand: Hand of Edward the Odd; off_hand: Book of the Dead; ranged: Oblivion's Touch

No-known-source sample (15 of 1557, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (human, 005105031030000000-00000000000000000-50052201211312251)

Set DPS (verified): 798.2. Weights run: 3.1s. Verify run: 24.2s. 1557 eligible items had no known source.

Race sweep: human 798.2 ± 0.5, night-elf 797.8 ± 0.5, dwarf 796.5 ± 0.5, gnome 795.2 ± 0.5 (dps); the guide race human is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.269 ± 0.008, crit=0.948 ± 0.017 per rating point (14 rating = 1%, 13.268 per %), hit=1.154 ± 0.049 per rating point (10 rating = 1%, 11.544 per %), spell_haste=1.526 ± 0.266, spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, spirit=not significant (0.000 ± 0.000), mp5=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 44.5 spell_power points (21.47 DPS) | yes | Field Marshal's Headdress (17602, -1.94 DPS) [vendor]; Field Marshal's Satin Crown (231616, -1.94 DPS) [vendor]; Felcloth Hood (14111, -3.94 DPS, sim-verified) [crafted] |
| neck | Dark Advisor's Pendant (18691) | Scholomance: Vectus [dungeon] | sim-verified (+1.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Nacreous Shell Necklace (22403, -1.07 DPS, sim-verified) [dungeon]; Emberfury Talisman (12929, -1.39 DPS) [dungeon]; Star of Mystaria (12103, -2.54 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 33.8 spell_power points (16.27 DPS) | yes | Field Marshal's Satin Epaulets (231621, -1.63 DPS) [vendor]; Felcloth Shoulders (14112, -3.83 DPS, sim-verified) [crafted]; Argent Shoulders (19059, -4.22 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -2.22 DPS, sim-verified) [world]; Spritecaster Cape (11623, -6.79 DPS) [dungeon]; Shroud of the Exile (15421, -7.23 DPS) [quest] |
| chest | Robe of Winter Night (14136) | Tailoring [crafted] | 43.2 spell_power points (20.83 DPS) | yes | Robes of Dark Summons (280057, -0.70 DPS) [dungeon]; Field Marshal's Satin Vestments (17605, -1.30 DPS) [vendor]; Field Marshal's Satin Robe (231618, -1.30 DPS) [vendor] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 24.2 spell_power points (11.64 DPS) | yes | Netherpearl Cuffs (254067, -4.47 DPS) [crafted]; Runecloth Cuffs (254123, -5.04 DPS) [crafted]; Arena Wristguards (18709, -5.24 DPS) [world] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 38.2 spell_power points (18.42 DPS) | yes | Marshal's Satin Gloves (17608, -5.65 DPS) [vendor]; Marshal's Satin Grips (231617, -5.65 DPS) [vendor]; Hands of Power (13253, -6.16 DPS, sim-verified) [dungeon] |
| waist | Highlander's Cloth Girdle (20047) | The League of Arathor [rep] | 28.9 spell_power points (13.92 DPS) | yes | Ban'thok Sash (11662, -1.28 DPS) [dungeon]; Magician's Cord (272393, -1.65 DPS) [vendor]; Black Waistcord (254087, -3.60 DPS) [crafted] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | 61.2 spell_power points (29.51 DPS) | yes | Leggings of Torment (22342, -11.25 DPS, sim-verified) [dungeon]; Marshal's Satin Pants (17603, -11.36 DPS) [vendor]; Marshal's Satin Leggings (231619, -11.36 DPS) [vendor] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | 23.2 spell_power points (11.19 DPS) | yes | Marshal's Satin Sandals (17607, +0.00 DPS) [vendor]; Marshal's Satin Treads (231620, +0.00 DPS) [vendor]; Black Sandals (254113, -0.39 DPS) [crafted] |
| finger1 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.24 DPS) [vendor]; Don Mauricio's Band of Domination (22433, -0.26 DPS) [dungeon]; Naglering (11669, -10.09 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.11 DPS) [vendor]; Don Mauricio's Band of Domination (22433, -0.13 DPS) [dungeon]; Maiden's Circle (13001, -2.25 DPS) [world_drop] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Thunderbrew's Boot Flask (744, -6.37 DPS, sim-verified) [quest] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+4.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, -3.11 DPS) [dungeon]; Zarla's Snack Pouch (276744, -3.37 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -4.20 DPS, sim-verified) [crafted] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -2.34 DPS) [pvp]; Headmaster's Charge (13937, -13.31 DPS, sim-verified) [dungeon]; Lord Valthalak's Staff of Command (22335, -14.16 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Woestave (20082, -0.65 DPS) [quest]; Ritssyn's Wand of Bad Mojo (22408, -0.65 DPS) [dungeon]; Oblivion's Touch (18761, -0.70 DPS) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Dark Advisor's Pendant; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robe of Winter Night; wrist: Dryad's Wrist Bindings; hands: Gloves of Spell Mastery; waist: Highlander's Cloth Girdle; legs: Sentinel's Silk Leggings; feet: Omnicast Boots; finger1: Don Julio's Band; finger2: Rune Band of Wizardry; trinket1: Eye of the Beast; trinket2: Weakness Analyzer; main_hand: Ironbark Staff; ranged: Bonecreeper Stylus

No-known-source sample (15 of 1557, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

## Horde

### Band 20 (undead, 020000000000000000-00000000000000000-40500000000000000)

Set DPS (verified): 44.1. Weights run: 2.8s. Verify run: 2.3s. 196 eligible items had no known source.

Race sweep: undead 44.1 ± 0.0, troll 40.0 ± 0.0 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.854 ± 0.017, crit=0.160 ± 0.003 per rating point (14 rating = 1%, 2.233 per %), hit=0.491 ± 0.016 per rating point (10 rating = 1%, 4.914 per %), spell_haste=not significant (0.456 ± 0.305), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.002, spirit=not significant (0.431 ± 0.219), mp5=not significant (1.050 ± 0.268)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shadow Circlet (253955) | Tailoring [crafted] | 11.0 spell_power points (0.99 DPS) | yes | Pristine Circlet (253949, -0.45 DPS) [crafted]; Flying Tiger Goggles (4368, -0.83 DPS) [crafted]; Shadow Goggles (4373, -0.95 DPS, sim-verified) [crafted] |
| neck | Roadwatcher's Confidence (281265) | Watching the Roads [quest] | 1.3 spell_power points (0.12 DPS) | yes | Scholarly Pendant (277203, -0.04 DPS) [quest] |
| shoulder | Magician's Mantle (12998) | World drop [world_drop] | 12.7 spell_power points (1.14 DPS) | yes | Reinforced Woolen Shoulders (4315, -0.73 DPS, sim-verified) [crafted]; Double-Stitched Woolen Shoulders (4314, -0.78 DPS) [crafted]; Slime-encrusted Pads (6461, -0.86 DPS) [dungeon] |
| back | Heavy Woolen Cloak (4311) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Battle Healer's Cloak (20427, -0.17 DPS) [rep]; Sanguine Cape (14376, -0.21 DPS) [world_drop]; Pearl-clasped Cloak (5542, -0.36 DPS, sim-verified) [crafted] |
| chest | Necrology Robes (2292) | Shadowfang Keep [dungeon] | 18.3 spell_power points (1.64 DPS) | yes | Filigreed Shadow Gown (253907, -0.54 DPS, sim-verified) [crafted]; Filigreed Pristine Gown (253901, -0.69 DPS) [crafted]; Gray Woolen Robe (2585, -0.90 DPS) [crafted] |
| wrist | Mindthrust Bracers (1974) | Shadowfang Keep [dungeon] | 7.4 spell_power points (0.67 DPS) | yes | Tabitha's Cuffs (251486, -0.40 DPS) [quest]; Owlbeard Bracers (16981, -0.42 DPS) [quest]; Bright Bracers (3647, -0.84 DPS, sim-verified) [world_drop] |
| hands | Shadow Gloves (253919) | Tailoring [crafted] | 9.6 spell_power points (0.86 DPS) | yes | Pristine Gloves (253913, -0.27 DPS) [crafted]; Gnoll Casting Gloves (892, -0.32 DPS) [world]; Serpent Gloves (5970, -0.45 DPS, sim-verified) [dungeon] |
| waist | Shadow Sash (253931) | Tailoring [crafted] | 10.4 spell_power points (0.94 DPS) | yes | Pristine Sash (253925, -0.31 DPS, sim-verified) [crafted]; Keller's Girdle (2911, -0.32 DPS) [world_drop]; Novice Arcanist's Sash (253885, -0.35 DPS) [crafted] |
| legs | Filigreed Shadow Leggings (253943) | Tailoring [crafted] | 17.9 spell_power points (1.60 DPS) | yes | Filigreed Pristine Leggings (253937, -0.51 DPS, sim-verified) [crafted]; Darkweave Breeches (12987, -0.83 DPS) [world_drop]; Colorful Kilt (10048, -0.96 DPS) [crafted] |
| feet | Spidersilk Boots (4320) | Tailoring [crafted] | 10.4 spell_power points (0.94 DPS) | yes | Shadow Boots (253895, -0.33 DPS, sim-verified) [crafted]; Red Woolen Boots (4313, -0.38 DPS) [crafted]; Pristine Boots (253889, -0.44 DPS) [crafted] |
| finger1 | Advisor's Ring (20426) | Warsong Outriders [rep] | 7.1 spell_power points (0.64 DPS) | yes | Loop of Sacrifice (281673, -0.25 DPS) [quest]; Band of Purification (12996, -0.41 DPS) [world_drop]; Volcanic Rock Ring (12053, -0.41 DPS) [world_drop] |
| finger2 | Lavishly Jeweled Ring (1156) | The Deadmines: Gilnid [dungeon] | 5.1 spell_power points (0.46 DPS) | yes | Band of Purification (12996, -0.23 DPS) [world_drop]; Loop of Sacrifice (281673, -0.23 DPS, sim-verified) [quest]; Volcanic Rock Ring (12053, -0.23 DPS) [world_drop] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Staff of the Blessed Seer (2271) | Blackfathom Deeps [dungeon] | 32.3 spell_power points (2.90 DPS) | yes | Evocator's Blade (2567, -0.04 DPS) [dungeon]; Witching Stave (1484, -0.09 DPS) [dungeon]; Crescent Staff (6505, -0.49 DPS, sim-verified) [quest] |
| off_hand | - | - |  |  |  |
| ranged | Skycaller (12984) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cookie's Stirring Rod (5198, -0.28 DPS, sim-verified) [dungeon]; Sizzle Stick (8071, -3.28 DPS) [quest]; Greater Magic Wand (11288, -3.41 DPS) [crafted] |

**New at 20:** head: Shadow Circlet; neck: Roadwatcher's Confidence; shoulder: Magician's Mantle; back: Heavy Woolen Cloak; chest: Necrology Robes; wrist: Mindthrust Bracers; hands: Shadow Gloves; waist: Shadow Sash; legs: Filigreed Shadow Leggings; feet: Spidersilk Boots; finger1: Advisor's Ring; finger2: Lavishly Jeweled Ring; main_hand: Staff of the Blessed Seer; ranged: Skycaller

No-known-source sample (15 of 196, see the JSON for more): 1189 Overseer's Ring; 1832 Lucky Trousers; 2664 Spinner Fang; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 6360 Steelscale Crushfish; 6478 Rat Stompers; 8350 The 1 Ring; 14389 Durability Shoulderpads; 15401 Welldrip Gloves; 16604 Moon Robes of Elune; 16605 Friar's Robes of the Light; 18862 Insignia of the Alliance; 20425 Advisor's Gnarled Staff

### Band 30 (undead, 020000000000000000-00000000000000000-50542001200000000)

Set DPS (verified): 71.8. Weights run: 2.7s. Verify run: 4.2s. 319 eligible items had no known source.

Race sweep: undead 71.8 ± 0.1, troll 64.7 ± 0.1 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.618 ± 0.017, crit=0.170 ± 0.004 per rating point (14 rating = 1%, 2.381 per %), hit=0.463 ± 0.019 per rating point (10 rating = 1%, 4.634 per %), spell_haste=not significant (0.238 ± 0.174), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.002, spirit=0.844 ± 0.209, mp5=3.013 ± 0.310

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Filigreed Shadow Circlet (253981) | Tailoring [crafted] | sim-verified (+0.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Shadow Hood (4323, -0.03 DPS) [crafted]; Enchanter's Cowl (4322, -0.25 DPS) [crafted]; Holy Shroud (2721, -0.88 DPS, sim-verified) [world_drop] |
| neck | Kaleidoscope Chain (13084) | World drop [world_drop] | 5.8 spell_power points (0.79 DPS) | yes | Glowing Green Talisman (5002, -0.11 DPS) [world_drop]; Crystal Starfire Medallion (5003, -0.11 DPS) [world_drop]; Pendant of Myzrael (4614, -0.36 DPS, sim-verified) [dungeon] |
| shoulder | Bloodmage Mantle (7684) | Scarlet Monastery: Bloodmage Thalnos [dungeon] | 14.6 spell_power points (1.96 DPS) | yes | Death Speaker Mantle (6685, -0.31 DPS, sim-verified) [dungeon]; Magician's Mantle (12998, -0.54 DPS) [world_drop]; Invoker's Mantle (215365, -0.60 DPS) [crafted] |
| back | Windsong Drape (15468) | Free at Last [quest] | sim-verified (+0.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Darkspear Raider's Cloak (272078, -0.12 DPS) [vendor]; Heavy Woolen Cloak (4311, -0.13 DPS) [crafted]; Glowing Thresher Cape (6901, -0.46 DPS, sim-verified) [dungeon] |
| chest | Shadow Gown (253967) | Tailoring [crafted] | sim-verified (+0.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Necrology Robes (2292, -0.49 DPS) [dungeon]; Green Silk Armor (7065, -0.49 DPS) [crafted]; Beguiler Robes (7728, -0.52 DPS, sim-verified) [dungeon] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 18.0 spell_power points (2.43 DPS) | yes | Mindthrust Bracers (1974, -1.09 DPS, sim-verified) [dungeon]; Nightsky Wristbands (6407, -1.59 DPS) [world_drop]; Glowing Magical Bracelets (13106, -1.76 DPS) [world_drop] |
| hands | Ephemeral Grips (273034) | Arcane Anomaly [world] | 13.3 spell_power points (1.80 DPS) | yes | Gloves of Old (9395, -0.01 DPS) [world_drop]; Gloves of Meditation (4318, -0.33 DPS) [crafted]; Hands of Darkness (7047, -0.38 DPS, sim-verified) [crafted] |
| waist | Defiler's Cloth Girdle (20164) | The Defilers [rep] | sim-verified (+0.6 DPS vs the runner-up, not corroborated against the finished set) | yes | Warsong Sash (16975, -0.25 DPS) [quest]; Crimson Silk Belt (7055, -0.34 DPS) [crafted]; Belt of Arugal (6392, -0.60 DPS, sim-verified) [dungeon] |
| legs | Shadow Leggings (253993) | Tailoring [crafted] | 22.5 spell_power points (3.04 DPS) | yes | Gaze Dreamer Pants (6903, -0.40 DPS) [dungeon]; Filigreed Shadow Leggings (253943, -0.60 DPS) [crafted]; Leech Pants (6910, -1.28 DPS, sim-verified) [dungeon] |
| feet | Black Slippers (254007) | Tailoring [crafted] | 20.7 spell_power points (2.79 DPS) | yes | Gilded Slippers (254001, -0.92 DPS, sim-verified) [crafted]; Acidic Walkers (9454, -1.00 DPS) [dungeon]; Glinteye Slippers (273024, -1.16 DPS) [dungeon] |
| finger1 | Ring of Power Regulation (273030) | Excavation Site: Wetlands: Relic Guardian [dungeon] | 15.0 spell_power points (2.03 DPS) | yes | Runemender's Seal (273031, -0.44 DPS) [world]; Snake Hoop (6750, -0.80 DPS) [quest]; Electrocutioner Lagnut (9447, -0.83 DPS) [dungeon] |
| finger2 | Advisor's Ring (19521) | Warsong Outriders [rep] | 13.0 spell_power points (1.76 DPS) | yes | Runemender's Seal (273031, -0.36 DPS, sim-verified) [world]; Snake Hoop (6750, -0.53 DPS) [quest]; Electrocutioner Lagnut (9447, -0.55 DPS) [dungeon] |
| trinket1 | - | - |  |  |  |
| trinket2 | - | - |  |  |  |
| main_hand | Swinetusk Shank (6691) | Razorfen Kraul: Agathelos the Raging [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rod of the Sleepwalker (1155, -0.28 DPS) [dungeon]; Glimmering Staff (249392, -0.35 DPS) [crafted]; Soulstaff (249393, -2.12 DPS, sim-verified) [crafted] |
| off_hand | Orb of Mystic Insight (249394) | Enchanting [crafted] | 10.7 spell_power points (1.44 DPS) | yes | Orb of Souls (249395, -0.22 DPS) [crafted]; Orb of Mistmantle (13031, -0.49 DPS, sim-verified) [world_drop]; Satyr's Rod (15962, -0.72 DPS) [world_drop] |
| ranged | Starfaller (13063) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Wand of Mana Concentration (273043, -0.64 DPS, sim-verified) [world]; Gravestone Scepter (7001, -1.30 DPS) [quest]; Gyromatic Icemaker (9489, -1.70 DPS) [dungeon] |

**New at 30:** head: Filigreed Shadow Circlet; neck: Kaleidoscope Chain; shoulder: Bloodmage Mantle; back: Windsong Drape; chest: Shadow Gown; wrist: Spidertank Oilrag; hands: Ephemeral Grips; waist: Defiler's Cloth Girdle; legs: Shadow Leggings; feet: Black Slippers; finger1: Ring of Power Regulation; finger2: Advisor's Ring; main_hand: Swinetusk Shank; off_hand: Orb of Mystic Insight; ranged: Starfaller

No-known-source sample (15 of 319, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5971 Feathered Cape; 6360 Steelscale Crushfish; 6478 Rat Stompers; 8350 The 1 Ring

### Band 40 (undead, 020000000000000000-00000000000000000-52542001201300040)

Set DPS (verified): 108.2. Weights run: 2.8s. Verify run: 2.6s. 435 eligible items had no known source.

Race sweep: undead 108.2 ± 0.1, troll 94.6 ± 0.1 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=0.879 ± 0.025, crit=0.242 ± 0.006 per rating point (14 rating = 1%, 3.391 per %), hit=0.718 ± 0.029 per rating point (10 rating = 1%, 7.184 per %), spell_haste=not significant (0.489 ± 0.256), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.002, spirit=not significant (-0.090 ± 0.254), mp5=1.920 ± 0.404

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Miner's Hat of the Deep (9429) | Uldaman [dungeon] | 26.9 spell_power points (3.61 DPS) | yes | Papal Fez (9431, -0.54 DPS) [dungeon]; Spellpower Goggles Xtreme (10502, -0.80 DPS) [crafted]; Corpseshroud (10574, -0.99 DPS, sim-verified) [dungeon] |
| neck | Glowing Eye of Mordresh (10769) | Razorfen Downs: Mordresh Fire Eye [dungeon] | 14.0 spell_power points (1.88 DPS) | yes | Triune Amulet (7722, -0.81 DPS) [dungeon]; Black Horn Necklace (279863, -0.81 DPS) [dungeon]; Prodigious Shadowshard Pendant (17773, -1.06 DPS, sim-verified) [quest] |
| shoulder | Inquisitor's Shawl (19507) | Scarlet Monastery: High Inquisitor Fairbanks [dungeon] | 18.4 spell_power points (2.47 DPS) | yes | Green Silken Shoulders (7057, -0.10 DPS) [crafted]; Bloodmage Mantle (7684, -0.20 DPS) [dungeon]; Berylline Pads (4197, -0.35 DPS) [quest] |
| back | Priestess Cloak (274613) | The Drowned City: Var'Taka [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Guardian Cloak (5965, -1.23 DPS) [crafted]; Darkspear Raider's Cloak (272077, -1.33 DPS) [vendor]; Long Silken Cloak (4326, -1.67 DPS, sim-verified) [crafted] |
| chest | Robe of the Magi (1716) | World drop [world_drop] | 27.3 spell_power points (3.65 DPS) | yes | Dreamweave Vest (10021, -0.18 DPS) [crafted]; Robe of Power (7054, -0.37 DPS) [crafted]; Shadoweave Robe (10004, -0.84 DPS) [crafted] |
| wrist | Spidertank Oilrag (9448) | Gnomeregan: Electrocutioner 6000 [dungeon] | 14.8 spell_power points (1.98 DPS) | yes | Mindthrust Bracers (1974, -0.62 DPS) [dungeon]; Windchaser Cuffs (14429, -0.92 DPS) [world_drop]; Radiant Silver Bracers (4545, -1.03 DPS, sim-verified) [quest] |
| hands | Dreamweave Gloves (10019) | Tailoring [crafted] | 21.5 spell_power points (2.88 DPS) | yes | Shadoweave Gloves (10023, -0.02 DPS) [crafted]; Black Handwraps (254027, -0.18 DPS) [crafted]; Red Mageweave Gloves (10018, -0.23 DPS) [crafted] |
| waist | Black Cord (254043) | Tailoring [crafted] | 21.0 spell_power points (2.82 DPS) | yes | Defiler's Cloth Girdle (20166, -0.47 DPS) [rep]; Gilded Cord (254037, -0.80 DPS) [crafted]; Deathmage Sash (10771, -1.11 DPS, sim-verified) [dungeon] |
| legs | Red Mageweave Pants (10009) | Tailoring [crafted] | 24.5 spell_power points (3.29 DPS) | yes | Shadecaster's Leggings (274999, -0.37 DPS) [dungeon]; Shadoweave Pants (10002, -0.47 DPS) [crafted]; Shadow Leggings (253993, -0.59 DPS) [crafted] |
| feet | Black Slippers (254007) | Tailoring [crafted] | 19.1 spell_power points (2.57 DPS) | yes | Gilded Slippers (254001, -0.93 DPS, sim-verified) [crafted]; Acidic Walkers (9454, -0.95 DPS) [dungeon]; Spidersilk Boots (4320, -1.16 DPS) [crafted] |
| finger1 | Underworld Band (1980) | World drop [world_drop] | 18.4 spell_power points (2.46 DPS) | yes | Philanthropist's Ring (281635, -0.54 DPS) [quest]; Ring of Power Regulation (273030, -0.89 DPS) [dungeon]; Snake Hoop (6750, -1.07 DPS) [quest] |
| finger2 | Advisor's Ring (19520) | Warsong Outriders [rep] | 14.8 spell_power points (1.98 DPS) | yes | Philanthropist's Ring (281635, -0.05 DPS) [quest]; Ring of Power Regulation (273030, -0.40 DPS) [dungeon]; Snake Hoop (6750, -0.59 DPS) [quest] |
| trinket1 | Darkspear Voodoo Seal (272059) | Creeg Bothunk [vendor] | sim-verified (+1.6 DPS vs the runner-up, not corroborated against the finished set) | yes | - |
| trinket2 | Ankh of Life (1713) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | - |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shadowlight Athame (274998, -2.81 DPS, sim-verified) [dungeon]; Bloodspine Staff (274606, -4.38 DPS) [dungeon]; Illusionary Rod (7713, -4.78 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Plaguerot Sprig (10766) | Razorfen Downs: Plaguemaw the Rotting [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jaina's Firestarter (13064, -0.10 DPS) [world_drop]; Earthen Rod (9381, -2.56 DPS) [dungeon]; Umbral Wand (5216, -2.92 DPS) [dungeon] |

**New at 40:** head: Miner's Hat of the Deep; neck: Glowing Eye of Mordresh; shoulder: Inquisitor's Shawl; back: Priestess Cloak; chest: Robe of the Magi; hands: Dreamweave Gloves; waist: Black Cord; legs: Red Mageweave Pants; finger1: Underworld Band; finger2: Advisor's Ring; trinket1: Darkspear Voodoo Seal; trinket2: Ankh of Life; main_hand: Staff of Jordan; ranged: Plaguerot Sprig

No-known-source sample (15 of 435, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring; 5010 Inscribed Gold Ring; 5742 Gemstone Dagger; 5743 Prismstone Ring

### Band 50 (undead, 025003000000000000-00000000000000000-52542001201300051)

Set DPS (verified): 257.2. Weights run: 2.8s. Verify run: 6.3s. 568 eligible items had no known source.

Race sweep: undead 257.2 ± 0.3, troll 222.4 ± 0.3 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=1.399 ± 0.036, crit=0.463 ± 0.013 per rating point (14 rating = 1%, 6.487 per %), hit=0.731 ± 0.035 per rating point (10 rating = 1%, 7.306 per %), spell_haste=not significant (0.538 ± 0.218), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.002, spirit=not significant (-0.310 ± 0.556), mp5=not significant (1.140 ± 0.606)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Bad Mojo Mask (9470) | Zul'Farrak: Shadowpriest Sezz'ziz [dungeon] | 49.4 spell_power points (7.10 DPS) | yes | Red Mageweave Headband (10033, -0.34 DPS) [crafted]; Soulcatcher Halo (10630, -1.21 DPS) [dungeon]; Chief Architect's Monocle (11839, -1.22 DPS) [dungeon] |
| neck | Horizon Choker (13085) | World drop [world_drop] | 19.6 spell_power points (2.81 DPS) | yes | Glowing Eye of Mordresh (10769, -0.20 DPS) [dungeon]; Gemshard Heart (17707, -0.29 DPS) [dungeon]; Mindburst Medallion (11196, -0.75 DPS) [quest] |
| shoulder | Rotgrip Mantle (17732) | Maraudon: Rotgrip [dungeon] | 38.2 spell_power points (5.49 DPS) | yes | Kentic Amice (11624, -0.86 DPS) [dungeon]; Mantle of Lost Hope (22234, -1.33 DPS) [dungeon]; Netherpearl Shoulders (254055, -1.44 DPS) [crafted] |
| back | Deep Woodlands Cloak (19121) | Wanted: Vile Priestess Hexx and Her Minions [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Spritecaster Cape (11623, -0.32 DPS) [dungeon]; Priestess Cloak (274613, -0.49 DPS) [dungeon]; Runecloth Cloak (13860, -0.63 DPS) [crafted] |
| chest | Robes of Insight (940) | World drop [world_drop] | 44.6 spell_power points (6.41 DPS) | yes | Runecloth Robe (13858, -1.41 DPS) [crafted]; Acumen Robes (17775, -1.48 DPS, sim-verified) [quest]; Stone Guard's Dreadweave Vest (220904, -1.54 DPS) [vendor] |
| wrist | Netherpearl Cuffs (254067) | Tailoring [crafted] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Bloodband Bracers (11469, -0.75 DPS) [quest]; Aristocratic Cuffs (12546, -0.79 DPS, sim-verified) [dungeon]; Nethergeld Cuffs (254061, -0.86 DPS) [crafted] |
| hands | Black Gloves (254101) | Tailoring [crafted] | 33.0 spell_power points (4.74 DPS) | yes | First Sergeant's Dreadweave Gloves (220908, -1.06 DPS) [vendor]; Red Mageweave Gloves (10018, -1.15 DPS) [crafted]; Silkweb Gloves (11634, -2.35 DPS, sim-verified) [dungeon] |
| waist | Ban'thok Sash (11662) | Blackrock Depths: Ok'thor the Breaker [dungeon] | 33.3 spell_power points (4.79 DPS) | yes | Dawnspire Cord (12466, -0.10 DPS) [dungeon]; Black Waistcord (254087, -0.25 DPS) [crafted]; Satyrmane Sash (17755, -0.76 DPS) [dungeon] |
| legs | Felcloth Pants (14107) | Tailoring [crafted] | 42.8 spell_power points (6.15 DPS) | yes | Stone Guard's Dreadweave Leggings (220906, -1.08 DPS) [vendor]; Red Mageweave Pants (10009, -1.72 DPS) [crafted]; Spellshock Leggings (9484, -1.78 DPS, sim-verified) [dungeon] |
| feet | Black Sandals (254113) | Tailoring [crafted] | 32.6 spell_power points (4.68 DPS) | yes | Coldstone Slippers (18697, -1.21 DPS) [dungeon]; Gilded Sandals (254107, -1.29 DPS) [crafted]; First Sergeant's Dreadweave Boots (220909, -1.42 DPS, sim-verified) [vendor] |
| finger1 | Brainlash (6440) | Zul'Farrak [dungeon] | 25.0 spell_power points (3.59 DPS) | yes | Mindseye Circle (10634, -0.65 DPS) [dungeon]; Woodseed Hoop (17768, -0.72 DPS) [quest]; Cyclopean Band (11824, -0.89 DPS) [dungeon] |
| finger2 | Underworld Band (1980) | World drop [world_drop] | 21.0 spell_power points (3.02 DPS) | yes | Mindseye Circle (10634, -0.08 DPS) [dungeon]; Woodseed Hoop (17768, -0.14 DPS) [quest]; Cyclopean Band (11824, -0.32 DPS) [dungeon] |
| trinket1 | Zarla's Snack Pouch (276744) | Alcaz Prison: Blazeroar [dungeon] | sim-verified (+0.7 DPS vs the runner-up, not corroborated against the finished set) | yes | Frozen Heart of the Mountain (249469, -0.68 DPS, sim-verified) [crafted]; Uther's Strength (11302, -0.72 DPS) [world_drop]; Rune of the Guard Captain (19120, -0.85 DPS) [quest] |
| trinket2 | Darkspear Voodoo Seal (272061) | Creeg Bothunk [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Uther's Strength (11302, +0.00 DPS) [world_drop]; Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Rune of the Guard Captain (19120, -0.08 DPS) [quest] |
| main_hand | Staff of Jordan (873) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Blade of Eternal Darkness (17780, +0.00 DPS) [dungeon]; Enchantresses' Spire (287025, -1.09 DPS) [dungeon]; Glowing Brightwood Staff (812, -1.20 DPS) [world_drop] |
| off_hand | - | - |  |  |  |
| ranged | Woestave (20082) | Blood of Morphaz [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Pyric Caduceus (11748, -1.16 DPS) [dungeon]; Noxious Shooter (17745, -1.33 DPS) [dungeon]; Tidesong Wand (276735, -5.69 DPS, sim-verified) [dungeon] |

**New at 50:** head: Bad Mojo Mask; neck: Horizon Choker; shoulder: Rotgrip Mantle; back: Deep Woodlands Cloak; chest: Robes of Insight; wrist: Netherpearl Cuffs; hands: Black Gloves; waist: Ban'thok Sash; legs: Felcloth Pants; feet: Black Sandals; finger1: Brainlash; finger2: Underworld Band; trinket1: Zarla's Snack Pouch; trinket2: Darkspear Voodoo Seal; ranged: Woestave

No-known-source sample (15 of 568, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 60 (undead, 025105031030000000-00000000000000000-52542001201300051)

Set DPS (verified): 452.6. Weights run: 2.8s. Verify run: 22.5s. 1552 eligible items had no known source.

Race sweep: undead 452.6 ± 0.4, troll 405.9 ± 0.4 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=1.017 ± 0.022, crit=0.722 ± 0.015 per rating point (14 rating = 1%, 10.107 per %), hit=0.941 ± 0.038 per rating point (10 rating = 1%, 9.413 per %), spell_haste=not significant (0.679 ± 0.265), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, spirit=not significant (0.649 ± 0.330), mp5=not significant (1.368 ± 0.374)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 50.9 spell_power points (16.65 DPS) | yes | Warlord's Satin Cowl (17623, +0.00 DPS) [vendor]; Virtuous Crown (226947, +0.00 DPS) [quest]; Warlord's Satin Crown (231615, +0.00 DPS) [vendor] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | 30.8 spell_power points (10.09 DPS) | yes | Lady Maye's Pendant (14558, -0.16 DPS) [world_drop]; Dark Advisor's Pendant (18691, -0.87 DPS) [dungeon]; Nacreous Shell Necklace (22403, -1.39 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 40.3 spell_power points (13.21 DPS) | yes | Warlord's Satin Epaulets (231611, +0.00 DPS) [vendor]; Darkspear Shoulderpads (272103, -0.28 DPS) [vendor]; Shroud of the Nathrezim (18720, -0.57 DPS) [dungeon] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Shroud of the Exile (15421, -2.63 DPS, sim-verified) [quest]; Crystalline Threaded Cape (20697, -3.11 DPS) [world]; Spritecaster Cape (11623, -3.13 DPS) [dungeon] |
| chest | Robe of Winter Night (14136) | Tailoring [crafted] | 52.2 spell_power points (17.10 DPS) | yes | Warlord's Satin Robes (231612, +0.00 DPS) [pvp]; Warlord's Satin Tunic (231632, +0.00 DPS) [vendor]; Virtuous Robe (226945, -2.94 DPS, sim-verified) [quest] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 34.7 spell_power points (11.36 DPS) | yes | General's Satin Bracers (17619, -2.90 DPS) [pvp]; Netherpearl Cuffs (254067, -3.71 DPS) [crafted]; Virtuous Bracers (226949, -4.06 DPS) [quest] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 39.4 spell_power points (12.90 DPS) | yes | General's Satin Gloves (17620, -1.04 DPS) [vendor]; General's Satin Grips (231613, -1.04 DPS) [vendor]; Hands of Power (13253, -2.21 DPS, sim-verified) [dungeon] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 43.4 spell_power points (14.22 DPS) | yes | Ban'thok Sash (11662, -2.17 DPS, sim-verified) [dungeon]; General's Satin Cinch (17621, -3.37 DPS) [pvp]; Thuzadin Sash (18740, -3.95 DPS) [dungeon] |
| legs | Outrider's Silk Leggings (22747) | Warsong Outriders [rep] | 53.8 spell_power points (17.63 DPS) | yes | General's Satin Leggings (231614, +0.00 DPS) [pvp]; Leggings of Torment (22342, -1.16 DPS) [dungeon]; General's Satin Legguards (231634, -2.17 DPS) [vendor] |
| feet | Dragonrider Boots (18102) | Blackrock Spire: Warchief Rend Blackhand [dungeon] | 34.3 spell_power points (11.22 DPS) | yes | Omnicast Boots (11822, +0.00 DPS) [dungeon]; General's Satin Boots (17618, +0.00 DPS) [vendor]; General's Satin Treads (231610, +0.00 DPS) [vendor] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -1.19 DPS) [world_drop]; Seal of Rivendare (13345, -2.41 DPS) [dungeon]; Naglering (11669, -9.73 DPS, sim-verified) [dungeon] |
| finger2 | Band of the Damned (276073) | Scholomance: Vectus [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Maiden's Circle (13001, -0.35 DPS) [world_drop]; Seal of Rivendare (13345, -1.57 DPS) [dungeon]; Eye of Orgrimmar (12545, -1.63 DPS) [quest] |
| trinket1 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-verified (+9.9 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon] |
| trinket2 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Shard of the Splithooves (10659, -2.79 DPS, sim-verified) [quest] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Staff of Sorrow (280082, -0.23 DPS) [dungeon]; Ironbark Staff (20220, -5.51 DPS, sim-verified) [rep] |
| off_hand | Book of the Dead (13353) | Stratholme: Balnazzar [dungeon] | 37.7 spell_power points (12.36 DPS) | yes | High Warlord's Tome of Destruction (234563, +0.00 DPS) [pvp]; Tome of Shadow Force (19309, -2.21 DPS) [rep]; High Warlord's Tome of Mending (234564, -2.79 DPS) [pvp] |
| ranged | Oblivion's Touch (18761) | Scholomance: Death Knight Darkreaver [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, +0.00 DPS) [dungeon]; Brilliant Wand (249385, -0.65 DPS) [crafted]; Ritssyn's Wand of Bad Mojo (22408, -1.37 DPS) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Jeweled Amulet of Cainwyn; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robe of Winter Night; wrist: Dryad's Wrist Bindings; hands: Gloves of Spell Mastery; waist: Magician's Cord; legs: Outrider's Silk Leggings; feet: Dragonrider Boots; finger1: Channeler's Ring; finger2: Band of the Damned; trinket1: Second Wind; trinket2: Burst of Knowledge; main_hand: Hand of Edward the Odd; off_hand: Book of the Dead; ranged: Oblivion's Touch

No-known-source sample (15 of 1552, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 60, raid preset (undead, 005105031030000000-00000000000000000-50052201211312251)

Set DPS (verified): 787.3. Weights run: 3.1s. Verify run: 24.0s. 1552 eligible items had no known source.

Race sweep: undead 787.3 ± 0.5, troll 779.5 ± 0.5 (dps); the guide race undead is best.

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.269 ± 0.008, crit=0.948 ± 0.017 per rating point (14 rating = 1%, 13.268 per %), hit=1.154 ± 0.049 per rating point (10 rating = 1%, 11.544 per %), spell_haste=1.526 ± 0.266, spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, spirit=not significant (0.000 ± 0.000), mp5=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Spellweaver's Turban (22267) | Blackrock Spire: General Drakkisath [dungeon] | 44.5 spell_power points (21.47 DPS) | yes | Warlord's Satin Cowl (17623, -1.94 DPS) [vendor]; Warlord's Satin Crown (231615, -1.94 DPS) [vendor]; Felcloth Hood (14111, -3.32 DPS, sim-verified) [crafted] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | 22.7 spell_power points (10.94 DPS) | yes | Dark Advisor's Pendant (18691, -0.26 DPS) [dungeon]; Emberfury Talisman (12929, -1.65 DPS) [dungeon]; Star of Mystaria (12103, -2.80 DPS) [dungeon] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 33.8 spell_power points (16.27 DPS) | yes | Warlord's Satin Epaulets (231611, -1.63 DPS) [vendor]; Felcloth Shoulders (14112, -3.54 DPS, sim-verified) [crafted]; Argent Shoulders (19059, -4.22 DPS) [crafted] |
| back | Arcanoweave Cloak (272411) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Crystalline Threaded Cape (20697, -2.92 DPS, sim-verified) [world]; Spritecaster Cape (11623, -6.79 DPS) [dungeon]; Shroud of the Exile (15421, -7.23 DPS) [quest] |
| chest | Robe of Winter Night (14136) | Tailoring [crafted] | 43.2 spell_power points (20.83 DPS) | yes | Robes of Dark Summons (280057, -0.70 DPS) [dungeon]; Warlord's Satin Robes (231612, -1.30 DPS) [pvp]; Felcloth Robe (14106, -3.48 DPS) [crafted] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 24.2 spell_power points (11.64 DPS) | yes | Netherpearl Cuffs (254067, -4.47 DPS) [crafted]; Runecloth Cuffs (254123, -5.04 DPS) [crafted]; Arena Wristguards (18709, -5.24 DPS) [world] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 38.2 spell_power points (18.42 DPS) | yes | General's Satin Gloves (17620, -5.65 DPS) [vendor]; General's Satin Grips (231613, -5.65 DPS) [vendor]; Hands of Power (13253, -6.22 DPS, sim-verified) [dungeon] |
| waist | Defiler's Cloth Girdle (20163) | The Defilers [rep] | 28.9 spell_power points (13.92 DPS) | yes | Ban'thok Sash (11662, -1.28 DPS) [dungeon]; Magician's Cord (272393, -1.65 DPS) [vendor]; Black Waistcord (254087, -3.60 DPS) [crafted] |
| legs | Leggings of Torment (22342) | Blackrock Spire: Lord Valthalak [dungeon] | 38.3 spell_power points (18.46 DPS) | yes | General's Satin Leggings (231614, -0.32 DPS) [pvp]; Outrider's Silk Leggings (22747, -2.50 DPS) [rep]; Skyshroud Leggings (13170, -2.56 DPS, sim-verified) [dungeon] |
| feet | Omnicast Boots (11822) | Blackrock Depths: Golem Lord Argelmach [dungeon] | 23.2 spell_power points (11.19 DPS) | yes | General's Satin Boots (17618, +0.00 DPS) [vendor]; General's Satin Treads (231610, +0.00 DPS) [vendor]; Black Sandals (254113, -0.39 DPS) [crafted] |
| finger1 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.24 DPS) [vendor]; Don Mauricio's Band of Domination (22433, -0.26 DPS) [dungeon]; Naglering (11669, -10.78 DPS, sim-verified) [dungeon] |
| finger2 | Rune Band of Wizardry (22339) | Blackrock Spire: Lord Valthalak [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Channeler's Ring (272406, -0.11 DPS) [vendor]; Don Mauricio's Band of Domination (22433, -0.13 DPS) [dungeon]; Maiden's Circle (13001, -2.25 DPS) [world_drop] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Smolderweb's Eye (13213, -4.70 DPS, sim-verified) [dungeon] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-verified (+3.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, -3.11 DPS) [dungeon]; Frozen Heart of the Mountain (249469, -3.27 DPS, sim-verified) [crafted]; Zarla's Snack Pouch (276744, -3.37 DPS) [dungeon] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -2.34 DPS) [pvp]; Headmaster's Charge (13937, -13.84 DPS, sim-verified) [dungeon]; Lord Valthalak's Staff of Command (22335, -14.16 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Bonecreeper Stylus (13938) | Scholomance: Darkmaster Gandling [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Woestave (20082, -0.65 DPS) [quest]; Ritssyn's Wand of Bad Mojo (22408, -0.65 DPS) [dungeon]; Oblivion's Touch (18761, -0.70 DPS) [dungeon] |

**New at 60:** head: Spellweaver's Turban; neck: Nacreous Shell Necklace; shoulder: Mantle of the Timbermaw; back: Arcanoweave Cloak; chest: Robe of Winter Night; wrist: Dryad's Wrist Bindings; hands: Gloves of Spell Mastery; waist: Defiler's Cloth Girdle; legs: Leggings of Torment; feet: Omnicast Boots; finger1: Don Julio's Band; finger2: Rune Band of Wizardry; trinket1: Eye of the Beast; trinket2: Weakness Analyzer; main_hand: Ironbark Staff; ranged: Bonecreeper Stylus

No-known-source sample (15 of 1552, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

