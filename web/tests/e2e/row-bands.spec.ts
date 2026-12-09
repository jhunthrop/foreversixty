// web/tests/e2e/row-bands.spec.ts
// Row bands (design/specs/2026-11-01-row-bands.md): every lit row (the viewer's own row) is a
// rounded band whose content sits at least 12 px inside both sides, at 1440 and 390; an unlit row keeps square corners so its hairline runs straight; a link row's
// hover band is a raised ground with a ring. (The roster's handoff slot: guild-roster-handoff.spec.ts.)
// The raid report is built from the ui/ primitives, whose own rows are Row's `selected` ground, not
// row bands (web layout spec 2026-11-05 §3A.2), so it is no longer measured here; nor is the
// character page, whose fight rows are Rows since design/specs/2026-11-06-character.md, nor the guild's
// Readiness, whose rows are Rows since the by-exception board (lane P10).
import type { Page } from '@playwright/test';
import { apiUnreachable, expect, test, GUILD_OVERVIEW_READS } from './support/test';
import { CHICAGO, NOW, stubGuildRaids, threePlanned } from './support/guild-raids';
import { gotoHydrated } from './support/hydrated';
import { GUILD_PAGE, litBandRooms, stubGuild } from './support/row-band-pages';
import { openRosterAccounts } from './support/guild-roster-accounts';

const ROOM_PX = 12;
// --radius-field (book spec 2.3).
const RADIUS = '3px';
const WIDTHS = [1440, 390] as const;

test.use({ timezoneId: CHICAGO });
test.skip(() => test.info().project.name !== 'desktop', 'each test sets its own widths');

async function expectRoomyBands(page: Page, count: number): Promise<void> {
  const bands = await litBandRooms(page);
  expect(bands, 'lit bands on the page').toHaveLength(count);
  for (const band of bands) {
    expect(band.left, `${band.classes} left`).toBeGreaterThanOrEqual(ROOM_PX - 0.5);
    expect(band.right, `${band.classes} right, at ${band.rightmost}`).toBeGreaterThanOrEqual(ROOM_PX - 0.5);
    expect(band.radius, band.classes).toBe(RADIUS);
  }
}

for (const width of WIDTHS) {
  test.describe(`at ${width}`, () => {
    test.use({ viewport: { width, height: 900 } });

    test('the roster own row is a rounded band holding its content', async ({ page }) => {
      await stubGuild(page, 'member');
      await gotoHydrated(page, `${GUILD_PAGE}#roster`, 'guild-raid-roster');
      await openRosterAccounts(page);
      await expectRoomyBands(page, 1);
    });
  });
}

test('a planned raid row is square at rest and a ringed band on hover', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  // The guild page's own reads (the tier's loot nights among them) go unanswered: this measures a row.
  await apiUnreachable(page, ...GUILD_OVERVIEW_READS);
  await stubGuildRaids(page, { viewer: 'member', raids: threePlanned() });
  await page.clock.install({ time: NOW });
  await gotoHydrated(page, `${GUILD_PAGE}#raids`, 'guild-raids-tab');
  const row = page.getByTestId('guild-planned-rows').locator('a').first();
  await expect(row).toHaveCSS('border-top-left-radius', '0px');
  await row.hover();
  await expect(row).toHaveCSS('border-top-left-radius', RADIUS);
  await expect(row).toHaveCSS('background-color', 'rgb(56, 41, 29)');
  await expect(row).toHaveCSS('box-shadow', /rgba\(255, 255, 255, 0\.12\) 0px 0px 0px 1px inset/);
});

// The book's ranked rows and wide tables (book spec 3.0, 3.5, 3.9), on the tier list and the
// design sheet's wide table.
test.describe('book rows', () => {
  const tierRows = (page: Page) =>
    page.getByTestId('tier-faction-panel-alliance').locator('[data-testid^="tier-row-"]');

  /** A token's computed value, resolved on a probe element. */
  async function computedShadow(page: Page, token: string): Promise<string> {
    return page.evaluate((name) => {
      const probe = document.createElement('div');
      probe.style.boxShadow = `var(${name})`;
      document.body.append(probe);
      const value = getComputedStyle(probe).boxShadow;
      probe.remove();
      return value;
    }, token);
  }

  test('row hover', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/tiers');
    const row = tierRows(page).nth(2);
    const classColour = await row
      .getByTestId('tier-spec-link')
      .evaluate((link) => getComputedStyle(link).color);
    await row.hover({ position: { x: 300, y: 10 } });
    await expect(row).toHaveCSS('background-color', /^rgba\(255, 226, 180, 0\.02[45]\)$/);
    await expect(row).toHaveCSS('box-shadow', `${classColour} 3px 0px 0px 0px inset`);
  });

  test('row focus', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/tiers');
    const row = tierRows(page).first();
    const link = row.getByTestId('tier-spec-link');
    await link.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    await expect(row).toHaveCSS('outline-style', 'solid');
    await expect(row).toHaveCSS('outline-offset', '-2px');
    await expect(row).toHaveCSS('outline-color', 'rgb(255, 236, 113)');
    await expect(link).toHaveCSS('outline-width', '0px');
  });

  test('own row', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.context().addCookies([{ name: 'fs_csrf', value: 'token', domain: 'localhost', path: '/' }]);
    await page.route('**/v1/me', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            user: { id: 1, battletag: 'Fixture#1', email: null, role: 'user', anonymize: false },
            characters: [
              {
                key: 'us/normal/t',
                region: 'us',
                ruleset: 'normal',
                name: 'Tester',
                level: 60,
                class: 'Warrior',
                spec: 'Fury',
              },
            ],
            guilds: [],
          },
          error: null,
          request_id: 'r',
        }),
      }),
    );
    await page.goto('/tiers');
    const mine = page.getByTestId('tier-faction-panel-alliance').getByTestId('tier-row-warrior-fury');
    await expect(mine).toHaveAttribute('aria-current', 'true');
    await expect(mine.locator('[data-rr-you]')).toHaveText('You');
    await expect(mine).toHaveCSS('box-shadow', await computedShadow(page, '--shadow-selected-bar'));
  });

  test('sticky first column ellipsises with title', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/design-sheet');
    const table = page.getByTestId('sheet-wide-table');
    await table.scrollIntoViewIfNeeded();
    await expect(table).toHaveAttribute('data-scroll-ready', 'true');
    const name = table.locator('.ui-st-r .ui-st-name').first();
    await expect(name).toHaveAttribute('title', /.{20,}/);
    const clipped = await name.evaluate((node) => node.scrollWidth > node.clientWidth);
    expect(clipped).toBe(true);
    const before = (await name.boundingBox())!.x;
    await table.evaluate((node) => node.scrollBy({ left: 200 }));
    await expect(table).toHaveClass(/is-scrolled/);
    const panel = (await table.boundingBox())!.x;
    const icon = (await table.locator('.ui-st-r .ui-st-icon').first().boundingBox())!.x;
    expect(Math.abs(icon - panel)).toBeLessThanOrEqual(1);
    expect((await name.boundingBox())!.x).toBeLessThanOrEqual(before);
  });

  test('bar is aria-hidden', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/tiers');
    const bars = tierRows(page).locator('.ui-rr-bar');
    expect(await bars.count()).toBeGreaterThan(0);
    for (const bar of await bars.all()) await expect(bar).toHaveAttribute('aria-hidden', 'true');
  });

  test('phone drops the bar', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/tiers');
    await expect(tierRows(page).first().locator('.ui-rr-bar')).toBeHidden();
    await expect(tierRows(page).first()).toHaveCSS('min-height', '56px');
  });
});
