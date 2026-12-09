// addon/tools/render/measure.mjs
// Writes fonts.json beside this file: each shipped face's advance widths at 100 px, measured by
// Chromium with the face itself (addon/ForeverSixty/media/fonts), so the client mock can answer
// GetStringWidth for the dump (dump.lua) as the client would, near enough for layout. Kerning is not
// in it: a string's width is the sum of its characters' advances. Run once after a font changes:
//   node addon/tools/render/measure.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChromium } from './web.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FONTS = join(HERE, '../../ForeverSixty/media/fonts');
/** The characters measured: printable ASCII and the few others the addon's lines print. */
const EXTRA = ['·', '–', '—', '…', '×', '↑', '↓', '▲', '▼', '’',
  'é', 'è', 'ö', 'ü', 'ä', ' ', '≤', '≥', '±', '→'];
const CHARS = [...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)), ...EXTRA];

const faces = readdirSync(FONTS).filter((file) => file.endsWith('.ttf'));
const css = faces
  .map((file) => {
    const data = readFileSync(join(FONTS, file)).toString('base64');
    return `@font-face{font-family:"${file}";src:url(data:font/ttf;base64,${data})}`;
  })
  .join('');

const browser = await launchChromium();
const page = await browser.newPage();
await page.setContent(`<style>${css}</style>${faces.map((f) => `<span style="font-family:'${f}'">a</span>`).join('')}`);
await page.evaluate(() => document.fonts.ready);
const out = await page.evaluate(
  ({ faces, chars }) => {
    const ctx = document.createElement('canvas').getContext('2d');
    const result = {};
    for (const face of faces) {
      ctx.font = `100px "${face}"`;
      result[face] = Object.fromEntries(chars.map((c) => [c.codePointAt(0), +ctx.measureText(c).width.toFixed(2)]));
    }
    return result;
  },
  { faces, chars: CHARS },
);
await browser.close();
writeFileSync(join(HERE, 'fonts.json'), `${JSON.stringify(out)}\n`);
console.log(`measured ${faces.length} faces`);
