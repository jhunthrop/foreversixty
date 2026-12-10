"""data/curated/raid-builds.json: each spec's raid build, stats, races and styles.

The raid-first rework moved these fields out of guide frontmatter; the raid BiS
ranker, dps-per-point, the web BiS page and the client-move talent carry read them.
"""

import json
from pathlib import Path

CURATED = Path(__file__).resolve().parents[1] / "curated"
RAID_BUILDS = json.loads((CURATED / "raid-builds.json").read_text())
SPECS = json.loads((CURATED / "specs.json").read_text())
RACES = {race["slug"] for race in json.loads((CURATED / "races.json").read_text())}

FS1_PREFIX = "FS1:"
RECOMMENDED_RACE_COUNT = 2
RETIRED_KEYS = {"priority", "raidBuild", "leveling"}


def _all_builds() -> list[tuple[str, str]]:
    builds = []
    for spec, entry in RAID_BUILDS.items():
        builds.append((spec, entry["build"]))
        for style, style_entry in entry.get("styles", {}).items():
            builds.append((f"{spec}/{style}", style_entry["build"]))
    return builds


def _keys_at_every_depth(value: object) -> set[str]:
    if isinstance(value, dict):
        keys = set(value)
        for child in value.values():
            keys |= _keys_at_every_depth(child)
        return keys
    if isinstance(value, list):
        return set().union(*(_keys_at_every_depth(child) for child in value)) if value else set()
    return set()


def test_every_spec_has_a_raid_build() -> None:
    assert set(RAID_BUILDS) == {spec["spec"] for spec in SPECS}


def test_builds_are_fs1_codes() -> None:
    bad = [name for name, build in _all_builds() if not build.startswith(FS1_PREFIX)]
    assert not bad, f"not FS1 codes: {bad}"


def test_two_known_races() -> None:
    for spec, entry in RAID_BUILDS.items():
        races = entry["recommendedRaces"]
        assert len(races) == RECOMMENDED_RACE_COUNT, spec
        assert set(races) <= RACES, f"{spec}: unknown race in {races}"


def test_no_priority_or_leveling_keys() -> None:
    assert not _keys_at_every_depth(RAID_BUILDS) & RETIRED_KEYS
