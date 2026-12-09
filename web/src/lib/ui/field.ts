// web/src/lib/ui/field.ts
// The text field's classes (web layout spec 2026-11-05 §3A.2): ui/Field.svelte and the static
// lookup form (CharacterSearch.astro, whose input carries the typeahead's combobox attributes)
// draw the one field.

/** The input itself (dark ledger mock 03, the inset field): ui/field.css `.ui-input` draws the
 *  well, its rim, hover, focus, invalid and disabled; this adds the 15/20 body ink, the muted
 *  placeholder and the padding. */
export const FIELD_CONTROL =
  'ui-input text-text placeholder:text-muted scheme-dark w-full px-3 text-[15px] leading-5 ' +
  'disabled:text-disabled-text';
/** The focus ring: `.ui-input` draws the gilt rim and the gold ring outside a canvas gap. */
export const FIELD_FOCUS = 'focus-visible:outline-none';
/** The one-line height: 44 px on a phone, 40 from 768. */
export const FIELD_HEIGHT = 'h-11 md:h-10';
/** The edge: `.ui-input`'s umber rim, or the ember rim when invalid (aria-invalid draws it too). */
export function fieldEdge(invalid: boolean): string {
  return invalid ? 'border-wipe' : '';
}
/** The label over it (mock 03 "Webhook URL"): 14 px semibold in the body ink. */
export const FIELD_LABEL = 'text-[14px] leading-5 text-text font-semibold';
