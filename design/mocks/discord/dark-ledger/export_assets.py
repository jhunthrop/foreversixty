"""Exports the dark ledger art the Go renderers draw (design/mocks/apps/dark-ledger/native-assets.md, Discord column).

  web/public/art/book/seal-400.png           the painted oxblood LX seal at 400 px as PNG: the Discord footer icon
                                             and webhook avatar (Discord draws no WebP avatars), and the Go cards' seal
  api/internal/brand/art/ledger-corner-*.png the gilt corner (design/mocks/_ledger/ledger-corner.svg, top left) at the
                                             sheet's 44 and the guild card's 72 CSS px, both at 2x

make sheet-assets then copies the seal into api/internal/brand/art like every other site file (ArtSources).

Run: python3 design/mocks/discord/dark-ledger/export_assets.py
"""
from __future__ import annotations

import sys
import tempfile
from pathlib import Path

import cairosvg
from PIL import Image

REPO = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(REPO / "design/mocks/web/torn-nav"))
import real_art  # noqa: E402  the book's own seal cut, so the seal matches the site's seal-256.webp

SEAL_SOURCE = "lx-seal-v5-source.jpeg"
SEAL_PX = 400
CORNER_SVG = REPO / "design/mocks/_ledger/ledger-corner.svg"
CORNER_CSS_PX = (44, 72)
SCALE = 2


def export_seal(dst: Path) -> Path:
    with tempfile.TemporaryDirectory() as tmp:
        cut = Path(tmp) / "seal.webp"
        real_art.cut_seal(SEAL_SOURCE, cut, SEAL_PX)
        Image.open(cut).convert("RGBA").save(dst, optimize=True)
    return dst


def export_corners(out_dir: Path) -> list[Path]:
    written = []
    for css in CORNER_CSS_PX:
        px = css * SCALE
        dst = out_dir / f"ledger-corner-{px}.png"
        cairosvg.svg2png(url=str(CORNER_SVG), write_to=str(dst), output_width=px, output_height=px)
        written.append(dst)
    return written


if __name__ == "__main__":
    for p in [export_seal(REPO / "web/public/art/book/seal-400.png"), *export_corners(REPO / "api/internal/brand/art")]:
        print(p.relative_to(REPO))
