// web/src/lib/ui/button.ts
// The button recipes (dark ledger spec 11): primary the oxblood enamel, secondary the gilt bronze,
// both with a cream label (their materials are ui/button.css .ui-enamel and .ui-gilt-bronze), ghost
// the quiet gold text link, danger blackened iron; 3 px radius, 600 15 sentence case, 40 px or
// 32 px. A caller composes
// `${BUTTON_PRIMARY} ${BUTTON_MD}`, or takes `button('primary', 'md')`. Disabled keeps its focus
// (aria-disabled) and reads in the disabled ink; a busy button keeps its look and width
// (aria-busy="true"; the caller swaps the glyph for ui/Spinner).

const BASE =
  // ui-hit: the 44 px touch hit area on a coarse pointer (ui/button.css).
  'ui-hit rounded-[3px] inline-flex items-center justify-center gap-2 border px-[18px] button-label whitespace-nowrap ' +
  'transition-[background-color,border-color,color] duration-[120ms] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ' +
  'disabled:cursor-not-allowed aria-disabled:cursor-not-allowed ' +
  // A pressed toggle (the current choice of a set) takes the gilt edge, 2 px with its ring; keyboard focus stays the gold ring outside it.
  'aria-pressed:border-gilt aria-pressed:ring-1 aria-pressed:ring-gilt';

// Hover applies only where a pointer can hover, so a tap never leaves a stuck hover look. Each
// hover class is written out whole, `[@media(hover:hover)_and_(pointer:fine)]:hover:<utility>`:
// Tailwind finds classes by scanning source text, so a class joined from pieces in a template
// string is never emitted.

export const BUTTON_PRIMARY =
  `${BASE} ui-enamel text-primary-text ` +
  '[@media(hover:hover)_and_(pointer:fine)]:hover:text-white ' +
  'disabled:not-aria-busy:text-muted aria-disabled:not-aria-busy:text-muted';

export const BUTTON_SECONDARY =
  `${BASE} ui-gilt-bronze text-primary-text ` +
  '[@media(hover:hover)_and_(pointer:fine)]:hover:text-white ' +
  'disabled:not-aria-busy:text-disabled-text aria-disabled:not-aria-busy:text-disabled-text';

export const BUTTON_GHOST =
  `${BASE} text-gold border-transparent bg-transparent px-[10px] ` +
  '[@media(hover:hover)_and_(pointer:fine)]:hover:text-gold-hover active:text-gold-hover ' +
  'disabled:not-aria-busy:text-disabled-text aria-disabled:not-aria-busy:text-disabled-text';

/** A destructive confirm (dark ledger mock 04a): blackened iron with an ember label
 *  (ui/button.css .ui-iron), never the enamel; hover warms the rim and the ember. */
export const BUTTON_DANGER =
  `${BASE} ui-iron text-(--btn-ember) ` +
  '[@media(hover:hover)_and_(pointer:fine)]:hover:text-(--btn-ember-hover) ' +
  'disabled:not-aria-busy:text-disabled-text aria-disabled:not-aria-busy:text-disabled-text';

/** 40 px everywhere (spec 3.7). */
export const BUTTON_MD = 'h-10';

/** 32 px from 1024 with a fine pointer (dark ledger spec 11); 40 px below, a finger's size. */
export const BUTTON_SM = 'h-10 lg:[@media(pointer:fine)]:h-8 lg:[@media(pointer:fine)]:px-[14px]';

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
