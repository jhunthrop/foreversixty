import { describe, expect, it } from 'vitest';
import {
  coachModelReview,
  coachNotReviewable,
  coachPreparing,
  coachRulesReview,
  coachTeaser,
} from '../../test-support/coach-fixtures';
import { rowLineFor } from './row-line';

describe('rowLineFor', () => {
  it('a full review: Fix first lead and the finding title with its spell', () => {
    expect(rowLineFor(coachModelReview())).toEqual({
      lead: 'Fix first · ',
      title: 'Bloodthirst: 9 casts lost',
      spellId: 23881,
    });
  });
  it('a teaser answer (an older API) reads as the full line, with no upgrade link', () => {
    expect(rowLineFor(coachTeaser())).toEqual({
      lead: 'Fix first · ',
      title: 'Bloodthirst: 9 casts lost',
      spellId: 23881,
    });
  });
  it('no Fix first but Then items', () => {
    const base = coachRulesReview();
    const answer = { ...base, review: { ...base.review, fixFirst: null } };
    expect(rowLineFor(answer)?.lead).toBe("1 thing to fix · Open your coach's review");
  });
  it('nothing at all is the clean line', () => {
    const base = coachRulesReview();
    const answer = { ...base, review: { ...base.review, fixFirst: null, thenFix: [] } };
    expect(rowLineFor(answer)?.lead).toBe('Nothing to fix on this pull that the log can show.');
  });
  it('a teaser with a count and no first title reads the count line', () => {
    expect(rowLineFor(coachTeaser({ fix_first: null }))).toEqual({
      lead: "3 things to fix · Open your coach's review",
      title: '',
      spellId: null,
    });
  });
  it('a teaser with no findings shows the no-findings line, not nothing', () => {
    expect(rowLineFor(coachTeaser({ finding_count: 0, fix_first: null }))?.lead).toBe(
      'Nothing to fix on this pull that the log can show.',
    );
  });
  it('preparing names the spec from the answer, else the roster fallback', () => {
    expect(rowLineFor(coachPreparing(), 'Warrior')?.lead).toBe(
      'Top Warrior logs for this boss are still loading.',
    );
    expect(rowLineFor({ ...coachPreparing(), spec: 'Fury' }, 'Warrior')?.lead).toBe(
      'Top Fury logs for this boss are still loading.',
    );
  });
  it('null and not reviewable render nothing', () => {
    expect(rowLineFor(null)).toBeNull();
    expect(rowLineFor(coachNotReviewable())).toBeNull();
  });
});
