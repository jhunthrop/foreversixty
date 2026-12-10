"""Generate the starter coach personas (design spec section 8.2).

A starter says what the spec's raid data says and nothing more, spoken as the best player of the
spec, never about the site or the file. Output is deterministic.

"Who they are" is frozen: it is read back from the committed persona the generator is
regenerating, because the guide paragraph it was first written from is gone (raid first,
2026-12-10). Everything else comes from the raid preset, the consumable catalogue and the spec list.

    python tools/coach/persona_starter.py --spec mage-frost --out data/curated/coach/mage-frost.md
    python tools/coach/persona_starter.py --all
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any

from starter_kit import ALL_CODES, ROLE_CODES, consumable_paragraph, drills, mistakes

__all__ = ["ALL_CODES", "ROLE_CODES"]

TOOLS_DIR = Path(__file__).resolve().parent
REPO = TOOLS_DIR.parent.parent
COACH_DIR = REPO / "data" / "curated" / "coach"
SPECS_PATH = "data/curated/specs.json"
CATALOGUE_PATH = "logs/engine/mechanics/consumables/catalogue.json"
RAID_CONSUMES_PATH = "sim/request/raid-consumes.json"
PRESETS_PATH = "data/curated/presets.json"
FULL_SPECS = frozenset({"warrior-fury", "priest-holy", "warrior-protection"})
STARTER_VERSION = "starter edition"
# The recorded wow-player read of every starter (design/reviews/2026-10-27-log-coach-personas), pinned
# so regeneration is deterministic. Change it only when a new read is recorded.
REVIEWED = "wow-player, 2026-10-28"
WHO_HEADING = "## Who they are"


def load_json(relative: str) -> Any:
    return json.loads((REPO / relative).read_text(encoding="utf-8"))


def spec_row(slug: str) -> dict[str, Any]:
    for row in load_json(SPECS_PATH):
        if row["spec"] == slug:
            return row
    raise SystemExit(f"unknown spec {slug!r}: not in {SPECS_PATH}")


def spec_slugs() -> list[str]:
    return [row["spec"] for row in load_json(SPECS_PATH)]


def persona_path(slug: str) -> str:
    return f"data/curated/coach/{slug}.md"


def section_after(text: str, heading: str) -> str:
    start = text.index(heading) + len(heading)
    rest = text[start:]
    following = re.search(r"^## ", rest, re.MULTILINE)
    return rest[: following.start()] if following else rest


def overview(row: dict[str, Any]) -> str:
    """The committed persona's "Who they are" paragraph, frozen."""
    path = persona_path(row["spec"])
    text = (REPO / path).read_text(encoding="utf-8")
    if WHO_HEADING not in text:
        raise SystemExit(f"{path}: no {WHO_HEADING!r} section to keep")
    paragraph = section_after(text, WHO_HEADING).strip()
    if not paragraph:
        raise SystemExit(f"{path}: the {WHO_HEADING!r} section is empty")
    return paragraph


def know_section(row: dict[str, Any], catalogue: dict[str, Any]) -> str:
    slug, role = row["spec"], row["role"]
    return "\n\n".join([
        "**The mistakes to look for, by finding.**\n" + "\n".join(mistakes(slug, role, catalogue)),
        "**Consumables and world buffs.** " + consumable_paragraph(slug, role, catalogue),
    ])


def drills_section(row: dict[str, Any], catalogue: dict[str, Any]) -> str:
    return "\n".join(f"- drill.{code}: {text}" for code, text in drills(row["spec"], row["role"], catalogue))


def front_matter(row: dict[str, Any]) -> str:
    sources = [persona_path(row["spec"]), RAID_CONSUMES_PATH, PRESETS_PATH, CATALOGUE_PATH, SPECS_PATH]
    listed = "\n".join(f"  - {s}" for s in sources)
    return (
        f"---\nspec: {row['spec']}\nrole: {row['role']}\nstatus: starter\n"
        f"version: {STARTER_VERSION}\nsources:\n{listed}\nreviewed: {REVIEWED}\n---\n"
    )


def render(slug: str) -> str:
    row = spec_row(slug)
    catalogue = load_json(CATALOGUE_PATH)
    voice = (TOOLS_DIR / "voice.md").read_text(encoding="utf-8").strip()
    return (
        f"{front_matter(row)}\n{WHO_HEADING}\n\n{overview(row)}\n\n"
        f"## What they know\n\n{know_section(row, catalogue)}\n\n"
        f"## Drills\n\n{drills_section(row, catalogue)}\n\n"
        f"## Voice\n\n{voice}\n"
    )


def write_starter(slug: str, out: Path) -> None:
    if slug in FULL_SPECS:
        raise SystemExit(f"{slug} is a full persona; not generated")
    text = render(slug)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(text, encoding="utf-8")


def write_all(out_dir: Path) -> list[str]:
    slugs = [s for s in spec_slugs() if s not in FULL_SPECS]
    for slug in slugs:
        write_starter(slug, out_dir / f"{slug}.md")
    return slugs


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--spec", help="spec slug, e.g. mage-frost")
    group.add_argument("--all", action="store_true", help="every spec that is not a full persona")
    parser.add_argument("--out", type=Path, help="output file (--spec) or directory (--all)")
    args = parser.parse_args()
    if args.all:
        write_all(args.out or COACH_DIR)
    else:
        write_starter(args.spec, args.out or COACH_DIR / f"{args.spec}.md")


if __name__ == "__main__":
    main()
