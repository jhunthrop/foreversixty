// web/tests/captures/guild-support/playwright.capture.config.ts
// Run from web/ with the fixture site served by `astro dev` on port 4441:
//   FOREVER_DATA=fixture npm run sync:data
//   FOREVER_DATA=fixture PUBLIC_API_BASE_URL=http://127.0.0.1:9 npx astro dev --port 4441
//   npx playwright test -c tests/captures/guild-support/playwright.capture.config.ts
// It lives under web/ so that `@playwright/test` resolves; the PNG goes to
// design/reviews/2026-12-06-guild-support/ (see capture.spec.ts).
import { defineConfig } from '@playwright/test';
import { HERMETIC_LAUNCH_ARGS } from '../../hermetic';

const PORT = process.env.CAPTURE_PORT ?? '4441';
const TEST_TIMEOUT_MS = 60_000;

export default defineConfig({
  testDir: '.',
  testMatch: 'capture*.spec.ts',
  timeout: TEST_TIMEOUT_MS,
  workers: 4,
  reporter: 'list',
  use: {
    // The production API's host does not resolve in this browser (tests/hermetic.ts).
    launchOptions: { args: [...HERMETIC_LAUNCH_ARGS] },
    baseURL: `http://localhost:${PORT}`,
    browserName: 'chromium',
    deviceScaleFactor: 1,
    timezoneId: 'America/Chicago',
    // The reveal fade and hover transitions settle at once, so every capture is the end state.
    reducedMotion: 'reduce',
  },
});
