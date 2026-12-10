import csv
import json
from pathlib import Path

import pytest

from pipeline.raid_bosses import (
    IN_CLIENT,
    NOT_IN_CLIENT,
    RaidBossesError,
    build_raid_bosses,
    fetch_missing_tables,
    write_raid_bosses,
)

BUILD = "1.60.1.1"

#: The first tier as curated/raids/first-tier.json lists it.
ZONES = [
    {"key": "raid:barrow-deeps", "name": "Barrow Deeps", "kind": "raid"},
    {"key": "raid:hyjal-summit", "name": "Hyjal Summit", "kind": "raid"},
    {"key": "raid:onyxias-lair", "name": "Onyxia's Lair", "kind": "raid"},
]

#: 1.60.1.70790's own rows: Onyxia's Lair by name, and two maps whose names only resemble
#: the announced raids.
MAPS = [
    {"ID": 249, "MapName_lang": "Onyxia's Lair"},
    {"ID": 2817, "MapName_lang": "Starfall Barrow Den"},
    {"ID": 2995, "MapName_lang": "Hyjal Crater"},
]
DIFFICULTIES = [
    {"ID": 4564, "MapID": 249, "MaxPlayers": 40},
    {"ID": 5621, "MapID": 2817, "MaxPlayers": 1},
]
ENCOUNTERS = [
    {"ID": 1084, "Name_lang": "Onyxia", "MapID": 249, "OrderIndex": 0},
    {"ID": 9001, "Name_lang": "Barrow Thing", "MapID": 2817, "OrderIndex": 0},
]
ITEMS = [
    {
        "id": 17064,
        "name": "Shard of the Scale",
        "quality": 4,
        "item_level": 71,
        "required_level": 60,
        "class_id": 4,
        "subclass_id": 0,
        "inventory_type": 12,
    },
    {
        "id": 18205,
        "name": "Eskhandar's Collar",
        "quality": 4,
        "item_level": 71,
        "required_level": 60,
        "class_id": 4,
        "subclass_id": 0,
        "inventory_type": 2,
    },
    {
        "id": 50001,
        "name": "Barrow Blade",
        "quality": 4,
        "item_level": 70,
        "required_level": 60,
        "class_id": 2,
        "subclass_id": 7,
        "inventory_type": 13,
    },
]
LOOT = {
    "sources": [
        {
            "id": "raid:onyxias-lair",
            "kind": "raid",
            "name": "Onyxia's Lair",
            "source_origin": "classic-db",
            "bosses": [
                {
                    "id": "raid:onyxias-lair:10184",
                    "name": "Onyxia",
                    "npc_id": 10184,
                    "items": [18205, 17064, 16900],
                },
            ],
        }
    ]
}


def _write_csv(path: Path, rows: list[dict]) -> None:
    columns = list(rows[0]) if rows else ["ID"]
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=columns)
        writer.writeheader()
        writer.writerows(rows)


def _layout(tmp_path: Path, *, journal: dict[str, list[dict]] | None = None, maps=MAPS) -> Path:
    root = tmp_path / "builds"
    raw = root / BUILD / "raw"
    raw.mkdir(parents=True)
    _write_csv(raw / "Map.csv", maps)
    _write_csv(raw / "MapDifficulty.csv", DIFFICULTIES)
    _write_csv(raw / "DungeonEncounter.csv", ENCOUNTERS)
    journal = journal or {}
    for table in ("JournalInstance", "JournalEncounter", "JournalEncounterItem"):
        _write_csv(raw / f"{table}.csv", journal.get(table, []))
    (root / BUILD / "items.json").write_text(json.dumps(ITEMS), encoding="utf-8")
    (root / BUILD / "loot.json").write_text(json.dumps(LOOT), encoding="utf-8")
    curated = tmp_path / "curated" / "raids"
    curated.mkdir(parents=True)
    (curated / "first-tier.json").write_text(json.dumps({"zones": ZONES}), encoding="utf-8")
    return tmp_path


def _doc(tmp_path: Path) -> dict:
    root = tmp_path / "builds"
    return build_raid_bosses(BUILD, root / BUILD, root / BUILD / "raw", tmp_path / "curated")


def _raid(doc: dict, key: str) -> dict:
    return next(r for r in doc["raids"] if r["key"] == key)


def test_a_raid_the_client_does_not_name_is_empty_and_says_so(tmp_path):
    doc = _doc(_layout(tmp_path))
    for key, name in (("raid:barrow-deeps", "Barrow Deeps"), ("raid:hyjal-summit", "Hyjal Summit")):
        raid = _raid(doc, key)
        assert raid["status"] == NOT_IN_CLIENT
        assert raid["bosses"] == [] and raid["rows"] == []
        assert (
            raid["note"]
            == f"not in client {BUILD}: no Map or JournalInstance row is named {name!r}"
        )


def test_a_map_whose_name_only_resembles_the_raid_is_not_a_tie(tmp_path):
    """2817 Starfall Barrow Den carries an encounter, but it is not named Barrow Deeps."""
    raid = _raid(_doc(_layout(tmp_path)), "raid:barrow-deeps")
    assert all(b["encounter_id"] != 9001 for b in raid["bosses"])


def test_a_curated_client_name_ties_the_raid_to_the_clients_own_map_name(tmp_path):
    """1.60.1.71346 names Barrow Deeps' map "The Barrow Deeps" (3052). The curated zone
    keeps Blizzard's announced name and states the client's in `client_name`; the tie is
    still exact, on that name."""
    zones = [
        {**z, "client_name": "The Barrow Deeps"} if z["key"] == "raid:barrow-deeps" else z
        for z in ZONES
    ]
    maps = [*MAPS, {"ID": 3052, "MapName_lang": "The Barrow Deeps"}]
    root = _layout(tmp_path, maps=maps)
    (root / "curated" / "raids" / "first-tier.json").write_text(
        json.dumps({"zones": zones}), encoding="utf-8"
    )
    (root / "builds" / BUILD / "loot.json").write_text(
        json.dumps(
            {
                "sources": [
                    *LOOT["sources"],
                    {
                        "id": "raid:the-barrow-deeps",
                        "kind": "raid",
                        "name": "The Barrow Deeps",
                        "source_origin": "wowhead",
                        "bosses": [
                            {
                                "id": "raid:the-barrow-deeps:9101",
                                "name": "Chillhowl",
                                "npc_id": 9101,
                                "items": [50001],
                            },
                        ],
                    },
                ]
            }
        ),
        encoding="utf-8",
    )
    _write_csv(
        root / "builds" / BUILD / "raw" / "DungeonEncounter.csv",
        [*ENCOUNTERS, {"ID": 3491, "Name_lang": "Chillhowl", "MapID": 3052, "OrderIndex": 0}],
    )
    raid = _raid(_doc(root), "raid:barrow-deeps")
    assert raid["status"] == IN_CLIENT
    assert raid["name"] == "Barrow Deeps"
    assert {"table": "Map", "id": 3052, "name": "The Barrow Deeps"} in raid["rows"]
    # loot.json names its raid source after the client's zone, so the loot ties too.
    [boss] = raid["bosses"]
    assert [i["item_id"] for i in boss["loot"]] == [50001]


def test_onyxia_ties_by_map_name_and_takes_the_loot_sources_drops(tmp_path):
    raid = _raid(_doc(_layout(tmp_path)), "raid:onyxias-lair")
    assert raid["status"] == IN_CLIENT
    assert raid["max_players"] == 40
    assert {"table": "Map", "id": 249, "name": "Onyxia's Lair"} in raid["rows"]
    [boss] = raid["bosses"]
    assert (boss["encounter_id"], boss["journal_encounter_id"], boss["name"], boss["order"]) == (
        1084,
        None,
        "Onyxia",
        1,
    )
    assert boss["rows"] == [{"table": "DungeonEncounter", "id": 1084, "name": "Onyxia"}]
    assert boss["loot_source"] == "loot.json raid:onyxias-lair:10184 (npc 10184, classic-db)"
    # 16900 is not in this build's items.json: counted, never shipped.
    assert [i["item_id"] for i in boss["loot"]] == [17064, 18205]
    assert boss["dropped_items"] == [16900]
    assert boss["loot"][0]["name"] == "Shard of the Scale"
    assert boss["loot"][0]["inventory_type"] == 12


def test_journal_loot_wins_when_the_client_ships_the_journal(tmp_path):
    maps = [*MAPS, {"ID": 3300, "MapName_lang": "Barrow Deeps"}]
    journal = {
        "JournalInstance": [{"ID": 700, "Name_lang": "Barrow Deeps", "MapID": 3300}],
        "JournalEncounter": [
            {
                "ID": 2500,
                "Name_lang": "Onyxia",
                "JournalInstanceID": 701,
                "DungeonEncounterID": 1084,
            },
            {
                "ID": 2600,
                "Name_lang": "Deep Warden",
                "JournalInstanceID": 700,
                "DungeonEncounterID": 9100,
            },
        ],
        "JournalEncounterItem": [
            {"ID": 1, "JournalEncounterID": 2500, "ItemID": 17064},
            {"ID": 2, "JournalEncounterID": 2600, "ItemID": 50001},
            {"ID": 3, "JournalEncounterID": 2600, "ItemID": 99999},
        ],
    }
    root = _layout(tmp_path, journal=journal, maps=maps)
    _write_csv(
        root / "builds" / BUILD / "raw" / "DungeonEncounter.csv",
        [*ENCOUNTERS, {"ID": 9100, "Name_lang": "Deep Warden", "MapID": 3300, "OrderIndex": 0}],
    )
    doc = _doc(root)
    assert doc["journal_in_client"] is True
    barrow = _raid(doc, "raid:barrow-deeps")
    assert barrow["status"] == IN_CLIENT and barrow["note"] is None
    assert {"table": "JournalInstance", "id": 700, "name": "Barrow Deeps"} in barrow["rows"]
    [warden] = barrow["bosses"]
    assert warden["journal_encounter_id"] == 2600
    assert warden["loot_source"] == "JournalEncounterItem (JournalEncounterID 2600)"
    assert [i["item_id"] for i in warden["loot"]] == [50001]
    assert warden["dropped_items"] == [99999]
    [onyxia] = _raid(doc, "raid:onyxias-lair")["bosses"]
    assert [i["item_id"] for i in onyxia["loot"]] == [17064]


def _council_layout(tmp_path: Path, encounter_npcs: list) -> Path:
    """Hyjal Summit with one client encounter whose name no loot.json boss carries: the
    client's "Council of Thorns" fight drops what three loot NPCs drop."""
    maps = [*MAPS, {"ID": 3400, "MapName_lang": "Hyjal Summit"}]
    root = _layout(tmp_path, maps=maps)
    zones = [
        {**z, "encounter_npcs": encounter_npcs} if z["key"] == "raid:hyjal-summit" else z
        for z in ZONES
    ]
    (root / "curated" / "raids" / "first-tier.json").write_text(
        json.dumps({"zones": zones}), encoding="utf-8"
    )
    council = [
        {"id": f"raid:hyjal-summit:{npc}", "name": name, "npc_id": npc, "items": items}
        for npc, name, items in (
            (249787, "Anara Chillwind", [50001, 99999]),
            (250082, "Elder Sendariel", [17064]),
            (253861, "Elder Minderel", [50001]),
        )
    ]
    loot = {
        "sources": [
            *LOOT["sources"],
            {
                "id": "raid:hyjal-summit",
                "kind": "raid",
                "name": "Hyjal Summit",
                "source_origin": "wowhead",
                "bosses": council,
            },
        ]
    }
    (root / "builds" / BUILD / "loot.json").write_text(json.dumps(loot), encoding="utf-8")
    _write_csv(
        root / "builds" / BUILD / "raw" / "DungeonEncounter.csv",
        [
            *ENCOUNTERS,
            {"ID": 3347, "Name_lang": "Council of Thorns", "MapID": 3400, "OrderIndex": 0},
        ],
    )
    return root


COUNCIL_NPCS = {
    "encounter_id": 3347,
    "npc_ids": [249787, 250082, 253861],
    "source": "https://example.test/council",
}


def test_a_curated_encounter_npc_link_takes_every_linked_npcs_drops(tmp_path):
    """A client encounter whose name no loot.json boss carries takes the drops of the NPCs
    first-tier.json links it to, by npc id; the label names every NPC it read."""
    [council] = _raid(_doc(_council_layout(tmp_path, [COUNCIL_NPCS])), "raid:hyjal-summit")[
        "bosses"
    ]
    assert [i["item_id"] for i in council["loot"]] == [17064, 50001]
    assert council["dropped_items"] == [99999]
    assert council["loot_source"] == (
        "loot.json raid:hyjal-summit npcs 249787, 250082, 253861 (wowhead; "
        "first-tier.json encounter_npcs)"
    )


def test_an_unlinked_encounter_with_no_name_match_has_no_loot(tmp_path):
    [council] = _raid(_doc(_council_layout(tmp_path, [])), "raid:hyjal-summit")["bosses"]
    assert council["loot"] == [] and council["loot_source"] is None


def test_a_linked_npc_loot_json_lacks_is_left_out_of_the_label(tmp_path):
    link = {**COUNCIL_NPCS, "npc_ids": [249787, 1]}
    [council] = _raid(_doc(_council_layout(tmp_path, [link])), "raid:hyjal-summit")["bosses"]
    assert [i["item_id"] for i in council["loot"]] == [50001]
    assert "npcs 249787 (" in council["loot_source"]


@pytest.mark.parametrize(
    "bad",
    [
        {"npc_ids": [1], "source": "s"},
        {"encounter_id": 3347, "npc_ids": [], "source": "s"},
        {"encounter_id": 3347, "npc_ids": ["1"], "source": "s"},
        {"encounter_id": 3347, "npc_ids": [1]},
    ],
)
def test_a_malformed_encounter_npc_link_fails_fast(tmp_path, bad):
    with pytest.raises(RaidBossesError, match="encounter_npcs"):
        _doc(_council_layout(tmp_path, [bad]))


def test_bosses_follow_the_clients_order_index(tmp_path):
    root = _layout(tmp_path)
    _write_csv(
        root / "builds" / BUILD / "raw" / "DungeonEncounter.csv",
        [
            {"ID": 1085, "Name_lang": "Second", "MapID": 249, "OrderIndex": 2000},
            {"ID": 1084, "Name_lang": "Onyxia", "MapID": 249, "OrderIndex": 0},
        ],
    )
    bosses = _raid(_doc(root), "raid:onyxias-lair")["bosses"]
    assert [(b["name"], b["order"]) for b in bosses] == [("Onyxia", 1), ("Second", 2)]
    assert bosses[1]["loot"] == [] and bosses[1]["loot_source"] is None


def test_missing_required_tables_fail_fast(tmp_path):
    root = _layout(tmp_path)
    (root / "builds" / BUILD / "raw" / "DungeonEncounter.csv").unlink()
    with pytest.raises(RaidBossesError, match="DungeonEncounter.csv"):
        _doc(root)


def test_write_then_check(tmp_path):
    root = _layout(tmp_path)
    kwargs = {"root": root / "builds", "curated_dir": root / "curated"}
    out = write_raid_bosses(BUILD, **kwargs)
    assert json.loads(out.read_text())["build"] == BUILD
    assert write_raid_bosses(BUILD, check=True, **kwargs) == out
    out.write_text("{}\n")
    with pytest.raises(RaidBossesError, match="drifted"):
        write_raid_bosses(BUILD, check=True, **kwargs)


def test_fetch_downloads_only_the_tables_raw_lacks(tmp_path, monkeypatch):
    # activate-build.sh runs the step with --fetch when data.yml's fetch did not write the file.
    root = _layout(tmp_path)
    raw = root / "builds" / BUILD / "raw"
    (raw / "DungeonEncounter.csv").unlink()
    for journal in ("JournalInstance", "JournalEncounter", "JournalEncounterItem"):
        (raw / f"{journal}.csv").unlink(missing_ok=True)
    asked: list[tuple[str, list[str]]] = []

    def fetch_tables(build, tables, dest):
        asked.append((build, list(tables)))
        for table in tables:
            (dest / f"{table}.csv").write_text("ID\n")
        return [dest / f"{t}.csv" for t in tables]

    monkeypatch.setattr("pipeline.cdn_tables.fetch_tables", fetch_tables)
    fetched = fetch_missing_tables(BUILD, raw)
    assert set(fetched) == {
        "DungeonEncounter",
        "JournalInstance",
        "JournalEncounter",
        "JournalEncounterItem",
    }
    assert asked == [(BUILD, fetched)]
    assert (raw / "DungeonEncounter.csv").read_text().startswith("ID")
    assert fetch_missing_tables(BUILD, raw) == []


def test_the_committed_build_carries_the_first_tier():
    """The committed file covers every first-tier raid and keeps Onyxia's encounter
    (progression.go's encounterOnyxia) and her loot as floors, never exact counts."""
    data = Path(__file__).resolve().parents[1]
    active = json.loads((data.parent / "web/src/data/active-build.json").read_text())["build"]
    path = data / "builds" / active / "raid-bosses.json"
    if not path.exists():
        pytest.skip(f"{path} not generated for the active build")
    doc = json.loads(path.read_text())
    zones = json.loads((data / "curated/raids/first-tier.json").read_text())["zones"]
    assert [r["key"] for r in doc["raids"]] == [z["key"] for z in zones]
    onyxia = _raid(doc, "raid:onyxias-lair")
    assert onyxia["status"] == IN_CLIENT
    [boss] = [b for b in onyxia["bosses"] if b["encounter_id"] == 1084]
    assert len(boss["loot"]) >= 20
    for raid in doc["raids"]:
        assert raid["status"] in {IN_CLIENT, NOT_IN_CLIENT}
        assert (raid["note"] is not None) or raid["status"] == IN_CLIENT
