// web/src/lib/scroll-fade.ts
// A horizontally scrolling strip's edge-fade affordance (polish spec 5.3): the wrapper above the
// scroller carries data-fade-start / data-fade-end while tabs are clipped on that side, and the
// wrapper's own CSS draws the 24px fade. Measured against the first and last child, not the scroll
// width, so trailing padding never keeps the end fade on (the same rule SimTabs.astro follows).

const EPSILON_PX = 1;

/** The children that show: a hidden one (display none, a zero box) is no edge. */
function shownChildren(scroller: HTMLElement): Element[] {
  return [...scroller.children].filter((child) => child.getBoundingClientRect().width > 0);
}

export function updateScrollFade(scroller: HTMLElement): void {
  const wrapper = scroller.parentElement;
  const shown = shownChildren(scroller);
  const first = shown[0];
  const last = shown.at(-1);
  if (wrapper === null || first === undefined || last === undefined) return;
  const edge = scroller.getBoundingClientRect();
  wrapper.toggleAttribute('data-fade-start', first.getBoundingClientRect().left < edge.left - EPSILON_PX);
  wrapper.toggleAttribute('data-fade-end', last.getBoundingClientRect().right > edge.right + EPSILON_PX);
}

/**
 * Scrolls `scroller` along its own axis just far enough to show `tab`, and nothing else: unlike
 * scrollIntoView, the page never moves, so a strip below the fold does not pull the page down to
 * it on load.
 */
export function revealInStrip(scroller: HTMLElement, tab: HTMLElement): void {
  const edge = scroller.getBoundingClientRect();
  const box = tab.getBoundingClientRect();
  if (box.left < edge.left) scroller.scrollLeft -= edge.left - box.left;
  else if (box.right > edge.right) scroller.scrollLeft += box.right - edge.right;
}

/** The class a sideways-scrolled table carries while it is scrolled off its start: its sticky
 *  first column shows its edge shadow then (book spec 3.9). */
export const SCROLLED_CLASS = 'is-scrolled';

/** Svelte action for a table that scrolls inside its panel: keeps `is-scrolled` current, and marks
 *  `data-scroll-ready` once it listens. */
export function scrolledEdge(scroller: HTMLElement, on = true): { destroy: () => void } {
  if (!on) return { destroy: () => undefined };
  const update = (): void => {
    scroller.classList.toggle(SCROLLED_CLASS, scroller.scrollLeft > EPSILON_PX);
  };
  scroller.addEventListener('scroll', update, { passive: true });
  update();
  scroller.dataset.scrollReady = 'true';
  return { destroy: () => scroller.removeEventListener('scroll', update) };
}

/** Svelte action for the scroller: keeps the wrapper's fade attributes current. */
export function scrollFade(scroller: HTMLElement): { destroy: () => void } {
  const update = (): void => updateScrollFade(scroller);
  scroller.addEventListener('scroll', update, { passive: true });
  // Fonts and icons landing after mount resize the tabs without a scroll or window resize.
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
  observer?.observe(scroller);
  for (const child of scroller.children) observer?.observe(child);
  // A tab added after mount (the guild's Support or Settings once its role loads) neither resizes
  // the scroller nor scrolls it: watch the list itself, and observe each newcomer too.
  const children = new MutationObserver((records) => {
    for (const record of records)
      for (const node of record.addedNodes) if (node instanceof Element) observer?.observe(node);
    update();
  });
  children.observe(scroller, { childList: true });
  update();
  return {
    destroy: () => {
      scroller.removeEventListener('scroll', update);
      observer?.disconnect();
      children.disconnect();
    },
  };
}
