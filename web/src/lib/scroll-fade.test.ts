// web/src/lib/scroll-fade.test.ts
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { revealInStrip, scrollFade, scrolledEdge, updateScrollFade } from './scroll-fade';

function rect(left: number, right: number): DOMRect {
  return {
    left,
    right,
    top: 0,
    bottom: 0,
    width: right - left,
    height: 0,
    x: left,
    y: 0,
    toJSON: () => ({}),
  };
}

function strip(edge: [number, number], first: [number, number], last: [number, number]): HTMLElement {
  const wrapper = document.createElement('div');
  const scroller = document.createElement('div');
  const a = document.createElement('button');
  const b = document.createElement('button');
  scroller.append(a, b);
  wrapper.append(scroller);
  scroller.getBoundingClientRect = () => rect(...edge);
  a.getBoundingClientRect = () => rect(...first);
  b.getBoundingClientRect = () => rect(...last);
  return scroller;
}

describe('updateScrollFade', () => {
  it('marks only the clipped end', () => {
    const scroller = strip([0, 100], [0, 50], [50, 140]);
    updateScrollFade(scroller);
    expect(scroller.parentElement?.hasAttribute('data-fade-end')).toBe(true);
    expect(scroller.parentElement?.hasAttribute('data-fade-start')).toBe(false);
  });

  it('marks the start once scrolled, and nothing when every tab fits', () => {
    const scrolled = strip([0, 100], [-30, 40], [40, 100]);
    updateScrollFade(scrolled);
    expect(scrolled.parentElement?.hasAttribute('data-fade-start')).toBe(true);
    expect(scrolled.parentElement?.hasAttribute('data-fade-end')).toBe(false);

    const fits = strip([0, 100], [0, 50], [50, 100]);
    updateScrollFade(fits);
    expect(fits.parentElement?.hasAttribute('data-fade-start')).toBe(false);
    expect(fits.parentElement?.hasAttribute('data-fade-end')).toBe(false);
  });

  // The report's strip ends in the wide-screen More, hidden below 1760 (a zero box): the end
  // fade reads the last tab that shows, or a phone's clipped strip had no cue at all.
  it('measures the end against the last child that shows', () => {
    const scroller = strip([0, 100], [0, 50], [50, 140]);
    const hidden = document.createElement('button');
    hidden.getBoundingClientRect = () => rect(0, 0);
    scroller.append(hidden);
    updateScrollFade(scroller);
    expect(scroller.parentElement?.hasAttribute('data-fade-end')).toBe(true);
  });
});

describe('revealInStrip', () => {
  const tabAt = (edge: [number, number], tab: [number, number], scrollLeft = 0) => {
    const scroller = strip(edge, tab, tab);
    scroller.scrollLeft = scrollLeft;
    const target = scroller.lastElementChild as HTMLElement;
    target.scrollIntoView = () => {
      throw new Error('scrollIntoView moves the page; the strip scrolls itself');
    };
    revealInStrip(scroller, target);
    return scroller.scrollLeft;
  };

  it('scrolls the strip right by what the tab overhangs its end', () => {
    expect(tabAt([0, 100], [80, 140])).toBe(40);
  });

  it('scrolls the strip left by what the tab overhangs its start', () => {
    expect(tabAt([0, 100], [-30, 40], 50)).toBe(20);
  });

  it('leaves a tab that is already in the strip where it is', () => {
    expect(tabAt([0, 100], [10, 60], 5)).toBe(5);
  });
});

describe('scrollFade', () => {
  it('turns the end fade on when a tab arrives after mount (the guild tabs gain Support late)', async () => {
    const scroller = strip([0, 360], [0, 100], [100, 200]);
    const action = scrollFade(scroller);
    const wrapper = scroller.parentElement!;
    expect(wrapper.hasAttribute('data-fade-end')).toBe(false);
    const late = document.createElement('button');
    late.getBoundingClientRect = () => rect(300, 420);
    scroller.append(late);
    await Promise.resolve();
    expect(wrapper.hasAttribute('data-fade-end')).toBe(true);
    action.destroy();
  });
});

describe('scrolledEdge (book spec 3.9)', () => {
  it('marks a table scrolled off its start, and ready once it listens', () => {
    const table = document.createElement('div');
    const action = scrolledEdge(table);
    expect(table.dataset.scrollReady).toBe('true');
    expect(table.classList.contains('is-scrolled')).toBe(false);
    table.scrollLeft = 200;
    table.dispatchEvent(new Event('scroll'));
    expect(table.classList.contains('is-scrolled')).toBe(true);
    action.destroy();
  });

  it('does nothing on a table that is not wide', () => {
    const table = document.createElement('div');
    scrolledEdge(table, false);
    expect(table.dataset.scrollReady).toBeUndefined();
  });
});
