// web/src/lib/ui/button.ts
// The button recipes (book spec 2026-12-08 3.7): primary the oxblood fill with its dark edge and
// a cream label, secondary the gilt edge on a dark wash with a gold label, ghost the gold text
// link, danger the wipe outline; 3 px radius, 600 15 sentence case. A caller composes
// `${BUTTON_PRIMARY} ${BUTTON_MD}`, or takes `button('primary', 'md')`. Disabled keeps its focus
// (aria-disabled) and reads in the disabled ink; a busy button keeps its look and width
// (aria-busy="true"; the caller swaps the glyph for ui/Spinner).

const BASE =
  'rounded-[3px] inline-flex items-center justify-center gap-2 border px-[18px] button-label whitespace-nowrap ' +
  'transition-[background-color,border-color,color] duration-[120ms] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ' +
  'disabled:cursor-not-allowed aria-disabled:cursor-not-allowed ' +
  // A pressed toggle (the current choice of a set) takes the selected state's accent edge, 2 px with
  // its ring; keyboard focus stays the gold ring outside it.
  'aria-pressed:border-selected-mark aria-pressed:ring-1 aria-pressed:ring-selected-mark';

// Hover applies only where a pointer can hover, so a tap never leaves a stuck hover look. Each
// hover class is written out whole, `[@media(hover:hover)_and_(pointer:fine)]:hover:<utility>`:
// Tailwind finds classes by scanning source text, so a class joined from pieces in a template
// string is never emitted.

export const BUTTON_PRIMARY =
  `${BASE} border-primary-edge text-primary-text bg-primary shadow-[inset_0_1px_0_rgb(255_255_255/.14),0_1px_2px_rgb(0_0_0/.5)] ` +
  '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-primary-hover [@media(hover:hover)_and_(pointer:fine)]:hover:text-white ' +
  'active:bg-primary-pressed active:shadow-[inset_0_1px_2px_rgb(0_0_0/.5)] ' +
  'disabled:not-aria-busy:bg-primary/35 disabled:not-aria-busy:text-muted aria-disabled:not-aria-busy:bg-primary/35 aria-disabled:not-aria-busy:text-muted';

export const BUTTON_SECONDARY =
  `${BASE} border-secondary-edge text-gold bg-secondary shadow-[inset_0_1px_0_rgb(255_226_180/.16)] ` +
  '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-secondary-hover [@media(hover:hover)_and_(pointer:fine)]:hover:text-gold-hover ' +
  'active:bg-pressed ' +
  'disabled:not-aria-busy:text-disabled-text disabled:not-aria-busy:border-gilt/20 aria-disabled:not-aria-busy:text-disabled-text aria-disabled:not-aria-busy:border-gilt/20';

export const BUTTON_GHOST =
  `${BASE} text-gold border-transparent bg-transparent px-[10px] ` +
  '[@media(hover:hover)_and_(pointer:fine)]:hover:text-gold-hover active:text-gold-hover ' +
  'disabled:not-aria-busy:text-disabled-text aria-disabled:not-aria-busy:text-disabled-text';

/** A destructive confirm (premium spec 2026-11-08 section 3A): wipe ink and a 40 % wipe hairline,
 *  never filled; hover takes the full wipe border. */
export const BUTTON_DANGER =
  `${BASE} text-wipe border-wipe/40 bg-transparent ` +
  '[@media(hover:hover)_and_(pointer:fine)]:hover:border-wipe active:bg-pressed ' +
  'disabled:not-aria-busy:text-disabled-text aria-disabled:not-aria-busy:text-disabled-text';

/** 40 px everywhere (spec 3.7). */
export const BUTTON_MD = 'h-10';

/** 36 px from 1024 with a fine pointer; 40 px below. */
export const BUTTON_SM = 'h-10 lg:[@media(pointer:fine)]:h-9';

export type ButtonTone = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'sm';

const TONES: Readonly<Record<ButtonTone, string>> = {
  primary: BUTTON_PRIMARY,
  secondary: BUTTON_SECONDARY,
  ghost: BUTTON_GHOST,
  danger: BUTTON_DANGER,
};

const SIZES: Readonly<Record<ButtonSize, string>> = { md: BUTTON_MD, sm: BUTTON_SM };

/** One button class string: `button('danger', 'md')`. */
export function button(tone: ButtonTone, size: ButtonSize = 'md'): string {
  return `${TONES[tone]} ${SIZES[size]}`;
}
