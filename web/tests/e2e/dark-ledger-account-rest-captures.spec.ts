// web/tests/e2e/dark-ledger-account-rest-captures.spec.ts
// The dark-ledger "account-rest" lane captures (spec design/specs/2026-12-08-dark-ledger-components.md,
// "Extending": the form set, dialogs, sheets and toasts, and every page no other lane owns): each
// page at 1440 and 360, the account page also at 2576 and 1024, the account deletion dialog (mock
// 04a) and the design sheet's ledger primitives. Full-page captures, the API answered from the
// committed fixtures or refused. Files in design/reviews/2026-12-09-dark-ledger/account-rest/.
// Run on demand: DARK_LEDGER_CAPTURE=1.
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { apiUnreachable, expect, test } from './support/test';
import { routeRealIcons } from './support/real-icons';
import { openAccountDeleteDialog, routeAccountState, renderAccountMocks } from './support/account-page';
import { PARITY_OUT } from './support/parity';
import { openConnectState } from './support/connect-page';
import { openPagesState } from './support/pages-page';
import { openSetupState } from './support/setup-page';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'design/reviews/2026-12-09-dark-ledger/account-rest');

interface LanePage {
  id: string;
  open: (page: Page) => Promise<void>;
  /** Extra widths beyond 1440 and 360 (the area's main page). */
  wide?: readonly number[];
}

/** The account captures show the mock's own names (03-forms), never a real BattleTag or computer. */
const CAPTURE_NAMES: readonly [string, string][] = [
  ['Hunthrop#1894', 'Thandrel#1427'],
  ['JHUNT-PC', 'DESKTOP-4KQ91'],
];

function renamed(body: unknown): unknown {
  const text = CAPTURE_NAMES.reduce((out, [from, to]) => out.split(from).join(to), JSON.stringify(body));
  return JSON.parse(text);
}

/** /account linked (Thandrel, one companion, Discord on), its reads served with the mock's names. */
async function openAccount(page: Page): Promise<void> {
  await routeAccountState(page, 'account-linked');
  const facts = JSON.parse(
    readFileSync(path.join(PARITY_OUT, 'mocks/account/account-facts.json'), 'utf8'),
  ) as { raw_accounts: Record<string, unknown>; raw_devices: Record<string, unknown> };
  const envelope = (data: unknown) => ({
    json: { ok: true, data: renamed(data), error: null, request_id: 'a' },
  });
  await page.route('**/v1/me', (route) => route.fulfill(envelope(facts.raw_accounts.linked)));
  await page.route('**/v1/devices', (route) => route.fulfill(envelope(facts.raw_devices.one)));
  await page.goto('/account');
  await expect(page.getByTestId('account-grid')).toBeVisible();
  await page.waitForLoadState('networkidle');
}

/** A page signed out, every read it makes beyond the account refused (the API out of reach). */
const plain = (pathname: string) => async (page: Page) => {
  await apiUnreachable(page, '**/v1/**');
  await openPagesState(page, pathname, 'out');
};

const PAGES: readonly LanePage[] = [
  {
    id: 'account',
    open: openAccount,
    wide: [2576, 1024],
  },
  { id: 'account-out', open: plain('/account') },
  { id: 'login', open: plain('/login') },
  { id: 'setup', open: (page) => openSetupState(page, 'bnet') },
  { id: 'setup-out', open: (page) => openSetupState(page, 'out') },
  { id: 'connect', open: (page) => openConnectState(page, 'pending') },
  { id: 'remove-my-character', open: plain('/remove-my-character') },
  { id: 'app', open: plain('/app') },
  { id: 'app-auth', open: plain('/app/auth') },
  { id: 'support', open: plain('/support') },
  { id: 'creators', open: plain('/creators') },
  { id: 'creators-apply', open: plain('/creators/apply') },
  { id: 'creators-onboarding', open: plain('/creators/onboarding') },
  { id: 'creators-stats', open: plain('/creators/stats') },
  { id: 'admin-activity', open: plain('/admin/activity') },
  { id: 'admin-links', open: plain('/admin/links') },
  { id: 'admin-testers', open: plain('/admin/testers') },
  { id: 'admin-creators', open: plain('/admin/creators') },
  { id: '404', open: plain('/this-page-does-not-exist') },
  { id: 'b-unavailable', open: plain('/b-unavailable') },
  { id: 'design-sheet', open: plain('/design-sheet') },
  { id: 'characters', open: plain('/characters') },
  { id: 'privacy', open: plain('/privacy') },
  { id: 'about', open: plain('/about') },
];

async function settle(page: Page): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('data-tex', 'ready');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
  // The shared parity fixtures (setup, connect) carry a real BattleTag and computer name: the
  // captures show the mock's instead.
  await page.evaluate((names) => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      node.textContent = names.reduce(
        (text, [from, to]) => text.split(from).join(to),
        node.textContent ?? '',
      );
    }
  }, CAPTURE_NAMES);
}

const only = process.env.LANE_PAGES?.split(',');

test.describe('dark ledger account-rest captures', () => {
  test.skip(process.env.DARK_LEDGER_CAPTURE !== '1', 'captures run on demand');
  test.skip(({ isMobile }) => isMobile, 'one project takes every width');
  test.describe.configure({ timeout: 120_000 });
  test.beforeAll(() => {
    mkdirSync(OUT, { recursive: true });
    renderAccountMocks(['web-account']);
  });
  test.beforeEach(({ page }) => routeRealIcons(page));

  for (const lanePage of PAGES) {
    if (only !== undefined && !only.includes(lanePage.id)) continue;
    for (const width of [1440, 360, ...(lanePage.wide ?? [])]) {
      test(`${lanePage.id} at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: width === 2576 ? 1380 : 900 });
        await lanePage.open(page);
        await settle(page);
        // The page's whole height as the viewport, so the fixed shell runs the length of the page.
        const height = await page.evaluate(() => document.documentElement.scrollHeight);
        await page.setViewportSize({ width, height: Math.min(Math.max(height, 800), 6000) });
        await settle(page);
        await page.screenshot({ path: path.join(OUT, `${lanePage.id}-${width}.png`) });
      });
    }
  }

  test('account delete dialog at 1440', async ({ page }) => {
    test.skip(only !== undefined && !only.includes('dialog'), 'not asked for');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openAccount(page);
    await settle(page);
    await openAccountDeleteDialog(page);
    // Armed: type the word the dialog asks for, then show the capture name without an input event.
    const field = page.getByTestId('account-delete-confirm');
    const word = (await page.locator('label[for="account-delete-confirm"] b').textContent()) ?? '';
    await field.fill(word);
    await expect(page.getByTestId('account-delete-submit')).toBeEnabled();
    await field.evaluate((input: HTMLInputElement) => {
      input.value = 'Thandrel#1427';
    });
    await settle(page);
    await field.focus();
    // The label's colour eases in (120 ms); let it land before the capture.
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, 'account-delete-dialog-1440.png') });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.screenshot({ path: path.join(OUT, 'account-delete-dialog-360.png') });
  });
});
