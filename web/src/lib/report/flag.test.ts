// web/src/lib/report/flag.test.ts
import { describe, expect, it } from 'vitest';
import { FLAG_REASON_OTHER, flagReason, flaggedLine } from './flag';

describe('flaggedLine', () => {
  it('says why in plain words, never the flag code', () => {
    expect(flaggedLine('tampered')).toBe(
      'No parses or ratings: the saved fights did not match the raw log the companion sent. Pulls, deaths, damage and healing still read straight from the log.',
    );
    expect(flaggedLine('metrics_mismatch')).toContain('a pull’s totals did not match its log');
    expect(flaggedLine('metrics_mismatch')).not.toContain('metrics_mismatch');
  });

  it('reads an unknown flag as the general reason', () => {
    expect(flagReason('something_new')).toBe(FLAG_REASON_OTHER);
    expect(flaggedLine('something_new')).not.toContain('something_new');
  });
});
