// web/src/lib/tiers/hero-fill.test.ts
// @vitest-environment jsdom
// Painting a server-rendered SpecHero and its phone line from one HeroView (book spec 3.5).
import { describe, expect, it } from 'vitest';
import { fillHero, showHeroMessage } from './hero-fill';
import { heroView } from './hero-view';

const VIEW = heroView({
  spec: { classSlug: 'warrior', specSlug: 'fury', name: 'Fury Warrior' },
  rank: 2,
  of: 20,
  faction: 'horde',
  dps: 1053.1,
  leader: { spec: { classSlug: 'druid', specSlug: 'feral', name: 'Feral Druid' }, dps: 1100.4 },
  above: { spec: { classSlug: 'druid', specSlug: 'feral', name: 'Feral Druid' }, rank: 1, dps: 1100.4 },
  tiers: [
    { letter: 'S', minDps: 1080 },
    { letter: 'A', minDps: 1000 },
  ],
});

function hero(): HTMLElement {
  const root = document.createElement('div');
  root.innerHTML = `
    <div data-hero-state="loading">
      <span data-hero-field="crest"><img /></span>
      <h2 data-hero-field="name"></h2>
      <span data-hero-field="plate"></span><span data-hero-field="standing"></span>
      <span data-hero-faction="alliance"></span><span data-hero-faction="horde" hidden></span>
      <dt data-hero-field="unit"></dt><dd data-hero-field="value"></dd>
      <dd data-hero-field="gap"></dd><span data-hero-field="leader"></span>
      <img data-hero-field="leader-crest" />
      <p data-hero-field="boundary" hidden></p><p data-hero-field="message"></p>
      <span data-hero-field="gap-dps"></span>
      <ol>
        <li data-hero-nb="above"><span data-hero-field="nb-rank"></span><span data-hero-field="nb-crest"><img /></span>
          <span data-hero-field="nb-name"></span><span data-hero-field="nb-value"></span><span data-hero-field="nb-delta"></span></li>
        <li data-hero-nb="below"><span data-hero-field="nb-name"></span></li>
      </ol>
      <a data-hero-field="bis" href="/bis"></a><a data-hero-field="guide" href="/guides"></a>
    </div>
    <a data-hero-state="loading" data-hero-field="bis" href="/bis"><span data-hero-field="phone"></span></a>`;
  return root;
}

const field = (root: HTMLElement, name: string) =>
  root.querySelector<HTMLElement>(`[data-hero-field="${name}"]`)!;

describe('fillHero', () => {
  it('paints the card and the phone line from the view', () => {
    const root = hero();
    fillHero(root, VIEW, { bis: '/bis/warrior/fury/60', guide: '/guides/warrior/fury' });
    expect(field(root, 'name').textContent).toBe('Fury Warrior');
    expect(field(root, 'name').style.color).toBe('var(--color-class-warrior)');
    expect(field(root, 'plate').dataset.tier).toBe('A');
    expect(field(root, 'standing').textContent).toBe('#2 of 20');
    expect(field(root, 'gap').title).toBe('47.3 DPS');
    expect(field(root, 'boundary').hidden).toBe(false);
    expect(field(root, 'phone').textContent).toBe('#2 · 1,053.1 DPS · −4.3%');
    expect(field(root, 'crest').querySelector('img')!.getAttribute('src')).toBe(
      '/icons/hd/specs/warrior-fury.webp',
    );
    expect(field(root, 'leader-crest').getAttribute('src')).toBe('/icons/hd/specs/druid-feral.webp');
    expect(field(root, 'gap-dps').textContent).toBe('47.3 DPS');
    const above = root.querySelector<HTMLElement>('[data-hero-nb="above"]')!;
    expect(above.hidden).toBe(false);
    expect(above.querySelector('[data-hero-field="nb-name"]')!.textContent).toBe('Feral Druid');
    expect(above.querySelector('[data-hero-field="nb-delta"]')!.textContent).toBe('+47.3 DPS');
    expect(root.querySelector<HTMLElement>('[data-hero-nb="below"]')!.hidden).toBe(true);
    expect(root.querySelector<HTMLElement>('[data-hero-faction="horde"]')!.hidden).toBe(false);
    expect(root.querySelector<HTMLElement>('[data-hero-faction="alliance"]')!.hidden).toBe(true);
    const links = [...root.querySelectorAll('[data-hero-field="bis"]')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/bis/warrior/fury/60', '/bis/warrior/fury/60']);
    for (const node of root.querySelectorAll<HTMLElement>('[data-hero-state]')) {
      expect(node.dataset.heroState).toBe('spec');
    }
  });

  it('shows a heading and one line with no spec to show', () => {
    const root = hero();
    showHeroMessage(root, 'Your spec', 'No character chosen.');
    expect(field(root, 'name').textContent).toBe('Your spec');
    expect(field(root, 'message').textContent).toBe('No character chosen.');
    expect(root.querySelector<HTMLElement>('[data-hero-state]')!.dataset.heroState).toBe('message');
  });
});
