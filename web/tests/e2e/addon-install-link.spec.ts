// web/tests/e2e/addon-install-link.spec.ts
// The one "Install the addon" link (lib/addon/install-link.ts, owner 2026-11-15): Where to go closes
// with it on the BiS page.
import { expect, test } from './support/test';
import { openBis } from './support/bis-page';

test('the BiS page closes Where to go with Install the addon', async ({ page }) => {
  await openBis(page, '/bis/hunter/beast-mastery');
  const link = page.getByTestId('bis-where').getByTestId('bis-install-addon');
  await expect(link).toHaveText('Install the addon ›');
  await expect(link).toHaveAttribute('href', '/setup');
});
