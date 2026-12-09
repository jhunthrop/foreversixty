#!/usr/bin/env python3
"""Fidelity check: per-pixel colour difference between a reproduction of a client icon and the
client's own raster it was made from (recovered from 80a7a321e, where it measured the traced class
SVGs; the metric is unchanged).

Each pixel's error is the mean absolute difference over its channels; the report is the mean and the
95th percentile of that over the image, at the source's native resolution. tools/art/spec_icons.py
imports `channel_error` for the spec crests' compare sheet.

Usage: python3 design/icons/tools/diff.py <reproduction.png> <source.webp>
"""
import sys
from pathlib import Path
from typing import NamedTuple

import numpy as np
from PIL import Image


class ChannelError(NamedTuple):
    mean: float
    p95: float


def channel_error(reproduction: Image.Image, source: Image.Image) -> ChannelError:
    """Both images at one size and mode: each pixel's mean channel error, then its mean and p95."""
    if reproduction.size != source.size or reproduction.mode != source.mode:
        raise ValueError(
            f'compare like with like: {reproduction.size} {reproduction.mode} vs {source.size} {source.mode}'
        )
    a = np.asarray(reproduction).astype(np.int16)
    b = np.asarray(source).astype(np.int16)
    per_pixel = np.abs(a - b).reshape(a.shape[0], a.shape[1], -1).mean(axis=2)
    return ChannelError(float(per_pixel.mean()), float(np.percentile(per_pixel, 95)))


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    reproduction, source = (Image.open(Path(p)).convert('RGBA') for p in sys.argv[1:])
    error = channel_error(reproduction, source)
    print(f'mean {error.mean:.2f}  p95 {error.p95:.2f}')


if __name__ == '__main__':
    main()
