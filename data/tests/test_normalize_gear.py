from pathlib import Path

import pytest

from pipeline.csvio import read_csv
from pipeline.icons import PLACEHOLDER_ICON, icon_names
from pipeline.models import ItemSetBonus, ItemSetRecord
from pipeline.normalize import write_json, write_model
from pipeline.normalize.effects import EffectIndex
from pipeline.normalize.gear import (
    STAT_COLUMNS,
    ItemDataError,
    build_class_items,
    build_item_sets,
    is_junk_name,
    merge_sparse_set_members,
    resolve_item_values,
    resolve_required_level,
)
from pipeline.normalize.item_curves import load_item_curves
from pipeline.normalize.weapon_curves import load_weapon_curves
from pipeline.proficiency import WEAPON
from pipeline.spelltext import load_spell_text

HERE = Path(__file__).parent


def fixture_icons():
    return icon_names(read_csv(HERE / "fixtures/ManifestInterfaceData.csv"))


def fixture_curves():
    return load_item_curves(
        read_csv(HERE / "fixtures/ItemArmorTotal.csv"),
        read_csv(HERE / "fixtures/ItemArmorQuality.csv"),
        read_csv(HERE / "fixtures/ItemArmorShield.csv"),
        read_csv(HERE / "fixtures/ArmorLocation.csv"),
        read_csv(HERE / "fixtures/RandPropPoints.csv"),
    )


def build_all_1_60(curves=None):
    return build_class_items(
        read_csv(HERE / "fixtures/ItemSparse_1_60.csv"),
        read_csv(HERE / "fixtures/Item.csv"),
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.60.1.69893",
        curves,
    )


def fixture_weapon_curves():
    sim_fixtures = HERE / "fixtures" / "sim"
    return load_weapon_curves(
        read_csv(sim_fixtures / "ItemDamageOneHand.csv"),
        read_csv(sim_fixtures / "ItemDamageTwoHand.csv"),
        read_csv(sim_fixtures / "ItemDamageRanged.csv"),
        read_csv(sim_fixtures / "ItemDamageWand.csv"),
        read_csv(sim_fixtures / "ItemDamageThrown.csv"),
    )


def fixture_spell_text():
    return load_spell_text(
        read_csv(HERE / "fixtures/Spell.csv"),
        read_csv(HERE / "fixtures/SpellMisc.csv"),
        read_csv(HERE / "fixtures/SpellEffect.csv"),
        read_csv(HERE / "fixtures/SpellDuration.csv"),
    )


def build_all():
    return build_class_items(
        read_csv(HERE / "fixtures/ItemSparse.csv"),
        read_csv(HERE / "fixtures/Item.csv"),
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.0.0.1",
    )


def by_slug():
    return {record.class_slug: record for record in build_all()}


def test_build_class_items_prefers_wowhead_over_the_item_level_proxy():
    """Item 13315 "Testament of Hope" (item_level 61) states client
    RequiredLevel 0 -- `build_all()`'s own golden output resolves it to the
    item-level proxy, 56. Feeding `wowhead_required_levels` here proves the
    "wowhead" branch is wired through `build_class_items`, not only through
    `resolve_required_level` in isolation."""
    records = build_class_items(
        read_csv(HERE / "fixtures/ItemSparse.csv"),
        read_csv(HERE / "fixtures/Item.csv"),
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.0.0.1",
        wowhead_required_levels={13315: 42},
    )
    item = next(i for r in records for i in r.items if i.id == 13315)
    assert (item.required_level, item.required_level_source) == (42, "wowhead")


def test_warrior_items_match_golden(tmp_path: Path):
    out = tmp_path / "warrior.json"
    write_model(by_slug()["warrior"], out)
    assert out.read_text() == (HERE / "golden/items_warrior.json").read_text()


def test_slot_comes_from_inventory_type():
    items = {i.id: i for i in by_slug()["warrior"].items}
    assert items[16866].slot == "head"
    assert items[19325].slot == "finger"
    assert items[19019].slot == "main_hand"


def test_a_relic_slots_as_ranged_and_stays_class_restricted():
    """InventoryType 28 (INVTYPE_RELIC) was missing from
    SLOT_BY_INVENTORY_TYPE entirely, so every libram/idol/totem was
    silently dropped from every class's file -- not filtered by class,
    dropped before the class filter ever ran. A libram (AllowableClass 2
    = paladin only) must now appear for paladin, slotted "ranged", and
    not for warrior or mage -- built from rows kept local to this test so
    the shared ItemSparse.csv/Item.csv fixtures (and every golden output
    built from them) stay untouched."""
    sparse_rows = read_csv(HERE / "fixtures/ItemSparse.csv") + [
        {
            "ID": "22402",
            "Display_lang": "Libram of Grace",
            "OverallQualityID": "4",
            "ItemLevel": "78",
            "RequiredLevel": "60",
            "InventoryType": "28",
            "MaxCount": "1",
            "ItemSet": "0",
            "AllowableClass": "2",
            "Resistances_0": "0", "Resistances_1": "0", "Resistances_2": "0",
            "Resistances_3": "0", "Resistances_4": "0", "Resistances_5": "0", "Resistances_6": "0",
            "StatModifier_bonusStat_0": "7",
            "StatModifier_bonusStat_1": "-1",
            "StatModifier_bonusAmount_0": "12",
            "StatModifier_bonusAmount_1": "0",
            "ItemDelay": "0", "DmgVariance": "0", "MinDamage_0": "0", "MaxDamage_0": "0",
        }
    ]
    item_rows = read_csv(HERE / "fixtures/Item.csv") + [
        {"ID": "22402", "ClassID": "4", "SubclassID": "7", "IconFileDataID": "132759"}
    ]
    records = build_class_items(
        sparse_rows,
        item_rows,
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.0.0.1",
    )
    by_class = {record.class_slug: record for record in records}
    paladin_items = {i.id: i for i in by_class["paladin"].items}
    assert paladin_items[22402].slot == "ranged"
    warrior_ids = {i.id for i in by_class["warrior"].items}
    mage_ids = {i.id for i in by_class["mage"].items}
    assert 22402 not in warrior_ids
    assert 22402 not in mage_ids


def _zero_stat_relic_row(item_id: str, allowable_class: str, required_level: str = "50") -> dict:
    """An Era-shaped ItemSparse row with InventoryType 28 (relic) and no armour
    or stat value at all -- the shape of this build's 65 relics (idols/librams/
    totems), whose whole value is an on-equip spell effect (cast-speed/proc/
    dummy aura), not armour or a flat stat. Used by
    test_zero_stat_relics_are_exempt_... below to prove `_has_gear_value`'s
    relic exemption, independent of the already-stats-carrying libram fixture
    `test_a_relic_slots_as_ranged_and_stays_class_restricted` uses.
    """
    row = {
        "ID": item_id,
        "Display_lang": f"Effect-Only Relic {item_id}",
        "OverallQualityID": "3",
        "ItemLevel": "60",
        "RequiredLevel": required_level,
        "InventoryType": "28",
        "MaxCount": "1",
        "ItemSet": "0",
        "AllowableClass": allowable_class,
        "ItemDelay": "0",
        "DmgVariance": "0",
        "MinDamage_0": "0",
        "MaxDamage_0": "0",
    }
    for n in range(7):
        row[f"Resistances_{n}"] = "0"
    for n in STAT_COLUMNS:
        row[f"StatModifier_bonusStat_{n}"] = "-1"
        row[f"StatModifier_bonusAmount_{n}"] = "0"
    return row


def test_zero_stat_relics_are_exempt_from_the_gear_value_clause_but_a_plain_item_still_drops():
    """A relic (Item.ClassID 4/ARMOR, SubclassID 7 libram, 8 idol, 9 totem) that
    carries no armour and no stat must survive `_has_gear_value` the same way a
    damage-only weapon does (test_a_damage_only_weapon_survives_the_
    no_armour_no_stats_clause) -- its value is an on-equip spell effect this
    function has no way to see. A plain armour piece (SubclassID 0, misc) with
    the same all-zero shape is not a relic and must still be dropped: the
    exemption is relics and weapons only, exactly like
    test_a_stat_less_armour_piece_is_still_dropped proves for the non-relic
    case against the shared fixtures.
    """
    paladin_mask = 1 << (2 - 1)
    shaman_mask = 1 << (7 - 1)
    druid_mask = 1 << (11 - 1)
    class_rows = [
        {"ID": "1", "Name_lang": "Warrior", "Filename": "WARRIOR"},
        {"ID": "2", "Name_lang": "Paladin", "Filename": "PALADIN"},
        {"ID": "7", "Name_lang": "Shaman", "Filename": "SHAMAN"},
        {"ID": "11", "Name_lang": "Druid", "Filename": "DRUID"},
    ]
    sparse_rows = [
        _zero_stat_relic_row("30101", str(paladin_mask)),  # libram
        _zero_stat_relic_row("30102", str(druid_mask)),  # idol
        _zero_stat_relic_row("30103", str(shaman_mask)),  # totem
        {
            **_zero_stat_relic_row("30104", "-1"),
            "InventoryType": "5",  # a plain chest slot, not a relic
        },
    ]
    item_rows = [
        {"ID": "30101", "ClassID": "4", "SubclassID": "7", "IconFileDataID": "0"},  # libram
        {"ID": "30102", "ClassID": "4", "SubclassID": "8", "IconFileDataID": "0"},  # idol
        {"ID": "30103", "ClassID": "4", "SubclassID": "9", "IconFileDataID": "0"},  # totem
        {"ID": "30104", "ClassID": "4", "SubclassID": "0", "IconFileDataID": "0"},  # misc, no relic
    ]
    records = build_class_items(
        sparse_rows, item_rows, class_rows, fixture_icons(), "1.0.0.1"
    )
    by_class = {record.class_slug: record for record in records}

    paladin_ids = {i.id for i in by_class["paladin"].items}
    druid_ids = {i.id for i in by_class["druid"].items}
    shaman_ids = {i.id for i in by_class["shaman"].items}
    warrior_ids = {i.id for i in by_class["warrior"].items}

    assert 30101 in paladin_ids  # libram survives for paladin
    assert 30101 not in warrior_ids  # and only paladin
    assert 30102 in druid_ids  # idol survives for druid
    assert 30103 in shaman_ids  # totem survives for shaman

    libram = next(i for i in by_class["paladin"].items if i.id == 30101)
    assert libram.armor == 0
    assert libram.stats == {}
    assert libram.slot == "ranged"

    all_ids = {i.id for record in records for i in record.items}
    assert 30104 not in all_ids  # a plain zero-stat item is still dropped


def test_armour_and_resistances_come_from_the_resistance_columns():
    helm = {i.id: i for i in by_slug()["warrior"].items}[16866]
    assert helm.armor == 608
    assert helm.stats == {"stamina": 35, "strength": 15, "fire_res": 10}
    # A client-shaped row's whole value is the client's own -- stats_source is
    # only ever set for a wowhead-supplement row with no client counterpart
    # at all (pipeline.wowhead_items.to_gear_item; see test_wowhead_items.py's
    # test_gear_item_carries_weapon_damage_set_and_uniqueness for that side).
    assert helm.stats_source is None


def test_unique_is_max_count_one():
    items = {i.id: i for i in by_slug()["warrior"].items}
    assert items[19325].unique is True
    assert items[16866].unique is False


def test_set_id_is_none_when_the_item_is_not_in_a_set():
    items = {i.id: i for i in by_slug()["warrior"].items}
    assert items[16866].set_id == 209
    assert items[19325].set_id is None


def test_class_restriction_and_proficiency_are_both_applied():
    warrior = {i.id for i in by_slug()["warrior"].items}
    mage = {i.id for i in by_slug()["mage"].items}
    assert 16866 in warrior and 16866 not in mage  # plate: both filters exclude the mage
    assert 14152 in mage and 14152 not in warrior  # AllowableClass mask excludes the warrior
    assert 17066 in warrior and 17066 not in mage  # shield: proficiency excludes the mage
    assert 19019 in warrior and 19019 in mage  # one-hand sword: both classes can use it


def test_every_class_gets_a_record_even_when_the_list_is_short():
    assert sorted(record.class_slug for record in build_all()) == ["mage", "paladin", "warrior"]


def test_non_equipment_and_overlevelled_items_are_dropped():
    for record in build_all():
        ids = {i.id for i in record.items}
        assert 2589 not in ids  # InventoryType 0
        assert 12345 not in ids  # RequiredLevel 70


# --- resolve_required_level -----------------------------------------------


def test_resolve_required_level_uses_the_clients_own_nonzero_value():
    """Branch 1: a non-zero client RequiredLevel always wins, even when
    wowhead names a different level for the same id."""
    assert resolve_required_level(40, 45, 99) == (40, "client")


def test_resolve_required_level_falls_back_to_wowhead_when_the_client_is_zero():
    """Branch 2: the client states 0 (or has no row at all -- a
    wowhead-supplement item passes 0 here too) and wowhead names a real
    level for the same id."""
    assert resolve_required_level(0, 45, 55) == (55, "wowhead")


def test_resolve_required_level_falls_back_to_wowhead_with_no_client_row():
    """A wowhead-supplement item (no client row at all) is the same branch
    as a client row stating 0 -- `client_level` is 0 either way."""
    assert resolve_required_level(0, 12, 16) == (16, "wowhead")


def test_resolve_required_level_proxies_from_item_level_when_neither_resolves():
    """Branch 3: real gear (item_level > 1) neither the client nor wowhead
    resolved falls back to item_level - 5, the same formula
    sim/leveling.ItemLevelProxyRequiredLevel computes independently in Go."""
    assert resolve_required_level(0, 61, None) == (56, "item_level_proxy")
    assert resolve_required_level(0, 61, 0) == (56, "item_level_proxy")  # wowhead names 0 too


def test_resolve_required_level_proxy_is_floored_at_zero():
    assert resolve_required_level(0, 3, None) == (0, "item_level_proxy")


def test_resolve_required_level_proxy_is_capped_at_max_player_level():
    assert resolve_required_level(0, 100, None) == (60, "item_level_proxy")


def test_resolve_required_level_is_none_for_an_item_level_one_row():
    """Branch 4: item_level 1 (or anything with nothing to proxy from) --
    required_level 0 IS the right answer, not a gap."""
    assert resolve_required_level(0, 1, None) == (0, "none")
    assert resolve_required_level(0, 0, None) == (0, "none")


@pytest.mark.parametrize(
    "name",
    [
        "Gamemaster Hood",
        "GM Robe",
        "AHNQIRAJ TEST ITEM",
        "Cloaked Hood TEST",
        "Deprecated Old Belt",
        "Monster - Axe, 2H Arcanite Reaper",
        "(OLD)Heavy Throwing Axe",
        # Found leaking into items/ once the curve resolver gave them real stat
        # values (build 1.60.1.69893) -- "test"/"gm"/etc alone did not catch them.
        "Ring of Critical Testing",  # id 18968: "testing" is not a \btest\b match
        "Ring of Critical Testing 2",  # id 18970
        "Ring of Critical Testing 4",  # id 18982
        "QATest +1000 Spell Dmg Ring",  # id 24358: "qatest" has no space or "test\b"
        "QATest Darkmoon Faire Tickets",
        "UNUSED Electrified Mithril Gauntlets",  # id 213391
        "UNUSED - Cloak of Arcane Insulation",  # id 215112
        "UNUSED - Razor-Lined Shoulderpads",  # id 215113
        "Blessed Qiraji Naturalist Staff UNUSED",  # id 21276
        "Ahn'Qiraj Mace [PH]",  # id 21127; a whole unshipped tier set ("[PH] ...
        "Naxxramas Polearm [PH]",  # id 22817   Brilliant/Rising/Shining Dawn")
        "[PH] Brilliant Dawn Gauntlets",  # is also marked this way in raw ItemSparse
        "Placeholder",  # id 274027
        "[DNT] Crafted Tier Piece Placeholder",  # id 273878
        "Magic Knucklebone (DND)",
        "zzOLDCodex of Prayer of Fortitude",
        "ZZZZZ sword 2",  # classic-db QA rows 5031-5039
        "ZZZZZZZZ",
        "Fishing Pole (JEFFTEST)",  # classic-db row: \btest\b has no boundary here
        "JEFFTEST",  # same token, no parens: a whole ALL-CAPS word ending in "test"
    ],
)
def test_the_junk_name_matcher_catches_every_pattern_class(name: str):
    assert is_junk_name(name) is True


@pytest.mark.parametrize(
    "name",
    [
        "Testament of Hope",  # real uncommon off-hand; contains "Test"
        "Magma Forged Band",  # real rare ring; contains "gm"
        "Old Blunderbuss",  # real gun; "old" without the client's "(OLD)" marker
        "Grasp of the Old God",
        "Buru's Skull Fragment",
        "Contest Winner's Tabard",  # contains "test" mid-word, no boundary
        "The Greatest Race of Hunters",  # contains "test" mid-word ("Greatest")
        "Rexxar's Testament",  # "Testament" is not a \btest\b or \btesting\b match
        "Corrupt Tested Sample",  # "Tested" is not "testing"; no pattern matches it
        "Un'Goro Tested Sample",
        "Contest Winner's Tabard (Alliance)",  # parenthesised, but not ALL CAPS
        "Testament of Hope (Bound)",  # ditto: real name, ordinarily-cased parens
    ],
)
def test_the_junk_name_matcher_keeps_real_items_that_merely_contain_the_letters(name: str):
    assert is_junk_name(name) is False


@pytest.mark.parametrize(
    "name",
    [
        "Field Testing Kit",
        "Sealed Field Testing Kit",
        "Potion of Tradeskill Testing - Level 60",
    ],
)
def test_the_testing_pattern_has_a_known_false_positive_on_real_consumables(name: str):
    """These are real quest items, not QA junk -- but the "testing"/"qatest"
    alternatives added to catch "Ring of Critical Testing" and "QATest ..."
    (leaked into items/ once curve support gave build 1.60.1.69893's items real
    values; see JUNK_NAME_PATTERN) cannot tell a QA marker's "Testing" from
    ordinary English. Accepted rather than narrowed further: every name here is
    InventoryType 0 in the raw client data (not equippable gear), so
    build_class_items's own slot filter drops each one before is_junk_name is
    ever called on it -- the false positive here has no effect on emitted
    items/."""
    assert is_junk_name(name) is True


def test_only_uncommon_through_legendary_items_are_emitted():
    """Linen Belt is quality 1 and real armour, so only the quality clause drops it."""
    ids = {i.id for record in build_all() for i in record.items}
    assert 7026 not in ids
    assert {i.quality for record in build_all() for i in record.items} <= {2, 3, 4, 5}


def test_junk_named_rows_are_dropped_but_a_near_miss_name_is_kept():
    """Cloaked Hood TEST is uncommon plate-free armour with stats: only the name drops it."""
    ids = {i.id for record in build_all() for i in record.items}
    assert 19743 not in ids
    assert 13315 in ids  # Testament of Hope survives the "test" pattern


def test_a_damage_only_weapon_survives_the_no_armour_no_stats_clause():
    """Annihilator is a real one-hand axe carrying no armour and no stat: its whole
    value is its damage, which this pipeline does not emit yet. `Item.ClassID` 2
    exempts it from the clause, so it survives on quality and name alone. Bow of
    Searing Arrows is the same case in a second slot."""
    warrior = {i.id: i for i in by_slug()["warrior"].items}
    annihilator = warrior[12798]
    assert annihilator.armor == 0
    assert annihilator.stats == {}
    assert annihilator.slot == "main_hand"
    assert warrior[2825].slot == "ranged"


def test_a_holdable_off_hand_item_with_a_stated_item_delay_gets_no_weapon_damage():
    """Father Flame (13371) is a real item: InventoryType 23 HOLDABLE, Item.ClassID
    4 (armour, not a weapon) -- but its own ItemSparse row states ItemDelay 2000
    anyway. Before build_class_items gated weapon_fields on is_weapon_row
    (Item.ClassID 2 in a real weapon slot), that stray delay alone was read as a
    2-second swing speed and sent through the curve tables for a real dps: the
    leveling-bis picker then ranked it as a strong off-hand weapon and equipped
    it, and the engine's own simdb -- which correctly has no weapon damage for a
    non-weapon item -- spun the rotation loop forever on the resulting
    zero-speed swing. This is the regression test for that defect.
    """
    sparse_rows = read_csv(HERE / "fixtures/ItemSparse_1_60.csv")
    item_rows = read_csv(HERE / "fixtures/Item.csv")
    sparse_rows.append(
        {
            "ID": "13371",
            "Display_lang": "Father Flame",
            "OverallQualityID": "3",
            "ItemLevel": "60",
            "RequiredLevel": "55",
            "InventoryType": "23",
            "MaxCount": "0",
            "ItemSet": "0",
            "AllowableClass": "-1",
            "Resistances_0": "5",  # a literal armour amount, so it survives
            "ItemDelay": "2000",  # the stray delay the real item states
            "DmgVariance": "0",
        }
    )
    item_rows.append({"ID": "13371", "ClassID": "4", "SubclassID": "0", "IconFileDataID": "0"})
    records = build_class_items(
        sparse_rows,
        item_rows,
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.60.1.70009",
        fixture_curves(),
        weapon_curves=fixture_weapon_curves(),
    )
    father_flame = next(i for record in records for i in record.items if i.id == 13371)
    assert father_flame.slot == "off_hand"
    assert father_flame.armor == 5
    assert (father_flame.damage_min, father_flame.damage_max) == (0, 0)
    assert father_flame.speed == 0.0
    assert father_flame.dps == 0.0
    assert father_flame.two_hand is False


def test_a_stat_less_armour_piece_is_still_dropped():
    """The exemption is weapons only. Featureless Cloth Vest is a quality-2 cloth
    chest with no armour and no stat, so the planner has nothing to compare it on and
    the clause still drops it."""
    ids = {i.id for record in build_all() for i in record.items}
    assert 99002 not in ids


def _effect_only_trinket_row(item_id: str, name: str) -> dict:
    """An all-zero-stat ItemSparse row shaped like a real effect-bearing
    trinket -- Carrot on a Stick (11122) and Six Demon Bag (7734) both carry
    this exact shape on build 1.60.1.70009 (class_id 4/ARMOR, subclass_id 0
    Miscellaneous, InventoryType 12 trinket): no armour, no stat, their
    entire value is a use effect. See
    test_an_effect_only_trinket_with_no_stats_survives_the_gear_value_clause.
    """
    row = {
        "ID": item_id,
        "Display_lang": name,
        "OverallQualityID": "2",
        "ItemLevel": "50",
        "RequiredLevel": "40",
        "InventoryType": "12",
        "MaxCount": "1",
        "ItemSet": "0",
        "AllowableClass": "-1",
        "ItemDelay": "0",
        "DmgVariance": "0",
        "MinDamage_0": "0",
        "MaxDamage_0": "0",
    }
    for n in range(7):
        row[f"Resistances_{n}"] = "0"
    for n in STAT_COLUMNS:
        row[f"StatModifier_bonusStat_{n}"] = "-1"
        row[f"StatModifier_bonusAmount_{n}"] = "0"
    return row


def test_an_effect_only_trinket_with_no_stats_survives_the_gear_value_clause():
    """Carrot on a Stick (11122) and Six Demon Bag (7734) -- two of the 85 ids
    the full rebuild at commit a4194d05 dropped from every items/<class>.json
    (catalogue-completeness lane, 2026-09-29) -- carry no armour and no stat
    at all; their whole value is a use effect. `_has_gear_value`'s weapon and
    relic exemptions do not cover a trinket, so before the `effect_text`
    clause was added both were indistinguishable from a genuinely valueless
    row (test_a_stat_less_armour_piece_is_still_dropped's Featureless Cloth
    Vest) and were dropped. A third, otherwise-identical row with NO item
    effect at all proves the exemption is the effect, not merely being a
    trinket: it must still be dropped, same as before.
    """
    sparse_rows = [
        _effect_only_trinket_row("11122", "Carrot on a Stick"),
        _effect_only_trinket_row("7734", "Six Demon Bag"),
        _effect_only_trinket_row("30201", "Featureless Trinket"),
    ]
    item_rows = [
        {"ID": "11122", "ClassID": "4", "SubclassID": "0", "IconFileDataID": "0"},
        {"ID": "7734", "ClassID": "4", "SubclassID": "0", "IconFileDataID": "0"},
        {"ID": "30201", "ClassID": "4", "SubclassID": "0", "IconFileDataID": "0"},
    ]
    effects = EffectIndex(
        [
            {"ID": "500", "SpellID": "900", "TriggerType": "2"},
            {"ID": "501", "SpellID": "901", "TriggerType": "2"},
        ],
        [
            {"ItemID": "11122", "ItemEffectID": "500"},
            {"ItemID": "7734", "ItemEffectID": "501"},
        ],
        [],
        load_spell_text(
            [
                {"ID": "900", "Description_lang": "Use: Dismount and gain speed."},
                {"ID": "901", "Description_lang": "Use: Summon a random effect."},
            ],
            [],
            [],
            [],
        ),
    )
    records = build_class_items(
        sparse_rows,
        item_rows,
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.0.0.1",
        effects=effects,
    )
    items = {i.id: i for record in records for i in record.items}
    carrot = items[11122]
    assert carrot.armor == 0
    assert carrot.stats == {}
    assert carrot.effect_text == "Use: Dismount and gain speed."
    bag = items[7734]
    assert bag.armor == 0
    assert bag.stats == {}
    assert bag.effect_text == "Use: Summon a random effect."
    assert 30201 not in items  # no effect and no stats: still dropped


def test_only_weapons_may_be_emitted_with_neither_armour_nor_stats():
    weapon_ids = {
        int(row["ID"])
        for row in read_csv(HERE / "fixtures/Item.csv")
        if int(row["ClassID"]) == WEAPON
    }
    for record in build_all():
        for item in record.items:
            if item.id in weapon_ids:
                continue
            assert item.armor != 0 or any(item.stats.values()), item.id


def test_items_are_sorted_by_required_level_then_name():
    items = by_slug()["warrior"].items
    assert [(i.required_level, i.name) for i in items] == sorted(
        (i.required_level, i.name) for i in items
    )


def test_ranged_attack_power_is_kept_not_dropped():
    """ItemSparse stat 39 is ITEM_MOD_RANGED_ATTACK_POWER. On 1.60.1.70707,
    37 rows carry it (Core Marksman Rifle 18282, Rhok'delar 18713, the
    Dawnstalker set, the rank-14 bows and guns), and wowhead Forever states
    the same amounts as `rgdatkpwr`. It was mapped to None, so the planner
    and simdb.bin gave those items no ranged attack power (sim-audit round 4,
    physical H1)."""
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    rows[0]["StatModifier_bonusStat_0"] = "39"
    rows[0]["StatModifier_bonusAmount_0"] = "22"
    item_rows = read_csv(HERE / "fixtures/Item.csv")
    armor, stats = resolve_item_values(rows[0], item_rows[0], None)
    assert stats.get("ranged_attack_power") == 22


def test_an_unmapped_stat_id_is_an_error_not_a_guess():
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    rows[0]["StatModifier_bonusStat_0"] = "99"
    with pytest.raises(ItemDataError, match="99"):
        build_class_items(
            rows,
            read_csv(HERE / "fixtures/Item.csv"),
            read_csv(HERE / "fixtures/ChrClasses.csv"),
            fixture_icons(),
            "1.0.0.1",
        )


def test_an_equip_percentage_never_meets_an_itemsparse_rating():
    """A rating-family stat (hit here) ItemSparse's own columns already state
    as a combat-rating point count must never be silently summed with an
    on-equip spell's flat percentage for the same key -- they are different
    units (see data/README.md, "Hit, crit, dodge, parry and block as
    percentages", and pipeline/normalize/gear.py's `_merge_effect_stats`).
    """
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    rows[0]["StatModifier_bonusStat_0"] = "31"  # ITEM_MOD_HIT_RATING
    rows[0]["StatModifier_bonusAmount_0"] = "20"
    item_id = int(rows[0]["ID"])
    effects = EffectIndex(
        [{"ParentItemID": str(item_id), "SpellID": "900", "TriggerType": "1"}],
        [],
        [
            {
                "SpellID": "900",
                "Effect": "6",
                "EffectAura": "54",  # SPELL_AURA_MOD_ATTACKER_SPELL_AND_WEAPON_HIT_CHANCE
                "EffectBasePointsF": "5",
                "EffectMiscValue_0": "0",
            }
        ],
        load_spell_text([], [], [], []),
    )
    with pytest.raises(ItemDataError, match="hit"):
        build_class_items(
            rows,
            read_csv(HERE / "fixtures/Item.csv"),
            read_csv(HERE / "fixtures/ChrClasses.csv"),
            fixture_icons(),
            "1.0.0.1",
            effects=effects,
        )


def test_a_row_truncated_inside_the_stat_block_is_an_error_not_partial_stats():
    """csv.DictReader pads a short row with None, so the key is there but the value is not."""
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    rows[0]["StatModifier_bonusStat_1"] = None  # type: ignore[assignment]
    with pytest.raises(ItemDataError, match="StatModifier_bonusStat_1"):
        build_class_items(
            rows,
            read_csv(HERE / "fixtures/Item.csv"),
            read_csv(HERE / "fixtures/ChrClasses.csv"),
            fixture_icons(),
            "1.0.0.1",
        )


def test_a_missing_bonus_amount_column_reads_as_no_data_for_that_stat():
    """The 1.60 client (Forever beta) has no StatModifier_bonusAmount_* columns at all:
    a stat type with no paired amount column is a build whose schema states nothing
    about the amount, not a malformed row, so it must not raise. See
    test_a_1_60_shaped_armour_item_has_no_armour_or_stats for the whole-build shape;
    this covers just the one column going missing."""
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    del rows[0]["StatModifier_bonusAmount_0"]  # the pair for StatModifier_bonusStat_0
    records = build_class_items(
        rows,
        read_csv(HERE / "fixtures/Item.csv"),
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.0.0.1",
    )
    helm = {i.id: i for i in {r.class_slug: r for r in records}["warrior"].items}[16866]
    # StatModifier_bonusStat_0 was stamina (see the golden fixture); with no amount
    # column for it, stamina is silently absent rather than raising, while the other
    # stat pair and the resistance columns -- untouched -- still come through.
    assert helm.stats == {"strength": 15, "fire_res": 10}
    assert helm.armor == 608


def test_a_1_60_shaped_armour_item_has_no_armour_or_stats_when_no_curves_are_given():
    """The 1.60 client's ItemSparse carries no Resistances_* or
    StatModifier_bonusAmount_* columns at all -- armour and stat amounts are computed
    from curve tables (RandPropPoints, ItemArmorTotal, ItemArmorQuality, ItemArmorShield,
    ArmorLocation) instead. Without those tables (curves=None, the default -- a future
    product whose fetch could not supply them, see pipeline.wago.OPTIONAL_TABLES), the
    client states nothing usable in a column for them: an armour piece has no armour and
    no stats to report and is dropped, exactly like a stat-less armour piece on the old
    schema (test_a_stat_less_armour_piece_is_still_dropped); a weapon is exempt from
    that clause and still survives on quality and name alone. See
    test_curve_tables_resolve_armour_and_stats_for_every_armour_type below for the same
    build with curves supplied."""
    items = {i.id: i for r in build_all_1_60() for i in r.items}
    assert 16866 not in items  # armour with nothing to compare it on: dropped
    annihilator = items[12798]
    assert annihilator.armor == 0
    assert annihilator.stats == {}


def test_curve_tables_resolve_armour_for_every_armour_type_and_a_shield():
    """armour = ItemArmorTotal[ilvl][type] * ItemArmorQuality[ilvl][quality] *
    ArmorLocation[slot][type] (ItemArmorShield[ilvl][quality] for a shield, no
    location term). Every number here is the real 1.60.1.69893 curve tables' own
    value at item level 40/66 -- see data/README.md for how they were pulled and
    cross-checked against 2,830 items unchanged from builds/1.15.9.69722. The plate
    helm (16866) is the same item id: 608 armour is the *literal* Resistances_0
    Era emits for it too, confirming the curve formula reproduces it exactly."""
    items = {i.id: i for r in build_all_1_60(fixture_curves()) for i in r.items}
    assert items[16866].armor == 608  # plate, ilvl66, epic, head
    assert items[30001].armor == 58  # cloth, ilvl40, rare, robe (scored as chest)
    assert items[30002].armor == 121  # leather, ilvl40, rare, chest
    assert items[30003].armor == 254  # mail, ilvl40, rare, chest
    assert items[30005].armor == 1078  # shield, ilvl40, rare -- ItemArmorShield only


def test_curve_tables_resolve_a_primary_and_a_secondary_stat():
    """amount = RandPropPoints[ilvl][quality][slot group] * StatPercentEditor / 10000.
    The helm's stats also come from the curve now: budget 47 (Epic, ilvl66, head's
    group 0) at editor 7440/3200 rounds to 35 stamina and 15 strength -- matching
    Era's own literal 35/15 for the same item id exactly. The ring carries one of
    each kind of stat the planner tracks: a primary (strength) and what the game
    calls a secondary (crit)."""
    items = {i.id: i for r in build_all_1_60(fixture_curves()) for i in r.items}
    assert items[16866].stats == {"stamina": 35, "strength": 15}
    assert items[30006].stats == {"strength": 8, "crit": 5}
    assert items[30006].armor == 0  # misc subclass (rings): no armour curve applies


def test_a_curve_stat_exactly_half_way_rounds_up():
    """The client rounds a curve stat half up, floor(x + 0.5), as SimulationCraft's
    scaled_stat does (util::round) and as Wowhead Forever shows on every one of
    the 32 exact halves among 1.60.1.70707's client items: Theramore Gauntlets
    271941 is 30 * 7500 / 10000 = 22.5 Strength and reads "+23 Strength".
    Python's round() is banker's rounding and gave 22. The helm's budget is 47;
    an editor of 15000 makes 70.5 stamina, whose even floor exposes the
    difference."""
    rows = read_csv(HERE / "fixtures/ItemSparse_1_60.csv")
    row = next(r for r in rows if r["ID"] == "16866")  # Helm of Might, stamina in slot 0
    row["StatPercentEditor_0"] = "15000"
    items = {
        i.id: i
        for r in build_class_items(
            rows,
            read_csv(HERE / "fixtures/Item.csv"),
            read_csv(HERE / "fixtures/ChrClasses.csv"),
            fixture_icons(),
            "1.60.1.69893",
            fixture_curves(),
        )
        for i in r.items
    }
    assert items[16866].stats["stamina"] == 71


def test_an_era_shaped_row_still_uses_the_literal_path_even_when_curves_are_given():
    """Curves are only a fallback for a row with no literal columns: passing them
    alongside an Era-shaped fixture must not change Era's own golden output."""
    records = build_class_items(
        read_csv(HERE / "fixtures/ItemSparse.csv"),
        read_csv(HERE / "fixtures/Item.csv"),
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.0.0.1",
        fixture_curves(),
    )
    helm = {i.id: i for i in {r.class_slug: r for r in records}["warrior"].items}[16866]
    assert helm.armor == 608
    assert helm.stats == {"stamina": 35, "strength": 15, "fire_res": 10}


def test_curves_whose_own_tables_are_incomplete_resolve_nothing():
    """An ItemCurves loaded from a build that 404s some but not all of the five
    curve tables (OPTIONAL_TABLES) is not `available`; a 1.60-shaped row then
    gets no armour and no stats, the same honest gap as curves=None -- resolving
    armour from some tables and stats from none (or vice versa) would be a guess,
    not data."""
    incomplete = load_item_curves(
        read_csv(HERE / "fixtures/ItemArmorTotal.csv"),
        [],  # ItemArmorQuality 404'd for this hypothetical product
        read_csv(HERE / "fixtures/ItemArmorShield.csv"),
        read_csv(HERE / "fixtures/ArmorLocation.csv"),
        read_csv(HERE / "fixtures/RandPropPoints.csv"),
    )
    assert incomplete.available is False
    items = {i.id: i for r in build_all_1_60(incomplete) for i in r.items}
    assert 16866 not in items
    assert 30001 not in items


def test_a_stat_over_the_level_60_sanity_cap_is_an_error_not_a_guess():
    """A backstop behind JUNK_NAME_PATTERN, on the literal-amount path: three
    QA rows (Ring of Critical Testing x2, QATest +1000 Spell Dmg Ring) leaked
    into items/ with a 700-1000 stat once the curve resolver gave 1.60's items
    real values, because none of their names matched JUNK_NAME_PATTERN at the
    time. This asserts the cap independently of any name, on Era's literal path,
    so the next unnamed leak fails normalize instead of shipping a number no
    real level-60 item has (the highest real one in build 1.60.1.69893 is 46)."""
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    row = next(r for r in rows if r["ID"] == "19325")  # Don Julio's Band: stat0 stamina
    row["ItemLevel"] = "60"
    row["StatModifier_bonusAmount_0"] = "999"
    with pytest.raises(ItemDataError, match="999 stamina"):
        build_class_items(
            rows,
            read_csv(HERE / "fixtures/Item.csv"),
            read_csv(HERE / "fixtures/ChrClasses.csv"),
            fixture_icons(),
            "1.0.0.1",
        )


def test_armour_over_the_level_60_sanity_cap_is_an_error_not_a_guess():
    """Same backstop, for armour (the highest real value in build 1.60.1.69893
    is 1,833)."""
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    row = next(r for r in rows if r["ID"] == "16866")  # Helm of Might
    row["ItemLevel"] = "60"
    row["Resistances_0"] = "9999"
    with pytest.raises(ItemDataError, match="9999 armour"):
        build_class_items(
            rows,
            read_csv(HERE / "fixtures/Item.csv"),
            read_csv(HERE / "fixtures/ChrClasses.csv"),
            fixture_icons(),
            "1.0.0.1",
        )


def test_the_level_60_armour_cap_admits_the_real_item_that_motivated_raising_it():
    """MAX_LEVEL_60_ARMOR was raised from 2,000 to 2,100 (gear.py) because Era's
    own ItemSparse carries item 13375, "Crest of Retribution" -- a real rare
    shield, RequiredLevel 55, quality 3, with 2,057 armour -- which the old cap
    rejected. Pinned here at 2,057 so the next tuning pass can't silently
    re-break Era without a test noticing (see test_normalize_gear.py's other
    cap test for the "still rejects nonsense" side of this).

    Reuses fixtures/ItemSparse.csv's own 16866 row (present in both fixture
    CSVs already) rather than adding item 13375 to the shared fixture files:
    those are read by several other tests' golden-output comparisons, and a
    third fixture item would need every one of those goldens updated for a
    change that has nothing to do with them.
    """
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    row = next(r for r in rows if r["ID"] == "16866")  # Helm of Might, AllowableClass warrior
    row["ItemLevel"] = "60"
    row["RequiredLevel"] = "55"
    row["OverallQualityID"] = "3"
    row["Resistances_0"] = "2057"
    records = build_class_items(
        rows,
        read_csv(HERE / "fixtures/Item.csv"),
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.0.0.1",
    )
    (warrior,) = (r for r in records if r.class_slug == "warrior")
    (item,) = (i for i in warrior.items if i.id == 16866)
    assert item.armor == 2057


def test_the_level_60_armour_cap_admits_the_immovable_object():
    """MAX_LEVEL_60_ARMOR was raised from 2,100 to 2,400 for build 1.60.1.70425
    (2026-10-16): Forever moved item 19321, "The Immovable Object" -- a real epic
    shield with 2,291 armour -- from item level 65 to 60, where the cap applies,
    and the first automated fetch of that build stopped on it. Pinned at 2,291
    the same way the Crest of Retribution case above is pinned at 2,057."""
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    row = next(r for r in rows if r["ID"] == "16866")  # Helm of Might, AllowableClass warrior
    row["ItemLevel"] = "60"
    row["RequiredLevel"] = "60"
    row["OverallQualityID"] = "4"
    row["Resistances_0"] = "2291"
    records = build_class_items(
        rows,
        read_csv(HERE / "fixtures/Item.csv"),
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.0.0.1",
    )
    (warrior,) = (r for r in records if r.class_slug == "warrior")
    (item,) = (i for i in warrior.items if i.id == 16866)
    assert item.armor == 2291


def test_the_sanity_cap_also_guards_the_curve_resolved_path():
    """The same guard applies whether armour/stats came from a literal column or
    from item_curves.py's formula: a malformed StatPercentEditor on a 1.60-shaped
    row is caught the same way."""
    rows = read_csv(HERE / "fixtures/ItemSparse_1_60.csv")
    row = next(r for r in rows if r["ID"] == "16866")  # Helm of Might
    row["ItemLevel"] = "60"  # RandPropPoints fixture clamps to its ilvl-40 row
    row["StatPercentEditor_0"] = "200000"  # an absurd 2000%, not a real percent
    with pytest.raises(ItemDataError, match="stamina"):
        build_class_items(
            rows,
            read_csv(HERE / "fixtures/Item.csv"),
            read_csv(HERE / "fixtures/ChrClasses.csv"),
            fixture_icons(),
            "1.60.1.69893",
            fixture_curves(),
        )


def test_an_item_missing_from_the_item_table_is_skipped_with_a_warning(caplog):
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    item_rows = [r for r in read_csv(HERE / "fixtures/Item.csv") if r["ID"] != "16866"]
    with caplog.at_level("WARNING"):
        records = build_class_items(
            rows,
            item_rows,
            read_csv(HERE / "fixtures/ChrClasses.csv"),
            fixture_icons(),
            "1.0.0.1",
        )
    assert 16866 not in {i.id for r in records for i in r.items}
    assert any("16866" in record.getMessage() for record in caplog.records)


def test_a_set_bonus_with_no_spell_text_is_emitted_but_warned_about(caplog):
    spell_rows = [{"ItemSetID": "209", "SpellID": "99999", "Threshold": "8"}]
    with caplog.at_level("WARNING"):
        records = build_item_sets(
            read_csv(HERE / "fixtures/ItemSet.csv"), spell_rows, fixture_spell_text()
        )
    assert records[0].bonuses == [ItemSetBonus(pieces=8, description="")]
    messages = [record.getMessage() for record in caplog.records]
    assert any("209" in m and "99999" in m for m in messages)


def test_sets_match_golden(tmp_path: Path):
    records = build_item_sets(
        read_csv(HERE / "fixtures/ItemSet.csv"),
        read_csv(HERE / "fixtures/ItemSetSpell.csv"),
        fixture_spell_text(),
    )
    out = tmp_path / "sets.json"
    write_json(records, out)
    assert out.read_text() == (HERE / "golden/sets.json").read_text()


def test_an_item_whose_sparse_row_names_a_set_joins_its_item_ids():
    # 1.60's ItemSet row 1676 (Darkmantle Armor) lists 226845-226852, while
    # the pieces players wear, 226825-226832, name 1676 only in ItemSparse.
    sparse = [
        {"ID": "226829", "ItemSet": "1676"},
        {"ID": "226825", "ItemSet": "1676"},
        {"ID": "15056", "ItemSet": "142"},
        {"ID": "99", "ItemSet": "0"},
        {"ID": "98", "ItemSet": "4242"},
    ]
    records = merge_sparse_set_members(
        [
            ItemSetRecord(id=1676, name="Darkmantle Armor", item_ids=[226845, 226846], bonuses=[]),
            ItemSetRecord(id=142, name="Stormshroud Armor", item_ids=[15056, 15057], bonuses=[]),
        ],
        sparse,
    )
    assert [r.item_ids for r in records] == [[226825, 226829, 226845, 226846], [15056, 15057]]


def test_set_bonuses_are_sorted_by_piece_count_with_resolved_text():
    records = build_item_sets(
        read_csv(HERE / "fixtures/ItemSet.csv"),
        read_csv(HERE / "fixtures/ItemSetSpell.csv"),
        fixture_spell_text(),
    )
    assert records[0].item_ids == [16866, 16867]
    assert [(b.pieces, b.description) for b in records[0].bonuses] == [
        (3, "Increases the block value of your shield by 31."),
        (5, "Gives you a $h% chance to generate an additional Rage point."),
    ]


def _item_rows_with_icon(item_id: str, icon_file_data_id: str) -> list[dict[str, str]]:
    """The fixture Item rows with one row's IconFileDataID overridden in memory."""
    rows = read_csv(HERE / "fixtures/Item.csv")
    for row in rows:
        if row["ID"] == item_id:
            row["IconFileDataID"] = icon_file_data_id
    return rows


def test_an_item_the_client_has_no_icon_for_falls_back_to_the_placeholder(caplog):
    """IconFileDataID 0 means the client itself has no art; "" would 404 as icons/.webp."""
    with caplog.at_level("WARNING"):
        records = build_class_items(
            read_csv(HERE / "fixtures/ItemSparse.csv"),
            _item_rows_with_icon("16866", "0"),
            read_csv(HERE / "fixtures/ChrClasses.csv"),
            fixture_icons(),
            "1.0.0.1",
        )
    helm = {i.id: i for r in records for i in r.items}[16866]
    assert helm.icon == PLACEHOLDER_ICON
    assert helm.icon != ""
    messages = [record.getMessage() for record in caplog.records]
    assert any("16866" in m and "Helm of Might" in m for m in messages)


def test_a_nonzero_icon_id_that_names_no_file_also_falls_back(caplog):
    """Same branch: the client gave an id, but nothing in the manifest resolves it."""
    with caplog.at_level("WARNING"):
        records = build_class_items(
            read_csv(HERE / "fixtures/ItemSparse.csv"),
            _item_rows_with_icon("16866", "99999999"),
            read_csv(HERE / "fixtures/ChrClasses.csv"),
            fixture_icons(),
            "1.0.0.1",
        )
    helm = {i.id: i for r in records for i in r.items}[16866]
    assert helm.icon == PLACEHOLDER_ICON
    assert any("99999999" in record.getMessage() for record in caplog.records)


def test_an_item_with_no_client_icon_falls_back_to_the_wowhead_planner_icon():
    """16866 (Helm of Might) has no display icon in the client at all here
    (IconFileDataID 0) -- the same shape as the 771 real items on build
    1.60.1.70009 that have no icon of their own, mostly Forever-new hotfix
    items (night-icons finding, 2026-09-29). The wowhead gear-planner
    payload's own `icon` still resolves it, and wins over the placeholder
    with no fork override at all."""
    records = build_class_items(
        read_csv(HERE / "fixtures/ItemSparse.csv"),
        _item_rows_with_icon("16866", "0"),
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.0.0.1",
        wowhead_icons={16866: "inv_helmet_23"},
    )
    helm = {i.id: i for r in records for i in r.items}[16866]
    assert helm.icon == "inv_helmet_23"
    assert helm.icon_source == "wowhead"


def test_the_fork_db_icon_is_tried_before_the_wowhead_planner_icon():
    """Priority order: the engine fork's own assets/database/db.json icon
    wins over wowhead's when both name one for the same placeholder item."""
    records = build_class_items(
        read_csv(HERE / "fixtures/ItemSparse.csv"),
        _item_rows_with_icon("16866", "0"),
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.0.0.1",
        fork_icons={16866: "inv_helmet_fork"},
        wowhead_icons={16866: "inv_helmet_wowhead"},
    )
    helm = {i.id: i for r in records for i in r.items}[16866]
    assert helm.icon == "inv_helmet_fork"
    assert helm.icon_source == "fork"


def test_icon_source_is_client_when_the_client_states_a_real_icon():
    records = build_all()
    helm = {i.id: i for r in records for i in r.items}[16866]
    assert helm.icon_source == "client"


def test_an_item_neither_fallback_names_still_gets_the_placeholder():
    records = build_class_items(
        read_csv(HERE / "fixtures/ItemSparse.csv"),
        _item_rows_with_icon("16866", "0"),
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.0.0.1",
        fork_icons={99999: "inv_helmet_other"},
        wowhead_icons={99999: "inv_helmet_other"},
    )
    helm = {i.id: i for r in records for i in r.items}[16866]
    assert helm.icon == PLACEHOLDER_ICON


def test_every_emitted_item_icon_is_a_usable_file_name():
    """No item may carry an empty icon: the site builds icons/<icon>.webp from it."""
    assert all(i.icon for record in build_all() for i in record.items)


# --- weapon_type: contract 4 (classicdb-fidelity lane, 2026-09-30) ----------


def test_weapon_type_for_maps_every_ranged_and_melee_subclass():
    from pipeline.normalize.gear import RANGED_WEAPON_TYPES, weapon_type_for

    # Ranged: bow (15), thrown (25), ranged-right/wand-gun-crossbow (26).
    assert weapon_type_for(WEAPON, 2, 15) == "bow"
    assert weapon_type_for(WEAPON, 16, 25) == "thrown"
    assert weapon_type_for(WEAPON, 3, 26) == "gun"
    assert weapon_type_for(WEAPON, 18, 26) == "crossbow"
    assert weapon_type_for(WEAPON, 19, 26) == "wand"
    assert RANGED_WEAPON_TYPES == {"wand", "bow", "gun", "crossbow", "thrown"}
    # Melee: one/two-hand pairs collapse to one type (main-hand 13, two-hand 17).
    assert weapon_type_for(WEAPON, 0, 13) == weapon_type_for(WEAPON, 1, 17) == "axe"
    assert weapon_type_for(WEAPON, 4, 13) == weapon_type_for(WEAPON, 5, 17) == "mace"
    assert weapon_type_for(WEAPON, 7, 13) == weapon_type_for(WEAPON, 8, 17) == "sword"
    assert weapon_type_for(WEAPON, 6, 17) == "polearm"
    assert weapon_type_for(WEAPON, 10, 17) == "staff"
    assert weapon_type_for(WEAPON, 13, 13) == "fist"
    assert weapon_type_for(WEAPON, 15, 13) == "dagger"
    # Not a weapon row at all: None regardless of subclass.
    assert weapon_type_for(4, 19, 26) is None  # armour, not a weapon
    assert weapon_type_for(WEAPON, 19, 23) is None  # HOLDABLE off-hand, not a weapon slot


def test_every_ranged_row_carries_one_of_the_five_ranged_types():
    from pipeline.normalize.gear import RANGED_WEAPON_TYPES

    ranged = [i for record in build_all() for i in record.items if i.slot == "ranged"]
    assert ranged, "fixture has no ranged rows to check"
    assert all(i.weapon_type in RANGED_WEAPON_TYPES for i in ranged)


def test_every_main_or_off_hand_weapon_carries_a_melee_type():
    """A weapon is identified by its own nonzero `speed` (`NOT_A_WEAPON`'s own
    doc: only a real weapon row ever gets one) -- a non-weapon main_hand/
    off_hand item (a shield, a tome) is exempt, matching `weapon_type_for`'s
    own None-for-non-weapons contract."""
    melee_types = {"axe", "mace", "polearm", "sword", "staff", "fist", "dagger"}
    weapons = [
        i
        for record in build_all()
        for i in record.items
        if i.slot in ("main_hand", "off_hand") and i.speed > 0
    ]
    assert weapons, "fixture has no main/off-hand weapon rows to check"
    assert all(i.weapon_type in melee_types for i in weapons)


def build_with_sparse(rows: list[dict[str, str]]):
    return build_class_items(
        rows,
        read_csv(HERE / "fixtures/Item.csv"),
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.0.0.1",
    )


def sparse_rows_with(column: str, value: str | None) -> list[dict[str, str]]:
    """The fixture ItemSparse rows with one column of the Helm of Might row overridden."""
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    for row in rows:
        if row["ID"] == "16866":
            row[column] = value  # type: ignore[assignment]
    return rows


@pytest.mark.parametrize(
    "column",
    [
        "Display_lang",
        "InventoryType",
        "RequiredLevel",
        "OverallQualityID",
        "ItemLevel",
        "MaxCount",
        "ItemSet",
        "AllowableClass",
        "Resistances_0",
        "Resistances_4",
    ],
)
def test_a_row_truncated_in_any_read_column_is_an_item_data_error(column: str):
    """Every column this module reads goes through _column, so an unreadable row is the
    single-valued ItemDataError the orchestrator catches, never a KeyError or TypeError
    that takes the whole run down with it."""
    with pytest.raises(ItemDataError, match=column):
        build_with_sparse(sparse_rows_with(column, None))


def test_a_non_numeric_value_in_a_numeric_column_is_an_item_data_error():
    with pytest.raises(ItemDataError, match="ItemLevel"):
        build_with_sparse(sparse_rows_with("ItemLevel", "sixty-six"))


def test_a_malformed_item_table_row_is_an_item_data_error_too():
    """The Item side of the join is read the same way as the ItemSparse side."""
    item_rows = read_csv(HERE / "fixtures/Item.csv")
    for row in item_rows:
        if row["ID"] == "16866":
            row["SubclassID"] = None  # type: ignore[assignment]
    with pytest.raises(ItemDataError, match="SubclassID"):
        build_class_items(
            read_csv(HERE / "fixtures/ItemSparse.csv"),
            item_rows,
            read_csv(HERE / "fixtures/ChrClasses.csv"),
            fixture_icons(),
            "1.0.0.1",
        )


def test_either_base_points_column_lands_on_the_same_number():
    # Classic Era exports EffectBasePoints as an integer; the 1.60 (Forever beta) client
    # exports EffectBasePointsF as a float. Both must land on the same whole number.
    #
    # Renamed from test_effect_base_points_read_the_float_column_when_the_build_has_it:
    # that name asserted the opposite of what _base_points actually does (it prefers
    # the INT column, per the bug described in its docstring -- reading the float
    # column whenever it merely existed silently zeroed every Era description, since
    # Era's own EffectBasePointsF is unused "0" padding). The two fixture rows below
    # are still mutually exclusive (each carries only one of the two columns), so this
    # test alone cannot tell the two orderings apart; see
    # test_the_int_column_wins_when_both_are_populated and
    # test_the_float_column_is_used_when_only_it_is_populated below for that.
    spell = [
        {
            "ID": "10",
            "NameSubtext_lang": "",
            "Description_lang": "$s1 dmg",
            "AuraDescription_lang": "",
        }
    ]
    misc = [
        {"SpellID": "10", "DurationIndex": "0", "SpellIconFileDataID": "0", "DifficultyID": "0"}
    ]
    era = [
        {
            "SpellID": "10",
            "EffectIndex": "0",
            "EffectBasePoints": "41",
            "EffectDieSides": "1",
            "EffectAuraPeriod": "0",
            "DifficultyID": "0",
        }
    ]
    beta = [
        {
            "SpellID": "10",
            "EffectIndex": "0",
            "EffectBasePointsF": "41.0",
            "EffectDieSides": "1",
            "EffectAuraPeriod": "0",
            "DifficultyID": "0",
        }
    ]
    assert load_spell_text(spell, misc, era, []).describe(10) == load_spell_text(
        spell, misc, beta, []
    ).describe(10)


def _effect_row(**overrides) -> dict:
    # EffectDieSides 0: _bounds() adds it to base_points, so a nonzero value
    # would shift the rendered number away from what these tests assert.
    row = {
        "SpellID": "10",
        "EffectIndex": "0",
        "EffectDieSides": "0",
        "EffectAuraPeriod": "0",
        "DifficultyID": "0",
    }
    row.update(overrides)
    return row


def _spell_and_misc() -> tuple[list[dict], list[dict]]:
    spell = [
        {
            "ID": "10",
            "NameSubtext_lang": "",
            "Description_lang": "$s1 dmg",
            "AuraDescription_lang": "",
        }
    ]
    misc = [
        {"SpellID": "10", "DurationIndex": "0", "SpellIconFileDataID": "0", "DifficultyID": "0"}
    ]
    return spell, misc


def test_the_int_column_wins_when_both_are_populated():
    """A build shaped like neither Era nor beta -- both EffectBasePoints and
    EffectBasePointsF populated and agreeing -- reads the int column, matching
    Era's own rule and item_curves.py's sibling _budget fallback."""
    spell, misc = _spell_and_misc()
    row = _effect_row(EffectBasePoints="41", EffectBasePointsF="41.0")
    assert load_spell_text(spell, misc, [row], []).describe(10) == "41 dmg"


def test_the_float_column_is_used_when_only_it_is_populated():
    spell, misc = _spell_and_misc()
    row = _effect_row(EffectBasePoints="", EffectBasePointsF="41.0")
    assert load_spell_text(spell, misc, [row], []).describe(10) == "41 dmg"


def test_base_points_columns_that_disagree_prefer_the_integer_column(caplog):
    """wago.tools' fresh 1.60.1.70009 export populates both columns on some rows
    with different numbers (spell 370100 Illusionary Rot: 1 vs 4, where wowhead's
    live-client value is the integer column's 2%). The integer column wins and
    the row is logged so the run's count of such rows is visible."""
    spell, misc = _spell_and_misc()
    row = _effect_row(EffectBasePoints="41", EffectBasePointsF="99.0")
    with caplog.at_level("WARNING", logger="pipeline.spelltext"):
        text = load_spell_text(spell, misc, [row], [])
    assert text.describe(10) == "41 dmg"
    assert any("disagree" in record.message for record in caplog.records)


def test_a_literal_zero_float_column_is_eras_padding_not_a_disagreement():
    """Era's own EffectBasePointsF is never truly empty -- the client exports the
    literal string "0" as unused padding on every single Era row, not "". A real,
    nonzero EffectBasePoints alongside that "0" padding is not a disagreement (see
    spell 543 effect 0 in build 1.15.9.69722's own SpellEffect export, which is
    exactly this shape and must not raise)."""
    spell, misc = _spell_and_misc()
    row = _effect_row(EffectBasePoints="165", EffectBasePointsF="0")
    assert load_spell_text(spell, misc, [row], []).describe(10) == "165 dmg"


def _single_aura_effects(item_id: int, aura: int, points: str) -> EffectIndex:
    return EffectIndex(
        [{"ParentItemID": str(item_id), "SpellID": "900", "TriggerType": "1"}],
        [],
        [
            {
                "SpellID": "900",
                "Effect": "6",
                "EffectAura": str(aura),
                "EffectBasePointsF": points,
                "EffectMiscValue_0": "0",
            }
        ],
        load_spell_text([], [], [], []),
    )


def _first_fixture_item(rows, effects):
    items = build_class_items(
        rows,
        read_csv(HERE / "fixtures/Item.csv"),
        read_csv(HERE / "fixtures/ChrClasses.csv"),
        fixture_icons(),
        "1.0.0.1",
        effects=effects,
    )
    item_id = int(rows[0]["ID"])
    return next(i for record in items for i in record.items if i.id == item_id)


def test_percent_stats_is_empty_for_an_itemsparse_rating():
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    rows[0]["StatModifier_bonusStat_0"] = "31"  # ITEM_MOD_HIT_RATING
    rows[0]["StatModifier_bonusAmount_0"] = "20"
    item = _first_fixture_item(rows, None)
    assert item.stats["hit"] == 20
    assert item.percent_stats == {}


def test_an_itemsparse_expertise_rating_reaches_the_items_json():
    """ITEM_MOD_EXPERTISE_RATING (37): Waywatcher Gauntlets 240081 carry 20, "Reduces
    chance to be Dodged or Parried by 2.0%" on Wowhead Forever. The planner's row keeps
    it as rating points, like hit and crit, so the tooltip, filters and the BiS ranker
    see the stat simdb.bin already gives the engine (sim audit round 16)."""
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    rows[0]["StatModifier_bonusStat_0"] = "37"
    rows[0]["StatModifier_bonusAmount_0"] = "20"
    item = _first_fixture_item(rows, None)
    assert item.stats["expertise"] == 20
    assert item.percent_stats == {}


def test_percent_stats_names_an_on_equip_aura_hit_as_a_literal_percent():
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    item_id = int(rows[0]["ID"])
    item = _first_fixture_item(rows, _single_aura_effects(item_id, 54, "5"))
    assert item.stats["hit"] == 5
    assert item.percent_stats == {"hit": 5}


def _shield_row(modifier_id: int, amount: int) -> dict[str, str]:
    return {
        "ID": "1",
        "InventoryType": "14",
        "OverallQualityID": "3",
        "ItemLevel": "60",
        "Resistances_0": "0",
        "StatModifier_bonusStat_0": str(modifier_id),
        "StatModifier_bonusAmount_0": str(amount),
    }


def test_a_shields_block_value_is_block_value_and_not_block_chance():
    """ITEM_MOD_BLOCK_VALUE (48) is a flat amount taken off a blocked hit; it
    was filed under `block`, which the simdb conversion reads as a rating and
    the engine applies as block chance (The Immovable Object: +5.4% chance)."""
    _, stats = resolve_item_values(_shield_row(48, 27), {"ClassID": "4", "SubclassID": "6"}, None)
    assert stats == {"block_value": 27}


def test_a_block_rating_stays_block():
    _, stats = resolve_item_values(_shield_row(15, 10), {"ClassID": "4", "SubclassID": "6"}, None)
    assert stats == {"block": 10}


# --- armor_type and bonding: the item tooltip's armour word and bind line ----
# (paperdoll lane, 2026-10-31: the client prints "Plate" beside the slot and
# "Binds when picked up" on every armour tooltip.)


def test_armor_type_for_maps_the_contract_words():
    from pipeline.normalize.gear import armor_type_for

    assert armor_type_for(4, 1) == "cloth"
    assert armor_type_for(4, 2) == "leather"
    assert armor_type_for(4, 3) == "mail"
    assert armor_type_for(4, 4) == "plate"
    assert armor_type_for(4, 6) == "shield"
    assert armor_type_for(4, 0) is None  # miscellaneous: a neck, a ring, a trinket
    assert armor_type_for(WEAPON, 4) is None  # a mace, not mail


def test_a_cloak_reads_cloth_as_the_client_prints_it():
    """Wave 3 spec F12.4: a cloak's slot line is "Back" with "Cloth" on the right."""
    from pipeline.normalize.gear import armor_type_for

    assert armor_type_for(4, 1) == "cloth"  # Spritecaster Cape: class 4 subclass 1, INVTYPE_CLOAK


def test_bonding_for_maps_the_contract_words():
    from pipeline.normalize.gear import bonding_for

    assert [bonding_for(v) for v in (1, 2, 3, 4)] == ["pickup", "equip", "use", "quest"]
    assert bonding_for(0) is None
    assert bonding_for(None) is None
    assert bonding_for(9) is None


def test_client_rows_carry_armor_type_and_bonding_when_the_build_states_it():
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    for row in rows:
        row["Bonding"] = "1" if row["ID"] == "16866" else "2"
    items = {i.id: i for r in build_with_sparse(rows) for i in r.items}
    helm = items[16866]  # Item.csv: class 4 subclass 4
    assert (helm.armor_type, helm.bonding) == ("plate", "pickup")
    assert items[19325].armor_type is None  # class 4 subclass 0: a ring
    assert items[19325].bonding == "equip"


def test_bonding_is_none_when_the_build_has_no_bonding_column():
    items = {i.id: i for r in build_all() for i in r.items}
    assert items[16866].bonding is None
    assert items[16866].armor_type == "plate"


# --- reputation: the item's own reputation requirement -----------------------
# (sim-accuracy round 9, ranker lane: Creeg Bothunk's Darkspear Islands stock
# has no `rep` source in loot.json; the client states the standing on the
# item, ItemSparse.MinFactionID and MinReputation, and the BiS ranker holds
# every source of the item to it.)


def test_reputation_for_maps_the_client_standing():
    from pipeline.normalize.gear import reputation_for

    assert reputation_for(2798, 7) == {"faction_id": 2798, "standing": "exalted"}
    assert reputation_for(2798, 4) == {"faction_id": 2798, "standing": "friendly"}
    assert reputation_for(0, 0) is None
    assert reputation_for(None, None) is None
    assert reputation_for(576, 9) is None  # not a standing the client defines


def test_client_rows_carry_their_reputation_requirement():
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    for row in rows:
        row["MinFactionID"] = "2798" if row["ID"] == "16866" else "0"
        row["MinReputation"] = "7" if row["ID"] == "16866" else "0"
    items = {i.id: i for r in build_with_sparse(rows) for i in r.items}
    assert items[16866].reputation is not None
    assert items[16866].reputation.model_dump() == {
        "faction_id": 2798,
        "standing": "exalted",
        "faction_name": None,
        "side": None,
    }
    assert items[19325].reputation is None


def test_reputation_for_names_the_faction_and_its_side():
    """Round 9, items lane: the client's Faction table names each reputation
    and says which side earns it, so loot can source Theramore Expeditionary
    Force's rewards (no vendor names them) and keep each set on its side."""
    from pipeline.normalize.factions import FactionInfo
    from pipeline.normalize.gear import reputation_for

    factions = {2799: FactionInfo(name="Theramore Expeditionary Force", side="alliance")}
    assert reputation_for(2799, 7, factions) == {
        "faction_id": 2799,
        "standing": "exalted",
        "faction_name": "Theramore Expeditionary Force",
        "side": "alliance",
    }
    assert reputation_for(2798, 5, factions) == {"faction_id": 2798, "standing": "honored"}


# --- limit_category: the client's Unique-Equipped family ---------------------
# (round 9, ranker lane: Rune of Perfection and Rune of Duty share
# ItemLimitCategory 714 "Rune of Battle", Quantity 1, so the ranker never
# pairs them.)


def test_client_rows_carry_their_limit_category():
    rows = read_csv(HERE / "fixtures/ItemSparse.csv")
    for row in rows:
        row["LimitCategory"] = "714" if row["ID"] == "16866" else "0"
    items = {i.id: i for r in build_with_sparse(rows) for i in r.items}
    assert items[16866].limit_category == 714
    assert items[19325].limit_category is None


def test_attack_power_against_giants_is_known_and_carries_no_planner_stat():
    """Strataspike (278614), the Barrow Deeps polearm 1.60.1.71346 brought: slot 3
    is modifier 130, wowhead Forever's `atkpwrvsgiant` 21. A creature-type bonus
    like 125, 126 and 129: known (the item is emitted, not refused), no stat."""
    from pipeline.normalize.gear import STAT_BY_MODIFIER_ID, _stats

    assert STAT_BY_MODIFIER_ID[130] is None
    row = {
        "ID": "278614",
        "StatModifier_bonusStat_0": "3",
        "StatModifier_bonusAmount_0": "24",
        "StatModifier_bonusStat_3": "130",
        "StatModifier_bonusAmount_3": "21",
    }
    assert _stats(row) == {"agility": 24}


def test_the_mace_skill_modifier_is_known_and_carries_no_planner_stat():
    """Taran Icebreaker (2915) on 1.60.1.70790's hotfixed ItemSparse: slot 0 is
    modifier 100, "Equip: Increased Maces +1" on wowhead Forever. Known (the
    item is emitted, not refused), and no planner stat, like 101's polearms."""
    from pipeline.normalize.gear import STAT_BY_MODIFIER_ID, _stats

    # and the four others the 70790 hotfixed rows brought: axes, bows, spell
    # damage against Humanoids and against Dragonkin
    assert all(STAT_BY_MODIFIER_ID[i] is None for i in (93, 94, 100, 133, 137))
    row = {
        "ID": "2915",
        "StatModifier_bonusStat_0": "100",
        "StatModifier_bonusAmount_0": "1",
        "StatModifier_bonusStat_1": "7",
        "StatModifier_bonusAmount_1": "14",
    }
    assert _stats(row) == {"stamina": 14}
