// design/reviews/2026-12-09-raid-log/live-r5/capture.mjs
// Round 5: full-page captures of the LIVE site (no local build): the imported Warcraft Logs
// Hyjal clear 26g4xo3x4nll and the first real raid log intw7rravd2v, at 1440 and 390.
//   node design/reviews/2026-12-09-raid-log/live-r5/capture.mjs <out dir>
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(new URL("../../../../web/package.json", import.meta.url));
const { chromium } = require("playwright");
const [out] = process.argv.slice(2);
if (!out) throw new Error("usage: capture.mjs <out dir>");

const BASE = "https://foreversixty.gg/reports";
const VIEWS = [
  { name: "wcl-night", path: "26g4xo3x4nll" },
  { name: "wcl-f27-kill", path: "26g4xo3x4nll?fight=27" },
  { name: "wcl-f24-wipe", path: "26g4xo3x4nll?fight=24" },
  { name: "wcl-f27-rating", path: "26g4xo3x4nll?fight=27&tab=rating" },
  { name: "wcl-f27-deaths", path: "26g4xo3x4nll?fight=24&tab=deaths" },
  { name: "wcl-f37-healing", path: "26g4xo3x4nll?fight=37&tab=healing" },
  { name: "own-night", path: "intw7rravd2v" },
  { name: "own-f20-kill", path: "intw7rravd2v?fight=20" },
  { name: "own-f28-wipe", path: "intw7rravd2v?fight=28" },
];
const WIDTHS = [
  { name: "1440", viewport: { width: 1440, height: 900 } },
  { name: "390", viewport: { width: 390, height: 844 }, mobile: true },
];

const browser = await chromium.launch();
try {
  for (const width of WIDTHS) {
    const context = await browser.newContext({
      viewport: width.viewport, isMobile: width.mobile === true, hasTouch: width.mobile === true,
      deviceScaleFactor: 1, timezoneId: "America/Chicago", locale: "en-US",
    });
    const page = await context.newPage();
    for (const view of VIEWS) {
      await page.goto(`${BASE}/${view.path}`, { waitUntil: "networkidle", timeout: 90_000 });
      await page.waitForSelector('[data-testid="report-page"]', { timeout: 60_000 }).catch(() => {});
      await page.waitForTimeout(3000);
      await page.screenshot({ path: join(out, `${view.name}-${width.name}.png`), fullPage: true });
    }
    await context.close();
  }
} finally {
  await browser.close();
}
