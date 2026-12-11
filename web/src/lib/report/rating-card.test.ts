// web/src/lib/report/rating-card.test.ts
import { describe, expect, it } from 'vitest';
import type { RatingCardPlayer, RatingComponent } from '../rating/types';
import {
  basisColumn,
  basisSentence,
  fightNotRatedLine,
  momentText,
  orderedComponents,
  partDefinition,
  playerRating,
  ratingColour,
  scoreTone,
} from './rating-card';

function part(overrides: Partial<RatingComponent>): RatingComponent {
  return {
    name: 'output',
    score: 80,
    weight: 40,
    basis: 'percentile',
    percentile: 80,
    bracket_n: 40,
    excluded: false,
    reason: '',
    moments: [],
    ...overrides,
  };
}

const PLAYER = {
  player_key: 'k',
  player_name: 'Simfury',
  class: 'Warrior',
  spec: 'Fury',
  role: 'dps',
  overall: 70,
  overall_uncapped: 70,
  overall_capped: false,
  coverage: 1,
  insufficient: false,
  insufficient_reason: '',
  basis: 'percentile',
  components: [part({})],
} satisfies RatingCardPlayer;

describe('rating card', () => {
  it('orders all six parts and fills the missing ones as excluded', () => {
    const parts = orderedComponents(PLAYER);
    expect(parts).toHaveLength(6);
    expect(parts[0].excluded).toBe(false);
    expect(parts.slice(1).every((entry) => entry.excluded)).toBe(true);
  });

  it('drops the part prefix from a definition', () => {
    expect(partDefinition('survival')).toBe('whether you died, and how much avoidable damage you took.');
  });

  it('reads the basis column and sentence', () => {
    expect(basisColumn(part({}))).toBe('Percentile of 40');
    expect(basisColumn(part({ basis: 'absolute' }))).toBe('Absolute');
    expect(basisSentence(PLAYER)).toBe('Compared with other Fury Warriors on this fight (40 logs).');
  });

  it('scores green from 75, names the rating, and times a moment', () => {
    expect(scoreTone(75)).toBe('kill');
    expect(scoreTone(74)).toBe('gold');
    expect(playerRating('Simfury')).toBe('Simfury’s rating');
    expect(momentText({ kind: 'cast', at_ms: 12_000, spell_name: 'Kick' })).toBe('0:12 · Kick');
    expect(momentText({ kind: 'cast' })).toBe('Unnamed');
  });

  it('colours an overall on the parse ladder every raider reads', () => {
    expect(ratingColour(84)).toBe('var(--color-rarity-epic-text)');
    expect(ratingColour(58)).toBe('var(--color-rarity-rare-text)');
    expect(ratingColour(96)).toBe('var(--color-parse-orange)');
  });
});

describe('a fight nobody could be rated on', () => {
  // Report intw7rravd2v: every player of the Old Gloomlurker kill insufficient, Output short
  // of samples and Survival and Mechanics with no table; the Ancient of Decay wipe the same
  // with Output out for the wipe.
  const notRated = (reasons: string[]): RatingCardPlayer => ({
    ...PLAYER,
    overall: 0,
    insufficient: true,
    components: reasons.map((reason, index) =>
      part({
        name: (['output', 'survival', 'mechanics'] as const)[index],
        excluded: true,
        score: null,
        reason,
      }),
    ),
  });
  const kill = notRated(['not_enough_samples', 'no_mechanics_table', 'no_mechanics_table']);
  const wipe = notRated(['wipe', 'no_mechanics_table', 'no_mechanics_table']);

  it('says why in one line, with what a rating needs', () => {
    expect(fightNotRatedLine([kill, kill], 'Old Gloomlurker', 20)).toBe(
      'Not rated: Old Gloomlurker has too few logged kills of each spec at this kill speed (20 needed) and no mechanics table yet.',
    );
    expect(fightNotRatedLine([wipe], 'Ancient of Decay', 20)).toBe(
      'Not rated: a wipe has no output score, and Ancient of Decay has no mechanics table yet.',
    );
  });

  it('says nothing while anyone on the fight is rated', () => {
    expect(fightNotRatedLine([kill, PLAYER], 'Old Gloomlurker', 20)).toBeNull();
    expect(fightNotRatedLine([], 'Old Gloomlurker', 20)).toBeNull();
  });

  it('falls back to a plain line when the reasons are none it knows', () => {
    expect(fightNotRatedLine([notRated(['spec_not_modeled'])], 'Old Gloomlurker', 20)).toBe(
      'Not rated: too little of this fight could be measured.',
    );
  });
});
