// design/reviews/2026-12-09-raid-log/after/capture.mjs
// Full-page captures of the first real Forever raid log (/reports/intw7rravd2v) on a local build
// (raid log spec 2026-12-09, acceptance). The site is the e2e build (FOREVER_DATA=fixture, API on
// the dead port) served by `npm run preview`; this script answers the page's report route with the
// fixture shell re-pointed at the real id, the report meta from a saved copy of the public
// GET /v1/reports/intw7rravd2v (META), and the fight files read-only from the public /logs-data/.
// Every other API call is refused, so nothing writes anywhere.
//
//   node design/reviews/2026-12-09-raid-log/after/capture.mjs <base url> <meta.json> <out dir>
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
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
  { name: "wipe-28", query: "?fight=28" },
  { name: "wipe-18", query: "?fight=18" },
  { name: "kill-20", query: "?fight=20" },
];
const WIDTHS = [
  { name: "1440", viewport: { width: 1440, height: 900 } },
  { name: "390", viewport: { width: 390, height: 844 }, mobile: true },
];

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
        headers: {
          "access-control-allow-origin": base,
          "access-control-allow-credentials": "true",
        },
        body: meta,
      });
    return route.fulfill({
      status: 404,
      contentType: "application/json",
      headers: {
        "access-control-allow-origin": base,
        "access-control-allow-credentials": "true",
      },
      body: JSON.stringify({
        error: { code: "not_found", message: "not in the capture" },
      }),
    });
  });
  // The fight files, read-only from the public data host, handed back with the page's origin.
  await page.route("https://foreversixty.gg/logs-data/**", async (route) => {
    if (route.request().method() !== "GET") return route.abort();
    const response = await route.fetch();
    return route.fulfill({
      response,
      headers: { ...response.headers(), "access-control-allow-origin": "*" },
    });
  });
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
    const page = await context.newPage();
    await wire(page);
    for (const view of VIEWS) {
      await page.goto(`${base}/reports/${ID}${view.query}`, {
        waitUntil: "networkidle",
      });
      await page.waitForSelector('[data-testid="report-page"]', {
        timeout: 60_000,
      });
      await page.waitForTimeout(1500);
      await page.screenshot({
        path: join(out, `${view.name}-${width.name}.png`),
        fullPage: true,
      });
    }
    if (width.name === "1440") {
      await page.goto(`${base}/reports/${ID}`, { waitUntil: "networkidle" });
      await page
        .getByTestId("report-fight-group")
        .locator('button:visible, [role="combobox"]:visible')
        .first()
        .click();
      await page.waitForTimeout(500);
      await page.screenshot({
        path: join(out, `fight-select-${width.name}.png`),
      });
    }
    await context.close();
  }
} finally {
  await browser.close();
}
