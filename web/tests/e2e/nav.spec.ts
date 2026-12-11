// web/tests/e2e/nav.spec.ts
// The left-nav shell (plan 2026-12-06-left-nav-shell.md, mock design/mocks/leftnav/template.html):
// the doors of lib/nav.ts in their sections with aria-current, the 248 px side nav from 1280, the
// 72 px icon rail from 1024 to 1279, and below 1024 the top bar as the 56 px phone bar whose Menu
// opens the nav as a sheet. "Sign in" sits in the top bar on every page (top bar spec 2026-12-07).
// The selector's own behaviours are in nav-selector.spec.ts; the bar's tools in topbar.spec.ts.
import type { Page } from '@playwright/test';
import { GUILD_OVERVIEW_READS, apiUnreachable, expect, test } from './support/test';
import { gotoHydrated } from './support/hydrated';
import { navWidth, openPhoneNav } from './support/shell';
import { tokenColour } from './support/tokens';
import { OBNOXIOUS, armoryPointer, signInWith, signedOut, storePointer } from './support/selector';
import { guildHref } from '../../src/lib/characters';
import { NAV_SECTIONS } from '../../src/lib/nav';

/** The side nav at 1440 (dark ledger, styles/shell.css --nav-w). */
const SIDE_NAV_PX = 272;
const RAIL_PX = 72;
const PHONE_BAR_MAX_PX = 60;

const sideNav = (page: Page) => page.locator('[data-site-nav]');
/** The nav's column: the side nav's box also holds the current door's ribbon tail past the tear. */
const navColumn = (page: Page) => page.getByTestId('primary-nav');
const topBar = (page: Page) => page.getByTestId('top-bar');
const primaryNav = (page: Page) => page.getByTestId('primary-nav');
const door = (page: Page, label: string) =>
  primaryNav(page).locator('a.door', {
    has: page.locator('.door-label', { hasText: new RegExp(`^${label}$`) }),
  });

test.describe('aria-current', () => {
  test('the Sim door carries aria-current=page on /sim', async ({ page }) => {
    await page.goto('/sim');
    await expect(door(page, 'Sim')).toHaveAttribute('aria-current', 'page');
  });

  test('the Best in slot door carries aria-current=page on a BiS sub-path', async ({ page }) => {
    await page.goto('/bis/warrior/fury');
    await expect(door(page, 'Best in slot')).toHaveAttribute('aria-current', 'page');
    await expect(door(page, 'Home')).not.toHaveAttribute('aria-current', 'page');
  });
});

test.describe('the side nav', () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');

  test("holds lib/nav.ts's doors in order and the section labels, no footer and no Menu button", async ({
    page,
  }) => {
    await page.goto('/');
    const labels = await primaryNav(page).locator('a.door .door-label').allTextContents();
    expect(labels).toEqual(NAV_SECTIONS.flatMap((section) => section.doors.map((d) => d.label)));
    // The class and spec guides and the talent planner are gone (raid-first rework).
    expect(labels).not.toContain('Guides');
    expect(labels).not.toContain('Planner');
    await expect(primaryNav(page).locator('a[href^="/guides"], a[href^="/planner"]')).toHaveCount(0);
    const headings = await primaryNav(page).locator('.grp-h').allTextContents();
    expect(headings).toEqual(NAV_SECTIONS.flatMap((section) => (section.label ? [section.label] : [])));
    await expect(sideNav(page).locator('.foot')).toHaveCount(0);
    await expect(sideNav(page).locator('form[data-character-search]')).toHaveCount(0);
    await expect(primaryNav(page).locator('a[href^="/premium"]')).toHaveCount(0);
    await expect(page.getByTestId('menu-button')).toBeHidden();
  });

  test('is 272 px wide, pinned left, with the page beside it', async ({ page }) => {
    await page.goto('/bis');
    expect(await navWidth(page)).toBe(SIDE_NAV_PX);
    const nav = (await navColumn(page).boundingBox())!;
    expect(nav.x).toBe(0);
    expect(Math.round(nav.width)).toBe(SIDE_NAV_PX);
    const main = (await page.locator('main').first().boundingBox())!;
    expect(main.x).toBeGreaterThanOrEqual(SIDE_NAV_PX);
    await expect(page.getByTestId('nav-brand')).toHaveAttribute('href', '/');
  });

  test('the page does not scroll sideways', async ({ page }) => {
    await page.goto('/');
    const fits = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    );
    expect(fits).toBe(true);
  });
});

test.describe("the viewer's guild", () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');

  const GUILD = { id: 1, region: 'us', ruleset: 'normal', name: 'OLYMPUS XXVII', verified: true };
  const BASE = guildHref(GUILD.region, GUILD.ruleset, GUILD.name);

  async function signedInWithGuild(page: Page, can: string[], path = '/bis'): Promise<void> {
    const line = { guild: { id: GUILD.id, name: GUILD.name, verified: true } };
    await signInWith(page, [{ ...OBNOXIOUS, ...line }], [{ ...GUILD, rank: 'Member', can }]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    // The guild's own page reads go unanswered: the nav is the subject here, not the page.
    await apiUnreachable(page, `**/v1/guilds/${GUILD.region}/${GUILD.ruleset}/*`, ...GUILD_OVERVIEW_READS);
    await page.goto(path);
  }

  test("the guild's name opens its page; elsewhere its pages stay folded away", async ({ page }) => {
    await signedInWithGuild(page, []);
    const guild = page.getByTestId('nav-guild');
    await expect(guild.getByTestId('nav-guild-door')).toHaveAttribute('href', BASE);
    await expect(guild.getByTestId('nav-guild-door')).toContainText(GUILD.name);
    await expect(guild.locator('[data-guild-page]')).toHaveCount(0);
  });

  test("on the guild's page its pages follow under it; Settings is for officers", async ({ page }) => {
    await signedInWithGuild(page, [], BASE);
    const guild = page.getByTestId('nav-guild');
    await expect(guild.locator('[data-guild-page="roster"]')).toHaveAttribute('href', `${BASE}#roster`);
    await expect(guild.locator('[data-guild-page="settings"]')).toHaveCount(0);
  });

  test('an officer also gets Settings', async ({ page }) => {
    await signedInWithGuild(page, ['approve', 'remove', 'settings', 'award'], BASE);
    await expect(page.getByTestId('nav-guild').locator('[data-guild-page="settings"]')).toBeVisible();
  });

  test('signed out there is no guild block', async ({ page }) => {
    await signedOut(page);
    await page.goto('/bis');
    await expect(door(page, 'Find a guild')).toBeVisible();
    await expect(page.getByTestId('nav-guild')).toHaveCount(0);
  });
});

test.describe('the rail', () => {
  test.use({ viewport: { width: 1100, height: 900 } });
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');

  test('from 1024 to 1279 the nav is the 72 px icon rail and the labels are hidden', async ({ page }) => {
    await page.goto('/bis');
    expect(Math.round((await navColumn(page).boundingBox())!.width)).toBe(RAIL_PX);
    await expect(door(page, 'Best in slot').locator('svg')).toBeVisible();
    await expect(page.getByTestId('menu-button')).toBeHidden();
  });
});

test.describe('phone nav', () => {
  test.use({ viewport: { width: 360, height: 800 } });
  test.skip(() => test.info().project.name !== 'mobile', 'phone layout only');

  test('the closed bar is one 56 px bar and the Menu opens the nav as a sheet; Escape closes it', async ({
    page,
  }) => {
    await gotoHydrated(page, '/', 'menu-button');
    const bar = topBar(page);
    const button = page.getByTestId('menu-button');
    await expect(primaryNav(page)).not.toBeInViewport();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    expect((await bar.boundingBox())!.height).toBeLessThanOrEqual(PHONE_BAR_MAX_PX);
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(door(page, 'Best in slot')).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });

  test('the open sheet lists every door without sideways scroll, no two links touching', async ({ page }) => {
    await gotoHydrated(page, '/', 'menu-button');
    await page.getByTestId('menu-button').click();
    for (const label of ['Best in slot', 'Sim', 'Upload a log', 'Rankings', 'Tier list']) {
      await expect(door(page, label)).toBeVisible();
    }
    const fits = await sideNav(page).evaluate((element) => element.scrollWidth <= element.clientWidth + 1);
    expect(fits).toBe(true);
    const boxes = await primaryNav(page)
      .locator('a')
      .evaluateAll((links) =>
        links.map((link) => {
          const r = link.getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
        }),
      );
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const overlaps = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        expect(overlaps, `nav links ${i} and ${j} overlap`).toBe(false);
      }
    }
  });

  test('the close button closes the sheet', async ({ page }) => {
    await gotoHydrated(page, '/', 'menu-button');
    await page.getByTestId('menu-button').click();
    await sideNav(page).locator('[data-nav-close]').click();
    await expect(page.getByTestId('menu-button')).toHaveAttribute('aria-expanded', 'false');
  });

  test('the page does not scroll sideways', async ({ page }) => {
    await page.goto('/');
    const fits = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    );
    expect(fits).toBe(true);
  });
});

test.describe('sign in on every page', () => {
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');
  test.use({ viewport: { width: 1440, height: 900 } });

  for (const path of ['/', '/sim', '/bis', '/setup']) {
    test(`${path} shows Sign in in the top bar`, async ({ page }) => {
      await signedOut(page);
      await page.goto(path);
      await expect(topBar(page).getByRole('button', { name: 'Sign in or choose a character' })).toBeVisible();
    });
  }

  test('a content page gets the same character selector island as the tool pages', async ({ page }) => {
    await signedOut(page);
    await page.goto('/changelog');
    await expect(page.locator('astro-island[component-url*="CharacterSelector"]')).toHaveCount(1);
    await topBar(page).getByRole('button', { name: 'Sign in or choose a character' }).click();
    await expect(page.getByTestId('selector-sign-in-bnet')).toHaveAttribute('href', /battlenet/);
  });
});

// The nav's door states (book spec 2026-12-08 3.1, on the dark ledger's chrome leather): the
// colours are the tokens styles/shell.css paints with, resolved on the page.
const TEAR_PAST_NAV_PX = 2;
const RIBBON_TAIL_PX = 16;

const ribbonRight = (page: Page, label: string): Promise<number> =>
  door(page, label).evaluate((el) => {
    const box = el.getBoundingClientRect();
    const before = getComputedStyle(el, '::before');
    return box.left + Number.parseFloat(before.left) + Number.parseFloat(before.width);
  });

test.describe('the nav door states', () => {
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');

  test('door states', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/bis');
    await expect(door(page, 'Best in slot')).toHaveAttribute('aria-current', 'page');
    expect(await ribbonRight(page, 'Best in slot')).toBeCloseTo(
      SIDE_NAV_PX + TEAR_PAST_NAV_PX + RIBBON_TAIL_PX,
      0,
    );
    const sim = door(page, 'Sim');
    await sim.hover();
    const hover = await tokenColour(page, '--color-chrome-hover');
    await expect.poll(() => sim.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(hover);
    await page.mouse.move(800, 600);
    await sim.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    const ring = await sim.evaluate((el) => {
      const style = getComputedStyle(el);
      return [style.outlineStyle, style.outlineWidth, style.outlineColor, style.outlineOffset];
    });
    expect(ring).toEqual(['solid', '2px', await tokenColour(page, '--color-focus'), '2px']);
  });

  test('rail at 1100', async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 900 });
    await page.goto('/bis');
    const sim = door(page, 'Sim');
    await expect(sim.locator('.door-label')).toBeHidden();
    await sim.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    const tip = sim.locator('.door-label');
    await expect(tip).toBeVisible();
    expect(await tip.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
      await tokenColour(page, '--color-bg'),
    );
    expect(await ribbonRight(page, 'Best in slot')).toBeCloseTo(
      RAIL_PX + TEAR_PAST_NAV_PX + RIBBON_TAIL_PX,
      0,
    );
  });

  test('short window: doors scroll, paper stays', async ({ page }) => {
    // Signed out the doors fit 600 px; 480 gives a nav taller than its window.
    await page.setViewportSize({ width: 1280, height: 480 });
    await page.goto('/bis');
    const side = sideNav(page);
    expect(await side.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    const tear = page.locator('.paper .tear-v');
    const before = await tear.boundingBox();
    await side.evaluate((el) => el.scrollBy(0, 200));
    await expect.poll(() => side.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    expect(await tear.boundingBox()).toEqual(before);
  });

  test('signed out has no guild doors', async ({ page }) => {
    await signedOut(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/bis');
    await expect(page.getByTestId('nav-guild')).toHaveCount(0);
    await expect(page.getByTestId('nav-support')).toHaveCount(0);
  });
});

test.describe('the phone drawer', () => {
  test.skip(() => test.info().project.name !== 'mobile', 'phone layout only');

  test("the current door's ribbon tail crosses the torn edge onto the desk (spec 2.8, 2.9)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/bis');
    await openPhoneNav(page);
    await expect(door(page, 'Best in slot')).toHaveAttribute('aria-current', 'page');
    // The drawer's tear runs down min(86vw, 360px); the tail ends 16 px past it, unclipped.
    const tear = Math.min(390 * 0.86, 360);
    // The drawer slides in; measure once it rests.
    await expect.poll(() => ribbonRight(page, 'Best in slot')).toBeCloseTo(tear + RIBBON_TAIL_PX, 0);
    const side = await sideNav(page).evaluate((el) => el.getBoundingClientRect().right);
    expect(side).toBeGreaterThanOrEqual(tear + RIBBON_TAIL_PX);
  });
});
