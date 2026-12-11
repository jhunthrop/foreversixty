# Raid BiS: Shadow

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (human, 005105031030000000-00000000000000000-50052201211312251)

Set DPS (verified): 479.8. Weights run: 2.6s. Verify run: 21.4s. 1441 eligible items had no known source.

Race sweep: gnome 480.3 ± 0.4, human 479.8 ± 0.5, night-elf 473.3 ± 0.5, dwarf 473.0 ± 0.5 (dps); gnome beats the guide race human by 0.5 (0.10%) ± 0.6, inside error.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=1.272 ± 0.025, crit=0.773 ± 0.014 per rating point (14 rating = 1%, 10.816 per %), hit=1.137 ± 0.047 per rating point (10 rating = 1%, 11.374 per %), spell_haste=not significant (0.451 ± 0.272), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.002, spirit=not significant (0.837 ± 0.327), mp5=2.811 ± 0.360

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shawl of the Seventh Vision (279484) | Hyjal Summit: Ancient of Decay [raid] | sim-verified (+0.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Field Marshal's Headdress (17602, +0.00 DPS) [vendor]; Field Marshal's Satin Crown (231616, +0.00 DPS) [vendor]; Hood of Twisted Renewal (278247, -0.77 DPS, sim-verified) [raid] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Lady Maye's Pendant (14558, -0.78 DPS) [world_drop]; Nacreous Shell Necklace (22403, -2.48 DPS) [dungeon]; Dark Advisor's Pendant (18691, -2.62 DPS) [dungeon] |
| shoulder | Theramore Shoulderpads (271953) | Theramore Expeditionary Force [rep] | 46.3 spell_power points (17.13 DPS) | yes | Lieutenant Commander's Satin Epaulets (227136, +0.00 DPS) [vendor]; Field Marshal's Satin Epaulets (231621, +0.00 DPS) [vendor]; Highlander's Epaulets (20061, -0.55 DPS) [rep] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -2.10 DPS) [vendor]; Sapphiron Drape (17078, -2.90 DPS) [raid]; Shroud of Vitality (278317, -3.92 DPS) [raid] |
| chest | Jade Inlaid Vestments (20635) | Ysondre [world] | 73.6 spell_power points (27.21 DPS) | yes | Field Marshal's Satin Vestments (17605, +0.00 DPS) [vendor]; Field Marshal's Satin Robe (231618, +0.00 DPS) [vendor]; Virtuous Robe (226945, -6.95 DPS, sim-verified) [quest] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 38.0 spell_power points (14.06 DPS) | yes | Moonwake Bands (278210, -0.10 DPS) [raid]; Blacklight Bracer (19135, -1.47 DPS) [world]; Black Bark Wristbands (20626, -1.70 DPS) [world] |
| hands | Mirewoven Mitts (278413) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, +0.00 DPS) [world]; Last Seer's Handwraps (278508, -1.93 DPS) [raid]; Handguards of Conviction (273925, -2.51 DPS) [crafted] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 49.5 spell_power points (18.31 DPS) | yes | Belt of Restorative Gales (278272, -0.37 DPS) [raid]; Webwoven Sash (278659, -1.88 DPS) [raid]; Stagspeaker Sash (279491, -2.47 DPS) [raid] |
| legs | Leggings of Overwhelming Power (279495) | The Barrow Deeps: Well of Sorrow [raid] | 76.9 spell_power points (28.43 DPS) | yes | Marshal's Satin Pants (17603, -2.57 DPS) [vendor]; Marshal's Satin Leggings (231619, -2.57 DPS) [vendor]; Wildweave Pants (278389, -4.87 DPS, sim-verified) [raid] |
| feet | Treads of Conviction (273923) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; Mendicant's Slippers (20631, +0.00 DPS) [world]; Marshal's Satin Sandals (17607, -0.67 DPS) [vendor] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -2.37 DPS) [world]; Band of the Damned (276073, -2.38 DPS) [dungeon]; Naglering (11669, -14.15 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -1.54 DPS) [dungeon]; Votive Ring (278519, -1.94 DPS) [raid]; Ring of Entropy (18543, -2.26 DPS, sim-verified) [world] |
| trinket1 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Shard of the Scale (17064, +0.00 DPS) [raid]; Weakness Analyzer (272438, +0.00 DPS) [vendor] |
| trinket2 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Shard of the Scale (17064, -1.15 DPS, sim-verified) [raid] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ironbark Staff (20069, +0.00 DPS) [rep]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Soulrip Staff (278229, -7.03 DPS, sim-verified) [raid] |
| off_hand | Ancient Cornerstone Grimoire (17067) | Onyxia's Lair: Onyxia [raid] | 43.7 spell_power points (16.14 DPS) | yes | Book of the Dead (13353, -0.08 DPS) [dungeon]; Trance Stone (20582, -0.66 DPS) [world]; Grand Marshal's Tome of Power (234589, -0.79 DPS) [pvp] |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Brilliant Wand (249385, -2.00 DPS) [crafted]; Bonecreeper Stylus (13938, -2.10 DPS) [dungeon]; Oblivion's Touch (18761, -2.63 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1441, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

### Band 60, raid preset (human, 005105031030000000-00000000000000000-50052201211312251)

Set DPS (verified): 811.3. Weights run: 2.7s. Verify run: 27.8s. 1441 eligible items had no known source.

Race sweep: human 811.3 ± 0.5, night-elf 811.1 ± 0.5, dwarf 809.5 ± 0.5, gnome 808.7 ± 0.5 (dps); the guide race human is best.

4 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.280 ± 0.008, crit=1.005 ± 0.018 per rating point (14 rating = 1%, 14.074 per %), hit=1.172 ± 0.050 per rating point (10 rating = 1%, 11.719 per %), spell_haste=1.599 ± 0.273, spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, spirit=not significant (0.000 ± 0.000), mp5=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shawl of the Seventh Vision (279484) | Hyjal Summit: Ancient of Decay [raid] | 48.7 spell_power points (23.12 DPS) | yes | Spellweaver's Turban (22267, -1.90 DPS) [dungeon]; Field Marshal's Headdress (17602, -3.74 DPS) [vendor]; Field Marshal's Satin Crown (231616, -3.74 DPS) [vendor] |
| neck | Onyxia Tooth Pendant (18404) | Celebrating Good Times [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nacreous Shell Necklace (22403, -1.35 DPS) [dungeon]; Dark Advisor's Pendant (18691, -1.69 DPS) [dungeon]; Whisperchain Amulet (278453, -2.24 DPS) [raid] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 34.7 spell_power points (16.47 DPS) | yes | Field Marshal's Satin Epaulets (231621, -1.95 DPS) [vendor]; Mantle of Conviction (273922, -2.72 DPS, sim-verified) [crafted]; Felcloth Shoulders (14112, -4.13 DPS) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -1.77 DPS) [vendor]; Fel Cape (279269, -2.19 DPS) [crafted]; Sapphiron Drape (17078, -3.59 DPS) [raid] |
| chest | Robe of Winter Night (14136) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Robes of Dark Summons (280057, -0.60 DPS) [dungeon]; Field Marshal's Satin Vestments (17605, -1.20 DPS) [vendor] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -3.06 DPS) [raid]; Blacklight Bracer (19135, -3.10 DPS) [world] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 39.9 spell_power points (18.96 DPS) | yes | Gloves of Delusional Power (20618, -4.01 DPS, sim-verified) [world]; Mirewoven Mitts (278413, -5.03 DPS) [raid]; Gloves of Flourishing Grace (278407, -6.28 DPS) [raid] |
| waist | Highlander's Cloth Girdle (20047) | The League of Arathor [rep] | 29.8 spell_power points (14.12 DPS) | yes | Ban'thok Sash (11662, -1.54 DPS) [dungeon]; Magician's Cord (272393, -1.92 DPS) [vendor]; Webwoven Sash (278659, -2.39 DPS) [raid] |
| legs | Sentinel's Silk Leggings (237815) | Illiyana Moonblaze [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fel Infused Leggings (19133, +0.00 DPS) [world]; Leggings of Overwhelming Power (279495, -1.86 DPS) [raid]; Wildweave Pants (278389, -8.92 DPS) [raid] |
| feet | Treads of Conviction (273923) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Marshal's Satin Sandals (17607, +0.00 DPS) [vendor]; Snowblind Shoes (19131, +0.00 DPS) [world]; Marshal's Satin Treads (231620, +0.00 DPS) [vendor] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -6.02 DPS) [dungeon]; Rune Band of Wizardry (22339, -6.19 DPS) [dungeon]; Naglering (11669, -18.02 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Stormpike Guard [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -0.34 DPS) [dungeon]; Rune Band of Wizardry (22339, -0.51 DPS) [dungeon]; Channeler's Ring (272406, -0.55 DPS) [vendor] |
| trinket1 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-verified (+11.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Prism of Duality (278304, -1.87 DPS) [raid]; Smolderweb's Eye (13213, -2.98 DPS) [dungeon]; Zarla's Snack Pouch (276744, -3.32 DPS) [dungeon] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, -2.26 DPS) [pvp]; Soulrip Staff (278229, -9.97 DPS, sim-verified) [raid]; Headmaster's Charge (13937, -14.40 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sorrow's Reflection (278667, -0.44 DPS) [raid]; Bonecreeper Stylus (13938, -1.21 DPS) [dungeon]; Woestave (20082, -1.88 DPS) [quest] |

No-known-source sample (15 of 1441, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor

## Horde

### Band 60 (undead, 005105031030000000-00000000000000000-50052201211312251)

Set DPS (verified): 503.3. Weights run: 2.6s. Verify run: 20.4s. 1436 eligible items had no known source.

Race sweep: undead 503.3 ± 0.4, troll 441.9 ± 0.5 (dps); the guide race undead is best.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.002, intellect=1.272 ± 0.025, crit=0.773 ± 0.014 per rating point (14 rating = 1%, 10.816 per %), hit=1.137 ± 0.047 per rating point (10 rating = 1%, 11.374 per %), spell_haste=not significant (0.451 ± 0.272), spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.002, spirit=not significant (0.837 ± 0.327), mp5=2.811 ± 0.360

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shawl of the Seventh Vision (279484) | Hyjal Summit: Ancient of Decay [raid] | sim-verified (+5.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Warlord's Satin Cowl (17623, +0.00 DPS) [vendor]; Warlord's Satin Crown (231615, +0.00 DPS) [vendor]; Hood of Twisted Renewal (278247, -4.96 DPS, sim-verified) [raid] |
| neck | Lady Maye's Pendant (14558) | World drop [world_drop] | sim-verified (+1.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Jeweled Amulet of Cainwyn (1443, -1.36 DPS, sim-verified) [world_drop]; Nacreous Shell Necklace (22403, -1.71 DPS) [dungeon]; Dark Advisor's Pendant (18691, -1.85 DPS) [dungeon] |
| shoulder | Darkspear Shoulderpads (272103) | Creeg Bothunk [vendor] | 46.3 spell_power points (17.13 DPS) | yes | Champion's Satin Epaulets (227130, +0.00 DPS) [vendor]; Warlord's Satin Epaulets (231611, +0.00 DPS) [vendor]; Defiler's Epaulets (20176, -0.55 DPS) [rep] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -2.10 DPS) [vendor]; Sapphiron Drape (17078, -2.90 DPS) [raid]; Shroud of Vitality (278317, -3.92 DPS) [raid] |
| chest | Jade Inlaid Vestments (20635) | Ysondre [world] | 73.6 spell_power points (27.21 DPS) | yes | Warlord's Satin Robes (231612, +0.00 DPS) [pvp]; Warlord's Satin Tunic (231632, -3.49 DPS) [vendor]; Virtuous Robe (226945, -8.03 DPS, sim-verified) [quest] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 38.0 spell_power points (14.06 DPS) | yes | Blacklight Bracer (19135, -1.47 DPS) [world]; Black Bark Wristbands (20626, -1.70 DPS) [world]; Moonwake Bands (278210, -2.10 DPS, sim-verified) [raid] |
| hands | Mirewoven Mitts (278413) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, +0.00 DPS) [world]; Last Seer's Handwraps (278508, -1.93 DPS) [raid]; Handguards of Conviction (273925, -2.51 DPS) [crafted] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 49.5 spell_power points (18.31 DPS) | yes | Belt of Restorative Gales (278272, -0.37 DPS) [raid]; Webwoven Sash (278659, -1.88 DPS) [raid]; Stagspeaker Sash (279491, -2.47 DPS) [raid] |
| legs | Leggings of Overwhelming Power (279495) | The Barrow Deeps: Well of Sorrow [raid] | 76.9 spell_power points (28.43 DPS) | yes | General's Satin Leggings (231614, -2.57 DPS) [pvp]; Fel Infused Leggings (19133, -4.77 DPS) [world]; Wildweave Pants (278389, -6.80 DPS, sim-verified) [raid] |
| feet | Treads of Conviction (273923) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; Mendicant's Slippers (20631, +0.00 DPS) [world]; General's Satin Boots (17618, -0.67 DPS) [vendor] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ring of Entropy (18543, -2.37 DPS) [world]; Band of the Damned (276073, -2.38 DPS) [dungeon]; Naglering (11669, -14.42 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -1.54 DPS) [dungeon]; Votive Ring (278519, -1.94 DPS) [raid]; Ring of Entropy (18543, -3.12 DPS, sim-verified) [world] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (+6.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Shard of the Splithooves (10659, +0.00 DPS) [quest]; Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Shard of the Scale (17064, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Burst of Knowledge (11832, +0.00 DPS) [dungeon]; Shard of the Scale (17064, +0.00 DPS) [raid]; Prism of Duality (278304, -2.86 DPS, sim-verified) [raid] |
| main_hand | Hand of Edward the Odd (2243) | World drop [world_drop] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Soulrip Staff (278229, +0.00 DPS) [raid]; Ironbark Staff (20220, -5.02 DPS, sim-verified) [rep] |
| off_hand | Ancient Cornerstone Grimoire (17067) | Onyxia's Lair: Onyxia [raid] | 43.7 spell_power points (16.14 DPS) | yes | Book of the Dead (13353, -0.08 DPS) [dungeon]; Trance Stone (20582, -0.66 DPS) [world]; High Warlord's Tome of Destruction (234563, -0.79 DPS) [pvp] |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Brilliant Wand (249385, -1.48 DPS) [crafted]; Bonecreeper Stylus (13938, -1.68 DPS) [dungeon]; Oblivion's Touch (18761, -1.77 DPS, sim-verified) [dungeon] |

No-known-source sample (15 of 1436, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

### Band 60, raid preset (undead, 005105031030000000-00000000000000000-50052201211312251)

Set DPS (verified): 812.4. Weights run: 2.7s. Verify run: 27.4s. 1436 eligible items had no known source.

Race sweep: undead 812.4 ± 0.5, troll 803.4 ± 0.5 (dps); the guide race undead is best.

4 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.280 ± 0.008, crit=1.005 ± 0.018 per rating point (14 rating = 1%, 14.074 per %), hit=1.172 ± 0.050 per rating point (10 rating = 1%, 11.719 per %), spell_haste=1.599 ± 0.273, spell_penetration=not significant (0.000 ± 0.000), shadow_power=1.000 ± 0.001, spirit=not significant (0.000 ± 0.000), mp5=not significant (0.000 ± 0.000)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Shawl of the Seventh Vision (279484) | Hyjal Summit: Ancient of Decay [raid] | 48.7 spell_power points (23.12 DPS) | yes | Spellweaver's Turban (22267, -2.77 DPS, sim-verified) [dungeon]; Warlord's Satin Cowl (17623, -3.74 DPS) [vendor]; Warlord's Satin Crown (231615, -3.74 DPS) [vendor] |
| neck | Onyxia Tooth Pendant (18404) | For All To See [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Nacreous Shell Necklace (22403, -1.35 DPS) [dungeon]; Dark Advisor's Pendant (18691, -1.69 DPS) [dungeon]; Whisperchain Amulet (278453, -2.24 DPS) [raid] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 34.7 spell_power points (16.47 DPS) | yes | Warlord's Satin Epaulets (231611, -1.95 DPS) [vendor]; Mantle of Conviction (273922, -3.87 DPS, sim-verified) [crafted]; Felcloth Shoulders (14112, -4.13 DPS) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -1.77 DPS) [vendor]; Fel Cape (279269, -2.19 DPS) [crafted]; Sapphiron Drape (17078, -3.59 DPS) [raid] |
| chest | Robe of Winter Night (14136) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Jade Inlaid Vestments (20635, +0.00 DPS) [world]; Robes of Dark Summons (280057, -0.60 DPS) [dungeon]; Warlord's Satin Robes (231612, -1.20 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Black Bark Wristbands (20626, +0.00 DPS) [world]; Moonwake Bands (278210, -3.06 DPS) [raid]; Blacklight Bracer (19135, -3.10 DPS) [world] |
| hands | Gloves of Spell Mastery (14146) | Tailoring [crafted] | 39.9 spell_power points (18.96 DPS) | yes | Gloves of Delusional Power (20618, -4.16 DPS, sim-verified) [world]; Mirewoven Mitts (278413, -5.03 DPS) [raid]; Gloves of Flourishing Grace (278407, -6.28 DPS) [raid] |
| waist | Defiler's Cloth Girdle (20163) | The Defilers [rep] | 29.8 spell_power points (14.12 DPS) | yes | Magician's Cord (272393, -1.92 DPS) [vendor]; Webwoven Sash (278659, -2.39 DPS) [raid]; Ban'thok Sash (11662, -2.41 DPS, sim-verified) [dungeon] |
| legs | Leggings of Overwhelming Power (279495) | The Barrow Deeps: Well of Sorrow [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Fel Infused Leggings (19133, +0.00 DPS) [world]; Wildweave Pants (278389, -7.06 DPS) [raid]; Leggings of Torment (22342, -9.76 DPS) [dungeon] |
| feet | Treads of Conviction (273923) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | General's Satin Boots (17618, +0.00 DPS) [vendor]; Snowblind Shoes (19131, +0.00 DPS) [world]; General's Satin Treads (231610, +0.00 DPS) [vendor] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -6.02 DPS) [dungeon]; Rune Band of Wizardry (22339, -6.19 DPS) [dungeon]; Naglering (11669, -17.69 DPS, sim-verified) [dungeon] |
| finger2 | Don Julio's Band (19325) | Frostwolf Clan [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Mauricio's Band of Domination (22433, -0.34 DPS) [dungeon]; Rune Band of Wizardry (22339, -0.51 DPS) [dungeon]; Channeler's Ring (272406, -0.55 DPS) [vendor] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-verified (+11.1 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Zarla's Snack Pouch (276744, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Weakness Analyzer (272438) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, -2.98 DPS) [dungeon]; Prism of Duality (278304, -3.14 DPS, sim-verified) [raid]; Zarla's Snack Pouch (276744, -3.32 DPS) [dungeon] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, -2.26 DPS) [pvp]; Soulrip Staff (278229, -11.05 DPS, sim-verified) [raid]; Headmaster's Charge (13937, -14.40 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sorrow's Reflection (278667, -0.44 DPS) [raid]; Bonecreeper Stylus (13938, -1.21 DPS) [dungeon]; Woestave (20082, -1.88 DPS) [quest] |

No-known-source sample (15 of 1436, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant; 5008 Quicksilver Ring

