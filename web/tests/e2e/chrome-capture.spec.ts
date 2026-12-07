// web/tests/e2e/chrome-capture.spec.ts
// Not a test: the tool that keeps the mocks' site shell the shipped one (design/parity.md, "The
// site chrome"). Skipped unless CHROME_CAPTURE=1:
//
//   CHROME_CAPTURE=1 npx playwright test tests/e2e/chrome-capture.spec.ts --project=desktop
//
// For every parity state (and five templates: signed out, signed in, signed in with a guild, signed in with no
// character, the session loading) it opens the built page as the parity spec does, waits for
// the side nav's islands to hydrate, and writes design/mocks/data/chrome/<mock>.json: the <html>
// attributes and the left-nav shell (Base.astro's .app: the side nav, the phone bar, the band's
// top and the footer) cut where the page body sits, as `header` (everything before the page
// body) and `footer` (everything after it), scripts removed and links to `#`.
// design/mocks/data/chrome/chrome.css holds the site CSS that styles the shell: the custom
// properties as the site sets them, and every other rule scoped to `.fs-chrome` and stopped at
// the mock's <main> (@scope), so it never reaches a mock's own blocks.
// The mock library (design/mocks/ws_lib.py) draws its shell from these files.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Browser, Page } from '@playwright/test';
import { test } from './support/test';
import { openBis } from './support/bis-page';
import { openCharacter, type CharacterState } from './support/character-page';
import { openHome, type HomeState } from './support/home-page';
import { openSimState, type SimParityState } from './support/sim-parity';
import { openLogsState, type LogsParityState } from './support/logs-parity';
import { openTiersState, type TiersParityState } from './support/tiers-parity';
import { openRankingsState, type RankingsParityState } from './support/rankings-parity';
import { openPagesState } from './support/pages-page';
import { openGuildState } from './support/guild-parity';
import { openAccountState, renderAccountMocks, type AccountPageState } from './support/account-page';
import { REPO_ROOT, readParityConfig, waitForChromeHydrated } from './support/parity';

const OUT = path.join(REPO_ROOT, 'design/mocks/data/chrome');
const BASE = `http://localhost:${process.env.E2E_PORT ?? '4321'}`;

interface Capture {
  html: Record<string, string>;
  /** <body>'s data attributes: the mock puts them on the [data-fs-body] wrapper. */
  body: Record<string, string>;
  header: string;
  footer: string;
  /** Rules that stay global: custom properties on html or :root, keyframes, registered properties. */
  globalCss: string;
  /** Every other kept rule, written from :scope (the mock's .fs-chrome). */
  css: string;
}

/** Where the page body sits in the captured shell: ws_lib puts the mock's <main> there. */
const PAGE_MARK = 'fs:mock-page';

/** Runs in the page: the shell's markup and every CSS rule that styles it, scoped. */
async function capture(page: Page): Promise<Capture> {
  return page.evaluate(async (mark) => {
    // The shell (Base.astro's .app) without the page body: the body is the mock's own <main>, so
    // neither its markup nor the rules only it uses are kept.
    const shell = document.querySelector<HTMLElement>('.app');
    const pageBody = document.querySelector('[data-page-body]');
    if (shell === null || pageBody === null || !shell.contains(pageBody)) {
      throw new Error('chrome capture: no .app shell around a [data-page-body] (Base.astro)');
    }
    pageBody.replaceWith(document.createComment(mark));
    const roots = [shell];
    // Inside @scope (.fs-chrome) a rule reaches the root itself only through :scope (a selector without it is read
    // as one under the root), so every kept rule is written from :scope.
    const SCOPE = ':scope';
    const pseudo = /(?<!\\)::?[a-zA-Z-]+(?:\((?:[^()]|\([^()]*\))*\))?/g;
    const matches = (selector: string): boolean => {
      const plain = selector.replace(pseudo, '').trim() || '*';
      try {
        return roots.some((root) => root.matches(plain) || root.querySelector(plain) !== null);
      } catch {
        return false;
      }
    };
    const splitList = (list: string): string[] => {
      const out: string[] = [];
      let depth = 0;
      let start = 0;
      for (let i = 0; i < list.length; i += 1) {
        const ch = list[i];
        if (ch === '(' || ch === '[') depth += 1;
        else if (ch === ')' || ch === ']') depth -= 1;
        else if (ch === ',' && depth === 0) {
          out.push(list.slice(start, i).trim());
          start = i + 1;
        }
      }
      out.push(list.slice(start).trim());
      return out;
    };
    const scoped = (selector: string): string | null => {
      const lead = /^((?:html|:root)(?:\[[^\]]*\]|:not\([^)]*\)|:is\([^)]*\)|:where\([^)]*\))*)\s+(.*)$/.exec(
        selector,
      );
      if (lead !== null) return `${lead[1]} ${SCOPE} ${lead[2]}`;
      const onBody = /^body((?:\[[^\]]*\])*)(\s.*)?$/.exec(selector);
      if (onBody !== null) return `${SCOPE} [data-fs-body]${onBody[1]}${onBody[2] ?? ''}`;
      if (/^(html|:root)\b/.test(selector)) return null;
      return `${SCOPE} ${selector}`;
    };
    const customProps = (style: CSSStyleDeclaration): string => {
      const out: string[] = [];
      for (let i = 0; i < style.length; i += 1) {
        const name = style[i];
        if (name.startsWith('--')) out.push(`${name}:${style.getPropertyValue(name)}`);
      }
      return out.join(';');
    };
    /** A kept rule, its nested rules flattened (Tailwind's variants nest a media query in the
     *  utility): `&` takes the scoped selector, a nested media query wraps it. */
    const nested = (selector: string, rule: CSSStyleRule | CSSMediaRule): string => {
      let out =
        rule instanceof CSSStyleRule && rule.style.length > 0 ? `${selector}{${rule.style.cssText}}\n` : '';
      for (const child of Array.from(rule.cssRules)) {
        if (child instanceof CSSMediaRule) {
          const inner = nested(selector, child).replace(/\n/g, '');
          if (inner !== '') out += `@media ${child.conditionText}{${inner}}\n`;
        } else if (child instanceof CSSStyleRule) {
          const sub = splitList(child.selectorText)
            .map((part) =>
              part.includes('&') ? part.replace(/&/g, `:is(${selector})`) : `:is(${selector}) ${part}`,
            )
            .join(',');
          out += nested(sub, child);
        } else if ('style' in child) {
          out += `${selector}{${(child as CSSStyleRule).style.cssText}}\n`;
        }
      }
      return out;
    };
    interface Walked {
      global: string;
      scoped: string;
    }
    const wrap = (at: string, inner: string): string =>
      inner === '' ? '' : `${at}{${inner.replace(/\n/g, '')}}\n`;
    const walk = (rules: CSSRuleList): Walked => {
      const out: Walked = { global: '', scoped: '' };
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSStyleRule) {
          const list = splitList(rule.selectorText);
          if (list.every((s) => /^(html|:root|:host)(\[[^\]]*\])*$/.test(s))) {
            const props = customProps(rule.style);
            if (props !== '') out.global += `${rule.selectorText}{${props}}\n`;
            continue;
          }
          const kept = list
            .filter(matches)
            .map(scoped)
            .filter((s): s is string => s !== null);
          if (kept.length > 0) out.scoped += nested(kept.join(','), rule);
        } else if (rule instanceof CSSMediaRule || rule instanceof CSSSupportsRule) {
          const at = `${rule instanceof CSSMediaRule ? '@media' : '@supports'} ${rule.conditionText}`;
          const inner = walk(rule.cssRules);
          out.global += wrap(at, inner.global);
          out.scoped += wrap(at, inner.scoped);
        } else if (rule instanceof CSSLayerBlockRule || rule instanceof CSSContainerRule) {
          const inner = walk(rule.cssRules);
          out.global += inner.global;
          out.scoped += inner.scoped;
        } else if (rule instanceof CSSKeyframesRule || rule instanceof CSSPropertyRule) {
          out.global += `${rule.cssText.replace(/\n/g, ' ')}\n`;
        }
      }
      return out;
    };
    // What the chrome inherits from <body> on the site (the mock's body is its own).
    const bodyStyle = getComputedStyle(document.body);
    // Unitless, as the site sets it: a px value would be inherited as is by smaller text.
    const lineHeight =
      bodyStyle.lineHeight === 'normal'
        ? 'normal'
        : String(parseFloat(bodyStyle.lineHeight) / parseFloat(bodyStyle.fontSize));
    let css = `${SCOPE}{font-family:${bodyStyle.fontFamily};font-size:${bodyStyle.fontSize};line-height:${lineHeight};color:${bodyStyle.color};letter-spacing:${bodyStyle.letterSpacing}}\n`;
    let globalCss = '';
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        const walked = walk(sheet.cssRules);
        globalCss += walked.global;
        css += walked.scoped;
      } catch {
        // A cross-origin sheet (none today) has no readable rules.
      }
    }
    const ISLAND_ATTRS = [
      'component-url',
      'component-export',
      'renderer-url',
      'props',
      'ssr',
      'client',
      'opts',
      'before-hydration-url',
      'await-children',
      'uid',
    ];
    const clean = async (root: HTMLElement): Promise<string> => {
      const copy = root.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('script, template').forEach((el) => el.remove());
      copy
        .querySelectorAll('astro-island')
        .forEach((el) => ISLAND_ATTRS.forEach((a) => el.removeAttribute(a)));
      for (const img of Array.from(copy.querySelectorAll('img'))) {
        const src = img.getAttribute('src');
        // The site's own files, from design/mocks/web/ (a mock opens as file://).
        if (src !== null && src.startsWith('/')) img.setAttribute('src', `../../../web/public${src}`);
        img.removeAttribute('srcset');
        img.setAttribute('loading', 'eager');
      }
      copy.querySelectorAll('a[href]').forEach((a) => a.setAttribute('href', '#'));
      return copy.outerHTML;
    };
    const dataAttrs = (el: HTMLElement): Record<string, string> =>
      Object.fromEntries(
        Array.from(el.attributes)
          .filter((a) => a.name.startsWith('data-'))
          .map((a) => [a.name, a.value]),
      );
    // <html>'s art properties (Base.astro's artStyle), the site's files from design/mocks/web/.
    const artStyle = (document.documentElement.getAttribute('style') ?? '').replace(
      /url\((['"]?)\//g,
      'url($1../../../web/public/',
    );
    const [header, footer] = (await clean(shell)).split(`<!--${mark}-->`);
    return {
      html: { ...dataAttrs(document.documentElement), ...(artStyle === '' ? {} : { style: artStyle }) },
      body: dataAttrs(document.body),
      header,
      footer,
      globalCss,
      css,
    };
  }, PAGE_MARK);
}

/** The CSS of every capture, in first-seen order: pages load different bundles. */
const GLOBAL_RULES = new Set<string>();
const CSS_RULES = new Set<string>();

function addRules(into: Set<string>, css: string): void {
  for (const rule of css.split('\n')) if (rule.trim() !== '') into.add(rule);
}

/** The scoped rules reach the shell and stop at the mock's <main>, which keeps its own CSS. */
function chromeCss(): string {
  return `${[...GLOBAL_RULES].join('\n')}\n@scope (.fs-chrome) to (main) {\n${[...CSS_RULES].join('\n')}\n}\n`;
}

const ART_DIR = path.join(REPO_ROOT, 'web/public/art');

/** Base.astro inlines the page's phone art as a data URL: point it back at its file. */
function unInlineArt(style: string): string {
  const files = new Map(
    readdirSync(ART_DIR)
      .filter((file) => file.endsWith('.webp'))
      .map((file) => [readFileSync(path.join(ART_DIR, file)).toString('base64'), file]),
  );
  return style.replace(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g, (whole, data: string) => {
    const file = files.get(data);
    return file === undefined ? whole : `../../../web/public/art/${file}`;
  });
}

function write(name: string, value: Capture): void {
  mkdirSync(OUT, { recursive: true });
  addRules(GLOBAL_RULES, value.globalCss);
  addRules(CSS_RULES, value.css);
  writeFileSync(path.join(OUT, 'chrome.css'), chromeCss());
  const { body, header, footer } = value;
  const html =
    value.html.style === undefined ? value.html : { ...value.html, style: unInlineArt(value.html.style) };
  writeFileSync(
    path.join(OUT, `${name.replace(/\.html$/, '')}.json`),
    `${JSON.stringify({ html, body, header, footer }, null, 1)}\n`,
  );
}

const TEMPLATES: Record<string, HomeState> = {
  'template-out': {},
  'template-in': { me: 'me-34.json', feed: 'feed-34.json', home: 'home-34.json' },
  // Thandrel in Olympus XXVII: the side nav also draws his guild's door (ws_lib _TEMPLATES_IN).
  'template-guild': { me: 'me-60.json', feed: 'feed-60.json', home: 'home-60.json' },
  'template-new': { me: 'me-new.json' },
  'template-pending': { me: 'pending' },
};

test.describe('site chrome capture', () => {
  test.skip(process.env.CHROME_CAPTURE !== '1', 'a tool, run by hand: CHROME_CAPTURE=1');
  test.skip(({ isMobile }) => isMobile, 'captured at 1440');
  test.use({ viewport: { width: 1440, height: 1000 } });

  /** Each state in a fresh context: a remembered character must never leak into the next. */
  async function each<T>(
    browser: Browser,
    states: [string, T][],
    open: (page: Page, state: T) => Promise<void>,
  ) {
    for (const [name, state] of states) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, baseURL: BASE });
      const page = await context.newPage();
      await open(page, state);
      // The header as a reader sees it after load: the selector island hydrated, as the parity
      // specs wait for it on the build side (support/parity.ts waitForChromeHydrated).
      await waitForChromeHydrated(page);
      // And wired (Header.astro's after-paint script, data-header-wired), so every capture holds the
      // same header attributes whatever the state's timing.
      await page.locator('[data-site-header][data-header-wired]').waitFor({ state: 'attached' });
      write(name, await capture(page));
      await context.close();
    }
  }

  test('templates and home', async ({ browser }) => {
    const home = readParityConfig('home-parity.json').states as (HomeState & { mock: string })[];
    await each(
      browser,
      [...Object.entries(TEMPLATES), ...home.map((s): [string, HomeState] => [s.mock, s])],
      openHome,
    );
  });

  test('best in slot', async ({ browser }) => {
    const states = readParityConfig('bis-parity.json').states.map((s): [string, string] => [s.mock, s.path]);
    await each(browser, states, openBis);
  });

  test('simulator', async ({ browser }) => {
    const states = readParityConfig('sim-parity.json').states.map((s): [string, SimParityState] => [
      s.mock,
      s.id as SimParityState,
    ]);
    await each(browser, states, openSimState);
  });

  test('logs, reports, rankings and ratings', async ({ browser }) => {
    const states = readParityConfig('logs-parity.json').states.map((s): [string, LogsParityState] => [
      s.mock,
      s.id as LogsParityState,
    ]);
    await each(browser, states, openLogsState);
    const rankings = readParityConfig('rankings-parity.json').states.map(
      (s): [string, RankingsParityState] => [s.mock, s.id as RankingsParityState],
    );
    await each(browser, rankings, openRankingsState);
    // parity-pages.spec.ts's ratings state: /ratings signed out.
    await each(browser, [['web-ratings', '/ratings']], (page, pathname: string) =>
      openPagesState(page, pathname, 'out'),
    );
  });

  test('tier list', async ({ browser }) => {
    const states = readParityConfig('tiers-parity.json').states.map((s): [string, TiersParityState] => [
      s.mock,
      s.id as TiersParityState,
    ]);
    await each(browser, states, openTiersState);
  });

  test('guild', async ({ browser }) => {
    // parity-guild.spec.ts's states: guild-parity.json, then the dense tabs guild-dense.json marks `parity`
    // (the side nav lists the guild's own tabs on these pages).
    const dense = readParityConfig('guild-dense.json').states.filter((s) => s.parity === true);
    const states = [...readParityConfig('guild-parity.json').states, ...dense].map((s): [string, string] => [
      s.mock,
      s.id,
    ]);
    await each(browser, states, openGuildState);
  });

  test('account', async ({ browser }) => {
    // parity-account.spec.ts's states (the delete state is the first account under its dialog): the facts the
    // states serve come from the account mocks' render.
    const states: [string, AccountPageState][] = [
      ['web-account', 'account'],
      ['web-account-new', 'account-new'],
      ['web-account-linked', 'account-linked'],
      ['web-account-delete', 'account'],
    ];
    renderAccountMocks(states.map(([mock]) => mock));
    await each(browser, states, openAccountState);
  });

  test('character', async ({ browser }) => {
    const states = readParityConfig('character-parity.json').states as (CharacterState & { mock: string })[];
    await each(
      browser,
      states.map((s): [string, CharacterState] => [s.mock, s]),
      openCharacter,
    );
  });
});
