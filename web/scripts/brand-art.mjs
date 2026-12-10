// web/scripts/brand-art.mjs
// The brand's raster pieces, drawn one way for every generator that needs them: the app icon set
// (build-app-icon.mjs), the Discord images (design/community/discord/build-assets.mjs) and the
// store listing images (design/listing/build-store.mjs).
// Every image comes from tools/art/brand_seal.py, the one source the companion, the Mac disk image
// and the addon share with the site (web/src/lib/ui/seal.ts): the dark ledger's oxblood LX seal v5.
// - The painted seal (design/assets/art/source/lx-seal-v5-source.jpeg cut to its ring) above 24 px.
// - The flat seal (web/public/art/book/seal-flat.svg, the favicon) at 24 px and below.
// - The tile: the owner's app tile, the painted seal on the chrome leather edge to edge
//   (design/assets/art/source/app-icon-v5-source.jpeg). It is the square identity image: the app
//   icon, the store icons, the Discord server icon and the bot avatar.
// Nothing here redraws the seal; it is only scaled, placed and masked.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const BRAND_SEAL = join(ROOT, 'tools/art/brand_seal.py');
/** The tile's master size: the App Store's 1024 px icon. */
export const TILE_SIZE = 1024;
export const PNG = { compressionLevel: 9, effort: 10 };
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };

/** One image from tools/art/brand_seal.py (`render <kind> <px>`), as a PNG buffer. */
function brandSeal(kind, px) {
  if (!Number.isInteger(px) || px <= 0)
    throw new Error(`brand-art: ${kind} size must be a positive integer, got ${px}`);
  const dir = mkdtempSync(join(tmpdir(), 'brand-art-'));
  try {
    const out = join(dir, `${kind}-${px}.png`);
    execFileSync('python3', [BRAND_SEAL, 'render', kind, String(px), out], {
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    return readFileSync(out);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** The flat seal at `diameter`, on transparency, rendered from its SVG (never a downscale). */
export const renderFlatSeal = async (diameter) => brandSeal('flat', diameter);

/** The owner's app tile at `px` square. Opaque. */
export const renderTile = async (px) => sharp(brandSeal('tile', px)).removeAlpha().png().toBuffer();

export const transparentCanvas = (px = TILE_SIZE) =>
  sharp({ create: { width: px, height: px, channels: 4, background: TRANSPARENT } });
