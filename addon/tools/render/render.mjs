// addon/tools/render/render.mjs
// Draws a dump (dump.lua) to a PNG: the textures the Lua named (the addon's own TGAs decoded here, item
// and spell icons from the data build's webps), the shipped fonts, then page.js in Chromium resolves the
// anchors as the client does and paints every shown region on a canvas at device scale 2. A scenario with
// several shots becomes one board, each shot under its label.
//   node addon/tools/render/render.mjs <dump.json> <out.png>
// FS_ADDON_DIR names the addon folder the dump was made from (its media), as for dump.lua.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChromium, webRequire } from './web.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../..');
const ADDON = resolve(join(ROOT, 'addon'), process.env.FS_ADDON_DIR ?? 'ForeverSixty');
const OWN = 'interface\\addons\\foreversixty\\';
/** Plain white: the client's blank texture, tinted by its vertex colour. */
const WHITE = new Set(['interface\\buttons\\white8x8', 'interface\\buttons\\white8x8.blp']);
/** Where a client icon's art is found: the newest data build first, then the mocks' own icons. */
const ICON_DIRS = [
  ...readdirSync(join(ROOT, 'data/builds'))
    .filter((d) => existsSync(join(ROOT, 'data/builds', d, 'icons')))
    .sort()
    .reverse()
    .map((d) => join(ROOT, 'data/builds', d, 'icons')),
  join(ROOT, 'design/mocks/addon/dark-ledger/assets/icons'),
];

const sharp = webRequire('sharp');

/** A 32-bit or 24-bit uncompressed TGA as { width, height, data: RGBA }. */
function decodeTga(bytes) {
  if (bytes[2] !== 2) throw new Error('not an uncompressed true-colour TGA');
  const width = bytes.readUInt16LE(12);
  const height = bytes.readUInt16LE(14);
  const depth = bytes[16] / 8;
  const topDown = (bytes[17] & 0x20) !== 0;
  const start = 18 + bytes[0];
  const data = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const row = topDown ? y : height - 1 - y;
    for (let x = 0; x < width; x += 1) {
      const from = start + (y * width + x) * depth;
      const to = (row * width + x) * 4;
      data[to] = bytes[from + 2];
      data[to + 1] = bytes[from + 1];
      data[to + 2] = bytes[from];
      data[to + 3] = depth === 4 ? bytes[from + 3] : 255;
    }
  }
  return { width, height, data };
}

/** A texture path as a data URL, or null when the harness has no art for it. */
async function load(path) {
  const key = path.toLowerCase().replace(/\//g, '\\');
  if (WHITE.has(key)) return 'white';
  if (key.startsWith(OWN)) {
    const file = join(ADDON, key.slice(OWN.length).replace(/\\/g, '/').replace(/\.(tga|blp)$/, '') + '.tga');
    if (!existsSync(file)) return null;
    const { width, height, data } = decodeTga(readFileSync(file));
    const png = await sharp(data, { raw: { width, height, channels: 4 } }).png().toBuffer();
    return `data:image/png;base64,${png.toString('base64')}`;
  }
  const icon = /^interface\\icons\\(.+?)(\.blp)?$/.exec(key);
  if (icon) {
    for (const dir of ICON_DIRS) {
      const file = join(dir, `${icon[1]}.webp`);
      if (existsSync(file)) return `data:image/webp;base64,${readFileSync(file).toString('base64')}`;
    }
  }
  return null;
}

/** Every texture path a dump names, its inline |T textures included. */
function texturePaths(dump) {
  const paths = new Set();
  for (const shot of dump.shots) {
    for (const entry of shot.entries) {
      if (entry.texture?.path && typeof entry.texture.path === 'string') paths.add(entry.texture.path);
      for (const value of Object.values(entry.buttonTextures ?? {})) if (value.path) paths.add(value.path);
      const backdrop = entry.backdrop?.spec;
      if (backdrop?.bgFile) paths.add(backdrop.bgFile);
      if (backdrop?.edgeFile) paths.add(backdrop.edgeFile);
      const texts = [entry.text?.text, ...(entry.tooltip?.lines ?? []).flatMap((l) => [l.left, l.right])];
      for (const text of texts) for (const m of String(text ?? '').matchAll(/\|T([^:|]+)/g)) paths.add(m[1]);
    }
  }
  return paths;
}

/** The world's item records a tooltip's hyperlink names (its name, quality and lines). */
function hyperlinkItems(dump) {
  const world = JSON.parse(readFileSync(join(HERE, '.cache/world.json'), 'utf8'));
  const items = {};
  for (const shot of dump.shots) {
    for (const entry of shot.entries) {
      const link = entry.tooltip?.hyperlink;
      const id = /item:(\d+)/.exec(String(link ?? ''))?.[1] ?? (typeof link === 'number' ? String(link) : null);
      if (id && world.items[id]) items[id] = world.items[id];
    }
  }
  return items;
}

const [dumpPath, outPath] = process.argv.slice(2);
if (!dumpPath || !outPath) throw new Error('usage: node render.mjs <dump.json> <out.png>');
const dump = JSON.parse(readFileSync(dumpPath, 'utf8'));
const assets = {};
const missing = [];
for (const path of texturePaths(dump)) {
  assets[path] = await load(path);
  if (assets[path] === null) missing.push(path);
}
const fontDir = join(ADDON, 'media/fonts');
const fonts = readdirSync(fontDir)
  .filter((file) => file.endsWith('.ttf'))
  .map((file) => `@font-face{font-family:"${file}";src:url(data:font/ttf;base64,${readFileSync(join(fontDir, file)).toString('base64')})}`)
  .join('');

const browser = await launchChromium();
const page = await browser.newPage({ deviceScaleFactor: 1 });
await page.setContent(`<style>${fonts}</style><body></body>`);
await page.addScriptTag({ content: readFileSync(join(HERE, 'page.js'), 'utf8') });
await page.evaluate(
  (faces) => Promise.all(faces.map((face) => document.fonts.load(`12px "${face}"`))),
  readdirSync(fontDir).filter((file) => file.endsWith('.ttf')),
);
const result = await page.evaluate((input) => window.renderBoard(input), {
  dump,
  assets,
  items: hyperlinkItems(dump),
  scale: 2,
});
await browser.close();
writeFileSync(outPath, Buffer.from(result.png.split(',')[1], 'base64'));
const warnings = [...missing.map((p) => `no art for ${p}`), ...result.warnings];
if (warnings.length > 0) console.warn(`render: ${[...new Set(warnings)].join('; ')}`);
console.log(`wrote ${outPath}`);
