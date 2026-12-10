"""The dark ledger's LX seal for every surface outside the web: one source with the site.

The site's mark (web/src/lib/ui/seal.ts) is the oxblood seal v5: the painted seal above 24 px, the flat trace
(web/public/art/book/seal-flat.svg, the favicon) at 24 px and below. Both come from the owner's art in
design/assets/art/source, cut and traced by design/mocks/web/torn-nav (real_art.seal_image, export_book.py);
this module only hands the same images to the companion's icons, the Mac disk image and the addon's list icon.
The seal is never redrawn: the painted one is the owner's render cut to its ring, the flat one the site's SVG
rendered straight at each size (cairosvg), never a downscale.

    python3 tools/art/brand_seal.py

writes the addon's list icon (addon/ForeverSixty/icon.png, the TOC's IconTexture) from the painted seal.
"""
import io
import sys
from pathlib import Path

import cairosvg
from PIL import Image

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / 'design/mocks/web/torn-nav'))
import real_art  # noqa: E402  (the site's seal cut: one source with web/public/art/book)

PAINTED_SOURCE = 'lx-seal-v5-source.jpeg'
FLAT_SVG = REPO / 'web/public/art/book/seal-flat.svg'
# The owner's app tile (2026-12-08): the painted seal on the chrome leather, edge to edge. The Mac icon's tile.
APP_TILE = real_art.SOURCE / 'app-icon-v5-source.jpeg'
# The flat seal up to this many pixels, the painted one above (web/src/lib/ui/seal.ts FLAT_MAX_PX).
FLAT_MAX_PX = 24
ADDON_LIST_ICON = REPO / 'addon/ForeverSixty/icon.png'
ADDON_LIST_ICON_PX = 64


def painted(px: int) -> Image.Image:
    """The painted seal v5, full bleed, at px."""
    return real_art.seal_image(PAINTED_SOURCE, px).convert('RGBA')


def flat(px: int) -> Image.Image:
    """The flat seal v5 rendered at px."""
    png = cairosvg.svg2png(url=str(FLAT_SVG), output_width=px, output_height=px)
    return Image.open(io.BytesIO(png)).convert('RGBA')


def seal(px: int) -> Image.Image:
    """The seal a surface shows at px: flat at FLAT_MAX_PX and below, painted above, as the site does."""
    return flat(px) if px <= FLAT_MAX_PX else painted(px)


def app_tile() -> Image.Image:
    """The owner's square app tile (seal on leather), at its own size."""
    return Image.open(APP_TILE).convert('RGB')


def main() -> None:
    painted(ADDON_LIST_ICON_PX).save(ADDON_LIST_ICON, optimize=True)
    print(ADDON_LIST_ICON.relative_to(REPO))


if __name__ == '__main__':
    main()
