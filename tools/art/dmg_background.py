"""The Mac disk image's window background, at 1x and 2x (tools/package-mac-companion.sh lays the window out on it).

    python3 tools/art/dmg_background.py

Writes companion/packaging/macos/dmg-background.png (660 x 400) and dmg-background@2x.png (1320 x 800) in the
dark ledger, as the site's and the companion window's top bar draws it: the chrome leather band with its light
from the top, the oxblood seal v5 and "Forever Sixty" in Marcellus on it in the chrome ink, the band's torn edge
(tear-h.svg) and its contact shadow; under it a parchment page, one oxblood arrow from where the app sits to
where Applications sits, and the one line under it that says to drag it there (companion.dmg.hint in
apps/shared/copy/companion.json) in the paper's ink. Nothing else.

The ground under the icons is the book's parchment, light on purpose: Finder draws icon labels over a background
picture in dark ink in light and dark appearance alike (checked on macOS 26, 2026-11-10: a dark ground left
"Forever Sixty" unreadable in both), so the labels sit on paper and the dark leather lives in the band above
them, as the companion window opens. Every colour is a token from design/tokens/tokens.json, named by its CSS
variable; the leather, paper and tear are the site's own files (web/public/art/book) and the seal is the site's
(tools/art/brand_seal.py). The build is deterministic.

Also writes companion/packaging/macos/dmg-layout.sh, the window and icon places in the shell's terms, so the image
and the layout share one set of numbers.
"""
import io
import json
import re
from pathlib import Path

import cairosvg
from PIL import Image, ImageDraw, ImageFilter, ImageFont

import brand_seal

REPO = Path(__file__).resolve().parents[2]
TOKENS = REPO / 'design/tokens/tokens.json'
BOOK_ART = REPO / 'web/public/art/book'
LEATHER, PAPER, TEAR = BOOK_ART / 'leather.webp', BOOK_ART / 'paper.webp', BOOK_ART / 'tear-h.svg'
FONT = REPO / 'api/internal/brand/fonts/Marcellus-Regular.ttf'
BODY_FONT = REPO / 'api/internal/brand/fonts/OpenSans-SemiBold.ttf'
COPY = REPO / 'apps/shared/copy/companion.json'
OUT = REPO / 'companion/packaging/macos'

# The window's content, in points. The icons sit a little above the middle so each one with its label below
# reads centred. dmg-layout.sh hands these numbers to package-mac-companion.sh, which adds the title bar.
WINDOW = (660, 400)
TITLE_BAR_PT = 32
APP_X, DROP_X, ICON_Y = 180, 480, 188
ICON_PT = 128
# The band across the top, as the companion window's (--top-h, 62 px there; 60 here keeps the old window), its
# torn edge centred on the band's foot (the site's --tear-y), and the wordmark on it at the window's gutter.
BAND_PT = 60
TEAR_PT = 24
LEATHER_TILE_PT = 384  # the site's --leather-tile-size
PAPER_TILE_PT = 512  # the site's --paper-tile-size
TEAR_TILE_PT = 2048  # tear-h.svg's own width, as book.css tiles it
LIT_PT = 68  # the chrome's light from the top fades out over this many points (--chrome-lit)
MARK_X = 24
SEAL_PT = 34
NAME_PT = 22  # the site's .brand-name
NAME_GAP = 10
# The arrow runs between the two icons with this much air at each end, at the icons' centre line.
ARROW_AIR = 70
ARROW_STROKE = 4
ARROW_HEAD = 12
# The one instruction, under the icons' labels, centred: the companion's copy key, in the paper's ink.
HINT_KEY = 'companion.dmg.hint'
HINT_Y = 330
HINT_PT = 15
SUPERSAMPLE = 4

_RGB = re.compile(r'rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)\s*(?:[/,]\s*([\d.]+))?\s*\)')


def token(css: str) -> str:
    """The value of the token whose CSS variable is css (web value where a platform value differs)."""
    def walk(node):
        if isinstance(node, dict):
            ext = node.get('$extensions', {}).get('gg.foreversixty', {})
            if '$value' in node and ext.get('css') == css:
                return ext.get('platformValue', {}).get('web') or node['$value']
            for key, child in node.items():
                if not key.startswith('$') and (found := walk(child)) is not None:
                    return found
        return None
    value = walk(json.loads(TOKENS.read_text()))
    if value is None:
        raise KeyError(f'{TOKENS} has no token for {css}')
    return value


def rgba(value: str) -> tuple[int, int, int, int]:
    """A colour, '#rrggbb' or 'rgb(r g b / a)' / 'rgba(r, g, b, a)', as an RGBA tuple."""
    if value.startswith('#'):
        return (*(int(value[i:i + 2], 16) for i in (1, 3, 5)), 255)
    match = _RGB.search(value)
    if not match:
        raise ValueError(f'not a colour: {value}')
    r, g, b, a = match.groups()
    return int(r), int(g), int(b), round(float(a or 1) * 255)


def tiled(path: Path, tile_px: int, w: int, h: int, ground: str) -> Image.Image:
    """The site's tile at tile_px, repeated from the origin over w by h, on its ground colour."""
    tile = Image.open(path).convert('RGB').resize((tile_px, tile_px), Image.LANCZOS)
    out = Image.new('RGB', (w, h), ground)
    for y in range(0, h, tile_px):
        for x in range(0, w, tile_px):
            out.paste(tile, (x, y))
    return out.convert('RGBA')


def chrome_lit(w: int, h: int, lit_px: int) -> Image.Image:
    """--chrome-lit: the warm light from the top, its colour fading to nothing at lit_px."""
    r, g, b, a = rgba(token('--chrome-lit'))
    column = Image.new('L', (1, h), 0)
    column.putdata([round(a * max(0.0, 1 - y / lit_px)) for y in range(h)])
    layer = Image.new('RGBA', (w, h), (r, g, b, 0))
    layer.putalpha(column.resize((w, h)))
    return layer


def tear(w: int, h: int) -> Image.Image:
    """tear-h.svg at h px tall, repeated across w."""
    tile_w = TEAR_TILE_PT * h // TEAR_PT
    strip = Image.open(io.BytesIO(cairosvg.svg2png(url=str(TEAR), output_width=tile_w, output_height=h)))
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for x in range(0, w, tile_w):
        out.alpha_composite(strip.convert('RGBA'), (x, 0))
    return out


def chrome(w: int, s: int) -> Image.Image:
    """The band: leather, its light, the torn edge at its foot, as one layer with a transparent paper below."""
    band_h, tear_h = BAND_PT * s, TEAR_PT * s
    tear_y = band_h - tear_h // 2
    layer = Image.new('RGBA', (w, tear_y + tear_h), (0, 0, 0, 0))
    leather = tiled(LEATHER, LEATHER_TILE_PT * s, w, tear_y + 1, token('--color-chrome'))
    leather.alpha_composite(chrome_lit(w, tear_y + 1, LIT_PT * s))
    layer.alpha_composite(leather)
    layer.alpha_composite(tear(w, tear_h), (0, tear_y))
    return layer


def shade(layer: Image.Image, s: int) -> Image.Image:
    """--chrome-shade: the band's tight contact shadow, offset and blurred as the site's drop-shadow."""
    x, y, blur = (float(v) for v in re.findall(r'([\d.]+)px', token('--chrome-shade'))[:3])
    r, g, b, a = rgba(token('--chrome-shade'))
    alpha = layer.getchannel('A').point(lambda v: v * a // 255)
    shadow = Image.new('RGBA', layer.size, (r, g, b, 0))
    shadow.putalpha(alpha)
    out = Image.new('RGBA', (layer.width, layer.height + round((y + blur) * s * 2)), (0, 0, 0, 0))
    out.alpha_composite(shadow, (round(x * s), round(y * s)))
    return out.filter(ImageFilter.GaussianBlur(blur * s / 2))


def wordmark(im: Image.Image, s: int) -> None:
    """The seal and the name on the band, as the site's .brand."""
    band_h = BAND_PT * s
    seal = brand_seal.painted(SEAL_PT * s)
    x, y = MARK_X * s, (band_h - SEAL_PT * s) // 2
    im.alpha_composite(seal, (x, y))
    font = ImageFont.truetype(str(FONT), NAME_PT * s)
    ImageDraw.Draw(im).text((x + (SEAL_PT + NAME_GAP) * s, band_h / 2), 'Forever Sixty', font=font,
                            fill=token('--color-chrome-ink'), anchor='lm')


def arrow(draw: ImageDraw.ImageDraw, s: int) -> None:
    """One arrow from the app's place to Applications', with round caps and tip."""
    colour = token('--color-on-paper-oxblood')
    half = ICON_PT / 2
    x0, x1 = (APP_X + half + ARROW_AIR) * s, (DROP_X - half - ARROW_AIR) * s
    cy, stroke, head = ICON_Y * s, round(ARROW_STROKE * s), ARROW_HEAD * s
    draw.line((x0, cy, x1 - stroke, cy), fill=colour, width=stroke)
    draw.line((x1 - head, cy - head, x1, cy), fill=colour, width=stroke, joint='curve')
    draw.line((x1 - head, cy + head, x1, cy), fill=colour, width=stroke, joint='curve')
    for px, py in ((x0, cy), (x1 - head, cy - head), (x1 - head, cy + head), (x1, cy)):
        r = stroke / 2
        draw.ellipse((px - r, py - r, px + r, py + r), fill=colour)


def render(scale: int) -> Image.Image:
    s = scale * SUPERSAMPLE
    w, h = WINDOW[0] * s, WINDOW[1] * s
    im = tiled(PAPER, PAPER_TILE_PT * s, w, h, token('--color-paper'))
    band = chrome(w, s)
    im.alpha_composite(shade(band, s))
    im.alpha_composite(band)
    wordmark(im, s)
    draw = ImageDraw.Draw(im)
    arrow(draw, s)
    hint = json.loads(COPY.read_text())['strings'][HINT_KEY]
    hint_font = ImageFont.truetype(str(BODY_FONT), HINT_PT * s)
    draw.text((w / 2, HINT_Y * s), hint, font=hint_font, fill=token('--color-paper-ink'), anchor='mm')
    return im.convert('RGB').resize((WINDOW[0] * scale, WINDOW[1] * scale), Image.LANCZOS)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    render(1).save(OUT / 'dmg-background.png', optimize=True)
    render(2).save(OUT / 'dmg-background@2x.png', optimize=True)
    (OUT / 'dmg-layout.sh').write_text(
        '# Written by tools/art/dmg_background.py; package-mac-companion.sh sources it. Points; the window\n'
        '# height adds the title bar to the background\'s, since Finder\'s bounds include it.\n'
        f'DMG_WINDOW=({WINDOW[0]} {WINDOW[1] + TITLE_BAR_PT})\n'
        f'DMG_APP=({APP_X} {ICON_Y})\n'
        f'DMG_DROP=({DROP_X} {ICON_Y})\n')
    print(f'wrote {OUT.relative_to(REPO)}/dmg-background.png and @2x')


if __name__ == '__main__':
    main()
