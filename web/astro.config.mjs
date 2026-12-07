// web/astro.config.mjs
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';
import { createReadStream, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import links from './src/data/links.json';
import { assertLinksAreReal } from './src/lib/links';
import { LOCAL_GUILD_SHELL_PATH } from './src/lib/report/shell-paths';
import { isNoindexPath } from './src/lib/noindex-paths.mjs';
import { isSelfCanonical } from './src/lib/sitemap-canonical.mjs';
import { shipDist } from './scripts/inline-code.mjs';
import { DUCKDB_WASM_VERSION, RUNTIME_MODULES, stagingDir } from './scripts/duckdb-runtime.mjs';

// The two DuckDB engine modules are over Cloudflare's static-asset limit, so they are not
// in public/ and `astro dev` has nothing to serve them with: in production src/worker.ts
// answers /duckdb-runtime/<version>/<file> out of the LOGS bucket. This serves the same
// two paths straight off the staging directory scripts/sync-duckdb.mjs fills, so the
// Queries view works in `npm run dev`. `astro preview` cannot be extended this way -- it
// strips user Vite plugins -- so the Playwright suite stubs the same route instead
// (tests/e2e/support/duckdb-runtime.ts).
const duckdbRuntime = {
  name: 'duckdb-runtime',
  hooks: {
    'astro:server:setup': ({ server }) => {
      server.middlewares.use((request, response, next) => {
        const pathname = (request.url ?? '').split('?')[0];
        const file = RUNTIME_MODULES.find(
          (name) => pathname === `/duckdb-runtime/${DUCKDB_WASM_VERSION}/${name}`,
        );
        if (file === undefined) {
          next();
          return;
        }
        response.setHeader('content-type', 'application/wasm');
        createReadStream(join(stagingDir, file)).pipe(response);
      });
    },
  },
};

// The local walkthrough stack (tools/dev-stack) has no Worker to serve the guild shell for a
// real guild's URL, so under FS_LOCAL_GUILD_SHELL=1 (set only by scripts/dev-local-api.mjs)
// every /guild/<anything> request is rewritten, server side, to the one prerendered shell
// path. The browser's address bar keeps the real URL, which is what the shell parses, as it
// does behind the Worker in production. Off by default, so no build or other dev run changes.
const localGuildShell = {
  name: 'local-guild-shell',
  hooks: {
    'astro:server:setup': ({ server }) => {
      if (process.env.FS_LOCAL_GUILD_SHELL !== '1') return;
      server.middlewares.use((request, _response, next) => {
        const url = request.url ?? '';
        const [pathname, query] = url.split('?');
        if (pathname.startsWith('/guild/') && pathname !== `/guild/${LOCAL_GUILD_SHELL_PATH}`) {
          request.url = `/guild/${LOCAL_GUILD_SHELL_PATH}${query === undefined ? '' : `?${query}`}`;
        }
        next();
      });
    },
  },
};

// A `client:idle-after-load` directive alongside Astro's built-in `client:idle` (see
// src/directives/idle-after-load.ts for why): it defers a component's fetch and hydration
// until after the window `load` event, then idle, instead of idle alone. Registered as its
// own directive rather than replacing `client:idle` everywhere, so only the components that
// were actually racing the home page's own paint (day-3 home-lcp lane report) opt in.
const idleAfterLoadDirective = {
  name: 'idle-after-load-directive',
  hooks: {
    'astro:config:setup': ({ addClientDirective }) => {
      addClientDirective({
        name: 'idle-after-load',
        entrypoint: './src/directives/idle-after-load.ts',
      });
    },
  },
};

// A `client:after-paint` directive (src/directives/after-paint.ts): hydrates once the first
// contentful paint has happened. The guild page opts in so its server-rendered lede is the
// largest contentful paint on every run.
const afterPaintDirective = {
  name: 'after-paint-directive',
  hooks: {
    'astro:config:setup': ({ addClientDirective }) => {
      addClientDirective({ name: 'after-paint', entrypoint: './src/directives/after-paint.ts' });
    },
  },
};

// Inline scripts and our own template comments are emitted verbatim, so their
// developer notes shipped on every page. Once the pages are written, this minifies each inline
// script and drops our `<!-- -->` comments (scripts/inline-code.mjs), leaving the
// comments in source; postbuild's check-no-dev-comments.mjs fails the build if any remain.
const shipMinified = {
  name: 'ship-minified',
  hooks: {
    'astro:build:done': ({ dir, logger }) => {
      const saved = shipDist(fileURLToPath(dir));
      logger.info(`inline code minified, ${saved} bytes saved across the built pages`);
    },
  },
};

const webRoot = fileURLToPath(new URL('.', import.meta.url));
// Astro's default outDir; the sitemap filter reads each built page's canonical out of it.
const distDir = join(webRoot, 'dist');
const contractFixtures = fileURLToPath(new URL('../docs/contracts/fixtures', import.meta.url));
// The words the site and both apps share (apps/shared/copy/shared.json, lib/copy/shared.ts).
const sharedCopy = fileURLToPath(new URL('../apps/shared/copy', import.meta.url));
// Guild support's numbers and perks (data/support.json), read by the API, bot and addon too.
const supportData = fileURLToPath(new URL('../data/support.json', import.meta.url));

// CF_PAGES is set only inside a Cloudflare Pages build, so local and CI builds keep working
// against the placeholder community links while a deploy fails fast and names the file.
const placeholderGuard = {
  name: 'placeholder-guard',
  hooks: {
    'astro:config:setup': () => {
      if (process.env.CF_PAGES) assertLinksAreReal(links);
    },
  },
};

// Reads `updated: YYYY-MM-DD` out of the content collections without loading Astro's
// content layer, which is not available inside the config. Path → date, for the sitemap.
const contentLastmod = (() => {
  const root = fileURLToPath(new URL('./src/content', import.meta.url));
  const routeOf = { pages: '' };
  const byPath = new Map();
  let newest = '';
  const record = (routePath, fileContents) => {
    const match = fileContents.match(/^updated:\s*'?(\d{4}-\d{2}-\d{2})/m);
    if (!match) return;
    byPath.set(routePath, match[1]);
    if (match[1] > newest) newest = match[1];
  };
  for (const [dir, prefix] of Object.entries(routeOf)) {
    for (const file of readdirSync(join(root, dir))) {
      if (!file.endsWith('.md')) continue;
      record(`${prefix}/${file.slice(0, -3)}`, readFileSync(join(root, dir, file), 'utf8'));
    }
  }
  // guides/ is one directory per class (src/content/guides/<class>/{index,<spec>}.md):
  // index.md is the class landing page at /guides/<class>, every other file is a spec guide
  // at /guides/<class>/<spec>.
  for (const classSlug of readdirSync(join(root, 'guides'), { withFileTypes: true })) {
    if (!classSlug.isDirectory()) continue;
    for (const file of readdirSync(join(root, 'guides', classSlug.name))) {
      if (!file.endsWith('.md')) continue;
      const stem = file.slice(0, -3);
      const routePath = stem === 'index' ? `/guides/${classSlug.name}` : `/guides/${classSlug.name}/${stem}`;
      record(routePath, readFileSync(join(root, 'guides', classSlug.name, file), 'utf8'));
    }
  }
  for (const file of readdirSync(join(root, 'changelog'))) {
    const match = readFileSync(join(root, 'changelog', file), 'utf8').match(
      /^updated:\s*'?(\d{4}-\d{2}-\d{2})/m,
    );
    if (match && match[1] > newest) newest = match[1];
  }
  byPath.set('/', newest);
  byPath.set('/changelog', newest);
  return (url) => byPath.get(new URL(url).pathname.replace(/\/$/, '') || '/');
})();

export default defineConfig({
  site: 'https://foreversixty.gg',
  trailingSlash: 'never',
  // Inlined on purpose. Tried 2026-11-13 ('auto', the shared ~165 KB stylesheet as a cached file):
  // the HTML fell by 30 to 40 KB compressed per page, but the render-blocking request doubled a
  // first visit's LCP on a throttled phone (Lighthouse, devtools throttling: about 1.0 s to 2.1 s
  // on home, tiers, a BiS page and a guide). First visits are most of the traffic, so it stays.
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [
    svelte(),
    // /b-unavailable is the 503 fallback src/worker.ts serves when the API cannot answer a
    // /b/:id request, and /report-shell is the shell the Worker clones for every report id.
    // Both are plumbing rather than destinations, so they stay out of the sitemap; the
    // report pages people actually link to are /reports/<id>, which cannot be enumerated
    // at build time. /reports, the signed-in "Your reports" list, has nothing to index either.
    // /app/auth is the phone apps' sign-in handoff, plumbing too.
    // /guild-shell is the guild pages' shell (the Worker serves it for /guild/<...>). The personal
    // and flow pages (src/lib/noindex-paths.mjs) carry noindex and stay out too.
    sitemap({
      filter: (page) =>
        !isNoindexPath(new URL(page).pathname) &&
        !page.endsWith('/b-unavailable') &&
        !page.endsWith('/report-shell') &&
        !page.endsWith('/guild-shell') &&
        !page.endsWith('/design-sheet') &&
        // The character page's shell: it only answers with a name after /character/.
        !page.endsWith('/character') &&
        !page.endsWith('/character/') &&
        !page.endsWith('/app/auth') &&
        !page.includes('/admin/') &&
        // An alias canonical to another page (/60/pre-raid while it is the /60 list) stays out:
        // the sitemap names only URLs the pages themselves ask to be indexed.
        isSelfCanonical(distDir, page) &&
        // The creator program's own pages; the public /creators page stays.
        !/\/creators\/(apply|onboarding|stats)\/?$/.test(page),
      // lastmod comes from each content file's `updated` field, so a page's sitemap entry
      // moves only when its facts do; pages without a content file carry no lastmod.
      serialize: (item) => {
        const lastmod = contentLastmod(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    idleAfterLoadDirective,
    afterPaintDirective,
    placeholderGuard,
    duckdbRuntime,
    localGuildShell,
    shipMinified,
  ],
  vite: {
    plugins: [tailwindcss()],
    // The Forever Score's labels and tier colours are the addon's, read from the contract
    // fixture both sides pin (docs/contracts/fixtures/score-labels.json, lib/score/). A build
    // bundles it like any import; `astro dev` serves it to the browser only from an allowed
    // directory, and Vite's default allows nothing above web/. The shared copy catalog and
    // data/support.json likewise.
    server: { fs: { allow: [webRoot, contractFixtures, sharedCopy, supportData] } },
  },
});
