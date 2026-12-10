"""Renders the Forever Sixty seal into the companion's icons.

    python3 companion/tools/icons/render.py

The seal is the site's (web/src/lib/ui/seal.ts): the dark ledger's oxblood LX seal v5, handed over by
tools/art/brand_seal.py, the one source the companion, the disk image and the addon share with the web. It writes
only what something uses:
    internal/icon/assets/seal-tray-{off,on,warn,bad}.ico    Windows tray, embedded in the Windows binary (flat)
    internal/icon/assets/seal-tray-{off,on,warn,bad}.png    macOS menu bar and Linux tray, embedded there (flat)
    internal/icon/assets/seal.ico     the Windows exe's icon resource (go-winres): window, taskbar, Explorer
    internal/icon/assets/seal.icns    the macOS bundle's icon and the disk image's volume icon
                                      (tools/package-mac-companion.sh): Dock, Finder, the mounted disk
seal.ico and seal.icns are never embedded in the binary; each platform's go:embed (internal/icon) carries its
own tray images alone.

Every loose PNG is palette-quantized (pngquant at quality 90 to 100, dithered) and then losslessly recompressed
(oxipng), keeping the smaller of that and the plain encode. Needs pngquant and oxipng on PATH (brew install
pngquant oxipng) and cairosvg. The images inside an .ico or .icns stay 32-bit RGBA: Windows documents only that
for PNG icon entries, and Finder drew palette PNGs in an .icns as noise. The .icns is packed by Apple's
iconutil, so this runs on a Mac.

The tray is the flat seal at every size (the tray is 48 px and below, where the painted seal turns to mud). The
Windows exe icon takes the seal the site shows at each size: flat at 24 px and below, painted above. Windows and
Linux show the seal full bleed, as every round icon there is. macOS sets an app icon on Apple's grid: the owner's
app tile (the painted seal on the chrome leather, design/assets/art/source/app-icon-v5-source.jpeg) cut to the
rounded square at 824 of 1024 px over a soft shadow, so it stands the size of its Dock neighbours.

The tone dots take the window's tone colours from companion/ui/tokens.css (generated from
design/tokens/tokens.json; styles.css maps --tone-on, --tone-warn and --tone-bad to the same three), so
the tray and the Status headline never disagree. The build is deterministic: run twice, the outputs match.
"""
import io
import re
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

COMPANION = Path(__file__).resolve().parents[2]
REPO = COMPANION.parent
sys.path.insert(0, str(REPO / 'tools/art'))
import brand_seal  # noqa: E402  (the site's seal: one source for the web, the companion and the addon)
OUT = COMPANION / 'internal/icon/assets'
TOKENS_CSS = COMPANION / 'ui/tokens.css'

MAC_BODY = 824 / 1024  # Apple's macOS icon grid
MAC_CORNER = 185.4 / 824  # the grid's corner radius, as a share of the tile
# Windows draws the exe's icon at 16 to 64 px a scale step (small and large icons, 100 to 200 %) and takes 256 for
# Explorer's large views, scaling it down for 96 and 128.
ICO_SIZES = (16, 20, 24, 32, 40, 48, 64, 256)
TRAY_ICO_SIZES = (16, 20, 24, 32, 40, 48)  # Windows' tray at 100, 125, 150, 200, 250 and 300 %
TRAY_PNG_SIZE = 32  # macOS draws the menu-bar image at 16 pt (getlantern/systray): this is its 2x; Linux takes it too
DOT_RADIUS = 0.12  # of the icon's side
TONES = {'on': '--color-kill', 'warn': '--color-gold-hover', 'bad': '--color-wipe'}
RING = '--color-raised'  # the dot's ring, so it reads on a light taskbar and a dark one
# Apple's .iconset point sizes, each at 1x and 2x; iconutil (macOS only) packs them. No 1024 px (512 pt @2x): it
# alone would double the file, and nothing short of a 512 pt Finder icon on a Retina screen asks for it.
ICONSET_POINTS = (16, 32, 128, 256, 512)
ICONSET_MAX_PX = 512


def token(name: str) -> str:
    match = re.search(rf'^\s*{re.escape(name)}:\s*(#[0-9a-f]{{6}});', TOKENS_CSS.read_text(), re.M)
    if not match:
        raise ValueError(f'{TOKENS_CSS} has no hex {name}; run node design/tokens/build.mjs')
    return match.group(1)


def mac_seal(size: int) -> Image.Image:
    """The Mac app icon: the owner's app tile cut to the rounded square at 824/1024 with Apple's corner, and a
    soft shadow under it from 64 px up. A tile that fills the shape is what macOS 26 shows as it is; a bare round
    seal it puts on a white plate (owner, 2026-11-10)."""
    body = round(size * MAC_BODY)
    inset = (size - body) // 2
    scale = 4  # the corner is drawn large and reduced, for a clean edge at every size
    mask = Image.new('L', (body * scale, body * scale), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, body * scale - 1, body * scale - 1), radius=round(body * scale * MAC_CORNER), fill=255)
    mask = mask.resize((body, body), Image.LANCZOS)
    tile = brand_seal.app_tile().resize((body, body), Image.LANCZOS).convert('RGBA')
    tile.putalpha(mask)
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    if size >= 64:
        alpha = Image.new('L', (size, size), 0)
        alpha.paste(mask.point(lambda a: a * 3 // 10), (inset, inset + round(size * 0.012)))
        alpha = alpha.filter(ImageFilter.GaussianBlur(size * 0.012))
        canvas = Image.merge('RGBA', (*Image.new('RGB', (size, size)).split(), alpha))
    canvas.alpha_composite(tile, (inset, inset))
    return canvas


def with_dot(size: int, colour: str, ring: str) -> Image.Image:
    """The flat seal with a status dot at its lower right (companion premium spec, section 10.3), drawn at 4x."""
    scale = 4
    big = size * scale
    # A corner badge: about a quarter of the icon across with a ring of at least 3/4 px, its ring touching the
    # canvas edge, so it sits over the seal's rim at the bottom right and leaves the X clear.
    r, edge = size * DOT_RADIUS * scale, max(0.75, size / 24) * scale
    c = big - r - edge
    layer = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    draw.ellipse((c - r - edge, c - r - edge, c + r + edge, c + r + edge), fill=ring)
    draw.ellipse((c - r, c - r, c + r, c + r), fill=colour)
    out = brand_seal.flat(size)
    out.alpha_composite(layer.reduce(scale))  # a box average: no Lanczos ringing on the flat dot
    return out


PNGQUANT = ('pngquant', '--quality=90-100', '--speed=1', '--strip', '--force', '--output')
OXIPNG = ('oxipng', '--opt', 'max', '--strip', 'all', '--quiet')


def png_bytes(im: Image.Image) -> bytes:
    """The smallest faithful PNG: quantized when pngquant meets its quality floor, then recompressed losslessly."""
    buf = io.BytesIO()
    im.save(buf, 'PNG', optimize=True)
    plain = buf.getvalue()
    with tempfile.TemporaryDirectory() as tmp:
        src, out = Path(tmp) / 'in.png', Path(tmp) / 'out.png'
        src.write_bytes(plain)
        quantized = subprocess.run([*PNGQUANT, str(out), str(src)], capture_output=True).returncode == 0
        if not quantized:  # 99: the palette would miss the quality floor; keep every colour
            out.write_bytes(plain)
        subprocess.run([*OXIPNG, str(out)], check=True)
        best = out.read_bytes()
    return best if len(best) < len(plain) else plain


def rgba_png(im: Image.Image) -> bytes:
    """A 32-bit RGBA PNG, never a palette one: what icon containers are documented to hold. Its colours are first
    reduced to pngquant's palette (the painted leather and enamel would otherwise double the files past the size
    budget in internal/icon's tests), then it is written back as RGBA and oxipng recompresses it losslessly with
    the colour type kept (--nc)."""
    reduced = Image.open(io.BytesIO(png_bytes(im))).convert('RGBA')
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / 'out.png'
        reduced.save(out, 'PNG', optimize=True)
        subprocess.run([*OXIPNG, '--nc', str(out)], check=True)
        return out.read_bytes()


def ico(images: list[tuple[int, Image.Image]]) -> bytes:
    """ICONDIR, one ICONDIRENTRY per image, then PNG blobs (Windows reads PNG entries since Vista)."""
    blobs = [rgba_png(im) for _, im in images]
    head = struct.pack('<HHH', 0, 1, len(images))
    offset = 6 + 16 * len(images)
    for (size, _), blob in zip(images, blobs):
        side = 0 if size == 256 else size
        head += struct.pack('<BBBBHHII', side, side, 0, 0, 1, 32, len(blob), offset)
        offset += len(blob)
    return head + b''.join(blobs)


def icns() -> bytes:
    """Apple's own iconutil over a full .iconset of plain RGBA PNGs, so every type code is the one Apple writes.

    The hand-packed file this replaced (2026-11-10) put palette PNGs under icp4 and icp5, and Finder drew the 16
    and 32 pt sizes (the sidebar, list views, the mounted disk image) as red and green noise."""
    with tempfile.TemporaryDirectory() as tmp:
        iconset = Path(tmp) / 'seal.iconset'
        iconset.mkdir()
        for points in ICONSET_POINTS:
            for scale, suffix in ((1, ''), (2, '@2x')):
                if points * scale <= ICONSET_MAX_PX:
                    (iconset / f'icon_{points}x{points}{suffix}.png').write_bytes(rgba_png(mac_seal(points * scale)))
        out = Path(tmp) / 'seal.icns'
        subprocess.run(['iconutil', '-c', 'icns', '-o', str(out), str(iconset)], check=True)
        return out.read_bytes()


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('seal-[0-9]*.png'):  # the per-size PNGs nothing reads any more
        old.unlink()
    (OUT / 'seal.ico').write_bytes(ico([(s, brand_seal.seal(s)) for s in ICO_SIZES]))
    (OUT / 'seal.icns').write_bytes(icns())
    ring = token(RING)
    (OUT / 'seal-tray-off.ico').write_bytes(ico([(s, brand_seal.flat(s)) for s in TRAY_ICO_SIZES]))
    (OUT / 'seal-tray-off.png').write_bytes(png_bytes(brand_seal.flat(TRAY_PNG_SIZE)))
    for tone, name in TONES.items():
        colour = token(name)
        (OUT / f'seal-tray-{tone}.ico').write_bytes(ico([(s, with_dot(s, colour, ring)) for s in TRAY_ICO_SIZES]))
        (OUT / f'seal-tray-{tone}.png').write_bytes(png_bytes(with_dot(TRAY_PNG_SIZE, colour, ring)))
    print(f'wrote the seal icons to {OUT.relative_to(REPO)}')


if __name__ == '__main__':
    main()
