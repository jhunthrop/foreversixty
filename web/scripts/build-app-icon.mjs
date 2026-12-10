// web/scripts/build-app-icon.mjs
// Renders the app icon set to apps/shared/brand/: the iOS AppIcon asset-catalog set and the Android
// launcher icon (adaptive layers, the round alias and the legacy density PNGs).
// Every image is the dark ledger's oxblood LX seal v5 from tools/art/brand_seal.py (through
// brand-art.mjs), the one source the site, the companion and the addon share:
// - The light (Any) iOS icon, the Android icon and the legacy PNGs are the owner's app tile, the
//   painted seal on the chrome leather (design/assets/art/source/app-icon-v5-source.jpeg), the
//   companion's macOS icon too. It is only scaled and masked, never redrawn.
// - The iOS Dark and Tinted appearances are the flat seal (web/public/art/book/seal-flat.svg, the
//   favicon). The Android themed layer is a vector drawable from tools/gen_seal_silhouette.py.
// Run from the repo root: node web/scripts/build-app-icon.mjs. Deterministic: run twice, same files.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { PNG, ROOT, TILE_SIZE as SIZE, renderFlatSeal, renderTile, transparentCanvas } from './brand-art.mjs';

const OUT = join(ROOT, 'apps/shared/brand');
/** Android's adaptive canvas is 108 dp; the launcher shows the middle 72 dp under its mask and
 *  guarantees only the middle 66 dp (the safe zone). */
const ADAPTIVE = { canvas: 108, visible: 72, safe: 66 };
/** The largest density: xxxhdpi (4x). Nothing asks for more. */
const ADAPTIVE_SCALE = 4;
const ADAPTIVE_PX = ADAPTIVE.canvas * ADAPTIVE_SCALE;
/** The tile fills the visible 72 dp; the 18 dp round it, which only parallax and odd masks show,
 *  is the tile's own leather mirrored outward. */
const ADAPTIVE_TILE_PX = ADAPTIVE.visible * ADAPTIVE_SCALE;
/** The tile's seal, as a share of its side (app-icon-v5-source.jpeg: the ring spans about 0.82). */
const TILE_SEAL_SHARE = 0.82;
/** The legacy launcher icon, 48 dp, at each density bucket. */
const LEGACY_DENSITIES = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
/** The legacy square icon's corner radius as a share of its side (4 dp of 48, Material's square
 *  product-icon keyline). */
const LEGACY_CORNER = 1 / 12;
/** The flat seal fills its own canvas edge to edge; on the dark and tinted icons it keeps a 7.5%
 *  margin inside the mask so it sits at the painted icon's optical size. */
const FLAT_SEAL_RATIO = 0.85;
/** Tinted icons are greyscale: the levels stretch the flat seal's outline (#1C120C, luma 20) to
 *  black and its gilt (#D8B25A, luma 179) to white, so the tint lands on the ring and the LX; the
 *  curve lifts the oxblood field (#9E2A1E, luma 75, 0.35 of the range) to a mid grey (0.48), apart
 *  from both the LX and the outline. */
const TINT_LEVELS = { black: 20, white: 179, curve: 0.7 };
/** Rec. 601 luma weights, the ones the levels above are measured in. */
const LUMA = [0.299, 0.587, 0.114];

if (TILE_SEAL_SHARE * ADAPTIVE.visible > ADAPTIVE.safe) {
  throw new Error(`the Android seal (${TILE_SEAL_SHARE * ADAPTIVE.visible} dp) leaves the 66 dp safe zone`);
}

/** The App Store's icon: a full-bleed square, opaque (no alpha channel at all). */
async function iosAny(file) {
  await sharp(await renderTile(SIZE))
    .removeAlpha()
    .png(PNG)
    .toFile(file);
}

/** Apple's dark icons sit on a transparent ground; the system draws the dark backdrop. */
async function iosDark(file) {
  const seal = await renderFlatSeal(Math.round(SIZE * FLAT_SEAL_RATIO));
  await transparentCanvas()
    .composite([{ input: seal, gravity: 'center' }])
    .png()
    .toFile(file);
}

/** Apple's tinted icons are a greyscale image on a transparent ground; the system tints it. */
async function iosTinted(file) {
  const { black, white, curve } = TINT_LEVELS;
  const { data, info } = await sharp(await renderFlatSeal(Math.round(SIZE * FLAT_SEAL_RATIO)))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const grey = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const luma = LUMA[0] * data[i] + LUMA[1] * data[i + 1] + LUMA[2] * data[i + 2];
    const level = Math.round(Math.min(1, Math.max(0, (luma - black) / (white - black))) ** curve * 255);
    grey.set([level, level, level, data[i + 3]], i);
  }
  const seal = await sharp(grey, { raw: info }).png().toBuffer();
  await transparentCanvas()
    .composite([{ input: seal, gravity: 'center' }])
    .png()
    .toFile(file);
}

/** The iOS appearances: the app tile for Any, the flat seal for Dark and Tinted. */
const IOS_ICONS = [
  { filename: 'AppIcon-1024.png', render: iosAny },
  { filename: 'AppIcon-Dark-1024.png', luminosity: 'dark', render: iosDark },
  { filename: 'AppIcon-Tinted-1024.png', luminosity: 'tinted', render: iosTinted },
];

async function ios() {
  // A whole asset catalog, so the iOS target compiles it in place (actool skips symlinks).
  const catalog = join(OUT, 'ios', 'Brand.xcassets');
  const dir = join(catalog, 'AppIcon.appiconset');
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(catalog, 'Contents.json'),
    `${JSON.stringify({ info: { author: 'xcode', version: 1 } }, null, 2)}\n`,
  );
  for (const { filename, render } of IOS_ICONS) {
    await render(join(dir, filename));
  }
  const contents = {
    images: IOS_ICONS.map(({ filename, luminosity }) => ({
      ...(luminosity && { appearances: [{ appearance: 'luminosity', value: luminosity }] }),
      filename,
      idiom: 'universal',
      platform: 'ios',
      size: '1024x1024',
    })),
    info: { author: 'xcode', version: 1 },
  };
  writeFileSync(join(dir, 'Contents.json'), `${JSON.stringify(contents, null, 2)}\n`);
}

/** The adaptive icon wrapper; the round alias is the same layers (the launcher applies its mask). */
const ADAPTIVE_XML = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />
</adaptive-icon>
`;

/** A white mask at `px`: the circle, or the rounded square at `corner` of the side. */
const maskSvg = (px, shape) =>
  Buffer.from(
    shape === 'round'
      ? `<svg xmlns='http://www.w3.org/2000/svg' width='${px}' height='${px}'><circle cx='${px / 2}' cy='${px / 2}' r='${px / 2}' fill='#fff'/></svg>`
      : `<svg xmlns='http://www.w3.org/2000/svg' width='${px}' height='${px}'><rect width='${px}' height='${px}' rx='${px * LEGACY_CORNER}' fill='#fff'/></svg>`,
  );

/** A legacy launcher PNG (pre-adaptive launchers, and any that ask for the bitmap): the visible
 *  tile, masked to its shape. Drawn large and reduced, for a clean edge at 48 px. */
async function legacyIcon(px, shape) {
  const big = px * 4;
  const tile = await sharp(await renderTile(big))
    .ensureAlpha()
    .composite([{ input: maskSvg(big, shape), blend: 'dest-in' }])
    .png()
    .toBuffer();
  return sharp(tile).resize(px, px, { kernel: 'lanczos3' }).png(PNG).toBuffer();
}

/** The adaptive background: the tile over the visible 72 dp, its leather mirrored out to the
 *  108 dp canvas, so every mask shape and the parallax stay painted. */
async function adaptiveBackground() {
  const pad = (ADAPTIVE_PX - ADAPTIVE_TILE_PX) / 2;
  return sharp(await renderTile(ADAPTIVE_TILE_PX))
    .extend({ top: pad, bottom: pad, left: pad, right: pad, extendWith: 'mirror' })
    .png(PNG)
    .toBuffer();
}

async function android() {
  const dir = join(OUT, 'android');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'ic_launcher_background.png'), await adaptiveBackground());
  // The tile is one painting, seal and leather together; the foreground stays clear so the
  // launcher shows it whole.
  await transparentCanvas(ADAPTIVE_PX).png(PNG).toFile(join(dir, 'ic_launcher_foreground.png'));
  // The monochrome layer is the app's res/drawable/ic_launcher_monochrome.xml
  // (tools/gen_seal_silhouette.py), which launchers tint for themed icons on Android 13+.
  writeFileSync(join(dir, 'ic_launcher.xml'), ADAPTIVE_XML);
  writeFileSync(join(dir, 'ic_launcher_round.xml'), ADAPTIVE_XML);
  const legacy = join(dir, 'legacy');
  rmSync(legacy, { recursive: true, force: true });
  for (const [density, px] of Object.entries(LEGACY_DENSITIES)) {
    const bucket = join(legacy, `mipmap-${density}`);
    mkdirSync(bucket, { recursive: true });
    writeFileSync(join(bucket, 'ic_launcher.png'), await legacyIcon(px, 'square'));
    writeFileSync(join(bucket, 'ic_launcher_round.png'), await legacyIcon(px, 'round'));
  }
}

await ios();
await android();
