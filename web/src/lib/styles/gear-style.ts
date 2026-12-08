// web/src/lib/styles/gear-style.ts
// The character page's playstyle (survival playstyles spec 4.6): the gear panel's segment, the
// band its gap is measured against, and the style the header's spec line names. Absent for a
// spec with one style, below the style's level, and while the style is switched off.
import type { MeCharacter } from '../account/me-types';
import { SPEC_BY_KEY, type Spec } from '../sim/specs';
import { characterStyleInputs } from './character-style';
import { readGuestStyle, urlStyle } from './choice';
import { resolveStyle, selectableStyle, specStyles, styleOf, type ResolvedStyle } from './playstyle';

export interface GearStyleInputs {
  url: string | null;
  guest: string | null;
  /** The character's stored choice (`playstyle_source === 'saved'`). */
  saved: string | null;
  /** The character's points per tree. */
  points?: readonly number[];
}

export interface GearStyleOption {
  value: string;
  label: string;
}

export interface GearStyle {
  options: readonly GearStyleOption[];
  resolved: ResolvedStyle;
  /** The resolved style's label ("Weave"). */
  label: string;
  /** True for the spec's default style: its band carries no `style`. */
  isDefault: boolean;
}

export function gearStyle(
  spec: Spec | undefined,
  level: number | null,
  inputs: GearStyleInputs,
): GearStyle | undefined {
  if (spec === undefined || level === null) return undefined;
  const styles = specStyles(spec);
  const usable = styles.filter((style) => selectableStyle(style, level));
  if (usable.length < 2) return undefined;
  const resolved = resolveStyle({ styles, level, ownTree: spec.tree_index, ...inputs });
  const style = styleOf(styles, resolved.style)!;
  return {
    options: usable.map((entry) => ({ value: entry.id, label: entry.label })),
    resolved,
    label: style.label,
    isDefault: style.default,
  };
}

/** The style the header's spec line names: a stored or inferred one, never melee by default. */
export function headStyleLabel(view: GearStyle | undefined): string | undefined {
  return view === undefined || view.resolved.source === 'default' ? undefined : view.label;
}

/** The character page's style: a press this visit wins (it rides as the URL step), then the URL,
 *  the character's stored choice, the guest's, the talents, the default. */
export function characterGearStyle(
  gearSpec: string | null,
  level: number | null,
  own: MeCharacter | null,
  chosen: string | null,
  search: string,
  guest: (spec: string) => string | null = readGuestStyle,
): GearStyle | undefined {
  if (gearSpec === null) return undefined;
  return gearStyle(SPEC_BY_KEY[gearSpec], level, {
    url: chosen ?? urlStyle(search),
    guest: guest(gearSpec),
    ...characterStyleInputs(own ?? undefined),
  });
}
