// web/src/components/report/rating-unrated.test.ts
// A fight nobody could be rated on (info-density r6 MUST 1, wow-player r6 MUST 1, AI-slop r6
// MUST 2): the Rating tab shows the pull's standings under its one line, and the Summary rail
// shows each spec's logged kills, never a "Not rated" panel or the words "has parses". The page
// hands both its own settled fetch, so a static render reaches the state.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { ReportRatingsFetch } from '../../lib/rating/report-ratings.svelte';
import type { RatingCardPlayer, ReportRatings } from '../../lib/rating/types';
import type { RosterRow } from '../../lib/report/types';
import { SOURCE_FRIENDLIES } from '../../lib/report/url';
import RatingPanel from './RatingPanel.svelte';
import RatingTab from './RatingTab.svelte';

const unratedPlayer = (name: string, spec: string, cls: string): RatingCardPlayer =>
  ({
    player_key: name,
    player_name: `${name}-Realm`,
    class: cls,
    spec,
    role: 'dps',
    overall: 0,
    overall_uncapped: 0,
    overall_capped: false,
    coverage: 0.3,
    insufficient: true,
    insufficient_reason: 'not enough logs to score output',
    basis: 'absolute',
    components: [{ name: 'output', excluded: true, reason: 'not_enough_samples', moments: [] }],
  }) as unknown as RatingCardPlayer;

const DATA: ReportRatings = {
  fight_index: 20,
  kill: true,
  kill_time_band: 'typical',
  model_version: 'test',
  min_sample: 20,
  players: [unratedPlayer('Enna', 'Enhancement', 'Shaman'), unratedPlayer('Fira', 'Fire', 'Mage')],
};
const READY: ReportRatingsFetch = { data: DATA, status: 'ready', error: '', load: () => {} };

const ROSTER = [
  { guid: 'P-1', name: 'Enna-Realm', class: 'Shaman', spec: 'Enhancement', role: 'dps', dps: 1000, hps: 0 },
  { guid: 'P-2', name: 'Enno-Realm', class: 'Shaman', spec: 'Enhancement', role: 'dps', dps: 1400, hps: 0 },
  { guid: 'P-3', name: 'Fira-Realm', class: 'Mage', spec: 'Fire', role: 'dps', dps: 1200, hps: 0 },
];
const SAMPLES = [
  { spec: 'Enhancement', class: 'Shaman', ranked: 5, parsed: false },
  { spec: 'Fire', class: 'Mage', ranked: 34, parsed: true },
];

describe('the Rating tab on a fight nobody is rated on', () => {
  const { body } = render(RatingTab, {
    props: {
      reportId: 'intw7rravd2v',
      fightIndex: 20,
      boss: 'Old Gloomlurker',
      roster: ROSTER,
      source: SOURCE_FRIENDLIES,
      onSelectPlayer: () => {},
      standingsRoster: ROSTER as unknown as RosterRow[],
      samples: SAMPLES,
      fetcher: READY,
    },
  });

  it('says why in one line and is titled for the table under it', () => {
    expect(body).toContain('data-testid="rating-tab-not-rated"');
    expect(body).toContain('Rank in this pull');
    expect(body).not.toContain('data-testid="rating-insufficient"');
  });

  it('lists every player with the rank in the role, the rate, the gap to the spec and the kills logged', () => {
    expect(body).toContain('data-testid="rating-standings"');
    for (const guid of ['P-1', 'P-2', 'P-3']) expect(body).toContain(`data-testid="rating-standing-${guid}"`);
    expect(body).toContain('1 of 3');
    expect(body).toContain('+17%');
    expect(body).toContain('−17%');
    expect(body).toContain('5 of 20 kills');
    expect(body).toContain('34 kills');
    expect(body).not.toContain('has parses');
  });
});

describe('the Summary rail on a fight nobody is rated on', () => {
  const props = {
    reportId: 'intw7rravd2v',
    fightIndex: 20,
    boss: 'Old Gloomlurker',
    roster: ROSTER,
    tabHref: '?tab=rating',
    fetcher: READY,
  };

  it('shows each spec\'s logged kills as counts, never "has parses" or a Not rated headline', () => {
    const { body } = render(RatingPanel, { props: { ...props, samples: SAMPLES } });
    expect(body).toContain('Kills logged');
    expect(body).toContain('5 of 20 kills');
    expect(body).toContain('34 kills');
    expect(body).not.toContain('has parses');
    expect(body).not.toContain('Not rated');
  });

  it('draws no panel at all with no kill counts to show (a wipe)', () => {
    const { body } = render(RatingPanel, { props: { ...props, samples: [] } });
    expect(body).not.toContain('data-testid="rating-panel"');
  });
});
