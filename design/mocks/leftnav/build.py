#!/usr/bin/env python3
"""Left-nav app shell mock (owner 2026-12-06): writes design/mocks/web/leftnav/index.html.

Everything is the live round-5 system, never redrawn: the painted seal and art from
web/public/art, the faces from web/src/assets/fonts, the owner's icon set from
design/assets/icons/ui (inlined so it paints in currentColor), the tokens from
web/src/styles/tokens.css, crests and faction logos from web/public/icons/hd, item icons from
the build's icon folder. Run: python3 design/mocks/leftnav/build.py
"""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "design/mocks/web/leftnav/index.html"
ICONS = ROOT / "design/assets/icons/ui"
TEMPLATE = Path(__file__).with_name("template.html")


def icon(name: str) -> str:
    """The owner's icon, inlined: its viewBox and paths in currentColor."""
    path = ICONS / f"{name}.svg"
    if not path.exists():
        path = ICONS / "line" / f"{name}.svg"
    svg = path.read_text()
    view_box = re.search(r'viewBox="([^"]+)"', svg).group(1)
    inner = re.sub(r"^.*?<svg[^>]*>|</svg>\s*$", "", svg, flags=re.S)
    return f'<svg class="ic" viewBox="{view_box}" aria-hidden="true">{inner}</svg>'


def main() -> None:
    html = TEMPLATE.read_text()
    html = re.sub(r"\{\{icon:([a-z-]+)\}\}", lambda m: icon(m.group(1)), html)
    missing = re.findall(r"\{\{[^}]+\}\}", html)
    if missing:
        raise SystemExit(f"unfilled placeholders: {missing}")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(html)
    print(OUT.relative_to(ROOT))


if __name__ == "__main__":
    main()
