// @vitest-environment jsdom
// web/src/lib/ui/bar-popover.test.ts
import { afterEach, describe, expect, it } from 'vitest';
import { SHELL_PAGE_ID } from '../shell/config';
import { BAR_POPOVER_INSET_PX, barPopoverBox, setPageInert } from './bar-popover';

describe('barPopoverBox', () => {
  it('puts the right edge on the anchor for end', () => {
    expect(barPopoverBox({ left: 1300, right: 1340 }, 1440, 400, 'end')).toEqual({ left: 940, width: 400 });
  });

  it('puts the left edge on the anchor for start', () => {
    expect(barPopoverBox({ left: 900, right: 1000 }, 1440, 360, 'start')).toEqual({ left: 900, width: 360 });
  });

  it('keeps the panel inside the window', () => {
    expect(barPopoverBox({ left: 1300, right: 1420 }, 1440, 360, 'start')).toEqual({
      left: 1440 - BAR_POPOVER_INSET_PX - 360,
      width: 360,
    });
    expect(barPopoverBox({ left: 0, right: 40 }, 1440, 400, 'end').left).toBe(BAR_POPOVER_INSET_PX);
  });

  it('narrows to the window less the insets', () => {
    expect(barPopoverBox({ left: 300, right: 340 }, 360, 400, 'end')).toEqual({
      left: BAR_POPOVER_INSET_PX,
      width: 360 - 2 * BAR_POPOVER_INSET_PX,
    });
  });
});

describe('setPageInert', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.body.style.overflow = '';
  });

  it('makes all of the page column but the bar inert and stops the scroll, then undoes it', () => {
    document.body.innerHTML = `<div id="${SHELL_PAGE_ID}"><header data-top-bar></header><main></main></div>`;
    setPageInert(true);
    expect(document.querySelector('header')?.hasAttribute('inert')).toBe(false);
    expect(document.querySelector('main')?.hasAttribute('inert')).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    setPageInert(false);
    expect(document.querySelector('main')?.hasAttribute('inert')).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });
});
