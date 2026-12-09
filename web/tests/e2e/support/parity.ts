// web/tests/e2e/support/parity.ts
// What the capture tools share (design/parity.md): the page-state lists in design/mocks/web
// (*-parity.json, guild-dense.json), the site's own fonts for a page that asks Google Fonts, motion
// off, and the settle step (the header hydrated, animations frozen, fonts in, scrolled to the top).
// The book-era region gate that also lived here was retired with its mocks on 2026-12-09.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, type Page } from '@playwright/test';

const WEB_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const REPO_ROOT = path.resolve(WEB_ROOT, '..');
const MOCKS_DIR = path.join(REPO_ROOT, 'design/mocks/web');
export const PARITY_OUT = path.join(WEB_ROOT, 'test-results/parity');

export interface ParityState {
  id: string;
  path: string;
  mock: string;
  /** In a review-capture config (guild-dense.json): the state is also a parity state. */
  parity?: boolean;
}

export interface ParityConfig {
  viewport: { width: number; height: number };
  states: ParityState[];
}

export function readParityConfig(file: string): ParityConfig {
  return JSON.parse(readFileSync(path.join(MOCKS_DIR, file), 'utf8')) as ParityConfig;
}

const FONT_FILES: readonly [family: string, weight: number, file: string][] = [
  ['Open Sans', 400, 'open-sans-400-subset.woff2'],
  ['Open Sans', 600, 'open-sans-600-subset.woff2'],
  ['Open Sans', 700, 'open-sans-700-subset.woff2'],
  ['Archivo', 600, 'archivo-600-subset.woff2'],
  ['Marcellus', 400, 'marcellus-400-subset.woff2'],
];

/** The site's own font files as @font-face rules, for the mock's Google Fonts request: both
 *  sides then lay text out with the same faces, offline. */
function siteFontCss(): string {
  return FONT_FILES.map(([family, weight, file]) => {
    const data = readFileSync(path.join(WEB_ROOT, 'src/assets/fonts', file)).toString('base64');
    return `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;src:url(data:font/woff2;base64,${data}) format('woff2')}`;
  }).join('\n');
}

const FREEZE_CSS =
  '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';

/** Before navigation: fonts served locally, motion off. */
export async function prepareParityPage(page: Page): Promise<void> {
  const css = siteFontCss();
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: css }),
  );
  await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
}

/** After the page is ready: animations frozen, fonts loaded, scrolled to the top. */
/**
 * The site header as a reader sees it once the page has loaded: its one island (the character
 * selector, `client:idle-after-load`) hydrated, so the pre-rendered chip has given way to the
 * live control. Astro removes an island's `ssr` attribute when it mounts. A mock's header is the
 * capture of that hydrated state (chrome-capture.spec.ts waits here too) and has no `ssr` island,
 * so the wait is immediate there; on the build it closes the race the comparison used to run.
 */
export async function waitForChromeHydrated(page: Page): Promise<void> {
  await expect(page.locator('[data-site-header] astro-island[ssr]')).toHaveCount(0, { timeout: 15_000 });
}

export async function settleParityPage(page: Page): Promise<void> {
  await waitForChromeHydrated(page);
  await page.addStyleTag({ content: FREEZE_CSS });
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo(0, 0);
  });
}
