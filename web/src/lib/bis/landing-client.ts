// web/src/lib/bis/landing-client.ts
// The /bis landing's browser behaviour (design/specs/2026-11-07-bis-landing.md section 4): the
// head's answer names the header selector's character, whose spec row is "Yours" and whose faction
// rides the spec links. The page is complete HTML without any of this.
import type { MeCharacter } from '../account/api';
import { characterSpecName } from '../character-spec';
import { markSpecRows } from '../character-answer/answer-mount';
import { afterLoad, hasSessionHint } from '../page-load';
import { specLinkHref } from './landing-links';
import { landingPageView, type LandingCharacter, type LandingPageView } from './landing-page-view';
import { specKeyFor, type LandingConfig } from './landing-config';

/** The spec rows' testid prefix: `bis-spec-row-<class>/<spec>` (components/bis/SpecRow.astro). */
export const SPEC_ROW_PREFIX = 'bis-spec-row-';

function renderSpecLinks(view: LandingPageView): void {
  for (const link of document.querySelectorAll<HTMLAnchorElement>(`a[data-testid^="${SPEC_ROW_PREFIX}"]`)) {
    const [classSlug = '', specSlug = ''] = (link.dataset.testid ?? '')
      .slice(SPEC_ROW_PREFIX.length)
      .split('/');
    link.href = specLinkHref({ classSlug, specSlug, faction: view.faction });
  }
}

function landingCharacterOf(config: LandingConfig, character: MeCharacter): LandingCharacter {
  return {
    faction: character.faction,
    specKey: specKeyFor(config, character.class, characterSpecName(character)),
  };
}

/** `warrior-fury` -> `warrior/fury`, the spec row's key. */
function rowKey(config: LandingConfig, specKey: string | undefined): string | undefined {
  const spec = specKey === undefined ? undefined : config.specs[specKey];
  return spec === undefined ? undefined : `${spec.classSlug}/${spec.specSlug}`;
}

export function mountBisLanding(config: LandingConfig): void {
  if (!hasSessionHint()) return;
  afterLoad(() => {
    void import('./landing-answer-mount').then(({ mountLandingAnswer }) =>
      mountLandingAnswer(config, (next) => {
        const view = landingPageView(next === null ? null : landingCharacterOf(config, next));
        renderSpecLinks(view);
        markSpecRows(document, rowKey(config, view.yoursSpecKey), SPEC_ROW_PREFIX);
      }),
    );
  });
}
