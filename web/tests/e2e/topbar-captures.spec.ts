// web/tests/e2e/topbar-captures.spec.ts
// Not a test: the top bar's acceptance screenshots (spec 2026-12-07-top-bar.md section 11) from the
// built site. Skipped unless TOPBAR_CAPTURE=1:
//
//   TOPBAR_CAPTURE=1 E2E_SKIP_BUILD=1 E2E_PORT=4391 \
//     npx playwright test tests/e2e/topbar-captures.spec.ts --project=desktop --workers=4
//
// The guild is the dense Olympus XXVII (support/guild-parity/dense.ts: its fixtures) on the day of
// its Onyxia's Lair night, Wed 13 Jan 2027 2:00 pm CST (TOPBAR_DENSE_NOW); the bar's reads answer
// from the same world (src/fixtures/topbar-worlds.ts TOPBAR_DENSE_WORLD), so the bar, its rows and
// the guild page under them name the same raid, start and counts. Each shot writes
// design/reviews/2026-12-07-top-bar/build/<name>.png; the side-by-sides with the mocks are
// build/compare-<name>.png, the mock left and the build right.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { openGuildState } from './support/guild-parity';
import { GUILD_PARITY_ZONE } from './support/guild-parity/clock';
import { REPO_ROOT, prepareParityPage } from './support/parity';
import { stubTopBar, type TopBarOptions } from './support/topbar';
import {
  TOPBAR_DENSE_NOW,
  TOPBAR_DENSE_WORLD,
  fixtureActivity,
  fixtureInbox,
} from '../../src/fixtures/topbar';

const REVIEWS = path.join(REPO_ROOT, 'design/reviews/2026-12-07-top-bar');
const OUT = path.join(REVIEWS, 'build');
type Viewer = 'officer' | 'member';

interface Size {
  width: number;
  height: number;
}

const DESKTOP: Size = { width: 1440, height: 1074 };
const LAPTOP: Size = { width: 1440, height: 900 };
const RAIL: Size = { width: 1024, height: 768 };
const WIDE: Size = { width: 2000, height: 1125 };
const PHONE: Size = { width: 390, height: 844 };

const json = (data: unknown) => ({
  status: 200,
  contentType: 'application/json',
  body: JSON.stringify({ ok: true, data, error: null, request_id: 'r' }),
});

const DENSE = { now: TOPBAR_DENSE_NOW, world: TOPBAR_DENSE_WORLD } as const;

async function openGuild(page: Page, size: Size, viewer: Viewer = 'officer', bar: TopBarOptions = {}) {
  await page.setViewportSize(size);
  await prepareParityPage(page);
  await stubTopBar(page, { ...DENSE, viewer, mine: true, ...bar });
  await openGuildState(page, viewer === 'officer' ? 'dense-officer' : 'dense-member');
  // The dense opener pins its own clock (Sat 9 Jan); the captures read raid day.
  await page.clock.setFixedTime(TOPBAR_DENSE_NOW);
  await page.reload();
  await expect(page.getByTestId('topbar-bell')).toBeVisible();
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
}

async function openHome(page: Page, size: Size, viewer: Viewer = 'member', bar: TopBarOptions = {}) {
  await openGuild(page, size, viewer, bar);
  await page.goto('/');
  await expect(page.getByTestId('topbar-bell')).toBeVisible();
  await page.waitForLoadState('networkidle');
}

/** Every image on screen has loaded and decoded. A panel's icons are lazy and start loading only
 *  when it opens, so a shot taken at once can catch an empty frame (the member's loot row did). */
async function imagesOnScreenReady(page: Page): Promise<void> {
  await page.evaluate(() => {
    const onScreen = [...document.images].filter((img) => {
      const box = img.getBoundingClientRect();
      return (
        box.width > 0 && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth
      );
    });
    // decode() settles once the image has loaded and decoded; a broken one rejects (its socket shows).
    return Promise.all(onScreen.map((img) => img.decode().catch(() => undefined)));
  });
}

async function shoot(page: Page, name: string): Promise<void> {
  await imagesOnScreenReady(page);
  mkdirSync(OUT, { recursive: true });
  await page.screenshot({ path: path.join(OUT, `${name}.png`), animations: 'disabled', caret: 'hide' });
}

/** The mock left, the build right, at the same scale, labelled. The images go in as data URLs:
 *  a page set from a string has no file access, so file:// images draw as broken. */
async function sideBySide(page: Page, mock: string, build: string, out: string): Promise<void> {
  const mockPath = path.join(REVIEWS, `${mock}.png`);
  if (!existsSync(mockPath)) return;
  const img = (file: string) => `data:image/png;base64,${readFileSync(file).toString('base64')}`;
  await page.setViewportSize({ width: 2900, height: 1200 });
  await page.setContent(
    `<body style="margin:0;background:#111;color:#ddd;font:600 16px sans-serif;display:flex;gap:20px;padding:10px">
      <figure style="margin:0"><figcaption>Mock</figcaption><img src="${img(mockPath)}" style="width:1440px"></figure>
      <figure style="margin:0"><figcaption>Build</figcaption><img src="${img(path.join(OUT, `${build}.png`))}" style="width:1440px"></figure>
    </body>`,
  );
  await page.waitForLoadState('load');
  await page.screenshot({ path: path.join(OUT, `${out}.png`), fullPage: true });
}

async function openBell(page: Page): Promise<void> {
  await page.getByTestId('topbar-bell').click();
  await expect(page.locator('[data-testid="bell-panel"], [data-testid="phone-sheet"]')).toBeVisible();
}

test.describe('Top bar captures', () => {
  test.skip(() => process.env.TOPBAR_CAPTURE !== '1', 'a capture tool, run on demand');
  test.skip(({ isMobile }) => isMobile, 'the sizes are set per capture');
  test.use({ timezoneId: GUILD_PARITY_ZONE });

  const BAR_SIZES: ReadonlyArray<[string, Size]> = [
    ['guild-1440', DESKTOP],
    ['guild-1440x900', LAPTOP],
    ['guild-1024', RAIL],
    ['guild-2000', WIDE],
    ['phone-390-closed', PHONE],
  ];
  for (const [name, size] of BAR_SIZES) {
    test(name, async ({ page }) => {
      await openGuild(page, size);
      await shoot(page, name);
    });
  }

  test('home-1440', async ({ page }) => {
    await openHome(page, DESKTOP);
    await shoot(page, 'home-1440');
  });

  test('bell-open-1440', async ({ page }) => {
    await openGuild(page, DESKTOP);
    await openBell(page);
    await expect(page.getByTestId('bell-row').first()).toBeVisible();
    await shoot(page, 'bell-open-1440');
  });

  test('bell-open-member-1280', async ({ page }) => {
    await openHome(page, { width: 1280, height: 900 }, 'member');
    await openBell(page);
    await expect(page.getByTestId('bell-row').first()).toBeVisible();
    await shoot(page, 'bell-open-member-1280');
  });

  test('bell-99plus-1440', async ({ page }) => {
    await openGuild(page, DESKTOP, 'officer', { unread: { notifications: 120, messages: 14 } });
    await page.route('**/v1/me/activity*', (route) =>
      route.fulfill(json(fixtureActivity(TOPBAR_DENSE_NOW, { unread: 120, next_before: 90 }, DENSE))),
    );
    await openBell(page);
    // The list scrolled to its end, where Show older waits under the first page.
    await page.getByTestId('bell-older').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('bell-older')).toBeInViewport();
    await shoot(page, 'bell-99plus-1440');
  });

  test('bell-loading-1440', async ({ page }) => {
    await openGuild(page, LAPTOP);
    await page.route('**/v1/me/activity*', () => new Promise<void>(() => undefined));
    await openBell(page);
    await expect(page.getByTestId('bell-loading')).toBeVisible();
    await shoot(page, 'bell-loading-1440');
  });

  test('bell-error-1440', async ({ page }) => {
    await openGuild(page, LAPTOP);
    await page.route('**/v1/me/activity*', (route) => route.abort('connectionrefused'));
    await openBell(page);
    await expect(page.getByTestId('bell-error')).toBeVisible();
    await shoot(page, 'bell-error-1440');
  });

  test('bell-empty-1440', async ({ page }) => {
    await openHome(page, LAPTOP, 'member', {
      unread: {
        notifications: 0,
        messages: 0,
        by_group: { raids: 0, gear: 0, logs: 0, ladder: 0, tiers: 0, officer: 0, account: 0 },
      },
    });
    await page.route('**/v1/me/activity*', (route) =>
      route.fulfill(json({ rows: [], unread: 0, next_before: null })),
    );
    await openBell(page);
    await expect(page.getByTestId('bell-empty')).toBeVisible();
    await shoot(page, 'bell-empty-1440');
  });

  test('bell-open-2000', async ({ page }) => {
    await openGuild(page, WIDE);
    await openBell(page);
    await expect(page.getByTestId('bell-row').first()).toBeVisible();
    await shoot(page, 'bell-open-2000');
  });

  test('inbox-open-1440', async ({ page }) => {
    await openGuild(page, DESKTOP);
    await page.getByTestId('topbar-messages').click();
    await expect(page.getByTestId('inbox-row').first()).toBeVisible();
    await shoot(page, 'inbox-open-1440');
  });

  test('inbox-empty-1440', async ({ page }) => {
    await openHome(page, LAPTOP, 'member', { unread: { messages: 0 } });
    await page.route('**/v1/me/inbox', (route) =>
      route.fulfill(json(fixtureInbox(TOPBAR_DENSE_NOW, { rows: [], unread: 0 }, DENSE))),
    );
    await page.getByTestId('topbar-messages').click();
    await expect(page.getByTestId('inbox-empty')).toBeVisible();
    await shoot(page, 'inbox-empty-1440');
  });

  test('boost-open-1440', async ({ page }) => {
    await openGuild(page, DESKTOP);
    await page.getByTestId('topbar-boost').click();
    await expect(page.getByTestId('boost-mine')).toBeVisible();
    await shoot(page, 'boost-open-1440');
  });

  test('boost-open-not-supporting-1440', async ({ page }) => {
    await openHome(page, LAPTOP, 'member', { mine: false });
    await page.getByTestId('topbar-boost').click();
    await expect(page.getByTestId('boost-buy')).toBeVisible();
    await shoot(page, 'boost-open-not-supporting-1440');
  });

  test('search-typeahead-1440', async ({ page }) => {
    await openGuild(page, LAPTOP);
    await page.route('**/v1/characters/search*', (route) =>
      route.fulfill(
        json({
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
            {
              key: 'us/pvp/embertide',
              region: 'us',
              ruleset: 'pvp',
              name: 'Embertide',
              class: 'shaman',
              level: 58,
              spec: null,
            },
          ],
        }),
      ),
    );
    await expect(page.locator('[data-top-bar][data-header-wired]')).toHaveCount(1);
    await page.getByTestId('site-search-input').fill('Ember');
    await expect(page.locator('.top .typeahead-guild').first()).toBeVisible();
    await shoot(page, 'search-typeahead-1440');
    // The keyboard walk: down past the characters onto the first guild, its row selected.
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('.top .typeahead-guild[aria-selected="true"]')).toHaveCount(1);
    await shoot(page, 'search-typeahead-keyboard-1440');
  });

  test('focus-1440', async ({ page }) => {
    await openGuild(page, LAPTOP);
    await page.getByTestId('topbar-messages').focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('topbar-messages')).toBeFocused();
    await shoot(page, 'focus-messages-1440');
    await page.getByTestId('topbar-bell').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('bell-row').first()).toBeVisible();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await shoot(page, 'focus-panel-row-1440');
  });

  test('phone-390-drawer', async ({ page }) => {
    await openGuild(page, PHONE);
    await page.getByTestId('menu-button').click();
    await expect(page.getByTestId('nav-support')).toBeVisible();
    await shoot(page, 'phone-390-drawer');
  });

  test('phone-390-bell and messages', async ({ page }) => {
    await openGuild(page, PHONE);
    await openBell(page);
    await expect(page.getByTestId('bell-row').first()).toBeVisible();
    await shoot(page, 'phone-390-bell');
    await page.getByTestId('sheet-tab-messages').click();
    await expect(page.getByTestId('inbox-row').first()).toBeVisible();
    await shoot(page, 'phone-390-messages');
  });

  test('phone-390-search', async ({ page }) => {
    await openGuild(page, PHONE);
    await page.route('**/v1/characters/search*', (route) =>
      route.fulfill(
        json({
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
    await page.getByTestId('top-search-button').click();
    await page.getByTestId('site-search-input').fill('Ember');
    await expect(page.locator('.top .typeahead-guild').first()).toBeVisible();
    await shoot(page, 'phone-390-search');
  });

  test('side by side with the mocks at 1440', async ({ page }) => {
    const pairs: ReadonlyArray<[string, string]> = [
      ['hybrid-guild-1440', 'guild-1440'],
      ['bell-open-1440', 'bell-open-1440'],
      ['inbox-open-1440', 'inbox-open-1440'],
      ['boost-open-1440', 'boost-open-1440'],
      ['search-typeahead-1440', 'search-typeahead-1440'],
      ['hybrid-home-1440', 'home-1440'],
    ];
    for (const [mock, build] of pairs) {
      if (!existsSync(path.join(OUT, `${build}.png`))) continue;
      await sideBySide(page, mock, build, `compare-${build}`);
    }
  });
});
