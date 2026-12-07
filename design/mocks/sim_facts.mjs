// The data the simulator landing mock shows in "Sim a best-in-slot set", read from a built /sim page:
//   node design/mocks/sim_facts.mjs <base URL> [out file]
// The base URL is required: the build to read, e.g. http://localhost:4500 for `npm run preview -- --port 4500` in web/.
// Writes the facts to [out file], by default design/mocks/data/sim-facts.json, which ws_sim.py draws the landing from
// (FS_SIM_FACTS points ws_sim.py at another file). The parity spec runs this against its own preview at test time
// (web/tests/e2e/support/parity-mocks.ts renderSimMocks, design/parity.md).
//
// Facts only, as bis_facts.mjs: the panel's meta and action label, each class's name and each spec's line (name, the
// set's DPS, its strongest stats, the Guide and BiS labels). The figures are the server render's (lib/sim/bis-set-rail.ts
// over the build's BiS files), so the mock shows the build's numbers; ws_sim.py owns the blocks and where they sit.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const USAGE = [
  "usage: node design/mocks/sim_facts.mjs <base URL> [out file]",
  "  in web/:          npm run build && npm run preview -- --port 4500",
  "  then, repo root:  node design/mocks/sim_facts.mjs http://localhost:4500 && python3 design/mocks/ws_sim.py",
].join("\n");

/** Stops with the usage: the exact command, never a guess at which build to read. */
function fail(why) {
  console.error(`sim_facts.mjs: ${why}\n${USAGE}`);
  process.exit(2);
}

/** The base URL, required and absolute: never whatever happens to hold a default port. */
function baseUrl(arg) {
  if (arg === undefined) fail("the base URL of a running build is required.");
  if (!URL.canParse(arg) || !/^https?:$/.test(new URL(arg).protocol)) fail(`"${arg}" is not an http(s) URL.`);
  return new URL(arg).href.replace(/\/$/, "");
}

const require = createRequire(new URL("../../web/package.json", import.meta.url));
const { chromium } = require("@playwright/test");
const base = baseUrl(process.argv[2]);
const OUT = process.argv[3] ? resolve(process.argv[3]) : new URL("./data/sim-facts.json", import.meta.url);

/** Runs in the page: the best-in-slot set panel's facts. */
function readFacts() {
  const text = (el) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
  const q = (sel, root = document) => root.querySelector(sel);
  const qa = (sel, root = document) => [...root.querySelectorAll(sel)];
  const panel = q('[data-testid="sim-bis-sets"]');
  if (panel === null) throw new Error("sim_facts.mjs: /sim has no [data-testid=sim-bis-sets] panel");
  const grid = q(".ui-row-grid", panel);
  const head = q("h2", panel)?.parentElement;
  return {
    title: text(q("h2", panel)),
    meta: text(head === null || head === undefined ? null : q(".text-small, .text-muted", head)),
    action: text(head === null || head === undefined ? null : q("a", head)).replace(/\s*›$/, ""),
    classes: [...grid.children].map((row) => ({
      name: text(q(".min-w-0 > .block", row)),
      specs: qa('[data-testid="sim-bis-spec"]', row).map((spec) => {
        const [run, guide, bis] = qa("a", spec);
        const dps = q(".tabular-nums", run?.parentElement ?? spec);
        return {
          name: text(run).replace(/\s*›$/, ""),
          dps: dps === null || dps.closest("a") !== null ? null : text(dps),
          stats: text(q(":scope > .text-small", spec)) || null,
          guide: text(guide),
          bis: text(bis),
        };
      }),
    })),
  };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await page.goto(`${base}/sim`, { waitUntil: "networkidle" });
const facts = await page.evaluate(readFacts);
await browser.close();
writeFileSync(OUT, JSON.stringify({ bis_sets: facts }, null, 1) + "\n");
console.log("sim_facts.mjs:", facts.classes.length, "classes,", facts.classes.flatMap((c) => c.specs).length, "specs");
