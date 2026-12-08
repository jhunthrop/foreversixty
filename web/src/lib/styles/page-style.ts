// web/src/lib/styles/page-style.ts
// A static page that renders every published style's regions (the guide, survival playstyles spec
// section 11): an inline head script sets `html[data-style]` from the URL, then the guest's stored
// choice, before first paint, and CSS hides the regions of the other styles, so nothing flashes.
// With no script the default style shows (the regions of the others stay hidden).
import { CONTROL_BAR_EVENT, checkRadio, type ControlBarChange } from '../ui/control-bar';
import { STYLE_PARAM, guestStyleKey } from './playstyle';
import { storeGuestStyle } from './choice';

/** The attribute a region carries: the style it belongs to. */
export const STYLE_REGION_ATTR = 'data-style-only';

export interface PageStyles {
  spec: string;
  /** The default style's id. */
  fallback: string;
  /** Every style the page renders (the default first). */
  ids: readonly string[];
}

/** The head script: picks the style before paint, the URL's first, then the stored one. */
export function styleHeadScript({ spec, fallback, ids }: PageStyles): string {
  const config = JSON.stringify({ k: guestStyleKey(spec), d: fallback, ids, p: STYLE_PARAM });
  return (
    `(function(c){var q=new URLSearchParams(location.search).get(c.p),s=null;` +
    `try{s=localStorage.getItem(c.k)}catch(e){}` +
    `var v=c.ids.indexOf(q)>=0?q:c.ids.indexOf(s)>=0?s:c.d;` +
    `document.documentElement.setAttribute('data-style',v)})(${config.replace(/</g, '\\u003c')});`
  );
}

/** The CSS that shows each region only under its own style; the default shows with no attribute. */
export function styleRegionCss({ fallback, ids }: PageStyles): string {
  return ids
    .map((id) =>
      id === fallback
        ? `html[data-style]:not([data-style='${id}']) [${STYLE_REGION_ATTR}='${id}']{display:none}`
        : `html:not([data-style='${id}']) [${STYLE_REGION_ATTR}='${id}']{display:none}`,
    )
    .join('\n');
}

/** Wires the page's Playstyle group: checks the radio the head script chose, and on a press shows
 *  the style, stores it and updates the phone bar's line ("Survival Hunter · Weave"). */
export function mountPageStyle(
  page: PageStyles & { summary: string; labels: Readonly<Record<string, string>> },
  doc: Document = document,
  onChoose: (id: string) => void = (id) => storeGuestStyle(page.spec, id),
): { show: (id: string) => void } {
  const root = doc.documentElement;
  const group = doc.querySelector<HTMLElement>(`[role="radiogroup"][data-param="${STYLE_PARAM}"]`);
  const bar = group?.closest<HTMLElement>('[data-control-bar]');
  const line = bar?.querySelector<HTMLElement>('[data-control-bar-toggle] > span');
  const show = (id: string): void => {
    root.setAttribute('data-style', id);
    const radio = group?.querySelector<HTMLElement>(`[role="radio"][data-value="${id}"]`);
    if (radio) checkRadio(radio);
    if (line)
      line.textContent = id === page.fallback ? page.summary : `${page.summary} · ${page.labels[id] ?? id}`;
  };
  const current = root.getAttribute('data-style');
  if (current !== null && page.ids.includes(current)) show(current);
  doc.addEventListener(CONTROL_BAR_EVENT, (event) => {
    const change = (event as CustomEvent<ControlBarChange>).detail;
    if (change.param !== STYLE_PARAM || !page.ids.includes(change.value)) return;
    show(change.value);
    onChoose(change.value);
  });
  return { show: (id: string) => (page.ids.includes(id) ? show(id) : undefined) };
}
