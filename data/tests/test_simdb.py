import json
import shutil
from pathlib import Path

import pytest

from pipeline.csvio import read_csv
from pipeline.manifest import verify, write_manifest
from pipeline.normalize import write_json
from pipeline.normalize.items import normalize_items
from pipeline.simdb import build_consumables, write_sim_database
from pipeline.simdb.statmap import stat_keys
from pipeline.simproto import pb

HERE = Path(__file__).parent
FIXTURES = HERE / "fixtures"
SIM = FIXTURES / "sim"

#: (source path, name in builds/<build>/raw/). The item and curve tables come
#: from the shared fixtures; the simulator's own tables from fixtures/sim/.
RAW_FIXTURES = (
    (FIXTURES / "ItemSparse_1_60.csv", "ItemSparse.csv"),
    (FIXTURES / "Item.csv", "Item.csv"),
    (FIXTURES / "ItemArmorTotal.csv", "ItemArmorTotal.csv"),
    (FIXTURES / "ItemArmorQuality.csv", "ItemArmorQuality.csv"),
    (FIXTURES / "ItemArmorShield.csv", "ItemArmorShield.csv"),
    (FIXTURES / "ArmorLocation.csv", "ArmorLocation.csv"),
    (FIXTURES / "RandPropPoints.csv", "RandPropPoints.csv"),
    (SIM / "ItemEffect.csv", "ItemEffect.csv"),
    (SIM / "ItemXItemEffect.csv", "ItemXItemEffect.csv"),
    (SIM / "SpellEffect.csv", "SpellEffect.csv"),
    (SIM / "SpellShapeshift.csv", "SpellShapeshift.csv"),
    (SIM / "SpellItemEnchantment.csv", "SpellItemEnchantment.csv"),
    (SIM / "ItemDamageOneHand.csv", "ItemDamageOneHand.csv"),
    (SIM / "ItemDamageTwoHand.csv", "ItemDamageTwoHand.csv"),
    (SIM / "ItemDamageRanged.csv", "ItemDamageRanged.csv"),
    (SIM / "ItemDamageWand.csv", "ItemDamageWand.csv"),
    (SIM / "ItemDamageThrown.csv", "ItemDamageThrown.csv"),
)


@pytest.fixture
def build_dir(tmp_path: Path) -> Path:
    build = tmp_path / "9.9.9.9"
    (build / "raw").mkdir(parents=True)
    for source, name in RAW_FIXTURES:
        shutil.copyfile(source, build / "raw" / name)
    shutil.copyfile(SIM / "sets.json", build / "sets.json")
    # items.json's `suffixes` and `faction_restriction` columns default empty
    # via the Item model -- the same shape a build normalized before `loot`
    # has run carries. _fork_columns only requires the keys to be present.
    write_json(
        normalize_items(
            read_csv(build / "raw" / "ItemSparse.csv"), read_csv(build / "raw" / "Item.csv")
        ),
        build / "items.json",
    )
    (build / "gametables").mkdir()
    shutil.copyfile(SIM / "combatratings.txt", build / "gametables" / "combatratings.txt")
    write_manifest(
        build, build="9.9.9.9", product="wow_classic_beta", fetched_at="2026-01-01T00:00:00Z"
    )
    return build


def parsed(path: Path) -> pb.SimDatabase:
    database = pb.SimDatabase()
    database.ParseFromString(path.read_bytes())
    return database


def test_simdb_is_written_and_parses_back(build_dir: Path):
    path = write_sim_database("9.9.9.9", root=build_dir.parent)
    assert path == build_dir / "simdb.bin"
    database = parsed(path)
    ids = [item.id for item in database.items]
    assert ids == sorted(ids)
    assert len(database.items) == 8
    # 934 "Sword Skill +3" grants only a weapon skill through its equip spell,
    # which SimEnchant has no field for -- pipeline.simdb.enchants still
    # emits it, with empty stats, and warns (see test_simdb_enchants.py's
    # test_a_weapon_skill_only_equip_spell_is_dropped_with_a_warning).
    assert [row.effect_id for row in database.enchants] == [352, 803, 930, 931, 934, 1900, 2504]


def test_the_set_name_comes_from_the_normalized_sets_file(build_dir: Path):
    helm = next(
        item
        for item in parsed(write_sim_database("9.9.9.9", root=build_dir.parent)).items
        if item.id == 16866
    )
    assert (helm.set_id, helm.set_name) == (209, "Battlegear of Might")


def test_a_build_loot_never_ran_for_has_no_random_suffixes(build_dir: Path):
    assert list(parsed(write_sim_database("9.9.9.9", root=build_dir.parent)).random_suffixes) == []


def test_random_suffixes_are_the_builds_suffixes_json(build_dir: Path):
    """An item's suffix the engine cannot find panics the whole run.

    A Blizzard-imported character names a suffix id from suffixes.json for every
    enchanted "of the Monkey" item it wears, so the database carries every row of it.
    """
    rows = [
        {"id": 6, "name": "of Strength", "stats": {"strength": 1.0}},
        {"id": 1547, "name": "of the Monkey", "stats": {"agility": 7.0, "stamina": 7.0}},
    ]
    (build_dir / "suffixes.json").write_text(json.dumps(rows))
    items = json.loads((build_dir / "items.json").read_text())
    items[0]["suffixes"] = [6, 1547]
    (build_dir / "items.json").write_text(json.dumps(items))

    suffixes = parsed(write_sim_database("9.9.9.9", root=build_dir.parent)).random_suffixes

    assert [(row.id, row.name) for row in suffixes] == [(6, "of Strength"), (1547, "of the Monkey")]
    assert stat_keys(suffixes[1].stats) == {"agility": 7.0, "stamina": 7.0}


def test_two_runs_are_byte_identical(build_dir: Path):
    first = write_sim_database("9.9.9.9", root=build_dir.parent).read_bytes()
    second = write_sim_database("9.9.9.9", root=build_dir.parent).read_bytes()
    assert first == second


def test_the_manifest_covers_the_new_files(build_dir: Path):
    write_sim_database("9.9.9.9", root=build_dir.parent)
    assert verify(build_dir) == []
    files = json.loads((build_dir / "manifest.json").read_text())["files"]
    assert "simdb.bin" in files
    assert "simconsumes.json" in files
    assert "simitems.json" in files


def test_simitems_json_is_the_kept_items_sorted_ids(build_dir: Path):
    """The web lane's own copy of simdb.bin's item universe (contract 10.1 A6's candidate
    filtering) -- every bulk candidate source there filters against it, so it has to name
    exactly the ids `simdb_item_rows` kept, not the planner's wider items/<class>.json set.
    """
    path = write_sim_database("9.9.9.9", root=build_dir.parent)
    database = parsed(path)
    simitems = json.loads((build_dir / "simitems.json").read_text(encoding="utf-8"))
    assert simitems == {
        "build": "9.9.9.9",
        "items": sorted(item.id for item in database.items),
        # This fixture has no wowhead payload and no classic-db extract, so
        # every item is the client's own (simdb-supplement lane, 2026-09-30).
        "sim_source": {str(item.id): "client" for item in database.items},
    }


def test_consumables_are_the_sidecar_the_engine_lane_needs(build_dir: Path):
    """SimDatabase has no consumable field -- the engine's consumes.go is an enum
    table. The pipeline emits the raw material for regenerating it instead."""
    raw = build_dir / "raw"
    records = build_consumables(
        read_csv(raw / "ItemSparse.csv"),
        read_csv(raw / "Item.csv"),
        read_csv(raw / "ItemEffect.csv"),
        read_csv(raw / "ItemXItemEffect.csv"),
    )
    assert [record.model_dump() for record in records] == [
        {
            "id": 40001,
            "name": "Greater Healing Potion",
            "quality": 1,
            "required_level": 35,
            "spell_ids": [900009],
        }
    ]


def test_a_missing_raw_directory_is_a_clear_error(tmp_path: Path):
    (tmp_path / "1.0.0.0").mkdir()
    with pytest.raises(SystemExit, match="fetch"):
        write_sim_database("1.0.0.0", root=tmp_path)


def test_a_build_that_was_never_normalized_is_a_clear_error(build_dir: Path):
    (build_dir / "sets.json").unlink()
    with pytest.raises(SystemExit, match="normalize"):
        write_sim_database("9.9.9.9", root=build_dir.parent)


def test_a_build_missing_items_json_is_a_clear_error(build_dir: Path):
    (build_dir / "items.json").unlink()
    with pytest.raises(SystemExit, match="normalize"):
        write_sim_database("9.9.9.9", root=build_dir.parent)


def test_a_build_whose_loot_step_never_ran_is_a_clear_error(build_dir: Path):
    """items.json from before `pipeline loot` populated its two fork columns
    -- an older schema, or a hand-built build directory -- must not read as
    an honestly-empty build. The guard names the missing columns and tells
    the operator which command fills them."""
    rows = json.loads((build_dir / "items.json").read_text())
    for row in rows:
        del row["suffixes"]
        del row["faction_restriction"]
    (build_dir / "items.json").write_text(json.dumps(rows))
    with pytest.raises(SystemExit, match="loot"):
        write_sim_database("9.9.9.9", root=build_dir.parent)


def test_a_legitimately_empty_fork_column_is_not_mistaken_for_a_missing_one(
    build_dir: Path,
):
    """Every item in this fixture's items.json genuinely has no suffixes and
    no faction restriction -- the guard must not confuse that with the
    column being absent."""
    database = parsed(write_sim_database("9.9.9.9", root=build_dir.parent))
    assert all(not item.random_suffix_options for item in database.items)
    assert all(not item.faction_restriction for item in database.items)


def test_an_empty_items_json_is_a_clear_error(build_dir: Path):
    """A build directory with items.json present but empty must not read as
    an honestly-restriction-free build -- there is no build with zero items."""
    (build_dir / "items.json").write_text("[]")
    with pytest.raises(SystemExit, match="normalize"):
        write_sim_database("9.9.9.9", root=build_dir.parent)


def test_normalize_running_again_after_loot_is_a_clear_error(build_dir: Path):
    """`loot` writes suffixes.json alongside items.json's two fork columns
    (contract 10.8). If `normalize` then runs again, it overwrites items.json
    from the model defaults and blanks both columns back out, but leaves
    suffixes.json sitting in the build directory from the earlier `loot` run.
    That combination -- loot's own output present, every item unrestricted --
    is not a build that has never been looted; it is one that was looted and
    then had the columns wiped, so the guard must catch it too."""
    (build_dir / "suffixes.json").write_text("[]")
    with pytest.raises(SystemExit, match="loot"):
        write_sim_database("9.9.9.9", root=build_dir.parent)


def test_loot_json_alone_also_trips_the_guard(build_dir: Path):
    """Either of loot's own outputs is enough to prove loot ran; the guard
    does not require both files."""
    (build_dir / "loot.json").write_text("[]")
    with pytest.raises(SystemExit, match="loot"):
        write_sim_database("9.9.9.9", root=build_dir.parent)


def _hotfix_copy(path: Path, new_id: str, name_column: str | None = None) -> list[dict[str, str]]:
    """The first row of `path` as a hotfix row for id `new_id`."""
    row = dict(read_csv(path)[0])
    row["ID"] = new_id
    if name_column:
        row[name_column] = "Hotfix Only Piece"
    row["_HotfixStatus"] = "valid"
    return [row]


def _write_hotfix(raw: Path, table: str, rows: list[dict[str, str]]) -> None:
    import csv

    (raw / "hotfixes").mkdir(exist_ok=True)
    with (raw / "hotfixes" / f"{table}.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)


def test_a_hotfix_only_item_is_in_the_sim_database_with_its_set(build_dir: Path):
    """An item the client carries only as a runtime hotfix (raw/hotfixes/, the
    re-itemised PvP sets on 1.60.1.70291) is part of the client universe here
    as it is in normalize: kept, with the set its hotfix ItemSparse row names."""
    raw = build_dir / "raw"
    sparse = _hotfix_copy(raw / "ItemSparse.csv", "999001", "Display_lang")
    source_id = read_csv(raw / "ItemSparse.csv")[0]["ID"]
    _write_hotfix(raw, "ItemSparse", sparse)
    item = [dict(row) for row in read_csv(raw / "Item.csv") if row["ID"] == source_id][0]
    item["ID"] = "999001"
    item["_HotfixStatus"] = "valid"
    _write_hotfix(raw, "Item", [item])
    database = parsed(write_sim_database("9.9.9.9", root=build_dir.parent))
    by_id = {row.id: row for row in database.items}
    assert 999001 in by_id
    assert by_id[999001].name == "Hotfix Only Piece"
    assert (by_id[999001].set_id, by_id[999001].set_name) == (
        by_id[int(source_id)].set_id,
        by_id[int(source_id)].set_name,
    )


def test_a_seeded_hotfix_dump_never_overrides_a_shipped_item(build_dir: Path):
    """With SEEDED_FROM beside it (a dump copied from another build) the merge
    is add-only: a shipped id keeps the shipped row."""
    raw = build_dir / "raw"
    first = read_csv(raw / "ItemSparse.csv")[0]
    stale = dict(first)
    stale["Display_lang"] = "Stale Name"
    stale["_HotfixStatus"] = "valid"
    _write_hotfix(raw, "ItemSparse", [stale])
    (raw / "hotfixes" / "SEEDED_FROM").write_text("9.9.9.1\n", encoding="utf-8")
    database = parsed(write_sim_database("9.9.9.9", root=build_dir.parent))
    assert {row.id: row.name for row in database.items}[int(first["ID"])] == first["Display_lang"]
