// web/tests/e2e/report-deaths.spec.ts
import { expect, test } from './support/test';

const DEATHS = '/reports/fixture2abcd?fight=3&tab=deaths';

test('the recap shows the killing blow, the last hits and the auras that were up', async ({ page }) => {
  await page.goto(DEATHS);

  const card = page.getByTestId('death-Player-4184-000000A4');
  await expect(card).toContainText('Thalgrit');
  await expect(card).toContainText('Killed by Warden Kelthas');
  await expect(card).toContainText('Anima Lash');
  await expect(card).toContainText('100 overkill');
  // Two hits, not three: the boss's swing on the tank is logged only as a
  // SWING_DAMAGE_LANDED, which the engine reads for the target's health and never counts
  // as a hit of its own, so the recap is the two Anima Lash hits.
  await expect(card.locator('[role="row"]:not(:first-child)')).toHaveCount(2);
  await expect(card).toContainText('Necrotic Wound');
});

test('a death sets the window to the twenty seconds before it', async ({ page }) => {
  await page.goto(DEATHS);
  await page.getByTestId('death-window').click();
  await expect(page).toHaveURL(/start=0&end=11000/);
});

test('deaths read top to bottom as cards at 360px with 44px controls', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'phone layout');
  await page.goto(DEATHS);
  const button = (await page.getByTestId('death-window').boundingBox())!;
  expect(button.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
