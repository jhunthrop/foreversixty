"""What the in-game addon needs, as JSON and then as Lua.

The addon cannot reach the network, so everything it knows about talent
trees and stat weights is generated here and committed as
`addon/ForeverSixty/Data.lua` (pipeline/addonlua.py renders it).

Two decisions are load-bearing:

* Talents travel in the **site's array order** inside each tab. The
  export string encodes "the ranks of that tree's talents in tab order",
  and the client's own `GetTalentInfo` index order is not guaranteed to
  match this file's; the addon therefore keys the client's talents by
  tier and column and emits ranks in the order here. If this order ever
  changed, every export string in flight would decode onto the wrong
  talents, which is why `test_addondata.py` pins it against the source.
* tier and column are **1-based**, because `GetTalentInfo` returns them
  that way. The talent files are 0-based; the conversion happens once,
  here.
* Every talent carries its **TraitNode id** (`node`). The 1.60 client has
  no `GetTalentInfo`; its trees live in the modern trait system and the
  addon reads each rank with `C_Traits.GetNodeInfo(configID, node)`. The
  tier/column cell stays the key between the addon's own modules.
"""

from __future__ import annotations

import json
from pathlib import Path

from pipeline.addonbis import build_bis_items, build_bis_sources, build_bis_tables
from pipeline.addonenchants import build_enchant_plans
from pipeline.addonstyles import addon_spec_styles, gate_keys, load_style_gate
from pipeline.encounters import load_encounter_needs
from pipeline.models import (
    AddonClass,
    AddonData,
    AddonDpsPerPoint,
    AddonHandRef,
    AddonHandRefs,
    AddonHands,
    AddonRaidBuild,
    AddonTab,
    AddonTalent,
)
from pipeline.normalize import write_model
from pipeline.raid_supplies import load_consumables
from pipeline.specs import load_specs, spec_icons
from pipeline.weights import load_weights

#: What is added to a tree's `position` to get the client's tab index.
#: `GetTalentInfo(tabIndex, …)` is 1-based; spike check 7 confirms the
#: tab order is the same order.
TAB_BASE = 1


class AddonDataError(SystemExit):
    """A build directory says something the addon generator will not publish."""


def _class_slugs(root: Path, build: str) -> list[str]:
    path = root / build / "classes.json"
    if not path.exists():
        raise AddonDataError(f"missing {path}")
    return sorted(entry["slug"] for entry in json.loads(path.read_text(encoding="utf-8")))


def _tabs(root: Path, build: str, class_slug: str) -> list[AddonTab]:
    path = root / build / "talents" / f"{class_slug}.json"
    if not path.exists():
        raise AddonDataError(f"missing {path}")
    file = json.loads(path.read_text(encoding="utf-8"))
    if file["build"] != build:
        raise AddonDataError(
            f"{path} says build {file['build']}, not {build}; re-run normalize for this build"
        )
    tabs: list[AddonTab] = []
    for tree in sorted(file["trees"], key=lambda tree: tree["position"]):
        talents = [
            AddonTalent(
                name=talent["name"],
                tier=talent["tier"] + TAB_BASE,
                column=talent["column"] + TAB_BASE,
                max_rank=talent["max_rank"],
                node=talent["id"],
            )
            for talent in tree["talents"]
        ]
        cells = {(talent.tier, talent.column) for talent in talents}
        if len(cells) != len(talents):
            raise AddonDataError(
                f"{path} tree {tree['name']!r} has two talents in one tier/column cell; "
                f"the addon keys the client's talents by that pair and cannot tell them apart"
            )
        tabs.append(AddonTab(name=tree["name"], talents=talents))
    return tabs


#: The raid build code's shape: FS1:<build>:<class>:<race>:<tree>/<tree>/<tree>:<glyphs>.
RAID_BUILD_TREES_FIELD = 4
RAID_BUILD_TREE_COUNT = 3


def _tree_points(code: str) -> tuple[int, int, int]:
    """Each tree's points in a raid build code (one digit per talent rank)."""
    fields = code.split(":")
    trees = []
    if len(fields) > RAID_BUILD_TREES_FIELD:
        trees = fields[RAID_BUILD_TREES_FIELD].split("/")
    if len(trees) != RAID_BUILD_TREE_COUNT or not all(tree.isdigit() for tree in trees):
        raise AddonDataError(f"raid build {code!r} does not hold three trees of digits")
    a, b, c = (sum(int(rank) for rank in tree) for tree in trees)
    return a, b, c


def _raid_builds(curated_dir: Path) -> dict[str, AddonRaidBuild]:
    """data/curated/raid-builds.json as each raid build's tree points, keyed by spec and by
    `<spec>:<style>` for a playstyle's own build."""
    path = curated_dir / "raid-builds.json"
    if not path.exists():
        raise AddonDataError(f"missing {path}")
    out: dict[str, AddonRaidBuild] = {}
    for spec, entry in json.loads(path.read_text(encoding="utf-8")).items():
        out[spec] = AddonRaidBuild(points=_tree_points(entry["build"]))
        for style, styled in (entry.get("styles") or {}).items():
            out[f"{spec}:{style}"] = AddonRaidBuild(points=_tree_points(styled["build"]))
    return dict(sorted(out.items()))


def _spec_icons(root: Path, build: str, curated_dir: Path) -> dict[str, str]:
    """Each spec's icon as the site's planner draws it (pipeline.specs.
    spec_icons, the rule specs.ts is generated from), for every class whose
    talent trees the build directory holds (a real build holds all nine)."""
    talents = root / build / "talents"
    specs = [s for s in load_specs(curated_dir) if (talents / f"{s.class_slug}.json").exists()]
    return spec_icons(specs, root / build) if specs else {}


def _hands(row: dict | None) -> AddonHands | None:
    """A spec's `hands` (sim/cmd/dps-per-point/hands.go) as the addon reads
    them: the three terms, the gap and the reference weapons; the standard
    errors stay in the JSON."""
    if not row:
        return None
    refs = row["references"]

    def ref(key: str) -> AddonHandRef:
        return AddonHandRef(weapon_dps=refs[key]["weapon_dps"], stats=refs[key].get("stats") or {})

    return AddonHands(
        two_hand=row["two_hand_weapon_dps"],
        main_hand=row["main_hand_weapon_dps"],
        off_hand=row["off_hand_weapon_dps"],
        gap=row["gap"],
        refs=AddonHandRefs(
            two_hand=ref("two_hand"), main_hand=ref("main_hand"), off_hand=ref("off_hand")
        ),
    )


def _dps_per_point(root: Path, build: str) -> dict[str, AddonDpsPerPoint]:
    """data/builds/<build>/dps-per-point.json, which sim/cmd/dps-per-point
    writes: each spec's DPS (HPS for a healer) per point of its reference
    stat. Empty when the file does not exist; a spec missing from it (every
    tank) simply has no entry, and the addon falls back to "score" units."""
    path = root / build / "dps-per-point.json"
    if not path.exists():
        return {}
    file = json.loads(path.read_text(encoding="utf-8"))
    return {
        spec: AddonDpsPerPoint(
            reference=entry["reference"],
            dps=entry["dps"],
            healing=entry["healing"],
            weapon_dps=entry.get("weapon_dps", 0.0),
            hands=_hands(entry.get("hands")),
        )
        for spec, entry in sorted(file.items())
    }


def build_addon_data(
    build: str,
    root: Path = Path("builds"),
    curated_dir: Path = Path("curated"),
) -> AddonData:
    classes = {
        slug: AddonClass(tabs=_tabs(root, build, slug)) for slug in _class_slugs(root, build)
    }
    gate = load_style_gate(curated_dir)
    weights = gate_keys(
        {key: entry.weights for key, entry in load_weights(curated_dir).items()}, gate
    )
    bis = build_bis_tables(root, build, gate)
    bis_names, bis_dps = build_bis_items(root, build, bis.bare, bis.raid)
    enchant_plans, enchant_records = build_enchant_plans(root, build, curated_dir, list(bis.bare))
    return AddonData(
        build=build,
        classes=classes,
        weights=weights,
        bis=bis.bare,
        bis_raid=bis.raid,
        bis_conditions=bis.conditions,
        raid_builds=gate_keys(_raid_builds(curated_dir), gate),
        spec_icons=_spec_icons(root, build, curated_dir),
        dps_per_point=_dps_per_point(root, build),
        encounter_needs=load_encounter_needs(root, build, curated_dir),
        consumables=load_consumables(root, build, curated_dir),
        bis_names=bis_names,
        bis_dps=bis_dps,
        bis_sources=build_bis_sources(bis.bare, bis.raid),
        enchant_plans=enchant_plans,
        enchant_records=enchant_records,
        bis_unconfirmed_skips=bis.skips,
        spec_styles=addon_spec_styles(curated_dir, root / build),
    )


def write_addon_data(
    build: str,
    root: Path = Path("builds"),
    out_root: Path | None = None,
    curated_dir: Path = Path("curated"),
    data: AddonData | None = None,
) -> Path:
    """`data` is build_addon_data's output when the caller already has it."""
    path = (out_root or root) / build / "addon-data.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    write_model(data or build_addon_data(build, root=root, curated_dir=curated_dir), path)
    return path


def check_addon_data(
    build: str,
    root: Path = Path("builds"),
    curated_dir: Path = Path("curated"),
    data: AddonData | None = None,
) -> bool:
    """True when the committed copy has drifted from build_addon_data's output
    (`data`, when the caller already has it).

    Compares parsed JSON rather than raw text so formatting-only drift (key
    order, whitespace) is not mistaken for content drift.
    """
    import tempfile

    with tempfile.TemporaryDirectory() as directory:
        expected = write_addon_data(
            build, root=root, out_root=Path(directory), curated_dir=curated_dir, data=data
        )
        wanted = json.loads(expected.read_text(encoding="utf-8"))
    path = root / build / "addon-data.json"
    return not path.exists() or json.loads(path.read_text(encoding="utf-8")) != wanted
