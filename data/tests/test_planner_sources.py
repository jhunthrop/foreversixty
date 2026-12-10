import csv
import json
from pathlib import Path

from pipeline.item_sources import ItemSourceEntry, load_item_sources, write_entries
from pipeline.planner_sources import (
    ClientZones,
    client_zones,
    fold_planner_sources,
    planner_drop_rows,
)
from pipeline.wowhead_item_sources import NpcSource
from pipeline.wowhead_items import ITEM_PAGE_DATA, payload_path

BUILD = "1.60.1.1"
NOW = "2026-12-10T00:00:00+00:00"

#: 1.60.1.71346's own rows: Hyjal Summit (map 2981, zone 16597, a sub-zone under it) and
#: The Barrow Deeps (map 3052, zone 16871).
AREAS = [
    {"ID": 16597, "AreaName_lang": "Hyjal Summit", "ContinentID": 2981, "ParentAreaID": 0},
    {"ID": 16590, "AreaName_lang": "Verdant Labyrinth", "ContinentID": 2981, "ParentAreaID": 16597},
    {"ID": 16871, "AreaName_lang": "The Barrow Deeps", "ContinentID": 3052, "ParentAreaID": 0},
]
#: Map InstanceType: 2 raid, 0 the open world (Kalimdor).
MAPS = [
    {"ID": 2981, "MapName_lang": "Hyjal Summit", "InstanceType": 2},
    {"ID": 3052, "MapName_lang": "The Barrow Deeps", "InstanceType": 2},
    {"ID": 1, "MapName_lang": "Kalimdor", "InstanceType": 0},
]
ENCOUNTERS = [
    {"ID": 3500, "Name_lang": "Gharalis the Abyssal", "MapID": 2981},
    {"ID": 3491, "Name_lang": "Chillhowl", "MapID": 3052},
]

#: Wowhead's gear planner records as the payload states them (Strataspike 278614 and
#: Crown of the Hollow Queen 278615 verbatim but for their stats).
STRATASPIKE = {
    "id": 278614,
    "name": "Strataspike",
    "source": [2],
    "sourcemore": [{"dd": 1, "n": "Amethrax", "t": 1, "ti": 259907, "z": 16871, "it": "r"}],
}
ZONELESS = {
    "id": 278700,
    "name": "Abyssal Band",
    "source": [2],
    "sourcemore": [{"n": "Gharalis the Abyssal", "t": 1, "ti": 250075}],
}
#: A world mob's row: one creature, where an item page lists every creature it drops
#: from (the world-drop detector needs them all), so the fold leaves it to the crawl.
WORLD_MOB = {
    "id": 4706,
    "name": "Lambent Scale Cloak",
    "source": [2],
    "sourcemore": [{"n": "Murloc Oracle", "t": 1, "ti": 3383, "z": 14}],
}
ZONES = ClientZones(
    encounters={"Gharalis the Abyssal": 16597, "Chillhowl": 16871},
    instances=frozenset({16597, 16871}),
)
SET_PIECE = {"id": 280988, "name": "Grovekeeper Armor"}
OBJECT_DROP = {
    "id": 278701,
    "name": "Chest Loot",
    "source": [2],
    "sourcemore": [{"z": 16871, "it": "r"}],
}


def _write_csv(path: Path, rows: list[dict]) -> None:
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def _layout(tmp_path: Path, records: list[dict]) -> Path:
    build_dir = tmp_path / BUILD
    raw = build_dir / "raw"
    raw.mkdir(parents=True)
    _write_csv(raw / "AreaTable.csv", AREAS)
    _write_csv(raw / "DungeonEncounter.csv", ENCOUNTERS)
    _write_csv(raw / "Map.csv", MAPS)
    data = json.dumps({str(r["id"]): r for r in records})
    payload_path(build_dir).write_text(
        f"WH.setPageData({json.dumps(ITEM_PAGE_DATA)}, {data});", encoding="utf-8"
    )
    return build_dir


def test_a_drop_row_is_the_npc_and_its_zone():
    assert planner_drop_rows(STRATASPIKE, ZONES) == [
        NpcSource(npc_id=259907, name="Amethrax", zone_ids=[16871])
    ]


def test_a_zoneless_boss_takes_its_encounters_zone_by_exact_name():
    assert planner_drop_rows(ZONELESS, ZONES) == [
        NpcSource(npc_id=250075, name="Gharalis the Abyssal", zone_ids=[16597])
    ]


def test_rows_outside_a_dungeon_or_raid_are_left_to_the_page_crawl():
    """A world mob, and a boss the client names no encounter for (so no zone)."""
    assert planner_drop_rows(WORLD_MOB, ZONES) == []
    assert planner_drop_rows(ZONELESS, ClientZones(encounters={}, instances=ZONES.instances)) == []


def test_no_drop_source_and_object_drops_give_no_npc_rows():
    """A set piece states no source; a chest row names no npc (`t` 1, `ti`)."""
    assert planner_drop_rows(SET_PIECE, ZONES) == []
    assert planner_drop_rows(OBJECT_DROP, ZONES) == []


def test_client_zones_are_each_instance_maps_top_level_area(tmp_path):
    build_dir = _layout(tmp_path, [])
    assert client_zones(build_dir / "raw") == ZONES


def test_fold_adds_only_items_the_cache_does_not_cover(tmp_path):
    build_dir = _layout(tmp_path, [STRATASPIKE, ZONELESS, SET_PIECE, WORLD_MOB])
    scraped = ItemSourceEntry(
        dropped_by=[NpcSource(npc_id=1, name="Scraped", zone_ids=[16871])],
        source="wowhead",
        fetched_at=NOW,
    )
    write_entries(build_dir, {278614: scraped})

    added = fold_planner_sources(build_dir, fetched_at=NOW)

    entries = load_item_sources(build_dir)
    assert added == 1
    assert entries[278614] == scraped  # a scraped page is never replaced
    assert entries[278700].dropped_by == [
        NpcSource(npc_id=250075, name="Gharalis the Abyssal", zone_ids=[16597])
    ]
    assert 280988 not in entries  # nothing to say about it, so nothing written
    assert 4706 not in entries  # a world drop waits for its page


def test_fold_without_a_payload_changes_nothing(tmp_path):
    build_dir = tmp_path / BUILD
    (build_dir / "raw").mkdir(parents=True)
    assert fold_planner_sources(build_dir, fetched_at=NOW) == 0
    assert load_item_sources(build_dir) == {}
