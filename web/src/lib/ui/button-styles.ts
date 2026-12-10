// web/src/lib/ui/button-styles.ts
// Button class strings shared by more than one component, so a design-system control is spelled
// out in exactly one place.

/**
 * Logs build review, fix round 1 (2026-10-04): a Secondary button carried no hover state at
 * all, so the 120ms hover transition lives on the shared token rather than on one caller: a
 * hover-variant class always outranks a caller's own plain `border-*`/`text-*` class in CSS,
 * regardless of which comes first in the concatenated string, so every caller's own colours
 * are untouched outside `:hover`.
 */
const SECONDARY_BUTTON_HOVER =
  'transition-colors duration-[120ms] hover:border-gold-hover hover:text-gold-hover';

/**
 * Launch pricing spec 4, Disabled: a disabled or aria-disabled _FIXED button reads as off at
 * 50 % with a not-allowed cursor (global.css `.control-fixed`). A busy one keeps its own look.
 */
const FIXED_BUTTON_DISABLED = 'control-fixed';

/**
 * The secondary button (docs/design-system.md: 15 px 600, sentence case, the control radius),
 * 44px tall on every breakpoint, where the 44px hit target is a fixed requirement. Callers add
 * the border and text colour they want, and their own horizontal padding.
 */
export const SECONDARY_BUTTON_FIXED = `rounded-field inline-flex h-11 items-center border button-label ${SECONDARY_BUTTON_HOVER} ${FIXED_BUTTON_DISABLED}`;
