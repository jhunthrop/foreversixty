import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { guildRow } from './guild-row.fixture';
import GuildCard from './GuildCard.svelte';

function card(level: number): string {
  return render(GuildCard, { props: { guild: guildRow({ level }), level } }).body;
}

describe('GuildCard', () => {
  it('is plain at levels 0 and 1, framed at II and the gilt lead at III', () => {
    expect(card(0)).not.toContain('ui-framed');
    expect(card(1)).not.toContain('ui-framed');
    expect(card(2)).toContain('ui-framed');
    expect(card(2)).not.toContain('ui-lead');
    const lead = card(3);
    expect(lead).toContain('ui-lead');
    expect(lead).not.toContain('ui-frame-corner');
  });

  it('wears its level badge from I to III, none at 0', () => {
    expect(card(0)).not.toContain('guild-card-badge');
    for (const level of [1, 2, 3]) {
      expect(card(level)).toContain(`/art/boost/boost-${level}-large-128.webp`);
      expect(card(level)).toContain(`alt="Level ${['', 'I', 'II', 'III'][level]}"`);
    }
  });

  it('says who supports it from level I', () => {
    expect(card(2)).toContain('Supported by 6 members');
    expect(card(0)).not.toContain('Supported by');
  });

  it('reads its facts in game words with no gold name', () => {
    const body = card(3);
    expect(body).toMatch(/<span[^>]*>84 members<\/span>\s*(<!--[^>]*-->)?<span[^>]*>Semi-hardcore</);
    expect(body).toContain('Loot council');
    expect(body).toMatch(/Wed, (8 to 11 pm|20:00 to 23:00) your time/);
    expect(body).not.toMatch(/text-gold[^"]*">Ember/);
  });

  it('names its faction with the crest, through the shared faction label', () => {
    const body = card(1);
    expect(body).toContain('class="ui-faction-label"');
    expect(body).toContain('data-faction="alliance"');
    expect(body).toMatch(/ui-faction-crest[\s\S]*Alliance/);
  });

  it('names the wanted spec with its note on hover, and no class count', () => {
    const guild = guildRow({
      wanted: [
        { class: 'priest', spec: 'priest-holy', spec_name: 'Holy Priest', note: 'Two for the 40-man' },
      ],
    });
    const body = render(GuildCard, { props: { guild } }).body;
    expect(body).toContain('Holy Priest');
    expect(body).toContain('title="Two for the 40-man"');
    expect(body).not.toMatch(/Wants \d/);
  });

  it('shows the pitch, the reply speed, the progress and the header from level I', () => {
    const guild = guildRow({
      level: 1,
      pitch: 'Fixed three-night week.',
      reply_hours: 30,
      bosses_raid: 'Barrow Deeps',
      bosses_down: 3,
      header_url: 'https://api.test/header.webp',
    });
    const body = render(GuildCard, { props: { guild } }).body;
    expect(body).toContain('Fixed three-night week.');
    expect(body).toContain('Usually replies within 2 days');
    expect(body).toContain('Barrow Deeps 3/10');
    expect(body).toContain('guild-card-header');
    expect(render(GuildCard, { props: { guild: { ...guild, level: 0 }, level: 0 } }).body).not.toContain(
      'guild-card-header',
    );
  });

  it('tags a Featured card in its header and lets a long name wrap', () => {
    const guild = guildRow({ level: 3, name: 'Stoneward Collective of the Long Name' });
    const body = render(GuildCard, { props: { guild, featured: true } }).body;
    expect(body).toContain('guild-card-featured');
    expect(body).toContain('>Featured<');
    expect(body).not.toMatch(/truncate[^"]*">Stoneward/);
  });
});
