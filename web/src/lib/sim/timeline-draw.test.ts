// web/src/lib/sim/timeline-draw.test.ts
// The timeline strip's resource line (dark ledger mock 05-charts): a step line like the plot's,
// never a ramp between two samples the engine did not report.
import { describe, expect, it } from 'vitest';
import { axisTimes, brushLine, plotMarkup } from './timeline-draw';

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

describe('axisTimes', () => {
  const view = (endMs: number) => ({ window: { startMs: 0, endMs }, width: 1000, closeUp: false });

  it('labels a full fight every 15 s', () => {
    expect(axisTimes(view(60_000)).slice(0, 3)).toEqual([0, 15_000, 30_000]);
  });

  it('labels a fight shorter than two steps every 5 s, so the axis is never bare', () => {
    expect(axisTimes(view(12_000))).toEqual([0, 5000, 10_000]);
  });
});

describe('the plot axis', () => {
  it('keeps the last time of a short fight, read back from its line at the plot end', () => {
    const view = { window: { startMs: 0, endMs: 5200 }, width: 200, closeUp: false };
    const markup = plotMarkup({ executeAtMs: null }, [], 100, new Map(), view);
    expect(markup).toMatch(/text-anchor="end"[^>]*>0:05</);
  });
});
