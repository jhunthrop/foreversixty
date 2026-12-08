// web/src/lib/styles/playstyle.ts
// A spec's playstyles (design/specs/2026-12-07-survival-playstyles.md): variants of one spec key
// ('melee', 'weave' on hunter-survival), carried as the `?style=` URL parameter and remembered.
// Everything here reads `styles` off the generated spec catalogue (data/curated/specs.json), so a
// style turns on, gets checked against logs or gains a detect rule with a data change alone.
// Pure: the page scripts, islands and the character page pass in what they know.
import type { ControlGroup, ControlOption } from '../ui/primitives';
import type { SpecStyle } from '../sim/specs';
import { playstyleCopy } from './copy';

/** The URL parameter every surface reads and writes. */
export const STYLE_PARAM = 'style';

/** Where a resolved style came from (section 3.2's steps; the API's `playstyle_source` adds none). */
export type StyleSource = 'url' | 'saved' | 'guest' | 'inferred' | 'default';

export interface ResolvedStyle {
  /** The style id; undefined for a spec without styles. */
  style: string | undefined;
  source: StyleSource;
}

/** Says whether a style's data is published for the page (its BiS band, its guide build). */
export type HasStyleData = (styleId: string) => boolean;

export interface StyleInputs {
  styles: readonly SpecStyle[];
  /** The level the page shows (a BiS band; 60 for the guide). */
  level: number;
  /** The spec's own tree index (the detect rule needs it leading). */
  ownTree: number;
  url?: string | null;
  /** The signed-in character's stored `playstyle` (the API's, when its source is `saved`). */
  saved?: string | null;
  /** The guest's stored choice, localStorage `fs.style.<spec>`. */
  guest?: string | null;
  /** The selected character's points per tree. */
  points?: readonly number[];
  hasData?: HasStyleData;
}

/** The spec's styles, empty for a spec with one style. */
export function specStyles(spec: { styles?: readonly SpecStyle[] }): readonly SpecStyle[] {
  return spec.styles ?? [];
}

export function styleOf(styles: readonly SpecStyle[], id: string | null | undefined): SpecStyle | undefined {
  return id === null || id === undefined ? undefined : styles.find((style) => style.id === id);
}

export function defaultStyle(styles: readonly SpecStyle[]): SpecStyle | undefined {
  return styles.find((style) => style.default);
}

/** A style a surface may show: switched on, at or above its level, and its data published. */
export function selectableStyle(style: SpecStyle, level: number, hasData?: HasStyleData): boolean {
  return style.enabled && level >= style.fromLevel && (hasData === undefined || hasData(style.id));
}

/** The style the talents name (section 3.2 step 4): a selectable style whose detect tree holds at
 *  least its points while the spec's own tree leads every other. */
export function detectStyle(
  styles: readonly SpecStyle[],
  points: readonly number[],
  ownTree: number,
  level: number,
  hasData?: HasStyleData,
): string | undefined {
  const own = points[ownTree] ?? 0;
  const leads = points.every((count, index) => index === ownTree || count < own);
  if (!leads) return undefined;
  return styles.find(
    (style) =>
      style.detect !== undefined &&
      selectableStyle(style, level, hasData) &&
      (points[style.detect.treeIndex] ?? 0) >= style.detect.minPoints,
  )?.id;
}

/** The style a surface shows, first match wins: the URL, the character's saved choice, the
 *  guest's saved choice, the talents, the spec's default. A step naming a style that is unknown,
 *  switched off, below its level or without data is skipped. */
export function resolveStyle(input: StyleInputs): ResolvedStyle {
  const { styles, level, hasData } = input;
  const fallback = defaultStyle(styles);
  if (fallback === undefined) return { style: undefined, source: 'default' };
  const usable = (id: string | null | undefined): boolean => {
    const style = styleOf(styles, id);
    return style !== undefined && selectableStyle(style, level, hasData);
  };
  const steps: readonly [string | null | undefined, StyleSource][] = [
    [input.url, 'url'],
    [input.saved, 'saved'],
    [input.guest, 'guest'],
  ];
  for (const [id, source] of steps) if (usable(id)) return { style: id!, source };
  const inferred =
    input.points === undefined ? undefined : detectStyle(styles, input.points, input.ownTree, level, hasData);
  if (inferred !== undefined && inferred !== fallback.id) return { style: inferred, source: 'inferred' };
  return { style: fallback.id, source: 'default' };
}

/** The Playstyle ControlBar group (section 4.1): one segment per switched-on style, the default
 *  leaves the URL, a style with no data here is a disabled segment titled "No weave list yet.".
 *  Absent for a spec with one style and below the level where a second style exists. */
export function playstyleGroup(
  styles: readonly SpecStyle[],
  value: string,
  context: { level: number; hasData?: HasStyleData },
): ControlGroup | undefined {
  const fallback = defaultStyle(styles);
  // A switched-off style shows nothing (ux ruling 2026-12-07): a dimmed Weave on a melee page
  // advertises a list that does not exist. Dimmed means on, but no data at this band.
  const shown = styles.filter((style) => style.enabled && context.level >= style.fromLevel);
  if (fallback === undefined || shown.length < 2) return undefined;
  const options: ControlOption[] = shown.map((style) =>
    selectableStyle(style, context.level, context.hasData)
      ? { value: style.id, label: style.label }
      : {
          value: style.id,
          label: style.label,
          disabled: true,
          disabledReason: playstyleCopy.noList(style.label),
        },
  );
  return {
    label: playstyleCopy.groupLabel,
    param: STYLE_PARAM,
    kind: 'segmented',
    value,
    defaultValue: fallback.id,
    options,
    labelFrom1280: true,
  };
}

/** The "simmed, not yet checked against logs" line shows for a style whose logChecked is false. */
export function showsMarker(styles: readonly SpecStyle[], id: string | undefined): boolean {
  const style = styleOf(styles, id);
  return style !== undefined && !style.default && !style.logChecked;
}

/** The guest's stored choice, per spec. */
export function guestStyleKey(spec: string): string {
  return `fs.style.${spec}`;
}

/** A style's key in the generated data (addon-data.json, Data.lua): `hunter-survival:weave`; the
 *  default style keeps the spec key, so today's data is unchanged (spec 4.7). */
export function styleDataKey(spec: string, style?: string): string {
  return style === undefined ? spec : `${spec}:${style}`;
}

/** The folder under data/curated/apl that holds a style's own APL (the engine lane's layout). */
export const STYLE_APL_DIR = 'variants';

/** A style's APL path stem under data/curated/apl: `variants/hunter-survival.weave` beside
 *  `hunter-survival` (spec 9.3). The engine lane writes the file; a missing one reads as no list. */
export function styleAplName(spec: string, style?: string): string {
  return style === undefined ? spec : `${STYLE_APL_DIR}/${spec}.${style}`;
}
