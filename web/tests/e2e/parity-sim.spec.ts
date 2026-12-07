// web/tests/e2e/parity-sim.spec.ts
// The simulator against its mocks (design/parity.md, spec 2026-11-06-sim): four states at 1440 x
// 1000, each region's blocks and box compared (support/parity.ts). The mocks are rendered before
// the tests (support/parity-mocks.ts: ws_sim.py) from the files this spec serves:
// web/src/fixtures/sim/result-full.json and data/builds/<active build>, so the build shows the
// same run: the landing signed out; signed in with the fixture's character loaded from its own
// code; the live result of that character's server run, which answers with the fixture; and the
// prerendered saved run /sim/simfullfixt1. A side-by-side per state lands in test-results/parity/. Desktop only.
import type { Page } from '@playwright/test';
import { test, expect } from './support/test';
import {
  captureOutlined,
  captureRegions,
  compareRegions,
  formatFailures,
  openMock,
  prepareParityPage,
  readParityConfig,
  settleParityPage,
  writeSideBySide,
} from './support/parity';
import { renderSimMocks } from './support/parity-mocks';
import { openSimState, type SimParityState } from './support/sim-parity';

const CONFIG = readParityConfig('sim-parity.json');

// No known drift, so no EXPECTED_DRIFT: every region of every state is compared. A drift another
// lane is fixing takes parity-bis.spec.ts's EXPECTED_DRIFT pattern, with its date and lane.

async function settledBuild(page: Page, id: SimParityState): Promise<void> {
  await prepareParityPage(page);
  await openSimState(page, id);
  await settleParityPage(page);
}

test.describe('Simulator mock parity at 1440', () => {
  test.skip(({ isMobile }) => isMobile, 'the parity mocks are desktop captures');
  test.use({ viewport: CONFIG.viewport });

  let mocks = '';
  test.beforeAll(({ baseURL }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the parity mocks are desktop captures');
    if (baseURL === undefined) throw new Error('parity-sim: the spec needs its preview baseURL');
    mocks = renderSimMocks(baseURL);
  });

  for (const state of CONFIG.states) {
    test(`${state.id} matches ${state.mock}`, async ({ page, browser }) => {
      test.slow();
      const mockPage = await browser.newPage({ viewport: CONFIG.viewport });
      await openMock(mockPage, mocks, state.mock);
      const mock = await captureRegions(mockPage);

      await settledBuild(page, state.id as SimParityState);
      const built = await captureRegions(page);

      await writeSideBySide(
        browser,
        `sim-${state.id}`,
        await captureOutlined(mockPage, mock),
        await captureOutlined(page, built),
      );
      await mockPage.close();

      const failures = compareRegions(mock, built);
      expect(failures, `${state.id} differs from ${state.mock}:\n${formatFailures(failures)}`).toEqual([]);
    });
  }
});
