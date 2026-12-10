"""Spell icons for the addon and the site, from the curated APLs, the coach and the raid cover.

`compute_spell_icons` resolves an icon for every spell id a curated rotation casts, every
rank of its family, and the ids the coach, the raid cover grid and the spec forms name, off
the client's own `raw/` tables; `write_spell_icons` commits the map as
`builds/<build>/spellicons.json` so later runs need no `raw/`.
"""

from __future__ import annotations

import json
import re
from collections.abc import Callable
from pathlib import Path
from typing import Any

from pipeline.csvio import read_csv
from pipeline.icons import PLACEHOLDER_ICON, icon_names, resolve_icon
from pipeline.spelltext import SpellText, load_spell_text


class AddonRotationError(SystemExit):
    """A curated APL or spellranks file says something the generator will not publish."""


def _class_slug(spec: str) -> str:
    return spec.split("-", 1)[0]


def _family_ids(spellranks: dict, class_slug: str) -> dict[str, list[int]]:
    """Spell family name -> its rank ids, Ahn'Qiraj book ranks left out (no trainer
    teaches one). A level-0 row is an alternate id the client carries with no learn
    level of its own (Rapid Fire's 28755 beside the real 3045); it is kept only when the
    family states no level at all."""
    families: dict[str, list[int]] = {}
    for name, ranks in spellranks.get("classes", {}).get(class_slug, {}).items():
        trained = [rank for rank in ranks if not rank.get("book")]
        levelled = [rank for rank in trained if rank["level"] > 0]
        families[name] = [rank["id"] for rank in levelled or trained]
    return families


def apl_cast_spell_ids(rotation: object) -> set[int]:
    """Every spell id a curated rotation casts, anywhere in it: the pre-pull
    actions (the guide's opener: a warlock's Summon Imp, a druid's Prowl) as
    well as the priority list, whether or not a rank family resolves it."""
    ids: set[int] = set()
    if isinstance(rotation, dict):
        cast = rotation.get("castSpell")
        if isinstance(cast, dict) and isinstance(cast.get("spellId"), dict):
            spell_id = cast["spellId"].get("spellId")
            if isinstance(spell_id, int) and not isinstance(spell_id, bool):
                ids.add(spell_id)
        for value in rotation.values():
            ids |= apl_cast_spell_ids(value)
    elif isinstance(rotation, list):
        for value in rotation:
            ids |= apl_cast_spell_ids(value)
    return ids


def _resolve_icon(spell_id: int, icon_of: Callable[[int], str] | None) -> str:
    """The spell's icon via `icon_of`, `compute_spell_icons`' lookup off the
    client's own tables. `icon_of` is `None` for a build with no `raw/`: the
    placeholder is what every other icon-bearing field in this pipeline emits
    for "nothing to resolve" (`pipeline.icons.resolve_icon`'s own doc), never
    an empty string, which would put `icons/.webp` in the output.
    """
    if icon_of is None:
        return PLACEHOLDER_ICON
    return icon_of(spell_id)


#: The client tables a spell's icon needs, straight off `raw/` --
#: the same five `pipeline.normalize.__init__` already reads to build a
#: talent's own icon (`load_spell_text` for `SpellMisc.SpellIconFileDataID`,
#: `icon_names` for `ManifestInterfaceData`). Read only by
#: `compute_spell_icons` below -- the one function in this module that
#: still touches `raw/` at all.
_ICON_RAW_TABLES = (
    "Spell.csv",
    "SpellMisc.csv",
    "SpellEffect.csv",
    "SpellDuration.csv",
    "ManifestInterfaceData.csv",
)


def _load_client_spell_tables(raw: Path) -> tuple[SpellText | None, dict[int, str] | None]:
    """`(spell_text, icon_names)` off `build/raw/`, or `(None, None)` when
    this build has no `raw/` at all, or is missing one of the five tables.
    `compute_spell_icons` is the only caller: it needs these to resolve a
    spell's icon from the client's own tables in the first place,
    at the one point in the pipeline (`python -m pipeline icons`) raw/ is
    guaranteed to actually be there."""
    if not raw.exists() or not all((raw / name).exists() for name in _ICON_RAW_TABLES):
        return None, None
    spell_text = load_spell_text(
        read_csv(raw / "Spell.csv"),
        read_csv(raw / "SpellMisc.csv"),
        read_csv(raw / "SpellEffect.csv"),
        read_csv(raw / "SpellDuration.csv"),
    )
    icons = icon_names(read_csv(raw / "ManifestInterfaceData.csv"))
    return spell_text, icons


def compute_spell_icons(
    root: Path, build: str, curated_dir: Path = Path("curated")
) -> dict[int, str]:
    """spell id -> icon name for every id a curated rotation casts, every
    rank of its family, and the ids the coach, the raid cover grid and the
    spec forms name, read straight off this build's `raw/` client tables.

    This is the one function in this module that still needs `raw/` at
    all: `pipeline.icons.icons_for_build` (the step that already requires
    `raw/`, to download icon art) calls this and persists the result at
    `builds/<build>/spellicons.json` (`write_spell_icons`); every later
    reader takes that committed file, never `raw/` itself, so a plain
    checkout with no `raw/` CSVs sees the same real icons the fetch job saw.

    A build whose `raw/` is missing or incomplete resolves every id to
    the placeholder (`_resolve_icon`'s own fallback) rather than refusing;
    `write_spell_icons` would then commit an all-placeholder file, which is
    a visible regression, not a silent one, and no worse than what this
    build already had before `raw/` was fetched at all.

    Sorted by id on return: small, deterministic, and a stable diff when a
    curated APL or spellranks.json changes which ids are referenced.

    Player-review sweep 15 (2026-09-30) flagged this join as wrong for
    Heroic Strike (all 9 ranks: 78, 284, 285, 1608, 11564-11567, 25286) and
    Rend (all 7 ranks: 772, 6546-6548, 11572-11574) -- both resolve to a
    Rogue ability's icon file (Ambush's 132282/ability_rogue_ambush, Gouge's
    132155/ability_gouge). Sweep 16 re-fetched SpellMisc.csv and
    ManifestInterfaceData.csv fresh from wago.tools for both this build and
    Classic Era 1.15.9.70003, and cross-checked Wowhead Classic's own
    rendered icondb id for the same spell ids: all four sources agree, on
    both ability's every rank. This is a real, longstanding Classic client
    quirk (these two Vanilla abilities' base SpellMisc rows have carried a
    borrowed Rogue icon file since at least 1.12), not a join bug -- see
    test_known_spells_pin_to_their_verified_client_icon, which pins it
    (tenet 8) so a future sweep does not re-file the same false positive.
    """
    spellranks_path = root / build / "spellranks.json"
    if not spellranks_path.exists():
        raise AddonRotationError(f"missing {spellranks_path}")
    spellranks = json.loads(spellranks_path.read_text(encoding="utf-8"))
    spell_text, icon_lookup = _load_client_spell_tables(root / build / "raw")
    icon_of = (
        (
            lambda spell_id: resolve_icon(
                spell_text.icon_file_id(spell_id), icon_lookup, f"rotation spell {spell_id}"
            )
        )
        if spell_text is not None and icon_lookup is not None
        else None
    )

    apl_dir = curated_dir / "apl"
    specs = sorted(path.stem for path in apl_dir.glob("*.json")) if apl_dir.exists() else []
    icons: dict[int, str] = {}
    for spec in specs:
        # Every cast the list names as written, pre-pull included, even a spell no rank family
        # resolves (a pet summon, Prowl, a talent spell such as Divine Favor).
        apl_text = (apl_dir / f"{spec}.json").read_text(encoding="utf-8")
        rotation = json.loads(apl_text).get("rotation", {})
        for spell_id in sorted(apl_cast_spell_ids(rotation)):
            icons.setdefault(spell_id, _resolve_icon(spell_id, icon_of))
    # Spells no rotation casts (a trainer spell such as Evocation):
    # `curated/extra-spell-icons.json` lists their ids so they get an icon too.
    extra_path = curated_dir / "extra-spell-icons.json"
    if extra_path.exists():
        extra = json.loads(extra_path.read_text(encoding="utf-8"))
        for spell_id in extra["spell_ids"]:
            icons.setdefault(spell_id, _resolve_icon(spell_id, icon_of))
        # An engine id the client's tables do not carry takes its own spell's other rank.
        for spell_id, client_row in extra.get("icon_rows", {}).items():
            icons[int(spell_id)] = _resolve_icon(client_row, icon_of)
    # The raid cover grid's spells (curated/raid-cover.json): each row draws its buff's or
    # debuff's icon, and the seal a judgement comes from.
    for spell_id in sorted(raid_cover_spell_ids(curated_dir)):
        icons.setdefault(spell_id, _resolve_icon(spell_id, icon_of))
    # Spells the log coach names (its rule files' core casts, auras, downranks, defensives):
    # the review's titles and chips show each one's icon, every rank.
    coach_ids = coach_spell_ids(curated_dir) | coach_persona_spell_ids(curated_dir, spellranks)
    for spell_id in sorted(coach_ids):
        icons.setdefault(spell_id, _resolve_icon(spell_id, icon_of))
    # The form spells that draw a spec the client gives no tree of its own (Cat Form for Feral,
    # Dire Bear Form for Feral Bear): pipeline.specs reads their icons from this file.
    from pipeline.specs import load_specs

    specs = load_specs(curated_dir) if (curated_dir / "specs.json").exists() else []
    for form_spell in sorted(s.form_spell for s in specs if s.form_spell is not None):
        icons.setdefault(form_spell, _resolve_icon(form_spell, icon_of))
    # Every rank of a family any of the above names: a page that downranks to the rank a
    # character's level has (Lesser Heal rank 1, spell 2050, on a level 1 Discipline card)
    # draws that rank's own icon, never the placeholder.
    for spell_id in sorted(rank_siblings(spellranks, set(icons))):
        icons.setdefault(spell_id, _resolve_icon(spell_id, icon_of))
    return dict(sorted(icons.items()))


def rank_siblings(spellranks: dict[str, Any], ids: set[int]) -> set[int]:
    """Every rank id of each `spellranks.json` family that has a rank in `ids`, `ids` excluded."""
    siblings: set[int] = set()
    for families in spellranks.get("classes", {}).values():
        for ranks in families.values():
            family = {row["id"] for row in ranks}
            if family & ids:
                siblings |= family - ids
    return siblings


def _collect_spell_ids(value: object, into: set[int]) -> None:
    """Every `spell_id` and `spell_ids` entry anywhere under `value`."""
    if isinstance(value, dict):
        for key, inner in value.items():
            if key == "spell_id" and isinstance(inner, int) and not isinstance(inner, bool):
                into.add(inner)
            elif key == "spell_ids" and isinstance(inner, list):
                into.update(i for i in inner if isinstance(i, int) and not isinstance(i, bool))
            else:
                _collect_spell_ids(inner, into)
    elif isinstance(value, list):
        for inner in value:
            _collect_spell_ids(inner, into)


def raid_cover_spell_ids(curated_dir: Path = Path("curated")) -> set[int]:
    """Every spell id `curated/raid-cover.json` names: each row's `spell_id` and each
    provider's `spell` (a judgement's seal, Demoralizing Roar). Empty without the file."""
    path = curated_dir / "raid-cover.json"
    if not path.exists():
        return set()
    ids: set[int] = set()
    for entry in json.loads(path.read_text(encoding="utf-8"))["entries"]:
        ids.add(entry["spell_id"])
        ids.update(p["spell"] for p in entry["providers"] if "spell" in p)
    return ids


def coach_spell_ids(curated_dir: Path = Path("curated")) -> set[int]:
    """Every spell id a log coach rule file (`curated/coach/*.json`) carries, every rank of
    every family, wherever the file holds one (`spell_id` or `spell_ids`). The coach's
    review names these spells with their icons, and no rotation need name them
    (Greater Heal, Bloodrage, Inner Fire), so `compute_spell_icons` adds them."""
    ids: set[int] = set()
    for path in sorted((curated_dir / "coach").glob("*.json")):
        _collect_spell_ids(json.loads(path.read_text(encoding="utf-8")), ids)
    return ids


def coach_persona_spell_ids(curated_dir: Path, spellranks: dict) -> set[int]:
    """Every rank of every class spell a log coach persona (`curated/coach/<spec>.md`) names
    by its family name: the heals the F5 rank finding reads (Greater Heal) appear in no rule
    file, only in the persona and the player's log. A family name matches as whole words,
    case and all; a stray match only adds an icon."""
    ids: set[int] = set()
    for path in sorted((curated_dir / "coach").glob("*.md")):
        text = path.read_text(encoding="utf-8")
        for name, family in _family_ids(spellranks, _class_slug(path.stem)).items():
            if re.search(rf"(?<![\w']){re.escape(name)}(?![\w'])", text):
                ids.update(family)
    return ids


def write_spell_icons(
    build: str, root: Path = Path("builds"), curated_dir: Path = Path("curated")
) -> Path:
    """Write `builds/<build>/spellicons.json`: `compute_spell_icons`'
    id -> icon map, committed like every other per-build JSON file
    (`spellranks.json` beside it) so a later run needs no `raw/` at all to
    read it back. Called by `python -m pipeline icons`, the step that
    already has `raw/` -- see `compute_spell_icons`'s own doc."""
    icons = compute_spell_icons(root, build, curated_dir)
    path = root / build / "spellicons.json"
    payload = {str(spell_id): icon for spell_id, icon in icons.items()}
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return path
