#!/usr/bin/env python3
"""Top bar mocks (spec design/specs/2026-12-07-top-bar.md): writes design/mocks/web/topbar/index.html.

Extends the left-nav mock (design/mocks/leftnav): the same round-5 tokens, painted seal, art, crests,
boost badges and the owner's icon set (design/assets/icons/ui), inlined so they paint in currentColor.
The bell and the envelope are not in the owner's set yet: icons/ holds solid versions drawn for this
mock in the nav's filled style until the owner's glyphs land. One page draws every state from its query string
(see the query reference at the top of template.html's script);
design/mocks/topbar/shoot.mjs screenshots them. Run: python3 design/mocks/topbar/build.py
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
OUT = ROOT / "design/mocks/web/topbar/index.html"
UI_ICONS = ROOT / "design/assets/icons/ui"
LOCAL_ICONS = HERE / "icons"

FILLED = ("home", "bis", "guides", "tier-list", "sim", "planner", "upload", "logs", "rankings", "guild", "search",
          "character", "paste-export", "premium", "manage", "setup", "account", "sign-out")
LINE = ("chevron-down", "chevron-right", "close", "menu", "target", "check")
STAND_INS = ("bell", "envelope")


def _parts(svg: str) -> tuple[str, str]:
    view_box = re.search(r'viewBox="([^"]+)"', svg).group(1)
    inner = re.sub(r"^.*?<svg[^>]*>|</svg>\s*$", "", svg.strip(), flags=re.S)
    return view_box, inner


def filled(name: str, path: Path | None = None) -> str:
    """A filled glyph (the owner's, or a stand-in from icons/), painted in currentColor."""
    view_box, inner = _parts((path or UI_ICONS / f"{name}.svg").read_text())
    return f'<svg class="ic" viewBox="{view_box}" aria-hidden="true">{inner}</svg>'


def line(path: Path) -> str:
    """A line glyph: the stroke lives on the root, so it is kept there."""
    view_box, inner = _parts(path.read_text())
    return (f'<svg class="ic ln" viewBox="{view_box}" fill="none" stroke="currentColor" stroke-width="2" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{inner}</svg>')


def icons() -> dict[str, str]:
    table = {name: filled(name) for name in FILLED}
    table |= {name: line(UI_ICONS / "line" / f"{name}.svg") for name in LINE}
    table |= {name: filled(name, LOCAL_ICONS / f"{name}.svg") for name in STAND_INS}
    return table


def main() -> None:
    html = (HERE / "template.html").read_text()
    marker = "/*{{ICONS}}*/"
    if marker not in html:
        raise SystemExit(f"template lost its {marker} marker")
    html = html.replace(marker, json.dumps(icons()))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(html)
    print(OUT.relative_to(ROOT))


if __name__ == "__main__":
    main()
