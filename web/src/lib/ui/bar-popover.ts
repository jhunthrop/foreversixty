// web/src/lib/ui/bar-popover.ts
// ui/BarPopover's placement and its phone sheet's inert page (spec 2026-12-07-top-bar.md section
// 5), pure where it can be: the panel's left edge and width from the anchor's box, the window's
// width and the panel's own width, kept 8 px inside the window.
import { SHELL_PAGE_ID } from '../shell/config';

export type BarAlign = 'start' | 'end';

/** The panel stays this far inside the window's edges. */
export const BAR_POPOVER_INSET_PX = 8;

export interface BarPopoverBox {
  left: number;
  width: number;
}

/** `end`: the panel's right edge on the anchor's right edge; `start`: its left on the anchor's left. */
export function barPopoverBox(
  anchor: Pick<DOMRect, 'left' | 'right'>,
  viewportWidth: number,
  wanted: number,
  align: BarAlign,
): BarPopoverBox {
  const width = Math.max(0, Math.min(wanted, viewportWidth - 2 * BAR_POPOVER_INSET_PX));
  const ideal = align === 'end' ? anchor.right - width : anchor.left;
  const left = Math.min(Math.max(ideal, BAR_POPOVER_INSET_PX), viewportWidth - BAR_POPOVER_INSET_PX - width);
  return { left, width };
}

/** The top bar's element: everything in the page column but it goes inert under a phone sheet. */
export const TOP_BAR_SELECTOR = '[data-top-bar]';

/** Makes the page column behind a phone sheet inert (all but the bar) and stops its scroll. */
export function setPageInert(inert: boolean, doc: Document = document): void {
  const page = doc.getElementById(SHELL_PAGE_ID);
  if (page === null) return;
  for (const child of Array.from(page.children)) {
    if (child.matches(TOP_BAR_SELECTOR)) continue;
    child.toggleAttribute('inert', inert);
  }
  doc.body.style.overflow = inert ? 'hidden' : '';
}
