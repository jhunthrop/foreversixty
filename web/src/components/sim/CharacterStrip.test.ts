// web/src/components/sim/CharacterStrip.test.ts
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { CharacterSource } from '../../lib/sim/types';
import { handoffCopy } from '../../lib/sim/handoff-copy';
import type { SimCharacter } from '../../lib/sim/character';
import CharacterStrip from './CharacterStrip.svelte';

const source: CharacterSource = { kind: 'addon', ref: '', captured_at: '2026-09-21T10:00:00Z' };

// Minimal filler; each fixture below overrides only the fields the assertion cares about --
// the same pattern character.test.ts's own `plannerGearFor` describe block uses.
const base: SimCharacter = {
  name: 'Thrallgar',
  spec: 'warrior-fury',
  class_slug: 'warrior',
  race_slug: 'orc',
  talent_level: 60,
  level: 60,
  tree_version: '1.15.9.69722',
  point_order: [],
  gear: {},
  gear_slots: [],
  buffs: [],
  consumables: [],
  source,
  professions: [],
  bags: [],
  bank: [],
  sets: [],
  loadouts: [],
};

const requiredProps = { items: new Map(), onchange: () => {}, onrace: () => {} };

// 30 points is well under the 51 a full build spends -- talent_level 39 (BASE_LEVEL 9 + 30)
// is what characterFromFs1/fromBuildDraft would actually stamp for this many points, but
// this test only needs it under `level`, which is the component's own gate. `base.level`
// is MAX_LEVEL (60), the same as a hand-built planner build's own level (design 6), so
// this reproduces exactly the case the note exists for: a planner build with fewer points
// than a full 60 would have, still simulated at 60.
const underLeveled: SimCharacter = { ...base, talent_level: 39, point_order: new Array(30).fill(0) };
const fullBuild: SimCharacter = { ...base, talent_level: 60, point_order: new Array(51).fill(0) };

describe('CharacterStrip on an addon export that carried no gear and no talents (W.3)', () => {
  it('says the gear has not been read, with no slot grid and no talent row', () => {
    const { body } = render(CharacterStrip, { props: { character: base, ...requiredProps } });
    expect(body).toContain('data-testid="sim-export-not-read"');
    expect(body).toContain('Your gear has not been read yet.');
    expect(body).not.toContain('data-testid="sim-gear"');
    expect(body).not.toContain('sim-talent-count');
    expect(body).not.toContain('Empty');
  });

  it('draws the slot grid once the export carries a worn item or a point', () => {
    const geared = { ...base, gear: { head: 12640 } };
    expect(render(CharacterStrip, { props: { character: geared, ...requiredProps } }).body).toContain(
      'data-testid="sim-gear"',
    );
    const talented = { ...base, point_order: [0] };
    expect(render(CharacterStrip, { props: { character: talented, ...requiredProps } }).body).toContain(
      'data-testid="sim-gear"',
    );
  });

  it('does not call a saved sim or a hand-built build unread', () => {
    const saved = render(CharacterStrip, { props: { character: base, ...requiredProps, readonly: true } });
    expect(saved.body).not.toContain('sim-export-not-read');
    const manual = { ...base, source: { ...source, kind: 'manual' as const } };
    expect(render(CharacterStrip, { props: { character: manual, ...requiredProps } }).body).not.toContain(
      'sim-export-not-read',
    );
  });
});

describe('CharacterStrip’s honest "simmed at a level" note', () => {
  it('says the character is simmed at its own level when it has fewer than 51 points', () => {
    const { body } = render(CharacterStrip, { props: { character: underLeveled, ...requiredProps } });
    expect(body).toContain(handoffCopy.simmedAtLevel(60));
    expect(body).toContain('30 talent points');
  });

  it('says nothing extra for a full 51-point build', () => {
    const { body } = render(CharacterStrip, { props: { character: fullBuild, ...requiredProps } });
    expect(body).not.toContain(handoffCopy.simmedAtLevel(60));
  });

  // Level-aware sim design (2026-09-27): an addon export with no level section sets
  // `level` to the same talent-implied number `talent_level` already is (character.ts's
  // own `characterFromFs1`), so there is no discrepancy left between what the strip shows
  // and what actually gets simulated -- the note would be false if shown here.
  it('says nothing when the character’s own level already matches its talent spend', () => {
    const noExportLevel: SimCharacter = {
      ...base,
      talent_level: 39,
      level: 39,
      point_order: new Array(30).fill(0),
    };
    const { body } = render(CharacterStrip, { props: { character: noExportLevel, ...requiredProps } });
    expect(body).not.toContain('Simmed as a level');
  });

  // An export that DOES carry a level, above what its talent spend implies (a respec, or
  // simply fewer points than that level could have), still gets the honest note -- now
  // naming that level rather than always 60.
  it('names the export’s own level, not always 60, when there is a real discrepancy', () => {
    const respecced: SimCharacter = {
      ...base,
      talent_level: 22,
      level: 45,
      point_order: new Array(13).fill(0),
    };
    const { body } = render(CharacterStrip, { props: { character: respecced, ...requiredProps } });
    expect(body).toContain(handoffCopy.simmedAtLevel(45));
  });
});

// Raid first: no planner exists, so the strip links to none.
describe('CharacterStrip without a planner', () => {
  it('draws no Open in planner link', () => {
    const { body } = render(CharacterStrip, { props: { character: base, ...requiredProps } });
    expect(body).not.toContain('sim-open-planner');
  });
});

// 2026-09-21 result-page review round 3, newcomer's own finding: the live page showed "51
// points"; SavedSim.svelte's own character (point_order: []) made this component's own
// `point_order.length` read 0 and the count was hidden entirely. `talentPoints` is
// SavedSim's own escape hatch.
describe('CharacterStrip’s talentPoints override', () => {
  it('shows the precomputed talentPoints when point_order is empty', () => {
    const { body } = render(CharacterStrip, {
      props: { character: base, ...requiredProps, talentPoints: 51 },
    });
    expect(body).toContain('data-testid="sim-talent-count"');
    expect(body).toContain('51 points');
  });

  it('prefers a real point_order over the override when both are present', () => {
    const { body } = render(CharacterStrip, {
      props: { character: fullBuild, ...requiredProps, talentPoints: 3 },
    });
    expect(body).toContain('51 points');
    expect(body).not.toContain('3 points');
  });

  it('shows nothing, not "0 points", when neither point_order nor talentPoints is known', () => {
    const { body } = render(CharacterStrip, { props: { character: base, ...requiredProps } });
    expect(body).not.toContain('data-testid="sim-talent-count"');
    expect(body).not.toContain('0 points');
  });
});

describe('CharacterStrip’s class icon', () => {
  it('shows the class icon, framed in the class colour, instead of a bare coloured square', () => {
    const { body } = render(CharacterStrip, { props: { ...requiredProps, character: base } });
    expect(body).toContain('data-testid="sim-character-class-icon"');
    expect(body).toContain('/icons/hd/crests/');
  });
});
