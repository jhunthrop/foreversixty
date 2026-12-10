from pathlib import Path

import pytest

from pipeline.csvio import read_csv
from pipeline.simdb.equip import (
    EquipEffectError,
    area_conditional_spells,
    equip_bonuses,
    feral_form_spells,
    index_spell_effects,
    item_effect_spells,
    spell_bonus,
)
from pipeline.simdb.statmap import stat_array
from pipeline.simproto import pb

FIXTURES = Path(__file__).parent / "fixtures" / "sim"

#: The items a caller would have kept. Item 100007 is deliberately absent: its
#: on-equip spell applies an unclassified aura, so any helper that included it
#: by default would raise in eight tests that mean to assert something else.
#: The two tests that want the raise pass an explicit set.
KEPT_ITEMS = frozenset({21407, 100001, 100002, 100003, 100004, 100005, 100006})


def effects():
    return index_spell_effects(read_csv(FIXTURES / "SpellEffect.csv"))


def bonuses(item_ids=KEPT_ITEMS):
    return equip_bonuses(
        read_csv(FIXTURES / "ItemEffect.csv"),
        read_csv(FIXTURES / "ItemXItemEffect.csv"),
        effects(),
        item_ids,
    )


def test_a_flat_stat_aura_is_read_as_the_client_states_it():
    """Mace of Unending Life (21407) grants +140 attack power through spell
    26153, which exists in no ItemSparse column. (Read here without the
    client's form gate; with it the amount is feral attack power, below.)"""
    assert bonuses()[21407].stats == {"attack_power": 140.0}


def test_two_effects_of_one_spell_and_two_spells_of_one_item_both_land():
    """Spell 14027 "Attack Power 24" is the client's generic +24 Attack
    Power: aura 99 24 and aura 124 24 in one spell. It is attack_power once;
    `statmap.stat_array` mirrors that into ranged attack power."""
    assert bonuses()[100001].stats == {
        "attack_power": 24.0,
        "spell_power": 85.0,
        "healing": 85.0,
    }


def _ap_spell(melee: str, ranged: str) -> list[dict[str, str]]:
    base = next(row for row in effects()[14027] if row["EffectAura"] == "99")
    return [
        {**base, "EffectIndex": "0", "EffectAura": "99", "EffectBasePointsF": melee},
        {**base, "EffectIndex": "1", "EffectAura": "124", "EffectBasePointsF": ranged},
    ]


def test_a_generic_attack_power_spell_grants_ranged_attack_power_once():
    """Sim audit round 6: Rune of the Guard Captain (19120), Cleansed
    Vilebranch Medallion (270275) and Graverobber's Shovel (273817) state
    "+14 Attack Power" (wowhead Forever tooltip 19120, 2026-11-01) as one
    70707 spell with aura 99 14 and aura 124 14 (1318000; Shovel's 1319047:
    12/12). Counting the 124 row as well as the mirror doubled their ranged
    attack power in simdb (84 for 42) and gave the planner a second +42
    line. The fork's db.json states the rune at Era 20/20: ranged equals
    melee. Classic-db's `equip_stats` already drops the 124 row."""
    bonus = spell_bonus([1318000], {1318000: _ap_spell("14", "14")})
    assert bonus.stats == {"attack_power": 14.0}
    array = stat_array(bonus.stats.items())
    assert array[pb.Stat.Value("StatRangedAttackPower")] == 14.0
    assert array[pb.Stat.Value("StatAttackPower")] == 14.0


def test_ranged_attack_power_beyond_a_spells_melee_amount_is_ranged_only():
    """A spell whose ranged row exceeds its melee row keeps the excess as a
    ranged-only bonus on top of the mirror."""
    assert spell_bonus([1], {1: _ap_spell("10", "25")}).stats == {
        "attack_power": 10.0,
        "ranged_attack_power": 15.0,
    }


def test_all_school_damage_done_is_spell_power():
    assert bonuses()[100001].stats["spell_power"] == 85.0


def test_physical_damage_done_is_not_a_stat():
    item = bonuses()[100004]
    assert item.stats == {}
    assert item.bonus_physical_damage == 2.0


def test_mod_stat_reads_its_stat_index_from_misc_value():
    assert spell_bonus([9103], effects()).stats == {"strength": 8.0}


def test_mod_stat_minus_one_grants_all_five():
    assert spell_bonus([900008], effects()).stats == {
        "strength": 5.0,
        "agility": 5.0,
        "stamina": 5.0,
        "intellect": 5.0,
        "spirit": 5.0,
    }


def test_mod_skill_defense_is_a_stat_and_a_weapon_line_is_a_weapon_skill():
    item = bonuses()[100002]
    assert item.stats == {"defense": 7.0}
    assert item.weapon_skills == {"WeaponSkillSwords": 3.0}


def test_a_profession_skill_grants_nothing():
    assert 100003 not in bonuses()


def test_a_resistance_aura_reads_its_school_mask():
    item = bonuses()[100005]
    assert item.stats == {"frost_res": 10.0}


def test_the_forever_armour_aura_reads_as_flat_armour():
    """Build 1.60.1.70425 moved every flat armour bonus -- the "Item +AC" enchant
    spells (15390, the Armor +125 leg enchant), Devotion Aura, Inner Fire, the
    armour elixirs: 234 effects -- from aura 22 with school mask 1 to aura 674,
    same mask, same amounts. The same row as the frost-resistance case above,
    renumbered the way the client did, reads as armour of the same amount."""
    frost = next(
        dict(row)
        for rows in effects().values()
        for row in rows
        if row["EffectAura"] == "22" and row["Effect"] == "6"
    )
    armour = {**frost, "EffectAura": "674", "EffectMiscValue_0": "1"}
    assert spell_bonus([999674], {999674: [armour]}).stats == {"armor": 10.0}


def test_a_proc_effect_is_not_an_equip_bonus():
    """Item 100006's only item effect is TriggerType 2. Its resistance shred is
    on-proc behaviour the engine hand-writes, not a stat the wearer carries."""
    assert 100006 not in bonuses()


def test_a_reviewed_non_stat_aura_grants_nothing_and_does_not_raise():
    """Aura 155 is water breathing: real, classified, and not a stat."""
    assert spell_bonus([5227], effects()).is_empty()


def test_flat_block_value_is_a_stat():
    """Aura 274 is the flat 'Block Value NN' the 1.60 client uses."""
    assert spell_bonus([23731], effects()).stats == {"block_value": 19.0}


def test_expertise_percent_aura_is_the_expertise_stat():
    """Aura 240 is SPELL_AURA_MOD_EXPERTISE as a flat percentage. 1.60.1.71346's
    enchant 7875 "Animalistic Expertise" names spell 1213201 "Your melee attacks
    have $s1% less chance to be Dodged or Parried." with EffectBasePointsF 5:
    5% expertise, which the engine reads one to one (its client_sets decoder,
    clientAuraModExpertisePct 240, ExpertiseRatingPerExpertiseChance 1)."""
    base = next(row for row in effects()[14027] if row["EffectAura"] == "99")
    row = {**base, "EffectIndex": "0", "EffectAura": "240", "EffectBasePointsF": "5"}
    assert spell_bonus([1213201], {1213201: [row]}).stats == {"expertise": 5.0}


def test_environmental_damage_reduction_grants_nothing_and_does_not_raise():
    """Aura 436 is 'Mod Environmental Damage Taken %', carried by spell 413839
    'Kajaric Icon' (a shaman totem relic): real, classified, and not a stat."""
    assert spell_bonus([413839], effects()).is_empty()


def test_percent_stat_grants_nothing_and_does_not_raise():
    """Aura 80 is 'Mod Stat % (Spirit)', carried by spell 1248751 'Increased
    Spirit': a percentage modifier, not the flat amount aura 29 reads."""
    assert spell_bonus([1248751], effects()).is_empty()


def test_damage_done_vs_creature_type_grants_nothing_and_does_not_raise():
    """Aura 168 is 'Mod All Damage Done Against Creature - %', carried by
    spell 1302545 'Increased Damage Undead 01': a percentage, creature-type-
    conditional damage modifier, not a Stat."""
    assert spell_bonus([1302545], effects()).is_empty()


def test_percent_resistance_and_armor_grant_nothing_and_do_not_raise():
    """Auras 142 and 466 are 'Mod Base Resistance - % (Physical)' and 'Mod
    Armor Bonus %', both effects of spell 1270490 'Thicker Hide': percentage
    modifiers, not the flat amount aura 22 (AURA_RESISTANCE) reads."""
    assert spell_bonus([1270490], effects()).is_empty()


def test_an_item_the_caller_filtered_out_is_never_looked_at():
    """Item 100007's spell applies an unclassified aura. Scoping to the kept
    items is what stops a gamemaster row failing the whole run."""
    assert bonuses(item_ids={21407}).keys() == {21407}
    with pytest.raises(EquipEffectError, match="9999"):
        bonuses(item_ids={21407, 100007})


def test_spell_bonus_is_reusable_for_enchants():
    """Enchant 352 '+8 Strength' is an equip-spell enchant pointing at 9103."""
    assert spell_bonus([9103], effects()).stats == {"strength": 8.0}


def test_an_unclassified_aura_is_an_error_not_a_guess():
    with pytest.raises(EquipEffectError, match="9999"):
        spell_bonus([900006], effects())


@pytest.mark.parametrize(
    ("spell_id", "aura", "misc"),
    [
        (1301707, "120", "0"),  # Briarwood Reed, untrackable
        (14824, "557", "0"),  # a quiver's ranged attack speed
        (1308769, "189", "16"),  # Talusguard, 5 block rating: not converted yet
        (17328, "24", "0"),  # Aura of Penitence, mana a second: not converted yet
    ],
)
def test_the_70790_push_auras_are_classified_and_add_no_stat(spell_id, aura, misc):
    """1.60.1.70790's full hotfix push linked new equip spells; their auras are
    classified, so the run does not stop on them, and none adds a stat."""
    row = {"Effect": "6", "EffectAura": aura, "EffectBasePointsF": "5",
           "EffectMiscValue_0": misc, "EffectIndex": "0"}  # fmt: skip
    assert spell_bonus([spell_id], {spell_id: [row]}).stats == {}


def test_an_unclassified_skill_line_is_an_error_not_a_guess():
    with pytest.raises(EquipEffectError, match="7777"):
        spell_bonus([900007], effects())


def test_the_legacy_schema_links_through_parent_item_id():
    """Classic Era's ItemEffect carries ParentItemID and there is no
    ItemXItemEffect table to fetch."""
    legacy = [
        {"TriggerType": "1", "SpellID": "26153", "ParentItemID": "21407"},
        {"TriggerType": "2", "SpellID": "900005", "ParentItemID": "21407"},
    ]
    assert item_effect_spells(legacy, [], {21407}) == {21407: [26153]}


def test_a_difficulty_variant_effect_row_is_ignored():
    rows = [
        {
            "SpellID": "700",
            "DifficultyID": "1",
            "EffectIndex": "0",
            "Effect": "6",
            "EffectAura": "99",
            "EffectBasePointsF": "99",
            "EffectMiscValue_0": "0",
        }
    ]
    assert spell_bonus([700], index_spell_effects(rows)).is_empty()


def _aura_row(spell_id: int, index: int, aura: int, points: int, misc: int = 0) -> dict[str, str]:
    return {
        "SpellID": str(spell_id),
        "DifficultyID": "0",
        "EffectIndex": str(index),
        "Effect": "6",
        "EffectAura": str(aura),
        "EffectBasePointsF": str(points),
        "EffectMiscValue_0": str(misc),
        "EffectRealPointsPerLevel": "0",
        "Variance": "0",
    }


def test_melee_and_spell_hit_on_one_spell_are_one_hit():
    """Client 1.60.1.70707 gave "Increased Hit Chance 01" (15464) an aura-55
    spell-hit effect beside its aura-54 hit. Forever's hit is one stat, so the
    pair is 1% hit, not 1% hit plus 1% spell hit (2% once simdb folds both
    keys into StatHit)."""
    rows = [_aura_row(15464, 0, 54, 1), _aura_row(15464, 1, 55, 1)]
    assert spell_bonus([15464], index_spell_effects(rows)).stats == {"hit": 1.0}


def test_hit_from_two_spells_still_adds():
    """The collapse is per spell: two spells of one item each giving 1% hit
    are 2%."""
    rows = [
        _aura_row(15464, 0, 54, 1),
        _aura_row(15464, 1, 55, 1),
        _aura_row(432639, 0, 54, 1),
        _aura_row(432639, 1, 55, 1),
    ]
    assert spell_bonus([15464, 432639], index_spell_effects(rows)).stats == {"hit": 2.0}


def test_spell_hit_alone_stays_spell_hit():
    rows = [_aura_row(900100, 0, 55, 2)]
    assert spell_bonus([900100], index_spell_effects(rows)).stats == {"spell_hit": 2.0}


def test_the_three_crit_auras_keep_their_tables():
    """Forever keeps the crit tables apart (round 9): aura 52 is melee and
    ranged crit (Might of the Scourge 29482, "Critical Hit +1%" 7597), aura
    57 spell crit (Power of the Scourge 29468, Brilliant Wizard Oil 25113)
    and aura 290 every table ("Increased Critical 2 - All" 448324)."""
    rows = [
        _aura_row(29482, 0, 52, 1),
        _aura_row(29468, 0, 57, 1),
        _aura_row(448324, 0, 290, 2),
    ]
    effects = index_spell_effects(rows)
    assert spell_bonus([29482], effects).stats == {"melee_crit": 1.0}
    assert spell_bonus([29468], effects).stats == {"spell_crit": 1.0}
    assert spell_bonus([448324], effects).stats == {"crit": 2.0}


def test_melee_and_spell_crit_on_one_spell_are_every_table():
    """Forever's own "Might of the Scourge" (1220743) states aura 52 1 and
    aura 57 1 (school mask 126): the shared part is crit on every table."""
    rows = [_aura_row(1220743, 0, 52, 1), _aura_row(1220743, 1, 57, 1, misc=126)]
    assert spell_bonus([1220743], index_spell_effects(rows)).stats == {"crit": 1.0}


def test_a_one_school_spell_crit_is_not_a_stat():
    """Aura 57 on one school (449933 "Spell Crit", holy only) has no Stat."""
    rows = [_aura_row(449933, 0, 57, 3, misc=2)]
    assert spell_bonus([449933], index_spell_effects(rows)).is_empty()


def test_the_forever_feral_combat_skill_line_is_feral_combat():
    """Spell 1320726 "Increased Feral Combat" names skill line 3014, which
    SkillLine.csv lacks; Wowhead Forever lists its item (Oilskin Leggings 9414)
    as +1 skillferalcombat. It reached simdb once wago's hotfix rows did."""
    row = {
        "SpellID": "1320726",
        "DifficultyID": "0",
        "EffectIndex": "0",
        "Effect": "6",
        "EffectAura": "30",
        "EffectBasePointsF": "1",
        "EffectAuraPeriod": "0",
        "EffectBonusCoefficient": "0",
        "BonusCoefficientFromAP": "0",
        "EffectTriggerSpell": "0",
        "EffectMiscValue_0": "3014",
        "Variance": "0",
        "EffectRealPointsPerLevel": "0",
    }
    effects_index = index_spell_effects([row])
    assert spell_bonus([1320726], effects_index).weapon_skills == {"WeaponSkillFeralCombat": 1.0}


def _aura(spell_id: int, aura: int, amount: int) -> dict[str, str]:
    return {
        "SpellID": str(spell_id),
        "Effect": "6",
        "EffectAura": str(aura),
        "EffectBasePointsF": str(amount),
        "EffectBasePoints": str(amount),
        "EffectMiscValue_0": "0",
    }


def test_one_spells_attack_power_and_ranged_attack_power_are_one_generic_line():
    """Rune of the Guard Captain's 1318000 is "+14 Attack Power" (Wowhead Forever
    19120) and carries aura 99 and aura 124 at 14 each. simdb mirrors generic
    attack power into ranged attack power (statmap.stat_array), so keeping the
    124 half as well gave 28 ranged attack power for one line: the item read 42 /
    84 in round 6. A spell's ranged half up to its attack power is that mirror."""
    rows = index_spell_effects([_aura(1318000, 99, 14), _aura(1318000, 124, 14)])
    assert spell_bonus([1318000], rows).stats == {"attack_power": 14.0}
    ranged_only = index_spell_effects([_aura(7, 124, 20)])
    assert spell_bonus([7], ranged_only).stats == {"ranged_attack_power": 20.0}


def test_area_conditional_equip_spells_are_named_by_their_client_text():
    """Forever's environment riders state their condition in Spell.csv: 1287704
    (
                "In a Forest or Grassland area, Attack Power increased by an additional $w1."
            )
    The published numbers fight in no such area, so they are not on-equip stats."""
    spells = [
        {
            "ID": "1287704",
            "Description_lang": "",
            "AuraDescription_lang": (
                "In a Forest or Grassland area, Attack Power increased by an additional $w1."
            ),
        },
        {
            "ID": "1308764",
            "Description_lang": "Strength increased by $s1 in Mountainous areas.",
            "AuraDescription_lang": "In a Mountainous area, Strength increased by $s1.",
        },
        {
            "ID": "1318003",
            "Description_lang": "",
            "AuraDescription_lang": (
                "In a Forest or Grassland, damage and healing done by magical spells and effects"
                " increased by an additional $w1."
            ),
        },
        {
            "ID": "1318000",
            "Description_lang": (
                "+$s1 Attack Power. This effect is tripled in Forest and Grassland areas."
            ),
            "AuraDescription_lang": "",
        },
    ]
    assert area_conditional_spells(spells) == {1287704, 1308764, 1318003}


def _shapeshift(spell_id: int, mask: int, mask_1: int = 0) -> dict[str, str]:
    return {
        "ID": str(spell_id + 1),
        "SpellID": str(spell_id),
        "StanceBarOrder": "-1",
        "ShapeshiftExclude_0": "0",
        "ShapeshiftExclude_1": "0",
        "ShapeshiftMask_0": str(mask),
        "ShapeshiftMask_1": str(mask_1),
    }


def test_feral_form_spells_are_named_by_the_client_shapeshift_mask():
    """SpellShapeshift 1.60.1.70707 gives "Attack Power - Feral" 26153 (Mace of
    Unending Life) and 460339 (High Warlord's Pig Sticker) ShapeshiftMask 145:
    Cat (form 1), Bear (5) and Dire Bear (8). A spell with no mask, or one
    gated on another form (Greathelm of the Colossus 458752, swimming -9), is
    not a feral-form spell."""
    rows = [
        _shapeshift(26153, 145),
        _shapeshift(460339, 145),
        _shapeshift(598, 0),
        _shapeshift(1, 458752),
        _shapeshift(2, -9),
        _shapeshift(3, 145, 1),
    ]
    assert feral_form_spells(rows) == {26153, 460339}


def test_a_feral_form_attack_power_spell_is_feral_attack_power():
    """"+140 Attack Power in Cat, Bear, and Dire Bear forms only." (Mace of
    Unending Life; Wowhead Forever 21407 and 234547 read 2026-11-01) is aura 99
    alone, so it was generic attack power, mirrored into ranged attack power,
    for every class: a warrior or hunter wielding High Warlord's Pig Sticker
    simmed +358 attack power. It is the engine's FeralAttackPower, which only
    Cat and Bear form turn into attack power."""
    gated = equip_bonuses(
        read_csv(FIXTURES / "ItemEffect.csv"),
        read_csv(FIXTURES / "ItemXItemEffect.csv"),
        effects(),
        {21407},
        feral_form_only={26153},
    )
    assert gated[21407].stats == {"feral_attack_power": 140.0}
    array = stat_array(gated[21407].stats)
    assert array[pb.Stat.Value("StatFeralAttackPower")] == 140.0
    assert array[pb.Stat.Value("StatRangedAttackPower")] == 0.0
    assert array[pb.Stat.Value("StatAttackPower")] == 0.0
