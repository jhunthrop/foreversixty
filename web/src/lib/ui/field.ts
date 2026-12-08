// web/src/lib/ui/field.ts
// The text field's classes (web layout spec 2026-11-05 §3A.2): ui/Field.svelte and the static
// lookup form (CharacterSearch.astro, whose input carries the typeahead's combobox attributes)
// draw the one field.

/** The input itself (book spec 3.8): a trough, 3 px radius, 15/20 body ink, muted placeholder;
 *  hover warms the edge, disabled dims the ink. */
export const FIELD_CONTROL =
  'rounded-[3px] bg-trough shadow-trough text-text placeholder:text-muted scheme-dark w-full border px-3 text-[15px] leading-5 ' +
  'hover:border-gilt/35 disabled:text-disabled-text disabled:bg-black/12';
/** The focus ring. */
export const FIELD_FOCUS =
  'focus-visible:outline-focus focus-visible:outline-2 focus-visible:outline-offset-2';
/** The one-line height: 44 px on a phone, 40 from 768. */
export const FIELD_HEIGHT = 'h-11 md:h-10';
/** The edge: the panel ink, or the wipe colour when invalid. */
export function fieldEdge(invalid: boolean): string {
  return invalid ? 'border-wipe' : 'border-panel-ink';
}
/** The label over it: 12 px caps, muted. */
export const FIELD_LABEL = 'text-label text-muted font-semibold';
