// web/tests/e2e/sim-drops.spec.ts
// The Droptimizer against the checked-in fake engine (PUBLIC_SIM_ENGINE defaults to
// 'fake'), so no Go toolchain and no wasm artifact is needed -- the identical setup
// tests/e2e/sim-gear.spec.ts uses.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { apiUnreachable, expect, test } from './support/test';
import { bulkCopy } from '../../src/lib/sim/copy';

// Reads this spec does not answer go unanswered, as the API out of reach (support/test.ts).
test.beforeEach(({ page }) => apiUnreachable(page, '**/v1/builds?*'));

const activeBuild = JSON.parse(
  readFileSync(path.join(import.meta.dirname, '..', '..', 'src', 'data', 'active-build.json'), 'utf8'),
) as { build: string };

// Read as plain JSON, not imported from `../../src/lib/sim/phase` -- that module's own
// `import builtIn from '../../data/phases.json'` has no `with { type: 'json' }` attribute,
// which Vite accepts (and every browser-side caller goes through Vite) but Playwright's own
// Node-based test loader refuses outright, failing this whole spec file to load.
const phasesData = JSON.parse(
  readFileSync(path.join(import.meta.dirname, '..', '..', 'src', 'data', 'phases.json'), 'utf8'),
) as { name: string; start: string }[];
const raidsOneStart = phasesData.find((phase) => phase.name === 'raids-1')?.start ?? '';
const raidsOneDateLabel = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}).format(new Date(raidsOneStart));

// The fixture warrior, wearing the Arcanite Reaper (also Ragnaros's own drop and
// Blacksmithing's crafted item -- contract 10.1 A6's provenance-merge path needs an item
// that already has a home before a pin or a boss tick gives it a second one).
const FURY = `FS1:${activeBuild.build}:warrior:orc:0/5530515/0:head=12640,main_hand=12784`;
const FURY_BLACKSMITH = `${FURY}|professions=blacksmithing`;

/**
 * A bare `/sim/drops` now restores the stored current-character pointer (current-character
 * spec section 1: every /sim* page, including the tools island, bootstraps from it) --
 * calling this a second time in one test, after an earlier load already wrote that pointer,
 * lands on the loaded `CharacterStrip` rather than the paste box `SourceSwitcher` shows.
 * "Change source" is that strip's own way back to the paste box (`sim-change-source`), so
 * this reaches for it whenever the restore beat the fresh paste this call wants instead of
 * asserting the paste box is unconditionally the first thing on the page.
 */
async function loadDrops(page: Page, code = FURY): Promise<void> {
  await page.goto('/sim/drops');
  const addonInput = page.getByTestId('sim-addon-input');
  const changeSource = page.getByTestId('sim-change-source');
  await expect(addonInput.or(changeSource)).toBeVisible();
  if (await changeSource.isVisible()) await changeSource.click();
  await addonInput.fill(code);
  await page.getByTestId('sim-addon-load').click();
  await expect(page.getByTestId('sim-source-picker')).toBeVisible();
}

test('the picker groups every source kind and leaves quests off', async ({ page }) => {
  await loadDrops(page);
  // Molten Core (raids-1) and Azuregos (opens: "later") are both gated ahead of today, so
  // "show unreleased content" is what makes every kind's group actually render -- without
  // it, Raids and World bosses would have nothing visible under them.
  await page.getByTestId('sim-upcoming').check();
  for (const label of [
    bulkCopy.sourcesRaids,
    bulkCopy.sourcesDungeons,
    bulkCopy.sourcesWorld,
    bulkCopy.sourcesCrafted,
    bulkCopy.sourcesRep,
    bulkCopy.sourcesPvp,
  ]) {
    await expect(page.getByTestId('sim-source-picker')).toContainText(label);
  }
  await expect(page.getByTestId('sim-kind-quest')).not.toBeChecked();
  await expect(page.getByTestId('sim-source-quest')).toHaveCount(0);
  await page.getByTestId('sim-kind-quest').check();
  await expect(page.getByTestId('sim-source-quest')).toBeVisible();
});

test('an unreleased source is hidden until show-upcoming, and then says it has no date', async ({ page }) => {
  await loadDrops(page);
  // The fixture's world boss carries `opens: "later"` (contract 10.4), which never opens
  // whatever the clock says -- so this is a date-independent assertion. World mobs are off
  // until asked for (loot.ts DEFAULT_OFF_KINDS), so the kind goes on first.
  await page.getByTestId('sim-kind-world').check();
  await expect(page.getByTestId('sim-source-world:azuregos')).toHaveCount(0);
  await page.getByTestId('sim-upcoming').check();
  await expect(page.getByTestId('sim-source-world:azuregos')).toBeVisible();
  await expect(page.getByTestId('sim-source-picker')).toContainText(bulkCopy.opensLater);
});

test('a dated, not-yet-open source carries the date it opens', async ({ page }) => {
  await loadDrops(page);
  // Molten Core opens on "raids-1" (phases.json: 2026-12-09), a real date rather than the
  // "later" sentinel -- a genuinely different case from the world boss above.
  await expect(page.getByTestId('sim-source-raid:molten-core')).toHaveCount(0);
  await page.getByTestId('sim-upcoming').check();
  await expect(page.getByTestId('sim-source-raid:molten-core')).toBeVisible();
  // GET /v1/phases fails (the API is not running in e2e) so the page falls back to its own
  // build-time phases.json -- the same file read above -- and this asserts the exact date
  // that fallback produces, not a re-typed one.
  await expect(page.getByTestId('sim-source-picker')).toContainText(raidsOneDateLabel);
});

test('crafted sources split by profession once the character records one', async ({ page }) => {
  await loadDrops(page);
  // h-audit 2026-11-09: no line when nothing records the professions; every profession lists.
  await expect(page.getByTestId('sim-source-picker')).not.toContainText(bulkCopy.sourcesMyProfessions);
  await loadDrops(page, FURY_BLACKSMITH);
  await expect(page.getByTestId('sim-source-picker')).toContainText(bulkCopy.sourcesMyProfessions);
});

test('picking a boss counts its drops, and running ranks them by source', async ({ page }) => {
  await loadDrops(page);
  await page.getByTestId('sim-upcoming').check();
  await page.getByTestId('sim-source-raid:molten-core:11502').check();
  await expect(page.getByTestId('sim-combo-count')).toHaveText(/\d+ valid combinations?/, {
    // The count comes back from the engine's own plan pass, and CI loads a 4 MB wasm per worker:
    // give it the same allowance a run gets, not the 5 s default.
    timeout: 20_000,
  });
  await page.getByTestId('sim-run-bulk').click();
  await expect(page.getByTestId('sim-drops-by-boss')).toBeVisible({ timeout: 25_000 });
  // The boss is named from Substitution.SourceName, which the candidate carried in
  // (contract 10.1 A6) -- the page does not re-join the origin id to loot.json.
  await expect(page.getByTestId('sim-drops-by-boss')).toContainText('Ragnaros');
  await expect(page.getByTestId('sim-drops-flat')).toBeVisible();
});

test('a pin arriving with a source-carrying link lands ticked, upgrading an existing row rather than duplicating it', async ({
  page,
}) => {
  // Simulates a "sim this build" link into /sim/drops whose pin then carries ?source=&ref=
  // forward to /sim/gear, so the pin lands on a character that is already loading rather
  // than an empty switcher -- fix round 1, Finding 2's own race: `ToolsView`'s pin effect
  // used to gate on `character !== null` alone, which is already true before `items` is
  // populated, so `addSearchItem` could silently find nothing and no-op. Gating on
  // `phase === 'idle'` too closes that window; this proves it end to end rather than only
  // in the unit test.
  const params = new URLSearchParams({
    source: 'addon',
    ref: FURY,
    pin: '12784',
    pinOrigin: 'drop:raid:molten-core:11502',
    pinName: 'Ragnaros',
  });
  await page.goto(`/sim/gear?${params.toString()}`);
  await expect(page.getByTestId('sim-character')).toBeVisible();

  // main_hand=12784 is already an equipped row from FURY's own gear -- the pin must
  // upgrade it in place (drop origin, "Ragnaros" as its source, ticked), not add a second
  // row for the same item (candidates.ts's `addRow`, the provenance-merge rule).
  const row = page.getByTestId('sim-candidate-main_hand-12784');
  await expect(row).toHaveCount(1);
  await expect(row.getByRole('checkbox')).toBeChecked();
  await expect(row).toContainText(bulkCopy.pinned);
});

test('a pin for an item this character has no file entry for tells the player, not just the store', async ({
  page,
}) => {
  // Fix round 2: fix round 1's own fix only set `store.detail`, which `BulkRunBar` renders
  // solely inside `{#if message !== null}` -- a stale or cross-class pin id still failed
  // completely silently to the player. This asserts what actually reaches the screen.
  const params = new URLSearchParams({ source: 'addon', ref: FURY, pin: '999999' });
  await page.goto(`/sim/gear?${params.toString()}`);
  await expect(page.getByTestId('sim-character')).toBeVisible();
  await expect(page.getByTestId('sim-message')).toBeVisible();
  await expect(page.getByTestId('sim-message')).toContainText(bulkCopy.itemNotAdded(999_999));
});

test('the page never shows a probability', async ({ page }) => {
  await loadDrops(page);
  await expect(page.getByTestId('sim-drops-note')).toHaveCount(0);
  await page.getByTestId('sim-upcoming').check();
  await page.getByTestId('sim-source-raid:molten-core:11502').check();
  await page.getByTestId('sim-run-bulk').click();
  await expect(page.getByTestId('sim-drops-note')).toBeVisible({ timeout: 25_000 });
  await expect(page.getByTestId('sim-drops-note')).toHaveText(bulkCopy.dropsNoChance);
});
