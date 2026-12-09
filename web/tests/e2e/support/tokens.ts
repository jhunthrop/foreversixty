// web/tests/e2e/support/tokens.ts
// The site's colour tokens as the page resolves them (design/tokens -> styles/tokens.css, re-set by
// the shell and the modes sheet), so a spec compares a painted colour with the token it should be
// instead of restating a hex the next material change moves.
import type { Page } from '@playwright/test';

/** `var(<prop>)` resolved to the computed `rgb()`/`rgba()` string a painted colour reads as. */
export function tokenColour(page: Page, prop: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement('i');
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const colour = getComputedStyle(probe).color;
    probe.remove();
    return colour;
  }, prop);
}
