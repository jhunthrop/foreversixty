// design/reviews/2026-12-09-raid-log/live-r5/capture.mjs
// Captures of the LIVE site (no local build): the imported Warcraft Logs Hyjal clear 26g4xo3x4nll
// and the first real raid log intw7rravd2v, at 1440 and 390.
//   node design/reviews/2026-12-09-raid-log/live-r5/capture.mjs <out dir>
//
// Round 7: whole pages are shot in a viewport as tall as the page, not with fullPage. The desk and
// paper layers are fixed at 100lvh (web/src/styles/book.css), so a fullPage capture of a 900 px
// viewport painted them once at the top and left a hard step in the ground at the viewport's foot
// (UX r6 MUST 1), and images below the first screen were still lazy sockets (the "blank" Greater
// Heal and Renew icons). Neither exists in a browser. The -y0 and -y1200 files are plain viewport
// shots at those scroll offsets: what a player sees, as evidence.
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
  { name: "own-f20-rating", path: "intw7rravd2v?fight=20&tab=rating" },
  { name: "own-f28-wipe", path: "intw7rravd2v?fight=28" },
];
/** Views also shot as plain viewports at these scroll offsets (the seam check). */
const SCROLLED = new Set(["wcl-night", "wcl-f27-deaths"]);
const SCROLL_OFFSETS = [0, 1200];
/** Chromium's tallest reliable page image. */
const MAX_HEIGHT = 16000;
const WIDTHS = [
  { name: "1440", viewport: { width: 1440, height: 900 } },
  { name: "390", viewport: { width: 390, height: 844 }, mobile: true },
];

/** The whole page in one viewport as tall as the document, then the viewport put back. */
async function shootWholePage(page, viewport, path) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: viewport.width, height: Math.min(height, MAX_HEIGHT) });
  await page.waitForTimeout(800);
  await page.screenshot({ path });
  await page.setViewportSize(viewport);
}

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
      if (SCROLLED.has(view.name)) {
        for (const offset of SCROLL_OFFSETS) {
          await page.evaluate((y) => window.scrollTo(0, y), offset);
          await page.waitForTimeout(500);
          await page.screenshot({ path: join(out, `${view.name}-${width.name}-y${offset}.png`) });
        }
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      await shootWholePage(page, width.viewport, join(out, `${view.name}-${width.name}.png`));
      // The phone's night rail folds to one row; one capture with its Prep list open.
      if (view.name.endsWith("-night") && width.mobile === true) {
        const prep = page.getByTestId("night-fold-prep");
        if ((await prep.count()) > 0) {
          await prep.click();
          await shootWholePage(page, width.viewport, join(out, `${view.name}-${width.name}-prep-open.png`));
        }
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
}
