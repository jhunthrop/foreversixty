// web/src/lib/tiers/tier-row-view.test.ts
import { describe, expect, it } from 'vitest';
import { dpsInput, healerInput, tankInput } from './tier-test-support';
import { rankRole } from './tier-list';
import { barFraction, rankRowProps, tierCsvRow } from './tier-row-view';

const dps = rankRole(
  [
    dpsInput('hunter', 'survival', 'Survival', 950.2),
    dpsInput('warrior', 'arms', 'Arms', 942.2),
    { ...dpsInput('mage', 'fire', 'Fire', 800), simHref: '/sim?code=x&run=1' },
  ],
  'dps',
);
const tanks = rankRole(
  [
    tankInput('warrior', 'protection', 'Protection', {
      dtps: 245,
      effective_health: 40000,
      tps: 1633,
      health: 7484,
    }),
    tankInput('paladin', 'protection', 'Protection', {
      dtps: 300,
      effective_health: 49794,
      tps: 1200,
      health: 9171,
    }),
  ],
  'tank',
);

describe('tierCsvRow', () => {
  it('writes plain figures and an ASCII gap, the leader at 0.0%', () => {
    expect(tierCsvRow(dps[0]!)).toEqual({
      classSlug: 'hunter',
      rank: '1',
      spec: 'Survival Hunter',
      value: '950.2',
      gap: '0.0%',
    });
    expect(tierCsvRow(dps[1]!).gap).toBe('-0.8%');
  });

  it('writes a tank gap as more damage taken, whole', () => {
    expect(tierCsvRow(tanks[1]!)).toMatchObject({ value: '300', gap: '+22%' });
  });

  it('adds the move since the previous build: the places on a phone, places and change wide', () => {
    const move = { key: 'warrior/arms', rankChange: -1, metricChange: -12.34 };
    const props = rankRowProps(dps[1]!, dps, { move, since: 'Since build 1.60.1.71309 went live, 7 Dec' });
    const phone = props.figures.find((f) => f.testid === 'tier-move-phone');
    const wide = props.figures.find((f) => f.testid === 'tier-move');
    expect(phone).toMatchObject({ value: '▼1', phoneOnly: true, color: 'var(--color-wipe)' });
    expect(wide).toMatchObject({
      value: '▼1 −12.3',
      wideOnly: true,
      label: 'Since build 1.60.1.71309 went live, 7 Dec',
      title: 'Down 1 place, −12.3 DPS',
    });
    // A phone reads the move, then vs #1; the wide figure comes last.
    expect(props.figures.map((f) => f.testid)).toEqual([
      'tier-number',
      'tier-move-phone',
      'tier-gap-phone',
      'tier-move',
    ]);
    expect(rankRowProps(dps[1]!, dps).figures.some((f) => f.testid === 'tier-move')).toBe(false);
  });

  it('ties DPS specs level to the tenth like healers: a shared rank, one wording, no places moved', () => {
    const level = rankRole(
      [
        dpsInput('rogue', 'assassination', 'Assassination', 936.1),
        dpsInput('rogue', 'subtlety', 'Subtlety', 936.1),
      ],
      'dps',
    );
    const swapped = { move: { key: 'rogue/subtlety', rankChange: 1, metricChange: 10.1 }, since: 'Since' };
    const second = rankRowProps(level[1]!, level, swapped);
    expect(rankRowProps(level[0]!, level).note?.text).toBe('≈ tie with Subtlety Rogue');
    expect([rankRowProps(level[0]!, level).rank, second.rank]).toEqual(['=1', '=1']);
    expect(second.figures.find((f) => f.testid === 'tier-move')?.value).toBe('+10.1');
    expect(rankRowProps(dps[0]!, dps).note).toBeUndefined();
  });

  it('colours a held tank taking more damage as worse news, the same figure on every width', () => {
    const move = { move: { key: 'k', rankChange: 0, metricChange: 6 }, since: 'Since' };
    const figures = rankRowProps(tanks[0]!, tanks, move).figures;
    for (const testid of ['tier-move', 'tier-move-phone']) {
      expect(figures.find((f) => f.testid === testid)).toMatchObject({
        value: '+6',
        color: 'var(--color-wipe)',
      });
    }
  });

  it('carries the spec crest slug on the row props', () => {
    expect(rankRowProps(dps[1]!, dps).specSlug).toBe('arms');
  });
});

describe('rankRowProps', () => {
  it('names a row by its full spec name, keys it, and makes the name its one link, to BiS', () => {
    const arms = rankRowProps(dps[1]!, dps);
    expect(arms).toMatchObject({
      rank: '2',
      name: 'Arms Warrior',
      href: '/bis/warrior/arms/60',
      key: 'warrior/arms',
      testid: 'tier-row-warrior-arms',
      gap: { text: '−0.8%', label: 'Gap to the top', leader: false },
    });
    expect('sub' in arms || 'links' in arms || 'tie' in arms).toBe(false);
    // The column head names the unit.
    expect(arms.figures).toEqual([
      { value: '942.2', label: 'Damage per second', testid: 'tier-number' },
      // Below 768 the gap column goes: the vs #1 rides under the figure.
      { value: '−0.8%', label: 'Gap to the top', bare: true, phoneOnly: true, testid: 'tier-gap-phone' },
    ]);
  });

  it("links a DPS row's figure to the ranking sim run behind it, keeping the name on BiS", () => {
    const fire = rankRowProps(dps[2]!, dps);
    expect(fire.href).toBe('/bis/mage/fire/60');
    expect(fire.figures[0]).toEqual({
      value: '800.0',
      label: 'Damage per second',
      testid: 'tier-number',
      href: '/sim?code=x&run=1',
      title: 'Open in the sim: Fire Mage',
      ariaLabel: '800.0 DPS, open Fire Mage in the sim',
    });
    // No sim run behind a tank's number: its figure is plain text.
    expect(rankRowProps(tanks[0]!, tanks).figures[0]!.href).toBeUndefined();
  });

  it("reads the leader's gap as best, a tank list's as lowest: the column reads against it", () => {
    expect(rankRowProps(dps[0]!, dps).gap).toMatchObject({ text: 'best', leader: true });
    expect(rankRowProps(tanks[0]!, tanks).gap).toMatchObject({ text: 'lowest', leader: true });
  });

  it("marks a tank's best of each column, with the reason in a title", () => {
    const [warrior, paladin] = tanks.map((row) => rankRowProps(row, tanks));
    expect(warrior!.name).toBe('Protection Warrior');
    expect(warrior!.figures.map((f) => [f.value, f.best === true])).toEqual([
      ['245', true],
      ['7,484', false],
      ['1,633', true],
      ['lowest', false],
    ]);
    expect(warrior!.figures[0]!.bestTitle).toBe('Best of the 2 tanks');
    // Health is the maximum health, never effective health (which folds in the damage taken).
    expect(paladin!.figures[1]).toMatchObject({ value: '9,171', label: 'Health', best: true });
    expect(paladin!.gap).toMatchObject({
      text: '+22% taken',
      title: 'Takes 22% more damage a second than Protection Warrior',
    });
    // The phone keeps the vs #1 under the figures.
    expect(paladin!.figures[3]).toMatchObject({ value: '+22% taken', phoneOnly: true });
  });

  it('leaves Health out of a tank row until the band publishes it', () => {
    const old = rankRole(
      [tankInput('warrior', 'protection', 'Protection', { dtps: 245, effective_health: 40000, tps: 1633 })],
      'tank',
    );
    expect(rankRowProps(old[0]!, old).figures.map((f) => f.testid)).toEqual([
      'tier-number',
      'tier-threat',
      'tier-gap-phone',
    ]);
  });
});

describe('a tied healer', () => {
  it('names its partner on the line under the name, so the shared rank explains itself', () => {
    const bounds = (hps: number) => [
      { scale: 1.5, hps, hps_error: 1 },
      { scale: 1.65, hps, hps_error: 1 },
    ];
    const healers = rankRole(
      [
        healerInput('druid', 'restoration', 'Restoration', 700, 1, bounds(700)),
        healerInput('priest', 'holy', 'Holy', 600, 1, bounds(600)),
        healerInput('shaman', 'restoration', 'Restoration', 599.5, 1, bounds(599.5)),
      ],
      'healer',
    );
    const holy = rankRowProps(healers[1]!, healers);
    expect(holy.rank).toBe('=2');
    expect(holy.note).toMatchObject({ text: '≈ tie with Restoration Shaman' });
    expect(rankRowProps(healers[0]!, healers).note).toBeUndefined();
  });
});

describe('barFraction', () => {
  it("sizes a tank's bar to the least damage taken over its own, from zero", () => {
    expect(rankRowProps(tanks[1]!, tanks).fraction).toBeCloseTo(245 / 300, 10);
    expect(rankRowProps(tanks[0]!, tanks).fraction).toBe(1);
  });

  it('starts the bar at 90% of the lowest spec and fills it at the top', () => {
    const rows = [
      { fraction: 1, role: 'dps' as const },
      { fraction: 0.9, role: 'dps' as const },
      { fraction: 0.8, role: 'dps' as const },
    ];
    expect(barFraction(rows[0]!, rows)).toBe(1);
    expect(barFraction(rows[2]!, rows)).toBeCloseTo((0.8 - 0.72) / 0.28);
    expect(barFraction(rows[1]!, rows)).toBeGreaterThan(barFraction(rows[2]!, rows));
  });
});
