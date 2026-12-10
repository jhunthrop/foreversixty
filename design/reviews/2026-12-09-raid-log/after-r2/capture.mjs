// design/reviews/2026-12-09-raid-log/after-r2/capture.mjs
// Full-page captures for the raid leader's r2 items (verdict-raid-leader-r2.md) of the first real
// Forever raid log (/reports/intw7rravd2v) on a local build. As after/capture.mjs: the e2e build
// (FOREVER_DATA=fixture, API on the dead port) served by `npm run preview`, the report route
// answered with the fixture shell re-pointed at the real id, the report meta from a saved copy of
// the public GET /v1/reports/intw7rravd2v, the fight files read-only from the public /logs-data/,
// every other API call refused. Also the night's Players sliced to one boss, the Compare tab, a
// viewport shot scrolled to the foot (the nav's leather is fixed, so a full-page capture cannot
// show it past the first screen), and the Copy summary text as the clipboard got it.
//
//   node design/reviews/2026-12-09-raid-log/after-r2/capture.mjs <base url> <meta envelope.json> <out dir>
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const require = createRequire(
  new URL("../../../../web/package.json", import.meta.url),
);
const { chromium } = require("playwright");

const [base, metaPath, out] = process.argv.slice(2);
if (!base || !metaPath || !out)
  throw new Error("usage: capture.mjs <base url> <meta.json> <out dir>");

const ID = "intw7rravd2v";
const DEAD_API = "http://127.0.0.1:9";
const meta = readFileSync(metaPath, "utf8");

const VIEWS = [
  { name: "night", query: "" },
  { name: "fight28", query: "?fight=28" },
  { name: "fight19", query: "?fight=19" },
  { name: "fight20", query: "?fight=20" },
  { name: "fight51", query: "?fight=51" },
  { name: "compare-28-29", query: "?fight=28&tab=compare&with=29" },
];
const WIDTHS = [
  { name: "1440", viewport: { width: 1440, height: 900 } },
  { name: "390", viewport: { width: 390, height: 844 }, mobile: true },
];

const CORS = {
  "access-control-allow-origin": base,
  "access-control-allow-credentials": "true",
};

async function wire(page) {
  const shell = await (await fetch(`${base}/reports/fixture2abcd`)).text();
  const html = shell
    .replace(/data-report-id="fixture2abcd"/g, `data-report-id="${ID}"`)
    .replace(/ data-report="[^"]*"/, "");
  await page.route(`${base}/reports/${ID}*`, (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: html }),
  );
  await page.route(`${DEAD_API}/**`, (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === `/v1/reports/${ID}`)
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: CORS,
        body: meta,
      });
    return route.fulfill({
      status: 404,
      contentType: "application/json",
      headers: CORS,
      body: JSON.stringify({
        error: { code: "not_found", message: "not in the capture" },
      }),
    });
  });
  await page.route("https://foreversixty.gg/logs-data/**", async (route) => {
    if (route.request().method() !== "GET") return route.abort();
    const response = await route.fetch();
    return route.fulfill({
      response,
      headers: { ...response.headers(), "access-control-allow-origin": "*" },
    });
  });
}

async function open(page, query) {
  await page.goto(`${base}/reports/${ID}${query}`, {
    waitUntil: "networkidle",
  });
  await page.waitForSelector('[data-testid="report-page"]', {
    timeout: 60_000,
  });
  await page.waitForTimeout(2000);
}

const browser = await chromium.launch(
  process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : {},
);
try {
  for (const width of WIDTHS) {
    const context = await browser.newContext({
      viewport: width.viewport,
      isMobile: width.mobile === true,
      hasTouch: width.mobile === true,
      deviceScaleFactor: 1,
      timezoneId: "America/Chicago",
      locale: "en-US",
    });
    await context.grantPermissions(["clipboard-read", "clipboard-write"], {
      origin: base,
    });
    const page = await context.newPage();
    await wire(page);
    for (const view of VIEWS) {
      await open(page, view.query);
      await page.screenshot({
        path: join(out, `${view.name}-${width.name}.png`),
        fullPage: true,
      });
    }
    // The night's Players sliced to one boss.
    await open(page, "");
    await page
      .locator('select[data-testid="night-players-boss"]')
      .selectOption("Old Gloomlurker", { force: true });
    await page.waitForTimeout(500);
    await page.getByTestId("night-view").screenshot({
      path: join(out, `night-players-gloomlurker-${width.name}.png`),
    });
    if (width.name === "1440") {
      await page.getByRole("button", { name: "Copy summary" }).click();
      await page.waitForTimeout(300);
      const text = await page.evaluate(() => navigator.clipboard.readText());
      writeFileSync(join(out, "copy-summary.txt"), `${text}\n`);
      await page.evaluate(() =>
        window.scrollTo(0, document.body.scrollHeight),
      );
      await page.waitForTimeout(500);
      await page.screenshot({ path: join(out, `night-foot-${width.name}.png`) });
    }
    await context.close();
  }
} finally {
  await browser.close();
}
