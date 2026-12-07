// The copy the shared build mocks render (ws_shared_build.py, the API-rendered /b/:id page):
//   node design/mocks/shared_build_facts.mjs [out.json]  ->  design/mocks/data/shared-build-facts.json (or out.json)
// Bundles the TypeScript modules themselves with esbuild (web/node_modules), never retyped: the planner's
// shared-link copy (lib/planner/copy.ts plannerCopy, bandCompareCopy).
import { createRequire } from "node:module";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const WEB = new URL("../../web/", import.meta.url).pathname;
const require = createRequire(join(WEB, "package.json"));
const esbuild = require("esbuild");
const OUT = process.argv[2] ? pathToFileURL(process.argv[2]) : new URL("./data/shared-build-facts.json", import.meta.url);
const src = (p) => JSON.stringify(WEB + p);

// The view counts the mocks print (web-b and web-b-you 41, web-b-holy 7, web-b-fire 12).
const VIEWS = [41, 7, 12];

const entry = `
import { plannerCopy, bandCompareCopy } from ${src("src/lib/planner/copy.ts")};

export default {
  note: plannerCopy.sharedLinkNote, fork: plannerCopy.fork, meta: plannerCopy.sharedMeta, guideBuild: bandCompareCopy.sharedHeading,
  views: Object.fromEntries(${JSON.stringify(VIEWS)}.map((n) => [n, plannerCopy.sharedViews(n)])),
};`;
const dir = mkdtempSync(join(tmpdir(), "shared-build-facts-"));
const outfile = join(dir, "facts.mjs");
await esbuild.build({ stdin: { contents: entry, resolveDir: WEB, loader: "ts" }, bundle: true, platform: "node", format: "esm",
  outfile, logLevel: "error", define: { "import.meta.env": "{}" }, loader: { ".json": "json", ".svelte": "empty" } });
const facts = (await import(pathToFileURL(outfile).href)).default;
writeFileSync(OUT, JSON.stringify(facts, null, 1) + "\n");
console.log(OUT.pathname);
