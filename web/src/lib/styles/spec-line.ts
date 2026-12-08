// web/src/lib/styles/spec-line.ts
// The style a talent split names, and the spec line that carries it ("Survival Hunter · Weave",
// survival playstyles spec 4.5 and 4.6). Plain words after the spec, never a Tag.
import { FACT_SEPARATOR } from '../ui/primitives';
import { SPECS, type Spec, type SpecStyle } from '../sim/specs';
import { detectStyle, specStyles, styleOf } from './playstyle';

export interface BuildStyle {
  spec: Spec;
  style: SpecStyle;
}

/** The spec a split leans toward and the switched-on style its detect rule names, if any. */
export function buildStyle(
  classSlug: string,
  split: readonly number[],
  level: number,
  specs: readonly Spec[] = SPECS,
): BuildStyle | undefined {
  const leading = split.reduce((best, count, index) => (count > (split[best] ?? 0) ? index : best), 0);
  const spec = specs.find((row) => row.class_slug === classSlug && row.tree_index === leading);
  if (spec === undefined) return undefined;
  const styles = specStyles(spec);
  const style = styleOf(styles, detectStyle(styles, split, spec.tree_index, level));
  return style === undefined ? undefined : { spec, style };
}

/** "Survival Hunter · Weave", or the spec alone when no style is named. */
export function specStyleLine(specName: string, styleLabel?: string): string {
  return styleLabel === undefined ? specName : `${specName}${FACT_SEPARATOR}${styleLabel}`;
}
