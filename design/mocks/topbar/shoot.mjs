// design/mocks/topbar/shoot.mjs
// Screenshots the top bar mocks (design/mocks/web/topbar/index.html, built by build.py) into
// design/reviews/2026-12-07-top-bar/. Playwright comes from the web package:
//   cd web && node ../design/mocks/topbar/shoot.mjs
// FS_PLAYWRIGHT_FROM names another web/ folder whose node_modules holds Playwright (a worktree
// without its own install).
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const WEB = process.env.FS_PLAYWRIGHT_FROM ?? path.join(ROOT, 'web');
const { chromium } = createRequire(path.join(WEB, 'package.json'))('playwright');
const MOCK = pathToFileURL(path.join(ROOT, 'design/mocks/web/topbar/index.html')).href;
const OUT = path.join(ROOT, 'design/reviews/2026-12-07-top-bar');

// [file, query, width, height, fullPage]
const SHOTS = [
  ['current-guild-1440', 'shell=current&page=guild', 1440, 1074, false],
  ['hybrid-guild-1440', 'shell=hybrid&page=guild', 1440, 1074, false],
  ['current-home-1440', 'shell=current&page=home&who=member', 1440, 1074, false],
  ['hybrid-home-1440', 'shell=hybrid&page=home&who=member', 1440, 1074, false],
  ['hybrid-guild-2000', 'shell=hybrid&page=guild', 2000, 1125, false],
  ['hybrid-guild-1024', 'shell=hybrid&page=guild', 1024, 768, false],
  ['hybrid-guild-1024-boost-tip', 'shell=hybrid&page=guild&tip=boost', 1024, 768, false],
  ['hybrid-guild-1440x900', 'shell=hybrid&page=guild', 1440, 900, false],
  ['phone-390-closed', 'shell=hybrid&page=guild', 390, 844, false],
  ['phone-390-drawer', 'shell=hybrid&page=guild&open=drawer', 390, 844, false],
  ['phone-390-bell', 'shell=hybrid&page=guild&open=sheet', 390, 844, false],
  ['phone-390-messages', 'shell=hybrid&page=guild&open=msgsheet', 390, 844, false],
  ['phone-390-search', 'shell=hybrid&page=guild&open=searchsheet', 390, 844, false],
  ['current-phone-390', 'shell=current&page=guild', 390, 844, false],
  ['bell-open-1440', 'shell=hybrid&page=guild&open=bell', 1440, 1074, false],
  ['bell-open-member-1280', 'shell=hybrid&page=home&who=member&open=bell', 1280, 900, false],
  ['bell-99plus-1440', 'shell=hybrid&page=guild&open=bell&unread=120&msgs=14', 1440, 1074, false],
  ['bell-loading-1440', 'shell=hybrid&page=guild&open=bell&state=loading', 1440, 900, false],
  ['bell-error-1440', 'shell=hybrid&page=guild&open=bell&state=error', 1440, 900, false],
  ['bell-empty-1440', 'shell=hybrid&page=home&who=member&open=bell&unread=0&state=empty', 1440, 900, false],
  ['focus-1440', 'shell=hybrid&page=guild&focus=1&tip=envelope', 1440, 900, false],
  ['inbox-open-1440', 'shell=hybrid&page=guild&open=envelope', 1440, 1074, false],
  ['inbox-empty-1440', 'shell=hybrid&page=home&who=guildless&open=envelope&msgs=0&unread=0&state=empty', 1440, 900, false],
  ['search-typeahead-1440', 'shell=hybrid&page=guild&open=search', 1440, 900, false],
  ['boost-open-1440', 'shell=hybrid&page=guild&open=boost', 1440, 1074, false],
  ['boost-open-not-supporting-1440', 'shell=hybrid&page=home&who=nosup&open=boost', 1440, 900, false],
  ['states-1440', 'states=1', 1440, 900, true],
];

async function main() {
  const browser = await chromium.launch();
  try {
    for (const [file, query, width, height, fullPage] of SHOTS) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
      await page.goto(`${MOCK}?${query}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(OUT, `${file}.png`), fullPage });
      await page.close();
      process.stdout.write(`${file}.png\n`);
    }
    await compare(browser, 'compare-guild-1440', ['current-guild-1440', 'hybrid-guild-1440']);
    await compare(browser, 'compare-home-1440', ['current-home-1440', 'hybrid-home-1440']);
  } finally {
    await browser.close();
  }
}

/** Two shots side by side at the same scale, each under its caption. */
async function compare(browser, file, shots) {
  const cells = shots
    .map((s) => `<figure><figcaption>${s.startsWith('current') ? 'Today' : 'Hybrid top bar'}</figcaption><img src="${pathToFileURL(path.join(OUT, `${s}.png`)).href}"></figure>`)
    .join('');
  const html = `<!doctype html><style>body{margin:0;background:#100a06;color:#e3dfd9;font:600 22px Arial;display:flex;gap:24px;padding:24px}figure{margin:0}figcaption{margin:0 0 10px}img{display:block;width:1440px;border:1px solid #3d342d}</style>${cells}`;
  const tmp = path.join(OUT, `.${file}.html`);
  writeFileSync(tmp, html);
  const page = await browser.newPage({ viewport: { width: 2 * 1440 + 72, height: 1140 } });
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(OUT, `${file}.png`), fullPage: true });
  await page.close();
  (await import('node:fs')).rmSync(tmp);
  process.stdout.write(`${file}.png\n`);
}

await main();
