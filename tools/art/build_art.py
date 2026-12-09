"""The web's copy of the owner's round-5 art, seals and paperdoll frame (design/specs/2026-11-09-directions.md).

    python3 tools/art/build_art.py

Reads design/assets (the owner's sources) and the mock pipeline's processing (design/mocks/directions: art.py for the
periodic, band-shaped ground tile; paperdoll/ for the cleaned frame and slots.json), and writes every file the site
serves under web/public/art plus web/src/lib/ui/paperdoll-slots.json, and the desktop companion's copy of the ledger
art (companion/ui/art, embedded in its binary). web/src/lib/ui/assets.ts is the one module that
names these files; pages never hard-code a path. The build is deterministic: run twice, the outputs are identical.

Generated art is the owner's explicit choice (2026-11-09): background only, never captioned as a screenshot.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image

REPO = Path(__file__).resolve().parents[2]
DESIGN = REPO / 'design'
DIRECTIONS = DESIGN / 'mocks/directions'
OUT = REPO / 'web/public/art'
SLOTS_OUT = REPO / 'web/src/lib/ui/paperdoll-slots.json'
COMPANION_OUT = REPO / 'companion/ui/art'
# The companion window wears the dark ledger: the chrome leather tile, the torn edges, the ornate plate's gilt frame
# and the painted seal, byte for byte the site's files (written by design/mocks/web/torn-nav/export_book.py and
# design/mocks/web/dark-ledger/make_frames.py).
COMPANION_ART = ('book/leather.webp', 'book/tear-v.svg', 'book/tear-h.svg', 'book/seal.webp', 'ledger/frame-ornate.svg')

sys.path.insert(0, str(DIRECTIONS))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from art import ground_tile  # noqa: E402  (the mock pipeline's tile: one source for mocks, web and apps)
from flat_seal import SMALL_SVG, TINY_SVG  # noqa: E402  (the flat seal the addon and companion still read)

WEBP_QUALITY = 80
# Each art file at the widths the site asks for (lib/ui/assets.ts: the phone width, then the desktop width).
ART = {
    'band': ('art/blue-band.jpeg', (1200, 2400)),
    'hero': ('art/hero-road-camp-wide.jpeg', (1200, 2400)),
    'cave': ('art/raid-panel-cave.jpeg', (800, 1600)),
}
# The web's seal, favicon.svg, favicon.ico and apple-touch-icon.png are the book's oxblood seal (book spec 0),
# written by design/mocks/web/torn-nav/export_book.py. Here only what other surfaces still read until their Batch C
# lanes: seal-400.png is the Discord webhook avatar and footer icon (api/internal/notify), the Go cards' seal (make
# sheet-assets copies it into api/internal/brand/art) and the apps' bundled seal; the flat seal's SVGs under art/
# are read by the addon icons (web/scripts/gen-addon-icons.mjs) and the companion.
SEAL_VERSION = 'v4'
FAVICONS = {'seal-400.png': (f'logo/lx-seal-{SEAL_VERSION}-512.png', 400)}
FLAT_SVGS = {'art/seal-flat-small.svg': SMALL_SVG, 'art/seal-flat-tiny-bold.svg': TINY_SVG}
OG_SIZE, OG_BOX = (1200, 630), (1180, 480, 2600, 1225)  # art_crops.py: the glow over the pass, the road's head
# The apps' art (lane M0): the screen ground, the band behind the bars, Home's hero and the raid card's cave, each at
# 1200 px, a 393 pt phone at 3x (the cave runs at 160% of a card about 360 pt wide, so 1200 holds 2x).
APPS_OUT = REPO / 'apps/shared/brand/art'
APPS_ART = {'band': ('art/blue-band.jpeg', 1200), 'hero': ('art/hero-road-camp-wide.jpeg', 1200),
            'cave': ('art/raid-panel-cave.jpeg', 1200)}
APPS_JPEG_QUALITY = 84  # the mocks' (art.JPEG_QUALITY)


def source(rel: str) -> Path:
    path = DESIGN / 'assets' / rel
    if not path.exists():
        raise FileNotFoundError(f'{path} not found')
    return path


def save_webp(im: Image.Image, name: str) -> None:
    im.save(OUT / name, 'WEBP', quality=WEBP_QUALITY, method=6)


def scaled(im: Image.Image, width: int) -> Image.Image:
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)


def build_art() -> None:
    save_webp(ground_tile(), 'ground.webp')
    for key, (rel, widths) in ART.items():
        im = Image.open(source(rel)).convert('RGB')
        for width in widths:
            save_webp(scaled(im, width), f'{key}-{width}.webp')
    og = Image.open(source('art/social-banner-valley.jpeg')).convert('RGB').crop(OG_BOX).resize(OG_SIZE, Image.LANCZOS)
    og.save(OUT / 'og-art.jpg', 'JPEG', quality=86, optimize=True)


def compress_png(path: Path) -> None:
    """pngquant (quality 90 to 100, kept only if smaller) then lossless oxipng; both on PATH (brew install)."""
    subprocess.run(['pngquant', '--quality=90-100', '--skip-if-larger', '--force', '--strip',
                    '--output', str(path), str(path)], check=False)
    subprocess.run(['oxipng', '-o', '4', '--strip', 'safe', '-q', str(path)], check=True)


def build_seals() -> None:
    for name, (rel, px) in FAVICONS.items():
        path = REPO / 'web/public' / name
        Image.open(source(rel)).convert('RGBA').resize((px, px), Image.LANCZOS).save(path)
        compress_png(path)
    for name, svg in FLAT_SVGS.items():
        shutil.copyfile(svg, REPO / 'web/public' / name)


def build_paperdoll() -> None:
    """The slot boxes. The frame itself is the book's warm interim (export_book.py), never the cold original."""
    slots = json.loads((DIRECTIONS / 'paperdoll/slots.json').read_text())
    SLOTS_OUT.write_text(json.dumps(slots, indent=1) + '\n')


def build_companion() -> None:
    for name in COMPANION_ART:
        (COMPANION_OUT / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(OUT / name, COMPANION_OUT / name)


def build_apps_art() -> None:
    """The apps' copy (apps/shared/brand/art): JPEG, which both asset pipelines read, the ground tile at its one size
    and each painting at the phone width that covers a 3x screen. iOS bundles the folder (project.yml), Android copies
    it into res/drawable-nodpi (the forever.bundled-data plugin); the seal stays web/public/seal-400.png."""
    APPS_OUT.mkdir(parents=True, exist_ok=True)
    ground_tile().convert('RGB').save(APPS_OUT / 'ground.jpg', 'JPEG', quality=APPS_JPEG_QUALITY, optimize=True)
    for key, (rel, width) in APPS_ART.items():
        im = scaled(Image.open(source(rel)).convert('RGB'), width)
        im.save(APPS_OUT / f'{key}.jpg', 'JPEG', quality=APPS_JPEG_QUALITY, optimize=True)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    build_art()
    build_seals()
    build_paperdoll()
    build_companion()
    build_apps_art()
    for path in [*sorted(OUT.iterdir()), *sorted(APPS_OUT.iterdir())]:
        print(f'{path.relative_to(REPO)}  {path.stat().st_size // 1024} KB')


if __name__ == '__main__':
    main()
