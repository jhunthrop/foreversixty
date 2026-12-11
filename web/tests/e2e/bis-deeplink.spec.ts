// web/tests/e2e/bis-deeplink.spec.ts
// R1: a shared link's state is the page's state. Best in slot is level 60 only: a ?band= param,
// the old #band-<faction>-<band> hash or a #levels- band hash is read and clamped to 60, with no
// visible swap: until the island applies the state, the changing regions are hidden behind
// html[data-bis-pending].
import { test, expect } from './support/test';
import { openBis } from './support/bis-page';

test('?band=60 shows the 60 doll, with no Level control in the bar', async ({ page }) => {
  await openBis(page, '/bis/hunter/marksmanship?band=60');
  await expect(page.getByTestId('bis-page')).toHaveAttribute('data-bis-band', '60');
  await expect(page.getByTestId('bis-band-alliance-60')).toBeVisible();
  await expect(page.locator('[data-testid^="control-band-"]')).toHaveCount(0);
});

test('?faction=horde&band=40 is clamped to Horde 60', async ({ page }) => {
  await openBis(page, '/bis/mage/fire?faction=horde&band=40');
  await expect(page.getByTestId('control-faction-horde')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('bis-page')).toHaveAttribute('data-bis-band', '60');
  await expect(page.getByTestId('bis-band-horde-60')).toBeVisible();
});

test('an old #levels- band hash opens on 60', async ({ page }) => {
  await openBis(page, '/bis/warrior/fury#levels-40-49');
  await expect(page.getByTestId('bis-page')).toHaveAttribute('data-bis-band', '60');
  await expect(page.getByTestId('bis-band-alliance-60')).toBeVisible();
});

test('the legacy #band hash still opens on its band and faction', async ({ page }) => {
  await openBis(page, '/bis/hunter/marksmanship#band-horde-60');
  await expect(page.getByTestId('bis-band-horde-60')).toBeVisible();
  await expect(page.getByTestId('control-faction-horde')).toHaveAttribute('aria-checked', 'true');
});

test('the default band never shows under a deep link: the doll is hidden until the state applies', async ({
  page,
}) => {
  await page.route('**/_astro/BisSpecPage.*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  await page.goto('/bis/hunter/marksmanship?band=60');
  await expect(page.locator('html[data-bis-pending]')).toHaveCount(1);
  // The frame and its empty sockets keep their place (ui/PaperdollFrame --pdf-content); no item shows.
  await expect(
    page.locator('[data-testid^="bis-band-alliance-"] .pdf-icon:not(.pdf-socket)').first(),
  ).toBeHidden();
  await expect(page.getByTestId('bis-band-alliance-60')).toBeVisible({ timeout: 10_000 });
});
