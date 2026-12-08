"""Cut the three wax-seal boost badges out of the owner's Nano Banana sheet.

Run from the repo root: python3 -I design/assets/brand/boost-v2/cut.py
Keys out the flat umber ground, splits the sheet into the three badges by empty
columns, centres each on one shared transparent square (so their relative scale holds) and writes boost-<n>.png plus the
same webp sizes the v1 set ships.
"""
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).parent
SOURCE = HERE.parent.parent / "art" / "source" / "boost-badges-v2-source.jpeg"
SIZES = (16, 20, 24, 32, 40, 48, 64, 96, 128, 256)
KEY_NEAR, KEY_FAR = 14.0, 40.0  # colour distance from the ground: fully clear .. fully opaque
PAD = 0.04


def keyed(rgb: np.ndarray) -> np.ndarray:
    border = np.concatenate([rgb[:8].reshape(-1, 3), rgb[-8:].reshape(-1, 3)])
    ground = np.median(border, axis=0)
    dist = np.linalg.norm(rgb.astype(float) - ground, axis=2)
    alpha = np.clip((dist - KEY_NEAR) / (KEY_FAR - KEY_NEAR), 0, 1)
    return np.dstack([rgb, (alpha * 255).astype(np.uint8)])


def spans(mask: np.ndarray) -> list[tuple[int, int]]:
    cols = mask.any(axis=0)
    out, start = [], None
    for x, on in enumerate(cols):
        if on and start is None:
            start = x
        elif not on and start is not None:
            out.append((start, x))
            start = None
    if start is not None:
        out.append((start, len(cols)))
    return [s for s in out if s[1] - s[0] > 40]


def main() -> None:
    rgba = keyed(np.asarray(Image.open(SOURCE).convert("RGB")))
    solid = rgba[..., 3] > 200
    parts = spans(solid)
    if len(parts) != 3:
        raise SystemExit(f"expected 3 badges, found {len(parts)} column spans: {parts}")
    crops = []
    for x0, x1 in parts:
        rows = np.where(solid[:, x0:x1].any(axis=1))[0]
        crops.append(rgba[rows[0]:rows[-1] + 1, x0:x1])
    # One square for all three, so the badges keep the sheet's relative scale (I smallest, III largest).
    side = int(max(max(c.shape[:2]) for c in crops) * (1 + 2 * PAD))
    for n, crop in enumerate(crops, start=1):
        canvas = np.zeros((side, side, 4), np.uint8)
        y, x = (side - crop.shape[0]) // 2, (side - crop.shape[1]) // 2
        canvas[y:y + crop.shape[0], x:x + crop.shape[1]] = crop
        img = Image.fromarray(canvas, "RGBA")
        img.save(HERE / f"boost-{n}.png")
        for size in SIZES:
            img.resize((size, size), Image.LANCZOS).save(HERE / f"boost-{n}-{size}.webp", quality=92)
    print(f"wrote 3 badges in {len(SIZES)} sizes to {HERE}")


if __name__ == "__main__":
    main()
