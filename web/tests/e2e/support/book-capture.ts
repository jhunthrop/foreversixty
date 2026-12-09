// web/tests/e2e/support/book-capture.ts
// The one capture helper of the book redesign (plan 2026-12-08-book-redesign.md P2): every step's
// captures at the six widths the owner reviews (spec 12 Widths), the scrolled sticky-bar captures,
// and the same-scale side-by-side with the mock. Files land in
// design/reviews/2026-12-08-book-redesign/<step>/<name>-<width>[-<state>][-scrolled-600].png.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import sharp from 'sharp';
import { expect } from './test';
import { FRAME_PAGES, type FramePage } from './frame-pages';

export const BOOK_WIDTHS = [360, 390, 1024, 1440, 1920, 2000] as const;
export type BookWidth = (typeof BOOK_WIDTHS)[number];
export type BookState = 'default' | 'hover' | 'focus' | 'loading' | 'empty' | 'error';

/** One page of every type in the fixture build, each in a settled state (frame-pages.ts). */
export const BOOK_PAGES: readonly FramePage[] = FRAME_PAGES;

export interface BookShot {
  step: string;
  name: string;
  /** The URL path opened; routes the page needs are set on `page` before the capture. */
  path: string;
  width: BookWidth;
  /** Names the file; `prepare` puts the page in it. */
  state?: BookState;
  /** Scroll this many px first and capture the viewport (the sticky bar and the gutter). */
  scrolled?: number;
  prepare?: (page: Page) => Promise<void>;
}

const REVIEWS = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../../design/reviews/2026-12-08-book-redesign',
);
const HEIGHT = 900;
const STICKY_SCROLL = 600;
const STICKY_WIDTHS: readonly BookWidth[] = [1440, 390];
const SIDE_GAP = 24;
const SIDE_GROUND = '#1a120c';

function shotPath(shot: BookShot): string {
  const state = shot.state === undefined || shot.state === 'default' ? '' : `-${shot.state}`;
  const scrolled = shot.scrolled === undefined ? '' : `-scrolled-${shot.scrolled}`;
  return path.join(REVIEWS, shot.step, `${shot.name}-${shot.width}${state}${scrolled}.png`);
}

/** Textures painted, fonts loaded and every lazy image fetched (a full-page shot never scrolls
 *  them into view, so below-the-fold icons would draw as bare frames): nothing arrives after the
 *  shutter. */
async function settle(page: Page): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('data-tex', 'ready');
  await page.evaluate(async () => {
    const lazy = [...document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')];
    for (const img of lazy) img.loading = 'eager';
    await Promise.all(lazy.map((img) => img.decode().catch(() => undefined)));
    await document.fonts.ready;
  });
}

async function scrollBy(page: Page, px: number): Promise<void> {
  // Wheel over the page's centre: at the corner the pointer sits on the nav, which scrolls itself.
  const viewport = page.viewportSize();
  if (viewport !== null) await page.mouse.move(viewport.width / 2, viewport.height / 2);
  await page.mouse.wheel(0, px);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(px - 1);
}

/** Opens the shot's page at its width, prepares and captures it; returns the PNG path. */
export async function captureBook(page: Page, shot: BookShot): Promise<string> {
  const out = shotPath(shot);
  mkdirSync(path.dirname(out), { recursive: true });
  await page.setViewportSize({ width: shot.width, height: HEIGHT });
  await page.goto(shot.path);
  await page.waitForLoadState('networkidle');
  await shot.prepare?.(page);
  await settle(page);
  if (shot.scrolled !== undefined) await scrollBy(page, shot.scrolled);
  await page.screenshot({ path: out, fullPage: shot.scrolled === undefined });
  return out;
}

async function hasStickyBar(page: Page): Promise<boolean> {
  return (await page.locator('[data-control-bar].ui-cbar--sticky').count()) > 0;
}

/** All six widths, plus scrolled 600 at 1440 and 390 when the page has a sticky control bar. */
export async function captureSet(page: Page, base: Omit<BookShot, 'width'>): Promise<string[]> {
  const shots: string[] = [];
  for (const width of BOOK_WIDTHS) shots.push(await captureBook(page, { ...base, width }));
  if (!(await hasStickyBar(page))) return shots;
  for (const width of STICKY_WIDTHS) {
    shots.push(await captureBook(page, { ...base, width, scrolled: STICKY_SCROLL }));
  }
  return shots;
}

/** The mock and the build at the same scale, side by side on the desk colour. */
export async function sideBySide(mockPng: string, buildPng: string, out: string): Promise<void> {
  const [mock, build] = await Promise.all([sharp(mockPng).metadata(), sharp(buildPng).metadata()]);
  const width = (mock.width ?? 0) + SIDE_GAP + (build.width ?? 0);
  const height = Math.max(mock.height ?? 0, build.height ?? 0);
  mkdirSync(path.dirname(out), { recursive: true });
  await sharp({ create: { width, height, channels: 4, background: SIDE_GROUND } })
    .composite([
      { input: mockPng, left: 0, top: 0 },
      { input: buildPng, left: (mock.width ?? 0) + SIDE_GAP, top: 0 },
    ])
    .png()
    .toFile(out);
}
