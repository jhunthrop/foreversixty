// web/tests/e2e/seo-pages.spec.ts
// What a crawler gets (SEO lane 2026-11-08, design/marketing/2026-11-08-marketing-plan.md): every
// BiS page is a server-rendered URL with its own title, canonical and h1, its list in the HTML
// before any script (raid first: the spec page is its level 60 raid list and its own canonical,
// with no /60 page and no leveling bands); the bare /guild page is the Find a guild directory, not
// a loading shell; personal pages carry noindex.
import { test, expect } from './support/test';

test.describe('without JavaScript, as a crawler fetches', () => {
  test.use({ javaScriptEnabled: false });

  test('the spec page is its own canonical, carries its h1 and list, and links no /60 page', async ({
    page,
  }) => {
    await page.goto('/bis/warrior/fury');
    await expect(page).toHaveTitle(/^Fury Warrior BiS: (Pre-Raid, )?Level 60, WoW Forever/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://foreversixty.gg/bis/warrior/fury',
    );
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fury Warrior BiS');
    await expect(page.locator('.pdf-frame .pdf-meta')).toHaveText('Level 60 · Raid-ready');
    await expect(page.getByTestId('bis-band-alliance-60')).toBeVisible();
    await expect(page.getByTestId('bis-doll')).toContainText(/\S/);
    // Best in slot is level 60 only: no Level control, no /60 page, no leveling band hash.
    await expect(page.locator('[data-testid^="control-band-"]')).toHaveCount(0);
    await expect(page.locator('a[href*="/bis/warrior/fury/60"]')).toHaveCount(0);
    await expect(page.locator('a[href*="#levels-"]')).toHaveCount(0);
    const crumbs = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(JSON.parse(crumbs ?? '{}')['@type']).toBe('BreadcrumbList');
  });

  test('/guild is the Find a guild directory, not a loading shell', async ({ page }) => {
    await page.goto('/guild');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find a guild');
    await expect(page.getByRole('textbox', { name: 'Guild name' })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  for (const path of ['/account', '/connect', '/login', '/reports']) {
    test(`${path} is personal or a step in a flow: noindex`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    });
  }
});
