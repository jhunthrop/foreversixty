// web/tests/e2e/raid-first-captures.spec.ts
// Not a test: the raid-first persona gate's web captures (plan 2026-12-10-raid-first, Task C5)
// from the built fixture site. Skipped unless RAID_FIRST_CAPTURE=1:
//
//   RAID_FIRST_CAPTURE=1 E2E_SKIP_BUILD=1 \
//     npx playwright test tests/e2e/raid-first-captures.spec.ts --project=desktop --workers=4
//
// Every changed player-facing page at 1440 and 360: home signed out and in, the BiS landing, two
// specs' level 60 BiS and pre-raid pages, the sim, a level 60 and a level 45 character, the
// guild overview and roster, the tier list, the 404 page, site search and the phone nav drawer.
// Files in design/reviews/2026-12-10-raid-first/integ/.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { FRAME_PAGES, openFramePage } from './support/frame-pages';
import { openHome } from './support/home-page';
import { routeRealIcons } from './support/real-icons';
import { CHARACTER, CHARACTER_PATH, CHARACTER_URL, GEAR } from './support/character-fixture';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'design/reviews/2026-12-10-raid-first/integ');
const WIDTHS = [1440, 360] as const;

const ok = (data: unknown) => ({
  status: 200,
  contentType: 'application/json',
  body: JSON.stringify({ ok: true, data, error: null, request_id: 'capture' }),
});

interface Shot {
  id: string;
  widths?: readonly number[];
  open: (page: Page) => Promise<void>;
  then?: (page: Page, width: number) => Promise<void>;
}

const framePage = (id: string) => async (page: Page) => {
  const found = FRAME_PAGES.find((p) => p.id === id);
  if (found === undefined) throw new Error(`no frame page ${id}`);
  await openFramePage(page, found);
};

const bisPage = (href: string) => async (page: Page) => {
  await page.goto(href);
  await expect(page.locator('html[data-bis-pending]')).toHaveCount(0);
};

async function openLevel45(page: Page): Promise<void> {
  const data = { ...CHARACTER.data, ...GEAR, character: { ...CHARACTER.data.character, level: 45 } };
  await page.route(CHARACTER_URL, (route) => route.fulfill(ok(data)));
  await page.route(`${CHARACTER_URL}/rating`, (route) =>
    route.fulfill({ status: 404, contentType: 'application/json', body: '{"ok":false,"data":null}' }),
  );
  await page.goto(CHARACTER_PATH);
  await expect(page.getByTestId('character-gear-section')).toBeVisible();
}

async function openSearch(page: Page, width: number): Promise<void> {
  await page.route('**/v1/characters/search*', (route) =>
    route.fulfill(
      ok({
        rows: [
          {
            key: 'us/pvp/emberly',
            region: 'us',
            ruleset: 'pvp',
            name: 'Emberly',
            class: 'mage',
            level: 60,
            spec: 'Fire',
          },
        ],
      }),
    ),
  );
  await expect(page.locator('[data-top-bar][data-header-wired]')).toHaveCount(1);
  if (width < 640) await page.getByTestId('top-search-button').click();
  await page.getByTestId('site-search-input').fill('Ember');
  await page.waitForTimeout(600);
}

async function openDrawer(page: Page, width: number): Promise<void> {
  if (width >= 640) return;
  await page.getByTestId('menu-button').click();
  await expect(page.getByTestId('nav-brand').locator('visible=true').first()).toBeVisible();
  await page.waitForTimeout(800);
}

const SHOTS: readonly Shot[] = [
  { id: 'home-out', open: (page) => openHome(page, {}) },
  {
    id: 'home-in',
    open: (page) =>
      openHome(page, {
        me: 'me-60.json',
        feed: 'feed-60.json',
        home: 'home-60.json',
        guild: 'guild-home-60.json',
      }),
  },
  { id: 'bis-landing', open: framePage('bis-landing') },
  { id: 'bis-hunter-marksmanship', open: bisPage('/bis/hunter/marksmanship') },
  { id: 'bis-hunter-marksmanship-pre-raid', open: bisPage('/bis/hunter/marksmanship/pre-raid') },
  { id: 'bis-warrior-protection', open: bisPage('/bis/warrior/protection') },
  { id: 'bis-warrior-protection-pre-raid', open: bisPage('/bis/warrior/protection/pre-raid') },
  { id: 'sim-landing', open: framePage('sim') },
  { id: 'sim-result', open: framePage('sim-result') },
  { id: 'character-60', open: framePage('character') },
  { id: 'character-45', open: openLevel45 },
  { id: 'guild-overview', open: framePage('guild') },
  { id: 'guild-roster', open: framePage('guild-roster') },
  { id: 'tiers', open: framePage('tiers') },
  { id: '404', open: framePage('404') },
  { id: 'search', open: framePage('bis-landing'), then: openSearch },
  { id: 'nav-drawer', widths: [360], open: framePage('bis-landing'), then: openDrawer },
];

async function settle(page: Page): Promise<void> {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
}

test.describe('raid-first captures', () => {
  test.skip(process.env.RAID_FIRST_CAPTURE !== '1', 'captures run on demand');
  test.skip(({ isMobile }) => isMobile, 'one project takes every width');
  test.describe.configure({ timeout: 120_000 });
  test.beforeAll(() => mkdirSync(OUT, { recursive: true }));
  test.beforeEach(({ page }) => routeRealIcons(page));

  for (const shot of SHOTS) {
    for (const width of shot.widths ?? WIDTHS) {
      test(`${shot.id} at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: width < 640 ? 800 : 900 });
        await shot.open(page);
        await settle(page);
        await shot.then?.(page, width);
        const fullPage = shot.id !== 'search' && shot.id !== 'nav-drawer';
        await page.screenshot({ path: path.join(OUT, `web-${shot.id}-${width}.png`), fullPage });
      });
    }
  }
});
