// web/tests/e2e/current-character.spec.ts
// End-to-end coverage for the one-product spec's current-character hand-offs (Tasks 1-11):
// a character loaded on one tool is offered back on the next, a code that names nobody never
// becomes the current character, and every paste box points at the addon.
import { expect, test } from './support/test';
import { ACTIVE_BUILD } from './support/active-build';
import { gotoSim, simCharacter } from './support/sim-page';
import { simPageCopy } from '../../src/lib/sim/page-copy';

// The fixture Fury Warrior every other /sim* spec in this suite already pastes (grepped
// across tests/e2e for `FS1:`) -- a known-good FS1 v2 code for the fixture data build,
// reused rather than inventing a new one that may not decode against it.
const FURY = `FS1:${ACTIVE_BUILD}:warrior:orc:0/5530515/0:head=12640,main_hand=11726`;
// The same build from an addon that wrote the character's name: the only kind of export that can
// become the current character (a code that names nobody never does).
const NAMED_FURY = `${FURY}|who=Simfury:Realm`;

test.describe('current character', () => {
  test('a code that names nobody is looked at and never becomes the current character', async ({ page }) => {
    await gotoSim(page);
    await page.getByTestId('sim-cold-paste-input').fill(FURY);
    await page.getByTestId('sim-cold-paste-run').click();
    await expect(simCharacter(page)).toBeVisible();
    // Nobody is named: the title is the spec, not a character.
    await expect(page.getByTestId('page-title')).toHaveText('Fury Warrior');
    expect(await page.evaluate(() => window.localStorage.getItem('fs.currentCharacter'))).toBeNull();
    await gotoSim(page);
    await expect(page.getByTestId('sim-landing')).toBeVisible();
    await expect(simCharacter(page)).toHaveCount(0);
  });

  test('Forget in the header clears a restored pointer for the next bare load', async ({ page, context }) => {
    await gotoSim(page);
    await page.getByTestId('sim-cold-paste-input').fill(NAMED_FURY);
    await page.getByTestId('sim-cold-paste-run').click();
    // The island boots after the shell's first paint (IslandScript.astro), so the pointer
    // is written a beat after `load`: wait for the character to show before leaving.
    await expect(simCharacter(page)).toBeVisible();

    // Chosen in this visit: the selector says nothing about a restore.
    await page.getByTestId('character-selector').click();
    await expect(page.getByTestId('selector-panel')).toBeVisible();
    await expect(page.getByTestId('selector-restored')).toHaveCount(0);

    // A later visit (the browser idle past the session gap, the same stored pointer) restores it.
    await page.evaluate(() => window.localStorage.removeItem('fs.lastActiveAt'));
    const later = await context.newPage();
    await later.goto('/sim');
    await expect(simCharacter(later)).toBeVisible();
    await later.getByTestId('character-selector').click();
    await expect(later.getByTestId('selector-restored')).toContainText('Restored your last character');
    await later.getByTestId('selector-forget').click();

    await gotoSim(later);
    await expect(later.getByTestId('sim-landing')).toBeVisible();
    await expect(simCharacter(later)).toHaveCount(0);
    expect(await later.evaluate(() => window.localStorage.getItem('fs.currentCharacter'))).toBeNull();
  });

  test('every paste box links to /setup', async ({ page }) => {
    await page.goto('/sim');
    await expect(
      page.getByTestId('sim-cold-paste').getByRole('link', { name: simPageCopy.paste.setUp }),
    ).toHaveAttribute('href', /^\/setup(#|$)/);
  });
});
