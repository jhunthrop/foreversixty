// web/src/lib/sim/sim-style.svelte.ts
// The sim strip's playstyle state (survival playstyles spec 4.3): which style the character on
// screen is, the press that swaps it (the style band's talents and set, loaded as a code), and
// whether the player has edited the swapped build since ("Weave, edited").
import { factionOfRace } from '../race-faction';
import { readGuestStyle } from '../styles/choice';
import { rememberStyle } from '../styles/character-style';
import { simStyleFact, simStyleView, styleSimCode, type SimStyleView } from './sim-style';
import { SPEC_BY_KEY } from './specs';
import type { SimRequest } from './types';

interface StyleStore {
  readonly character: { spec: string; level: number; race_slug: string } | null;
  buildRequest(): SimRequest | null;
  loadAddon(code: string): Promise<void>;
}

/** What a swap loaded: an edit is any difference from it. */
interface Loaded {
  talents: string;
  gear: string;
}

function signature(request: SimRequest | null): Loaded | null {
  if (request === null) return null;
  return { talents: request.character.talents, gear: JSON.stringify(request.character.gear) };
}

export interface SimStyle {
  readonly view: SimStyleView | undefined;
  /** The strip fact: "Weave", or "Weave, edited". */
  readonly fact: string | undefined;
  /** True while the style's band loads (the Run bar's spinner reads it). */
  readonly busy: boolean;
  choose(style: string): Promise<void>;
}

export function createSimStyle(store: StyleStore, build: string, request: () => SimRequest | null): SimStyle {
  let chosen = $state<string | null>(null);
  let loaded = $state<Loaded | null>(null);
  let busy = $state(false);

  const view = $derived.by(() => {
    const character = store.character;
    const current = request();
    if (character === null || current === null) return undefined;
    return simStyleView(
      SPEC_BY_KEY[character.spec],
      character.level,
      current.character.talents,
      chosen,
      readGuestStyle,
    );
  });
  const edited = $derived.by(() => {
    const now = signature(request());
    return loaded !== null && now !== null && (now.talents !== loaded.talents || now.gear !== loaded.gear);
  });

  return {
    get view() {
      return view;
    },
    get fact() {
      return view === undefined ? undefined : simStyleFact(view.label, edited);
    },
    get busy() {
      return busy;
    },
    async choose(style: string): Promise<void> {
      const character = store.character;
      const spec = character === null ? undefined : SPEC_BY_KEY[character.spec];
      const faction = character === null ? null : factionOfRace(character.race_slug);
      if (character === null || spec === undefined || faction === null) return;
      busy = true;
      try {
        const code = await styleSimCode(build, spec, character.level, faction, style);
        if (code === null) return;
        chosen = style;
        rememberStyle(spec.spec, style, undefined);
        await store.loadAddon(code);
        loaded = signature(store.buildRequest());
      } finally {
        busy = false;
      }
    },
  };
}
