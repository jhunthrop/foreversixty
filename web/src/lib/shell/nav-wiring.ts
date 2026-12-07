// web/src/lib/shell/nav-wiring.ts
// The top bar's lookup behaviour (spec 2026-12-07-top-bar.md 4.2, 7, 8.2): the lookup form and its
// two-group typeahead, the phone's Search button that opens the lookup as a sheet under the bar,
// and the "/" key. The bar is complete markup without it (the form submits to /characters), so
// TopBar.astro loads this module after first paint.
import { isTypingTarget, wireLookupForm } from '../character-search-dom';
import { PHONE_QUERY, SEARCH_OPEN_ATTRIBUTE } from './config';

/** Marks the bar once its lookup is wired; specs wait for it, the way they wait for the tooltip host. */
export const NAV_WIRED_ATTRIBUTE = 'data-header-wired';

/** Opens or closes the phone's search sheet; opening focuses the field. */
export function setSearchSheet(bar: HTMLElement, open: boolean): void {
  const button = bar.querySelector<HTMLButtonElement>('[data-search-open]');
  const input = bar.querySelector<HTMLInputElement>('form[data-character-search] input[name="name"]');
  document.documentElement.toggleAttribute(SEARCH_OPEN_ATTRIBUTE, open);
  button?.setAttribute('aria-expanded', String(open));
  if (open) input?.focus();
  else button?.focus();
}

function wireSearchSheet(bar: HTMLElement): void {
  const isOpen = (): boolean => document.documentElement.hasAttribute(SEARCH_OPEN_ATTRIBUTE);
  bar.querySelector('[data-search-open]')?.addEventListener('click', () => setSearchSheet(bar, !isOpen()));
  bar.querySelector('[data-search-close]')?.addEventListener('click', () => setSearchSheet(bar, false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) setSearchSheet(bar, false);
  });
  window.matchMedia(PHONE_QUERY).addEventListener('change', (event) => {
    if (!event.matches) document.documentElement.removeAttribute(SEARCH_OPEN_ATTRIBUTE);
  });
}

export function wireNav(): void {
  const bar = document.querySelector<HTMLElement>('[data-top-bar]');
  if (bar === null) return;
  for (const form of bar.querySelectorAll<HTMLFormElement>('form[data-character-search]'))
    wireLookupForm(form);
  const input = bar.querySelector<HTMLInputElement>('form[data-character-search] input[name="name"]');
  wireSearchSheet(bar);
  // "/" outside a text field focuses the home page's own box where there is one, else the bar's
  // (opening the phone's search sheet first below 1024).
  document.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
    if (isTypingTarget(event.target)) return;
    event.preventDefault();
    const primary = document.querySelector<HTMLInputElement>(
      'form[data-character-search-primary] input[name="name"]',
    );
    if (primary !== null && primary.offsetParent !== null) {
      primary.focus();
      return;
    }
    if (window.matchMedia(PHONE_QUERY).matches) setSearchSheet(bar, true);
    else input?.focus();
  });
  bar.setAttribute(NAV_WIRED_ATTRIBUTE, '');
}
