// web/tests/e2e/home.spec.ts
// Home, the torn-page book (design/specs/2026-12-08-book-redesign.md 4.1): signed in it opens on
// the player's spec card with the BiS gap as the card's bottom row, then This week beside the tier
// excerpt; signed out a band, the class picker and the excerpt. No slogan on either.
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { homeEnvelope, openHome, routeHome } from './support/home-page';
import { drainShifts, recordShifts } from './support/layout-shift';

const SIXTY = { me: 'me-60.json', home: 'home-60.json', guild: 'guild-home-60.json' };
/** Spec 4.1 item 4: no page ends on more than this much empty desk above the footer. */
const TRAILING_DESK_MAX = 120;

type MeEnvelope = { json: { data: { characters: Record<string, unknown>[] } } };

/** The 60 fixture's character changed in place (no gear, a Horde race). */
async function routeMeWith(page: Page, change: Record<string, unknown>): Promise<void> {
  const me = homeEnvelope('me-60.json') as MeEnvelope;
  me.json.data.characters = me.json.data.characters.map((c) => ({ ...c, ...change }));
  await page.route('**/v1/me', (route) => route.fulfill(me));
}

async function trailingDesk(page: Page): Promise<number> {
  return page.evaluate(() => {
    const footer = document.querySelector('footer');
    const panels = [...document.querySelectorAll<HTMLElement>('main .ui-plate')].filter(
      (node) => node.offsetParent !== null,
    );
    const last = Math.max(...panels.map((node) => node.getBoundingClientRect().bottom));
    return (footer?.getBoundingClientRect().top ?? last) - last;
  });
}

test.describe('signed in', () => {
  test('answer above the fold: the spec card, its two buttons and the gap row with three upgrades', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await openHome(page, SIXTY);
    const hero = page.getByTestId('home-hero');
    await expect(hero.getByTestId('tier-answer-name')).toHaveText('Fury Warrior');
    await expect(hero.getByTestId('spec-hero-crest')).toHaveAttribute(
      'src',
      '/icons/hd/specs/warrior-fury.webp',
    );
    await expect(hero.getByTestId('tier-answer-bis')).toBeInViewport();
    await expect(hero.getByTestId('tier-answer-guide')).toBeInViewport();
    await expect(page.getByTestId('home-gap-upgrade')).toHaveCount(3);
    for (const row of await page.getByTestId('home-gap-upgrade').all()) await expect(row).toBeInViewport();
    await expect(page.getByTestId('home-gap-count')).toHaveText(/^\d+$/);
    await expect(page.getByTestId('home-gap-figures')).toContainText(/948\.6\s*→?\s*to?\s*[\d,]+\.\d\s*DPS/);
    await expect(page.getByTestId('home-gap-bis')).toHaveText('Your BiS list');
  });

  test('answer above the fold on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await openHome(page, SIXTY);
    const hero = page.getByTestId('home-hero');
    await expect(hero.getByTestId('tier-answer-name')).toBeInViewport();
    await expect(hero.getByTestId('tier-answer-bis')).toBeInViewport();
  });

  test('two columns from 1024: This week beside the tier excerpt', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await openHome(page, SIXTY);
    const week = await page.getByTestId('home-week').boundingBox();
    const excerpt = await page.getByTestId('home-excerpt').boundingBox();
    expect(week && excerpt && Math.abs(week.y - excerpt.y)).toBeLessThan(2);
    await expect(page.getByTestId('home-week-move').filter({ visible: true }).first()).toContainText(
      /[▲▼] #\d+ → #\d+/,
    );
  });

  test('the excerpt marks the player: the top ten beside This week, five on a phone', async ({ page }) => {
    const rows = page.getByTestId('home-excerpt-rows').locator('li[data-rank-key]').filter({ visible: true });
    const own = page
      .getByTestId('home-excerpt-rows')
      .locator('li[aria-current="true"]')
      .filter({ visible: true });
    for (const [width, top] of [
      [1440, 10],
      [390, 5],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      await openHome(page, SIXTY);
      await expect(own).toHaveCount(1);
      await expect(own).toHaveAttribute('data-rank-key', 'warrior/fury');
      await expect(rows).toHaveCount(top);
    }
  });

  test('no trailing desk at any width', async ({ page }) => {
    for (const width of [360, 1024, 1440, 2000]) {
      await page.setViewportSize({ width, height: 900 });
      await openHome(page, SIXTY);
      expect(await trailingDesk(page)).toBeLessThanOrEqual(TRAILING_DESK_MAX);
    }
  });

  test('no slogan', async ({ page }) => {
    await openHome(page, SIXTY);
    await expect(page.locator('body')).not.toContainText(/play your class better/i);
  });

  test('without imported gear the row says so and points at the sim', async ({ page }) => {
    await routeHome(page, SIXTY);
    await routeMeWith(page, { build: undefined });
    await page.goto('/');
    await expect(page.getByTestId('home-gap-no-gear')).toContainText("Thandrel's gear isn't imported.");
    await expect(page.getByTestId('home-gap-no-gear').getByRole('link')).toHaveText('Open in the sim ›');
  });

  test('faction follows the character', async ({ page }) => {
    await routeHome(page, SIXTY);
    await routeMeWith(page, { race: 'Tauren', faction: 'horde' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-home-faction', 'horde');
    await expect(page.getByTestId('home-excerpt').locator('[data-home-faction-panel="horde"]')).toBeVisible();
    await expect(page.getByTestId('home-hero').locator('[data-hero-faction="horde"]')).toBeVisible();
  });

  test('skeleton holds height: no shift when the account answers late', async ({ page }) => {
    await recordShifts(page);
    await routeHome(page, SIXTY);
    await page.unroute('**/v1/me');
    const me = homeEnvelope('me-60.json');
    await page.route('**/v1/me', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await route.fulfill(me);
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.getByTestId('home-gap-loading')).toBeVisible();
    await drainShifts(page);
    await expect(page.getByTestId('tier-answer-name').first()).toHaveText('Fury Warrior', {
      timeout: 10_000,
    });
    const shifts = await drainShifts(page);
    expect(shifts.reduce((a, b) => a + b, 0)).toBeLessThan(0.01);
  });

  test('error keeps the picker', async ({ page }) => {
    await routeHome(page, SIXTY);
    await page.unroute('**/v1/me');
    await page.route('**/v1/me', (route) => route.fulfill({ status: 500, json: { ok: false, data: null } }));
    await page.goto('/');
    const hero = page.getByTestId('home-hero');
    await expect(hero).toContainText('Your character did not load.');
    await expect(hero.getByRole('button', { name: 'Try again' })).toBeVisible();
    await expect(page.getByTestId('home-class-picker')).toBeVisible();
  });

  test('no character: the card says so, Check again, and the picker under it', async ({ page }) => {
    await openHome(page, { me: 'me-new.json' });
    const hero = page.getByTestId('home-hero');
    await expect(hero).toContainText('Get your character in');
    await expect(hero.getByRole('button', { name: 'Check again' })).toBeVisible();
    await expect(page.getByTestId('home-class-picker')).toBeVisible();
    await expect(page.getByTestId('home-band')).toBeHidden();
  });
});

test.describe('signed out', () => {
  test('signed out band', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHome(page, {});
    const band = page.getByTestId('home-band');
    await expect(band.getByRole('heading', { level: 1 })).toHaveText('Pick your spec');
    await expect(band).toContainText(/Build [\d.]+ · sims updated \d{1,2} [A-Z][a-z]{2}/);
    const box = await band.boundingBox();
    // The shared PageHeader band, as on /tiers.
    expect(Math.round(box?.height ?? 0)).toBe(86);
    await page.setViewportSize({ width: 360, height: 640 });
    await expect(page.getByTestId('home-sign-in')).toBeInViewport();
    await expect(page.getByTestId('home-sign-in')).toHaveAttribute(
      'href',
      /\/v1\/auth\/battlenet\/start\?next=/,
    );
  });

  test('picker grid: 3, 2 and 1 columns; spec links to their best in slot', async ({ page }) => {
    const columns = async (): Promise<number> =>
      new Set(
        await page
          .getByTestId('home-class-picker')
          .locator('li')
          .evaluateAll((cards) => cards.map((card) => Math.round(card.getBoundingClientRect().left))),
      ).size;
    await page.setViewportSize({ width: 1280, height: 720 });
    await openHome(page, {});
    // Nine classes three up: no class alone on a row.
    expect(await columns()).toBe(3);
    await expect(page.getByTestId('home-class-warrior')).toBeInViewport();
    await expect(page.getByTestId('home-class-warrior').getByRole('link', { name: 'Fury' })).toHaveAttribute(
      'href',
      '/bis/warrior/fury',
    );
    await page.setViewportSize({ width: 800, height: 900 });
    expect(await columns()).toBe(2);
    await page.setViewportSize({ width: 390, height: 900 });
    expect(await columns()).toBe(1);
  });

  test('tier excerpt defaults to Alliance', async ({ page }) => {
    await openHome(page, {});
    const excerpt = page.getByTestId('home-out-excerpt');
    await expect(excerpt.locator('[data-home-faction-panel="alliance"]')).toBeVisible();
    await expect(excerpt.locator('[data-home-faction-panel="horde"]')).toBeHidden();
    // Ten rows beside This week from 1024 (the signed-in excerpt's count), five on a phone.
    const shown = excerpt.locator('li[data-rank-key]').filter({ visible: true });
    await expect(shown).toHaveCount((page.viewportSize()?.width ?? 0) >= 1024 ? 10 : 5);
  });

  test('no slogan, and a stale session hint gives the signed-out page back', async ({ page }) => {
    await page.context().addCookies([{ name: 'fs_csrf', value: 'token', domain: 'localhost', path: '/' }]);
    await page.route('**/v1/me', (route) =>
      route.fulfill({ status: 401, json: { ok: false, data: null, error: { code: 'unauthorized' } } }),
    );
    await page.goto('/');
    await expect(page.getByTestId('home-signed-out')).toBeVisible();
    await expect(page.locator('body')).not.toContainText(/play your class better/i);
  });
});
