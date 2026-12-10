// design/reviews/2026-12-09-raid-log/after-r3/capture.mjs
// Full-page captures for the raid leader's r3 items (verdict-raid-leader-r3.md) of the first real
// Forever raid log (/reports/intw7rravd2v) on a local build. As after-r2/capture.mjs: the e2e build
// (FOREVER_DATA=fixture, API on the dead port) served by `npm run preview`, the report route
// answered with the fixture shell re-pointed at the real id, the report meta from a saved copy of
// the public GET /v1/reports/intw7rravd2v, the fight files read-only from the public /logs-data/.
// New in r3: a pull's ratings and parses come from the live public API, read-only, shaped as this
// branch's API answers them (ratings carry min_sample; a percentile from a bracket under the
// minimum sample is the 404 too_few_logs). Also both Copy summary texts (the night and pull 28).
//
//   node design/reviews/2026-12-09-raid-log/after-r3/capture.mjs <base url> <meta envelope.json> <out dir>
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
const LIVE_API = "https://api.foreversixty.gg";
/** The branch's server-side floor (digest.MinParseSample, ratingengine.MinSample). */
const MIN_SAMPLE = 20;
const meta = readFileSync(metaPath, "utf8");

const VIEWS = [
  { name: "night", query: "" },
  { name: "fight20", query: "?fight=20" },
  { name: "fight20-rating", query: "?fight=20&tab=rating" },
  { name: "fight28", query: "?fight=28" },
  { name: "fight28-healing", query: "?fight=28&tab=healing" },
  { name: "fight19", query: "?fight=19" },
  { name: "fight51", query: "?fight=51" },
  { name: "fight53", query: "?fight=53" },
];
const WIDTHS = [
  { name: "1440", viewport: { width: 1440, height: 900 } },
  { name: "390", viewport: { width: 390, height: 844 }, mobile: true },
];

const CORS = {
  "access-control-allow-origin": base,
  "access-control-allow-credentials": "true",
};

function json(route, status, body) {
  return route.fulfill({
    status,
    contentType: "application/json",
    headers: CORS,
    body: JSON.stringify(body),
  });
}

async function live(path) {
  const response = await fetch(`${LIVE_API}${path}`, {
    headers: { "user-agent": "capture-client" },
  });
  return { status: response.status, body: await response.json() };
}

/** A fight's ratings as this branch answers them: the live rows plus min_sample. */
async function ratings(route, path) {
  const { status, body } = await live(path);
  if (status !== 200) return json(route, status, body);
  return json(route, 200, {
    ...body,
    data: { ...body.data, min_sample: MIN_SAMPLE },
  });
}

/** A parse as this branch answers it: a bracket under the floor is 404 too_few_logs. */
async function percentile(route, path) {
  const { status, body } = await live(path);
  const ranked = body?.data?.ranked ?? 0;
  if (status !== 200 || ranked >= MIN_SAMPLE) return json(route, status, body);
  return json(route, 404, {
    ok: false,
    error: {
      code: "too_few_logs",
      message:
        "too few logs of this spec on this boss to place a parse yet",
      fields: { ranked, min_sample: MIN_SAMPLE },
    },
  });
}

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
    const path = `${url.pathname}${url.search}`;
    if (route.request().method() !== "GET")
      return json(route, 405, { error: { code: "read_only" } });
    if (url.pathname === `/v1/reports/${ID}`)
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: CORS,
        body: meta,
      });
    if (/^\/v1\/reports\/[^/]+\/fights\/\d+\/ratings$/.test(url.pathname))
      return ratings(route, path);
    if (url.pathname === "/v1/rankings/percentile")
      return percentile(route, path);
    return json(route, 404, {
      error: { code: "not_found", message: "not in the capture" },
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
  await page.waitForTimeout(2500);
}

async function copySummary(page, file) {
  await page.getByTestId("copy-summary").first().click();
  await page.waitForTimeout(300);
  const text = await page.evaluate(() => navigator.clipboard.readText());
  writeFileSync(join(out, file), `${text}\n`);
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
    if (width.name === "1440") {
      await open(page, "");
      await copySummary(page, "copy-summary-night.txt");
      await open(page, "?fight=28");
      await copySummary(page, "copy-summary-fight28.txt");
    }
    await context.close();
  }
} finally {
  await browser.close();
}
