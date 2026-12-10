"""Drop sources from wowhead's gear-planner payload, folded into item-sources.json.

Wowhead's Forever gear planner (`raw/wowhead-gear-planner.js`, which `fetch-wowhead`
downloads in one request) states where each item drops: `source` 2 is a drop and each
`sourcemore` row names the npc (`t` 1, its id `ti`, its name `n`) and its zone (`z`).
These are the same facts an item page's "Dropped by" listview carries
(`pipeline.wowhead_item_sources`), and they arrive without the per-item page crawl,
which wowhead throttles (every page 403 from 2026-12-09, `bis.yml`'s item-sources step).
1.60.1.71346 brought the first raid tier's loot: 186 of its 297 new items state a drop
here and nowhere else in the pipeline.

The fold only ADDS an entry for an item `item-sources.json` does not cover: a scraped
page carries more (drop chance, every creature) and is never replaced. Only boss drops
are folded, rows whose zone is a client dungeon or raid (a `Map` of `InstanceType` 1 or
2): the planner names one creature for a world drop where its page names every one, and
`pipeline.loot.wowhead`'s world-drop detector needs them all. An item with no such row
gets no entry, so the page crawl still picks it up.

A boss row with no `z` (Gharalis the Abyssal, Nythus the Dreambound, The Wild King on
1.60.1.71346) takes its zone from the client by exact name: a `DungeonEncounter` row of
that name sits on a map, and the map's one top-level `AreaTable` row is the zone
loot.json names the instance after. No match leaves the row out.
"""

from __future__ import annotations

import logging
from collections import defaultdict
from dataclasses import dataclass
from pathlib import Path

from pipeline.csvio import read_csv
from pipeline.item_sources import ItemSourceEntry, load_item_sources, write_entries
from pipeline.wowhead_item_sources import NpcSource
from pipeline.wowhead_items import ITEM_PAGE_DATA, parse_page_data, payload_path

logger = logging.getLogger(__name__)

#: Wowhead's source type id for a drop.
DROP_SOURCE = 2
#: A `sourcemore` row's `t` for an npc.
NPC_ROW = 1


#: Map InstanceType: 1 a dungeon, 2 a raid (`pipeline.loot.constants.INSTANCE_KIND`).
INSTANCE_TYPES = frozenset({1, 2})


@dataclass(frozen=True)
class ClientZones:
    """The client's dungeon and raid zones: each encounter's by name, and all of them."""

    encounters: dict[str, int]
    instances: frozenset[int]


def _top_areas(raw: Path) -> dict[int, list[int]]:
    """Map id -> its top-level AreaTable ids (`ContinentID` the map, `ParentAreaID` 0)."""
    areas: dict[int, list[int]] = defaultdict(list)
    for row in read_csv(raw / "AreaTable.csv"):
        if int(row["ParentAreaID"] or 0) == 0:
            areas[int(row["ContinentID"])].append(int(row["ID"]))
    return areas


def client_zones(raw: Path) -> ClientZones:
    """Every dungeon and raid map's zone, where the map has exactly one top-level area."""
    areas = _top_areas(raw)
    zone_of = {
        int(row["ID"]): areas[int(row["ID"])][0]
        for row in read_csv(raw / "Map.csv")
        if int(row["InstanceType"] or 0) in INSTANCE_TYPES
        and len(areas.get(int(row["ID"]), [])) == 1
    }
    encounters = {
        row["Name_lang"]: zone_of[int(row["MapID"])]
        for row in read_csv(raw / "DungeonEncounter.csv")
        if int(row["MapID"]) in zone_of
    }
    return ClientZones(encounters=encounters, instances=frozenset(zone_of.values()))


def planner_drop_rows(record: dict, zones: ClientZones) -> list[NpcSource]:
    """The boss drop rows one gear-planner record states."""
    if DROP_SOURCE not in (record.get("source") or []):
        return []
    rows = []
    for more in record.get("sourcemore") or []:
        if more.get("t") != NPC_ROW or not more.get("ti"):
            continue
        name = str(more.get("n") or "")
        zone = more.get("z") or zones.encounters.get(name)
        if zone in zones.instances:
            rows.append(NpcSource(npc_id=int(more["ti"]), name=name, zone_ids=[int(zone)]))
    return rows


def fold_planner_sources(build_dir: Path, fetched_at: str) -> int:
    """Add the planner's drop rows for every item the cache does not cover; the count
    added. A build with no downloaded payload is left as it is."""
    payload = payload_path(build_dir)
    if not payload.exists():
        logger.warning("planner-sources: no %s; nothing folded", payload)
        return 0
    records = parse_page_data(payload.read_text(encoding="utf-8"), ITEM_PAGE_DATA)
    raw = build_dir / "raw"
    zones = client_zones(raw)
    entries = load_item_sources(build_dir)
    added: dict[int, ItemSourceEntry] = {}
    for key, record in records.items():
        item_id = int(key)
        if item_id in entries:
            continue
        rows = planner_drop_rows(record, zones)
        if rows:
            added[item_id] = ItemSourceEntry(
                dropped_by=rows, source="wowhead", fetched_at=fetched_at
            )
    if added:
        write_entries(build_dir, {**entries, **added})
    logger.info("planner-sources: %d items take their drop rows from the gear planner", len(added))
    return len(added)
