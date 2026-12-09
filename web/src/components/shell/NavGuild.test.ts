// web/src/components/shell/NavGuild.test.ts
// The viewer's guild in the side nav: nothing without a session, the member's six pages, the
// officer's Settings, the address's row current, and the guild read from `/v1/me`.
import { JSDOM } from 'jsdom';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { Me } from '../../lib/account/api';
import type { SupportView } from '../../lib/support-api';
import { navGuildOf, type NavGuildView } from '../../lib/shell/nav-guild';
import NavGuild from './NavGuild.svelte';
import NavGuildPages from './NavGuildPages.svelte';
import SupportProgress from '../support/SupportProgress.svelte';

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

const LEVEL_TWO: SupportView = {
  level: 2,
  boosts: 6,
  override: null,
  supporter_role_id: null,
  next: { level: 3, boosts_needed: 4 },
  supporters: [],
  mine: null,
  price_cents: 350,
  currency: 'usd',
  max_boosts: 10,
  levels: [
    { level: 1, boosts: 3 },
    { level: 2, boosts: 5 },
    { level: 3, boosts: 10 },
  ],
  perks: {},
};

function card(props: Record<string, unknown>): Document {
  const base = { href: GUILD, guildName: 'Culture' };
  return new JSDOM(render(SupportProgress, { props: { ...base, ...props } as never }).body).window.document;
}

describe('the nav guild card (book spec 3.1 Nav)', () => {
  it('shows the level, the meter line, the 24 px seal and the Boost button', () => {
    const doc = card({ status: 'ready', view: LEVEL_TWO });
    const box = doc.querySelector('[data-testid="nav-support"]');
    expect(box?.textContent).toContain('Level II');
    expect(doc.querySelector('[data-testid="nav-support-line"]')?.textContent?.trim()).toBe(
      '6 boosts · 4 more for level III',
    );
    const seal = box?.querySelector('img');
    expect(seal?.getAttribute('src')).toBe('/art/boost/boost-2-tiny-48.webp');
    expect(seal?.getAttribute('width')).toBe('24');
    const button = box?.querySelector('a.nav-support-boost');
    expect(button?.textContent?.trim()).toBe('Boost Culture');
    expect(button?.getAttribute('href')).toBe(`${GUILD}#support`);
  });

  it('reserves its final 120 px with a skeleton while the support loads', () => {
    const doc = card({ status: 'loading' });
    const skeleton = doc.querySelector('[data-testid="nav-support-loading"]');
    expect(skeleton).not.toBeNull();
    expect(skeleton?.getAttribute('style')).toContain('height: 120px');
  });

  it('renders nothing on an error or where support is off', () => {
    expect(card({ status: 'error' }).body.innerHTML.trim()).toBe('');
    expect(card({ status: 'ready', view: null }).body.innerHTML.trim()).toBe('');
  });

  it('renders nothing without a guild', () => {
    expect(render(NavGuild, { props: {} }).body).not.toContain('nav-support');
  });
});
