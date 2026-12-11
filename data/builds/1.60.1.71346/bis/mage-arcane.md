# Raid BiS: Arcane

Prototype output of `sim/cmd/raid-bis` (lane `bis-proto`). See the lane report for method, run times and gaps.

Forever unifies melee, ranged and spell hit into one stat. An item's crit rating reaches every table too, one point higher on melee, ranged and spell crit at once, while Agility raises melee and ranged crit only and Intellect spell crit only (wowsims-forever's `proto/common.proto` StatHit/StatCrit, `data/pipeline/simdb/statmap.py`, `research/01-official-facts.md`). So a caster item carrying only Hit/Crit with no Intellect or Spell Power still raises that caster's own spell hit and crit chance, and is a correct pick, not a scoring bug.

## Alliance

### Band 60 (gnome, 131205203100311531-52500001200100000-003000000000000000)

Set DPS (verified): 421.3. Weights run: 4.6s. Verify run: 38.7s. 1384 eligible items had no known source.

Race sweep: human 422.6 ± 0.7, gnome 421.3 ± 0.7, high-order-skyborne 413.1 ± 0.7 (dps); human beats the guide race gnome by 1.3 (0.30%) ± 1.0, beyond error.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=1.148 ± 0.058, crit=0.661 ± 0.031 per rating point (14 rating = 1%, 9.260 per %), hit=1.502 ± 0.101 per rating point (10 rating = 1%, 15.024 per %), spell_haste=not significant (0.943 ± 0.874), spell_penetration=not significant (0.000 ± 0.000), arcane_power=0.525 ± 0.002, spirit=not significant (0.618 ± 0.671), mp5=not significant (1.030 ± 0.657)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Netherwind Crown (16914) | Onyxia's Lair: Onyxia [raid] | 70.3 spell_power points (23.20 DPS) | yes | Field Marshal's Coronet (231604, -1.59 DPS) [pvp]; Spellweaver's Turban (22267, -4.70 DPS) [dungeon]; Sorcerer's Crown (226935, -6.88 DPS, sim-verified) [quest] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-verified (+4.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Lady Maye's Pendant (14558, -0.01 DPS) [world_drop]; Star of Mystaria (12103, -0.31 DPS) [dungeon]; Nacreous Shell Necklace (22403, -4.55 DPS, sim-verified) [dungeon] |
| shoulder | Theramore Shoulderpads (271953) | Theramore Expeditionary Force [rep] | 43.0 spell_power points (14.19 DPS) | yes | Field Marshal's Silk Spaulders (231602, +0.00 DPS) [pvp]; Mantle of the Timbermaw (19050, -0.60 DPS) [crafted]; Manaflare Mantle (273906, -0.89 DPS) [crafted] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -4.09 DPS, sim-verified) [vendor]; Sapphiron Drape (17078, -4.21 DPS) [raid]; Shroud of Vitality (278317, -5.72 DPS) [raid] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-verified (+3.0 DPS vs the runner-up, not corroborated against the finished set) | yes | Field Marshal's Silk Vestments (231603, +0.00 DPS) [pvp]; Jade Inlaid Vestments (20635, -2.97 DPS, sim-verified) [world]; Knight-Captain's Silk Tunic (227108, -3.36 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 35.5 spell_power points (11.72 DPS) | yes | Moonwake Bands (278210, -0.53 DPS) [raid]; Black Bark Wristbands (20626, -1.14 DPS) [world]; Blacklight Bracer (19135, -2.11 DPS) [world] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Gloves of Delusional Power (20618, +0.00 DPS) [world]; Manaflare Gloves (273905, -0.17 DPS) [crafted]; Sorcerer's Gauntlets (226930, -0.20 DPS) [quest] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | sim-verified (+4.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Webwoven Sash (278659, -0.29 DPS) [raid]; Ban'thok Sash (11662, -1.72 DPS) [dungeon]; Magician's Cord (272393, -4.28 DPS, sim-verified) [vendor] |
| legs | Wildweave Pants (278389) | Hyjal Summit: Tracker Stillwind [raid] | 67.4 spell_power points (22.25 DPS) | yes | Marshal's Silk Leggings (231605, +0.00 DPS) [pvp]; Sentinel's Silk Leggings (237815, -1.79 DPS) [vendor] |
| feet | Snowblind Shoes (19131) | Azuregos [world] | 48.6 spell_power points (16.05 DPS) | yes | Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Manaflare Boots (273907, -3.63 DPS) [crafted]; Kayser's Boots of Precision (22231, -5.10 DPS, sim-verified) [dungeon] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -2.89 DPS) [dungeon]; Maiden's Circle (13001, -3.42 DPS) [world_drop]; Naglering (11669, -14.69 DPS, sim-verified) [dungeon] |
| finger2 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -2.25 DPS) [dungeon]; Maiden's Circle (13001, -2.77 DPS) [world_drop]; Votive Ring (278519, -2.93 DPS) [raid] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Prism of Duality (278304, +0.00 DPS) [raid]; Second Wind (11819, -6.37 DPS, sim-verified) [dungeon] |
| trinket2 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Ankh of Life (1713, +0.00 DPS) [world_drop]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Prism of Duality (278304, +0.00 DPS) [raid] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-verified (+3.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Ironbark Staff (20069, +0.00 DPS) [rep]; Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Soulrip Staff (278229, -3.45 DPS, sim-verified) [raid] |
| off_hand | Ancient Cornerstone Grimoire (17067) | Onyxia's Lair: Onyxia [raid] | 40.4 spell_power points (13.33 DPS) | yes | Grand Marshal's Tome of Power (234589, -0.16 DPS) [pvp]; Trance Stone (20582, -0.42 DPS) [world]; Grand Marshal's Tome of Restoration (234590, -3.08 DPS) [pvp] |
| ranged | Torch of Light (279246) | Enchanting [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cold Snap (19130, +0.00 DPS) [world]; Wand of Forgotten Wails (278226, +0.00 DPS) [raid]; Sorrow's Reflection (278667, -0.41 DPS) [raid] |

No-known-source sample (15 of 1384, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

### Band 60, raid preset (gnome, 131205203100311531-52500001200100000-003000000000000000)

Set DPS (verified): 815.3. Weights run: 4.9s. Verify run: 38.1s. 1384 eligible items had no known source.

Race sweep: gnome 815.3 ± 0.8, human 809.8 ± 0.8, high-order-skyborne 803.7 ± 0.8 (dps); the guide race gnome is best.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.965 ± 0.042, crit=0.922 ± 0.039 per rating point (14 rating = 1%, 12.910 per %), hit=1.806 ± 0.106 per rating point (10 rating = 1%, 18.058 per %), spell_haste=4.400 ± 0.768, spell_penetration=not significant (0.000 ± 0.000), arcane_power=0.572 ± 0.002, spirit=not significant (0.255 ± 0.245), mp5=not significant (0.308 ± 0.305)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Sorcerer's Crown (226935) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Netherwind Crown (16914, +0.00 DPS) [raid]; Field Marshal's Coronet (231604, +0.00 DPS) [pvp]; Tempestwing Circlet (278280, -1.94 DPS) [raid] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Star of Mystaria (12103, -1.48 DPS) [dungeon]; Onyxia Tooth Pendant (18404, -2.04 DPS) [quest]; Lady Maye's Pendant (14558, -2.92 DPS) [world_drop] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 42.5 spell_power points (22.77 DPS) | yes | Manaflare Mantle (273906, -0.87 DPS) [crafted]; Field Marshal's Silk Spaulders (231602, -0.91 DPS) [pvp]; Lieutenant Commander's Silk Mantle (227102, -1.56 DPS) [pvp] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -3.08 DPS) [vendor]; Sapphiron Drape (17078, -7.75 DPS) [raid]; Eskhandar's Pelt (18204, -8.87 DPS) [raid] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Field Marshal's Silk Vestments (231603, -0.35 DPS) [pvp]; Jade Inlaid Vestments (20635, -0.58 DPS) [world]; Robes of Dark Summons (280057, -5.89 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Silverwing Sentinels [rep] | 31.5 spell_power points (16.90 DPS) | yes | Black Bark Wristbands (20626, -0.87 DPS) [world]; Moonwake Bands (278210, -2.04 DPS) [raid]; Blacklight Bracer (19135, -2.15 DPS) [world] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 46.1 spell_power points (24.73 DPS) | yes | Sorcerer's Gauntlets (226930, -0.14 DPS) [quest]; Manaflare Gloves (273905, -0.43 DPS) [crafted]; Gloves of Spell Mastery (14146, -0.88 DPS) [crafted] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 42.2 spell_power points (22.61 DPS) | yes | Ban'thok Sash (11662, -1.31 DPS) [dungeon]; Webwoven Sash (278659, -2.67 DPS) [raid]; Clutch of Andros (13956, -3.09 DPS) [dungeon] |
| legs | Wildweave Pants (278389) | Hyjal Summit: Tracker Stillwind [raid] | sim-verified (+1.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Marshal's Silk Leggings (231605, -0.80 DPS) [pvp]; Sentinel's Silk Leggings (237815, -1.49 DPS, sim-verified) [vendor]; Knight-Captain's Silk Legguards (227109, -7.86 DPS) [pvp] |
| feet | Kayser's Boots of Precision (22231) | Blackrock Spire: War Master Voone [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; Marshal's Silk Footwraps (231606, +0.00 DPS) [pvp]; Manaflare Boots (273907, -2.04 DPS) [crafted] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -5.17 DPS) [dungeon]; Don Julio's Band (19325, -5.22 DPS) [rep]; Naglering (11669, -22.25 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -5.10 DPS) [dungeon]; Don Julio's Band (19325, -5.15 DPS) [rep]; Dragonslayer's Signet (18403, -5.39 DPS) [quest] |
| trinket1 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-verified (+4.8 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Eye of the Beast (13968) | General Drakkisath's Demise [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Prism of Duality (278304, +0.00 DPS) [raid]; Weakness Analyzer (272438, -2.15 DPS, sim-verified) [vendor] |
| main_hand | Ironbark Staff (20069) | The League of Arathor [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | Grand Marshal's Stave (234571, +0.00 DPS) [pvp]; Soulrip Staff (278229, -3.98 DPS, sim-verified) [raid]; Staff of Sorrow (280082, -8.25 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -2.24 DPS) [dungeon]; Oblivion's Touch (18761, -2.28 DPS) [dungeon]; Brilliant Wand (249385, -2.31 DPS) [crafted] |

No-known-source sample (15 of 1384, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4797 Fiery Cloak; 4798 Heavy Runed Cloak; 4799 Antiquated Cloak; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band

## Horde

### Band 60 (undead, 131205203100311531-52500001200100000-003000000000000000)

Set DPS (verified): 419.6. Weights run: 4.6s. Verify run: 40.2s. 1378 eligible items had no known source.

Race sweep: undead 419.6 ± 0.7, orc 414.0 ± 0.7, troll 411.0 ± 0.7 (dps); the guide race undead is best.

1 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.003, intellect=1.148 ± 0.058, crit=0.661 ± 0.031 per rating point (14 rating = 1%, 9.260 per %), hit=1.502 ± 0.101 per rating point (10 rating = 1%, 15.024 per %), spell_haste=not significant (0.943 ± 0.874), spell_penetration=not significant (0.000 ± 0.000), arcane_power=0.525 ± 0.002, spirit=not significant (0.618 ± 0.671), mp5=not significant (1.030 ± 0.657)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Netherwind Crown (16914) | Onyxia's Lair: Onyxia [raid] | 70.3 spell_power points (23.20 DPS) | yes | Warlord's Silk Cowl (231601, -1.59 DPS) [pvp]; Spellweaver's Turban (22267, -4.70 DPS) [dungeon]; Sorcerer's Crown (226935, -7.49 DPS, sim-verified) [quest] |
| neck | Jeweled Amulet of Cainwyn (1443) | World drop [world_drop] | sim-verified (+1.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Lady Maye's Pendant (14558, -0.01 DPS) [world_drop]; Star of Mystaria (12103, -0.31 DPS) [dungeon]; Nacreous Shell Necklace (22403, -1.30 DPS, sim-verified) [dungeon] |
| shoulder | Manaflare Mantle (273906) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Mantle of the Timbermaw (19050, +0.00 DPS) [crafted]; Warlord's Silk Amice (231594, +0.00 DPS) [pvp]; Darkspear Shoulderpads (272103, -4.03 DPS, sim-verified) [vendor] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -1.91 DPS) [vendor]; Sapphiron Drape (17078, -4.21 DPS) [raid]; Shroud of Vitality (278317, -5.72 DPS) [raid] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-verified (+1.2 DPS vs the runner-up, not corroborated against the finished set) | yes | Warlord's Silk Raiment (231596, +0.00 DPS) [pvp]; Jade Inlaid Vestments (20635, -1.16 DPS, sim-verified) [world]; Legionnaire's Silk Tunic (227106, -3.36 DPS) [pvp] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 35.5 spell_power points (11.72 DPS) | yes | Moonwake Bands (278210, -0.53 DPS) [raid]; Black Bark Wristbands (20626, -1.14 DPS) [world]; Blacklight Bracer (19135, -2.11 DPS) [world] |
| hands | Manaflare Gloves (273905) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Sorcerer's Gloves (226942, +0.00 DPS) [quest]; Sorcerer's Gauntlets (226930, -0.04 DPS) [quest]; Gloves of Delusional Power (20618, -6.02 DPS, sim-verified) [world] |
| waist | Belt of Restorative Gales (278272) | Hyjal Summit: Sylvestris Dusksong [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Webwoven Sash (278659, -0.29 DPS) [raid]; Ban'thok Sash (11662, -1.72 DPS) [dungeon]; Magician's Cord (272393, -4.53 DPS, sim-verified) [vendor] |
| legs | Wildweave Pants (278389) | Hyjal Summit: Tracker Stillwind [raid] | 67.4 spell_power points (22.25 DPS) | yes | General's Silk Trousers (231595, +0.00 DPS) [pvp]; Outrider's Silk Leggings (22747, -3.77 DPS) [rep]; Leggings of Arcane Supremacy (18545, -4.06 DPS) [world] |
| feet | Kayser's Boots of Precision (22231) | Blackrock Spire: War Master Voone [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; General's Silk Boots (231597, +0.00 DPS) [pvp]; Manaflare Boots (273907, -0.68 DPS) [crafted] |
| finger1 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -2.89 DPS) [dungeon]; Maiden's Circle (13001, -3.42 DPS) [world_drop]; Naglering (11669, -13.97 DPS, sim-verified) [dungeon] |
| finger2 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Band of the Damned (276073, -2.25 DPS) [dungeon]; Maiden's Circle (13001, -2.77 DPS) [world_drop]; Votive Ring (278519, -2.93 DPS) [raid] |
| trinket1 | Burst of Knowledge (11832) | Blackrock Depths: Ambassador Flamelash [dungeon] | sim-verified (+17.5 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, +0.00 DPS) [dungeon]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Prism of Duality (278304, +0.00 DPS) [raid] |
| trinket2 | Second Wind (11819) | Blackrock Depths: Golem Lord Argelmach [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Weakness Analyzer (272438, +0.00 DPS) [vendor]; Prism of Duality (278304, +0.00 DPS) [raid]; Ankh of Life (1713, -3.91 DPS, sim-verified) [world_drop] |
| main_hand | Blade of Eternal Darkness (17780) | Maraudon: Princess Theradras [dungeon] | sim-verified (+2.3 DPS vs the runner-up, not corroborated against the finished set) | yes | Ironbark Staff (20220, +0.00 DPS) [rep]; High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Soulrip Staff (278229, -2.28 DPS, sim-verified) [raid] |
| off_hand | Ancient Cornerstone Grimoire (17067) | Onyxia's Lair: Onyxia [raid] | 40.4 spell_power points (13.33 DPS) | yes | High Warlord's Tome of Destruction (234563, -0.16 DPS) [pvp]; Trance Stone (20582, -0.42 DPS) [world]; High Warlord's Tome of Mending (234564, -3.08 DPS) [pvp] |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Cold Snap (19130, -1.60 DPS) [world]; Torch of Light (279246, -2.64 DPS) [crafted]; Sorrow's Reflection (278667, -3.05 DPS) [raid] |

No-known-source sample (15 of 1378, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

### Band 60, raid preset (undead, 131205203100311531-52500001200100000-003000000000000000)

Set DPS (verified): 814.6. Weights run: 4.9s. Verify run: 36.1s. 1378 eligible items had no known source.

Race sweep: undead 814.6 ± 0.8, orc 809.6 ± 0.8, troll 802.2 ± 0.8 (dps); the guide race undead is best.

2 slot(s) kept a confirmed-stats item over one whose stats the client has not confirmed (within the sim error).

Stat weights (normalized to spell_power = 1.0, error under 25% of the weight to publish - see report.go's isWeightSignificant; a rating-family stat's weight is per RATING point, matching the item tooltip, not per 1% hit/crit/dodge/parry/block/defense): spell_power=1.000 ± 0.001, intellect=0.965 ± 0.042, crit=0.922 ± 0.039 per rating point (14 rating = 1%, 12.910 per %), hit=1.806 ± 0.106 per rating point (10 rating = 1%, 18.058 per %), spell_haste=4.400 ± 0.768, spell_penetration=not significant (0.000 ± 0.000), arcane_power=0.572 ± 0.002, spirit=not significant (0.255 ± 0.245), mp5=not significant (0.308 ± 0.305)

| Slot | Item | Source | Score (spell_power points) | Verified | Alternatives |
|---|---|---|---|---|---|
| head | Sorcerer's Crown (226935) | Saving the Best for Last [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Netherwind Crown (16914, +0.00 DPS) [raid]; Warlord's Silk Cowl (231601, +0.00 DPS) [pvp]; Tempestwing Circlet (278280, -1.94 DPS) [raid] |
| neck | Nacreous Shell Necklace (22403) | Stratholme: Cannon Master Willey [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Star of Mystaria (12103, -1.48 DPS) [dungeon]; Onyxia Tooth Pendant (18404, -2.04 DPS) [quest]; Lady Maye's Pendant (14558, -2.92 DPS) [world_drop] |
| shoulder | Mantle of the Timbermaw (19050) | Tailoring [crafted] | 42.5 spell_power points (22.77 DPS) | yes | Manaflare Mantle (273906, -0.87 DPS) [crafted]; Warlord's Silk Amice (231594, -0.91 DPS) [pvp]; Champion's Silk Mantle (227104, -1.56 DPS) [pvp] |
| back | Astral Veil (278539) | Hyjal Summit: Vaelorian [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Arcanoweave Cloak (272411, -3.08 DPS) [vendor]; Sapphiron Drape (17078, -7.75 DPS) [raid]; Eskhandar's Pelt (18204, -8.87 DPS) [raid] |
| chest | Robe of the Archmage (14152) | Tailoring [crafted] | sim-decided (no score - a real sim tournament chose this pick) | yes | Warlord's Silk Raiment (231596, -0.35 DPS) [pvp]; Jade Inlaid Vestments (20635, -0.58 DPS) [world]; Robes of Dark Summons (280057, -5.89 DPS) [dungeon] |
| wrist | Dryad's Wrist Bindings (19595) | Warsong Outriders [rep] | 31.5 spell_power points (16.90 DPS) | yes | Black Bark Wristbands (20626, -0.87 DPS) [world]; Moonwake Bands (278210, -2.04 DPS) [raid]; Blacklight Bracer (19135, -2.15 DPS) [world] |
| hands | Sorcerer's Gloves (226942) | Just Compensation [quest] | 46.1 spell_power points (24.73 DPS) | yes | Sorcerer's Gauntlets (226930, -0.14 DPS) [quest]; Manaflare Gloves (273905, -0.43 DPS) [crafted]; Gloves of Spell Mastery (14146, -0.88 DPS) [crafted] |
| waist | Magician's Cord (272393) | Pix Xizzix [vendor] | 42.2 spell_power points (22.61 DPS) | yes | Ban'thok Sash (11662, -1.31 DPS) [dungeon]; Webwoven Sash (278659, -2.67 DPS) [raid]; Clutch of Andros (13956, -3.09 DPS) [dungeon] |
| legs | Wildweave Pants (278389) | Hyjal Summit: Tracker Stillwind [raid] | 66.2 spell_power points (35.53 DPS) | yes | General's Silk Trousers (231595, -0.80 DPS) [pvp]; Legionnaire's Silk Legguards (227107, -7.86 DPS) [pvp]; Outrider's Silk Leggings (22747, -10.62 DPS, sim-verified) [rep] |
| feet | Kayser's Boots of Precision (22231) | Blackrock Spire: War Master Voone [dungeon] | sim-decided (no score - a real sim tournament chose this pick) | yes | Snowblind Shoes (19131, +0.00 DPS) [world]; General's Silk Boots (231597, +0.00 DPS) [pvp]; Manaflare Boots (273907, -2.04 DPS) [crafted] |
| finger1 | Mindtear Band (20632) | Taerar [world] | sim-decided (no score - a real sim tournament chose this pick) | yes | Rune Band of Wizardry (22339, -5.17 DPS) [dungeon]; Don Julio's Band (19325, -5.22 DPS) [rep]; Naglering (11669, -21.13 DPS, sim-verified) [dungeon] |
| finger2 | Channeler's Ring (272406) | Pix Xizzix [vendor] | sim-decided (no score - a real sim tournament chose this pick) | yes | Don Julio's Band (19325, -5.15 DPS) [rep]; Dragonslayer's Signet (18403, -5.39 DPS) [quest]; Rune Band of Wizardry (22339, -8.96 DPS, sim-verified) [dungeon] |
| trinket1 | Eye of the Beast (13968) | For The Horde! [quest] | sim-decided (no score - a real sim tournament chose this pick) | yes | Frozen Heart of the Mountain (249469, +0.00 DPS) [crafted]; Weakness Analyzer (272438, +0.00 DPS) [vendor]; Smolderweb's Eye (13213, -4.79 DPS, sim-verified) [dungeon] |
| trinket2 | Prism of Duality (278304) | Hyjal Summit: Anara Chillwind [raid] | sim-verified (+2.4 DPS vs the runner-up, not corroborated against the finished set) | yes | Smolderweb's Eye (13213, -1.94 DPS) [dungeon]; Weakness Analyzer (272438, -2.43 DPS, sim-verified) [vendor]; Frozen Heart of the Mountain (249469, -2.91 DPS) [crafted] |
| main_hand | Ironbark Staff (20220) | The Defilers [rep] | sim-decided (no score - a real sim tournament chose this pick) | yes | High Warlord's War Staff (234549, +0.00 DPS) [pvp]; Soulrip Staff (278229, -4.48 DPS, sim-verified) [raid]; Staff of Sorrow (280082, -8.25 DPS) [dungeon] |
| off_hand | - | - |  |  |  |
| ranged | Wand of Forgotten Wails (278226) | Hyjal Summit: Old Gloomlurker [raid] | sim-decided (no score - a real sim tournament chose this pick) | yes | Bonecreeper Stylus (13938, -2.30 DPS) [dungeon]; Oblivion's Touch (18761, -2.34 DPS) [dungeon]; Brilliant Wand (249385, -2.38 DPS) [crafted] |

No-known-source sample (15 of 1378, see the JSON for more): 1189 Overseer's Ring; 1216 Frost Bracers; 1832 Lucky Trousers; 2664 Spinner Fang; 2944 Cursed Eye of Paleth; 3222 Wicked Dagger; 3738 Brewing Rod; 4116 Olmann Sewar; 4642 Star of Xil'yeh; 4988 Burning Obsidian Band; 4989 Mage Dragon Robe; 4990 Scorched Bands; 5000 Coral Band; 5004 Mark of the Kirin Tor; 5005 Emberspark Pendant

