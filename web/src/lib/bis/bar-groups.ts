// web/src/lib/bis/bar-groups.ts
// The BiS control bar for one state (components/bis/BisSpecPage.svelte): Spec, Level, Faction,
// Profile where the band publishes more than one preset, and Race; and its phone line. The page
// island draws the bar from it, and the spec page's server (BisSpecRoute.astro) reads the same
// bar for every faction and band, so the head script can show the selected character's state in
// the first paint (lib/bis/page-pending.ts) without computing it again.
import { controlSummary, type ControlGroup, type ControlOption } from '../ui/primitives';
import { bandSlug, bisBandHref } from './band-path';
import { presetLabel, presetsOffered } from './page-context';
import { parseState, withChange, type BisPageState, type BisStateContext } from './page-state';
import type { BisPageData } from './page-model';
import type { BisPresetId, Faction } from './types';

/** Fits "Night Elf"; the rare long race name ("High Order Skyborne") truncates in the field only. */
const RACE_FIELD_PX = 112;
const FACTIONS: readonly Faction[] = ['alliance', 'horde'];
/** The preset group's name and caption (book spec 3.2, verdict wow SHOULD 7). */
const GEAR_LABEL = 'Gear';

export interface BisBarPage {
  spec: string;
  classSlug: string;
  specSlug: string;
  bands: readonly number[];
  firstBand: number;
  specOptions: readonly ControlOption[];
  raceOptions: Readonly<Record<Faction, readonly { value: string; label: string }[]>>;
}

/** The bar's groups for a state; `presets` are the ones its faction and band publish. `playstyle`
 *  (the spec's Playstyle group, absent while the spec offers one style) follows Faction. */
export function bisBarGroups(
  page: BisBarPage,
  state: Pick<BisPageState, 'band' | 'faction' | 'preset' | 'race'>,
  presets: readonly BisPresetId[],
  playstyle?: ControlGroup,
  raceNote?: string,
): ControlGroup[] {
  const groups: ControlGroup[] = [
    { label: 'Spec', param: 'spec', kind: 'segmented', options: page.specOptions, value: page.spec },
    {
      label: 'Level',
      caption: 'Level',
      param: 'band',
      kind: 'segmented',
      options: page.bands.map((band) => ({
        value: String(band),
        label: bandSlug(band),
        href: bisBandHref(page.classSlug, page.specSlug, band, page.firstBand),
        inPlace: true,
      })),
      value: String(state.band),
    },
    {
      label: 'Faction',
      param: 'faction',
      kind: 'segmented',
      trough: true,
      options: [
        { value: 'alliance', label: 'Alliance', faction: 'alliance' },
        { value: 'horde', label: 'Horde', faction: 'horde' },
      ],
      value: state.faction,
    },
  ];
  if (playstyle !== undefined) groups.push(playstyle);
  if (presets.length > 1) {
    groups.push({
      label: GEAR_LABEL,
      caption: GEAR_LABEL,
      param: 'preset',
      kind: 'segmented',
      options: presets.map((preset) => ({ value: preset, label: presetLabel(preset) })),
      value: state.preset,
    });
  }
  groups.push({
    label: 'Race',
    param: 'race',
    kind: 'select',
    options: page.raceOptions[state.faction],
    value: state.race,
    fieldWidth: RACE_FIELD_PX,
    ...(raceNote === undefined ? {} : { caption: raceNote }),
  });
  return groups;
}

/** The phone line: range, faction and profile. The spec is the doll's title and the race sits in
 *  the open stack, so the line fits 390 without cutting a word. */
export function bisBarSummary(groups: readonly ControlGroup[]): string {
  return controlSummary(groups.filter((group) => group.param !== 'spec' && group.param !== 'race'));
}

/** What the bar shows at one faction and band, opened from the page's default. */
export interface BisBarState {
  summary: string;
  /** The Gear (preset) group shows. */
  profile: boolean;
}

/** `faction-band` (barStateKey) to the bar it shows, for every faction and band the page publishes. */
export function bisBarStates(
  page: BisBarPage,
  data: Pick<BisPageData, 'bands' | 'models'>,
  context: BisStateContext,
): Record<string, BisBarState> {
  const start = parseState('', '', context);
  const entries = FACTIONS.flatMap((faction) =>
    data.bands
      .filter((band) => presetsOffered(data, faction, band).length > 0)
      .map((band): [string, BisBarState] => {
        const state = withChange(start, { faction, band }, context);
        const presets = presetsOffered(data, faction, band);
        return [
          barStateKey(faction, band),
          { summary: bisBarSummary(bisBarGroups(page, state, presets)), profile: presets.length > 1 },
        ];
      }),
  );
  return Object.fromEntries(entries);
}

/** The key of one faction and band in bisBarStates; the head script builds the same one. */
export function barStateKey(faction: Faction, band: number): string {
  return `${faction}-${band}`;
}
