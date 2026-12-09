// design/mocks/web/dark-ledger/make_leather.mjs
// Writes the dark ledger's chrome leather tile (web/public/art/book/leather.webp) from the panel
// leather tile (web/public/art/book/panel.webp): the same grain, its contrast set by STRENGTH and
// its average moved to the chrome colour, so the tile reads as leather at low strength and never
// shifts the chrome's flat colour (dark ledger spec, layer 0). No new art, nothing downloaded.
// Run: node design/mocks/web/dark-ledger/make_leather.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
// sharp is the web package's dependency; this file lives outside it.
const sharp = createRequire(path.join(ROOT, 'web/package.json'))('sharp');
const SOURCE = path.join(ROOT, 'web/public/art/book/panel.webp');
const OUT = path.join(ROOT, 'web/public/art/book/leather.webp');
const CHROME = [0x24, 0x1a, 0x12];
const STRENGTH = 1.2;

const { data, info } = await sharp(SOURCE).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const means = [0, 1, 2].map((c) => {
  let sum = 0;
  for (let i = c; i < data.length; i += 3) sum += data[i];
  return sum / (data.length / 3);
});
const out = Buffer.alloc(data.length);
for (let i = 0; i < data.length; i += 1) {
  const c = i % 3;
  const v = CHROME[c] + (data[i] - means[c]) * STRENGTH;
  out[i] = Math.max(0, Math.min(255, Math.round(v)));
}
await sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } })
  .webp({ quality: 80, smartSubsample: true })
  .toFile(OUT);
