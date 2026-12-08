// web/src/lib/styles/guide-style-client.ts
// The guide's playstyle in the browser: the head script already chose from the URL and the guest
// key before paint; this wires the Playstyle group, then settles the signed-in character's saved
// choice or its talents (section 3.2) when the URL names none. A press stores the choice.
import type { MeCharacter } from '../account/me-types';
import type { SpecStyle } from '../sim/specs';
import { rememberStyle, resolvePageStyle } from './character-style';
import { mountPageStyle, type PageStyles } from './page-style';

interface GuideStyleConfig extends PageStyles {
  summary: string;
  labels: Record<string, string>;
  /** The styles the page renders. */
  styles: SpecStyle[];
  ownTree: number;
}

/** Mounts from the page's `#guide-styles` JSON; a page without it (one style) does nothing. */
export function mountGuideStyle(json: string | null | undefined): void {
  if (json === null || json === undefined || json === '') return;
  const config = JSON.parse(json) as GuideStyleConfig;
  let character: MeCharacter | undefined;
  const page = mountPageStyle(config, document, (id) => rememberStyle(config.spec, id, character));
  void resolvePageStyle(config.spec, { styles: config.styles, level: 60, ownTree: config.ownTree })
    .then((result) => {
      character = result.character;
      if (result.resolved.style !== undefined) page.show(result.resolved.style);
    })
    .catch(() => {}); // the head script's choice stands
}
