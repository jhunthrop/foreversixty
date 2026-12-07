// web/src/lib/shell/nav-wiring.ts
// The side nav's behaviour: its character lookup and the "/" key. The nav is complete markup
// without it (the doors are links), so SideNav.astro loads this module after first paint.
import { isTypingTarget, wireLookupForm } from '../character-search-dom';
import { OPEN_NAV_EVENT, PHONE_QUERY } from './config';

/** Marks the nav once its lookup is wired; specs wait for it, the way they wait for the tooltip host. */
export const NAV_WIRED_ATTRIBUTE = 'data-header-wired';

export function wireNav(): void {
  const nav = document.querySelector<HTMLElement>('[data-site-nav]');
  if (nav === null) return;
  for (const form of nav.querySelectorAll<HTMLFormElement>('form[data-character-search]'))
    wireLookupForm(form);
  const input = nav.querySelector<HTMLInputElement>('form[data-character-search] input[name="name"]');
  // "/" outside a text field focuses the home page's own box where there is one, else the
  // nav's (opening the phone sheet first below 1024).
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
    if (window.matchMedia(PHONE_QUERY).matches) window.dispatchEvent(new Event(OPEN_NAV_EVENT));
    input?.focus();
  });
  nav.setAttribute(NAV_WIRED_ATTRIBUTE, '');
}
