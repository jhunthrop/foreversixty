// web/src/components/shell/NavGuild.test.ts
// The viewer's guild in the side nav: nothing without a session, the member's six pages, the
// officer's Settings, the address's row current, and the guild read from `/v1/me`.
import { JSDOM } from 'jsdom';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { Me } from '../../lib/account/api';
import { navGuildOf, type NavGuildView } from '../../lib/shell/nav-guild';
import NavGuild from './NavGuild.svelte';
import NavGuildPages from './NavGuildPages.svelte';

const GUILD = '/guild/us/normal/censored';
const MEMBER: NavGuildView = { id: 7, name: 'Censored', href: GUILD, crestUrl: null, officer: false };
const OFFICER: NavGuildView = { ...MEMBER, officer: true };

function pages(view: NavGuildView, pathname = GUILD, hash = ''): Document {
  const { body } = render(NavGuildPages, { props: { view, pathname, hash } });
  return new JSDOM(body).window.document;
}

const labels = (doc: Document) =>
  [...doc.querySelectorAll('[data-guild-page]')].map((a) => a.textContent?.trim());

function me(can: string[]): Me {
  return {
    user: { id: 1, battletag: 'Owner#1', email: null, role: 'user', anonymize: false },
    characters: [
      {
        key: 'us/normal/frickin',
        region: 'us',
        ruleset: 'normal',
        name: 'Frickin',
        guild: { id: 7, name: 'Censored', verified: true },
      },
    ],
    main_character_key: 'us/normal/frickin',
    guilds: [
      {
        id: 7,
        region: 'us',
        ruleset: 'normal',
        name: 'Censored',
        verified: true,
        verified_count: 1,
        crest_url: '/crest.webp',
        can,
      },
    ],
  } as unknown as Me;
}

describe('NavGuild', () => {
  it('renders nothing with no session', () => {
    expect(render(NavGuild, { props: {} }).body).not.toContain('nav-guild');
    expect(navGuildOf(null, null)).toBeNull();
  });

  it('shows a member five pages without Settings, the guild door (Overview) first', () => {
    const doc = pages(MEMBER);
    expect(doc.querySelector('[data-testid="nav-guild-door"]')?.getAttribute('href')).toBe(GUILD);
    expect(labels(doc)).toEqual(['Raids', 'Roster', 'Applications', 'Loot', 'Readiness']);
    expect(doc.querySelector('[data-guild-page="raids"]')?.getAttribute('href')).toBe(`${GUILD}#raids`);
  });

  it('adds Support before Settings only where the deployment offers support', () => {
    const { body } = render(NavGuildPages, {
      props: { view: OFFICER, pathname: GUILD, hash: '', supportOn: true },
    });
    const doc = new JSDOM(body).window.document;
    expect(labels(doc).slice(-2)).toEqual(['Support', 'Settings']);
    expect(doc.querySelector('[data-guild-page="support"]')?.getAttribute('href')).toBe(`${GUILD}#support`);
    expect(labels(pages(OFFICER))).not.toContain('Support');
  });

  it("opens the sub-pages only on the guild's own pages", () => {
    expect(labels(pages(MEMBER, '/'))).toEqual([]);
    expect(labels(pages(MEMBER, '/guild/us/normal/censoredx'))).toEqual([]);
    expect(pages(MEMBER, '/').querySelector('[data-testid="nav-guild-door"]')).not.toBeNull();
    expect(labels(pages(MEMBER, `${GUILD}/raids/7`))).toContain('Raids');
  });

  it('shows an officer Settings', () => {
    expect(labels(pages(OFFICER)).at(-1)).toBe('Settings');
  });

  const current = (doc: Document) =>
    [...doc.querySelectorAll('[aria-current="page"]')].map((a) => a.textContent?.trim());

  it('marks the row the current hash names, and only that one', () => {
    expect(current(pages(MEMBER, GUILD, '#loot'))).toEqual(['Loot']);
    expect(current(pages(MEMBER, GUILD, ''))).toEqual(['Censored']);
  });

  it("marks Raids on a raid's own page and Support on a return from Checkout", () => {
    expect(current(pages(MEMBER, `${GUILD}/raids/7`, ''))).toEqual(['Raids']);
    const { body } = render(NavGuildPages, {
      props: { view: MEMBER, pathname: GUILD, hash: '#support?thanks=1', supportOn: true },
    });
    expect(current(new JSDOM(body).window.document)).toEqual(['Support']);
  });

  it('marks Applications on its own route', () => {
    expect(current(pages(OFFICER, `${GUILD}/applications`, ''))).toEqual(['Applications']);
  });

  it("reads the current character's guild, its crest and the officer capability", () => {
    expect(navGuildOf(me([]), null)).toEqual({ ...MEMBER, crestUrl: '/crest.webp' });
    expect(navGuildOf(me(['settings']), null)?.officer).toBe(true);
  });
});
