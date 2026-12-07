// web/src/lib/shell/config.ts
// The left-nav shell's shared names (plan 2026-12-06-left-nav-shell.md): the side nav's id,
// which the phone bar's Menu button controls, and the attribute that marks the phone sheet open.

export const SHELL_NAV_ID = 'site-nav';
/** The page column beside the nav (Base.astro); inert while the phone sheet is open. */
export const SHELL_PAGE_ID = 'site-page';
/** Set on <html> while the phone menu sheet is open (styles/shell.css keys off it). */
export const NAV_OPEN_ATTRIBUTE = 'data-nav-open';
/** The phone bar shows under this width; from it the nav is the side column or the rail. */
export const PHONE_QUERY = '(max-width: 1023px)';
/** Set on <html> while the phone's search sheet is open under the top bar (styles/shell.css). */
export const SEARCH_OPEN_ATTRIBUTE = 'data-search-open';
