import { test } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { TOPBAR_WORLD } from '/Users/jh/code/forever/web/src/fixtures/topbar';
import { stubTopBar } from '/Users/jh/code/forever/web/tests/e2e/support/topbar';
import { signInWith, storePointer, armoryPointer, type FixtureCharacter } from '/Users/jh/code/forever/web/tests/e2e/support/selector';

const world = { ...TOPBAR_WORLD, guild: { ...TOPBAR_WORLD.guild, name: 'Culture', path: '/guild/us/normal/culture', faction: 'horde' as const } };
const ME: FixtureCharacter = { name: 'Go Hogs', class: 'Warrior', spec: 'Fury', level: 60, realm: 'Living Flame', faction: 'horde', buildDaysAgo: 0.01, guild: { id: world.guild.id, name: 'Culture', verified: true } };

for (const [w, name] of [[1440, 'desk'], [390, 'phone']] as const) {
  test(name, async ({ page }) => {
    await page.setViewportSize({ width: w, height: w === 390 ? 844 : 1000 });
    await signInWith(page, [ME], [{ id: world.guild.id, region: 'us', ruleset: 'normal', name: 'Culture', verified: true, rank: 'Member', can: [] }]);
    await storePointer(page, armoryPointer(ME));
    await stubTopBar(page, { world, viewer: 'member', unread: { next_raid: null, notifications: 3, messages: 1 } as never });
    await page.goto('/tiers.html?faction=horde');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(4000);
    if (w === 390) { await page.click('[data-testid=menu-button]'); await page.waitForTimeout(800); }
    await page.screenshot({ path: `ref-${name}.png`, fullPage: false });
    writeFileSync(`dom-${name}.html`, await page.content());
  });
}

test('bis', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await signInWith(page, [ME], [{ id: world.guild.id, region: 'us', ruleset: 'normal', name: 'Culture', verified: true, rank: 'Member', can: [] }]);
  await storePointer(page, armoryPointer(ME));
  await stubTopBar(page, { world, viewer: 'member', unread: { next_raid: null, notifications: 3, messages: 1 } as never });
  await page.goto('/bis/warrior/fury/60.html');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(4000);
  await page.screenshot({ path: 'ref-bis.png' });
  writeFileSync('dom-bis.html', await page.content());
});
