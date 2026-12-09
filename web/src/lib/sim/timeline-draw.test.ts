// web/src/lib/sim/timeline-draw.test.ts
// The timeline strip's resource line (dark ledger mock 05-charts): a step line like the plot's,
// never a ramp between two samples the engine did not report.
import { describe, expect, it } from 'vitest';
import { brushLine } from './timeline-draw';

const model = { startMs: 0, endMs: 1000 };

describe('brushLine', () => {
  it('holds each value until the next sample and runs to the strip’s end', () => {
    const line = {
      key: 'rage',
      label: 'Rage',
      cap: 100,
      peak: 50,
      points: [
        [0, 0],
        [500, 50],
      ] as [number, number][],
    };
    // 44 px strip, 8 px inset: 0 rage at y 36, 50 rage at y 22.
    expect(brushLine(line, model, 200, 44)).toBe('M0.0,36.0H100.0V22.0H200.0');
  });

  it('draws nothing without a line or a fight', () => {
    expect(brushLine(null, model, 200, 44)).toBe('');
    const line = { key: 'rage', label: 'Rage', cap: 100, peak: 0, points: [] as [number, number][] };
    expect(brushLine(line, model, 200, 44)).toBe('');
    expect(brushLine({ ...line, points: [[0, 1]] }, { startMs: 0, endMs: 0 }, 200, 44)).toBe('');
  });
});
