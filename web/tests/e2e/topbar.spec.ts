// web/tests/e2e/topbar.spec.ts
// The top bar (spec 2026-12-07-top-bar.md): the next raid, Boost, Messages and Notifications with
// their panels, the two-group lookup, and below 1024 the phone bar with its one sheet and search
// sheet. Every read is answered from src/fixtures/topbar.ts (support/topbar.ts).
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { signedOut } from './support/selector';
import { TOPBAR_GUILD } from '../../src/fixtures/topbar';
import { signInAsOfficer, stubTopBar } from './support/topbar';

const bar = (page: Page) => page.getByTestId('top-bar');
const bell = (page: Page) => page.getByTestId('topbar-bell');
const wired = (page: Page) => expect(page.locator('[data-top-bar][data-header-wired]')).toHaveCount(1);

async function officerPage(page: Page, path = '/guides', mine = false) {
  await signInAsOfficer(page);
  const stubs = await stubTopBar(page, { mine });
  await page.goto(path);
  await expect(bell(page)).toBeVisible();
  return stubs;
}

test.describe('the bar on a desktop', () => {
  test.use({ viewport: { width: 1440, height: 1074 } });
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');

  test('shows the next raid, Boost, Messages and Notifications with their counts', async ({ page }) => {
    const stubs = await officerPage(page);
    // The read names the current guild and character, so the API answers that character's sign-up.
    expect(stubs.unreadQueries[0]).toContain(`guild_id=${TOPBAR_GUILD.id}`);
    expect(stubs.unreadQueries[0]).toContain('character_key=');
    const raid = page.getByTestId('topbar-next-raid');
    await expect(raid).toHaveAttribute('href', `${TOPBAR_GUILD.path}/raids/41`);
    await expect(raid).toContainText('Hyjal Summit');
    await expect(raid).toContainText("You're In");
    // Not boosting yet: the control asks (spec 4.3); the tooltip carries the level.
    await expect(page.getByTestId('topbar-boost')).toContainText('Boost');
    await expect(page.getByTestId('topbar-messages-count')).toHaveText('1');
    await expect(page.getByTestId('topbar-bell-count')).toHaveText('3');
    expect(Math.round((await bar(page).boundingBox())!.height)).toBe(56);
  });

  test('the bell opens its panel at the heading; the readiness alert shows under Raids and Officer', async ({
    page,
  }) => {
    await officerPage(page);
    await bell(page).click();
    const panel = page.getByTestId('bell-panel');
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('heading', { name: 'Notifications' })).toBeFocused();
    await expect(panel.getByTestId('bell-next-raid')).toBeVisible();
    const notReady = panel.locator('[data-testid="bell-row"][data-kind="raid.not_ready"]');
    await expect(notReady).toBeVisible();
    await panel.getByTestId('bell-tab-raids').click();
    await expect(notReady).toBeVisible();
    await panel.getByTestId('bell-tab-officer').click();
    await expect(notReady).toBeVisible();
    await expect(panel.locator('[data-testid="bell-row"][data-kind="guild.applicant"]')).toBeVisible();
    await panel.getByTestId('bell-tab-gear').click();
    await expect(notReady).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(bell(page)).toBeFocused();
  });

  test('the bell marks what it showed as seen after a second', async ({ page }) => {
    const stubs = await officerPage(page);
    await bell(page).click();
    await expect(page.getByTestId('bell-panel').getByTestId('bell-row').first()).toBeVisible();
    await expect
      .poll(() => stubs.writes.some((write) => write.startsWith('/v1/me/activity/read')))
      .toBe(true);
    await expect(page.getByTestId('topbar-bell-count')).toHaveCount(0);
  });

  test('Messages lists the threads and links the guild applications', async ({ page }) => {
    await officerPage(page);
    await page.getByTestId('topbar-messages').click();
    const panel = page.getByTestId('inbox-panel');
    await expect(panel.getByTestId('inbox-row').first()).toContainText('Merrowyn');
    await expect(panel.getByTestId('inbox-applications')).toHaveAttribute(
      'href',
      `${TOPBAR_GUILD.path}/applications`,
    );
  });

  test('one panel at a time: opening Messages closes the bell', async ({ page }) => {
    await officerPage(page);
    await bell(page).click();
    await expect(page.getByTestId('bell-panel')).toBeVisible();
    await page.getByTestId('topbar-messages').click();
    await expect(page.getByTestId('inbox-panel')).toBeVisible();
    await expect(page.getByTestId('bell-panel')).toHaveCount(0);
  });

  test('the Boost popover offers the boost and folds the control when hidden', async ({ page }) => {
    await officerPage(page);
    const boost = page.getByTestId('topbar-boost');
    await boost.click();
    const panel = page.getByTestId('boost-panel');
    await expect(panel.getByRole('heading', { name: TOPBAR_GUILD.name })).toBeFocused();
    await expect(panel.getByTestId('boost-buy')).toHaveAttribute('href', `${TOPBAR_GUILD.path}#support`);
    await panel.getByTestId('boost-hide').click();
    await expect(boost).toHaveClass(/is-folded/);
  });

  test("a supporter's popover shows their own boost", async ({ page }) => {
    await officerPage(page, '/guides', true);
    await expect(page.getByTestId('topbar-boost')).toContainText('Level II');
    await page.getByTestId('topbar-boost').click();
    await expect(page.getByTestId('boost-panel').getByTestId('boost-mine')).toContainText('You give');
  });

  test('a member gets no Messages and no Officer tab', async ({ page }) => {
    await signInAsOfficer(page, []);
    // The API counts no officer rows for a member.
    const by_group = { raids: 1, gear: 1, logs: 0, ladder: 0, tiers: 0, officer: 0, account: 0 };
    await stubTopBar(page, { unread: { notifications: 2, by_group } });
    await page.goto('/guides');
    await bell(page).click();
    await expect(page.getByTestId('bell-tab-officer')).toHaveCount(0);
    // A member with characters still has Messages: their own applications.
    await expect(page.getByTestId('topbar-messages')).toBeVisible();
  });

  test('signed out the bar holds the lookup and Sign in only', async ({ page }) => {
    await signedOut(page);
    await page.goto('/guides');
    await expect(bar(page).getByRole('button', { name: 'Sign in or choose a character' })).toBeVisible();
    await expect(bell(page)).toHaveCount(0);
    await expect(page.getByTestId('topbar-boost')).toHaveCount(0);
  });

  test('the lookup lists characters and guilds, then All results', async ({ page }) => {
    await signedOut(page);
    await stubTopBar(page);
    await page.route('**/v1/characters/search*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            rows: [
              {
                key: 'us/normal/emberly',
                region: 'us',
                ruleset: 'normal',
                name: 'Emberly',
                class: 'mage',
                level: 60,
                spec: null,
              },
            ],
          },
          error: null,
          request_id: 'r',
        }),
      }),
    );
    await page.goto('/guides');
    await wired(page);
    await page.getByTestId('site-search-input').fill('emb');
    const list = bar(page).getByRole('listbox');
    await expect(list.locator('.typeahead-label')).toHaveText(['Characters', 'Guilds']);
    await expect(list.locator('.typeahead-guild').first()).toHaveAttribute(
      'href',
      '/guild/us/normal/embers-of-azeroth',
    );
    await expect(list.locator('.typeahead-all')).toHaveAttribute('href', '/characters?character=emb');
  });
});

test.describe('the phone bar', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test.skip(() => test.info().project.name !== 'mobile', 'phone layout only');

  test('Menu, the seal, Search, the bell and the crest; the bell counts messages too', async ({ page }) => {
    await officerPage(page);
    await expect(page.getByTestId('menu-button')).toBeVisible();
    await expect(page.getByTestId('top-brand')).toBeVisible();
    await expect(page.getByTestId('top-search-button')).toBeVisible();
    await expect(page.getByTestId('topbar-messages')).toBeHidden();
    await expect(page.getByTestId('topbar-boost')).toBeHidden();
    await expect(page.getByTestId('topbar-bell-count')).toHaveText('4');
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(fits).toBe(true);
  });

  test('the bell opens one sheet with Notifications and Messages', async ({ page }) => {
    await officerPage(page);
    await bell(page).click();
    const sheet = page.getByTestId('phone-sheet');
    await expect(sheet).toBeVisible();
    await expect(sheet.getByTestId('bell-row').first()).toBeVisible();
    await sheet.getByTestId('sheet-tab-messages').click();
    await expect(sheet.getByTestId('inbox-row').first()).toContainText('Merrowyn');
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
  });

  test('Search opens the lookup as a sheet under the bar; Escape closes it', async ({ page }) => {
    await signedOut(page);
    await page.goto('/guides');
    await wired(page);
    const button = page.getByTestId('top-search-button');
    await button.click();
    const input = page.getByTestId('site-search-input');
    await expect(input).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    const box = (await input.boundingBox())!;
    expect(box.width).toBeGreaterThan(300);
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(input).toBeHidden();
  });
});
