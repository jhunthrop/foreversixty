// web/tests/e2e/header-account.spec.ts
// The nav's account control (design/specs/2026-10-28-polish.md section 1): the character
// selector's panel gains the account head and the Character page, Account, Looking for guild, Get
// set up and Sign out rows (the Plan row went with the plans, 2026-12-06);
// signed out it leads with Sign in with Battle.net. Open and close, the keyboard, 44 px rows,
// the sheet fitting 360 px and the bar not moving when the panel opens.
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { OBNOXIOUS, armoryPointer, keyOf, signInWith, signedOut, storePointer } from './support/selector';
import { tokenColour } from './support/tokens';

const ACCOUNT_ME = { user: { battletag: 'Hunthrop#1894' } };
const MIN_TARGET = 44;

const control = (page: Page) => page.getByTestId('character-selector');
const panel = (page: Page) => page.getByTestId('selector-panel');
const rows = (page: Page) => panel(page).getByTestId('selector-account-rows');
const nav = (page: Page) => page.locator('[data-site-nav]');
const bar = (page: Page) => page.getByTestId('top-bar');

async function signedInPage(page: Page, me: Record<string, unknown> = {}): Promise<void> {
  await signInWith(page, [OBNOXIOUS], [], me);
  await storePointer(page, armoryPointer(OBNOXIOUS));
  await page.goto('/guides');
  await expect(control(page)).toBeVisible();
}

test.describe('the account panel, signed in', () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');

  test('opens with the head, the characters and the four account rows, in that order', async ({ page }) => {
    await signedInPage(page, ACCOUNT_ME);
    await control(page).click();
    await expect(panel(page)).toBeVisible();
    await expect(panel(page).getByTestId('selector-account-name')).toHaveText('Hunthrop#1894');
    await expect(panel(page).getByTestId('selector-account-head')).toContainText('Signed in with Battle.net');
    await expect(panel(page).getByTestId('selector-premium-tag')).toHaveCount(0);
    const labels = await rows(page).locator('.csel-arow-title').allTextContents();
    expect(labels).toEqual(['Character page', 'Account', 'Looking for guild', 'Get set up', 'Sign out']);
    await expect(rows(page).getByTestId('selector-row-profile')).toHaveAttribute(
      'href',
      '/character/us/normal/obnoxious-yell',
    );
    await expect(rows(page).getByTestId('selector-row-account')).toHaveAttribute('href', '/account');
    await expect(rows(page).getByTestId('selector-row-lfg')).toHaveAttribute(
      'href',
      '/looking-for-guild#looking',
    );
    await expect(rows(page).getByTestId('selector-row-plan')).toHaveCount(0);
    // No explainer under a row (owner: no explanations); the rows carry their name and data only.
    await expect(rows(page).getByTestId('selector-row-account')).toHaveText('Account');
    await expect(rows(page).getByTestId('selector-row-profile')).toHaveText('Character page');
    await expect(rows(page).getByTestId('selector-row-setup')).toHaveText('Get set up');
    await expect(panel(page).getByTestId('selector-paste')).toHaveText('Paste an export');
    const head = (await panel(page).getByTestId('selector-account-head').boundingBox())!;
    const list = (await panel(page).getByTestId('selector-list').boundingBox())!;
    const account = (await rows(page).boundingBox())!;
    expect(head.y).toBeLessThan(list.y);
    expect(list.y).toBeLessThan(account.y);
  });

  test('closes on Escape with focus back on the control, and on a second click', async ({ page }) => {
    await signedInPage(page);
    await control(page).click();
    await expect(panel(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    await expect(control(page)).toBeFocused();
    await control(page).click();
    await expect(panel(page)).toBeVisible();
    await control(page).click();
    await expect(panel(page)).toBeHidden();
  });

  test('Enter opens it, Tab walks Paste then each account row, Enter on a row follows it', async ({
    page,
  }) => {
    await signedInPage(page);
    await control(page).focus();
    await page.keyboard.press('Enter');
    await expect(panel(page)).toBeVisible();
    await expect(panel(page).locator('.csel-row-main[aria-current="true"]')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(panel(page).getByTestId('selector-paste')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(rows(page).getByTestId('selector-row-profile')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(rows(page).getByTestId('selector-row-account')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/account$/);
  });

  test('every account row is a 44 px target', async ({ page }) => {
    await signedInPage(page);
    await control(page).click();
    for (const row of await rows(page).locator('.csel-arow').all()) {
      const box = (await row.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(MIN_TARGET);
    }
  });

  test('opening the panel shifts nothing in the bar', async ({ page }) => {
    await signedInPage(page);
    const before = await bar(page).boundingBox();
    const controlBefore = await control(page).boundingBox();
    await control(page).click();
    await expect(panel(page)).toBeVisible();
    expect(await bar(page).boundingBox()).toEqual(before);
    expect(await control(page).boundingBox()).toEqual(controlBefore);
  });

  test('the panel drops from the account control, right edges aligned, and stays in the viewport', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 2000, height: 900 });
    await signedInPage(page);
    await control(page).click();
    const box = (await panel(page).boundingBox())!;
    const owner = (await control(page).boundingBox())!;
    const top = (await bar(page).boundingBox())!;
    expect(Math.abs(box.x + box.width - (owner.x + owner.width))).toBeLessThanOrEqual(1);
    expect(box.y).toBeGreaterThanOrEqual(top.y + top.height);
    expect(box.y + box.height).toBeLessThanOrEqual(900);
    expect(box.width).toBe(380);
  });

  test('Sign out calls the session endpoint and reloads signed out', async ({ page }) => {
    await signedInPage(page);
    let deleted = false;
    await page.route('**/v1/sessions', (route) => {
      deleted = route.request().method() === 'DELETE';
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{"ok":true,"data":null,"error":null,"request_id":"r"}',
      });
    });
    await control(page).click();
    await Promise.all([page.waitForNavigation(), rows(page).getByTestId('selector-row-sign-out').click()]);
    expect(deleted).toBe(true);
    await expect(page).toHaveURL(/\/guides$/);
  });

  test('a failed sign-out says so under the row and the row works again', async ({ page }) => {
    await signedInPage(page);
    await page.route('**/v1/sessions', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: '{"ok":false,"data":null,"error":"boom","request_id":"r"}',
      }),
    );
    await control(page).click();
    await rows(page).getByTestId('selector-row-sign-out').click();
    await expect(panel(page).getByTestId('selector-sign-out-failed')).toHaveText(
      'Could not sign out. Try again.',
    );
    await expect(rows(page).getByTestId('selector-row-sign-out')).toBeEnabled();
  });

  test('the closed face reads the class and level, not the spec', async ({ page }) => {
    await signedInPage(page);
    await expect(page.getByTestId('selector-sub')).toHaveText('Warrior · 60');
  });

  test('the head, the character rows, the paste row and the account rows share one text inset', async ({
    page,
  }) => {
    await signedInPage(page, ACCOUNT_ME);
    await control(page).click();
    const left = async (selector: string): Promise<number> =>
      Math.round((await panel(page).locator(selector).first().boundingBox())!.x);
    const insets = await Promise.all([
      left('.csel-acct-head .csel-tile'),
      left('.csel-head-title'),
      left('.csel-row-main .csel-row-crest'),
      left('[data-testid="selector-paste"] .csel-tile'),
      left('.csel-arow .csel-tile'),
    ]);
    expect(new Set(insets).size).toBe(1);
  });

  test("the current row is the compact list's selection: the tint, the gilt rail and a check", async ({
    page,
  }) => {
    await signedInPage(page);
    await control(page).click();
    const row = panel(page).locator('.csel-row.is-current');
    await expect(row).toHaveCSS('border-left-width', '0px');
    await expect(row).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    const rail = await row.evaluate((element) => getComputedStyle(element, '::before').backgroundColor);
    // A selection is gold metal in the dark ledger (ui/field.css), never the old accent.
    expect(rail).toBe(await tokenColour(page, '--color-gilt'));
    await expect(row.locator('.csel-check')).toBeVisible();
  });

  test('the menu tiles draw the custom icon set', async ({ page }) => {
    await signedInPage(page, ACCOUNT_ME);
    await control(page).click();
    for (const [testid, icon] of [
      ['selector-row-profile', 'character'],
      ['selector-row-account', 'manage'],
      ['selector-row-lfg', 'search'],
      ['selector-row-setup', 'setup'],
      ['selector-row-sign-out', 'sign-out'],
    ] as const) {
      await expect(panel(page).getByTestId(testid).locator(`svg[data-icon="${icon}"]`)).toBeVisible();
    }
    await expect(
      panel(page).getByTestId('selector-paste').locator('svg[data-icon="paste-export"]'),
    ).toBeVisible();
    await expect(
      panel(page).getByTestId('selector-account-head').locator('svg[data-icon="account"]'),
    ).toBeVisible();
  });

  test('has no Discord link in the nav', async ({ page }) => {
    await signedInPage(page);
    await expect(nav(page).getByRole('link', { name: 'Discord' })).toHaveCount(0);
  });
});

test.describe('the account panel, signed out', () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');

  test('Sign in with Battle.net is the one sign-in button, over paste and the addon', async ({ page }) => {
    await signedOut(page);
    await page.goto('/guides');
    await control(page).click();
    await expect(panel(page).getByTestId('selector-sign-in-bnet')).toBeVisible();
    await expect(panel(page).getByTestId('selector-sign-in-email')).toHaveCount(0);
    await expect(panel(page).getByTestId('selector-paste')).toBeVisible();
    await expect(panel(page).getByTestId('selector-addon')).toBeVisible();
    expect(
      (await panel(page).getByTestId('selector-sign-in-bnet').boundingBox())!.height,
    ).toBeGreaterThanOrEqual(MIN_TARGET);
  });
});

test.describe('the account sheet on a phone', () => {
  test.skip(() => test.info().project.name !== 'mobile', 'phone layout only');
  test.use({ viewport: { width: 360, height: 800 } });

  test('fits 360 px with every row a 44 px target, no sideways scroll', async ({ page }) => {
    await signInWith(page, [OBNOXIOUS], [], ACCOUNT_ME);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/guides');
    await expect(control(page)).toBeVisible();
    await control(page).click();
    const sheet = (await panel(page).boundingBox())!;
    expect(sheet.x).toBeGreaterThanOrEqual(0);
    expect(sheet.x + sheet.width).toBeLessThanOrEqual(360);
    const targets = panel(page).locator('.csel-arow, .csel-row-main, .csel-action, .csel-close');
    for (const target of await targets.all()) {
      const box = (await target.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(MIN_TARGET);
      expect(box.x + box.width).toBeLessThanOrEqual(360);
    }
    await expect(rows(page).locator('.csel-arow')).toHaveCount(5);
    const scroll = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(scroll).toBe(true);
  });

  test('a 360 x 640 sheet shows several characters, scrolls its list, and scrolls to Sign out', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    const many = Array.from({ length: 8 }, (_, index) => ({
      ...OBNOXIOUS,
      name: `Hero ${String.fromCharCode(65 + index)}`,
    }));
    await signInWith(page, many, [], ACCOUNT_ME);
    await storePointer(page, armoryPointer(many[0]));
    await page.goto('/guides');
    await control(page).click();
    const sheet = (await panel(page).boundingBox())!;
    expect(sheet.y).toBeGreaterThanOrEqual(0);
    expect(sheet.y + sheet.height).toBeLessThanOrEqual(640);
    // Switching is the menu's job: at least three characters show whole before any scroll.
    for (const hero of many.slice(0, 3)) {
      await expect(panel(page).getByTestId(`selector-row-${keyOf(hero)}`)).toBeInViewport({ ratio: 1 });
    }
    const list = panel(page).getByTestId('selector-list');
    expect(await list.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    const signOut = rows(page).getByTestId('selector-row-sign-out');
    await signOut.scrollIntoViewIfNeeded();
    await expect(signOut).toBeInViewport({ ratio: 1 });
  });

  test('signed out, the nav control is named Sign in, and the sheet leads with the buttons', async ({
    page,
  }) => {
    await signedOut(page);
    await page.goto('/guides');
    await expect(control(page)).toHaveAttribute('aria-label', /Sign in/);
    await control(page).click();
    await expect(panel(page).getByTestId('selector-sign-in-bnet')).toBeVisible();
  });
});
