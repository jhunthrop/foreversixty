// web/tests/e2e/nav-selector.spec.ts
// The character selector (design/specs/2026-10-09-nav-character-selector.md) in the side nav
// (plan 2026-12-06-left-nav-shell.md): the full name in the nav, the list (order, stale, failed,
// filter), choosing a character, the paste flow, the signed-out and expired states and the
// keyboard path. The nav itself, the rail and the phone sheet are nav.spec.ts.
import type { Page } from '@playwright/test';
import { apiUnreachable, expect, test } from './support/test';
import { ACTIVE_BUILD } from './support/active-build';
import {
  OBNOXIOUS,
  armoryPointer,
  keyOf,
  signInWith,
  signedOut,
  storePointer,
  type FixtureCharacter,
} from './support/selector';
import { ctaCopy } from '../../src/lib/addon/cta-copy';

// Reads this spec does not answer go unanswered, as the API out of reach (support/test.ts).
test.beforeEach(({ page }) => apiUnreachable(page, '**/v1/characters/*/*/*', '**/v1/rankings/encounters*'));

const FURY = `FS1:${ACTIVE_BUILD}:warrior:orc:0/5530515/0:head=12640,main_hand=11726`;

const FROSTBYTE: FixtureCharacter = {
  name: 'Frostbyte',
  class: 'Mage',
  spec: 'Frost',
  level: 42,
  faction: 'horde',
  ruleset: 'hardcore',
  buildDaysAgo: 3,
  buildSource: 'blizzard',
};
const HORDE_FURY: FixtureCharacter = {
  name: 'Rageclaw',
  class: 'Warrior',
  spec: 'Fury',
  level: 34,
  faction: 'horde',
  buildDaysAgo: 1,
};
const SHADOWMEND: FixtureCharacter = {
  name: 'Shadowmend',
  class: 'Priest',
  spec: 'Shadow',
  level: 35,
  faction: 'horde',
  buildDaysAgo: 2,
};
const OAKHEART: FixtureCharacter = {
  name: 'Oakheart',
  class: 'Paladin',
  spec: 'Protection',
  buildDaysAgo: 3,
  buildSource: 'blizzard',
  syncError: 'refresh failed',
};
const TREEWALKER: FixtureCharacter = {
  name: 'Treewalker',
  class: 'Druid',
  spec: 'Balance',
  buildDaysAgo: 19,
};

const selector = (page: Page) => page.getByTestId('character-selector');
const panel = (page: Page) => page.getByTestId('selector-panel');
const rowButton = (page: Page, character: FixtureCharacter) =>
  panel(page)
    .getByTestId(`selector-row-${keyOf(character)}`)
    .getByRole('button')
    .first();

async function ready(page: Page): Promise<void> {
  await expect(selector(page)).toBeVisible();
}

async function noSideScroll(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
}

test.describe('in the side nav', () => {
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');

  // The full name at every width the name shows (owner 2026-10-10): never an ellipsis. A name and
  // surname too long for the 248 px nav breaks between its words inside the control.
  for (const name of ['Obnoxious Yell', 'Bartholomew Stormwhisper', 'Bartholomewtheunbearable']) {
    for (const width of [1280, 1440, 2000]) {
      test(`"${name}" shows whole at ${width}px with no sideways scroll`, async ({ page }) => {
        const character: FixtureCharacter = { ...OBNOXIOUS, name };
        await signInWith(page, [character]);
        await storePointer(page, armoryPointer(character));
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/guides');
        await ready(page);
        await expect(selector(page)).toHaveAttribute('title', name);
        const nameBox = page.getByTestId('selector-name');
        await expect(nameBox).toHaveText(name);
        expect(await nameBox.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(false);
        expect(await noSideScroll(page)).toBe(true);
      });
    }
  }
});

test.describe('the list', () => {
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');
  test.use({ viewport: { width: 1440, height: 900 } });

  test('opens beside the nav with the current character first, then last chosen, then newest sync', async ({
    page,
  }) => {
    await signInWith(page, [TREEWALKER, OAKHEART, SHADOWMEND, FROSTBYTE, OBNOXIOUS]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.addInitScript(
      (keys) => window.localStorage.setItem('fs.characterOrder', JSON.stringify(keys)),
      [keyOf(FROSTBYTE), keyOf(SHADOWMEND)],
    );
    await page.goto('/guides');
    await ready(page);
    await selector(page).click();
    await expect(panel(page)).toBeVisible();
    await expect(panel(page)).toHaveAttribute('aria-label', 'Choose a character');
    const names = panel(page).locator('.csel-r1 > span:first-child');
    await expect(names).toHaveText(['Obnoxious Yell', 'Frostbyte', 'Shadowmend', 'Oakheart', 'Treewalker']);
    await expect(panel(page).locator('[aria-current="true"]')).toContainText('Obnoxious Yell');
    await expect(panel(page).getByTestId('selector-fade')).toHaveCount(0);
    await expect(panel(page).getByTestId('selector-filter')).toHaveCount(0);
    await expect(panel(page).getByText('Your characters')).toBeVisible();
    await expect(panel(page).getByTestId('selector-manage')).toHaveAttribute('href', '/account#characters');
    const box = (await panel(page).boundingBox())!;
    const control = (await selector(page).boundingBox())!;
    const bar = (await page.getByTestId('top-bar').boundingBox())!;
    expect(box.width).toBe(380);
    // Under the top bar's account control, its right edge on the control's (spec 2026-12-07 4.7).
    expect(Math.abs(box.x + box.width - (control.x + control.width))).toBeLessThanOrEqual(1);
    expect(box.y).toBeGreaterThanOrEqual(bar.y + bar.height);
  });

  test('marks a stale character, a failed one with Retry, and Retry only when the API reports an error', async ({
    page,
  }) => {
    await signInWith(page, [TREEWALKER, OAKHEART, SHADOWMEND, OBNOXIOUS]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/guides');
    await ready(page);
    await selector(page).click();
    const stale = panel(page).getByTestId(`selector-row-${keyOf(TREEWALKER)}`);
    await expect(stale).toContainText('Addon · 19 days ago');
    await expect(stale).toContainText('Log in to the game to update');
    const failed = panel(page).getByTestId(`selector-row-${keyOf(OAKHEART)}`);
    await expect(failed).toContainText('Battle.net refresh failed · last good 3 days ago');
    await expect(panel(page).getByTestId(`selector-retry-${keyOf(OAKHEART)}`)).toBeVisible();
    await expect(panel(page).getByTestId(`selector-retry-${keyOf(TREEWALKER)}`)).toHaveCount(0);
    await expect(panel(page).getByTestId(`selector-retry-${keyOf(SHADOWMEND)}`)).toHaveCount(0);
  });

  test('puts a ring mark and a tooltip on the closed crest when the current character is stale', async ({
    page,
  }) => {
    await signInWith(page, [TREEWALKER, OBNOXIOUS]);
    await storePointer(page, armoryPointer(TREEWALKER));
    await page.goto('/guides');
    await ready(page);
    await expect(page.getByTestId('selector-mark')).toHaveAttribute('data-mark', 'stale');
    await expect(selector(page)).toHaveAttribute(
      'aria-label',
      /Sync is stale\. Your characters and account$/,
    );
    await selector(page).hover();
    await expect(page.getByRole('tooltip', { name: /Last synced 19 days ago/ })).toBeVisible();
  });

  test('shows the Get the addon row only without an addon character', async ({ page }) => {
    await signInWith(page, [FROSTBYTE]);
    await storePointer(page, armoryPointer(FROSTBYTE));
    await page.goto('/guides');
    await ready(page);
    await selector(page).click();
    await expect(panel(page).getByTestId('selector-addon')).toBeVisible();
    await expect(panel(page).getByTestId('selector-addon')).toHaveAttribute('href', '/setup');
    await page.keyboard.press('Escape');

    await page.unroute('**/v1/me');
    await signInWith(page, [FROSTBYTE, OBNOXIOUS]);
    await page.reload();
    await ready(page);
    await selector(page).click();
    await expect(panel(page).getByTestId('selector-addon')).toHaveCount(0);
  });

  test('scrolls under a fade from the seventh character and filters from the ninth', async ({ page }) => {
    const many: FixtureCharacter[] = Array.from({ length: 9 }, (_, index) => ({
      ...OBNOXIOUS,
      name: index === 0 ? 'Obnoxious Yell' : `Altchar${String.fromCharCode(97 + index)}`,
      buildDaysAgo: 0.01 + index,
    }));
    await signInWith(page, many);
    await storePointer(page, armoryPointer(many[0]));
    await page.goto('/guides');
    await ready(page);
    await selector(page).click();
    await expect(panel(page).getByTestId('selector-fade')).toBeVisible();
    const filter = panel(page).getByTestId('selector-filter');
    await expect(filter).toBeVisible();
    await filter.fill('altchard');
    await expect(panel(page).locator('.csel-row')).toHaveCount(1);
  });

  test('closes on Escape, on an outside click, and when focus leaves', async ({ page }) => {
    await signInWith(page, [OBNOXIOUS, FROSTBYTE]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/guides');
    await ready(page);
    await selector(page).click();
    await expect(panel(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    await expect(selector(page)).toBeFocused();
    await selector(page).click();
    await page.mouse.click(700, 600);
    await expect(panel(page)).toBeHidden();
  });
});

test.describe('choosing a character', () => {
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');
  test.use({ viewport: { width: 1440, height: 900 } });

  test('writes the pointer, moves the page along without a reload, and remembers the choice', async ({
    page,
  }) => {
    await signInWith(page, [OBNOXIOUS, FROSTBYTE, SHADOWMEND]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/rankings');
    await ready(page);
    await page.evaluate(() => {
      (window as unknown as { __kept: boolean }).__kept = true;
    });
    await selector(page).click();
    await panel(page)
      .getByTestId(`selector-row-${keyOf(FROSTBYTE)}`)
      .getByRole('button')
      .first()
      .click();
    await expect(panel(page)).toBeHidden();
    await expect(selector(page)).toBeFocused();
    await expect(page.getByTestId('selector-name')).toHaveText('Frostbyte');
    await expect(page.getByTestId('selector-live')).toHaveText('Now using Frostbyte.');
    expect(await page.evaluate(() => (window as unknown as { __kept?: boolean }).__kept)).toBe(true);
    const stored = await page.evaluate(() => ({
      pointer: JSON.parse(window.localStorage.getItem('fs.currentCharacter') ?? 'null'),
      order: JSON.parse(window.localStorage.getItem('fs.characterOrder') ?? 'null'),
      cls: document.documentElement.dataset.pointerClass,
    }));
    expect(stored.pointer).toMatchObject({ source: 'armory', ref: keyOf(FROSTBYTE), classSlug: 'mage' });
    expect(stored.pointer.label).toBe('Frostbyte · Frost Mage');
    expect(stored.order).toEqual([keyOf(FROSTBYTE)]);
    expect(stored.cls).toBe('mage');
    // /rankings has no character band any more (logs spec 2026-11-07, decision L2's rankings
    // twin); with the encounter list unreachable here it stays the index, unreloaded (__kept).
    await expect(page.locator('main h1')).toHaveText('Rankings');
    await page.goto('/tiers');
    await ready(page);
    await expect(page.getByTestId('selector-name')).toHaveText('Frostbyte');
  });

  test('on /planner, points the URL at the chosen character and opens its class', async ({ page }) => {
    await signInWith(page, [OBNOXIOUS, FROSTBYTE]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/planner');
    await ready(page);
    await selector(page).click();
    await panel(page)
      .getByTestId(`selector-row-${keyOf(FROSTBYTE)}`)
      .getByRole('button')
      .first()
      .click();
    await expect(page).toHaveURL(/\/planner\?character=us%2Fnormal%2Ffrostbyte/);
    await expect(page.getByTestId('selector-name')).toHaveText('Frostbyte');
  });

  async function choose(page: Page, character: FixtureCharacter): Promise<void> {
    await page.evaluate(() => {
      (window as unknown as { __kept: boolean }).__kept = true;
    });
    await selector(page).click();
    await rowButton(page, character).click();
    await expect(page.getByTestId('selector-name')).toHaveText(character.name);
  }

  async function pageWasNotReloaded(page: Page): Promise<boolean> {
    return page.evaluate(() => (window as unknown as { __kept?: boolean }).__kept === true);
  }

  test('on /tiers, the answer and the Your spec mark move to the new character without a reload', async ({
    page,
  }) => {
    await signInWith(page, [OBNOXIOUS, FROSTBYTE]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/tiers');
    await ready(page);
    await expect(page.getByTestId('tier-answer-body')).toContainText('Fury Warrior');
    await expect(page.getByTestId('tier-row-warrior-fury').first()).toHaveAttribute('aria-current', 'true');
    await choose(page, FROSTBYTE);
    await expect(page.getByTestId('tier-answer-body')).toContainText('Frost Mage');
    await expect(page.getByTestId('tier-answer-body')).not.toContainText('Fury Warrior');
    await expect(page.locator('[data-testid="tier-row-mage-frost"]:visible')).toHaveAttribute(
      'aria-current',
      'true',
    );
    await expect(page.getByTestId('tier-row-warrior-fury').first()).not.toHaveAttribute(
      'aria-current',
      'true',
    );
    // The tier list marks one row, the accent tint (round 5 dropped the "Your spec" tag).
    await expect(page.locator('[data-rank-key][aria-current="true"]:visible')).toHaveCount(1);
    expect(await pageWasNotReloaded(page)).toBe(true);
  });

  test('on /bis, a character of another class moves the page to that character’s own spec page, band and faction', async ({
    page,
  }) => {
    await signInWith(page, [OBNOXIOUS, FROSTBYTE]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/bis/warrior/fury#band-alliance-20');
    await ready(page);
    await expect(page.getByTestId('selector-name')).toHaveText(OBNOXIOUS.name);
    await choose(page, FROSTBYTE);
    await expect(page).toHaveURL(/\/bis\/mage\/frost\?faction=horde#levels-40-49$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Frost');
    await expect(page.getByTestId('bis-band-horde-40')).toBeVisible();
    // The header selector is the one way to switch: the BiS page carries no character card of its own.
    await expect(page.getByTestId('selector-name')).toHaveText(FROSTBYTE.name);
    await expect(page.getByTestId('bis-page')).not.toContainText(OBNOXIOUS.name);
  });

  test('on /bis, a same-spec character updates band and faction in place, with no reload', async ({
    page,
  }) => {
    await signInWith(page, [OBNOXIOUS, HORDE_FURY]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/bis/warrior/fury#band-alliance-60');
    await ready(page);
    await choose(page, HORDE_FURY);
    await expect(page).toHaveURL(/\/bis\/warrior\/fury\?faction=horde#levels-30-39$/);
    await expect(page.getByTestId('bis-page')).toHaveAttribute('data-bis-faction', 'horde');
    await expect(page.getByTestId('bis-band-horde-30')).toBeVisible();
    await expect(page.getByTestId('selector-name')).toHaveText(HORDE_FURY.name);
    expect(await pageWasNotReloaded(page)).toBe(true);
  });

  test('on /planner, the open planner switches to the new character in place', async ({ page }) => {
    await signInWith(page, [OBNOXIOUS, FROSTBYTE]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/planner');
    await ready(page);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Warrior');
    await choose(page, FROSTBYTE);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Mage');
    await expect(page).toHaveURL(/\/planner\?character=us%2Fnormal%2Ffrostbyte/);
    // The planner's own character card is retired (spec 2026-11-08 4.1); the head's meta line
    // carries the selected character's level (Frostbyte is 42). The fixture has no mage talents,
    // so the rail (and its send, which names the character) is not drawn here.
    await expect(page.getByTestId('planner-meta')).toContainText('Level 42');
    expect(await pageWasNotReloaded(page)).toBe(true);
  });

  test('the side nav’s guild card follows the chosen character’s guild, and Forget falls back to the first', async ({
    page,
  }) => {
    const olympus = { id: 1, region: 'us', ruleset: 'normal', name: 'OLYMPUS XXVII', verified: true };
    const millennials = {
      id: 2,
      region: 'us',
      ruleset: 'normal',
      name: 'Employed Millennials',
      verified: false,
    };
    const inOlympus = { ...OBNOXIOUS, guild: { id: 1, name: 'OLYMPUS XXVII', verified: true } };
    const bow: FixtureCharacter = {
      name: 'Bow Jackzon',
      class: 'Hunter',
      spec: 'Beast Mastery',
      level: 24,
      buildDaysAgo: 1,
      guild: { id: 2, name: 'Employed Millennials', verified: false },
    };
    await signInWith(page, [inOlympus, bow], [olympus, millennials]);
    await storePointer(page, armoryPointer(inOlympus));
    await page.goto('/rankings');
    await ready(page);
    // Off the guild's own pages the card is the guild's door alone (its pages fold away).
    const guildName = page.getByTestId('nav-guild-door');
    await expect(guildName).toContainText('OLYMPUS XXVII');
    await expect(guildName).toHaveAttribute('href', '/guild/us/normal/olympus-xxvii');
    await expect(page.getByTestId('nav-guild').locator('[data-guild-page]')).toHaveCount(0);

    await choose(page, bow);
    await expect(guildName).toContainText('Employed Millennials');
    await expect(guildName).toHaveAttribute('href', '/guild/us/normal/employed-millennials');

    // Forgetting the pointer settles back on the first guild.
    await page.evaluate(() => {
      window.localStorage.removeItem('fs.currentCharacter');
      window.dispatchEvent(new Event('fs:current-character'));
    });
    await expect(guildName).toContainText('OLYMPUS XXVII');
    await expect(guildName).toHaveAttribute('href', '/guild/us/normal/olympus-xxvii');
  });

  test('a faction shows as its real emblem with its name, never an abstract mark', async ({ page }) => {
    await signInWith(page, [OBNOXIOUS, FROSTBYTE]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/guides');
    await ready(page);
    await selector(page).click();
    const alliance = panel(page)
      .getByTestId(`selector-row-${keyOf(OBNOXIOUS)}`)
      .getByRole('img', { name: 'Alliance' });
    const horde = panel(page)
      .getByTestId(`selector-row-${keyOf(FROSTBYTE)}`)
      .getByRole('img', { name: 'Horde' });
    await expect(alliance).toHaveAttribute('src', /\/icons\/hd\/faction\/alliance.webp$/);
    await expect(horde).toHaveAttribute('src', /\/icons\/hd\/faction\/horde.webp$/);
    await expect(horde).toHaveAttribute('title', 'Horde');
    expect(await horde.evaluate((img) => (img as HTMLImageElement).width)).toBe(18);
  });

  test('walks the list with the keyboard: open, arrow, choose, focus returns', async ({ page }) => {
    await signInWith(page, [OBNOXIOUS, FROSTBYTE, SHADOWMEND]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/guides');
    await ready(page);
    await selector(page).focus();
    await page.keyboard.press('ArrowDown');
    await expect(panel(page)).toBeVisible();
    await expect(panel(page).locator('[aria-current="true"]')).toBeFocused();
    // The never-chosen tail is newest sync first: Shadowmend (2 days) before Frostbyte (3).
    await page.keyboard.press('ArrowDown');
    await expect(rowButton(page, SHADOWMEND)).toBeFocused();
    await page.keyboard.press('f');
    await expect(rowButton(page, FROSTBYTE)).toBeFocused();
    await page.keyboard.press('Home');
    await expect(panel(page).locator('[aria-current="true"]')).toBeFocused();
    await page.keyboard.press('End');
    await expect(rowButton(page, FROSTBYTE)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(panel(page)).toBeHidden();
    await expect(selector(page)).toBeFocused();
    await expect(page.getByTestId('selector-name')).toHaveText('Frostbyte');
  });
});

test.describe('paste an export', () => {
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');
  test.use({ viewport: { width: 1440, height: 900 } });

  test('rejects a string that is not an export and keeps the box', async ({ page }) => {
    await signInWith(page, [OBNOXIOUS]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/guides');
    await ready(page);
    await selector(page).click();
    await panel(page).getByTestId('selector-paste').click();
    await expect(panel(page).getByTestId('selector-paste-input')).toBeFocused();
    await panel(page).getByTestId('selector-paste-input').fill('not an export');
    await panel(page).getByTestId('selector-paste-use').click();
    await expect(panel(page).getByTestId('selector-paste-error')).toHaveText(
      'That is not a Forever Sixty export.',
    );
    await expect(panel(page).getByTestId('selector-paste-input')).toHaveValue('not an export');
    await panel(page).getByRole('button', { name: 'Cancel' }).click();
    await expect(panel(page).getByTestId('selector-paste')).toBeVisible();
  });

  test('a valid export becomes the current character as a Pasted export row', async ({ page }) => {
    await signInWith(page, [OBNOXIOUS]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/guides');
    await ready(page);
    await selector(page).click();
    await panel(page).getByTestId('selector-paste').click();
    await panel(page).getByTestId('selector-paste-input').fill(FURY);
    await panel(page).getByTestId('selector-paste-use').click();
    await expect(panel(page)).toBeHidden();
    await expect(selector(page)).toBeFocused();
    const pointer = await page.evaluate(() =>
      JSON.parse(window.localStorage.getItem('fs.currentCharacter') ?? 'null'),
    );
    expect(pointer).toMatchObject({ source: 'code', ref: FURY, classSlug: 'warrior' });
    await selector(page).click();
    const current = panel(page).locator('[aria-current="true"]');
    await expect(current).toContainText('Pasted export');
  });
});

test.describe('signed out and expired', () => {
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');
  test.use({ viewport: { width: 1440, height: 900 } });

  test('shows Sign in, and opens Sign in to Forever Sixty with the two sign-in buttons, paste and the addon', async ({
    page,
  }) => {
    await signedOut(page);
    await page.goto('/guides');
    await expect(selector(page)).toHaveAttribute('aria-label', 'Sign in or choose a character');
    await expect(selector(page)).toContainText('Sign in');
    await expect(selector(page)).toContainText('to see your characters');
    await selector(page).click();
    await expect(panel(page).getByText('Sign in to Forever Sixty')).toBeVisible();
    await expect(panel(page).getByTestId('selector-manage')).toHaveCount(0);
    await expect(panel(page).getByTestId('selector-paste')).toContainText('Paste an export');
    await expect(panel(page).getByTestId('selector-addon')).toContainText(ctaCopy.getAddonAndCompanion);
    await expect(panel(page).getByTestId('selector-signed-out-body')).toHaveText(
      'Sign in and your characters arrive with their gear, talents and guild.',
    );
    await expect(panel(page).getByTestId('selector-sign-in-bnet')).toHaveText('Sign in with Battle.net');
    await expect(panel(page).getByTestId('selector-sign-in-bnet')).toHaveAttribute('href', /battlenet/);
    await expect(panel(page).getByTestId('selector-sign-in-email')).toHaveCount(0);
    await expect(panel(page).getByTestId('selector-account-rows')).toHaveCount(0);
  });

  test('a pasted export with no session is the current row, with the not-saved note and a sign-in', async ({
    page,
  }) => {
    await signedOut(page);
    await storePointer(page, {
      source: 'code',
      ref: FURY,
      label: 'Obnoxious Yell · Fury Warrior',
      classSlug: 'warrior',
    });
    await page.goto('/guides');
    await ready(page);
    await expect(page.getByTestId('selector-name')).toHaveText(OBNOXIOUS.name);
    await selector(page).click();
    await expect(panel(page)).toContainText('Pasted export');
    await expect(panel(page)).toContainText('Not saved to an account. Sign in to keep it.');
    await expect(panel(page).getByTestId('selector-sign-in')).toBeVisible();
  });

  test('an account pointer with no session shows the ember mark and the session-ended line', async ({
    page,
  }) => {
    await signedOut(page);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.goto('/guides');
    await ready(page);
    await expect(page.getByTestId('selector-mark')).toHaveAttribute('data-mark', 'session');
    await expect(selector(page)).toHaveAttribute('aria-label', /Signed out\. Your characters and account$/);
    await selector(page).click();
    await expect(panel(page)).toContainText('Your session ended. Sign in to see your other characters.');
    await expect(panel(page).getByTestId('selector-sign-in')).toBeVisible();
  });

  test('a list that did not load says so and offers Try again and Paste', async ({ page }) => {
    await page.context().addCookies([{ name: 'fs_csrf', value: 'token', domain: 'localhost', path: '/' }]);
    await page.route('**/v1/me', (route) => route.abort());
    await page.goto('/guides');
    await expect(selector(page)).toBeVisible();
    await selector(page).click();
    await expect(panel(page).getByTestId('selector-load-error')).toContainText(
      'Your characters did not load.',
    );
    await expect(panel(page).getByRole('button', { name: 'Try again' })).toBeVisible();
    await expect(panel(page).getByTestId('selector-paste')).toBeVisible();
  });

  test('a signed-in account with no characters shows the signed-in empty panel with two links', async ({
    page,
  }) => {
    await signInWith(page, []);
    await page.goto('/guides');
    await expect(selector(page)).toContainText('Fixture#1');
    await expect(selector(page)).not.toContainText('Sign in');
    await selector(page).click();
    await expect(panel(page).getByTestId('selector-none')).toContainText(
      'Your Forever characters are on their way from Battle.net, or arrive once the addon has seen them.',
    );
    await expect(panel(page).getByTestId('selector-get-set-up')).toHaveAttribute('href', '/setup');
    await expect(panel(page).getByTestId('selector-account')).toHaveAttribute('href', '/account');
    await expect(panel(page).getByTestId('selector-paste')).toBeVisible();
  });
});

test.describe('before the island hydrates', () => {
  test.skip(() => test.info().project.name !== 'desktop', 'desktop layout only');
  test.use({ viewport: { width: 1440, height: 900 } });

  test('the crest, the name and the spec line are painted from the pointer', async ({ page }) => {
    await signInWith(page, [OBNOXIOUS]);
    await storePointer(page, armoryPointer(OBNOXIOUS));
    await page.route('**/_astro/**/*.js', (route) => route.abort());
    await page.route('**/_astro/*.js', (route) => route.abort());
    await page.goto('/guides');
    const link = page.getByTestId('character-selector-pre');
    await expect(link).toBeVisible();
    await expect(link.locator('.csel-pre-char .csel-name')).toHaveText('Obnoxious Yell');
    await expect(link.locator('.csel-pre-char .csel-sub')).toHaveText('Warrior');
    await expect(link.locator('.csel-pre-crest')).toHaveCSS('background-image', /crests\/warrior\.webp/);
    const pre = (await link.boundingBox())!;
    const bar = (await page.getByTestId('top-bar').boundingBox())!;
    expect(pre.x + pre.width).toBeLessThanOrEqual(bar.x + bar.width);
  });
});
