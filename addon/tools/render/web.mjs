// addon/tools/render/web.mjs
// The harness's Node packages (Playwright, sharp) come from the main checkout's web/node_modules, as
// design/mocks/addon/dark-ledger/shoot.mjs takes them; WEB_DIR names another web folder.
import { existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';

const WEB_DIR = process.env.WEB_DIR ?? '/Users/jh/code/forever/web';
const BROWSERS = process.env.PLAYWRIGHT_BROWSERS_PATH ?? join(homedir(), 'Library/Caches/ms-playwright');
const SHELL_BINARY = 'chrome-headless-shell-mac-arm64/chrome-headless-shell';

export const webRequire = createRequire(join(WEB_DIR, 'package.json'));

/**
 * The newest headless shell already on disk, for when web/node_modules' Playwright moved to a revision
 * that was never downloaded (the harness never downloads). CHROMIUM_PATH wins when set.
 * @returns {string | undefined}
 */
function installedShell() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  if (!existsSync(BROWSERS)) return undefined;
  const shells = readdirSync(BROWSERS)
    .filter((name) => name.startsWith('chromium_headless_shell-'))
    .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]))
    .map((name) => join(BROWSERS, name, SHELL_BINARY))
    .filter((path) => existsSync(path));
  return shells[0];
}

/**
 * Chromium from Playwright: its own revision when installed, else the newest shell on disk.
 * @returns {Promise<import('playwright').Browser>}
 */
export async function launchChromium() {
  const { chromium } = webRequire('playwright');
  const own = chromium.executablePath();
  if (existsSync(own) && !process.env.CHROMIUM_PATH) return chromium.launch();
  const fallback = installedShell();
  if (!fallback) throw new Error(`render: no Chromium at ${own} and none under ${BROWSERS}; set CHROMIUM_PATH`);
  return chromium.launch({ executablePath: fallback });
}
