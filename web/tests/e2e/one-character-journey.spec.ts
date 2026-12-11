// web/tests/e2e/one-character-journey.spec.ts
// W.11 acceptance: the chosen character follows the player through every page, against the real
// local API (docs/superpowers/reviews/lifecycle/r4/local-stack.md), signed in as hunthrop#1894,
// who holds Bow Jackzon (a hunter with gear and talents from the seed; its race, spec and gear are read from the
// account's own record, never assumed) and Pipsqueak.
//
// Not part of the CI suite: it needs the dev stack, so it runs only with W11_JOURNEY=1 through
// playwright.journey.config.ts, against a built site served by `astro preview` (the simulator's
// island and the character and guild shells exist only in a build). W11_CAPTURES=<dir> writes a
// 1280px capture of each stop.
import type { Page } from '@playwright/test';
import { expect, test, apiUnreachable, GUILD_OVERVIEW_READS } from './support/test';
import { API, devLogin, pointerOf, serveShells, signInThroughProxy } from './support/local-stack';

test.beforeEach(({ page }) => apiUnreachable(page, ...GUILD_OVERVIEW_READS));

const WEB = process.env.W11_WEB ?? 'http://localhost:4331';
const CAPTURES = process.env.W11_CAPTURES;
const BOW = 'us/pvp/bow-jackzon';
const PIPSQUEAK = 'us/pvp/pipsqueak';

/** What the account's record says Bow Jackzon is: the journey asserts the page agrees with it. */
const bow = { race: '', spec: '', split: '' };

test.skip(process.env.W11_JOURNEY !== '1', 'needs the local stack (W11_JOURNEY=1)');
test.use({ viewport: { width: 1280, height: 900 } });

test.beforeEach(async ({ page, context }) => {
  const session = await devLogin('hunthrop#1894');
  const me = (await (await fetch(`${API}/v1/me`, { headers: { cookie: session.cookie } })).json()) as {
    data: {
      characters: {
        key: string;
        race?: string;
        spec?: string;
        build?: { gear?: Record<string, number>; talents?: { points: number[] } };
      }[];
    };
  };
  const record = me.data.characters.find((character) => character.key === BOW);
  bow.race = record?.race ?? '';
  bow.spec = (record?.spec ?? '').replace(/([a-z])([A-Z])/g, '$1 $2');
  const points = record?.build?.talents?.points ?? [];
  bow.split = points.join('/');
  await signInThroughProxy(context, WEB, session);
  await serveShells(context, `${process.cwd()}/dist`);
  await page.goto('/');
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
});

async function shot(page: Page, name: string): Promise<void> {
  if (CAPTURES === undefined) return;
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${CAPTURES}/w12-${name}.png` });
}

const selector = (page: Page) => page.getByTestId('character-selector');

async function headerIs(page: Page, name: string, line: string): Promise<void> {
  await expect(page.getByTestId('selector-name')).toHaveText(name);
  await expect(selector(page)).toContainText(line);
}

async function choose(page: Page, key: string): Promise<void> {
  await selector(page).click();
  await page.getByTestId(`selector-row-${key}`).getByRole('button').first().click();
}

test('the chosen character follows the player through every page', async ({ page }) => {
  // 1. Choose Bow Jackzon in the header selector.
  await page.goto('/tiers');
  await expect(page.getByTestId('selector-name')).toBeVisible();
  // The selector open, the choice highlighted.
  await selector(page).click();
  const bowRow = page.getByTestId(`selector-row-${BOW}`);
  await bowRow.getByRole('button').first().hover();
  await shot(page, '01a-selector-open');
  await bowRow.getByRole('button').first().click();
  await headerIs(page, 'Bow Jackzon', `${bow.spec} Hunter · 60`);
  expect(await pointerOf(page)).toMatchObject({
    source: 'armory',
    ref: BOW,
    label: `Bow Jackzon · ${bow.spec} Hunter`,
    classSlug: 'hunter',
  });
  await shot(page, '01-selector-chosen');

  // 2. The simulator opens on that character, not a bare code.
  // The head (spec 2026-11-06-sim §4.3): the name as the title, the meta line, the gear's source.
  await page.goto('/sim');
  await expect(page.getByTestId('page-title')).toHaveText('Bow Jackzon');
  await expect(page.getByTestId('sim-head-meta')).toContainText(`${bow.race} ${bow.spec} Hunter · Level 60`);
  await expect(page.getByTestId('sim-head-source')).toHaveText(/^Gear from /);
  await expect(page.getByTestId('sim-gear-card')).toBeVisible();
  await expect(page.getByTestId('sim-gear-empty')).toHaveCount(0);
  await headerIs(page, 'Bow Jackzon', `${bow.spec} Hunter · 60`);
  expect(await pointerOf(page)).toMatchObject({
    source: 'armory',
    ref: BOW,
    label: `Bow Jackzon · ${bow.spec} Hunter`,
  });
  await shot(page, '03-sim');
  // A bare /sim still restores the same character, and still leaves the pointer alone.
  await page.goto('/sim');
  await expect(page.getByTestId('page-title')).toHaveText('Bow Jackzon');
  await expect(page.getByText('Sign in with Battle.net to find your characters')).toHaveCount(0);
  expect(await pointerOf(page)).toMatchObject({ source: 'armory', ref: BOW });

  // 3. The character's own page reads as owned.
  await page.goto('/character/us/pvp/bow-jackzon');
  // Owned: the page reads its gear against the player's levels.
  await expect(page.getByRole('main')).toContainText('from your talents');
  // One spec: the owner's talents decide it, spelt as a player says it, with the split beside it.
  await expect(page.getByRole('main')).toContainText(`${bow.spec} Hunter · ${bow.split}`);
  await expect(page.getByRole('main')).not.toContainText('BeastMastery');
  await expect(page.getByRole('main')).toContainText(/[0-9]+ of [0-9]+ slots best in slot/);
  await headerIs(page, 'Bow Jackzon', `${bow.spec} Hunter · 60`);
  await shot(page, '04-character');

  // 4. Rankings, BiS and the account page speak for the same character.
  await page.goto('/rankings');
  await expect(page.getByRole('main')).toContainText(`${bow.spec} Hunters`);
  await expect(page.getByRole('main')).toContainText('Bow Jackzon');
  await shot(page, '05-rankings');
  await page.goto('/bis');
  await expect(page.getByRole('main')).toContainText('Bow Jackzon');
  await expect(page.getByRole('main')).toContainText(bow.spec);
  await shot(page, '06-bis');
  await page.goto('/account');
  // The header's character carries Current in the Characters plate.
  const accountRow = page.getByTestId('account-character-row').filter({ hasText: 'Bow Jackzon' });
  await expect(accountRow.getByTestId('character-current-pill')).toBeVisible();
  await expect(accountRow.getByTestId('character-descriptor')).toContainText(
    `${bow.race} ${bow.spec} Hunter · Level 60`,
  );
  await expect(page.getByTestId('character-current-pill')).toHaveCount(1);
  await shot(page, '07-account');

  // 5. On a later visit (a fresh tab session) the header says the character was restored, and
  // its Forget clears the pointer so the header falls back to the account's main.
  await page.evaluate(() => window.localStorage.removeItem('fs.lastActiveAt'));
  await page.goto('/sim');
  await expect(page.getByTestId('page-title')).toHaveText('Bow Jackzon');
  await page.getByTestId('character-selector').click();
  await expect(page.getByTestId('selector-restored')).toContainText('Restored your last character');
  await page.getByTestId('selector-forget').click();
  expect(await pointerOf(page)).toBeNull();
  await page.goto('/tiers');
  await expect(page.getByTestId('selector-name')).toHaveText('Pipsqueak');
  await shot(page, '09-forgotten');
  // The simulator lands on the header's character (the main, after Forget), never a sign-in
  // prompt; a Holy Priest has no live "Run sim": the answer says "Not simulated yet" and the
  // run line's primary is disabled (spec 2026-11-06-sim §4.3, §5).
  await page.goto('/sim');
  await expect(page.getByText('Sign in with Battle.net to find your characters')).toHaveCount(0);
  await expect(page.getByTestId('page-title')).toHaveText('Pipsqueak');
  await expect(page.getByTestId('sim-answer')).toHaveAttribute('data-state', 'not-simulated');
  await expect(page.getByTestId('sim-answer-label')).toHaveText('Not simulated yet');
  await expect(page.getByTestId('sim-run-button')).toBeDisabled();
  await shot(page, '13-sim-landing');
});

test('pasting Pipsqueak’s export makes Pipsqueak the current character', async ({ page }) => {
  const session = await devLogin('hunthrop#1894');
  const input = await fetch(`${API}/v1/characters/us/pvp/pipsqueak/sim-input`, {
    headers: { cookie: session.cookie },
  });
  const exported = ((await input.json()) as { data: { gear: string } }).data.gear;
  // The seed's export carries no name section; the addon's carries one.
  const named = exported.includes('who=') ? exported : `${exported}|who=Pipsqueak:Realm`;
  await page.goto('/tiers');
  await choose(page, BOW);
  await selector(page).click();
  await page.getByTestId('selector-paste').click();
  await page.getByTestId('selector-paste-input').fill(named);
  // Bow Jackzon is current until the paste is used: the capture shows the box, then the change.
  await headerIs(page, 'Bow Jackzon', `${bow.spec} Hunter · 60`);
  await shot(page, '12a-paste-box');
  await page.getByTestId('selector-paste-use').click();
  await headerIs(page, 'Pipsqueak', 'Holy Priest · 60');
  expect(await pointerOf(page)).toMatchObject({ source: 'armory', ref: PIPSQUEAK });
  await shot(page, '12-pasted-export');
});

test('signing in settles the pointer on the main, and signing out clears it', async ({ page }) => {
  // A previous visit left a pointer for a character this account does not hold: sign-in settles it.
  await page.evaluate(() =>
    window.localStorage.setItem(
      'fs.currentCharacter',
      JSON.stringify({
        source: 'armory',
        ref: 'us/pvp/someone-else',
        label: 'Someone Else · Fury Warrior',
        classSlug: 'warrior',
        savedAt: new Date().toISOString(),
      }),
    ),
  );
  await page.goto('/tiers');
  await expect(page.getByTestId('selector-name')).toHaveText('Pipsqueak');
  expect(await pointerOf(page)).toMatchObject({ source: 'armory', ref: PIPSQUEAK });
  await shot(page, '14-sign-in-settled');
  // Sign out from the account page: the pointer goes with the session.
  await page.goto('/account');
  await expect(page.getByTestId('account-head')).toBeVisible();
  // Sign out asks first (premium spec 2026-11-08 7.7).
  await page.getByTestId('account-sign-out').click();
  await page.getByTestId('account-sign-out-confirm').click();
  await expect.poll(async () => await pointerOf(page)).toBeNull();
  await page.goto('/tiers');
  await expect(page.getByTestId('selector-name')).toHaveCount(0);
  await shot(page, '15-signed-out');
});

test.describe('at 360 px', () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test('the simulator and the account card hold at phone width', async ({ page }) => {
    // The header chooser is a desktop control: choose there, then narrow the window.
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/tiers');
    await choose(page, BOW);
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/sim');
    await expect(page.getByTestId('page-title')).toHaveText('Bow Jackzon');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    if (CAPTURES !== undefined)
      await page.getByTestId('sim-head').screenshot({ path: `${CAPTURES}/w12-17-sim-card-360.png` });

    await page.goto('/account');
    await expect(page.getByTestId('account-head')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    if (CAPTURES !== undefined)
      await page.getByTestId('account-head').screenshot({ path: `${CAPTURES}/w12-18-account-card-360.png` });
  });
});
