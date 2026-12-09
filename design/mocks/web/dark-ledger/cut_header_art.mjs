// design/mocks/web/dark-ledger/cut_header_art.mjs
// Cuts the golden-hour landscape band out of the reference (reference-tiers-2576.png, the owner's
// own AI-generated Nano Banana image) as the tier list's page-header art (dark ledger spec 22,
// ArtBleed): the band between the bar's torn edge and the tab rule, with the tab rule's one
// painted line mended from the rows either side. Writes web/public/art/landscape-1x.webp at the
// reference's own pixels (1x at about 1200 CSS px; no upscaler is installed on this machine, so
// there is no 2x). Run: node design/mocks/web/dark-ledger/cut_header_art.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const sharp = createRequire(path.join(ROOT, 'web/package.json'))('sharp');
const REFERENCE = path.join(ROOT, 'design/mocks/web/dark-ledger/reference-tiers-2576.png');
const OUT = path.join(ROOT, 'web/public/art/landscape-1x.webp');
/** The reference is 2749 px wide for 2576 CSS px. */
const SCALE = 2749 / 2576;
/** The band in the reference's CSS px: right of the title, left of the faction toggle, under the
 *  bar's torn edge. */
const BAND = { left: 1000, top: 76, width: 1190, height: 190 };
/** How many rows either side of the painted tab rule to search for it, in source px. */
const RULE_SEARCH = { from: 150, to: 190 };

const px = (css) => Math.round(css * SCALE);
const { data, info } = await sharp(REFERENCE)
  .extract({ left: px(BAND.left), top: px(BAND.top), width: px(BAND.width), height: px(BAND.height) })
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;
const rowMean = (y) => {
  let sum = 0;
  for (let x = 0; x < width; x += 1) for (let c = 0; c < channels; c += 1) sum += data[(y * width + x) * channels + c];
  return sum / (width * channels);
};
// The rule is the row that differs most from the mean of the rows two above and two below.
let rule = RULE_SEARCH.from;
let worst = 0;
for (let y = RULE_SEARCH.from; y < Math.min(RULE_SEARCH.to, height - 3); y += 1) {
  const diff = Math.abs(rowMean(y) - (rowMean(y - 2) + rowMean(y + 2)) / 2);
  if (diff > worst) {
    worst = diff;
    rule = y;
  }
}
// Mend the rule and its antialiased neighbours from the rows just outside them.
for (let y = rule - 1; y <= rule + 1; y += 1) {
  const t = (y - (rule - 2)) / 4;
  for (let x = 0; x < width; x += 1) {
    for (let c = 0; c < channels; c += 1) {
      const above = data[((rule - 2) * width + x) * channels + c];
      const below = data[((rule + 2) * width + x) * channels + c];
      data[(y * width + x) * channels + c] = Math.round(above * (1 - t) + below * t);
    }
  }
}
await sharp(data, { raw: { width, height, channels } }).webp({ quality: 82 }).toFile(OUT);
console.log(`mended row ${rule}; wrote ${width} x ${height}`);
