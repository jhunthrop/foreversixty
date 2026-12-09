"""The HD spec crests: every spec's own client icon as the circular crest the class crests are.

    python3 tools/art/spec_icons.py

Book redesign plan D1; DESIGN-SYSTEM tenet 2: the client's own art, upscaled 4x, bezel cropped, framed
as the circle crest (the whole icon at an 80% fit over a disc made from the icon itself, blurred and
darkened), never redrawn or retinted. The ring is CSS (styles/crest.css), as for the class crests.

Input: web/src/data/specs.json (the generated JSON copy of lib/sim/specs.ts: each spec's TalentTab or
form-spell icon, read off the active build by `python -m pipeline specs`) and that build's 64 px icons
under data/builds/<build>/icons/ (web/src/data/active-build.json names the build).

Steps per spec, as the nine class crests were made (commits 80a7a321e, 0c8869df2, 7b953e67d):
  1. Real-ESRGAN x4plus (tools/art/esrgan.py): 64 -> 256.
  2. Crop the client's bezel: BEZEL_PX of the 64 px source on every side (the bright rim plus its dark
     inner line; at 4 px the art itself starts, so 4.75 leaves no rim pixel through the resample).
  3. Frame at MASTER_PX: the disc is the cropped icon scaled past the disc (BACKDROP_GROW), blurred and
     darkened (and capped at the class crests' brightest rim, BACKDROP_RIM_LUMA_MAX); the whole cropped icon sits on it at ICON_FIT with a FEATHER_PX soft edge; an
     antialiased circle cuts the corners to full transparency.
  4. Lanczos to OUT_PX and lossy WebP (quality 90, alpha kept), web/public/icons/hd/specs/<spec>.webp.

The frame constants were fitted to the nine shipped class crests (web/public/icons/hd/crests/) by
reframing the client's classicon_<class> with this recipe and minimising the mean channel error over
the disc. The fidelity column of the compare sheet is design/icons/tools/diff.py's metric: the HD icon,
before framing, resampled back to the cropped source's size, against that source.

Writes, besides the crests, design/reviews/2026-12-08-book-redesign/spec-icons/: compare.html (the
sheet: client 64, crest at 64, the 256 master, the class crest beside it, the fidelity numbers),
masters/<spec>.png and compare.png (shot by design/icons/tools/shoot-compare.mjs when node and
playwright are reachable). Deterministic for a given device.
"""
from __future__ import annotations

import html
import json
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / 'design/icons/tools'))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from diff import ChannelError, channel_error  # noqa: E402  (recovered from 80a7a321e)
from esrgan import SCALE, Upscaler  # noqa: E402

SPECS_JSON = REPO / 'web/src/data/specs.json'
ACTIVE_BUILD_JSON = REPO / 'web/src/data/active-build.json'
OUT_DIR = REPO / 'web/public/icons/hd/specs'
CLASS_CREST_DIR = REPO / 'web/public/icons/hd/crests'
REVIEW_DIR = REPO / 'design/reviews/2026-12-08-book-redesign/spec-icons'
SHOOT = REPO / 'design/icons/tools/shoot-compare.mjs'

SOURCE_PX = 64
BEZEL_PX = 4.75  # of the 64 px source, each side
MASTER_PX = 256
OUT_PX = 128  # lib/spec-crest.ts SPEC_CREST_PX
ICON_FIT = 0.8
BACKDROP_GROW = 1.25
BACKDROP_BLUR_PX = 24  # at MASTER_PX
BACKDROP_BRIGHTNESS = 0.5
# The brightest visible rim among the nine shipped class crests (paladin, Rec. 709 luma 52.4 of 255);
# no spec crest's disc is lighter than the class family's.
BACKDROP_RIM_LUMA_MAX = 52.0
LUMA = np.array([0.2126, 0.7152, 0.0722])
FEATHER_PX = 16  # at MASTER_PX
CIRCLE_SUPERSAMPLE = 4
WEBP_QUALITY = 90
SHEET_WIDTH_PX = 1440


@dataclass(frozen=True)
class SpecIcon:
    spec: str
    class_slug: str
    full_name: str
    icon: str


def load_specs() -> tuple[str, list[SpecIcon]]:
    build = json.loads(ACTIVE_BUILD_JSON.read_text(encoding='utf-8'))['build']
    entries = json.loads(SPECS_JSON.read_text(encoding='utf-8'))
    specs = [SpecIcon(e['spec'], e['class_slug'], e['full_name'], e['icon']) for e in entries]
    if not specs:
        raise SystemExit(f'{SPECS_JSON} lists no specs')
    return build, specs


def source_icon(build: str, icon: str) -> Image.Image:
    path = REPO / 'data/builds' / build / 'icons' / f'{icon}.webp'
    if not path.exists():
        raise SystemExit(f'missing {path}; run the data pipeline for build {build}')
    image = Image.open(path).convert('RGB')
    if image.size != (SOURCE_PX, SOURCE_PX):
        raise SystemExit(f'{path} is {image.size}, not the {SOURCE_PX} px client icon')
    return image


def crop_bezel(image: Image.Image, scale: int) -> Image.Image:
    inset = round(BEZEL_PX * scale)
    width, height = image.size
    return image.crop((inset, inset, width - inset, height - inset))


def _feather_mask(size: int) -> Image.Image:
    rows, cols = np.mgrid[:size, :size]
    edge = np.minimum.reduce([rows, cols, size - 1 - rows, size - 1 - cols])
    return Image.fromarray((np.clip((edge + 0.5) / FEATHER_PX, 0.0, 1.0) * 255).astype(np.uint8), 'L')


def _circle_mask(size: int) -> Image.Image:
    big = size * CIRCLE_SUPERSAMPLE
    rows, cols = np.mgrid[:big, :big]
    centre = (big - 1) / 2
    inside = np.hypot(rows - centre, cols - centre) <= big / 2
    mask = Image.fromarray((inside * 255).astype(np.uint8), 'L')
    return mask.resize((size, size), Image.Resampling.BOX)


def _rim_region() -> np.ndarray:
    """The backdrop that shows: inside the circle, outside the icon square."""
    rows, cols = np.mgrid[:MASTER_PX, :MASTER_PX]
    centre = (MASTER_PX - 1) / 2
    half_icon = MASTER_PX * ICON_FIT / 2
    in_circle = np.hypot(rows - centre, cols - centre) < MASTER_PX / 2
    outside_icon = (np.abs(rows - centre) > half_icon) | (np.abs(cols - centre) > half_icon)
    return in_circle & outside_icon


def _backdrop(icon: Image.Image) -> Image.Image:
    """The icon's own disc: grown, blurred, darkened by BACKDROP_BRIGHTNESS, and further when its rim
    would still be brighter than the brightest class crest's (a white icon must not get a grey disc)."""
    grown = round(MASTER_PX * BACKDROP_GROW)
    offset = (grown - MASTER_PX) // 2
    disc = icon.resize((grown, grown), Image.Resampling.LANCZOS)
    disc = disc.crop((offset, offset, offset + MASTER_PX, offset + MASTER_PX))
    disc = disc.filter(ImageFilter.GaussianBlur(BACKDROP_BLUR_PX))
    rim_luma = float((np.asarray(disc, dtype=np.float64) @ LUMA)[_rim_region()].mean())
    factor = min(BACKDROP_BRIGHTNESS, BACKDROP_RIM_LUMA_MAX / max(rim_luma, 1.0))
    return ImageEnhance.Brightness(disc).enhance(factor)


def frame_crest(icon: Image.Image) -> Image.Image:
    """The bezel-free HD icon as the MASTER_PX circle crest, RGBA."""
    crest = _backdrop(icon)
    side = round(MASTER_PX * ICON_FIT)
    offset = (MASTER_PX - side) // 2
    crest.paste(icon.resize((side, side), Image.Resampling.LANCZOS), (offset, offset), _feather_mask(side))
    crest = crest.convert('RGBA')
    crest.putalpha(_circle_mask(MASTER_PX))
    return crest


def fidelity(hd_icon: Image.Image, source: Image.Image) -> ChannelError:
    cropped = crop_bezel(source, 1)
    return channel_error(hd_icon.resize(cropped.size, Image.Resampling.LANCZOS), cropped)


@dataclass(frozen=True)
class Made:
    spec: SpecIcon
    error: ChannelError


def make(upscaler: Upscaler, build: str, spec: SpecIcon) -> Made:
    source = source_icon(build, spec.icon)
    hd_icon = crop_bezel(upscaler.upscale(source), SCALE)
    master = frame_crest(hd_icon)
    master.save(REVIEW_DIR / 'masters' / f'{spec.spec}.png')
    out = master.resize((OUT_PX, OUT_PX), Image.Resampling.LANCZOS)
    out.save(OUT_DIR / f'{spec.spec}.webp', 'WEBP', quality=WEBP_QUALITY, method=6, exact=False)
    return Made(spec, fidelity(hd_icon, source))


def _rel(path: Path) -> str:
    return Path(*(['..'] * len(REVIEW_DIR.relative_to(REPO).parts))).joinpath(path.relative_to(REPO)).as_posix()


def _card(build: str, made: Made) -> str:
    spec = made.spec
    source = _rel(REPO / 'data/builds' / build / 'icons' / f'{spec.icon}.webp')
    crest = _rel(OUT_DIR / f'{spec.spec}.webp')
    klass = _rel(CLASS_CREST_DIR / f'{spec.class_slug}.webp')
    return f"""
  <figure>
    <figcaption>{html.escape(spec.full_name)} <small>{html.escape(spec.icon)}</small></figcaption>
    <div class="row">
      <div><img class="px" src="{source}" width="64" height="64"><span>client 64</span></div>
      <div><img class="crest" src="{crest}" width="64" height="64"><span>crest 64</span></div>
      <div><img class="crest" src="{klass}" width="64" height="64"><span>class crest</span></div>
      <div><img class="crest" src="masters/{spec.spec}.png" width="256" height="256"><span>master 256</span></div>
    </div>
    <p>fidelity to the client icon: mean {made.error.mean:.2f}, p95 {made.error.p95:.2f}</p>
  </figure>"""


def write_sheet(build: str, made: list[Made]) -> Path:
    cards = ''.join(_card(build, m) for m in made)
    page = f"""<!doctype html>
<!-- Written by tools/art/spec_icons.py: the spec crests beside the client's own icons and the class crests. -->
<html><head><meta charset="utf-8"><style>
  body {{ margin: 0; padding: 16px; background: #07090d; font: 13px/1.3 -apple-system, sans-serif; color: #e8e2d0; }}
  h1 {{ font-size: 15px; color: #fbe7a1; margin: 0 0 12px; }}
  main {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }}
  figure {{ margin: 0; padding: 10px; border: 1px solid #1b2230; }}
  figcaption {{ font-weight: 600; color: #fbe7a1; margin-bottom: 8px; }}
  small {{ color: #9a917a; font-weight: 400; }}
  .row {{ display: flex; gap: 12px; align-items: flex-end; }}
  .row div {{ display: flex; flex-direction: column; align-items: center; gap: 4px; color: #9a917a; font-size: 11px; }}
  img.px {{ image-rendering: pixelated; }}
  img.crest {{ border-radius: 999px; box-shadow: 0 0 0 2px rgba(200, 170, 110, 0.55); }}
  p {{ margin: 8px 0 0; color: #9a917a; font-size: 11px; }}
</style></head><body>
<h1>Spec crests, build {html.escape(build)}: client icon, crest at 64, the class crest, the 256 master</h1>
<main>{cards}
</main>
</body></html>
"""
    path = REVIEW_DIR / 'compare.html'
    path.write_text(page, encoding='utf-8')
    return path


def shoot(sheet: Path) -> None:
    out = REVIEW_DIR / 'compare.png'
    subprocess.run(['node', str(SHOOT), str(sheet), str(out), str(SHEET_WIDTH_PX)], check=True)


def main() -> None:
    build, specs = load_specs()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    (REVIEW_DIR / 'masters').mkdir(parents=True, exist_ok=True)
    upscaler = Upscaler()
    made = [make(upscaler, build, spec) for spec in specs]
    for m in made:
        print(f'{m.spec.spec:<28} {m.spec.icon:<30} mean {m.error.mean:6.2f}  p95 {m.error.p95:6.2f}')
    shoot(write_sheet(build, made))


if __name__ == '__main__':
    main()
