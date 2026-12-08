"""Small-spot boost seals, cut from the gilded art (owner 2026-12-08).

Run from the repo root after cut.py: python3 -I design/assets/brand/boost-v2/small.py
Writes into small/:
- boost-<n>-small-<px>.webp: every seal body the same diameter at the same point of one shared square;
  only ribbons and laurel add to the footprint. For seals shown at 32 px and below (rows, the top bar, chips).
- boost-<n>-tiny-<px>.webp: the same square from a simplified master for spots shown at 24 px and below:
  the wax smoothed, the inner gold ring dropped (it is under a pixel there), the numeral 1.4x larger and a
  gilt rim on the body's outer edge, under the ribbons and laurel, so the seal holds on dark leather.
<px> is the file's pixel size; a spot uses the file at twice its CSS size.
"""
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

HERE = Path(__file__).parent
OUT = HERE / "small"
LEVELS = (1, 2, 3)
GILT = (216, 178, 90)  # #d8b25a
SIDE = 512  # the shared master square
SMALL_SIZES = (32, 40, 48, 64, 80)
TINY_SIZES = (32, 40, 48)
NUMERAL_GROWTH = 1.4
MEDALLION = 0.86  # the medallion inside the ring, as a share of the ring radius
BODY_REACH = 1.55  # the wax body reaches this far past the ring's centre, in ring radii (ribbons start below)


@dataclass(frozen=True)
class Seal:
    rgba: np.ndarray  # float, on the shared SIDE square
    cx: float  # the ring's centre in master pixels
    cy: float
    ring: float  # the inner gold ring's outer radius in master pixels


def red_mask(a: np.ndarray) -> np.ndarray:
    r, g, b, al = (a[..., i] for i in range(4))
    return (al > 200) & (r > 90) & (r > g * 1.6) & (r > b * 1.6)


def gold_mask(a: np.ndarray) -> np.ndarray:
    r, g, b, al = (a[..., i] for i in range(4))
    return (al > 120) & (r > 110) & (g > r * 0.55) & (g > b + 30)


def radial(shape: tuple[int, ...], cx: float, cy: float) -> np.ndarray:
    yy, xx = np.mgrid[0 : shape[0], 0 : shape[1]]
    return np.hypot(xx - cx, yy - cy)


def find_ring(a: np.ndarray) -> tuple[float, float, float]:
    """The gold ring inside the wax: the largest gold component with a square bounding box."""
    labels, _ = ndimage.label(ndimage.binary_closing(gold_mask(a), iterations=2))
    best = None
    for box in ndimage.find_objects(labels):
        h, w = box[0].stop - box[0].start, box[1].stop - box[1].start
        if 0.9 < h / w < 1.1 and (best is None or w > best[2]):
            best = ((box[1].start + box[1].stop) / 2, (box[0].start + box[0].stop) / 2, w)
    if best is None:
        raise SystemExit("no gold ring found")
    return best[0], best[1], best[2] / 2


def equal_bodies(arrays: list[np.ndarray]) -> list[Seal]:
    """Scale each badge so the rings (and so the wax bodies) match, then place every body at one point
    chosen so the union of all three footprints fills the square."""
    found = [find_ring(a) for a in arrays]
    target = min(r for _, _, r in found)
    lo, hi = np.array([np.inf, np.inf]), np.array([-np.inf, -np.inf])
    for a, (cx, cy, r) in zip(arrays, found):
        ys, xs = np.where(a[..., 3] > 20)
        k = target / r
        lo = np.minimum(lo, ((xs.min() - cx) * k, (ys.min() - cy) * k))
        hi = np.maximum(hi, ((xs.max() - cx) * k, (ys.max() - cy) * k))
    scale = SIDE / ((hi - lo).max() * 1.03)
    centre = SIDE / 2 - (lo + hi) / 2 * scale
    seals = []
    for a, (cx, cy, r) in zip(arrays, found):
        k = target / r * scale
        size = (round(a.shape[1] * k), round(a.shape[0] * k))
        img = Image.fromarray(a.astype(np.uint8), "RGBA").resize(size, Image.LANCZOS)
        canvas = Image.new("RGBA", (SIDE, SIDE))
        canvas.paste(img, (round(centre[0] - cx * k), round(centre[1] - cy * k)))
        seals.append(Seal(np.asarray(canvas).astype(np.float64), centre[0], centre[1], target * scale))
    return seals


def simplified(seal: Seal) -> np.ndarray:
    """The medallion inside the ring grown 1.4x over the ring, so the numeral is 1.4x larger and the
    sub-pixel ring is gone; the wax softened."""
    a = seal.rgba
    img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")
    out = np.asarray(img.filter(ImageFilter.GaussianBlur(seal.ring * 0.012))).astype(np.float64)
    big = round(SIDE * NUMERAL_GROWTH)
    left, top = round(seal.cx * (NUMERAL_GROWTH - 1)), round(seal.cy * (NUMERAL_GROWTH - 1))
    grown = np.asarray(img.resize((big, big), Image.LANCZOS).crop((left, top, left + SIDE, top + SIDE)))
    dist = radial(a.shape, seal.cx, seal.cy)
    edge = seal.ring * MEDALLION * NUMERAL_GROWTH
    cover = np.clip((edge - dist) / (seal.ring * 0.05), 0, 1)[..., None]
    out[..., :3] = out[..., :3] * (1 - cover) + grown[..., :3] * cover
    return out


def wax_body(a: np.ndarray, seal: Seal) -> np.ndarray:
    k = a.shape[0] / SIDE
    dist = radial(a.shape, seal.cx * k - 0.5, seal.cy * k - 0.5)
    ring = seal.ring * k
    return (a[..., 3] > 160) & (dist < ring * BODY_REACH) & ~gold_mask(a)


def with_rim(img: Image.Image, seal: Seal) -> Image.Image:
    """A 1 CSS px gilt rim (the files are 2x) following the wax body's own edge, under the badge so ribbons and laurel lie over it."""
    a = np.asarray(img).astype(np.float64)
    body = ndimage.binary_fill_holes(wax_body(a, seal))
    soft_body = np.where(ndimage.binary_dilation(body), a[..., 3], 0)  # keep the edge's anti-aliasing
    reach = max(1, img.size[0] // 20)
    disc = radial((2 * reach + 1, 2 * reach + 1), reach, reach) <= reach + 0.3
    grown = ndimage.grey_dilation(soft_body, footprint=disc)
    rim = np.zeros_like(a, dtype=np.uint8)
    rim[..., :3] = GILT
    rim[..., 3] = grown.astype(np.uint8)
    out = Image.fromarray(rim, "RGBA")
    out.alpha_composite(img)
    return out


def save(a: np.ndarray, name: str, sizes: tuple[int, ...], rim: Seal | None = None) -> None:
    img = Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8), "RGBA")
    for px in sizes:
        small = img.resize((px, px), Image.LANCZOS)
        if rim is not None:
            small = with_rim(small, rim)
        small.save(OUT / f"{name}-{px}.webp", quality=95)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    arrays = [np.asarray(Image.open(HERE / f"boost-{n}.png").convert("RGBA")).astype(np.float64) for n in LEVELS]
    for n, seal in zip(LEVELS, equal_bodies(arrays)):
        save(seal.rgba, f"boost-{n}-small", SMALL_SIZES)
        save(simplified(seal), f"boost-{n}-tiny", TINY_SIZES, seal)
    print(f"wrote the small and tiny sets for {len(LEVELS)} seals to {OUT}")


if __name__ == "__main__":
    main()
