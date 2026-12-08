"""F on BiS (owner 2026-12-08): a warm retone of the paperdoll art, without new art.

The frame (web/public/art/paperdoll-frame@{1,2}x.webp) is one cold, teal thing on
a warm page. This approximates the warm version by remapping only the teal and cyan pixels onto a ramp
keyed by their own luminance: the mist field and the empty-slot silhouettes go to dark umber leather
with a sepia mist. (The medallion's seal takes the chosen logo enamel: logo_variants.py.) Gold, black and grey pixels
keep their colour, so the gilt chain border stays gold. Item icons are separate images and are never
touched. Writes mock-only copies next to the real assets under assets/art/.
"""
from pathlib import Path

import numpy as np
from PIL import Image

# Hue band (degrees) treated as the cold art: teal through cyan to the blue of the mist's shadows.
COLD_CENTRE, COLD_HALF_WIDTH, COLD_FEATHER = 188.0, 34.0, 18.0
# Below this saturation a pixel is grey or black and keeps its colour.
SAT_FLOOR, SAT_FULL = 0.10, 0.30

# (luminance stop, RGB) ramps.
UMBER = ((0.0, (14, 9, 5)), (0.35, (52, 35, 22)), (0.7, (112, 82, 54)), (1.0, (196, 164, 118)))

# Mock-only outputs, from the built web/dist art.
FRAMES = ("art/paperdoll-frame@1x.webp", "art/paperdoll-frame@2x.webp")


def warm_name(rel: str) -> str:
    stem, ext = rel.rsplit(".", 1)
    return f"{stem}-warm.{ext}"


def ramp(lum: np.ndarray, stops: tuple) -> np.ndarray:
    xs = np.array([s for s, _ in stops])
    out = np.stack([np.interp(lum, xs, [c[i] for _, c in stops]) for i in range(3)], axis=-1)
    return out


def cold_weight(rgb: np.ndarray) -> np.ndarray:
    """0..1: how much of a pixel belongs to the teal art (hue band times saturation)."""
    mx, mn = rgb.max(-1), rgb.min(-1)
    delta = mx - mn
    sat = np.where(mx > 0, delta / np.maximum(mx, 1e-6), 0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    safe = np.maximum(delta, 1e-6)
    hue = np.select(
        [mx == r, mx == g],
        [((g - b) / safe) % 6, (b - r) / safe + 2],
        (r - g) / safe + 4,
    ) * 60.0
    dist = np.abs(hue - COLD_CENTRE)
    band = np.clip((COLD_HALF_WIDTH + COLD_FEATHER - dist) / COLD_FEATHER, 0, 1)
    sat_w = np.clip((sat - SAT_FLOOR) / (SAT_FULL - SAT_FLOOR), 0, 1)
    return np.where(delta > 0, band * sat_w, 0)


def retone(src: Path, dst: Path, stops: tuple, lift: float) -> None:
    img = Image.open(src).convert("RGBA")
    px = np.asarray(img).astype(np.float64) / 255.0
    rgb, alpha = px[..., :3], px[..., 3:]
    lum = np.clip((rgb @ np.array([0.2126, 0.7152, 0.0722])) * lift, 0, 1)
    warm = ramp(lum, stops) / 255.0
    w = cold_weight(rgb)[..., None]
    out = np.concatenate([rgb * (1 - w) + warm * w, alpha], axis=-1)
    dst.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray((out * 255).round().astype(np.uint8), "RGBA").save(dst, "WEBP", quality=90, method=6)


def write_warm_doll(dist: Path, target: Path) -> list[str]:
    """Writes the warm copies under target; returns their served paths (relative to the asset dir)."""
    written = []
    for rel in FRAMES:
        retone(dist / rel, target / warm_name(rel), UMBER, lift=1.0)
        written.append(warm_name(rel))
    return written
