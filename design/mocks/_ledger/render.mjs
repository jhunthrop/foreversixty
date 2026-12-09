// Renders every [data-shot] element of a dark-ledger surface mock to its own PNG.
// Usage: node design/mocks/_ledger/render.mjs <mock.html> <out-dir> [scale]
// Playwright comes from the main checkout's web/node_modules (PLAYWRIGHT_DIR overrides it).
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const PLAYWRIGHT_DIR = process.env.PLAYWRIGHT_DIR ?? '/Users/jh/code/forever/web/node_modules/';
const DEFAULT_SCALE = 2;
const VIEWPORT = { width: 1800, height: 1200 };

const [, , htmlArg, outArg, scaleArg] = process.argv;
if (!htmlArg || !outArg) {
  console.error('usage: render.mjs <mock.html> <out-dir> [scale]');
  process.exit(2);
}
const require = createRequire(PLAYWRIGHT_DIR);
const { chromium } = require('playwright');

// CSS masks (the icon glyphs) need a real origin, so the mocks are served over HTTP from design/mocks.
const MOCKS_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.js': 'text/javascript' };
const server = createServer((req, res) => {
  const path = normalize(join(MOCKS_ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!path.startsWith(MOCKS_ROOT)) { res.writeHead(403).end(); return; }
  readFile(path).then(
    (body) => res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body),
    () => res.writeHead(404).end(),
  );
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}/`;
const htmlPath = relative(MOCKS_ROOT, resolve(htmlArg));
if (htmlPath.startsWith('..')) throw new Error(`${htmlArg} is not under ${MOCKS_ROOT}`);

const outDir = resolve(outArg);
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: Number(scaleArg ?? DEFAULT_SCALE) });
  await page.goto(base + htmlPath.split(sep).join('/'), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const shots = await page.$$('[data-shot]');
  if (shots.length === 0) throw new Error(`${htmlArg}: no [data-shot] elements`);
  for (const el of shots) {
    const name = await el.getAttribute('data-shot');
    await el.screenshot({ path: join(outDir, `${name}.png`) });
    console.log(join(outDir, `${name}.png`));
  }
} finally {
  await browser.close();
  server.close();
}
