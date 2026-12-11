// web/tests/e2e/redirects.spec.ts
// Astro preview (the server this suite runs against) does not read web/public/_redirects --
// only Cloudflare Pages does. This spec reads the file, resolves old URLs through it the way
// Cloudflare does (first matching row wins, `:name` placeholders, a trailing `*` splat, the
// query string dropped), and then asks the preview server for the target, which must answer
// 200 on its own: one hop, never a chain. The companion build-time check
// (scripts/check-no-removed-routes.mjs, run from `npm run build`) proves the routes it names
// are actually gone from the built site.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from './support/test';

const REDIRECTS_PATH = fileURLToPath(new URL('../../public/_redirects', import.meta.url));

type Row = readonly [from: string, to: string, status: string];

function readRows(): Row[] {
  return readFileSync(REDIRECTS_PATH, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .map((line) => line.split(/\s+/) as unknown as Row);
}

/** The target `pathname` resolves to through one row, or undefined when the row does not match. */
function applyRow([from, to]: Row, pathname: string): string | undefined {
  const fromParts = from.split('/');
  const pathParts = pathname.split('/');
  const splat = fromParts.at(-1) === '*';
  if (splat ? pathParts.length < fromParts.length : pathParts.length !== fromParts.length) return undefined;
  const params = new Map<string, string>();
  for (const [index, part] of fromParts.entries()) {
    if (splat && index === fromParts.length - 1) break;
    if (part.startsWith(':')) params.set(part, pathParts[index] ?? '');
    else if (part !== pathParts[index]) return undefined;
  }
  return to.replace(/:[a-z]+/g, (name) => params.get(name) ?? name);
}

/** Where Cloudflare sends `url` (query string dropped), or undefined when no row matches. */
function resolve(rows: readonly Row[], url: string): string | undefined {
  const pathname = url.split('?')[0] ?? url;
  for (const row of rows) {
    const target = applyRow(row, pathname);
    if (target !== undefined) return target;
  }
  return undefined;
}

const EXPECTED_ROWS: ReadonlyArray<readonly [string, string]> = [
  ['/classes', '/bis'],
  ['/zones', '/bis'],
  ['/zones/*', '/bis'],
  ['/dungeons', '/bis'],
  ['/dungeons/*', '/bis'],
  ['/search', '/bis'],
  ['/skyborne', '/changelog'],
  ['/everything-we-know', '/changelog'],
  ['/editions', '/changelog'],
  ['/roadmap', '/changelog'],
  ['/addon', '/setup'],
  ['/guides', '/bis'],
  ['/guides/:class/:spec', '/bis/:class/:spec'],
  ['/guides/:class', '/bis'],
  ['/planner', '/sim'],
  ['/b-unavailable', '/sim'],
  ['/b/*', '/sim'],
  ['/sim/talents', '/sim'],
  ['/bis/:class/:spec/60/pre-raid', '/bis/:class/:spec/pre-raid'],
  ['/bis/:class/:spec/20-29', '/bis/:class/:spec'],
  ['/bis/:class/:spec/30-39', '/bis/:class/:spec'],
  ['/bis/:class/:spec/40-49', '/bis/:class/:spec'],
  ['/bis/:class/:spec/50-59', '/bis/:class/:spec'],
  ['/bis/:class/:spec/60', '/bis/:class/:spec'],
];

/** Old URLs players and search engines hold, and where each must land in one hop. */
const OLD_URLS: ReadonlyArray<readonly [string, string]> = [
  ['/guides', '/bis'],
  ['/guides/warrior', '/bis'],
  ['/guides/warrior/fury', '/bis/warrior/fury'],
  ['/planner', '/sim'],
  ['/planner?spec=warrior-fury', '/sim'],
  ['/b/abc', '/sim'],
  ['/b-unavailable', '/sim'],
  ['/sim/talents', '/sim'],
  ['/classes', '/bis'],
  ['/zones/elwynn-forest', '/bis'],
  ['/bis/warrior/fury/60/pre-raid', '/bis/warrior/fury/pre-raid'],
  ['/bis/warrior/fury/20-29', '/bis/warrior/fury'],
  ['/bis/warrior/fury/50-59', '/bis/warrior/fury'],
  ['/bis/warrior/fury/60', '/bis/warrior/fury'],
];

/** Pages that stay: no row may catch them. */
const LIVE_PAGES = ['/bis/warrior/fury/pre-raid', '/bis/warrior/fury', '/bis', '/sim', '/sim/gear'];

test('every removed route has a 301 row in _redirects', () => {
  const rows = readRows();
  for (const [from, to] of EXPECTED_ROWS) {
    const row = rows.find((r) => r[0] === from);
    expect(row, `no _redirects row for ${from}`).toBeDefined();
    expect(row?.[1]).toBe(to);
    expect(row?.[2]).toBe('301');
  }
});

test('every row is exactly three fields: from, to, 301', () => {
  const text = readFileSync(REDIRECTS_PATH, 'utf8');
  const rows = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
  for (const row of rows) {
    expect(row.split(/\s+/)).toHaveLength(3);
  }
});

test('no row targets a path another row redirects again', () => {
  const rows = readRows();
  for (const [from, to] of rows) {
    const probe = to.replace(/:class/g, 'warrior').replace(/:spec/g, 'fury');
    expect(resolve(rows, probe), `${from} -> ${to} chains`).toBeUndefined();
  }
});

test('the live raid pages are not caught by any redirect', () => {
  const rows = readRows();
  for (const page of LIVE_PAGES) expect(resolve(rows, page), page).toBeUndefined();
});

for (const [oldUrl, target] of OLD_URLS) {
  test(`${oldUrl} lands on ${target} in one hop`, async ({ request }) => {
    expect(resolve(readRows(), oldUrl)).toBe(target);
    const response = await request.get(target, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
  });
}
