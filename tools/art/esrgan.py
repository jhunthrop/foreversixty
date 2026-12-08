"""Real-ESRGAN x4plus, the upscaler every HD game icon on the site went through (class crests, faction
emblems; DESIGN-SYSTEM tenet 2: "the client's own art, upscaled 4x").

The network is RRDBNet (23 blocks, 64 features, 32 growth), written out here so the art tools need only
torch, not basicsr. The weights are the published RealESRGAN_x4plus.pth, checked against WEIGHTS_SHA256
and cached under ~/.cache/forever-art/ (fetched once when missing). Runs on Apple's MPS when present,
else the CPU. Deterministic for a given device.
"""
from __future__ import annotations

import hashlib
import urllib.request
from pathlib import Path

import numpy as np
import torch
from PIL import Image
from torch import nn
from torch.nn import functional as F

WEIGHTS_URL = 'https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth'
WEIGHTS_SHA256 = '4fa0d38905f75ac06eb49a7951b426670021be3018265fd191d2125df9d682f1'
WEIGHTS_PATH = Path.home() / '.cache/forever-art/RealESRGAN_x4plus.pth'
SCALE = 4
FEATURES = 64
GROWTH = 32
BLOCKS = 23
RESIDUAL_SCALE = 0.2


class _DenseBlock(nn.Module):
    def __init__(self) -> None:
        super().__init__()
        self.conv1 = nn.Conv2d(FEATURES, GROWTH, 3, 1, 1)
        self.conv2 = nn.Conv2d(FEATURES + GROWTH, GROWTH, 3, 1, 1)
        self.conv3 = nn.Conv2d(FEATURES + 2 * GROWTH, GROWTH, 3, 1, 1)
        self.conv4 = nn.Conv2d(FEATURES + 3 * GROWTH, GROWTH, 3, 1, 1)
        self.conv5 = nn.Conv2d(FEATURES + 4 * GROWTH, FEATURES, 3, 1, 1)
        self.lrelu = nn.LeakyReLU(0.2, inplace=True)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x1 = self.lrelu(self.conv1(x))
        x2 = self.lrelu(self.conv2(torch.cat((x, x1), 1)))
        x3 = self.lrelu(self.conv3(torch.cat((x, x1, x2), 1)))
        x4 = self.lrelu(self.conv4(torch.cat((x, x1, x2, x3), 1)))
        x5 = self.conv5(torch.cat((x, x1, x2, x3, x4), 1))
        return x5 * RESIDUAL_SCALE + x


class _RRDB(nn.Module):
    def __init__(self) -> None:
        super().__init__()
        self.rdb1 = _DenseBlock()
        self.rdb2 = _DenseBlock()
        self.rdb3 = _DenseBlock()

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.rdb3(self.rdb2(self.rdb1(x))) * RESIDUAL_SCALE + x


class RRDBNet(nn.Module):
    def __init__(self) -> None:
        super().__init__()
        self.conv_first = nn.Conv2d(3, FEATURES, 3, 1, 1)
        self.body = nn.Sequential(*[_RRDB() for _ in range(BLOCKS)])
        self.conv_body = nn.Conv2d(FEATURES, FEATURES, 3, 1, 1)
        self.conv_up1 = nn.Conv2d(FEATURES, FEATURES, 3, 1, 1)
        self.conv_up2 = nn.Conv2d(FEATURES, FEATURES, 3, 1, 1)
        self.conv_hr = nn.Conv2d(FEATURES, FEATURES, 3, 1, 1)
        self.conv_last = nn.Conv2d(FEATURES, 3, 3, 1, 1)
        self.lrelu = nn.LeakyReLU(0.2, inplace=True)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        feat = self.conv_first(x)
        feat = feat + self.conv_body(self.body(feat))
        feat = self.lrelu(self.conv_up1(F.interpolate(feat, scale_factor=2, mode='nearest')))
        feat = self.lrelu(self.conv_up2(F.interpolate(feat, scale_factor=2, mode='nearest')))
        return self.conv_last(self.lrelu(self.conv_hr(feat)))


def _sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open('rb') as handle:
        for chunk in iter(lambda: handle.read(1 << 20), b''):
            digest.update(chunk)
    return digest.hexdigest()


def weights(path: Path = WEIGHTS_PATH) -> Path:
    """The verified weights file, fetched into the cache the first time."""
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(WEIGHTS_URL, path)
    actual = _sha256(path)
    if actual != WEIGHTS_SHA256:
        raise SystemExit(f'{path}: sha256 {actual} is not the published RealESRGAN_x4plus {WEIGHTS_SHA256}')
    return path


def _device() -> torch.device:
    return torch.device('mps') if torch.backends.mps.is_available() else torch.device('cpu')


class Upscaler:
    """Loads the network once; `upscale` takes an RGB image and returns it at 4x."""

    def __init__(self, weights_path: Path | None = None) -> None:
        self.device = _device()
        state = torch.load(weights(weights_path or WEIGHTS_PATH), map_location='cpu', weights_only=True)
        self.net = RRDBNet()
        self.net.load_state_dict(state['params_ema'], strict=True)
        self.net.eval().to(self.device)

    def upscale(self, image: Image.Image) -> Image.Image:
        rgb = np.asarray(image.convert('RGB'), dtype=np.float32) / 255.0
        tensor = torch.from_numpy(rgb.transpose(2, 0, 1)).unsqueeze(0).to(self.device)
        with torch.no_grad():
            out = self.net(tensor).clamp(0.0, 1.0)
        array = (out.squeeze(0).cpu().numpy().transpose(1, 2, 0) * 255.0).round().astype(np.uint8)
        return Image.fromarray(array, 'RGB')
